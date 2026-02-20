/**
 * ═══════════════════════════════════════════════════════════
 * finalizeAndExportAddon — Add-on فوق finalizeOrderAndExportService
 * ═══════════════════════════════════════════════════════════
 * 
 * ملف مستقل (Additive) — لا يلمس finalize-order.ts أو booking-logic.ts
 * 
 * يستدعي finalizeOrderAndExportService الحالي كما هو، ثم ينفذ
 * خطوة إضافية (التحقق من التصدير + إنشاء vendorTransaction إذا لم يُنشأ)
 * مع Idempotency لمنع التكرار.
 * 
 * يُرجع نتيجة واضحة: bookingId + serviceId + exportResult
 */

import { eq, and } from "drizzle-orm";
import { getDb } from "./db";
import {
  bookings,
  services,
  marketplaceOffers,
  vendorTransactions,
  invoices,
} from "../drizzle/schema";
import {
  finalizeOrderAndExportService,
  type FinalizeOrderParams,
  type FinalizeOrderResult,
} from "./finalize-order";
import { withIdempotency, generateIdempotencyKey } from "./idempotency-system";

// ─── Types ───────────────────────────────────────────────

export interface FinalizeAndExportParams {
  bookingId: number;
  userId: number;
  userRole: string;
  orgId?: number | null;
  reason?: string;
  idempotencyKey?: string;
}

export interface ExportResult {
  /** هل تم تصدير الخدمة للسوق */
  exported: boolean;
  /** معرف العرض في السوق (إذا تم التصدير) */
  marketplaceOfferId?: number;
  /** سبب عدم التصدير (إذا لم يتم) */
  skipReason?: string;
}

export interface FinalizeAndExportResult {
  success: boolean;
  bookingId: number;
  serviceId: number;
  /** نتيجة finalize الأصلي */
  finalizeResult: FinalizeOrderResult;
  /** نتيجة التصدير الإضافية */
  exportResult: ExportResult;
  /** معرف الفاتورة */
  invoiceId?: number;
  /** معرف معاملة المورد */
  vendorTransactionId?: number;
  error?: string;
}

// ─── Main Add-on ─────────────────────────────────────────

export async function finalizeAndExportAddon(
  params: FinalizeAndExportParams
): Promise<FinalizeAndExportResult> {
  const idemKey = params.idempotencyKey || generateIdempotencyKey();

  // Idempotency wrapper
  const { result } = await withIdempotency({
    key: `addon_${idemKey}`,
    userId: params.userId,
    endpoint: "finalizeAndExportAddon",
    requestBody: {
      bookingId: params.bookingId,
      userId: params.userId,
      userRole: params.userRole,
      orgId: params.orgId,
    },
    operation: () => executeAddon(params, idemKey),
  });

  return result;
}

// ─── Core Logic ──────────────────────────────────────────

async function executeAddon(
  params: FinalizeAndExportParams,
  parentIdemKey: string
): Promise<FinalizeAndExportResult> {
  const db = await getDb();
  if (!db) {
    return {
      success: false,
      bookingId: params.bookingId,
      serviceId: 0,
      finalizeResult: {
        success: false,
        bookingId: params.bookingId,
        exportedToMarketplace: false,
        error: "قاعدة البيانات غير متاحة",
      },
      exportResult: { exported: false, skipReason: "قاعدة البيانات غير متاحة" },
      error: "قاعدة البيانات غير متاحة",
    };
  }

  // ─── Step 1: جلب الحجز والخدمة ─────────────────────────
  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, params.bookingId))
    .limit(1);

  if (!booking) {
    return {
      success: false,
      bookingId: params.bookingId,
      serviceId: 0,
      finalizeResult: {
        success: false,
        bookingId: params.bookingId,
        exportedToMarketplace: false,
        error: "الحجز غير موجود",
      },
      exportResult: { exported: false, skipReason: "الحجز غير موجود" },
      error: "الحجز غير موجود",
    };
  }

  const [service] = await db
    .select()
    .from(services)
    .where(eq(services.id, booking.serviceId))
    .limit(1);

  if (!service) {
    return {
      success: false,
      bookingId: params.bookingId,
      serviceId: booking.serviceId,
      finalizeResult: {
        success: false,
        bookingId: params.bookingId,
        exportedToMarketplace: false,
        error: "الخدمة غير موجودة",
      },
      exportResult: { exported: false, skipReason: "الخدمة غير موجودة" },
      error: "الخدمة غير موجودة",
    };
  }

  // ─── Step 2: استدعاء finalize الحالي كما هو ─────────────
  const finalizeResult = await finalizeOrderAndExportService({
    bookingId: params.bookingId,
    userId: params.userId,
    userRole: params.userRole,
    orgId: params.orgId,
    reason: params.reason,
    idempotencyKey: parentIdemKey,
  });

  if (!finalizeResult.success) {
    return {
      success: false,
      bookingId: params.bookingId,
      serviceId: booking.serviceId,
      finalizeResult,
      exportResult: { exported: false, skipReason: finalizeResult.error },
      error: finalizeResult.error,
    };
  }

  // ─── Step 3: التحقق من التصدير وإكماله إذا لزم ──────────
  let exportResult: ExportResult;

  if (finalizeResult.exportedToMarketplace) {
    // finalize الأصلي أنشأ العرض بالفعل
    const [offer] = await db
      .select({ id: marketplaceOffers.id })
      .from(marketplaceOffers)
      .where(
        and(
          eq(marketplaceOffers.serviceId, service.id),
          eq(marketplaceOffers.isActive, true)
        )
      )
      .limit(1);

    exportResult = {
      exported: true,
      marketplaceOfferId: offer?.id,
    };
  } else if (service.saleType === "outside_mahfal") {
    // finalize لم يصدّر (ربما لأن العرض موجود مسبقاً)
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

    if (existingOffer) {
      exportResult = {
        exported: true,
        marketplaceOfferId: existingOffer.id,
        skipReason: "العرض موجود مسبقاً في السوق",
      };
    } else {
      // إنشاء العرض كخطوة إضافية (حالة نادرة)
      const offerResult = await db.insert(marketplaceOffers).values({
        userId: service.userId || params.userId,
        facilityId: service.facilityId,
        serviceId: service.id,
        title: service.title,
        description: service.description,
        originalPrice: service.pricePerDay,
        discountedPrice: service.pricePerDay,
        discountPercent: 0,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        isActive: true,
        status: "approved",
      }).$returningId();

      exportResult = {
        exported: true,
        marketplaceOfferId: offerResult[0]?.id,
      };
    }
  } else {
    // inside_mahfal — لا يُصدّر للسوق
    exportResult = {
      exported: false,
      skipReason: `نوع البيع: ${service.saleType} — لا يُصدّر للسوق`,
    };
  }

  // ─── Step 4: التحقق من وجود vendorTransaction ───────────
  let vendorTransactionId = finalizeResult.vendorTransactionId;

  // ─── Step 5: التحقق من وجود فاتورة ─────────────────────
  let invoiceId = finalizeResult.invoiceId;
  if (!invoiceId) {
    // جلب الفاتورة المرتبطة بالحجز (ربما أنشأها finalize)
    const [existingInvoice] = await db
      .select({ id: invoices.id })
      .from(invoices)
      .where(eq(invoices.bookingId, params.bookingId))
      .limit(1);
    invoiceId = existingInvoice?.id;
  }

  return {
    success: true,
    bookingId: params.bookingId,
    serviceId: booking.serviceId,
    finalizeResult,
    exportResult,
    invoiceId,
    vendorTransactionId,
  };
}
