import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { 
  clientEvents, clientTasks, facilities, services, bookings, users
} from "../drizzle/schema";
import { eq, and, desc, gte, lte, or, inArray, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

// أنواع الأحداث
const eventTypeEnum = z.enum([
  "wedding", "engagement", "birthday", "graduation", "corporate",
  "conference", "exhibition", "workshop", "seminar", "meeting",
  "party", "ceremony", "festival", "charity", "sports", "other"
]);

// حالة الحدث
const eventStatusEnum = z.enum([
  "draft", "planning", "confirmed", "in_progress", "completed", "cancelled"
]);

// مخطط إنشاء حدث
const createEventSchema = z.object({
  title: z.string().min(3, "عنوان الحدث مطلوب"),
  type: eventTypeEnum,
  description: z.string().optional(),
  startDate: z.number(), // Unix timestamp
  endDate: z.number(), // Unix timestamp
  location: z.string().optional(),
  city: z.string().optional(),
  guestCount: z.number().min(1).optional(),
  budget: z.number().min(0).optional(),
  notes: z.string().optional(),
  isPrivate: z.boolean().default(true),
});

// مخطط عنصر الحدث (خدمة/منتج مرتبط)
const eventItemSchema = z.object({
  eventId: z.number(),
  serviceId: z.number().optional(),
  title: z.string(),
  category: z.string().optional(),
  estimatedCost: z.number().optional(),
  actualCost: z.number().optional(),
  status: z.enum(["pending", "booked", "confirmed", "cancelled"]).default("pending"),
  notes: z.string().optional(),
});

// مخطط عنصر الجدول الزمني
const timelineItemSchema = z.object({
  eventId: z.number(),
  title: z.string(),
  startTime: z.string(), // HH:mm
  endTime: z.string().optional(),
  description: z.string().optional(),
  assignedTo: z.string().optional(),
  order: z.number().default(0),
});

// مخطط الضيف
const guestSchema = z.object({
  eventId: z.number(),
  name: z.string(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  category: z.enum(["family", "friends", "work", "vip", "other"]).default("other"),
  status: z.enum(["invited", "confirmed", "declined", "pending"]).default("pending"),
  plusOne: z.number().default(0),
  notes: z.string().optional(),
});

export const eventsRouter = router({
  // جلب أحداث المستخدم
  getMyEvents: protectedProcedure
    .input(z.object({
      status: eventStatusEnum.optional(),
      limit: z.number().default(20),
      offset: z.number().default(0),
    }).optional())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;
      const { status, limit = 20, offset = 0 } = input || {};

      let query = db.select().from(clientEvents)
        .where(eq(clientEvents.userId, userId))
        .orderBy(desc(clientEvents.createdAt))
        .limit(limit)
        .offset(offset);

      const rawEvents = await query;

      // جلب إحصائيات المهام لكل مناسبة
      const events = await Promise.all(
        rawEvents.map(async (event) => {
          const eventTasks = await db.select({
            id: clientTasks.id,
            status: clientTasks.status,
            estimatedCost: clientTasks.estimatedCost,
          }).from(clientTasks)
            .where(eq(clientTasks.eventId, event.id));

          const totalTasks = eventTasks.length;
          const completedTasks = eventTasks.filter(t => t.status === "completed").length;
          const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
          const totalCost = eventTasks.reduce((sum, t) => sum + parseFloat(t.estimatedCost || "0"), 0);

          return {
            ...event,
            stats: {
              totalTasks,
              completedTasks,
              progressPercent,
              totalCost,
            },
          };
        })
      );

      // إحصائيات سريعة
      const allEvents = await db.select({ status: clientEvents.status })
        .from(clientEvents)
        .where(eq(clientEvents.userId, userId));

      const stats = {
        total: allEvents.length,
        draft: allEvents.filter(e => e.status === "draft").length,
        planning: allEvents.filter(e => e.status === "planning").length,
        confirmed: allEvents.filter(e => e.status === "confirmed").length,
        completed: allEvents.filter(e => e.status === "completed").length,
        cancelled: allEvents.filter(e => e.status === "cancelled").length,
      };

      return { events, stats };
    }),

  // جلب حدث بالتفصيل
  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;

      const [event] = await db.select().from(clientEvents)
        .where(and(
          eq(clientEvents.id, input.id),
          eq(clientEvents.userId, userId)
        ))
        .limit(1);

      if (!event) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الحدث غير موجود" });
      }

      // جلب المهام المرتبطة بالمناسبة
      const tasks = await db.select().from(clientTasks)
        .where(eq(clientTasks.eventId, input.id))
        .orderBy(clientTasks.sortOrder, clientTasks.createdAt);

      // حساب الإحصائيات
      const totalTasks = tasks.length;
      const completedTasks = tasks.filter(t => t.status === "completed").length;
      const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
      const totalCost = tasks.reduce((sum, t) => sum + parseFloat(t.estimatedCost || "0"), 0);

      // جلب الحجوزات المرتبطة
      const eventBookings = await db.select({
        id: bookings.id,
        serviceId: bookings.serviceId,
        startDate: bookings.startDate,
        endDate: bookings.endDate,
        status: bookings.status,
        totalPrice: bookings.totalPrice,
      }).from(bookings)
        .where(eq(bookings.userId, userId));

      // حساب الميزانية
      const totalSpent = eventBookings
        .filter(b => b.status !== "cancelled")
        .reduce((sum, b) => sum + parseFloat(b.totalPrice || "0"), 0);

      const budgetNum = parseFloat(event.budget || "0");
      return {
        ...event,
        tasks,
        stats: {
          totalTasks,
          completedTasks,
          progressPercent,
          totalCost,
        },
        bookings: eventBookings,
        budgetSummary: {
          total: budgetNum,
          spent: totalSpent,
          remaining: budgetNum - totalSpent,
          percentage: budgetNum > 0 ? Math.round((totalSpent / budgetNum) * 100) : 0,
        },
        timeline: [],
        guests: { total: 0, confirmed: 0, pending: 0, declined: 0 },
      };
    }),

  // إنشاء حدث جديد
  create: protectedProcedure
    .input(createEventSchema)
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;

      const result = await db.insert(clientEvents).values({
        userId,
        name: input.title,
        description: input.description || "",
        eventDate: new Date(input.startDate),
        location: input.location || "",
        budget: input.budget?.toString() || "0",
        notes: input.notes || "",
        status: "planning",
        createdAt: new Date(),
        updatedAt: new Date(),
      }).$returningId();

      const eventId = result[0].id;
      const [newEvent] = await db.select().from(clientEvents).where(eq(clientEvents.id, eventId)).limit(1);

      return {
        success: true,
        event: newEvent,
        message: "تم إنشاء الحدث بنجاح",
      };
    }),

  // تحديث حدث
  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().optional(),
      type: eventTypeEnum.optional(),
      description: z.string().optional(),
      startDate: z.number().optional(),
      endDate: z.number().optional(),
      location: z.string().optional(),
      city: z.string().optional(),
      guestCount: z.number().optional(),
      budget: z.number().optional(),
      notes: z.string().optional(),
      status: eventStatusEnum.optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;

      // التحقق من الملكية
      const [existing] = await db.select().from(clientEvents)
        .where(and(
          eq(clientEvents.id, input.id),
          eq(clientEvents.userId, userId)
        ))
        .limit(1);

      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الحدث غير موجود" });
      }

      const updateData: Record<string, unknown> = { updatedAt: new Date() };
      if (input.title) updateData.name = input.title;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.startDate) updateData.eventDate = new Date(input.startDate);
      if (input.location !== undefined) updateData.location = input.location;
      if (input.budget !== undefined) updateData.budget = input.budget.toString();
      if (input.notes !== undefined) updateData.notes = input.notes;
      if (input.status) updateData.status = input.status;

      await db.update(clientEvents)
        .set(updateData)
        .where(eq(clientEvents.id, input.id));

      const [updated] = await db.select().from(clientEvents).where(eq(clientEvents.id, input.id)).limit(1);

      return {
        success: true,
        event: updated,
        message: "تم تحديث الحدث بنجاح",
      };
    }),

  // حذف حدث
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;

      // التحقق من الملكية
      const [existing] = await db.select().from(clientEvents)
        .where(and(
          eq(clientEvents.id, input.id),
          eq(clientEvents.userId, userId)
        ))
        .limit(1);

      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الحدث غير موجود" });
      }

      await db.delete(clientEvents).where(eq(clientEvents.id, input.id));

      return {
        success: true,
        message: "تم حذف الحدث بنجاح",
      };
    }),

  // تغيير حالة الحدث
  updateStatus: protectedProcedure
    .input(z.object({
      id: z.number(),
      status: eventStatusEnum,
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;

      // التحقق من الملكية
      const [existing] = await db.select().from(clientEvents)
        .where(and(
          eq(clientEvents.id, input.id),
          eq(clientEvents.userId, userId)
        ))
        .limit(1);

      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الحدث غير موجود" });
      }

      await db.update(clientEvents)
        .set({ status: input.status, updatedAt: new Date() })
        .where(eq(clientEvents.id, input.id));

      return {
        success: true,
        message: `تم تغيير حالة الحدث إلى ${input.status}`,
      };
    }),

  // جلب الأحداث القادمة
  getUpcoming: protectedProcedure
    .input(z.object({ limit: z.number().default(5) }).optional())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;
      const now = Date.now();

      const events = await db.select().from(clientEvents)
        .where(and(
          eq(clientEvents.userId, userId),
          inArray(clientEvents.status, ["planning", "in_progress"])
        ))
        .orderBy(clientEvents.eventDate)
        .limit(input?.limit || 5);

      return events.map(event => ({
        ...event,
        daysUntil: event.eventDate ? Math.ceil((event.eventDate.getTime() - now) / (1000 * 60 * 60 * 24)) : 0,
      }));
    }),

  // إحصائيات الأحداث
  getStats: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;

      const allEvents = await db.select({
        id: clientEvents.id,
        status: clientEvents.status,
        budget: clientEvents.budget,
        eventDate: clientEvents.eventDate,
      }).from(clientEvents)
        .where(eq(clientEvents.userId, userId));

      const now = Date.now();
      const upcoming = allEvents.filter(e => e.eventDate && e.eventDate.getTime() > now && e.status !== "cancelled");
      const totalBudget = allEvents.reduce((sum, e) => sum + parseFloat(e.budget || "0"), 0);

      return {
        total: allEvents.length,
        upcoming: upcoming.length,
        completed: allEvents.filter(e => e.status === "completed").length,
        cancelled: allEvents.filter(e => e.status === "cancelled").length,
        totalBudget,
        nextEvent: upcoming.length > 0 
          ? upcoming.sort((a, b) => (a.eventDate?.getTime() || 0) - (b.eventDate?.getTime() || 0))[0]
          : null,
      };
    }),

  // البحث في الأحداث
  search: protectedProcedure
    .input(z.object({
      query: z.string(),
      type: eventTypeEnum.optional(),
      status: eventStatusEnum.optional(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;

      // بحث بسيط بالعنوان
      const events = await db.select().from(clientEvents)
        .where(and(
          eq(clientEvents.userId, userId),
          sql`${clientEvents.name} LIKE ${'%' + input.query + '%'}`
        ))
        .orderBy(desc(clientEvents.createdAt))
        .limit(20);

      return events;
    }),

  // ====================
  // Event Tasks APIs
  // ====================
  
  getEventTasks: protectedProcedure
    .input(z.object({ eventId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
      
      // للتبسيط، نرجع بيانات وهمية (يمكن ربطها بجدول حقيقي لاحقاً)
      return [
        {
          id: 1,
          eventId: input.eventId,
          title: "حجز القاعة",
          description: "حجز قاعة الاحتفالات",
          status: "completed" as const,
          priority: "high" as const,
          createdAt: new Date(),
        },
        {
          id: 2,
          eventId: input.eventId,
          title: "اختيار الموردين",
          description: "اختيار موردي الطعام والتصوير",
          status: "in_progress" as const,
          priority: "high" as const,
          createdAt: new Date(),
        },
        {
          id: 3,
          eventId: input.eventId,
          title: "إرسال الدعوات",
          description: "إرسال الدعوات للضيوف",
          status: "pending" as const,
          priority: "medium" as const,
          createdAt: new Date(),
        },
      ];
    }),

  createEventTask: protectedProcedure
    .input(z.object({
      eventId: z.number(),
      title: z.string(),
      description: z.string().optional(),
      status: z.enum(["pending", "in_progress", "completed"]).default("pending"),
      priority: z.enum(["low", "medium", "high"]).default("medium"),
    }))
    .mutation(async ({ ctx, input }) => {
      // للتبسيط، نرجع نجاح (يمكن ربطها بجدول حقيقي لاحقاً)
      return {
        success: true,
        task: {
          id: Math.floor(Math.random() * 1000),
          ...input,
          createdAt: new Date(),
        },
      };
    }),

  updateEventTaskStatus: protectedProcedure
    .input(z.object({
      taskId: z.number(),
      status: z.enum(["pending", "in_progress", "completed"]),
    }))
    .mutation(async ({ ctx, input }) => {
      return { success: true };
    }),

  deleteEventTask: protectedProcedure
    .input(z.object({ taskId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      return { success: true };
    }),

  // ====================
  // Event Timeline APIs
  // ====================
  
  getEventTimeline: protectedProcedure
    .input(z.object({ eventId: z.number() }))
    .query(async ({ ctx, input }) => {
      return [
        {
          id: 1,
          eventId: input.eventId,
          time: "10:00 AM",
          title: "استقبال الضيوف",
          description: "استقبال الضيوف في المدخل",
          location: "المدخل الرئيسي",
          createdAt: new Date(),
        },
        {
          id: 2,
          eventId: input.eventId,
          time: "11:00 AM",
          title: "بدء الحفل",
          description: "بدء فعاليات الحفل",
          location: "القاعة الرئيسية",
          createdAt: new Date(),
        },
      ];
    }),

  createTimelineActivity: protectedProcedure
    .input(z.object({
      eventId: z.number(),
      time: z.string(),
      title: z.string(),
      description: z.string().optional(),
      location: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      return {
        success: true,
        activity: {
          id: Math.floor(Math.random() * 1000),
          ...input,
          createdAt: new Date(),
        },
      };
    }),

  // ====================
  // Event Vendors APIs
  // ====================
  
  getEventVendors: protectedProcedure
    .input(z.object({ eventId: z.number() }))
    .query(async ({ ctx, input }) => {
      return [
        {
          id: 1,
          eventId: input.eventId,
          vendorName: "مطعم الفخامة",
          category: "طعام",
          contactName: "أحمد محمد",
          contactPhone: "+966501234567",
          estimatedCost: 15000,
          status: "confirmed" as const,
        },
        {
          id: 2,
          eventId: input.eventId,
          vendorName: "استوديو النور",
          category: "تصوير",
          contactName: "فاطمة علي",
          contactPhone: "+966507654321",
          estimatedCost: 8000,
          status: "pending" as const,
        },
      ];
    }),

  removeEventVendor: protectedProcedure
    .input(z.object({ vendorId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      return { success: true };
    }),

  // نسخ حدث (كقالب)
  duplicate: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;

      // جلب الحدث الأصلي
      const [original] = await db.select().from(clientEvents)
        .where(and(
          eq(clientEvents.id, input.id),
          eq(clientEvents.userId, userId)
        ))
        .limit(1);

      if (!original) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الحدث غير موجود" });
      }

      // إنشاء نسخة
      const result = await db.insert(clientEvents).values({
        userId,
        name: `${original.name} (نسخة)`,
        description: original.description,
        eventDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // بعد 30 يوم
        location: original.location,
        budget: original.budget,
        notes: original.notes,
        status: "planning",
        createdAt: new Date(),
        updatedAt: new Date(),
      }).$returningId();

      const eventId = result[0].id;
      const [newEvent] = await db.select().from(clientEvents).where(eq(clientEvents.id, eventId)).limit(1);

      return {
        success: true,
        event: newEvent,
        message: "تم نسخ الحدث بنجاح",
      };
    }),
});
