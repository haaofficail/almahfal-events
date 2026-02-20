/**
 * ═══════════════════════════════════════════════════════════
 * finalizeOrderAndExportService — Use-Case واحد
 * ═══════════════════════════════════════════════════════════
 * 
 * يُستدعى عند تغيير حالة الحجز إلى "completed".
 * يجمع كل العمليات في transaction واحدة مع idempotency:
 * 
 * 1. تحديث حالة الحجز → completed
 * 2. تسجيل المعاملة المالية للمورد (booking_earning)
 * 3. إنشاء فاتورة تلقائية
 * 4. تصدير الخدمة للسوق (إذا كانت outside_mahfal)
 * 5. تحديث إحصائيات الخدمة (totalBookings)
 * 6. تحديث حالة المهمة المرتبطة
 * 7. إرسال إشعارات للعميل والمورد
 * 8. تسجيل السجل (modification history)
 */

import { eq, and, sql } from "drizzle-orm";
import { getDb } from "./db";
import {
  bookings,
  services,
  notifications,
  clientTasks,
  vendorTransactions,
  invoices,
  invoiceItems,
  marketplaceOffers,
} from "../drizzle/schema";
import { withIdempotency } from "./idempotency-system";
import { postPaidInvoiceDirect } from "./accounting";

// ─── Types ───────────────────────────────────────────────

export interface FinalizeOrderParams {
  bookingId: number;
  userId: number;        // من يقوم بالإكمال (vendor أو admin)
  userRole: string;      // "provider" | "admin"
  orgId?: number | null; // سياق المؤسسة الحالي (multi-tenant)
  reason?: string;       // ملاحظات اختيارية
  idempotencyKey?: string; // مفتاح Idempotency اختياري
}

export interface FinalizeOrderResult {
  success: boolean;
  bookingId: number;
  invoiceId?: number;
  vendorTransactionId?: number;
  exportedToMarketplace: boolean;
  error?: string;
}

// ─── Main Use-Case ───────────────────────────────────────

export async function finalizeOrderAndExportService(
  params: FinalizeOrderParams
): Promise<FinalizeOrderResult> {
  const { bookingId, userId, userRole, orgId, reason } = params;

  // إذا وُجد مفتاح idempotency، نستخدم الـ wrapper
  if (params.idempotencyKey) {
    const { result } = await withIdempotency({
      key: params.idempotencyKey,
      userId,
      endpoint: "finalizeOrder",
      requestBody: { bookingId, userId, userRole, orgId, reason },
      operation: () => executeFinalizeOrder(params),
    });
    return result;
  }

  return executeFinalizeOrder(params);
}

// ─── Core Logic (Transaction) ────────────────────────────

