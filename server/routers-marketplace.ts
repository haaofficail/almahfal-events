import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { marketplaceOffers, marketplaceSubscriptions, facilities, users } from "../drizzle/schema";
import { eq, and, desc, gte, like, sql, or } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const marketplaceRouter = router({
  // الحصول على العروض
  getOffers: publicProcedure
    .input(z.object({
      category: z.string().optional(),
      search: z.string().optional(),
      sortBy: z.enum(["newest", "discount", "price_low", "price_high", "rating"]).optional(),
      page: z.number().default(1),
      limit: z.number().default(12),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      const now = new Date();
      const offset = (input.page - 1) * input.limit;
      
      // الحصول على العروض مع المنشآت
      const offers = await db
        .select({
          id: marketplaceOffers.id,
          title: marketplaceOffers.title,
          description: marketplaceOffers.description,
          originalPrice: marketplaceOffers.originalPrice,
          discountedPrice: marketplaceOffers.discountedPrice,
          validFrom: marketplaceOffers.validFrom,
          validUntil: marketplaceOffers.validUntil,
          terms: marketplaceOffers.terms,
          images: marketplaceOffers.images,
          isActive: marketplaceOffers.isActive,
          isFeatured: marketplaceOffers.isFeatured,
          createdAt: marketplaceOffers.createdAt,
          facilityId: marketplaceOffers.facilityId,
          facilityName: facilities.name,
          facilityRating: facilities.rating,
        })
        .from(marketplaceOffers)
        .leftJoin(facilities, eq(marketplaceOffers.facilityId, facilities.id))
        .where(
          and(
            eq(marketplaceOffers.isActive, true),
            gte(marketplaceOffers.validUntil, now)
          )
        )
        .orderBy(desc(marketplaceOffers.createdAt))
        .limit(input.limit)
        .offset(offset);
      
      // تحويل النتائج
      const items = offers.map(offer => ({
        ...offer,
        facility: offer.facilityName ? {
          id: offer.facilityId,
          name: offer.facilityName,
          rating: offer.facilityRating,
        } : null,
      }));
      
      // الحصول على العدد الكلي
      const countResult = await db
        .select({ count: sql<number>`count(*)` })
        .from(marketplaceOffers)
        .where(eq(marketplaceOffers.isActive, true));
      
      const total = countResult[0]?.count || 0;
      
      return {
        items,
        total,
        page: input.page,
        limit: input.limit,
        totalPages: Math.ceil(total / input.limit),
      };
    }),
  
  // الحصول على العروض المميزة
  getFeaturedOffers: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
    
    const now = new Date();
    
    const offers = await db
      .select({
        id: marketplaceOffers.id,
        title: marketplaceOffers.title,
        description: marketplaceOffers.description,
        originalPrice: marketplaceOffers.originalPrice,
        discountedPrice: marketplaceOffers.discountedPrice,
        validUntil: marketplaceOffers.validUntil,
        images: marketplaceOffers.images,
        facilityId: marketplaceOffers.facilityId,
        facilityName: facilities.name,
        facilityRating: facilities.rating,
      })
      .from(marketplaceOffers)
      .leftJoin(facilities, eq(marketplaceOffers.facilityId, facilities.id))
      .where(
        and(
          eq(marketplaceOffers.isActive, true),
          eq(marketplaceOffers.isFeatured, true),
          gte(marketplaceOffers.validUntil, now)
        )
      )
      .orderBy(desc(marketplaceOffers.createdAt))
      .limit(6);
    
    return offers.map(offer => ({
      ...offer,
      facility: offer.facilityName ? {
        id: offer.facilityId,
        name: offer.facilityName,
        rating: offer.facilityRating,
      } : null,
    }));
  }),
  
  // إنشاء عرض جديد (لمقدمي الخدمات)
  createOffer: protectedProcedure
    .input(z.object({
      title: z.string().min(3),
      description: z.string().min(10),
      originalPrice: z.number().positive(),
      discountedPrice: z.number().positive(),
      validUntil: z.date().optional(),
      terms: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      // التحقق من الاشتراك الأساسي واشتراك السوق
      const { canAddMarketplaceOffer } = await import("./subscription-middleware");
      const subscriptionCheck = await canAddMarketplaceOffer(ctx.user.id);
      if (!subscriptionCheck.allowed) {
        throw new TRPCError({ code: "FORBIDDEN", message: subscriptionCheck.message });
      }
      
      // التحقق من أن المستخدم مقدم خدمة
      const [user] = await db.select().from(users).where(eq(users.id, ctx.user.id)).limit(1);
      if (!user || user.role !== "provider") {
        throw new TRPCError({ code: "FORBIDDEN", message: "يجب أن تكون مقدم خدمة لإنشاء عروض" });
      }
      
      // الحصول على المنشأة
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) {
        throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على منشأتك" });
      }
      
      // التحقق من اشتراك سوق العروض
      const [subscription] = await db
        .select()
        .from(marketplaceSubscriptions)
        .where(
          and(
            eq(marketplaceSubscriptions.facilityId, facility.id),
            eq(marketplaceSubscriptions.status, "active"),
            gte(marketplaceSubscriptions.endDate, new Date())
          )
        )
        .limit(1);
      
      if (!subscription) {
        throw new TRPCError({ code: "FORBIDDEN", message: "يجب الاشتراك في سوق العروض لإنشاء عروض" });
      }
      
      // إنشاء العرض
      const result = await db.insert(marketplaceOffers).values({
        userId: ctx.user.id,
        facilityId: facility.id,
        title: input.title,
        description: input.description,
        originalPrice: input.originalPrice.toString(),
        discountedPrice: input.discountedPrice.toString(),
        validFrom: new Date(),
        validUntil: input.validUntil || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        terms: input.terms,
        isActive: true,
        isFeatured: false,
      });
      
      const insertId = result[0]?.insertId;
      
      return { success: true, message: "تم إنشاء العرض بنجاح", offerId: insertId };
    }),
  
  // الحصول على عروض المنشأة
  getMyOffers: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
    
    const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
    if (!facility) {
      return [];
    }
    
    const offers = await db
      .select()
      .from(marketplaceOffers)
      .where(eq(marketplaceOffers.facilityId, facility.id))
      .orderBy(desc(marketplaceOffers.createdAt));
    
    return offers;
  }),
  
  // التحقق من اشتراك سوق العروض
  checkMarketplaceSubscription: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
    
    const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
    if (!facility) {
      return { hasSubscription: false, subscription: null };
    }
    
    const [subscription] = await db
      .select()
      .from(marketplaceSubscriptions)
      .where(eq(marketplaceSubscriptions.facilityId, facility.id))
      .orderBy(desc(marketplaceSubscriptions.endDate))
      .limit(1);
    
    if (!subscription) {
      return { hasSubscription: false, subscription: null };
    }
    
    const isActive = subscription.status === "active" && new Date(subscription.endDate) >= new Date();
    
    return {
      hasSubscription: isActive,
      subscription: {
        ...subscription,
        daysRemaining: isActive ? Math.ceil((new Date(subscription.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : 0,
      },
    };
  }),
  
  // الاشتراك في سوق العروض
  subscribeToMarketplace: protectedProcedure
    .input(z.object({
      planType: z.enum(["monthly", "quarterly", "yearly"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) {
        throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على منشأتك" });
      }
      
      // حساب تاريخ الانتهاء والسعر
      const now = new Date();
      let endDate: Date;
      let price: string;
      
      switch (input.planType) {
        case "monthly":
          endDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
          price = "99";
          break;
        case "quarterly":
          endDate = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
          price = "249";
          break;
        case "yearly":
          endDate = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
          price = "799";
          break;
      }
      
      // إنشاء الاشتراك (بانتظار الدفع - لن يتفعل حتى يتم تأكيد الدفع عبر Webhook)
      // للديمو: يمكن تفعيله يدوياً من لوحة الأدمن
      const result = await db.insert(marketplaceSubscriptions).values({
        userId: ctx.user.id,
        facilityId: facility.id,
        price,
        startDate: new Date(),
        endDate,
        status: "pending", // سيتغير إلى active عبر Webhook بعد تأكيد الدفع
        autoRenew: false,
      });
      
      const insertId = result[0]?.insertId;
      
      return { 
        success: true, 
        message: "تم إنشاء طلب الاشتراك، يرجى إتمام الدفع",
        subscriptionId: insertId,
      };
    }),
  
  // البحث عن العروض المناسبة لفئة مهمة معينة
  getOffersForTaskCategory: publicProcedure
    .input(z.object({
      taskCategory: z.string(),
      limit: z.number().default(6),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      const now = new Date();
      
      // خريطة ربط فئات المهام بكلمات البحث
      const taskCategoryKeywords: Record<string, string[]> = {
        // المكان والقاعات
        venue: ["قاعة", "مكان", "فندق", "منتجع", "استراحة", "شاليه"],
        // الديكور
        decor: ["ديكور", "تزيين", "تنسيق", "أثاث"],
        // الزهور
        flowers: ["زهور", "ورد", "بوكيه", "تنسيق زهور"],
        // الصوت والإضاءة
        technical: ["صوت", "إضاءة", "سماعات", "DJ", "دي جي"],
        technology: ["تقنية", "شاشات", "عرض"],
        // الضيافة والطعام
        catering: ["ضيافة", "تموين", "بوفيه", "مطبخ"],
        food: ["طعام", "أكل", "وجبات", "مطعم", "مطبخ"],
        drinks: ["مشروبات", "قهوة", "عصير", "شاي"],
        // التصوير
        media: ["تصوير", "فيديو", "مصور", "توثيق"],
        documentation: ["تصوير", "فيديو", "توثيق"],
        // الترفيه
        entertainment: ["ترفيه", "فرقة", "موسيقى", "عرض"],
        activities: ["أنشطة", "ألعاب", "ترفيه"],
        // التنسيق
        logistics: ["تنسيق", "تنظيم", "إدارة"],
        coordination: ["تنسيق", "تنظيم", "منسق"],
        // النقل
        transport: ["نقل", "سيارات", "ليموزين", "باص"],
        // الهدايا
        gifts: ["هدايا", "توزيعات", "سوفنير"],
        // العروس
        bride: ["عروس", "مكياج", "تسريحة", "فستان"],
        groom: ["عريس", "بدلة", "ثوب"],
        // المعدات
        supplies: ["مستلزمات", "أدوات"],
        equipment: ["معدات", "خيام", "أثاث", "تأجير"],
        // الطباعة
        printing: ["طباعة", "دعوات", "بطاقات"],
        signage: ["لافتات", "بنرات"],
      };
      
      // الحصول على كلمات البحث للفئة
      const keywords = taskCategoryKeywords[input.taskCategory] || [];
      
      if (keywords.length === 0) {
        // إذا لم توجد كلمات محددة، نرجع أحدث العروض
        const offers = await db
          .select({
            id: marketplaceOffers.id,
            title: marketplaceOffers.title,
            description: marketplaceOffers.description,
            originalPrice: marketplaceOffers.originalPrice,
            discountedPrice: marketplaceOffers.discountedPrice,
            discountPercent: marketplaceOffers.discountPercent,
            validUntil: marketplaceOffers.validUntil,
            images: marketplaceOffers.images,
            facilityId: marketplaceOffers.facilityId,
            facilityName: facilities.name,
            facilityRating: facilities.rating,
            facilityCity: facilities.city,
          })
          .from(marketplaceOffers)
          .leftJoin(facilities, eq(marketplaceOffers.facilityId, facilities.id))
          .where(
            and(
              eq(marketplaceOffers.isActive, true),
              gte(marketplaceOffers.validUntil, now)
            )
          )
          .orderBy(desc(marketplaceOffers.isFeatured), desc(marketplaceOffers.createdAt))
          .limit(input.limit);
        
        return offers.map(offer => ({
          ...offer,
          facility: offer.facilityName ? {
            id: offer.facilityId,
            name: offer.facilityName,
            rating: offer.facilityRating,
            city: offer.facilityCity,
          } : null,
        }));
      }
      
      // بناء شروط البحث
      const searchConditions = keywords.map(keyword => 
        or(
          like(marketplaceOffers.title, `%${keyword}%`),
          like(marketplaceOffers.description, `%${keyword}%`),
          like(facilities.name, `%${keyword}%`)
        )
      );
      
      // البحث عن العروض المناسبة
      const offers = await db
        .select({
          id: marketplaceOffers.id,
          title: marketplaceOffers.title,
          description: marketplaceOffers.description,
          originalPrice: marketplaceOffers.originalPrice,
          discountedPrice: marketplaceOffers.discountedPrice,
          discountPercent: marketplaceOffers.discountPercent,
          validUntil: marketplaceOffers.validUntil,
          images: marketplaceOffers.images,
          facilityId: marketplaceOffers.facilityId,
          facilityName: facilities.name,
          facilityRating: facilities.rating,
          facilityCity: facilities.city,
        })
        .from(marketplaceOffers)
        .leftJoin(facilities, eq(marketplaceOffers.facilityId, facilities.id))
        .where(
          and(
            eq(marketplaceOffers.isActive, true),
            gte(marketplaceOffers.validUntil, now),
            or(...searchConditions)
          )
        )
        .orderBy(desc(marketplaceOffers.isFeatured), desc(facilities.rating))
        .limit(input.limit);
      
      return offers.map(offer => ({
        ...offer,
        facility: offer.facilityName ? {
          id: offer.facilityId,
          name: offer.facilityName,
          rating: offer.facilityRating,
          city: offer.facilityCity,
        } : null,
      }));
    }),
  
  // تفعيل/تعطيل العرض
  toggleOffer: protectedProcedure
    .input(z.object({ offerId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      // التحقق من ملكية العرض
      const [offer] = await db.select().from(marketplaceOffers).where(eq(marketplaceOffers.id, input.offerId)).limit(1);
      if (!offer) throw new TRPCError({ code: "NOT_FOUND", message: "العرض غير موجود" });
      if (offer.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك تعديل هذا العرض" });
      
      await db.update(marketplaceOffers).set({ isActive: !offer.isActive }).where(eq(marketplaceOffers.id, input.offerId));
      
      return { success: true, message: offer.isActive ? "تم تعطيل العرض" : "تم تفعيل العرض" };
    }),
  
  // حذف العرض
  deleteOffer: protectedProcedure
    .input(z.object({ offerId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      const [offer] = await db.select().from(marketplaceOffers).where(eq(marketplaceOffers.id, input.offerId)).limit(1);
      if (!offer) throw new TRPCError({ code: "NOT_FOUND", message: "العرض غير موجود" });
      if (offer.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك حذف هذا العرض" });
      
      await db.delete(marketplaceOffers).where(eq(marketplaceOffers.id, input.offerId));
      
      return { success: true, message: "تم حذف العرض بنجاح" };
    }),
  
  // تعديل العرض
  updateOffer: protectedProcedure
    .input(z.object({
      offerId: z.number(),
      title: z.string().min(3).optional(),
      description: z.string().min(10).optional(),
      originalPrice: z.number().positive().optional(),
      discountedPrice: z.number().positive().optional(),
      validUntil: z.date().optional(),
      terms: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      const [offer] = await db.select().from(marketplaceOffers).where(eq(marketplaceOffers.id, input.offerId)).limit(1);
      if (!offer) throw new TRPCError({ code: "NOT_FOUND", message: "العرض غير موجود" });
      if (offer.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك تعديل هذا العرض" });
      
      const updateData: any = {};
      if (input.title) updateData.title = input.title;
      if (input.description) updateData.description = input.description;
      if (input.originalPrice) updateData.originalPrice = input.originalPrice.toString();
      if (input.discountedPrice) updateData.discountedPrice = input.discountedPrice.toString();
      if (input.validUntil) updateData.validUntil = input.validUntil;
      if (input.terms !== undefined) updateData.terms = input.terms;
      
      if (Object.keys(updateData).length > 0) {
        await db.update(marketplaceOffers).set(updateData).where(eq(marketplaceOffers.id, input.offerId));
      }
      
      return { success: true, message: "تم تحديث العرض بنجاح" };
    }),
});


// Router منفصل للبحث السريع
export const marketplaceSearchRouter = router({
  // البحث السريع في المنشآت والخدمات
  search: publicProcedure
    .input(z.object({
      query: z.string().min(2),
      limit: z.number().default(5),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      const searchTerm = `%${input.query}%`;
      
      // البحث في المنشآت
      const facilitiesResults = await db
        .select({
          id: facilities.id,
          name: facilities.name,
          description: facilities.description,
          city: facilities.city,
          rating: facilities.rating,
          imageUrl: facilities.coverImage,
        })
        .from(facilities)
        .where(
          and(
            eq(facilities.isActive, true),
            or(
              like(facilities.name, searchTerm),
              like(facilities.description, searchTerm),
              like(facilities.city, searchTerm)
            )
          )
        )
        .limit(input.limit);
      
      // البحث في الخدمات (من العروض)
      const servicesResults = await db
        .select({
          id: marketplaceOffers.id,
          name: marketplaceOffers.title,
          description: marketplaceOffers.description,
          price: marketplaceOffers.discountedPrice,
          imageUrl: sql<string>`JSON_EXTRACT(${marketplaceOffers.images}, '$[0]')`,
          facilityName: facilities.name,
        })
        .from(marketplaceOffers)
        .leftJoin(facilities, eq(marketplaceOffers.facilityId, facilities.id))
        .where(
          and(
            eq(marketplaceOffers.isActive, true),
            gte(marketplaceOffers.validUntil, new Date()),
            or(
              like(marketplaceOffers.title, searchTerm),
              like(marketplaceOffers.description, searchTerm)
            )
          )
        )
        .limit(input.limit);
      
      return {
        facilities: facilitiesResults,
        services: servicesResults.map(s => ({
          ...s,
          price: s.price ? parseFloat(s.price) : null,
        })),
      };
    }),
});
