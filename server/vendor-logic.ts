/**
 * منطق المورد - منصة محفل
 * المورد يستطيع تأكيد الحجز تشغيلياً حتى لو حالة الدفع Pending
 * تأكيد المورد لا يغيّر الحالة المالية
 * الحالة المالية تُدار فقط من الأدمن
 */

import { getDb } from "./db";
import { 
  bookings, 
  bookingHistory, 
  notifications, 
  users,
  clientTasks,
  taskHistory
} from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

// أنواع الإجراءات
export type VendorAction = "confirmed" | "rejected" | "completed";

// واجهة نتيجة الإجراء
export interface VendorActionResult {
  success: boolean;
  message: string;
  bookingId: number;
  action: VendorAction;
  historyId?: number;
}

/**
 * تسجيل إجراء في سجل الحجز
 */
export async function logBookingAction(params: {
  bookingId: number;
  action: VendorAction | "created" | "cancelled" | "modified" | "payment_received" | "payment_refunded" | "task_added" | "task_updated" | "note_added";
  performedBy: number;
  performedByRole: "user" | "provider" | "admin";
  previousValue?: any;
  newValue?: any;
  notes?: string;
}) {
  const db = await getDb();
  if (!db) return null;

  const [result] = await db.insert(bookingHistory).values({
    bookingId: params.bookingId,
    action: params.action,
    performedBy: params.performedBy,
    performedByRole: params.performedByRole,
    previousValue: params.previousValue ? JSON.stringify(params.previousValue) : null,
    newValue: params.newValue ? JSON.stringify(params.newValue) : null,
    notes: params.notes,
  });

  return result.insertId;
}

/**
 * إرسال إشعار للعميل والأدمن
 */
export async function notifyClientAndAdmin(params: {
  bookingId: number;
  clientId: number;
  title: string;
  message: string;
  type: "booking_confirmed" | "booking_cancelled" | "system";
}) {
  const db = await getDb();
  if (!db) return;

  // إشعار العميل
  await db.insert(notifications).values({
    userId: params.clientId,
    type: params.type,
    title: params.title,
    message: params.message,
    isRead: false,
    relatedId: params.bookingId,
    createdAt: new Date(),
  });

  // إشعار الأدمن (جميع المستخدمين بدور admin)
  const admins = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.role, "admin"));

  for (const admin of admins) {
    await db.insert(notifications).values({
      userId: admin.id,
      type: "system",
      title: `[إشعار أدمن] ${params.title}`,
      message: params.message,
      isRead: false,
      relatedId: params.bookingId,
      createdAt: new Date(),
    });
  }
}

/**
 * تأكيد الحجز تشغيلياً من المورد
 * لا يغير حالة الدفع - فقط الحالة التشغيلية
 */
export async function vendorConfirmBooking(params: {
  bookingId: number;
  vendorId: number;
  notes?: string;
}): Promise<VendorActionResult> {
  const db = await getDb();
  if (!db) {
    return { success: false, message: "خطأ في الاتصال بقاعدة البيانات", bookingId: params.bookingId, action: "confirmed" };
  }

  // جلب الحجز
  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, params.bookingId))
    .limit(1);

  if (!booking) {
    return { success: false, message: "الحجز غير موجود", bookingId: params.bookingId, action: "confirmed" };
  }

  // التحقق من أن الحجز ليس ملغي أو مكتمل
  if (booking.status === "cancelled") {
    return { success: false, message: "لا يمكن تأكيد حجز ملغي", bookingId: params.bookingId, action: "confirmed" };
  }

  if (booking.status === "completed") {
    return { success: false, message: "الحجز مكتمل بالفعل", bookingId: params.bookingId, action: "confirmed" };
  }

  const previousStatus = booking.status;

  // تحديث حالة الحجز التشغيلية فقط (لا نغير paymentStatus)
  await db
    .update(bookings)
    .set({
      status: "confirmed",
      updatedAt: new Date(),
    })
    .where(eq(bookings.id, params.bookingId));

  // تسجيل في السجل
  const historyId = await logBookingAction({
    bookingId: params.bookingId,
    action: "confirmed",
    performedBy: params.vendorId,
    performedByRole: "provider",
    previousValue: { status: previousStatus },
    newValue: { status: "confirmed" },
    notes: params.notes || "تأكيد تشغيلي من المورد",
  });

  // إشعار العميل والأدمن
  await notifyClientAndAdmin({
    bookingId: params.bookingId,
    clientId: booking.userId,
    title: "تم تأكيد حجزك",
    message: `تم تأكيد حجزك رقم ${params.bookingId} من قبل مقدم الخدمة`,
    type: "booking_confirmed",
  });

  return {
    success: true,
    message: "تم تأكيد الحجز بنجاح",
    bookingId: params.bookingId,
    action: "confirmed",
    historyId: historyId || undefined,
  };
}

/**
 * رفض الحجز من المورد
 */
