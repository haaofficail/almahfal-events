import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
import { services, facilities, bookings } from "../drizzle/schema";
import { eq, and, desc, gte, lte, or, inArray, not, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

// أنواع قواعد التوفر
const availabilityRuleTypeEnum = z.enum(["weekly", "specific_date", "blackout"]);

// مخطط قاعدة التوفر
const availabilityRuleSchema = z.object({
  type: availabilityRuleTypeEnum,
  dayOfWeek: zLocalizedNumber().min(0).max(6).optional(), // 0 = الأحد, 6 = السبت
  specificDate: z.string().optional(), // YYYY-MM-DD
  startTime: z.string(), // HH:mm
  endTime: z.string(), // HH:mm
  isAvailable: z.boolean().default(true),
  note: z.string().optional(),
});

// مخطط فترة الحجز
const bookingSlotSchema = z.object({
  serviceId: zLocalizedNumber(),
  date: z.string(), // YYYY-MM-DD
  startTime: z.string(), // HH:mm
  endTime: z.string(), // HH:mm
});

export const availabilityRouter = router({
  // جلب قواعد التوفر للخدمة
  getRules: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber().optional(),
      facilityId: zLocalizedNumber().optional(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;
      
      // التحقق من الملكية
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, userId)).limit(1);
      
      if (!facility) {
        return { rules: [], defaultWorkingHours: null };
      }

      // إرجاع قواعد افتراضية (يمكن تخزينها في جدول لاحقاً)
      const defaultRules = [
        { id: 1, type: "weekly", dayOfWeek: 0, startTime: "09:00", endTime: "22:00", isAvailable: true, note: "الأحد" },
        { id: 2, type: "weekly", dayOfWeek: 1, startTime: "09:00", endTime: "22:00", isAvailable: true, note: "الاثنين" },
        { id: 3, type: "weekly", dayOfWeek: 2, startTime: "09:00", endTime: "22:00", isAvailable: true, note: "الثلاثاء" },
        { id: 4, type: "weekly", dayOfWeek: 3, startTime: "09:00", endTime: "22:00", isAvailable: true, note: "الأربعاء" },
        { id: 5, type: "weekly", dayOfWeek: 4, startTime: "09:00", endTime: "22:00", isAvailable: true, note: "الخميس" },
        { id: 6, type: "weekly", dayOfWeek: 5, startTime: "09:00", endTime: "22:00", isAvailable: false, note: "الجمعة - مغلق" },
        { id: 7, type: "weekly", dayOfWeek: 6, startTime: "09:00", endTime: "22:00", isAvailable: true, note: "السبت" },
      ];

      return {
        rules: defaultRules,
        defaultWorkingHours: { start: "09:00", end: "22:00" },
      };
    }),

  // التحقق من توفر فترة معينة
  checkAvailability: publicProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      date: z.string(), // YYYY-MM-DD
      startTime: z.string().optional(), // HH:mm
      endTime: z.string().optional(), // HH:mm
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const { serviceId, date, startTime, endTime } = input;

      // التحقق من وجود الخدمة
      const [service] = await db.select().from(services).where(eq(services.id, serviceId)).limit(1);
      
      if (!service) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الخدمة غير موجودة" });
      }

      if (!service.isAvailable) {
        return {
          available: false,
          reason: "الخدمة غير متاحة حالياً",
          conflicts: [],
        };
      }

      // جلب الحجوزات المتعارضة
      const targetDate = new Date(date);
      const startOfDay = new Date(targetDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(targetDate);
      endOfDay.setHours(23, 59, 59, 999);

      const existingBookings = await db.select({
        id: bookings.id,
        startDate: bookings.startDate,
        endDate: bookings.endDate,
        status: bookings.status,
      }).from(bookings)
        .where(and(
          eq(bookings.serviceId, serviceId),
          inArray(bookings.status, ["pending", "confirmed"]),
          gte(bookings.startDate, startOfDay.getTime()),
          lte(bookings.startDate, endOfDay.getTime())
        ));

      // التحقق من التعارض
      const conflicts = existingBookings.map(booking => ({
        id: booking.id,
        startDate: booking.startDate,
        endDate: booking.endDate,
        status: booking.status,
      }));

      // إذا كان هناك حجوزات في نفس اليوم
      if (conflicts.length > 0 && !startTime) {
        // بدون وقت محدد، نعتبر اليوم محجوز جزئياً
        return {
          available: true,
          partiallyBooked: true,
          reason: `يوجد ${conflicts.length} حجز في هذا اليوم`,
          conflicts,
          bookedSlots: conflicts.map(c => ({
            start: c.startDate,
            end: c.endDate,
          })),
        };
      }

      // التحقق من تعارض الوقت المحدد
      if (startTime && endTime) {
        const requestedStart = new Date(`${date}T${startTime}:00`);
        const requestedEnd = new Date(`${date}T${endTime}:00`);

        const timeConflicts = existingBookings.filter(booking => {
          const bookingStart = new Date(booking.startDate);
          const bookingEnd = new Date(booking.endDate);
          
          // التحقق من التداخل
          return (requestedStart < bookingEnd && requestedEnd > bookingStart);
        });

        if (timeConflicts.length > 0) {
          return {
            available: false,
            reason: "الفترة المطلوبة محجوزة",
            conflicts: timeConflicts,
          };
        }
      }

      return {
        available: true,
        reason: "الفترة متاحة",
        conflicts: [],
      };
    }),

  // جلب الفترات المتاحة ليوم معين
  getAvailableSlots: publicProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      date: z.string(), // YYYY-MM-DD
      duration: zLocalizedNumber().default(60), // بالدقائق
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const { serviceId, date, duration } = input;

      // التحقق من وجود الخدمة
      const [service] = await db.select().from(services).where(eq(services.id, serviceId)).limit(1);
      
      if (!service) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الخدمة غير موجودة" });
      }

      // ساعات العمل الافتراضية
      const workingHours = { start: "09:00", end: "22:00" };
      
      // جلب الحجوزات الموجودة
      const targetDate = new Date(date);
      const startOfDay = new Date(targetDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(targetDate);
      endOfDay.setHours(23, 59, 59, 999);

      const existingBookings = await db.select({
        startDate: bookings.startDate,
        endDate: bookings.endDate,
      }).from(bookings)
        .where(and(
          eq(bookings.serviceId, serviceId),
          inArray(bookings.status, ["pending", "confirmed"]),
          gte(bookings.startDate, startOfDay.getTime()),
          lte(bookings.startDate, endOfDay.getTime())
        ))
        .orderBy(bookings.startDate);

      // توليد الفترات المتاحة
      const slots: Array<{ start: string; end: string; available: boolean }> = [];
      
      const [startHour, startMin] = workingHours.start.split(":").map(Number);
      const [endHour, endMin] = workingHours.end.split(":").map(Number);
      
      let currentTime = new Date(`${date}T${workingHours.start}:00`);
      const endTime = new Date(`${date}T${workingHours.end}:00`);

      while (currentTime < endTime) {
        const slotEnd = new Date(currentTime.getTime() + duration * 60000);
        
        if (slotEnd > endTime) break;

        // التحقق من التعارض
        const isBooked = existingBookings.some(booking => {
          const bookingStart = new Date(booking.startDate);
          const bookingEnd = new Date(booking.endDate);
          return (currentTime < bookingEnd && slotEnd > bookingStart);
        });

        slots.push({
          start: currentTime.toTimeString().slice(0, 5),
          end: slotEnd.toTimeString().slice(0, 5),
          available: !isBooked,
        });

        // الانتقال للفترة التالية (كل 30 دقيقة)
        currentTime = new Date(currentTime.getTime() + 30 * 60000);
      }

      return {
        date,
        serviceId,
        workingHours,
        slots,
        totalSlots: slots.length,
        availableSlots: slots.filter(s => s.available).length,
        bookedSlots: slots.filter(s => !s.available).length,
      };
    }),

  // جلب تقويم الشهر
  getMonthCalendar: publicProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      year: zLocalizedNumber(),
      month: zLocalizedNumber(), // 1-12
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const { serviceId, year, month } = input;

      // التحقق من وجود الخدمة
      const [service] = await db.select().from(services).where(eq(services.id, serviceId)).limit(1);
      
      if (!service) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الخدمة غير موجودة" });
      }

      // حساب بداية ونهاية الشهر
      const startOfMonth = new Date(year, month - 1, 1);
      const endOfMonth = new Date(year, month, 0, 23, 59, 59);

      // جلب الحجوزات
      const monthBookings = await db.select({
        id: bookings.id,
        startDate: bookings.startDate,
        endDate: bookings.endDate,
        status: bookings.status,
      }).from(bookings)
        .where(and(
          eq(bookings.serviceId, serviceId),
          inArray(bookings.status, ["pending", "confirmed"]),
          gte(bookings.startDate, startOfMonth.getTime()),
          lte(bookings.startDate, endOfMonth.getTime())
        ));

      // تجميع الحجوزات حسب اليوم
      const bookingsByDay: Record<string, number> = {};
      monthBookings.forEach(booking => {
        const day = new Date(booking.startDate).toISOString().split("T")[0];
        bookingsByDay[day] = (bookingsByDay[day] || 0) + 1;
      });

      // توليد أيام الشهر
      const days: Array<{
        date: string;
        dayOfMonth: number;
        dayOfWeek: number;
        bookingsCount: number;
        status: "available" | "partially_booked" | "fully_booked" | "closed";
      }> = [];

      const daysInMonth = new Date(year, month, 0).getDate();
      
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month - 1, day);
        const dateStr = date.toISOString().split("T")[0];
        const dayOfWeek = date.getDay();
        const bookingsCount = bookingsByDay[dateStr] || 0;

        // تحديد الحالة (مبسط - يمكن تحسينه)
        let status: "available" | "partially_booked" | "fully_booked" | "closed" = "available";
        if (dayOfWeek === 5) { // الجمعة
          status = "closed";
        } else if (bookingsCount >= 5) {
          status = "fully_booked";
        } else if (bookingsCount > 0) {
          status = "partially_booked";
        }

        days.push({
          date: dateStr,
          dayOfMonth: day,
          dayOfWeek,
          bookingsCount,
          status,
        });
      }

      return {
        year,
        month,
        serviceId,
        days,
        totalBookings: monthBookings.length,
      };
    }),

  // حجز فترة (التحقق من التعارض قبل الحجز)
  reserveSlot: protectedProcedure
    .input(bookingSlotSchema)
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const { serviceId, date, startTime, endTime } = input;
      const userId = ctx.user.id;

      // التحقق من وجود الخدمة
      const [service] = await db.select().from(services).where(eq(services.id, serviceId)).limit(1);
      
      if (!service) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الخدمة غير موجودة" });
      }

      if (!service.isAvailable) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "الخدمة غير متاحة حالياً" });
      }

      // التحقق من التعارض
      const requestedStart = new Date(`${date}T${startTime}:00`);
      const requestedEnd = new Date(`${date}T${endTime}:00`);
      const requestedStartMs = requestedStart.getTime();
      const requestedEndMs = requestedEnd.getTime();

      const existingBookings = await db.select({
        id: bookings.id,
        startDate: bookings.startDate,
        endDate: bookings.endDate,
      }).from(bookings)
        .where(and(
          eq(bookings.serviceId, serviceId),
          inArray(bookings.status, ["pending", "confirmed"]),
          // التحقق من التداخل
          or(
            and(lte(bookings.startDate, requestedStartMs), gte(bookings.endDate, requestedStartMs)),
            and(lte(bookings.startDate, requestedEndMs), gte(bookings.endDate, requestedEndMs)),
            and(gte(bookings.startDate, requestedStartMs), lte(bookings.endDate, requestedEndMs))
          )
        ));

      if (existingBookings.length > 0) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "الفترة المطلوبة محجوزة مسبقاً",
        });
      }

      // إنشاء الحجز
      const result = await db.insert(bookings).values({
        userId,
        serviceId,
        startDate: requestedStart.getTime(),
        endDate: requestedEnd.getTime(),
        status: "pending",
        totalPrice: service.pricePerDay,
        createdAt: new Date(),
        updatedAt: new Date(),
      }).$returningId();

      const bookingId = result[0].id;
      const [newBooking] = await db.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);

      return {
        success: true,
        booking: newBooking,
        message: "تم حجز الفترة بنجاح",
      };
    }),

  // إحصائيات التوفر
  getStats: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber().optional(),
      period: z.enum(["week", "month", "year"]).default("month"),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;
      
      // الحصول على المنشأة
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, userId)).limit(1);
      
      if (!facility) {
        return {
          totalBookings: 0,
          confirmedBookings: 0,
          pendingBookings: 0,
          cancelledBookings: 0,
          utilizationRate: 0,
        };
      }

      // حساب الفترة
      const now = new Date();
      let startDate: Date;
      
      switch (input.period) {
        case "week":
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case "year":
          startDate = new Date(now.getFullYear(), 0, 1);
          break;
        case "month":
        default:
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      }

      // جلب الخدمات
      const facilityServices = await db.select({ id: services.id })
        .from(services)
        .where(eq(services.facilityId, facility.id));

      const serviceIds = facilityServices.map(s => s.id);

      if (serviceIds.length === 0) {
        return {
          totalBookings: 0,
          confirmedBookings: 0,
          pendingBookings: 0,
          cancelledBookings: 0,
          utilizationRate: 0,
        };
      }

      // جلب الحجوزات
      const periodBookings = await db.select({
        status: bookings.status,
      }).from(bookings)
        .where(and(
          inArray(bookings.serviceId, serviceIds),
          gte(bookings.createdAt, startDate)
        ));

      const confirmed = periodBookings.filter(b => b.status === "confirmed").length;
      const pending = periodBookings.filter(b => b.status === "pending").length;
      const cancelled = periodBookings.filter(b => b.status === "cancelled").length;

      return {
        totalBookings: periodBookings.length,
        confirmedBookings: confirmed,
        pendingBookings: pending,
        cancelledBookings: cancelled,
        utilizationRate: periodBookings.length > 0 
          ? Math.round((confirmed / periodBookings.length) * 100) 
          : 0,
      };
    }),
});