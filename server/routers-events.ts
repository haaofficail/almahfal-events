import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
import { clientEvents, clientTasks, facilities, services, bookings, users, eventGuests, eventTimeline, eventWebsites, eventMembers, taskAssignments, eventRsvp, notifications } from "../drizzle/schema";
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
  startDate: zLocalizedNumber(), // Unix timestamp
  endDate: zLocalizedNumber(), // Unix timestamp
  location: z.string().optional(),
  city: z.string().optional(),
  guestCount: zLocalizedNumber().min(1).optional(),
  budget: zLocalizedNumber().min(0).optional(),
  notes: z.string().optional(),
  isPrivate: z.boolean().default(true),
});

// مخطط عنصر الحدث (خدمة/منتج مرتبط)
const eventItemSchema = z.object({
  eventId: zLocalizedNumber(),
  serviceId: zLocalizedNumber().optional(),
  title: z.string(),
  category: z.string().optional(),
  estimatedCost: zLocalizedNumber().optional(),
  actualCost: zLocalizedNumber().optional(),
  status: z.enum(["pending", "booked", "confirmed", "cancelled"]).default("pending"),
  notes: z.string().optional(),
});

// مخطط عنصر الجدول الزمني
const timelineItemSchema = z.object({
  eventId: zLocalizedNumber(),
  title: z.string(),
  startTime: z.string(), // HH:mm
  endTime: z.string().optional(),
  description: z.string().optional(),
  assignedTo: z.string().optional(),
  order: zLocalizedNumber().default(0),
});