export async function vendorRejectBooking(params: {
  bookingId: number;
  vendorId: number;
  reason: string;
}): Promise<VendorActionResult> {
  const db = await getDb();
  if (!db) {
    return { success: false, message: "خطأ في الاتصال بقاعدة البيانات", bookingId: params.bookingId, action: "rejected" };
  }

  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, params.bookingId))
    .limit(1);

  if (!booking) {
    return { success: false, message: "الحجز غير موجود", bookingId: params.bookingId, action: "rejected" };
  }

  if (booking.status === "cancelled" || booking.status === "completed") {
    return { success: false, message: "لا يمكن رفض هذا الحجز", bookingId: params.bookingId, action: "rejected" };
  }

  const previousStatus = booking.status;

  // تحديث حالة الحجز
  await db
    .update(bookings)
    .set({
      status: "cancelled",
      cancellationReason: params.reason,
      cancelledBy: params.vendorId,
      cancelledAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(bookings.id, params.bookingId));

  // تسجيل في السجل
  const historyId = await logBookingAction({
    bookingId: params.bookingId,
    action: "rejected",
    performedBy: params.vendorId,
    performedByRole: "provider",
    previousValue: { status: previousStatus },
    newValue: { status: "cancelled", reason: params.reason },
    notes: `رفض من المورد: ${params.reason}`,
  });

  // إشعار العميل والأدمن
  await notifyClientAndAdmin({
    bookingId: params.bookingId,
    clientId: booking.userId,
    title: "تم رفض حجزك",
    message: `تم رفض حجزك رقم ${params.bookingId}. السبب: ${params.reason}`,
    type: "booking_cancelled",
  });

  return {
    success: true,
    message: "تم رفض الحجز",
    bookingId: params.bookingId,
    action: "rejected",
    historyId: historyId || undefined,
  };
}

/**
 * إكمال الحجز من المورد
 */
export async function vendorCompleteBooking(params: {
  bookingId: number;
  vendorId: number;
  notes?: string;
}): Promise<VendorActionResult> {
  const db = await getDb();
  if (!db) {
    return { success: false, message: "خطأ في الاتصال بقاعدة البيانات", bookingId: params.bookingId, action: "completed" };
  }

  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, params.bookingId))
    .limit(1);

  if (!booking) {
    return { success: false, message: "الحجز غير موجود", bookingId: params.bookingId, action: "completed" };
  }

  if (booking.status !== "confirmed") {
    return { success: false, message: "يجب تأكيد الحجز أولاً قبل إكماله", bookingId: params.bookingId, action: "completed" };
  }

  const previousStatus = booking.status;

  // تحديث حالة الحجز
  await db
    .update(bookings)
    .set({
      status: "completed",
      updatedAt: new Date(),
    })
    .where(eq(bookings.id, params.bookingId));

  // تسجيل في السجل
  const historyId = await logBookingAction({
    bookingId: params.bookingId,
    action: "completed",
    performedBy: params.vendorId,
    performedByRole: "provider",
    previousValue: { status: previousStatus },
    newValue: { status: "completed" },
    notes: params.notes || "إكمال من المورد",
  });

  // إشعار العميل والأدمن
  await notifyClientAndAdmin({
    bookingId: params.bookingId,
    clientId: booking.userId,
    title: "تم إكمال حجزك",
    message: `تم إكمال حجزك رقم ${params.bookingId} بنجاح`,
    type: "system",
  });

  return {
    success: true,
    message: "تم إكمال الحجز بنجاح",
    bookingId: params.bookingId,
    action: "completed",
    historyId: historyId || undefined,
  };
}

/**
 * تسجيل تغيير في المهمة
 */
export async function logTaskAction(params: {
  taskId: number;
  action: "created" | "status_changed" | "assigned" | "unassigned" | "due_date_changed" | "note_added" | "attachment_added" | "completed" | "blocked" | "unblocked";
  performedBy: number;
  performedByRole: "user" | "provider" | "admin";
  previousValue?: any;
  newValue?: any;
  notes?: string;
}) {
  const db = await getDb();
  if (!db) return null;

  const [result] = await db.insert(taskHistory).values({
    taskId: params.taskId,
    action: params.action,
    performedBy: params.performedBy,
    performedByRole: params.performedByRole,
    previousValue: params.previousValue ? JSON.stringify(params.previousValue) : null,
    newValue: params.newValue ? JSON.stringify(params.newValue) : null,
    notes: params.notes,
  });

  return result.insertId;
}

/**
 * جلب سجل الحجز
 */
export async function getBookingHistory(bookingId: number) {
  const db = await getDb();
  if (!db) return [];

  const history = await db
    .select({
      id: bookingHistory.id,
      action: bookingHistory.action,
      performedBy: bookingHistory.performedBy,
      performedByRole: bookingHistory.performedByRole,
      previousValue: bookingHistory.previousValue,
      newValue: bookingHistory.newValue,
      notes: bookingHistory.notes,
      createdAt: bookingHistory.createdAt,
      performerName: users.name,
    })
    .from(bookingHistory)
    .leftJoin(users, eq(bookingHistory.performedBy, users.id))
    .where(eq(bookingHistory.bookingId, bookingId))
    .orderBy(bookingHistory.createdAt);

  return history;
}

/**
 * جلب سجل المهمة
 */
export async function getTaskHistory(taskId: number) {
  const db = await getDb();
  if (!db) return [];

  const history = await db
    .select({
      id: taskHistory.id,
      action: taskHistory.action,
      performedBy: taskHistory.performedBy,
      performedByRole: taskHistory.performedByRole,
      previousValue: taskHistory.previousValue,
      newValue: taskHistory.newValue,
      notes: taskHistory.notes,
      createdAt: taskHistory.createdAt,
      performerName: users.name,
    })
    .from(taskHistory)
    .leftJoin(users, eq(taskHistory.performedBy, users.id))
    .where(eq(taskHistory.taskId, taskId))
    .orderBy(taskHistory.createdAt);

  return history;
}
