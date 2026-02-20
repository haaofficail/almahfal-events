/**
 * إجراءات tRPC للحجز الكامل - منصة محفل
 * يتضمن: التحقق من التوافر، إنشاء الحجز، تحديث الحالة، جلب التواريخ المحجوزة
 */

import { z } from "zod";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import {
  checkServiceAvailability,
  createBooking,
  updateBookingStatus,
  getBookedDates,
  generateBookingTasks,
} from "./booking-logic";
import { getDb } from "./db";
import { bookings, services, clientEvents, clientTasks, users } from "../drizzle/schema";
import { eq, and, desc, sql, gte, lte, ne } from "drizzle-orm";

export const bookingRouter = router({
  /**
   * التحقق من توافر الخدمة لتواريخ معينة
   */
  checkAvailability: publicProcedure
    .input(z.object({
      serviceId: zLocalizedInt(),
      startDate: zLocalizedNumber(), // Unix timestamp ms
      endDate: zLocalizedNumber(),   // Unix timestamp ms
      quantity: zLocalizedInt().optional().default(1),
    }))
    .query(async ({ input }) => {
      const result = await checkServiceAvailability({
        serviceId: input.serviceId,
        startDate: input.startDate,
        endDate: input.endDate,
        quantity: input.quantity,
      });
      return result;
    }),

  /**
   * جلب التواريخ المحجوزة لخدمة معينة (للتقويم)
   */
  getBookedDates: publicProcedure
    .input(z.object({
      serviceId: zLocalizedInt(),
      month: zLocalizedInt().refine((n) => n >= 1 && n <= 12, "شهر غير صحيح"),
      year: zLocalizedInt().refine((n) => n >= 2020 && n <= 2100, "سنة غير صحيحة"),
    }))
    .query(async ({ input }) => {
      const bookedDates = await getBookedDates(input.serviceId, input.month, input.year);
      return bookedDates;
    }),

  /**
   * إنشاء حجز جديد مع كل الخطوات التلقائية
   */
  create: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedInt(),
      startDate: zLocalizedNumber(),
      endDate: zLocalizedNumber(),
      quantity: zLocalizedInt().optional().default(1),
      notes: z.string().optional(),
      couponCode: z.string().optional(),
      eventId: zLocalizedInt().optional(),
      eventName: z.string().optional(),
      generateTasks: z.boolean().optional().default(true),
      providerId: zLocalizedInt().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const result = await createBooking({
        userId: ctx.user.id,
        serviceId: input.serviceId,
        startDate: input.startDate,
        endDate: input.endDate,
        quantity: input.quantity,
        notes: input.notes,
        couponCode: input.couponCode,
        eventId: input.eventId,
        eventName: input.eventName,
        providerId: input.providerId,
      });

      if (!result.success) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: result.error || "فشل إنشاء الحجز",
        });
      }

      // توليد المهام التلقائية إذا كان هناك مناسبة
      if (input.generateTasks && result.eventId && result.bookingId) {
        const db = await getDb();
        if (db) {
          const [service] = await db
            .select()
            .from(services)
            .where(eq(services.id, input.serviceId))
            .limit(1);

          if (service) {
            await generateBookingTasks(
              result.bookingId,
              result.eventId,
              ctx.user.id,
              "default",
              new Date(input.startDate)
            );
          }
        }
      }

      return {
        success: true,
        bookingId: result.bookingId,
        eventId: result.eventId,
        invoiceId: result.invoiceId,
      };
    }),

  /**
   * تحديث حالة الحجز (تأكيد، إلغاء، إكمال)
   */
  updateStatus: protectedProcedure
    .input(z.object({
      bookingId: zLocalizedNumber(),
      status: z.enum(["pending", "confirmed", "cancelled", "completed"]),
      reason: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const result = await updateBookingStatus({
        bookingId: input.bookingId,
        status: input.status,
        userId: ctx.user.id,
        userRole: ctx.user.role || "user",
        orgId: ctx.orgId,
        reason: input.reason,
      });

      if (!result.success) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: result.error || "فشل تحديث حالة الحجز",
        });
      }

      return { success: true };
    }),

  /**
   * جلب تفاصيل حجز معين
   */
  getById: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const [booking] = await db
        .select()
        .from(bookings)
        .where(eq(bookings.id, input.id))
        .limit(1);

      if (!booking) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الحجز غير موجود" });
      }

      // التحقق من الصلاحيات
      const [service] = await db
        .select()
        .from(services)
        .where(eq(services.id, booking.serviceId))
        .limit(1);

      const isOwner = booking.userId === ctx.user.id;
      const isVendor = service?.userId === ctx.user.id;
      const isAdmin = ctx.user.role === "admin";

      if (!isOwner && !isVendor && !isAdmin) {
        throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك الوصول لهذا الحجز" });
      }

      // جلب بيانات العميل
      const [customer] = await db
        .select()
        .from(users)
        .where(eq(users.id, booking.userId))
        .limit(1);

      // جلب المهام المرتبطة
      const tasks = await db
        .select()
        .from(clientTasks)
        .where(eq(clientTasks.mahfalBookingId, booking.id))
        .orderBy(clientTasks.dueDate);

      return {
        ...booking,
        service,
        customer: customer ? {
          id: customer.id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
        } : null,
        tasks,
      };
    }),

  /**
   * جلب حجوزات المستخدم
   */
  myBookings: protectedProcedure
    .input(z.object({
      status: z.enum(["all", "pending", "confirmed", "cancelled", "completed"]).optional().default("all"),
      limit: zLocalizedNumber().optional().default(20),
      offset: zLocalizedNumber().optional().default(0),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const conditions = [eq(bookings.userId, ctx.user.id)];
      if (input.status !== "all") {
        conditions.push(eq(bookings.status, input.status));
      }

      const userBookings = await db
        .select({
          booking: bookings,
          service: services,
        })
        .from(bookings)
        .leftJoin(services, eq(bookings.serviceId, services.id))
        .where(and(...conditions))
        .orderBy(desc(bookings.createdAt))
        .limit(input.limit)
        .offset(input.offset);

      return userBookings.map((row) => ({
        ...row.booking,
        serviceName: row.service?.title,
        
        supplierName: row.service?.supplierName,
      }));
    }),

  /**
   * جلب الحجوزات القادمة (للتذكيرات)
   */
  getUpcoming: protectedProcedure
    .input(z.object({
      daysAhead: zLocalizedNumber().optional().default(7),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const now = Date.now();
      const futureDate = now + input.daysAhead * 24 * 60 * 60 * 1000;

      const upcomingBookings = await db
        .select({
          booking: bookings,
          service: services,
        })
        .from(bookings)
        .leftJoin(services, eq(bookings.serviceId, services.id))
        .where(
          and(
            eq(bookings.userId, ctx.user.id),
            eq(bookings.status, "confirmed"),
            gte(bookings.startDate, now),
            lte(bookings.startDate, futureDate)
          )
        )
        .orderBy(bookings.startDate);

      return upcomingBookings.map((row) => ({
        ...row.booking,
        serviceName: row.service?.title,
        
        daysUntil: Math.ceil((Number(row.booking.startDate) - now) / (24 * 60 * 60 * 1000)),
      }));
    }),

  /**
   * إحصائيات الحجوزات للمستخدم
   */
  getStats: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

    const [stats] = await db
      .select({
        total: sql<number>`COUNT(*)`,
        pending: sql<number>`SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END)`,
        confirmed: sql<number>`SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END)`,
        completed: sql<number>`SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END)`,
        cancelled: sql<number>`SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END)`,
        totalSpent: sql<number>`SUM(CASE WHEN status IN ('confirmed', 'completed') THEN CAST(totalPrice AS DECIMAL(10,2)) ELSE 0 END)`,
      })
      .from(bookings)
      .where(eq(bookings.userId, ctx.user.id));

    return {
      total: Number(stats.total) || 0,
      pending: Number(stats.pending) || 0,
      confirmed: Number(stats.confirmed) || 0,
      completed: Number(stats.completed) || 0,
      cancelled: Number(stats.cancelled) || 0,
      totalSpent: Number(stats.totalSpent) || 0,
    };
  }),

  /**
   * حذف حجز (للمستخدم أو الأدمن)
   */
  delete: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      // جلب الحجز
      const [booking] = await db
        .select()
        .from(bookings)
        .where(eq(bookings.id, input.id))
        .limit(1);

      if (!booking) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الحجز غير موجود" });
      }

      // التحقق من الصلاحيات
      const isOwner = booking.userId === ctx.user.id;
      const isAdmin = ctx.user.role === "admin";

      if (!isOwner && !isAdmin) {
        throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك حذف هذا الحجز" });
      }

      // حذف الحجز
      await db.delete(bookings).where(eq(bookings.id, input.id));

      return { success: true };
    }),

  /**
   * جلب جميع الحجوزات (للأدمن فقط)
   */
  adminListAll: protectedProcedure
    .input(
      z.object({
        page: zLocalizedNumber().min(1).default(1),
        limit: zLocalizedNumber().min(1).max(100).default(20),
        status: z.enum(["all", "pending", "confirmed", "cancelled", "completed"]).optional().default("all"),
        search: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const { page, limit, status, search } = input;
      const offset = (page - 1) * limit;

      let conditions = [];
      if (status !== "all") {
        conditions.push(eq(bookings.status, status));
      }
      if (search) {
        // البحث في اسم العميل أو رقم الحجز
        conditions.push(
          sql`(${users.name} LIKE ${'%' + search + '%'} OR ${bookings.id} = ${parseInt(search) || 0})`
        );
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

      const [bookingsList, countResult] = await Promise.all([
        db
          .select({
            booking: bookings,
            service: services,
            customer: {
              id: users.id,
              name: users.name,
              email: users.email,
              phone: users.phone,
            },
          })
          .from(bookings)
          .leftJoin(services, eq(bookings.serviceId, services.id))
          .leftJoin(users, eq(bookings.userId, users.id))
          .where(whereClause)
          .limit(limit)
          .offset(offset)
          .orderBy(desc(bookings.createdAt)),
        db
          .select({ count: sql<number>`COUNT(*)` })
          .from(bookings)
          .leftJoin(users, eq(bookings.userId, users.id))
          .where(whereClause),
      ]);

      const total = Number(countResult[0]?.count || 0);
      const totalPages = Math.ceil(total / limit);

      return {
        bookings: bookingsList.map((row) => ({
          ...row.booking,
          serviceName: row.service?.title,
          customer: row.customer,
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      };
    }),
});
