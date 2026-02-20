/**
 * المنطق التشغيلي للحجز - منصة محفل
 * يتضمن: التحقق من التوافر، إنشاء الحجز، ربط المناسبة، توليد المهام
 */

import { getDb } from "./db";
import { 
  bookings, 
  services, 
  clientEvents, 
  clientTasks,
  notifications,
  invoices
} from "../drizzle/schema";
import { eq, and, gte, lte, sql, ne } from "drizzle-orm";
import { finalizeOrderAndExportService } from "./finalize-order";

// ============================================
// 1. التحقق من توافر الخدمة
// ============================================

export interface AvailabilityCheck {
  serviceId: number;
  startDate: number; // Unix timestamp ms
  endDate: number;   // Unix timestamp ms
  quantity?: number;
}

export interface AvailabilityResult {
  available: boolean;
  reason?: string;
  conflictingBookings?: number[];
  suggestedDates?: { start: number; end: number }[];
}

export async function checkServiceAvailability(params: AvailabilityCheck): Promise<AvailabilityResult> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { serviceId, startDate, endDate, quantity = 1 } = params;

  // 1. التحقق من وجود الخدمة وتوافرها
  const [service] = await db
    .select()
    .from(services)
    .where(eq(services.id, serviceId))
    .limit(1);

  if (!service) {
    return { available: false, reason: "الخدمة غير موجودة" };
  }

  if (!service.isAvailable) {
    return { available: false, reason: "الخدمة غير متاحة حالياً" };
  }

  // 2. التحقق من السعة (إذا كانت محددة)
  if (service.capacity && quantity > service.capacity) {
    return { 
      available: false, 
      reason: `الكمية المطلوبة (${quantity}) تتجاوز السعة القصوى (${service.capacity})` 
    };
  }

  // 3. البحث عن حجوزات متضاربة
  const conflictingBookingsResult = await db
    .select({ id: bookings.id })
    .from(bookings)
    .where(
      and(
        eq(bookings.serviceId, serviceId),
        ne(bookings.status, "cancelled"),
        lte(bookings.startDate, endDate),
        gte(bookings.endDate, startDate)
      )
    );

  if (conflictingBookingsResult.length > 0) {
    if (service.capacity) {
      const totalBooked = conflictingBookingsResult.length;
      if (totalBooked + quantity > service.capacity) {
        return {
          available: false,
          reason: `الموعد محجوز. السعة المتبقية: ${service.capacity - totalBooked}`,
          conflictingBookings: conflictingBookingsResult.map((b) => b.id)
        };
      }
      return { available: true };
    }

    return {
      available: false,
      reason: "الموعد محجوز مسبقاً",
      conflictingBookings: conflictingBookingsResult.map((b) => b.id)
    };
  }

  return { available: true };
}

// ============================================
// 2. إنشاء الحجز
// ============================================

export interface CreateBookingParams {
  userId: number;
  serviceId: number;
  startDate: number;
  endDate: number;
  quantity?: number;
  notes?: string;
  couponCode?: string;
  eventId?: number;
  eventName?: string;
  providerId?: number;
}

export interface CreateBookingResult {
  success: boolean;
  bookingId?: number;
  eventId?: number;
  invoiceId?: number;
  error?: string;
}