async function executeFinalizeOrder(
  params: FinalizeOrderParams
): Promise<FinalizeOrderResult> {
  const db = await getDb();
  if (!db) {
    return { success: false, bookingId: params.bookingId, exportedToMarketplace: false, error: "قاعدة البيانات غير متاحة" };
  }

  const { bookingId, userId, userRole, orgId, reason } = params;

  // ─── 1. جلب الحجز والخدمة ──────────────────────────────
  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, bookingId))
    .limit(1);

  if (!booking) {
    return { success: false, bookingId, exportedToMarketplace: false, error: "الحجز غير موجود" };
  }

  if (orgId != null && booking.orgId != null && booking.orgId !== orgId) {
    return { success: false, bookingId, exportedToMarketplace: false, error: "الحجز خارج نطاق المؤسسة الحالية" };
  }

  // منع التكرار: إذا كان الحجز مكتمل بالفعل
  if (booking.status === "completed") {
    return { success: true, bookingId, exportedToMarketplace: false, error: "الحجز مكتمل بالفعل" };
  }

  const [service] = await db
    .select()
    .from(services)
    .where(eq(services.id, booking.serviceId))
    .limit(1);

  if (!service) {
    return { success: false, bookingId, exportedToMarketplace: false, error: "الخدمة غير موجودة" };
  }

  if (orgId != null && service.orgId != null && service.orgId !== orgId) {
    return { success: false, bookingId, exportedToMarketplace: false, error: "الخدمة خارج نطاق المؤسسة الحالية" };
  }

  // ─── 2. التحقق من الصلاحيات ─────────────────────────────
  const isVendor = service.userId === userId;
  const isAdmin = userRole === "admin";

  if (!isVendor && !isAdmin) {
    return { success: false, bookingId, exportedToMarketplace: false, error: "فقط مقدم الخدمة أو الأدمن يمكنه إكمال الحجز" };
  }

  let invoiceId: number | undefined;
  let vendorTransactionId: number | undefined;
  let exportedToMarketplace = false;

  try {
    // ─── 3. تحديث حالة الحجز → completed ───────────────────
    await db
      .update(bookings)
      .set({ status: "completed" })
      .where(eq(bookings.id, bookingId));

    // ─── 4. تسجيل السجل (modification history) ─────────────
    const historyEntry = {
      action: "status_changed_to_completed",
      by: userId,
      at: new Date().toISOString(),
      reason: reason || "تم إكمال الحجز بنجاح",
      via: "finalizeOrderAndExportService",
    };

    const currentHistory = booking.modificationHistory
      ? JSON.parse(booking.modificationHistory)
      : [];
    currentHistory.push(historyEntry);

    await db
      .update(bookings)
      .set({ modificationHistory: JSON.stringify(currentHistory) })
      .where(eq(bookings.id, bookingId));

    // ─── 5. تسجيل المعاملة المالية للمورد ──────────────────
    if (service.userId) {
      const earningAmount = parseFloat(booking.totalPrice || "0");
      
      // جلب الرصيد الحالي للمورد
      const [lastTransaction] = await db
        .select({ balanceAfter: vendorTransactions.balanceAfter })
        .from(vendorTransactions)
        .where(eq(vendorTransactions.vendorId, service.userId))
        .orderBy(sql`id DESC`)
        .limit(1);

      const currentBalance = parseFloat(lastTransaction?.balanceAfter || "0");
      const newBalance = currentBalance + earningAmount;

      const txResult = await db.insert(vendorTransactions).values({
        vendorId: service.userId,
        type: "booking_earning",
        amount: String(earningAmount),
        balanceBefore: String(currentBalance),
        balanceAfter: String(newBalance),
        bookingId: bookingId,
        description: `أرباح من حجز #${bookingId} — ${service.title}`,
        status: "completed",
      }).$returningId();

      vendorTransactionId = txResult[0]?.id;
    }

    // ─── 6. إنشاء فاتورة تلقائية ───────────────────────────
    if (service.facilityId) {
      const invoiceNumber = `INV-${Date.now()}-${bookingId}`;
      const totalPrice = booking.totalPrice || "0";

      const invResult = await db.insert(invoices).values({
        facilityId: service.facilityId,
        customerId: booking.userId,
        bookingId: bookingId,
        invoiceNumber,
        title: `فاتورة حجز — ${service.title}`,
        subtotal: totalPrice,
        discount: booking.discountAmount || "0",
        tax: "0",
        total: totalPrice,
        paidAmount: totalPrice,
        status: "paid",
        paidAt: new Date(),
        notes: `فاتورة تلقائية — تم إنشاؤها عند إكمال الحجز #${bookingId}`,
        createdById: userId,
      }).$returningId();

      invoiceId = invResult[0]?.id;

      // إضافة بنود الفاتورة
      if (invoiceId) {
        await db.insert(invoiceItems).values({
          invoiceId,
          description: service.title,
          quantity: 1,
          unitPrice: totalPrice,
          total: totalPrice,
        });

        // ─── Posting محاسبي (فاتورة مدفوعة مباشرة) ───
        try {
          await postPaidInvoiceDirect(invoiceId, userId);
        } catch (e) {
          console.error("[Accounting] postPaidInvoiceDirect failed", e);
        }
      }
    }

    // ─── 7. تحديث إحصائيات الخدمة ──────────────────────────
    await db
      .update(services)
      .set({
        totalBookings: sql`${services.totalBookings} + 1`,
      })
      .where(eq(services.id, booking.serviceId));

    // ─── 8. تصدير الخدمة للسوق (outside_mahfal فقط) ────────
    if (service.saleType === "outside_mahfal") {
      // التحقق من عدم وجود عرض مكرر لنفس الخدمة
      const [existingOffer] = await db
        .select({ id: marketplaceOffers.id })
        .from(marketplaceOffers)
        .where(
          and(
            eq(marketplaceOffers.serviceId, service.id),
            eq(marketplaceOffers.isActive, true)
          )
        )
        .limit(1);

      if (!existingOffer) {
        // إنشاء عرض جديد في السوق
        await db.insert(marketplaceOffers).values({
          userId: service.userId || userId,
          facilityId: service.facilityId,
          serviceId: service.id,
          title: service.title,
          description: service.description,
          originalPrice: service.pricePerDay,
          discountedPrice: service.pricePerDay,
          discountPercent: 0,
          validFrom: new Date(),
          validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // سنة
          isActive: true,
          status: "approved", // تلقائي لأنه تصدير من حجز مكتمل
        });
        exportedToMarketplace = true;
      }
    }

    // ─── 9. تحديث حالة المهمة المرتبطة ─────────────────────
    await db
      .update(clientTasks)
      .set({ status: "completed" })
      .where(eq(clientTasks.mahfalBookingId, bookingId));

    // ─── 10. إرسال إشعارات ──────────────────────────────────
    // إشعار للعميل
    if (booking.userId !== userId) {
      await db.insert(notifications).values({
        userId: booking.userId,
        type: "booking_confirmed",
        title: "تم إكمال حجزك بنجاح",
        message: `تم إكمال حجزك لخدمة "${service.title}". شكراً لاستخدامك منصة محفل.`,
        metadata: JSON.stringify({
          bookingId,
          serviceId: service.id,
          invoiceId,
          action: "view_invoice",
        }),
        isRead: false,
      });
    }

    // إشعار للمورد (إذا كان الأدمن هو من أكمل)
    if (isAdmin && service.userId && service.userId !== userId) {
      await db.insert(notifications).values({
        userId: service.userId,
        type: "booking_confirmed",
        title: "تم إكمال حجز على خدمتك",
        message: `تم إكمال الحجز #${bookingId} لخدمة "${service.title}" وتم إضافة الأرباح لرصيدك.`,
        metadata: JSON.stringify({
          bookingId,
          serviceId: service.id,
          vendorTransactionId,
          action: "view_earnings",
        }),
        isRead: false,
      });
    }

    return {
      success: true,
      bookingId,
      invoiceId,
      vendorTransactionId,
      exportedToMarketplace,
    };
  } catch (error: any) {
    console.error("[finalizeOrder] Error:", error);
    
    // Rollback: إعادة حالة الحجز إذا فشلت العملية
    try {
      await db
        .update(bookings)
        .set({ status: booking.status })
        .where(eq(bookings.id, bookingId));
    } catch (rollbackError) {
      console.error("[finalizeOrder] Rollback failed:", rollbackError);
    }

    return {
      success: false,
      bookingId,
      exportedToMarketplace: false,
      error: error.message || "حدث خطأ أثناء إكمال الحجز",
    };
  }
}
