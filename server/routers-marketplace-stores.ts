import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { facilities, categories, users } from "../drizzle/schema";
import { eq, and, desc, like, sql, or, isNull, isNotNull } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";

/**
 * Marketplace Stores Router
 * APIs لعرض المنشآت في صفحة /souq/stores
 */
export const marketplaceStoresRouter = router({
  /**
   * جلب المنشآت المعروضة في السوق
   * مع filters: التصنيف، المدينة، التوثيق
   * مع search: البحث بالاسم
   * مع pagination
   */
  getStores: publicProcedure
    .input(z.object({
      category: z.string().optional(), // التصنيف (all = الكل)
      city: z.string().optional(), // المدينة (all = الكل)
      verified: z.string().optional(), // التوثيق (all = الكل, verified = موثقة فقط)
      search: z.string().optional(), // البحث بالاسم
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(12),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });

      const offset = (input.page - 1) * input.limit;

      // بناء شروط WHERE
      const conditions = [
        eq(facilities.marketplaceEnabled, true), // فقط المنشآت المفعّلة في السوق
        eq(facilities.isTemporarilyClosed, false), // غير مغلقة مؤقتاً
      ];

      // Filter: التصنيف
      if (input.category && input.category !== "all") {
        const categoryId = parseInt(input.category);
        if (!isNaN(categoryId)) {
          conditions.push(eq(facilities.categoryId, categoryId));
        }
      }

      // Filter: المدينة
      if (input.city && input.city !== "all") {
        conditions.push(eq(facilities.city, input.city));
      }

      // Filter: التوثيق
      if (input.verified === "verified") {
        conditions.push(eq(facilities.isVerified, true));
      }

      // Search: البحث بالاسم
      if (input.search && input.search.trim()) {
        conditions.push(
          or(
            like(facilities.name, `%${input.search}%`),
            like(facilities.nameEn, `%${input.search}%`)
          )!
        );
      }

      // جلب المنشآت مع بيانات المالك والتصنيف
      const stores = await db
        .select({
          id: facilities.id,
          name: facilities.name,
          nameEn: facilities.nameEn,
          slug: facilities.slug,
          shortDescription: facilities.shortDescription,
          logo: facilities.logo,
          coverImage: facilities.coverImage,
          city: facilities.city,
          region: facilities.region,
          rating: facilities.rating,
          totalReviews: facilities.totalReviews,
          totalBookings: facilities.totalBookings,
          isVerified: facilities.isVerified,
          isFeatured: facilities.isFeatured,
          categoryId: facilities.categoryId,
          categoryName: categories.name,
          ownerName: users.name,
          isTemporarilyClosed: facilities.isTemporarilyClosed,
          supportsMada: facilities.supportsMada,
          supportsVisa: facilities.supportsVisa,
          supportsMastercard: facilities.supportsMastercard,
          supportsApplePay: facilities.supportsApplePay,
          supportsTabby: facilities.supportsTabby,
          supportsTamara: facilities.supportsTamara,
        })
        .from(facilities)
        .leftJoin(categories, eq(facilities.categoryId, categories.id))
        .leftJoin(users, eq(facilities.ownerId, users.id))
        .where(and(...conditions))
        .orderBy(
          desc(facilities.isFeatured), // المميزة أولاً
          desc(facilities.rating), // ثم الأعلى تقييماً
          desc(facilities.totalBookings) // ثم الأكثر حجوزات
        )
        .limit(input.limit)
        .offset(offset);

      // الحصول على العدد الكلي
      const countResult = await db
        .select({ count: sql<number>`count(*)` })
        .from(facilities)
        .where(and(...conditions));

      const total = countResult[0]?.count || 0;

      return {
        items: stores,
        total,
        page: input.page,
        limit: input.limit,
        totalPages: Math.ceil(total / input.limit),
      };
    }),

  /**
   * جلب قائمة المدن المتاحة
   */
  getCities: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });

    const cities = await db
      .selectDistinct({ city: facilities.city })
      .from(facilities)
      .where(
        and(
          eq(facilities.marketplaceEnabled, true),
          isNotNull(facilities.city)
        )
      )
      .orderBy(facilities.city);

    return cities.map(c => c.city).filter(Boolean);
  }),

  /**
   * جلب قائمة التصنيفات المتاحة
   */
  getCategories: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });

    const cats = await db
      .select({
        id: categories.id,
        name: categories.name,
        nameEn: categories.nameEn,
      })
      .from(categories)
      .orderBy(categories.name);

    return cats;
  }),
});