export async function createBooking(params: CreateBookingParams): Promise<CreateBookingResult> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { userId, serviceId, startDate, endDate, quantity = 1, notes, eventId, eventName, providerId } = params;

  // 1. التحقق من التوافر أولاً
  const availability = await checkServiceAvailability({ serviceId, startDate, endDate, quantity });
  if (!availability.available) {
    return { success: false, error: availability.reason };
  }

  // 2. جلب بيانات الخدمة لحساب السعر
  const [service] = await db
    .select()
    .from(services)
    .where(eq(services.id, serviceId))
    .limit(1);

  if (!service) {
    return { success: false, error: "الخدمة غير موجودة" };
  }

  // 3. حساب السعر
  const durationMs = endDate - startDate;
  const durationDays = Math.ceil(durationMs / (1000 * 60 * 60 * 24));
  const durationHours = Math.ceil(durationMs / (1000 * 60 * 60));

  let totalPrice: number;
  if (service.pricePerDay) {
    totalPrice = parseFloat(service.pricePerDay) * durationDays * quantity;
  } else if (service.pricePerHour) {
    totalPrice = parseFloat(service.pricePerHour) * durationHours * quantity;
  } else {
    return { success: false, error: "لم يتم تحديد سعر للخدمة" };
  }

  // 4. إنشاء أو ربط المناسبة
  let finalEventId = eventId;
  
  if (!finalEventId && eventName) {
    const [newEvent] = await db.insert(clientEvents).values({
      userId,
      name: eventName,
      eventDate: new Date(startDate),
      status: "planning",
    });
    finalEventId = (newEvent as any).insertId;
  }

  // 5. إنشاء الحجز
  const [bookingResult] = await db.insert(bookings).values({
    orgId: (service as any).orgId ?? null,
    userId,
    serviceId,
    providerId: providerId || null,
    startDate,
    endDate,
    totalPrice: totalPrice.toFixed(2),
    deposit: service.deposit,
    status: "pending",
    paymentStatus: "pending",
    notes,
  });

  const bookingId = (bookingResult as any).insertId;

  // 6. تحديث عدد الحجوزات للخدمة
  await db
    .update(services)
    .set({ totalBookings: sql`${services.totalBookings} + 1` })
    .where(eq(services.id, serviceId));

  // 7. إنشاء مهمة مرتبطة بالمناسبة (فقط إذا كان saleType = inside_mahfal)
  // منطق البيع: inside_mahfal يتحول لمهمة, outside_mahfal ينتهي في السوق
  if (finalEventId && service.saleType === 'inside_mahfal') {
    await db.insert(clientTasks).values({
      eventId: finalEventId,
      userId,
      name: `حجز: ${service.title}`,
      description: `حجز خدمة ${service.title} من ${service.supplierName}`,
      category: "booking",
      executionType: "mahfal",
      mahfalBookingId: bookingId,
      estimatedCost: totalPrice.toFixed(2),
      dueDate: new Date(startDate),
      status: "pending",
      priority: "high",
    });
  }

  // 8. إنشاء إشعار للمورد
  if (service.userId) {
    await db.insert(notifications).values({
      userId: service.userId,
      type: "booking_created",
      title: "حجز جديد",
      message: `لديك حجز جديد لخدمة "${service.title}"`,
      metadata: JSON.stringify({ bookingId, serviceId }),
      isRead: false,
    });
  }

  // 9. إنشاء الفاتورة
  const invoiceNumber = `INV-${new Date().getFullYear()}-${String(bookingId).padStart(5, '0')}`;
  const [invoiceResult] = await db.insert(invoices).values({
    bookingId,
    facilityId: service.facilityId || 0,
    customerId: userId,
    invoiceNumber,
    title: `فاتورة حجز - ${service.title}`,
    subtotal: totalPrice.toFixed(2),
    total: totalPrice.toFixed(2),
    status: "draft",
    dueDate: new Date(startDate),
  });

  return {
    success: true,
    bookingId,
    eventId: finalEventId,
    invoiceId: (invoiceResult as any).insertId,
  };
}

// ============================================
// 3. تحديث حالة الحجز
// ============================================

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";

export interface UpdateBookingStatusParams {
  bookingId: number;
  status: BookingStatus;
  userId: number;
  userRole: string;
  orgId?: number | null;
  reason?: string;
}

