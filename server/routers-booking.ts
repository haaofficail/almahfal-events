/**
 * إجراءات tRPC للحجز الكامل - منصة محفل
 * يتضمن: التحقق من التوافر، إنشاء الحجز، تحديث الحالة، جلب التواريخ المحجوزة
 */

import { z } from "zod";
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
      serviceId: z.number(),
      startDate: z.number(), // Unix timestamp ms
      endDate: z.number(),   // Unix timestamp ms
      quantity: z.number().optional().default(1),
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
      serviceId: z.number(),
      month: z.number().min(1).max(12),
      year: z.number().min(2020).max(2100),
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
      serviceId: z.number(),
      startDate: z.number(),
      endDate: z.number(),
      quantity: z.number().optional().default(1),
      notes: z.string().optional(),
      couponCode: z.string().optional(),
      eventId: z.number().optional(),
      eventName: z.string().optional(),
      generateTasks: z.boolean().optional().default(true),
      providerId: z.number().optional(),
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
      bookingId: z.number(),
      status: z.enum(["pending", "confirmed", "cancelled", "completed"]),
      reason: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const result = await updateBookingStatus({
        bookingId: input.bookingId,
        status: input.status,
        userId: ctx.user.id,
        userRole: ctx.user.role || "user",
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
    .input(z.object({ id: z.number() }))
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
      limit: z.number().optional().default(20),
      offset: z.number().optional().default(0),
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
      daysAhead: z.number().optional().default(7),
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
});
