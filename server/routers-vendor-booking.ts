import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * إجراءات إدارة حجوزات المورد - منصة محفل
 */

import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { vendorOrgProcedure } from "./_core/procedures";
import { assertBookingInOrg } from "./_core/orgGuards";
import { getDb } from "./db";
import { 
  bookings, services, users, facilities, notifications, invoices, clientTasks, bookingHistory, taskHistory
} from "../drizzle/schema";
import { eq, and, desc, sql, gte, lte, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { 
  vendorConfirmBooking, 
  vendorRejectBooking, 
  logBookingAction,
  logTaskAction,
  getBookingHistory,
  getTaskHistory,
  notifyClientAndAdmin
} from "./vendor-logic";
import { updateBookingStatus } from "./booking-logic";

// Vendor (portal) + org scope (multi-tenant)
const vendorProcedure = vendorOrgProcedure;

export const vendorBookingRouter = router({
  /**
   * جلب جميع حجوزات المورد
   */
  listMyBookings: vendorProcedure
    .input(z.object({
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(20),
      status: z.enum(["all", "pending", "confirmed", "cancelled", "completed"]).default("all"),
      search: z.string().optional(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const { page, limit, status, search } = input;
      const offset = (page - 1) * limit;

      // الحصول على منشأة المورد
      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.orgId, ctx.orgId))
        .limit(1);

      if (!facility) {
        return {
          bookings: [],
          pagination: {
            page,
            limit,
            total: 0,
            totalPages: 0,
          },
        };
      }

      // الحصول على خدمات المنشأة
      const facilityServices = await db
        .select({ id: services.id })
        .from(services)
        .where(eq(services.facilityId, facility.id));

      const serviceIds = facilityServices.map(s => s.id);

      if (serviceIds.length === 0) {
        return {
          bookings: [],
          pagination: {
            page,
            limit,
            total: 0,
            totalPages: 0,
          },
        };
      }

      // بناء الشروط
      const conditions = [eq(bookings.orgId, ctx.orgId), inArray(bookings.serviceId, serviceIds)];
      if (status !== "all") {
        conditions.push(eq(bookings.status, status));
      }

      // جلب الحجوزات
      const results = await db
        .select({
          booking: bookings,
          service: services,
          customer: users,
        })
        .from(bookings)
        .innerJoin(services, eq(bookings.serviceId, services.id))
        .innerJoin(users, eq(bookings.userId, users.id))
        .where(and(...conditions))
        .orderBy(desc(bookings.createdAt))
        .limit(limit)
        .offset(offset);

      // عد الإجمالي
      const [totalResult] = await db
        .select({ count: sql<number>`count(*)` })
        .from(bookings)
        .where(and(...conditions));

      const total = Number(totalResult?.count || 0);
      const totalPages = Math.ceil(total / limit);

      return {
        bookings: results.map(({ booking, service, customer }) => ({
          id: booking.id,
          serviceName: service.title,
          customerName: customer.name,
          customerEmail: customer.email,
          customerPhone: customer.phone,
          startDate: booking.startDate,
          endDate: booking.endDate,
          totalPrice: booking.totalPrice,
          status: booking.status,
          createdAt: booking.createdAt,
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      };
    }),

  /**
   * الحصول على تفاصيل حجز للمورد
   */
  getBookingDetails: vendorProcedure
    .input(z.object({
      bookingId: zLocalizedNumber(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      
      await assertBookingInOrg({ db, ctx, bookingId: input.bookingId });
// الحصول على منشأة المورد
      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.orgId, ctx.orgId))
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
            eq(bookings.orgId, ctx.orgId),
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
      bookingId: zLocalizedNumber(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      
      await assertBookingInOrg({ db, ctx, bookingId: input.bookingId });
// التحقق من ملكية الحجز
      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.orgId, ctx.orgId))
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
            eq(bookings.orgId, ctx.orgId),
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

      // استخدام vendor-logic للتأكيد مع التسجيل في السجل
      const result = await vendorConfirmBooking({
        bookingId: input.bookingId,
        vendorId: ctx.user.id,
        notes: input.notes,
      });

      if (!result.success) {
        throw new TRPCError({ code: "BAD_REQUEST", message: result.message });
      }

      return { success: true, message: result.message, historyId: result.historyId };
    }),

  /**
   * رفض حجز
   */
  rejectBooking: vendorProcedure
    .input(z.object({
      bookingId: zLocalizedNumber(),
      reason: z.string().min(10, "يرجى توضيح سبب الرفض"),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      
      await assertBookingInOrg({ db, ctx, bookingId: input.bookingId });
// التحقق من ملكية الحجز
      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.orgId, ctx.orgId))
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
            eq(bookings.orgId, ctx.orgId),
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

      // استخدام vendor-logic للرفض مع التسجيل في السجل
      const result = await vendorRejectBooking({
        bookingId: input.bookingId,
        vendorId: ctx.user.id,
        reason: input.reason,
      });

      if (!result.success) {
        throw new TRPCError({ code: "BAD_REQUEST", message: result.message });
      }

      return { success: true, message: result.message, historyId: result.historyId };
    }),

  /**
   * إكمال حجز
   */
  completeBooking: vendorProcedure
    .input(z.object({
      bookingId: zLocalizedNumber(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      
      await assertBookingInOrg({ db, ctx, bookingId: input.bookingId });
// التحقق من ملكية الحجز
      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.orgId, ctx.orgId))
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
            eq(bookings.orgId, ctx.orgId),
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

      // استخدام مسار الإكمال الموحد (يشمل المعاملة المالية + الفاتورة + التصدير)
      const result = await updateBookingStatus({
        bookingId: input.bookingId,
        status: "completed",
        userId: ctx.user.id,
        userRole: ctx.user.role || "provider",
        orgId: ctx.orgId,
        reason: input.notes,
      });

      if (!result.success) {
        throw new TRPCError({ code: "BAD_REQUEST", message: result.error || "فشل إكمال الحجز" });
      }

      return { success: true, message: "تم إكمال الحجز بنجاح", historyId: undefined };
    }),

  /**
   * تحديث مهمة حجز
   */
  updateTask: vendorProcedure
    .input(z.object({
      taskId: zLocalizedNumber(),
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
          .where(eq(facilities.orgId, ctx.orgId))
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
      .where(eq(facilities.orgId, ctx.orgId))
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
      limit: zLocalizedNumber().min(1).max(50).default(10),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.orgId, ctx.orgId))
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

  /**
   * الحصول على الحجوزات حسب نطاق التاريخ
   */
  getByDateRange: vendorProcedure
    .input(z.object({
      startDate: zLocalizedNumber(),
      endDate: zLocalizedNumber(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // الحصول على منشأة المورد
      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.orgId, ctx.orgId))
        .limit(1);

      if (!facility) {
        return [];
      }

      // الحصول على خدمات المنشأة
      const facilityServices = await db
        .select({ id: services.id })
        .from(services)
        .where(eq(services.facilityId, facility.id));

      const serviceIds = facilityServices.map(s => s.id);

      if (serviceIds.length === 0) {
        return [];
      }

      // الحصول على الحجوزات في النطاق المحدد
      const results = await db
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
            gte(bookings.startDate, input.startDate),
            lte(bookings.startDate, input.endDate),
            eq(bookings.status, 'confirmed')
          )
        )
        .orderBy(bookings.startDate);

      // جلب المهام لكل حجز
      const bookingIds = results.map(r => r.booking.id);
      let tasksMap: Record<number, any[]> = {};
      
      if (bookingIds.length > 0) {
        const tasks = await db
          .select()
          .from(clientTasks)
          .where(inArray(clientTasks.mahfalBookingId, bookingIds));
        
        tasksMap = tasks.reduce((acc, task) => {
          const bid = task.mahfalBookingId!;
          if (!acc[bid]) acc[bid] = [];
          acc[bid].push({
            id: task.id,
            name: task.name,
            status: task.status,
            dueDate: task.dueDate ? new Date(task.dueDate).getTime() : null,
          });
          return acc;
        }, {} as Record<number, any[]>);
      }

      return results.map(r => ({
        id: r.booking.id,
        serviceName: r.service.title,
        customerName: r.customer.name,
        customerPhone: r.customer.email, // TODO: إضافة حقل الهاتف
        startDate: typeof r.booking.startDate === 'number' ? r.booking.startDate : new Date(r.booking.startDate).getTime(),
        endDate: typeof r.booking.endDate === 'number' ? r.booking.endDate : new Date(r.booking.endDate).getTime(),
        status: r.booking.status,
        totalPrice: r.booking.totalPrice,
        location: r.service.city,
        deliveryStarted: (r.booking as any).deliveryStarted || false,
        deliveryCompleted: (r.booking as any).deliveryCompleted || false,
        tasks: tasksMap[r.booking.id] || [],
      }));
    }),

  /**
   * تحديث حالة المهمة (نسخة مبسطة)
   */
  updateTaskStatus: vendorProcedure
    .input(z.object({
      taskId: zLocalizedNumber(),
      status: z.enum(["pending", "completed"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await db
        .update(clientTasks)
        .set({
          status: input.status,
          completedAt: input.status === "completed" ? new Date() : null,
          updatedAt: new Date(),
        })
        .where(eq(clientTasks.id, input.taskId));

      return { success: true };
    }),

  /**
   * تحديث حالة التسليم
   */
  updateDeliveryStatus: vendorProcedure
    .input(z.object({
      bookingId: zLocalizedNumber(),
      type: z.enum(["start", "complete"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const [booking] = await db
        .select()
        .from(bookings)
        .where(and(eq(bookings.id, input.bookingId), eq(bookings.orgId, ctx.orgId)))
        .limit(1);

      if (!booking) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الحجز غير موجود" });
      }

      // تحديث حالة التسليم
      if (input.type === 'start') {
        // بدء التسليم - إضافة إشعار للعميل
        await db.insert(notifications).values({
          userId: booking.userId,
          type: 'system',
          title: 'بدء التسليم',
          message: `تم بدء تسليم حجزك رقم ${booking.id}`,
          isRead: false,
          relatedId: booking.id,
          createdAt: new Date(),
        });
      } else {
        // إكمال التسليم - تحديث حالة الحجز
        await db
          .update(bookings)
          .set({
            status: 'completed',
            updatedAt: new Date(),
          })
          .where(and(eq(bookings.id, input.bookingId), eq(bookings.orgId, ctx.orgId)));

        // إشعار العميل
        await db.insert(notifications).values({
          userId: booking.userId,
          type: 'booking_confirmed',
          title: 'تم الاستلام',
          message: `تم استلام حجزك رقم ${booking.id} بنجاح`,
          isRead: false,
          relatedId: booking.id,
          createdAt: new Date(),
        });
      }

      return { success: true };
    }),
});