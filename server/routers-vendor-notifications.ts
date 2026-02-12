import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { notifications, bookings, services, users, facilities } from "../drizzle/schema";
import { eq, and, desc, sql, or, isNull, gt, lte } from "drizzle-orm";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";

/**
 * Vendor Notifications Router
 * نظام الإشعارات الفوري للمورد
 */
export const vendorNotificationsRouter = router({
  // جلب إشعارات المورد
  getNotifications: protectedProcedure
    .input(z.object({
      limit: zLocalizedNumber().min(1).max(50).default(20),
      page: zLocalizedNumber().min(1).default(1),
      unreadOnly: z.boolean().default(false),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const userId = ctx.user.id;
      const offset = (input.page - 1) * input.limit;

      // بناء الشرط
      let whereCondition = eq(notifications.userId, userId);
      if (input.unreadOnly) {
        whereCondition = and(
          eq(notifications.userId, userId),
          eq(notifications.isRead, false)
        ) as any;
      }

      // جلب الإشعارات
      const notificationsList = await db
        .select()
        .from(notifications)
        .where(whereCondition)
        .orderBy(desc(notifications.createdAt))
        .limit(input.limit)
        .offset(offset);

      // عدد الإشعارات الإجمالي
      const [{ count }] = await db
        .select({ count: sql<number>`count(*)` })
        .from(notifications)
        .where(whereCondition);

      // عدد الإشعارات غير المقروءة
      const [{ unreadCount }] = await db
        .select({ unreadCount: sql<number>`count(*)` })
        .from(notifications)
        .where(and(
          eq(notifications.userId, userId),
          eq(notifications.isRead, false)
        ));

      return {
        notifications: notificationsList,
        total: Number(count),
        unreadCount: Number(unreadCount),
        pages: Math.ceil(Number(count) / input.limit)
      };
    }),

  // عدد الإشعارات غير المقروءة
  getUnreadCount: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const userId = ctx.user.id;

      const [{ count }] = await db
        .select({ count: sql<number>`count(*)` })
        .from(notifications)
        .where(and(
          eq(notifications.userId, userId),
          eq(notifications.isRead, false)
        ));

      return { count: Number(count) };
    }),

  // تحديد إشعار كمقروء
  markAsRead: protectedProcedure
    .input(z.object({
      notificationId: zLocalizedNumber(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const userId = ctx.user.id;

      await db
        .update(notifications)
        .set({ 
          isRead: true,
          readAt: new Date()
        })
        .where(and(
          eq(notifications.id, input.notificationId),
          eq(notifications.userId, userId)
        ));

      return { success: true };
    }),

  // تحديد جميع الإشعارات كمقروءة
  markAllAsRead: protectedProcedure
    .mutation(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const userId = ctx.user.id;

      await db
        .update(notifications)
        .set({ 
          isRead: true,
          readAt: new Date()
        })
        .where(and(
          eq(notifications.userId, userId),
          eq(notifications.isRead, false)
        ));

      return { success: true };
    }),

  // حذف إشعار
  deleteNotification: protectedProcedure
    .input(z.object({
      notificationId: zLocalizedNumber(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      const userId = ctx.user.id;

      await db
        .delete(notifications)
        .where(and(
          eq(notifications.id, input.notificationId),
          eq(notifications.userId, userId)
        ));

      return { success: true };
    }),

  // إنشاء إشعار جديد (للاستخدام الداخلي)
  createNotification: protectedProcedure
    .input(z.object({
      userId: zLocalizedNumber(),
      title: z.string(),
      message: z.string(),
      type: z.enum([
        "booking_created", "booking_confirmed", "booking_cancelled", "booking_reminder",
        "payment_success", "payment_failed", "payment_refund",
        "review_request", "review_reply",
        "promotion", "announcement", "system", "custom"
      ]),
      priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
      relatedId: zLocalizedNumber().optional(),
      actionUrl: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const [notification] = await db
        .insert(notifications)
        .values({
          userId: input.userId,
          title: input.title,
          message: input.message,
          type: input.type,
          priority: input.priority,
          relatedId: input.relatedId,
          actionUrl: input.actionUrl,
          channels: JSON.stringify(["in_app"]),
        })
        .$returningId();

      return { success: true, notificationId: notification.id };
    }),
});

// دالة مساعدة لإرسال إشعار للمورد عند حجز جديد
export async function notifyVendorNewBooking(
  vendorUserId: number,
  bookingId: number,
  serviceName: string,
  customerName: string,
  bookingDate: Date
) {
  const db = await getDb();
  if (!db) return;
  
  const formattedDate = bookingDate.toLocaleDateString('ar-SA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  await db.insert(notifications).values({
    userId: vendorUserId,
    title: "حجز جديد 🎉",
    message: `لديك حجز جديد من ${customerName} لخدمة "${serviceName}" بتاريخ ${formattedDate}`,
    type: "booking_created",
    priority: "high",
    relatedId: bookingId,
    actionUrl: `/vendor/bookings/${bookingId}`,
    channels: JSON.stringify(["in_app", "push"]),
  });
}

// دالة مساعدة لإرسال إشعار للمورد عند تأكيد الدفع
export async function notifyVendorPaymentReceived(
  vendorUserId: number,
  bookingId: number,
  amount: number,
  customerName: string
) {
  const db = await getDb();
  if (!db) return;

  await db.insert(notifications).values({
    userId: vendorUserId,
    title: "تم استلام الدفع ✅",
    message: `تم استلام مبلغ ${amount} ر.س من ${customerName}`,
    type: "payment_success",
    priority: "medium",
    relatedId: bookingId,
    actionUrl: `/vendor/bookings/${bookingId}`,
    channels: JSON.stringify(["in_app"]),
  });
}

// دالة مساعدة لإرسال إشعار للمورد عند إلغاء حجز
export async function notifyVendorBookingCancelled(
  vendorUserId: number,
  bookingId: number,
  serviceName: string,
  customerName: string,
  reason?: string
) {
  const db = await getDb();
  if (!db) return;

  await db.insert(notifications).values({
    userId: vendorUserId,
    title: "تم إلغاء حجز ❌",
    message: `قام ${customerName} بإلغاء حجز "${serviceName}"${reason ? `. السبب: ${reason}` : ''}`,
    type: "booking_cancelled",
    priority: "high",
    relatedId: bookingId,
    actionUrl: `/vendor/bookings/${bookingId}`,
    channels: JSON.stringify(["in_app", "push"]),
  });
}

// دالة مساعدة لإرسال إشعار تذكير بموعد الحجز
export async function notifyVendorBookingReminder(
  vendorUserId: number,
  bookingId: number,
  serviceName: string,
  customerName: string,
  bookingDate: Date
) {
  const db = await getDb();
  if (!db) return;
  
  const formattedDate = bookingDate.toLocaleDateString('ar-SA', {
    day: 'numeric',
    month: 'long'
  });
  const formattedTime = bookingDate.toLocaleTimeString('ar-SA', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });

  await db.insert(notifications).values({
    userId: vendorUserId,
    title: "تذكير بموعد حجز ⏰",
    message: `لديك حجز قادم غداً: "${serviceName}" للعميل ${customerName} الساعة ${formattedTime}`,
    type: "booking_reminder",
    priority: "high",
    relatedId: bookingId,
    actionUrl: `/vendor/bookings/${bookingId}`,
    channels: JSON.stringify(["in_app", "push"]),
  });
}

// دالة مساعدة لإرسال إشعار عند استلام تقييم جديد
export async function notifyVendorNewReview(
  vendorUserId: number,
  serviceId: number,
  serviceName: string,
  customerName: string,
  rating: number
) {
  const db = await getDb();
  if (!db) return;
  
  const stars = "⭐".repeat(rating);

  await db.insert(notifications).values({
    userId: vendorUserId,
    title: "تقييم جديد",
    message: `قام ${customerName} بتقييم خدمة "${serviceName}" ${stars}`,
    type: "review_request",
    priority: "medium",
    relatedId: serviceId,
    actionUrl: `/vendor/reviews`,
    channels: JSON.stringify(["in_app"]),
  });
}
