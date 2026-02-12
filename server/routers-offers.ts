import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { vendorOrAdminOrgProcedure } from "./_core/procedures";
import { hasPermission } from "./_core/rbac";
import { getDb } from "./db";
import { marketplaceOffers, facilities, users, services } from "../drizzle/schema";
import { eq, and, desc, gte, sql, or, like, lte } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
import {
  transformToSmartOffer, 
  categorizeOffers, 
  OFFER_CRITERIA,
  getUrgencyMessage,
  getUrgencyColor,
  getCategoryTitle,
  getCategoryIcon,
  SmartOffer,
  CategorizedOffers
} from "./smart-offers-algorithm";

// ============================================
// Offers Router - نظام العروض الخاصة المتكامل
// ============================================

export const offersRouter = router({
  // ============================================
  // APIs للمورد
  // ============================================

  // إنشاء عرض جديد
  create: vendorOrAdminOrgProcedure
    .input(z.object({
      title: z.string().min(3).max(200),
      description: z.string().optional(),
      originalPrice: zLocalizedNumber().positive().optional(),
      discountedPrice: zLocalizedNumber().positive(),
      discountPercent: zLocalizedNumber().min(0).max(100).optional(),
      validUntil: z.date(),
      maxRedemptions: zLocalizedNumber().positive().optional(),
      terms: z.string().optional(),
      imageUrl: z.string().optional(),
      serviceId: zLocalizedNumber().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" }); 

      // الحصول على منشأة المورد
      const [facility] = await db
        .select({ id: facilities.id })
        .from(facilities)
        .where(eq(facilities.orgId, ctx.orgId))
        .limit(1);

      if (!facility) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "يجب إنشاء منشأة أولاً" });
      }

      // حساب نسبة الخصم إذا لم تُعطى
      let discountPercent = input.discountPercent;
      if (!discountPercent && input.originalPrice) {
        discountPercent = Math.round(((input.originalPrice - input.discountedPrice) / input.originalPrice) * 100);
      }

      const [result] = await db
        .insert(marketplaceOffers)
        .values({
          userId: ctx.user.id,
          facilityId: facility.id,
          serviceId: input.serviceId,
          title: input.title,
          description: input.description,
          originalPrice: input.originalPrice?.toString(),
          discountedPrice: input.discountedPrice.toString(),
          discountPercent,
          validFrom: new Date(),
          validUntil: input.validUntil,
          maxRedemptions: input.maxRedemptions,
          terms: input.terms,
          imageUrl: input.imageUrl,
          status: "pending", // يحتاج موافقة الأدمن
        });

      return { success: true, id: result.insertId, message: "تم إنشاء العرض بنجاح وهو قيد المراجعة" };
    }),

  // تحديث عرض
  update: vendorOrAdminOrgProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      title: z.string().min(3).max(200).optional(),
      description: z.string().optional(),
      originalPrice: zLocalizedNumber().positive().optional(),
      discountedPrice: zLocalizedNumber().positive().optional(),
      discountPercent: zLocalizedNumber().min(0).max(100).optional(),
      validUntil: z.date().optional(),
      maxRedemptions: zLocalizedNumber().positive().optional(),
      terms: z.string().optional(),
      imageUrl: z.string().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      // التحقق من ملكية العرض
      const [offer] = await db
        .select()
        .from(marketplaceOffers)
        .where(eq(marketplaceOffers.id, input.id))
        .limit(1);

      if (!offer) {
        throw new TRPCError({ code: "NOT_FOUND", message: "العرض غير موجود" });
      }

      if (offer.userId !== ctx.user.id && !hasPermission(ctx.user, "core.admin")) {
        throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك تعديل هذا العرض" });
      }

      const updateData: any = { updatedAt: new Date() };
      if (input.title) updateData.title = input.title;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.originalPrice) updateData.originalPrice = input.originalPrice.toString();
      if (input.discountedPrice) updateData.discountedPrice = input.discountedPrice.toString();
      if (input.discountPercent !== undefined) updateData.discountPercent = input.discountPercent;
      if (input.validUntil) updateData.validUntil = input.validUntil;
      if (input.maxRedemptions !== undefined) updateData.maxRedemptions = input.maxRedemptions;
      if (input.terms !== undefined) updateData.terms = input.terms;
      if (input.imageUrl !== undefined) updateData.imageUrl = input.imageUrl;
      if (input.isActive !== undefined) updateData.isActive = input.isActive;

      // إعادة العرض للمراجعة عند التعديل
      updateData.status = "pending";

      await db
        .update(marketplaceOffers)
        .set(updateData)
        .where(eq(marketplaceOffers.id, input.id));

      return { success: true, message: "تم تحديث العرض وهو قيد المراجعة" };
    }),

  // حذف عرض
  delete: vendorOrAdminOrgProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const [offer] = await db
        .select()
        .from(marketplaceOffers)
        .where(eq(marketplaceOffers.id, input.id))
        .limit(1);

      if (!offer) {
        throw new TRPCError({ code: "NOT_FOUND", message: "العرض غير موجود" });
      }

      if (offer.userId !== ctx.user.id && !hasPermission(ctx.user, "core.admin")) {
        throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك حذف هذا العرض" });
      }

      await db.delete(marketplaceOffers).where(eq(marketplaceOffers.id, input.id));

      return { success: true, message: "تم حذف العرض" };
    }),

  // جلب عروض المورد
  getMyOffers: vendorOrAdminOrgProcedure
    .input(z.object({
      status: z.enum(["all", "pending", "approved", "rejected"]).optional(),
      limit: zLocalizedNumber().min(1).max(50).default(20),
      offset: zLocalizedNumber().min(0).default(0),
    }).optional())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const limit = input?.limit || 20;
      const offset = input?.offset || 0;

      const conditions = [eq(marketplaceOffers.userId, ctx.user.id)];
      if (input?.status && input.status !== "all") {
        conditions.push(eq(marketplaceOffers.status, input.status));
      }

      const offers = await db
        .select({
          id: marketplaceOffers.id,
          title: marketplaceOffers.title,
          description: marketplaceOffers.description,
          originalPrice: marketplaceOffers.originalPrice,
          discountedPrice: marketplaceOffers.discountedPrice,
          discountPercent: marketplaceOffers.discountPercent,
          validFrom: marketplaceOffers.validFrom,
          validUntil: marketplaceOffers.validUntil,
          maxRedemptions: marketplaceOffers.maxRedemptions,
          currentRedemptions: marketplaceOffers.currentRedemptions,
          isActive: marketplaceOffers.isActive,
          status: marketplaceOffers.status,
          rejectionReason: marketplaceOffers.rejectionReason,
          imageUrl: marketplaceOffers.imageUrl,
          createdAt: marketplaceOffers.createdAt,
        })
        .from(marketplaceOffers)
        .where(and(...conditions))
        .orderBy(desc(marketplaceOffers.createdAt))
        .limit(limit)
        .offset(offset);

      // إحصائيات
      const [stats] = await db
        .select({
          total: sql<number>`COUNT(*)`,
          pending: sql<number>`SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END)`,
          approved: sql<number>`SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END)`,
          rejected: sql<number>`SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END)`,
        })
        .from(marketplaceOffers)
        .where(eq(marketplaceOffers.userId, ctx.user.id));

      return {
        offers,
        stats: {
          total: Number(stats?.total || 0),
          pending: Number(stats?.pending || 0),
          approved: Number(stats?.approved || 0),
          rejected: Number(stats?.rejected || 0),
        },
        hasMore: offers.length === limit,
      };
    }),

  // ============================================
  // APIs للأدمن
  // ============================================

  // قائمة جميع العروض للأدمن
  adminList: protectedProcedure
    .input(z.object({
      status: z.enum(["all", "pending", "approved", "rejected"]).optional(),
      search: z.string().optional(),
      limit: zLocalizedNumber().min(1).max(100).default(20),
      offset: zLocalizedNumber().min(0).default(0),
    }).optional())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      if (!hasPermission(ctx.user, "core.admin")) {
        throw new TRPCError({ code: "FORBIDDEN", message: "صلاحيات الأدمن مطلوبة" });
      }

      const limit = input?.limit || 20;
      const offset = input?.offset || 0;

      const conditions: any[] = [];
      if (input?.status && input.status !== "all") {
        conditions.push(eq(marketplaceOffers.status, input.status));
      }
      if (input?.search) {
        conditions.push(like(marketplaceOffers.title, `%${input.search}%`));
      }

      const offers = await db
        .select({
          id: marketplaceOffers.id,
          title: marketplaceOffers.title,
          description: marketplaceOffers.description,
          originalPrice: marketplaceOffers.originalPrice,
          discountedPrice: marketplaceOffers.discountedPrice,
          discountPercent: marketplaceOffers.discountPercent,
          validUntil: marketplaceOffers.validUntil,
          isActive: marketplaceOffers.isActive,
          status: marketplaceOffers.status,
          imageUrl: marketplaceOffers.imageUrl,
          createdAt: marketplaceOffers.createdAt,
          facilityName: facilities.name,
          vendorName: users.name,
        })
        .from(marketplaceOffers)
        .leftJoin(facilities, eq(marketplaceOffers.facilityId, facilities.id))
        .leftJoin(users, eq(marketplaceOffers.userId, users.id))
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(marketplaceOffers.createdAt))
        .limit(limit)
        .offset(offset);

      // إحصائيات
      const [stats] = await db
        .select({
          total: sql<number>`COUNT(*)`,
          pending: sql<number>`SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END)`,
          approved: sql<number>`SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END)`,
          rejected: sql<number>`SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END)`,
        })
        .from(marketplaceOffers);

      return {
        offers,
        stats: {
          total: Number(stats?.total || 0),
          pending: Number(stats?.pending || 0),
          approved: Number(stats?.approved || 0),
          rejected: Number(stats?.rejected || 0),
        },
        hasMore: offers.length === limit,
      };
    }),

  // موافقة على عرض
  approve: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      if (!hasPermission(ctx.user, "core.admin")) {
        throw new TRPCError({ code: "FORBIDDEN", message: "صلاحيات الأدمن مطلوبة" });
      }

      await db
        .update(marketplaceOffers)
        .set({
          status: "approved",
          moderatedBy: ctx.user.id,
          moderatedAt: new Date(),
          rejectionReason: null,
        })
        .where(eq(marketplaceOffers.id, input.id));

      return { success: true, message: "تم الموافقة على العرض" };
    }),

  // رفض عرض
  reject: protectedProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      reason: z.string().min(3),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      if (!hasPermission(ctx.user, "core.admin")) {
        throw new TRPCError({ code: "FORBIDDEN", message: "صلاحيات الأدمن مطلوبة" });
      }

      await db
        .update(marketplaceOffers)
        .set({
          status: "rejected",
          moderatedBy: ctx.user.id,
          moderatedAt: new Date(),
          rejectionReason: input.reason,
        })
        .where(eq(marketplaceOffers.id, input.id));

      return { success: true, message: "تم رفض العرض" };
    }),

  // ============================================
  // APIs عامة
  // ============================================

  // جلب العروض النشطة في السوق (الطريقة القديمة)
  getPublicOffers: publicProcedure
    .input(z.object({
      limit: zLocalizedNumber().min(1).max(50).default(20),
      offset: zLocalizedNumber().min(0).default(0),
      categoryId: zLocalizedNumber().optional(),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const limit = input?.limit || 20;
      const offset = input?.offset || 0;

      const offers = await db
        .select({
          id: marketplaceOffers.id,
          title: marketplaceOffers.title,
          description: marketplaceOffers.description,
          originalPrice: marketplaceOffers.originalPrice,
          discountedPrice: marketplaceOffers.discountedPrice,
          discountPercent: marketplaceOffers.discountPercent,
          validUntil: marketplaceOffers.validUntil,
          imageUrl: marketplaceOffers.imageUrl,
          terms: marketplaceOffers.terms,
          facilityId: marketplaceOffers.facilityId,
          facilityName: facilities.name,
          facilityLogo: facilities.logo,
        })
        .from(marketplaceOffers)
        .leftJoin(facilities, eq(marketplaceOffers.facilityId, facilities.id))
        .where(and(
          eq(marketplaceOffers.status, "approved"),
          eq(marketplaceOffers.isActive, true),
          gte(marketplaceOffers.validUntil, new Date())
        ))
        .orderBy(desc(marketplaceOffers.createdAt))
        .limit(limit)
        .offset(offset);

      return {
        offers,
        hasMore: offers.length === limit,
      };
    }),

  // ============================================
  // العروض الذكية - Smart Offers
  // ============================================

  /**
   * جلب العروض الذكية للصفحة الرئيسية
   * مصنفة إلى: تنتهي قريباً، أفضل قيمة، الأكثر حجزاً
   */
  getSmartOffers: publicProcedure
    .input(z.object({
      includeAll: z.boolean().optional().default(false), // تضمين جميع العروض أم فقط المؤهلة
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const now = new Date();
      const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      // جلب العروض النشطة مع بيانات المنشأة
      const rawOffers = await db
        .select({
          id: marketplaceOffers.id,
          title: marketplaceOffers.title,
          description: marketplaceOffers.description,
          originalPrice: marketplaceOffers.originalPrice,
          discountedPrice: marketplaceOffers.discountedPrice,
          discountPercent: marketplaceOffers.discountPercent,
          validUntil: marketplaceOffers.validUntil,
          imageUrl: marketplaceOffers.imageUrl,
          terms: marketplaceOffers.terms,
          serviceId: marketplaceOffers.serviceId,
          facilityId: marketplaceOffers.facilityId,
          facilityName: facilities.name,
          facilityLogo: facilities.logo,
          facilityRating: facilities.rating,
          facilityIsVerified: facilities.isVerified,
          facilityTotalBookings: facilities.totalBookings,
        })
        .from(marketplaceOffers)
        .leftJoin(facilities, eq(marketplaceOffers.facilityId, facilities.id))
        .where(and(
          eq(marketplaceOffers.status, "approved"),
          eq(marketplaceOffers.isActive, true),
          gte(marketplaceOffers.validUntil, now)
        ))
        .orderBy(desc(marketplaceOffers.createdAt))
        .limit(100); // جلب أكثر للفلترة

      // تحويل إلى SmartOffer
      const smartOffers = rawOffers.map(transformToSmartOffer);

      // تصنيف العروض
      const categorized = categorizeOffers(smartOffers);

      return {
        categories: {
          endingSoon: {
            title: getCategoryTitle('ending_soon'),
            icon: getCategoryIcon('ending_soon'),
            offers: categorized.endingSoon.map(o => ({
              ...o,
              urgencyMessage: getUrgencyMessage(o.daysUntilExpiry),
              urgencyColor: getUrgencyColor(o.daysUntilExpiry),
            })),
          },
          bestValue: {
            title: getCategoryTitle('best_value'),
            icon: getCategoryIcon('best_value'),
            offers: categorized.bestValue.map(o => ({
              ...o,
              urgencyMessage: getUrgencyMessage(o.daysUntilExpiry),
              urgencyColor: getUrgencyColor(o.daysUntilExpiry),
            })),
          },
          mostBooked: {
            title: getCategoryTitle('most_booked'),
            icon: getCategoryIcon('most_booked'),
            offers: categorized.mostBooked.map(o => ({
              ...o,
              urgencyMessage: getUrgencyMessage(o.daysUntilExpiry),
              urgencyColor: getUrgencyColor(o.daysUntilExpiry),
            })),
          },
        },
        all: categorized.all.map(o => ({
          ...o,
          urgencyMessage: getUrgencyMessage(o.daysUntilExpiry),
          urgencyColor: getUrgencyColor(o.daysUntilExpiry),
        })),
        criteria: OFFER_CRITERIA,
        totalCount: smartOffers.length,
        qualifiedCount: categorized.all.length,
      };
    }),

  /**
   * جلب العروض للصفحة الكاملة مع فلاتر
   */
  getOffersPage: publicProcedure
    .input(z.object({
      page: zLocalizedNumber().min(1).default(1),
      limit: zLocalizedNumber().min(1).max(50).default(20),
      sortBy: z.enum(['newest', 'ending_soon', 'highest_discount', 'best_rated', 'most_booked']).optional().default('newest'),
      minDiscount: zLocalizedNumber().min(0).max(100).optional(),
      maxDaysUntilExpiry: zLocalizedNumber().min(1).optional(),
      verifiedOnly: z.boolean().optional(),
      minRating: zLocalizedNumber().min(0).max(5).optional(),
      categoryId: zLocalizedNumber().optional(),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const page = input?.page || 1;
      const limit = input?.limit || 20;
      const offset = (page - 1) * limit;

      // جلب العروض
      const rawOffers = await db
        .select({
          id: marketplaceOffers.id,
          title: marketplaceOffers.title,
          description: marketplaceOffers.description,
          originalPrice: marketplaceOffers.originalPrice,
          discountedPrice: marketplaceOffers.discountedPrice,
          discountPercent: marketplaceOffers.discountPercent,
          validUntil: marketplaceOffers.validUntil,
          imageUrl: marketplaceOffers.imageUrl,
          serviceId: marketplaceOffers.serviceId,
          facilityId: marketplaceOffers.facilityId,
          facilityName: facilities.name,
          facilityLogo: facilities.logo,
          facilityRating: facilities.rating,
          facilityIsVerified: facilities.isVerified,
          facilityTotalBookings: facilities.totalBookings,
        })
        .from(marketplaceOffers)
        .leftJoin(facilities, eq(marketplaceOffers.facilityId, facilities.id))
        .where(and(
          eq(marketplaceOffers.status, "approved"),
          eq(marketplaceOffers.isActive, true),
          gte(marketplaceOffers.validUntil, new Date())
        ))
        .limit(500); // جلب الكل للفلترة

      // تحويل وفلترة
      let smartOffers = rawOffers.map(transformToSmartOffer);

      // تطبيق الفلاتر
      if (input?.minDiscount) {
        smartOffers = smartOffers.filter(o => o.discountPercent >= input.minDiscount!);
      }
      if (input?.maxDaysUntilExpiry) {
        smartOffers = smartOffers.filter(o => o.daysUntilExpiry <= input.maxDaysUntilExpiry!);
      }
      if (input?.verifiedOnly) {
        smartOffers = smartOffers.filter(o => o.facilityIsVerified);
      }
      if (input?.minRating) {
        smartOffers = smartOffers.filter(o => o.facilityRating >= input.minRating!);
      }

      // الترتيب
      switch (input?.sortBy) {
        case 'ending_soon':
          smartOffers.sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry);
          break;
        case 'highest_discount':
          smartOffers.sort((a, b) => b.discountPercent - a.discountPercent);
          break;
        case 'best_rated':
          smartOffers.sort((a, b) => b.facilityRating - a.facilityRating);
          break;
        case 'most_booked':
          smartOffers.sort((a, b) => b.facilityTotalBookings - a.facilityTotalBookings);
          break;
        default: // newest
          // الترتيب الافتراضي من قاعدة البيانات
          break;
      }

      // التقسيم
      const totalCount = smartOffers.length;
      const paginatedOffers = smartOffers.slice(offset, offset + limit);

      return {
        offers: paginatedOffers.map(o => ({
          ...o,
          urgencyMessage: getUrgencyMessage(o.daysUntilExpiry),
          urgencyColor: getUrgencyColor(o.daysUntilExpiry),
        })),
        pagination: {
          page,
          limit,
          totalCount,
          totalPages: Math.ceil(totalCount / limit),
          hasMore: offset + limit < totalCount,
        },
      };
    }),

  // جلب عرض واحد
  getById: publicProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const [offer] = await db
        .select({
          id: marketplaceOffers.id,
          userId: marketplaceOffers.userId,
          title: marketplaceOffers.title,
          description: marketplaceOffers.description,
          originalPrice: marketplaceOffers.originalPrice,
          discountedPrice: marketplaceOffers.discountedPrice,
          discountPercent: marketplaceOffers.discountPercent,
          validFrom: marketplaceOffers.validFrom,
          validUntil: marketplaceOffers.validUntil,
          terms: marketplaceOffers.terms,
          imageUrl: marketplaceOffers.imageUrl,
          facilityId: marketplaceOffers.facilityId,
          facilityName: facilities.name,
          facilityLogo: facilities.logo,
          facilitySlug: facilities.slug,
          facilityRating: facilities.rating,
          facilityIsVerified: facilities.isVerified,
          facilityTotalBookings: facilities.totalBookings,
        })
        .from(marketplaceOffers)
        .leftJoin(facilities, eq(marketplaceOffers.facilityId, facilities.id))
        .where(and(
          eq(marketplaceOffers.id, input.id),
          eq(marketplaceOffers.status, "approved"),
          eq(marketplaceOffers.isActive, true)
        ))
        .limit(1);

      if (!offer) {
        throw new TRPCError({ code: "NOT_FOUND", message: "العرض غير موجود" });
      }

      // زيادة عدد المشاهدات
      await db
        .update(marketplaceOffers)
        .set({ viewCount: sql`${marketplaceOffers.viewCount} + 1` })
        .where(eq(marketplaceOffers.id, input.id));

      // تحويل إلى SmartOffer
      const smartOffer = transformToSmartOffer(offer);

      return {
        ...smartOffer,
        urgencyMessage: getUrgencyMessage(smartOffer.daysUntilExpiry),
        urgencyColor: getUrgencyColor(smartOffer.daysUntilExpiry),
      };
    }),
});
