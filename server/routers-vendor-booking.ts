/**
 * إجراءات إدارة حجوزات المورد - منصة محفل
 */

import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { 
  bookings, services, users, facilities, notifications, invoices, clientTasks
} from "../drizzle/schema";
import { eq, and, desc, sql, gte, lte, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

// التحقق من أن المستخدم مورد
const vendorProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== 'provider' && ctx.user.role !== 'admin') {
    throw new TRPCError({ 
      code: 'FORBIDDEN', 
      message: 'هذه الميزة متاحة لمقدمي الخدمات فقط' 
    });
  }
  return next({ ctx });
});

export const vendorBookingRouter = router({
  /**
   * الحصول على تفاصيل حجز للمورد
   */
  getBookingDetails: vendorProcedure
    .input(z.object({
      bookingId: z.number(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // الحصول على منشأة المورد
      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.ownerId, ctx.user.id))
        .limit(1);

      if (!facility) {
        throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على منشأتك" });
      }

      // الحصول على خدمات المنشأة
      const facilityServices = await db
        .select({ id: services.id })
        .from(services)
        .where(eq(services.facilityId, facility.id));

      const serviceIds = facilityServices.map(s => s.id);

      if (serviceIds.length === 0) {
        throw new TRPCError({ code: "NOT_FOUND", message: "لا توجد خدمات" });
      }

      // الحصول على الحجز مع التفاصيل
      const [booking] = await db
        .select({
          booking: bookings,
          service: services,
          customer: users,
        })
        .from(bookings)
        .innerJoin(services, eq(bookings.serviceId, services.id))
        .innerJoin(users, eq(bookings.userId, users.id))
        .where(
          and(
            eq(bookings.id, input.bookingId),
            inArray(bookings.serviceId, serviceIds)
          )
        )
        .limit(1);

      if (!booking) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الحجز غير موجود" });
      }

      // الحصول على المهام المرتبطة
      const bookingTasks = await db
        .select()
        .from(clientTasks)
        .where(eq(clientTasks.mahfalBookingId, input.bookingId))
        .orderBy(clientTasks.dueDate);

      // الحصول على الفاتورة
      const [invoice] = await db
        .select()
        .from(invoices)
        .where(eq(invoices.bookingId, input.bookingId))
        .limit(1);

      return {
        ...booking.booking,
        service: booking.service,
        customer: {
          id: booking.customer.id,
          name: booking.customer.name,
          phone: booking.customer.phone,
          email: booking.customer.email,
          avatar: booking.customer.avatar,
        },
        tasks: bookingTasks,
        invoice,
      };
    }),

  /**
   * تأكيد حجز
   */
  confirmBooking: vendorProcedure
    .input(z.object({
      bookingId: z.number(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // التحقق من ملكية الحجز
      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.ownerId, ctx.user.id))
        .limit(1);

      if (!facility) {
        throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على منشأتك" });
      }

      const facilityServices = await db
        .select({ id: services.id })
        .from(services)
        .where(eq(services.facilityId, facility.id));

      const serviceIds = facilityServices.map(s => s.id);

      const [booking] = await db
        .select()
        .from(bookings)
        .where(
          and(
            eq(bookings.id, input.bookingId),
            inArray(bookings.serviceId, serviceIds),
            eq(bookings.status, "pending")
          )
        )
        .limit(1);

      if (!booking) {
        throw new TRPCError({ 
          code: "NOT_FOUND", 
          message: "الحجز غير موجود أو لا يمكن تأكيده" 
        });
      }

      // تحديث حالة الحجز
      await db
        .update(bookings)
        .set({ 
          status: "confirmed",
          notes: input.notes ? `${booking.notes || ''}\n[تأكيد المورد]: ${input.notes}` : booking.notes,
          updatedAt: new Date(),
        })
        .where(eq(bookings.id, input.bookingId));

      // إرسال إشعار للعميل
      await db.insert(notifications).values({
        userId: booking.userId,
        title: "تم تأكيد حجزك! ✅",
        message: "تم تأكيد حجزك من قبل مقدم الخدمة. يمكنك الآن متابعة تفاصيل الحجز.",
        type: "booking_confirmed",
        priority: "high",
        relatedId: booking.id,
        actionUrl: `/booking-details/${booking.id}`,
        isRead: false,
      });

      return { success: true, message: "تم تأكيد الحجز بنجاح" };
    }),

  /**
   * رفض حجز
   */
  rejectBooking: vendorProcedure
    .input(z.object({
      bookingId: z.number(),
      reason: z.string().min(10, "يرجى توضيح سبب الرفض"),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // التحقق من ملكية الحجز
      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.ownerId, ctx.user.id))
        .limit(1);

      if (!facility) {
        throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على منشأتك" });
      }

      const facilityServices = await db
        .select({ id: services.id })
        .from(services)
        .where(eq(services.facilityId, facility.id));

      const serviceIds = facilityServices.map(s => s.id);

      const [booking] = await db
        .select()
        .from(bookings)
        .where(
          and(
            eq(bookings.id, input.bookingId),
            inArray(bookings.serviceId, serviceIds),
            eq(bookings.status, "pending")
          )
        )
        .limit(1);

      if (!booking) {
        throw new TRPCError({ 
          code: "NOT_FOUND", 
          message: "الحجز غير موجود أو لا يمكن رفضه" 
        });
      }

      // تحديث حالة الحجز
      await db
        .update(bookings)
        .set({ 
          status: "cancelled",
          cancellationReason: input.reason,
          cancelledBy: ctx.user.id,
          cancelledAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(bookings.id, input.bookingId));

      // إرسال إشعار للعميل
      await db.insert(notifications).values({
        userId: booking.userId,
        title: "تم رفض حجزك ❌",
        message: `عذراً، تم رفض حجزك. السبب: ${input.reason}`,
        type: "booking_cancelled",
        priority: "high",
        relatedId: booking.id,
        actionUrl: `/booking-details/${booking.id}`,
        isRead: false,
      });

      return { success: true, message: "تم رفض الحجز" };
    }),

  /**
   * إكمال حجز
   */
  completeBooking: vendorProcedure
    .input(z.object({
      bookingId: z.number(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // التحقق من ملكية الحجز
      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.ownerId, ctx.user.id))
        .limit(1);

      if (!facility) {
        throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على منشأتك" });
      }

      const facilityServices = await db
        .select({ id: services.id })
        .from(services)
        .where(eq(services.facilityId, facility.id));

      const serviceIds = facilityServices.map(s => s.id);

      const [booking] = await db
        .select()
        .from(bookings)
        .where(
          and(
            eq(bookings.id, input.bookingId),
            inArray(bookings.serviceId, serviceIds),
            eq(bookings.status, "confirmed")
          )
        )
        .limit(1);

      if (!booking) {
        throw new TRPCError({ 
          code: "NOT_FOUND", 
          message: "الحجز غير موجود أو لا يمكن إكماله" 
        });
      }

      // تحديث حالة الحجز
      await db
        .update(bookings)
        .set({ 
          status: "completed",
          notes: input.notes ? `${booking.notes || ''}\n[إكمال]: ${input.notes}` : booking.notes,
          updatedAt: new Date(),
        })
        .where(eq(bookings.id, input.bookingId));

      // إرسال إشعار للعميل مع طلب تقييم
      await db.insert(notifications).values({
        userId: booking.userId,
        title: "تم إكمال حجزك! 🎉",
        message: "نأمل أن تكون تجربتك رائعة. شاركنا رأيك وقيّم الخدمة.",
        type: "review_request",
        priority: "medium",
        relatedId: booking.id,
        actionUrl: `/booking-details/${booking.id}`,
        isRead: false,
      });

      return { success: true, message: "تم إكمال الحجز بنجاح" };
    }),

  /**
   * تحديث مهمة حجز
   */
  updateTask: vendorProcedure
    .input(z.object({
      taskId: z.number(),
      status: z.enum(["pending", "in_progress", "completed", "cancelled"]),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // الحصول على المهمة
      const [task] = await db
        .select()
        .from(clientTasks)
        .where(eq(clientTasks.id, input.taskId))
        .limit(1);

      if (!task) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المهمة غير موجودة" });
      }

      // التحقق من ملكية الحجز المرتبط
      if (task.mahfalBookingId) {
        const [facility] = await db
          .select()
          .from(facilities)
          .where(eq(facilities.ownerId, ctx.user.id))
          .limit(1);

        if (!facility) {
          throw new TRPCError({ code: "FORBIDDEN", message: "ليس لديك صلاحية" });
        }

        const facilityServices = await db
          .select({ id: services.id })
          .from(services)
          .where(eq(services.facilityId, facility.id));

        const serviceIds = facilityServices.map(s => s.id);

        const [booking] = await db
          .select()
          .from(bookings)
          .where(
            and(
              eq(bookings.id, task.mahfalBookingId!),
              inArray(bookings.serviceId, serviceIds)
            )
          )
          .limit(1);

        if (!booking) {
          throw new TRPCError({ code: "FORBIDDEN", message: "ليس لديك صلاحية" });
        }
      }

      // تحديث المهمة
      await db
        .update(clientTasks)
        .set({
          status: input.status,
          notes: input.notes || task.notes,
          completedAt: input.status === "completed" ? new Date() : null,
          updatedAt: new Date(),
        })
        .where(eq(clientTasks.id, input.taskId));

      return { success: true, message: "تم تحديث المهمة" };
    }),

  /**
   * الحصول على إحصائيات اليوم
   */
  getTodayStats: vendorProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const [facility] = await db
      .select()
      .from(facilities)
      .where(eq(facilities.ownerId, ctx.user.id))
      .limit(1);

    if (!facility) {
      return {
        todayBookings: 0,
        pendingConfirmation: 0,
        todayRevenue: 0,
        upcomingToday: 0,
      };
    }

    const facilityServices = await db
      .select({ id: services.id })
      .from(services)
      .where(eq(services.facilityId, facility.id));

    const serviceIds = facilityServices.map(s => s.id);

    if (serviceIds.length === 0) {
      return {
        todayBookings: 0,
        pendingConfirmation: 0,
        todayRevenue: 0,
        upcomingToday: 0,
      };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // حجوزات اليوم
    const todayBookingsResult = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(bookings)
      .where(
        and(
          inArray(bookings.serviceId, serviceIds),
          gte(bookings.createdAt, today),
          lte(bookings.createdAt, tomorrow)
        )
      );

    // حجوزات بانتظار التأكيد
    const pendingResult = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(bookings)
      .where(
        and(
          inArray(bookings.serviceId, serviceIds),
          eq(bookings.status, "pending")
        )
      );

    // إيرادات اليوم
    const revenueResult = await db
      .select({ total: sql<number>`COALESCE(SUM(${bookings.totalPrice}), 0)` })
      .from(bookings)
      .where(
        and(
          inArray(bookings.serviceId, serviceIds),
          eq(bookings.status, "confirmed"),
          gte(bookings.createdAt, today),
          lte(bookings.createdAt, tomorrow)
        )
      );

    // مناسبات اليوم
    const todayStart = today.getTime();
    const todayEnd = tomorrow.getTime();
    const upcomingResult = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(bookings)
      .where(
        and(
          inArray(bookings.serviceId, serviceIds),
          eq(bookings.status, "confirmed"),
          sql`${bookings.startDate} >= ${todayStart}`,
          sql`${bookings.startDate} < ${todayEnd}`
        )
      );

    return {
      todayBookings: todayBookingsResult[0]?.count || 0,
      pendingConfirmation: pendingResult[0]?.count || 0,
      todayRevenue: revenueResult[0]?.total || 0,
      upcomingToday: upcomingResult[0]?.count || 0,
    };
  }),

  /**
   * الحصول على الحجوزات القادمة
   */
  getUpcomingBookings: vendorProcedure
    .input(z.object({
      limit: z.number().min(1).max(50).default(10),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.ownerId, ctx.user.id))
        .limit(1);

      if (!facility) {
        return [];
      }

      const facilityServices = await db
        .select({ id: services.id })
        .from(services)
        .where(eq(services.facilityId, facility.id));

      const serviceIds = facilityServices.map(s => s.id);

      if (serviceIds.length === 0) {
        return [];
      }

      const now = Date.now();
      const upcomingBookings = await db
        .select({
          booking: bookings,
          service: services,
          customer: users,
        })
        .from(bookings)
        .innerJoin(services, eq(bookings.serviceId, services.id))
        .innerJoin(users, eq(bookings.userId, users.id))
        .where(
          and(
            inArray(bookings.serviceId, serviceIds),
            eq(bookings.status, "confirmed"),
            sql`${bookings.startDate} >= ${now}`
          )
        )
        .orderBy(bookings.startDate)
        .limit(input.limit);

      return upcomingBookings.map(({ booking, service, customer }) => ({
        id: booking.id,
        serviceName: service.title,
        customerName: customer.name,
        customerPhone: customer.phone,
        startDate: booking.startDate,
        endDate: booking.endDate,
        totalPrice: booking.totalPrice,
        status: booking.status,
        daysUntil: Math.ceil((booking.startDate - now) / (1000 * 60 * 60 * 24)),
      }));
    }),
});