export async function updateBookingStatus(params: UpdateBookingStatusParams): Promise<{ success: boolean; error?: string }> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { bookingId, status, userId, userRole, orgId, reason } = params;

  // 1. جلب الحجز الحالي
  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, bookingId))
    .limit(1);

  if (!booking) {
    return { success: false, error: "الحجز غير موجود" };
  }

  if (orgId != null && booking.orgId != null && booking.orgId !== orgId) {
    return { success: false, error: "الحجز خارج نطاق المؤسسة الحالية" };
  }

  // 2. التحقق من الصلاحيات
  const [service] = await db
    .select()
    .from(services)
    .where(eq(services.id, booking.serviceId))
    .limit(1);

  if (orgId != null && service?.orgId != null && service.orgId !== orgId) {
    return { success: false, error: "الخدمة خارج نطاق المؤسسة الحالية" };
  }

  const isOwner = booking.userId === userId;
  const isVendor = service?.userId === userId;
  const isAdmin = userRole === "admin";

  if (status === "confirmed" && !isVendor && !isAdmin) {
    return { success: false, error: "فقط مقدم الخدمة أو الأدمن يمكنه تأكيد الحجز" };
  }

  if (status === "cancelled") {
    if (!isOwner && !isVendor && !isAdmin) {
      return { success: false, error: "لا يمكنك إلغاء هذا الحجز" };
    }
  }

  if (status === "completed" && !isVendor && !isAdmin) {
    return { success: false, error: "فقط مقدم الخدمة أو الأدمن يمكنه إكمال الحجز" };
  }

  // ─── حالة completed: تفويض كامل لـ finalizeOrderAndExportService ───
  if (status === "completed") {
    const result = await finalizeOrderAndExportService({
      bookingId,
      userId,
      userRole: userRole || (isAdmin ? "admin" : "provider"),
      orgId,
      reason,
    });
    return { success: result.success, error: result.error };
  }

  // 3. تحديث الحالة (لغير completed)
  const updateData: Record<string, any> = { status };
  
  if (status === "cancelled") {
    updateData.cancelledBy = userId;
    updateData.cancelledAt = new Date();
    updateData.cancellationReason = reason;
  }

  await db
    .update(bookings)
    .set(updateData)
    .where(eq(bookings.id, bookingId));

  // 4. تسجيل التغيير في السجل
  const historyEntry = {
    action: `status_changed_to_${status}`,
    by: userId,
    at: new Date().toISOString(),
    reason,
  };

  const currentHistory = booking.modificationHistory 
    ? JSON.parse(booking.modificationHistory) 
    : [];
  currentHistory.push(historyEntry);

  await db
    .update(bookings)
    .set({ modificationHistory: JSON.stringify(currentHistory) })
    .where(eq(bookings.id, bookingId));

  // 5. إرسال إشعارات
  const notificationTargets: number[] = [];
  
  if (status === "confirmed" && booking.userId !== userId) {
    notificationTargets.push(booking.userId);
  }
  
  if (status === "cancelled") {
    if (booking.userId !== userId) notificationTargets.push(booking.userId);
    if (service?.userId && service.userId !== userId) notificationTargets.push(service.userId);
  }

  for (const targetUserId of notificationTargets) {
    const notificationType = status === "confirmed" ? "booking_confirmed" : "booking_cancelled";
    await db.insert(notifications).values({
      userId: targetUserId,
      type: notificationType,
      title: status === "confirmed" ? "تم تأكيد حجزك" : "تم إلغاء الحجز",
      message: status === "confirmed" 
        ? `تم تأكيد حجزك لخدمة "${service?.title}"`
        : `تم إلغاء الحجز لخدمة "${service?.title}"${reason ? `: ${reason}` : ''}`,
      metadata: JSON.stringify({ bookingId }),
      isRead: false,
    });
  }

  // 6. تحديث حالة المهمة المرتبطة
  await db
    .update(clientTasks)
    .set({ 
      status: status === "cancelled" ? "cancelled" : 
              status === "confirmed" ? "in_progress" : "pending"
    })
    .where(eq(clientTasks.mahfalBookingId, bookingId));

  return { success: true };
}

// ============================================
// 4. جلب التواريخ المحجوزة للخدمة
// ============================================

