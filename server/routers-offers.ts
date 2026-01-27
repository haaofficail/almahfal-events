import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { marketplaceOffers, facilities, users, services } from "../drizzle/schema";
import { eq, and, desc, gte, sql, or, like } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

// ============================================
// Offers Router - نظام العروض الخاصة المتكامل
// ============================================

export const offersRouter = router({
  // ============================================
  // APIs للمورد
  // ============================================

  // إنشاء عرض جديد
  create: protectedProcedure
    .input(z.object({
      title: z.string().min(3).max(200),
      description: z.string().optional(),
      originalPrice: z.number().positive().optional(),
      discountedPrice: z.number().positive(),
      discountPercent: z.number().min(0).max(100).optional(),
      validUntil: z.date(),
      maxRedemptions: z.number().positive().optional(),
      terms: z.string().optional(),
      imageUrl: z.string().optional(),
      serviceId: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      if (ctx.user.role !== "provider" && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "صلاحيات المورد مطلوبة" });
      }

      // الحصول على منشأة المورد
      const [facility] = await db
        .select({ id: facilities.id })
        .from(facilities)
        .where(eq(facilities.ownerId, ctx.user.id))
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
  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().min(3).max(200).optional(),
      description: z.string().optional(),
      originalPrice: z.number().positive().optional(),
      discountedPrice: z.number().positive().optional(),
      discountPercent: z.number().min(0).max(100).optional(),
      validUntil: z.date().optional(),
      maxRedemptions: z.number().positive().optional(),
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

      if (offer.userId !== ctx.user.id && ctx.user.role !== "admin") {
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
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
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

      if (offer.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك حذف هذا العرض" });
      }

      await db.delete(marketplaceOffers).where(eq(marketplaceOffers.id, input.id));

      return { success: true, message: "تم حذف العرض" };
    }),

  // جلب عروض المورد
  getMyOffers: protectedProcedure
    .input(z.object({
      status: z.enum(["all", "pending", "approved", "rejected"]).optional(),
      limit: z.number().min(1).max(50).default(20),
      offset: z.number().min(0).default(0),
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
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
    }).optional())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      if (ctx.user.role !== "admin") {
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
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      if (ctx.user.role !== "admin") {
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
      id: z.number(),
      reason: z.string().min(3),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      if (ctx.user.role !== "admin") {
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

  // جلب العروض النشطة في السوق
  getPublicOffers: publicProcedure
    .input(z.object({
      limit: z.number().min(1).max(50).default(20),
      offset: z.number().min(0).default(0),
      categoryId: z.number().optional(),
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

  // جلب عرض واحد
  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const [offer] = await db
        .select({
          id: marketplaceOffers.id,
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

      return offer;
    }),
});
