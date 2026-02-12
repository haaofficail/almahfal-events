import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * إجراءات tRPC للتذكيرات - منصة محفل
 */

import { z } from "zod";
import { router, protectedProcedure, adminProcedure } from "./_core/trpc";
import { 
  runAllReminders, 
  getReminderStats,
  getTimeUntilEvent,
  processUpcomingReminders,
  processOverdueTasks,
  processPendingVendorConfirmations,
  processReviewRequests,
} from "./reminder-system";
import { getDb } from "./db";
import { notifications, bookings, services } from "../drizzle/schema";
import { eq, and, desc, sql } from "drizzle-orm";

export const remindersRouter = router({
  /**
   * تشغيل جميع التذكيرات (للأدمن فقط)
   */
  runAll: adminProcedure.mutation(async () => {
    const result = await runAllReminders();
    return result;
  }),

  /**
   * إحصائيات التذكيرات
   */
  getStats: adminProcedure.query(async () => {
    return await getReminderStats();
  }),

  /**
   * تشغيل تذكيرات الحجوزات القادمة
   */
  processUpcoming: adminProcedure.mutation(async () => {
    return await processUpcomingReminders();
  }),

  /**
   * تشغيل تنبيهات المهام المتأخرة
   */
  processOverdue: adminProcedure.mutation(async () => {
    return await processOverdueTasks();
  }),

  /**
   * تشغيل تنبيهات الحجوزات المعلقة
   */
  processPending: adminProcedure.mutation(async () => {
    return await processPendingVendorConfirmations();
  }),

  /**
   * تشغيل طلبات التقييم
   */
  processReviews: adminProcedure.mutation(async () => {
    return await processReviewRequests();
  }),

  /**
   * الحصول على الحجوزات القادمة مع العد التنازلي
   */
  getUpcomingWithCountdown: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    const now = Date.now();
    const monthFromNow = now + 30 * 24 * 60 * 60 * 1000;

    const upcomingBookings = await db
      .select({
        booking: bookings,
        service: services,
      })
      .from(bookings)
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .where(
        and(
          eq(bookings.userId, ctx.user.id),
          eq(bookings.status, "confirmed"),
          sql`${bookings.startDate} >= ${now}`,
          sql`${bookings.startDate} <= ${monthFromNow}`
        )
      )
      .orderBy(bookings.startDate)
      .limit(10);

    return upcomingBookings.map(({ booking, service }) => ({
      id: booking.id,
      serviceName: service.title,
      serviceImage: null, // يمكن إضافة الصورة لاحقاً
      startDate: booking.startDate,
      endDate: booking.endDate,
      countdown: getTimeUntilEvent(booking.startDate),
      status: booking.status,
    }));
  }),

  /**
   * الحصول على إشعارات المستخدم
   */
  getMyNotifications: protectedProcedure
    .input(z.object({
      limit: zLocalizedNumber().min(1).max(50).default(20),
      offset: zLocalizedNumber().min(0).default(0),
      unreadOnly: z.boolean().default(false),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return { notifications: [], total: 0, unreadCount: 0 };

      const conditions = [eq(notifications.userId, ctx.user.id)];
      if (input.unreadOnly) {
        conditions.push(eq(notifications.isRead, false));
      }

      const [notificationsList, totalResult, unreadResult] = await Promise.all([
        db
          .select()
          .from(notifications)
          .where(and(...conditions))
          .orderBy(desc(notifications.createdAt))
          .limit(input.limit)
          .offset(input.offset),
        db
          .select({ count: sql<number>`COUNT(*)` })
          .from(notifications)
          .where(eq(notifications.userId, ctx.user.id)),
        db
          .select({ count: sql<number>`COUNT(*)` })
          .from(notifications)
          .where(
            and(
              eq(notifications.userId, ctx.user.id),
              eq(notifications.isRead, false)
            )
          ),
      ]);

      return {
        notifications: notificationsList,
        total: totalResult[0]?.count || 0,
        unreadCount: unreadResult[0]?.count || 0,
      };
    }),

  /**
   * تحديد إشعار كمقروء
   */
  markAsRead: protectedProcedure
    .input(z.object({
      notificationId: zLocalizedNumber(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .update(notifications)
        .set({ 
          isRead: true,
          readAt: new Date(),
        })
        .where(
          and(
            eq(notifications.id, input.notificationId),
            eq(notifications.userId, ctx.user.id)
          )
        );

      return { success: true };
    }),

  /**
   * تحديد جميع الإشعارات كمقروءة
   */
  markAllAsRead: protectedProcedure.mutation(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    await db
      .update(notifications)
      .set({ 
        isRead: true,
        readAt: new Date(),
      })
      .where(
        and(
          eq(notifications.userId, ctx.user.id),
          eq(notifications.isRead, false)
        )
      );

    return { success: true };
  }),

  /**
   * حذف إشعار
   */
  delete: protectedProcedure
    .input(z.object({
      notificationId: zLocalizedNumber(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .delete(notifications)
        .where(
          and(
            eq(notifications.id, input.notificationId),
            eq(notifications.userId, ctx.user.id)
          )
        );

      return { success: true };
    }),
});