export async function getBookedDates(serviceId: number, month: number, year: number): Promise<{ start: number; end: number }[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const startOfMonth = new Date(year, month - 1, 1).getTime();
  const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999).getTime();

  const bookedDates = await db
    .select({
      startDate: bookings.startDate,
      endDate: bookings.endDate,
    })
    .from(bookings)
    .where(
      and(
        eq(bookings.serviceId, serviceId),
        ne(bookings.status, "cancelled"),
        lte(bookings.startDate, endOfMonth),
        gte(bookings.endDate, startOfMonth)
      )
    );

  return bookedDates.map((b) => ({
    start: Number(b.startDate),
    end: Number(b.endDate),
  }));
}

// ============================================
// 5. توليد المهام التلقائية عند الحجز
// ============================================

export interface TaskTemplate {
  name: string;
  description: string;
  daysBeforeEvent: number;
  priority: "low" | "medium" | "high";
}

// قوالب المهام الافتراضية حسب نوع الخدمة
export const DEFAULT_TASK_TEMPLATES: Record<string, TaskTemplate[]> = {
  default: [
    { name: "تأكيد الحجز مع مقدم الخدمة", description: "التواصل مع مقدم الخدمة لتأكيد الحجز والتفاصيل", daysBeforeEvent: 7, priority: "high" },
    { name: "تجهيز الخدمة", description: "التأكد من جاهزية الخدمة قبل الموعد", daysBeforeEvent: 3, priority: "medium" },
    { name: "التسليم والتنفيذ", description: "استلام الخدمة وتنفيذها في الموعد المحدد", daysBeforeEvent: 0, priority: "high" },
  ],
  venue: [
    { name: "تأكيد حجز القاعة", description: "التواصل مع إدارة القاعة لتأكيد الحجز", daysBeforeEvent: 14, priority: "high" },
    { name: "زيارة الموقع", description: "زيارة القاعة للتأكد من المواصفات", daysBeforeEvent: 7, priority: "medium" },
    { name: "تجهيز القاعة", description: "التنسيق مع القاعة لتجهيزها قبل المناسبة", daysBeforeEvent: 1, priority: "high" },
    { name: "استلام القاعة", description: "استلام القاعة والتأكد من جاهزيتها", daysBeforeEvent: 0, priority: "high" },
  ],
  catering: [
    { name: "تأكيد قائمة الطعام", description: "تأكيد القائمة النهائية مع المطعم", daysBeforeEvent: 7, priority: "high" },
    { name: "تأكيد عدد الضيوف", description: "إبلاغ المطعم بالعدد النهائي للضيوف", daysBeforeEvent: 3, priority: "high" },
    { name: "استلام الطعام", description: "استلام الطعام والتأكد من الجودة", daysBeforeEvent: 0, priority: "high" },
  ],
  photography: [
    { name: "جلسة تخطيط التصوير", description: "الاتفاق مع المصور على أماكن ولقطات التصوير", daysBeforeEvent: 7, priority: "medium" },
    { name: "تأكيد موعد التصوير", description: "تأكيد الموعد والمكان مع المصور", daysBeforeEvent: 2, priority: "high" },
    { name: "جلسة التصوير", description: "تنفيذ جلسة التصوير", daysBeforeEvent: 0, priority: "high" },
  ],
};

export async function generateBookingTasks(
  bookingId: number,
  eventId: number,
  userId: number,
  serviceType: string,
  eventDate: Date
): Promise<number[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const templates = DEFAULT_TASK_TEMPLATES[serviceType] || DEFAULT_TASK_TEMPLATES.default;
  const createdTaskIds: number[] = [];

  for (const template of templates) {
    const dueDate = new Date(eventDate);
    dueDate.setDate(dueDate.getDate() - template.daysBeforeEvent);

    const [result] = await db.insert(clientTasks).values({
      eventId,
      userId,
      mahfalBookingId: bookingId,
      name: template.name,
      description: template.description,
      category: serviceType,
      executionType: "mahfal",
      dueDate,
      status: "pending",
      priority: template.priority,
      reminderEnabled: true,
      reminderDaysBefore: Math.min(template.daysBeforeEvent, 3),
    });

    createdTaskIds.push((result as any).insertId);
  }

  return createdTaskIds;
}