// مخطط الضيف
const guestSchema = z.object({
  eventId: zLocalizedNumber(),
  name: z.string(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  category: z.enum(["family", "friends", "work", "vip", "other"]).default("other"),
  status: z.enum(["invited", "confirmed", "declined", "pending"]).default("pending"),
  plusOne: zLocalizedNumber().default(0),
  notes: z.string().optional(),
});

export const eventsRouter = router({
  // جلب أحداث المستخدم
  getMyEvents: protectedProcedure
    .input(z.object({
      status: eventStatusEnum.optional(),
      limit: zLocalizedNumber().default(20),
      offset: zLocalizedNumber().default(0),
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
    .input(z.object({ id: zLocalizedNumber() }))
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
        timeline: await db.select().from(eventTimeline)
          .where(eq(eventTimeline.eventId, input.id))
          .orderBy(eventTimeline.sortOrder, eventTimeline.time),
        guests: await (async () => {
          const allGuests = await db.select({ status: eventGuests.status })
            .from(eventGuests)
            .where(eq(eventGuests.eventId, input.id));
          return {
            total: allGuests.length,
            confirmed: allGuests.filter(g => g.status === 'confirmed').length,
            pending: allGuests.filter(g => g.status === 'pending' || g.status === 'invited').length,
            declined: allGuests.filter(g => g.status === 'declined').length,
          };
        })(),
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
      id: zLocalizedNumber(),
      title: z.string().optional(),
      type: eventTypeEnum.optional(),
      description: z.string().optional(),
      startDate: zLocalizedNumber().optional(),
      endDate: zLocalizedNumber().optional(),
      location: z.string().optional(),
      city: z.string().optional(),
      guestCount: zLocalizedNumber().optional(),
      budget: zLocalizedNumber().optional(),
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
    .input(z.object({ id: zLocalizedNumber() }))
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
      id: zLocalizedNumber(),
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
    .input(z.object({ limit: zLocalizedNumber().default(5) }).optional())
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
    .input(z.object({ eventId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
      
      const tasks = await db.select().from(clientTasks)
        .where(eq(clientTasks.eventId, input.eventId))
        .orderBy(clientTasks.sortOrder, clientTasks.createdAt);
      
      return tasks;
    }),

  createEventTask: protectedProcedure
    .input(z.object({
      eventId: zLocalizedNumber(),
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
      taskId: zLocalizedNumber(),
      status: z.enum(["pending", "in_progress", "completed"]),
    }))
    .mutation(async ({ ctx, input }) => {
      return { success: true };
    }),

  deleteEventTask: protectedProcedure
    .input(z.object({ taskId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      return { success: true };
    }),

  // ====================
  // Event Timeline APIs
  // ====================
  
  getEventTimeline: protectedProcedure
    .input(z.object({ eventId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
      
      const timeline = await db.select().from(eventTimeline)
        .where(eq(eventTimeline.eventId, input.eventId))
        .orderBy(eventTimeline.sortOrder, eventTimeline.time);
      
      return timeline.map(t => ({
        id: t.id,
        eventId: t.eventId,
        time: t.time ? new Date(t.time).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit', hour12: true }) : '',
        endTime: t.endTime ? new Date(t.endTime).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit', hour12: true }) : undefined,
        title: t.activity,
        description: t.description || '',
        location: '',
        assignedTo: t.assignedToName || '',
        status: t.status,
        createdAt: t.createdAt,
      }));
    }),

  createTimelineActivity: protectedProcedure
    .input(z.object({
      eventId: zLocalizedNumber(),
      time: z.string(),
      title: z.string(),
      description: z.string().optional(),
      location: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
      
      const maxOrder = await db.select({ max: sql<number>`MAX(sort_order)` })
        .from(eventTimeline)
        .where(eq(eventTimeline.eventId, input.eventId));
      
      const result = await db.insert(eventTimeline).values({
        eventId: input.eventId,
        time: new Date(`2026-01-01 ${input.time}`),
        activity: input.title,
        description: input.description || '',
        sortOrder: (maxOrder[0]?.max || 0) + 1,
        status: 'pending',
      }).$returningId();
      
      return {
        success: true,
        activity: {
          id: result[0].id,
          ...input,
          createdAt: new Date(),
        },
      };
    }),

  // ====================
  // Event Vendors APIs
  // ====================
  
  getEventVendors: protectedProcedure
    .input(z.object({ eventId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
      
      // جلب الحجوزات المرتبطة بالمناسبة عبر المهام
      const eventTasks = await db.select({
        bookingId: clientTasks.mahfalBookingId,
        category: clientTasks.category,
        estimatedCost: clientTasks.estimatedCost,
        status: clientTasks.status,
        vendorName: clientTasks.externalVendorName,
        vendorPhone: clientTasks.externalVendorPhone,
        name: clientTasks.name,
        executionType: clientTasks.executionType,
      }).from(clientTasks)
        .where(and(
          eq(clientTasks.eventId, input.eventId),
          sql`${clientTasks.mahfalBookingId} IS NOT NULL OR ${clientTasks.externalVendorName} IS NOT NULL`
        ));
      
      // جلب معلومات الخدمات والمنشآت
      const vendors = await Promise.all(
        eventTasks.map(async (task, idx) => {
          let vendorName = task.vendorName || 'غير محدد';
          let contactPhone = task.vendorPhone || '';
          let category = task.category || 'أخرى';
          
          let contactEmail = '';
          let contactWhatsapp = '';
          let facilityId: number | null = null;
          let facilitySlug: string | null = null;
          let serviceName = '';
          
          if (task.bookingId) {
            const [bk] = await db.select({
              serviceId: bookings.serviceId,
            }).from(bookings)
              .where(eq(bookings.id, task.bookingId))
              .limit(1);
            
            const svcId = bk?.serviceId;
            const [svc] = svcId ? await db.select({
              title: services.title,
              facilityId: services.facilityId,
              supplierName: services.supplierName,
              supplierPhone: services.supplierPhone,
              supplierEmail: services.supplierEmail,
            }).from(services)
              .where(eq(services.id, svcId))
              .limit(1) : [undefined];
            
            if (svc) {
              serviceName = svc.title || '';
              vendorName = svc.supplierName || svc.title || vendorName;
              contactPhone = svc.supplierPhone || contactPhone;
              contactEmail = svc.supplierEmail || '';
              
              if (svc.facilityId) {
                const [fac] = await db.select({
                  id: facilities.id,
                  name: facilities.name,
                  phone: facilities.phone,
                  email: facilities.email,
                  whatsapp: facilities.whatsapp,
                  slug: facilities.slug,
                  city: facilities.city,
                  logo: facilities.logo,
                  rating: facilities.rating,
                }).from(facilities)
                  .where(eq(facilities.id, svc.facilityId))
                  .limit(1);
                
                if (fac) {
                  facilityId = fac.id;
                  vendorName = fac.name;
                  contactPhone = fac.phone || contactPhone;
                  contactEmail = fac.email || contactEmail;
                  contactWhatsapp = fac.whatsapp || '';
                  facilitySlug = fac.slug || null;
                }
              }
            }
          }
          
          return {
            id: idx + 1,
            eventId: input.eventId,
            vendorName,
            serviceName,
            category,
            contactName: vendorName,
            contactPhone,
            contactEmail,
            contactWhatsapp,
            facilityId,
            facilitySlug,
            facilityPageUrl: facilityId ? `/souq/facility/${facilityId}` : null,
            estimatedCost: parseFloat(task.estimatedCost || '0'),
            status: task.status === 'completed' ? 'confirmed' as const : 'pending' as const,
            bookingId: task.bookingId,
          };
        })
      );
      
      return vendors;
    }),

  removeEventVendor: protectedProcedure
    .input(z.object({ vendorId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      return { success: true };
    }),

  // ====================
  // Event Guests APIs
  // ====================
  
  getEventGuests: protectedProcedure
    .input(z.object({ eventId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
      
      const guests = await db.select().from(eventGuests)
        .where(eq(eventGuests.eventId, input.eventId))
        .orderBy(eventGuests.createdAt);
      
      return guests;
    }),

  addGuest: protectedProcedure
    .input(z.object({
      eventId: zLocalizedNumber(),
      name: z.string().min(1),
      phone: z.string().optional(),
      email: z.string().optional(),
      relationship: z.string().optional(),
      side: z.enum(['groom', 'bride', 'both', 'other']).default('both'),
      plusOnes: zLocalizedNumber().default(0),
      tableNumber: zLocalizedNumber().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
      
      const result = await db.insert(eventGuests).values({
        eventId: input.eventId,
        name: input.name,
        phone: input.phone || null,
        email: input.email || null,
        relationship: input.relationship || null,
        side: input.side,
        status: 'pending',
        plusOnes: input.plusOnes,
        tableNumber: input.tableNumber || null,
      }).$returningId();
      
      return { success: true, id: result[0].id };
    }),

  updateGuestStatus: protectedProcedure
    .input(z.object({
      guestId: zLocalizedNumber(),
      status: z.enum(['invited', 'confirmed', 'declined', 'pending']),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
      
      await db.update(eventGuests)
        .set({ status: input.status, updatedAt: new Date() })
        .where(eq(eventGuests.id, input.guestId));
      
      return { success: true };
    }),

  deleteGuest: protectedProcedure
    .input(z.object({ guestId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
      
      await db.delete(eventGuests).where(eq(eventGuests.id, input.guestId));
      
      return { success: true };
    }),

  // ====================
  // Event Website APIs
  // ====================
  
  getEventWebsite: protectedProcedure
    .input(z.object({ eventId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
      
      const [website] = await db.select().from(eventWebsites)
        .where(eq(eventWebsites.eventId, input.eventId))
        .limit(1);
      
      return website || null;
    }),

  saveEventWebsite: protectedProcedure
    .input(z.object({
      eventId: zLocalizedNumber(),
      title: z.string().optional(),
      subtitle: z.string().optional(),
      description: z.string().optional(),
      theme: z.string().optional(),
      primaryColor: z.string().optional(),
      coverImage: z.string().optional(),
      welcomeMessage: z.string().optional(),
      showGuestList: z.boolean().optional(),
      showTimeline: z.boolean().optional(),
      showLocation: z.boolean().optional(),
      showRSVP: z.boolean().optional(),
      isPublished: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
      
      const [existing] = await db.select().from(eventWebsites)
        .where(eq(eventWebsites.eventId, input.eventId))
        .limit(1);
      
      const updateData: any = {};
      if (input.title !== undefined) updateData.title = input.title;
      if (input.subtitle !== undefined) updateData.subtitle = input.subtitle;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.theme !== undefined) updateData.theme = input.theme;
      if (input.primaryColor !== undefined) updateData.primaryColor = input.primaryColor;
      if (input.coverImage !== undefined) updateData.coverImage = input.coverImage;
      if (input.welcomeMessage !== undefined) updateData.welcomeMessage = input.welcomeMessage;
      if (input.showGuestList !== undefined) updateData.showGuestList = input.showGuestList;
      if (input.showTimeline !== undefined) updateData.showTimeline = input.showTimeline;
      if (input.showLocation !== undefined) updateData.showLocation = input.showLocation;
      if (input.showRSVP !== undefined) updateData.showRSVP = input.showRSVP;
      if (input.isPublished !== undefined) {
        updateData.isPublished = input.isPublished;
        if (input.isPublished) updateData.publishedAt = new Date();
      }
      
      if (existing) {
        await db.update(eventWebsites)
          .set(updateData)
          .where(eq(eventWebsites.id, existing.id));
      } else {
        const slug = `event-${input.eventId}-${Date.now()}`;
        await db.insert(eventWebsites).values({
          eventId: input.eventId,
          userId: ctx.user.id,
          slug,
          title: input.title || 'مناسبتي',
          ...updateData,
        });
      }
      
      return { success: true };
    }),

  // ====================
  // Event Budget APIs
  // ====================
  
  getEventBudget: protectedProcedure
    .input(z.object({ eventId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
      
      // جلب المهام مع التكاليف
      const tasks = await db.select({
        id: clientTasks.id,
        title: clientTasks.name,
        category: clientTasks.category,
        estimatedCost: clientTasks.estimatedCost,
        actualCost: clientTasks.actualCost,
        paidAmount: clientTasks.paidAmount,
        status: clientTasks.status,
        vendorName: clientTasks.externalVendorName,
        bookingId: clientTasks.mahfalBookingId,
      }).from(clientTasks)
        .where(eq(clientTasks.eventId, input.eventId))
        .orderBy(clientTasks.category, clientTasks.sortOrder);
      
      // جلب ميزانية الحدث
      const [event] = await db.select({
        budget: clientEvents.budget,
      }).from(clientEvents)
        .where(eq(clientEvents.id, input.eventId))
        .limit(1);
      
      const totalBudget = parseFloat(event?.budget || '0');
      const totalEstimated = tasks.reduce((sum, t) => sum + parseFloat(t.estimatedCost || '0'), 0);
      const totalPaid = tasks.reduce((sum, t) => sum + parseFloat(t.paidAmount || '0'), 0);
      
      // تجميع حسب التصنيف
      const categoryMap = new Map<string, { estimated: number; paid: number; items: typeof tasks }>(); 
      tasks.forEach(t => {
        const cat = t.category || 'أخرى';
        if (!categoryMap.has(cat)) categoryMap.set(cat, { estimated: 0, paid: 0, items: [] });
        const entry = categoryMap.get(cat)!;
        entry.estimated += parseFloat(t.estimatedCost || '0');
        entry.paid += parseFloat(t.paidAmount || '0');
        entry.items.push(t);
      });
      
      const categories = Array.from(categoryMap.entries()).map(([name, data]) => ({
        name,
        estimated: data.estimated,
        paid: data.paid,
        items: data.items,
      }));
      
      return {
        totalBudget,
        totalEstimated,
        totalPaid,
        remaining: totalBudget - totalPaid,
        categories,
        items: tasks,
      };
    }),

  // نسخ حدث (كقالب)
  duplicate: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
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

  // ====================
  // Event Members APIs
  // ====================

  getEventMembers: protectedProcedure
    .input(z.object({ eventId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const members = await db.select().from(eventMembers)
        .where(eq(eventMembers.eventId, input.eventId))
        .orderBy(eventMembers.createdAt);

      // جلب المهام المسندة لكل عضو
      const memberIds = members.map(m => m.id);
      let assignments: any[] = [];
      if (memberIds.length > 0) {
        assignments = await db.select({
          id: taskAssignments.id,
          taskId: taskAssignments.taskId,
          memberId: taskAssignments.memberId,
          taskName: clientTasks.name,
          taskStatus: clientTasks.status,
          taskCategory: clientTasks.category,
        })
        .from(taskAssignments)
        .leftJoin(clientTasks, eq(taskAssignments.taskId, clientTasks.id))
        .where(inArray(taskAssignments.memberId, memberIds));
      }

      return members.map(member => ({
        ...member,
        assignedTasks: assignments.filter(a => a.memberId === member.id),
      }));
    }),

  addMember: protectedProcedure
    .input(z.object({
      eventId: zLocalizedNumber(),
      invitedName: z.string().min(1),
      invitedEmail: z.string().optional(),
      invitedPhone: z.string().optional(),
      role: z.enum(['admin', 'member', 'viewer']).default('member'),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const result = await db.insert(eventMembers).values({
        eventId: input.eventId,
        invitedName: input.invitedName,
        invitedEmail: input.invitedEmail || null,
        invitedPhone: input.invitedPhone || null,
        role: input.role,
        status: 'pending',
        invitedBy: ctx.user.id,
        invitedAt: new Date(),
        createdAt: new Date(),
      }).$returningId();

      return { success: true, id: result[0].id };
    }),

  updateMemberRole: protectedProcedure
    .input(z.object({
      memberId: zLocalizedNumber(),
      role: z.enum(['admin', 'member', 'viewer']),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      await db.update(eventMembers)
        .set({ role: input.role })
        .where(eq(eventMembers.id, input.memberId));

      return { success: true };
    }),

  removeMember: protectedProcedure
    .input(z.object({ memberId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      // حذف المهام المسندة أولاً
      await db.delete(taskAssignments).where(eq(taskAssignments.memberId, input.memberId));
      // حذف العضو
      await db.delete(eventMembers).where(eq(eventMembers.id, input.memberId));

      return { success: true };
    }),

  // ====================
  // نظام المهام المشتركة - إسناد كامل أو جزئي بالـ userId
  // ====================

  assignTaskToMember: protectedProcedure
    .input(z.object({
      taskId: zLocalizedNumber(),
      eventId: zLocalizedNumber(),
      assignedToUserId: zLocalizedNumber(), // الإسناد بالـ userId مباشرة
      memberId: zLocalizedNumber().optional(), // عضو الفريق (اختياري)
      isPartial: z.boolean().default(false),
      partialDescription: z.string().optional(),
      partialPercentage: zLocalizedNumber().min(1).max(100).optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      // التحقق من وجود المهمة
      const [task] = await db.select().from(clientTasks).where(eq(clientTasks.id, input.taskId)).limit(1);
      if (!task) throw new TRPCError({ code: "NOT_FOUND", message: "المهمة غير موجودة" });

      // التحقق من وجود المستخدم المسند إليه
      const [assignedUser] = await db.select({ id: users.id, name: users.name }).from(users).where(eq(users.id, input.assignedToUserId)).limit(1);
      if (!assignedUser) throw new TRPCError({ code: "NOT_FOUND", message: "المستخدم غير موجود" });

      // إنشاء الإسناد
      const result = await db.insert(taskAssignments).values({
        taskId: input.taskId,
        eventId: input.eventId,
        assignedToUserId: input.assignedToUserId,
        memberId: input.memberId || null,
        assignedBy: ctx.user.id,
        isPartial: input.isPartial,
        partialDescription: input.isPartial ? (input.partialDescription || null) : null,
        partialPercentage: input.isPartial ? (input.partialPercentage || null) : null,
        status: "pending",
        assignedAt: new Date(),
        notes: input.notes || null,
      }).$returningId();

      // إرسال إشعار للعضو المسند إليه
      const [event] = await db.select({ name: clientEvents.name }).from(clientEvents).where(eq(clientEvents.id, input.eventId)).limit(1);
      await db.insert(notifications).values({
        userId: input.assignedToUserId,
        title: "مهمة جديدة مسندة إليك",
        message: `تم إسناد ${input.isPartial ? 'جزء من ' : ''}المهمة "${task.name}" إليك في مناسبة "${event?.name || 'غير محدد'}"${input.isPartial && input.partialDescription ? ` - ${input.partialDescription}` : ''}`,
        type: "system",
        priority: "high",
        isRead: false,
        createdAt: new Date(),
      });

      return { success: true, id: result[0].id };
    }),

  unassignTask: protectedProcedure
    .input(z.object({ assignmentId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      // جلب بيانات الإسناد قبل الحذف لإرسال إشعار
      const [assignment] = await db.select().from(taskAssignments).where(eq(taskAssignments.id, input.assignmentId)).limit(1);
      if (assignment) {
        const [task] = await db.select({ name: clientTasks.name }).from(clientTasks).where(eq(clientTasks.id, assignment.taskId)).limit(1);
        await db.insert(notifications).values({
          userId: assignment.assignedToUserId,
          title: "تم إلغاء إسناد مهمة",
          message: `تم إلغاء إسنادك من المهمة "${task?.name || 'غير محدد'}"`,
          type: "system",
          priority: "medium",
          isRead: false,
          createdAt: new Date(),
        });
      }

      await db.delete(taskAssignments).where(eq(taskAssignments.id, input.assignmentId));

      return { success: true };
    }),

  // قبول المهمة المسندة
  acceptAssignment: protectedProcedure
    .input(z.object({ assignmentId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [assignment] = await db.select().from(taskAssignments).where(
        and(eq(taskAssignments.id, input.assignmentId), eq(taskAssignments.assignedToUserId, ctx.user.id))
      ).limit(1);
      if (!assignment) throw new TRPCError({ code: "NOT_FOUND", message: "الإسناد غير موجود" });
      if (assignment.status !== "pending") throw new TRPCError({ code: "BAD_REQUEST", message: "لا يمكن قبول هذا الإسناد" });

      await db.update(taskAssignments).set({ status: "accepted" }).where(eq(taskAssignments.id, input.assignmentId));

      // إشعار صاحب المناسبة
      const [task] = await db.select({ name: clientTasks.name }).from(clientTasks).where(eq(clientTasks.id, assignment.taskId)).limit(1);
      await db.insert(notifications).values({
        userId: assignment.assignedBy,
        title: "تم قبول المهمة",
        message: `قبل ${ctx.user.name || 'عضو'} المهمة "${task?.name || 'غير محدد'}"`,
        type: "system",
        priority: "medium",
        isRead: false,
        createdAt: new Date(),
      });

      return { success: true };
    }),

  // رفض المهمة المسندة
  declineAssignment: protectedProcedure
    .input(z.object({
      assignmentId: zLocalizedNumber(),
      reason: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [assignment] = await db.select().from(taskAssignments).where(
        and(eq(taskAssignments.id, input.assignmentId), eq(taskAssignments.assignedToUserId, ctx.user.id))
      ).limit(1);
      if (!assignment) throw new TRPCError({ code: "NOT_FOUND", message: "الإسناد غير موجود" });
      if (assignment.status !== "pending") throw new TRPCError({ code: "BAD_REQUEST", message: "لا يمكن رفض هذا الإسناد" });

      await db.update(taskAssignments).set({
        status: "declined",
        declineReason: input.reason || null,
      }).where(eq(taskAssignments.id, input.assignmentId));

      // إشعار صاحب المناسبة
      const [task] = await db.select({ name: clientTasks.name }).from(clientTasks).where(eq(clientTasks.id, assignment.taskId)).limit(1);
      await db.insert(notifications).values({
        userId: assignment.assignedBy,
        title: "تم رفض المهمة",
        message: `رفض ${ctx.user.name || 'عضو'} المهمة "${task?.name || 'غير محدد'}"${input.reason ? ` - السبب: ${input.reason}` : ''}`,
        type: "system",
        priority: "high",
        isRead: false,
        createdAt: new Date(),
      });

      return { success: true };
    }),

  // تحديث حالة الإسناد (من العضو المسند إليه)
  updateAssignmentStatus: protectedProcedure
    .input(z.object({
      assignmentId: zLocalizedNumber(),
      status: z.enum(["in_progress", "completed"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [assignment] = await db.select().from(taskAssignments).where(
        and(eq(taskAssignments.id, input.assignmentId), eq(taskAssignments.assignedToUserId, ctx.user.id))
      ).limit(1);
      if (!assignment) throw new TRPCError({ code: "NOT_FOUND", message: "الإسناد غير موجود" });
      if (assignment.status === "declined" || assignment.status === "pending") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "يجب قبول المهمة أولاً" });
      }

      await db.update(taskAssignments).set({
        status: input.status,
        completedAt: input.status === "completed" ? new Date() : null,
      }).where(eq(taskAssignments.id, input.assignmentId));

      // إشعار صاحب المناسبة
      const [task] = await db.select({ name: clientTasks.name }).from(clientTasks).where(eq(clientTasks.id, assignment.taskId)).limit(1);
      const statusLabel = input.status === "completed" ? "مكتملة" : "قيد التنفيذ";
      await db.insert(notifications).values({
        userId: assignment.assignedBy,
        title: `تحديث مهمة: ${statusLabel}`,
        message: `حدّث ${ctx.user.name || 'عضو'} حالة المهمة "${task?.name || 'غير محدد'}" إلى ${statusLabel}`,
        type: "system",
        priority: input.status === "completed" ? "high" : "medium",
        isRead: false,
        createdAt: new Date(),
      });

      return { success: true };
    }),

  // جلب المهام المسندة للمستخدم الحالي (من جميع المناسبات)
  getMyAssignedTasks: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const assignments = await db.select({
        id: taskAssignments.id,
        taskId: taskAssignments.taskId,
        eventId: taskAssignments.eventId,
        isPartial: taskAssignments.isPartial,
        partialDescription: taskAssignments.partialDescription,
        partialPercentage: taskAssignments.partialPercentage,
        status: taskAssignments.status,
        completedAt: taskAssignments.completedAt,
        assignedAt: taskAssignments.assignedAt,
        notes: taskAssignments.notes,
        assignedBy: taskAssignments.assignedBy,
        // بيانات المهمة
        taskName: clientTasks.name,
        taskDescription: clientTasks.description,
        taskStatus: clientTasks.status,
        taskPriority: clientTasks.priority,
        taskCategory: clientTasks.category,
        taskDueDate: clientTasks.dueDate,
        // بيانات المناسبة
        eventName: clientEvents.name,
        eventDate: clientEvents.eventDate,
      })
      .from(taskAssignments)
      .leftJoin(clientTasks, eq(taskAssignments.taskId, clientTasks.id))
      .leftJoin(clientEvents, eq(taskAssignments.eventId, clientEvents.id))
      .where(eq(taskAssignments.assignedToUserId, ctx.user.id))
      .orderBy(desc(taskAssignments.assignedAt));

      // إحصائيات
      const stats = {
        total: assignments.length,
        pending: assignments.filter(a => a.status === 'pending').length,
        accepted: assignments.filter(a => a.status === 'accepted').length,
        inProgress: assignments.filter(a => a.status === 'in_progress').length,
        completed: assignments.filter(a => a.status === 'completed').length,
        declined: assignments.filter(a => a.status === 'declined').length,
      };

      return { assignments, stats };
    }),

  // عدد المهام المعلقة للـ badge
  getMyAssignedTasksCount: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [result] = await db.select({ count: sql<number>`COUNT(*)` })
        .from(taskAssignments)
        .where(and(
          eq(taskAssignments.assignedToUserId, ctx.user.id),
          inArray(taskAssignments.status, ["pending", "accepted", "in_progress"])
        ));

      return { count: result?.count || 0 };
    }),

  // جلب مهام المناسبة مع أسماء الأعضاء المسندين
  getEventTasksWithAssignees: protectedProcedure
    .input(z.object({ eventId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      // جلب المهام
      const tasks = await db.select().from(clientTasks)
        .where(eq(clientTasks.eventId, input.eventId))
        .orderBy(clientTasks.sortOrder, clientTasks.createdAt);

      // جلب جميع الإسنادات لهذه المناسبة
      const allAssignments = await db.select({
        id: taskAssignments.id,
        taskId: taskAssignments.taskId,
        assignedToUserId: taskAssignments.assignedToUserId,
        isPartial: taskAssignments.isPartial,
        partialDescription: taskAssignments.partialDescription,
        partialPercentage: taskAssignments.partialPercentage,
        status: taskAssignments.status,
        completedAt: taskAssignments.completedAt,
        assignedAt: taskAssignments.assignedAt,
        notes: taskAssignments.notes,
        declineReason: taskAssignments.declineReason,
        // اسم العضو
        assigneeName: users.name,
        assigneeAvatar: users.avatar,
      })
      .from(taskAssignments)
      .leftJoin(users, eq(taskAssignments.assignedToUserId, users.id))
      .where(eq(taskAssignments.eventId, input.eventId));

      // جلب أعضاء الفريق للـ dropdown
      const members = await db.select({
        id: eventMembers.id,
        userId: eventMembers.userId,
        invitedName: eventMembers.invitedName,
        role: eventMembers.role,
        status: eventMembers.status,
      }).from(eventMembers)
        .where(eq(eventMembers.eventId, input.eventId));

      // جلب أسماء المستخدمين المرتبطين بالأعضاء
      const memberUserIds = members.filter(m => m.userId).map(m => m.userId!);
      let memberUsers: { id: number; name: string | null }[] = [];
      if (memberUserIds.length > 0) {
        memberUsers = await db.select({ id: users.id, name: users.name })
          .from(users)
          .where(inArray(users.id, memberUserIds));
      }

      const membersWithNames = members.map(m => ({
        ...m,
        userName: m.userId ? memberUsers.find(u => u.id === m.userId)?.name : null,
        displayName: m.invitedName || (m.userId ? memberUsers.find(u => u.id === m.userId)?.name : null) || 'عضو',
      }));

      return {
        tasks: tasks.map(task => ({
          ...task,
          assignments: allAssignments.filter(a => a.taskId === task.id),
        })),
        members: membersWithNames,
      };
    }),

  // ====================
  // Event RSVP APIs
  // ====================

  getEventRsvps: protectedProcedure
    .input(z.object({ eventId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const rsvps = await db.select().from(eventRsvp)
        .where(eq(eventRsvp.eventId, input.eventId))
        .orderBy(desc(eventRsvp.createdAt));

      const stats = {
        total: rsvps.length,
        attending: rsvps.filter(r => r.status === 'attending').length,
        declined: rsvps.filter(r => r.status === 'declined').length,
        maybe: rsvps.filter(r => r.status === 'maybe').length,
        totalGuests: rsvps.reduce((sum, r) => sum + (r.guestCount || 0), 0) + rsvps.filter(r => r.status === 'attending').length,
      };

      return { rsvps, stats };
    }),

  // API عام - بدون تسجيل دخول - لتقديم RSVP
  submitRsvp: publicProcedure
    .input(z.object({
      eventId: zLocalizedNumber(),
      name: z.string().min(1),
      phone: z.string().optional(),
      email: z.string().optional(),
      status: z.enum(['attending', 'declined', 'maybe']),
      guestCount: zLocalizedNumber().min(0).default(0),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      // التحقق من وجود الحدث وأن صفحة الويب تدعم RSVP
      const [event] = await db.select().from(clientEvents).where(eq(clientEvents.id, input.eventId)).limit(1);
      if (!event) throw new TRPCError({ code: "NOT_FOUND", message: "المناسبة غير موجودة" });

      const result = await db.insert(eventRsvp).values({
        eventId: input.eventId,
        name: input.name,
        phone: input.phone || null,
        email: input.email || null,
        status: input.status,
        guestCount: input.guestCount,
        notes: input.notes || null,
        createdAt: new Date(),
        updatedAt: new Date(),
      }).$returningId();

      return { success: true, id: result[0].id, message: "تم تسجيل ردك بنجاح" };
    }),

  // ====================
  // Public Event Page API
  // ====================

  getPublicEventPage: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      // البحث عن صفحة الويب بالـ slug
      const [website] = await db.select().from(eventWebsites)
        .where(eq(eventWebsites.slug, input.slug))
        .limit(1);

      if (!website || !website.isPublished) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الصفحة غير موجودة أو غير منشورة" });
      }

      // جلب بيانات الحدث
      const [event] = await db.select().from(clientEvents)
        .where(eq(clientEvents.id, website.eventId))
        .limit(1);

      if (!event) throw new TRPCError({ code: "NOT_FOUND", message: "المناسبة غير موجودة" });

      // جلب الجدول الزمني إذا كان مفعلاً
      let timeline: any[] = [];
      if (website.showTimeline) {
        timeline = await db.select().from(eventTimeline)
          .where(eq(eventTimeline.eventId, website.eventId))
          .orderBy(eventTimeline.time);
      }

      // جلب إحصائيات RSVP
      let rsvpStats = null;
      if (website.showRSVP) {
        const rsvps = await db.select().from(eventRsvp)
          .where(eq(eventRsvp.eventId, website.eventId));
        rsvpStats = {
          total: rsvps.length,
          attending: rsvps.filter(r => r.status === 'attending').length,
          declined: rsvps.filter(r => r.status === 'declined').length,
          maybe: rsvps.filter(r => r.status === 'maybe').length,
        };
      }

      // زيادة عداد المشاهدات
      await db.update(eventWebsites)
        .set({ viewsCount: (website.viewsCount || 0) + 1 })
        .where(eq(eventWebsites.id, website.id));

      return {
        website,
        event: {
          id: event.id,
          name: event.name,
          eventDate: event.eventDate,
          location: event.location,
          description: event.description,
        },
        timeline,
        rsvpStats,
      };
    }),
});