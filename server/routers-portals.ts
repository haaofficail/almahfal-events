import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { eq, and, desc, gte, lte, sql, count, sum } from "drizzle-orm";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
import { users, facilities, services, bookings, userSubscriptions, subscriptionPlans } from "../drizzle/schema";

/**
 * APIs للبوابات المختلفة (Client/Business/Vendor/Admin)
 */
export const portalsRouter = router({
  // ============================================
  // بوابة صاحب النشاط (Business Portal)
  // ============================================
  
  business: router({
    // جلب بيانات النشاط الخاص بالمستخدم
    getMyBusiness: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return null;
      
      const facility = await db
        .select()
        .from(facilities)
        .where(eq(facilities.ownerId, ctx.user.id))
        .limit(1);
      
      return facility[0] || null;
    }),

    // جلب إحصائيات النشاط
    getStats: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) {
        return {
          todayBookings: 0,
          pendingBookings: 0,
          monthlyRevenue: 0,
          totalCustomers: 0,
          totalServices: 0,
        };
      }
      
      const facility = await db
        .select()
        .from(facilities)
        .where(eq(facilities.ownerId, ctx.user.id))
        .limit(1);

      if (!facility[0]) {
        return {
          todayBookings: 0,
          pendingBookings: 0,
          monthlyRevenue: 0,
          totalCustomers: 0,
          totalServices: 0,
        };
      }

      const facilityId = facility[0].id;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayTimestamp = today.getTime();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowTimestamp = tomorrow.getTime();
      
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      const monthStartTimestamp = monthStart.getTime();
      const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      const monthEndTimestamp = monthEnd.getTime();

      // حجوزات اليوم - نستخدم join مع services للحصول على facilityId
      const todayBookingsResult = await db
        .select({ count: count() })
        .from(bookings)
        .innerJoin(services, eq(bookings.serviceId, services.id))
        .where(
          and(
            eq(services.facilityId, facilityId),
            gte(bookings.startDate, todayTimestamp),
            lte(bookings.startDate, tomorrowTimestamp)
          )
        );

      // الحجوزات المعلقة
      const pendingBookingsResult = await db
        .select({ count: count() })
        .from(bookings)
        .innerJoin(services, eq(bookings.serviceId, services.id))
        .where(
          and(
            eq(services.facilityId, facilityId),
            eq(bookings.status, "pending")
          )
        );

      // إيرادات الشهر
      const monthlyRevenueResult = await db
        .select({ total: sum(bookings.totalPrice) })
        .from(bookings)
        .innerJoin(services, eq(bookings.serviceId, services.id))
        .where(
          and(
            eq(services.facilityId, facilityId),
            eq(bookings.status, "confirmed"),
            gte(bookings.startDate, monthStartTimestamp),
            lte(bookings.startDate, monthEndTimestamp)
          )
        );

      // عدد العملاء
      const customersResult = await db
        .select({ count: sql<number>`COUNT(DISTINCT ${bookings.userId})` })
        .from(bookings)
        .innerJoin(services, eq(bookings.serviceId, services.id))
        .where(eq(services.facilityId, facilityId));

      // عدد الخدمات
      const servicesResult = await db
        .select({ count: count() })
        .from(services)
        .where(eq(services.facilityId, facilityId));

      return {
        todayBookings: todayBookingsResult[0]?.count || 0,
        pendingBookings: pendingBookingsResult[0]?.count || 0,
        monthlyRevenue: Number(monthlyRevenueResult[0]?.total) || 0,
        totalCustomers: customersResult[0]?.count || 0,
        totalServices: servicesResult[0]?.count || 0,
      };
    }),

    // جلب آخر الحجوزات
    getRecentBookings: protectedProcedure
      .input(z.object({ limit: zLocalizedNumber().default(5) }))
      .query(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) return [];
        
        const facility = await db
          .select()
          .from(facilities)
          .where(eq(facilities.ownerId, ctx.user.id))
          .limit(1);

        if (!facility[0]) return [];

        const recentBookings = await db
          .select({
            id: bookings.id,
            date: bookings.startDate,
            status: bookings.status,
            totalPrice: bookings.totalPrice,
            customerName: users.name,
            serviceName: services.title,
          })
          .from(bookings)
          .leftJoin(users, eq(bookings.userId, users.id))
          .innerJoin(services, eq(bookings.serviceId, services.id))
          .where(eq(services.facilityId, facility[0].id))
          .orderBy(desc(bookings.createdAt))
          .limit(input.limit);

        return recentBookings;
      }),

    // التحقق من حالة الاشتراك والميزات
    getSubscriptionFeatures: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) {
        return {
          hasSubscription: false,
          plan: null,
          features: {
            privateMode: true,
            marketplaceEnabled: false,
            eventsEnabled: false,
            maxServices: 5,
            maxEmployees: 1,
          },
        };
      }
      
      const subscription = await db
        .select({
          id: userSubscriptions.id,
          status: userSubscriptions.status,
          expiresAt: userSubscriptions.endDate,
          planName: subscriptionPlans.name,
          planFeatures: subscriptionPlans.features,
        })
        .from(userSubscriptions)
        .leftJoin(subscriptionPlans, eq(userSubscriptions.planId, subscriptionPlans.id))
        .where(
          and(
            eq(userSubscriptions.userId, ctx.user.id),
            eq(userSubscriptions.status, "active")
          )
        )
        .limit(1);

      if (!subscription[0]) {
        return {
          hasSubscription: false,
          plan: null,
          features: {
            privateMode: true,
            marketplaceEnabled: false,
            eventsEnabled: false,
            maxServices: 5,
            maxEmployees: 1,
          },
        };
      }

      const features = subscription[0].planFeatures as any || {};
      
      return {
        hasSubscription: true,
        plan: {
          name: subscription[0].planName,
          expiresAt: subscription[0].expiresAt,
        },
        features: {
          privateMode: features.privateMode ?? true,
          marketplaceEnabled: features.marketplaceEnabled ?? false,
          eventsEnabled: features.eventsEnabled ?? false,
          maxServices: features.maxServices ?? 10,
          maxEmployees: features.maxEmployees ?? 3,
        },
      };
    }),
  }),

  // ============================================
  // بوابة العميل (Client Portal)
  // ============================================
  
  client: router({
    // جلب مناسبات العميل
    getMyEvents: protectedProcedure.query(async ({ ctx }) => {
      // سيتم استخدام جدول client_events_advanced
      // حالياً نرجع مصفوفة فارغة حتى يتم ربط الجدول
      return [];
    }),

    // جلب المناسبات القادمة
    getUpcomingEvents: protectedProcedure
      .input(z.object({ limit: zLocalizedNumber().default(3) }))
      .query(async ({ ctx, input }) => {
        return [];
      }),

    // جلب حجوزات العميل
    getMyBookings: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return [];
      
      const myBookings = await db
        .select({
          id: bookings.id,
          date: bookings.startDate,
          status: bookings.status,
          totalPrice: bookings.totalPrice,
          serviceName: services.title,
          facilityName: facilities.name,
        })
        .from(bookings)
        .leftJoin(services, eq(bookings.serviceId, services.id))
        .leftJoin(facilities, eq(services.facilityId, facilities.id))
        .where(eq(bookings.userId, ctx.user.id))
        .orderBy(desc(bookings.startDate));

      return myBookings;
    }),

    // إنشاء مناسبة جديدة
    createEvent: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        eventType: z.enum(["wedding", "birthday", "graduation", "corporate", "baby_shower", "engagement", "anniversary", "other"]),
        eventDate: z.string(),
        location: z.string().optional(),
        city: z.string().optional(),
        expectedGuests: zLocalizedNumber().optional(),
        totalBudget: zLocalizedNumber().optional(),
        templateId: zLocalizedNumber().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // سيتم إدراج البيانات في جدول client_events_advanced
        // حالياً نرجع رسالة نجاح
        return { success: true, message: "تم إنشاء المناسبة بنجاح" };
      }),
  }),

  // ============================================
  // APIs مشتركة
  // ============================================
  
  common: router({
    // جلب قوالب المناسبات
    getEventTemplates: publicProcedure.query(async () => {
      // سيتم جلب القوالب من جدول event_templates_advanced
      return [
        {
          id: 1,
          name: "حفل زفاف كلاسيكي",
          eventType: "wedding",
          description: "قالب شامل لحفل زفاف تقليدي",
          coverImage: null,
        },
        {
          id: 2,
          name: "عيد ميلاد للأطفال",
          eventType: "birthday",
          description: "قالب لحفل عيد ميلاد ممتع للأطفال",
          coverImage: null,
        },
        {
          id: 3,
          name: "حفل تخرج",
          eventType: "graduation",
          description: "قالب لحفل تخرج رسمي",
          coverImage: null,
        },
      ];
    }),

    // جلب الشروحات الذكية للحقول
    getFieldGuidance: publicProcedure
      .input(z.object({
        entityType: z.string(),
        businessType: z.string().optional(),
        mode: z.enum(["private", "marketplace", "all"]).optional(),
      }))
      .query(async ({ input }) => {
        // سيتم جلب الشروحات من جدول field_guidance
        // حالياً نرجع شروحات افتراضية
        const defaultGuidance: Record<string, any> = {
          service: {
            name: {
              label: "اسم الخدمة",
              placeholder: "مثال: جلسة تصوير احترافية",
              helperText: "اختر اسماً واضحاً ومختصراً يصف خدمتك",
              example: "جلسة تصوير منتجات",
            },
            price: {
              label: "السعر",
              placeholder: "0.00",
              helperText: "حدد سعراً تنافسياً يعكس جودة خدمتك",
              example: "500 ر.س",
            },
            duration: {
              label: "المدة",
              placeholder: "60",
              helperText: "المدة التقريبية للخدمة بالدقائق",
              example: "90 دقيقة",
            },
            description: {
              label: "الوصف",
              placeholder: "اكتب وصفاً تفصيلياً لخدمتك...",
              helperText: "اشرح ما تتضمنه الخدمة وما يميزها",
              example: "جلسة تصوير احترافية تشمل 20 صورة معدلة...",
            },
          },
          facility: {
            name: {
              label: "اسم النشاط",
              placeholder: "مثال: استوديو الإبداع",
              helperText: "اختر اسماً مميزاً يعكس هوية نشاطك",
            },
            description: {
              label: "وصف النشاط",
              placeholder: "اكتب وصفاً جذاباً لنشاطك...",
              helperText: "اشرح ما يميز نشاطك وما تقدمه للعملاء",
            },
          },
        };

        return defaultGuidance[input.entityType] || {};
      }),
  }),
});