import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { marketplaceOffers, facilities, services, users } from "../drizzle/schema";
import { eq, desc, and, sql, gte, lte, or } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const offersRouter = router({
  // ============ Public Functions ============

  // Get all active offers (for marketplace)
  getActive: publicProcedure
    .input(z.object({
      limit: z.number().optional().default(20),
      offset: z.number().optional().default(0),
      category: z.string().optional(),
      city: z.string().optional(),
      minDiscount: z.number().optional(),
      sortBy: z.enum(["recent", "discount", "popular"]).optional().default("recent"),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const { limit, offset, minDiscount, sortBy } = input;
      const now = new Date();

      const conditions = [
        eq(marketplaceOffers.isActive, true),
        lte(marketplaceOffers.validFrom, now),
        gte(marketplaceOffers.validUntil, now),
      ];

      if (minDiscount) {
        conditions.push(gte(marketplaceOffers.discountPercent, minDiscount));
      }

      let orderBy;
      if (sortBy === "discount") {
        orderBy = desc(marketplaceOffers.discountPercent);
      } else if (sortBy === "popular") {
        orderBy = desc(marketplaceOffers.viewCount);
      } else {
        orderBy = desc(marketplaceOffers.createdAt);
      }

      const offers = await db
        .select({
          id: marketplaceOffers.id,
          userId: marketplaceOffers.userId,
          facilityId: marketplaceOffers.facilityId,
          serviceId: marketplaceOffers.serviceId,
          title: marketplaceOffers.title,
          description: marketplaceOffers.description,
          originalPrice: marketplaceOffers.originalPrice,
          discountedPrice: marketplaceOffers.discountedPrice,
          discountPercent: marketplaceOffers.discountPercent,
          validFrom: marketplaceOffers.validFrom,
          validUntil: marketplaceOffers.validUntil,
          maxRedemptions: marketplaceOffers.maxRedemptions,
          currentRedemptions: marketplaceOffers.currentRedemptions,
          terms: marketplaceOffers.terms,
          images: marketplaceOffers.images,
          isFeatured: marketplaceOffers.isFeatured,
          viewCount: marketplaceOffers.viewCount,
          createdAt: marketplaceOffers.createdAt,
          facilityName: facilities.name,
          facilityLogo: facilities.logo,
          facilityCity: facilities.city,
        })
        .from(marketplaceOffers)
        .leftJoin(facilities, eq(marketplaceOffers.facilityId, facilities.id))
        .where(and(...conditions))
        .orderBy(orderBy)
        .limit(limit)
        .offset(offset);

      const [{ count }] = await db
        .select({ count: sql<number>`count(*)` })
        .from(marketplaceOffers)
        .where(and(...conditions));

      return {
        offers,
        total: count,
        hasMore: offset + limit < count,
      };
    }),

  // Get featured offers (for homepage)
  getFeatured: publicProcedure
    .input(z.object({
      limit: z.number().optional().default(6),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const { limit } = input;
      const now = new Date();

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
          facilityName: facilities.name,
          facilityLogo: facilities.logo,
        })
        .from(marketplaceOffers)
        .leftJoin(facilities, eq(marketplaceOffers.facilityId, facilities.id))
        .where(and(
          eq(marketplaceOffers.isActive, true),
          eq(marketplaceOffers.isFeatured, true),
          lte(marketplaceOffers.validFrom, now),
          gte(marketplaceOffers.validUntil, now),
        ))
        .orderBy(desc(marketplaceOffers.createdAt))
        .limit(limit);

      return offers;
    }),

  // Get offer by ID
  getById: publicProcedure
    .input(z.object({
      offerId: z.number(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const { offerId } = input;

      // Increment view count
      await db
        .update(marketplaceOffers)
        .set({ viewCount: sql`${marketplaceOffers.viewCount} + 1` })
        .where(eq(marketplaceOffers.id, offerId));

      const [offer] = await db
        .select({
          id: marketplaceOffers.id,
          userId: marketplaceOffers.userId,
          facilityId: marketplaceOffers.facilityId,
          serviceId: marketplaceOffers.serviceId,
          title: marketplaceOffers.title,
          description: marketplaceOffers.description,
          originalPrice: marketplaceOffers.originalPrice,
          discountedPrice: marketplaceOffers.discountedPrice,
          discountPercent: marketplaceOffers.discountPercent,
          validFrom: marketplaceOffers.validFrom,
          validUntil: marketplaceOffers.validUntil,
          maxRedemptions: marketplaceOffers.maxRedemptions,
          currentRedemptions: marketplaceOffers.currentRedemptions,
          terms: marketplaceOffers.terms,
          images: marketplaceOffers.images,
          isActive: marketplaceOffers.isActive,
          isFeatured: marketplaceOffers.isFeatured,
          viewCount: marketplaceOffers.viewCount,
          createdAt: marketplaceOffers.createdAt,
          facilityName: facilities.name,
          facilityLogo: facilities.logo,
          facilityCity: facilities.city,
          facilityPhone: facilities.phone,
          facilitySlug: facilities.slug,
          serviceName: services.title,
          servicePrice: services.pricePerDay,
        })
        .from(marketplaceOffers)
        .leftJoin(facilities, eq(marketplaceOffers.facilityId, facilities.id))
        .leftJoin(services, eq(marketplaceOffers.serviceId, services.id))
        .where(eq(marketplaceOffers.id, offerId))
        .limit(1);

      if (!offer) {
        throw new TRPCError({ code: "NOT_FOUND", message: "العرض غير موجود" });
      }

      return offer;
    }),

  // Get offers by facility (for vendor public page)
  getByFacilityId: publicProcedure
    .input(z.object({
      facilityId: z.number(),
      limit: z.number().optional().default(10),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const { facilityId, limit } = input;
      const now = new Date();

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
          images: marketplaceOffers.images,
          terms: marketplaceOffers.terms,
          serviceName: services.title,
        })
        .from(marketplaceOffers)
        .leftJoin(services, eq(marketplaceOffers.serviceId, services.id))
        .where(and(
          eq(marketplaceOffers.facilityId, facilityId),
          eq(marketplaceOffers.isActive, true),
          lte(marketplaceOffers.validFrom, now),
          gte(marketplaceOffers.validUntil, now),
        ))
        .orderBy(desc(marketplaceOffers.discountPercent))
        .limit(limit);

      return offers;
    }),

  // ============ Vendor Functions ============

  // Get vendor's offers
  getForVendor: protectedProcedure
    .input(z.object({
      status: z.enum(["all", "active", "expired", "upcoming"]).optional().default("all"),
      limit: z.number().optional().default(20),
      offset: z.number().optional().default(0),
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      if (ctx.user.role !== "provider" && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "صلاحيات المورد مطلوبة" });
      }

      const { status, limit, offset } = input;
      const now = new Date();

      const conditions = [eq(marketplaceOffers.userId, ctx.user.id)];

      if (status === "active") {
        conditions.push(
          eq(marketplaceOffers.isActive, true),
          lte(marketplaceOffers.validFrom, now),
          gte(marketplaceOffers.validUntil, now)
        );
      } else if (status === "expired") {
        conditions.push(lte(marketplaceOffers.validUntil, now));
      } else if (status === "upcoming") {
        conditions.push(gte(marketplaceOffers.validFrom, now));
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
          isFeatured: marketplaceOffers.isFeatured,
          viewCount: marketplaceOffers.viewCount,
          createdAt: marketplaceOffers.createdAt,
          serviceName: services.title,
        })
        .from(marketplaceOffers)
        .leftJoin(services, eq(marketplaceOffers.serviceId, services.id))
        .where(and(...conditions))
        .orderBy(desc(marketplaceOffers.createdAt))
        .limit(limit)
        .offset(offset);

      const [{ count }] = await db
        .select({ count: sql<number>`count(*)` })
        .from(marketplaceOffers)
        .where(and(...conditions));

      // Get stats
      const allVendorOffers = await db
        .select({
          id: marketplaceOffers.id,
          isActive: marketplaceOffers.isActive,
          validFrom: marketplaceOffers.validFrom,
          validUntil: marketplaceOffers.validUntil,
          viewCount: marketplaceOffers.viewCount,
          currentRedemptions: marketplaceOffers.currentRedemptions,
        })
        .from(marketplaceOffers)
        .where(eq(marketplaceOffers.userId, ctx.user.id));

      const stats = {
        total: allVendorOffers.length,
        active: allVendorOffers.filter(o => o.isActive && o.validFrom <= now && o.validUntil >= now).length,
        expired: allVendorOffers.filter(o => o.validUntil < now).length,
        upcoming: allVendorOffers.filter(o => o.validFrom > now).length,
        totalViews: allVendorOffers.reduce((sum, o) => sum + (o.viewCount || 0), 0),
        totalRedemptions: allVendorOffers.reduce((sum, o) => sum + (o.currentRedemptions || 0), 0),
      };

      return {
        offers,
        total: count,
        hasMore: offset + limit < count,
        stats,
      };
    }),

  // Create a new offer
  create: protectedProcedure
    .input(z.object({
      serviceId: z.number().optional(),
      title: z.string().min(5),
      description: z.string().optional(),
      originalPrice: z.number().optional(),
      discountedPrice: z.number(),
      discountPercent: z.number().min(1).max(100).optional(),
      validFrom: z.string(),
      validUntil: z.string(),
      maxRedemptions: z.number().optional(),
      terms: z.string().optional(),
      images: z.array(z.string()).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      if (ctx.user.role !== "provider" && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "صلاحيات المورد مطلوبة" });
      }

      // Get vendor's facility
      const [facility] = await db
        .select({ id: facilities.id })
        .from(facilities)
        .where(eq(facilities.ownerId, ctx.user.id))
        .limit(1);

      if (!facility) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "يجب إنشاء منشأة أولاً" });
      }

      // Calculate discount percent if not provided
      let discountPercent = input.discountPercent;
      if (!discountPercent && input.originalPrice) {
        discountPercent = Math.round(((input.originalPrice - input.discountedPrice) / input.originalPrice) * 100);
      }

      const [offer] = await db.insert(marketplaceOffers).values({
        userId: ctx.user.id,
        facilityId: facility.id,
        serviceId: input.serviceId || null,
        title: input.title,
        description: input.description || null,
        originalPrice: input.originalPrice?.toString() || null,
        discountedPrice: input.discountedPrice.toString(),
        discountPercent: discountPercent || null,
        validFrom: new Date(input.validFrom),
        validUntil: new Date(input.validUntil),
        maxRedemptions: input.maxRedemptions || null,
        terms: input.terms || null,
        images: input.images ? JSON.stringify(input.images) : null,
        isActive: true,
      });

      return { success: true, offerId: offer.insertId, message: "تم إنشاء العرض بنجاح" };
    }),

  // Update an offer
  update: protectedProcedure
    .input(z.object({
      offerId: z.number(),
      title: z.string().min(5).optional(),
      description: z.string().optional(),
      originalPrice: z.number().optional(),
      discountedPrice: z.number().optional(),
      discountPercent: z.number().min(1).max(100).optional(),
      validFrom: z.string().optional(),
      validUntil: z.string().optional(),
      maxRedemptions: z.number().optional(),
      terms: z.string().optional(),
      images: z.array(z.string()).optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const { offerId, ...updateData } = input;

      // Check ownership
      const [offer] = await db
        .select({ userId: marketplaceOffers.userId })
        .from(marketplaceOffers)
        .where(eq(marketplaceOffers.id, offerId))
        .limit(1);

      if (!offer) {
        throw new TRPCError({ code: "NOT_FOUND", message: "العرض غير موجود" });
      }

      if (offer.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "ليس لديك صلاحية لتعديل هذا العرض" });
      }

      const updates: Record<string, unknown> = {};
      if (updateData.title) updates.title = updateData.title;
      if (updateData.description !== undefined) updates.description = updateData.description;
      if (updateData.originalPrice !== undefined) updates.originalPrice = updateData.originalPrice.toString();
      if (updateData.discountedPrice !== undefined) updates.discountedPrice = updateData.discountedPrice.toString();
      if (updateData.discountPercent !== undefined) updates.discountPercent = updateData.discountPercent;
      if (updateData.validFrom) updates.validFrom = new Date(updateData.validFrom);
      if (updateData.validUntil) updates.validUntil = new Date(updateData.validUntil);
      if (updateData.maxRedemptions !== undefined) updates.maxRedemptions = updateData.maxRedemptions;
      if (updateData.terms !== undefined) updates.terms = updateData.terms;
      if (updateData.images) updates.images = JSON.stringify(updateData.images);
      if (updateData.isActive !== undefined) updates.isActive = updateData.isActive;

      await db
        .update(marketplaceOffers)
        .set(updates)
        .where(eq(marketplaceOffers.id, offerId));

      return { success: true, message: "تم تحديث العرض بنجاح" };
    }),

  // Delete an offer
  delete: protectedProcedure
    .input(z.object({
      offerId: z.number(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const { offerId } = input;

      // Check ownership
      const [offer] = await db
        .select({ userId: marketplaceOffers.userId })
        .from(marketplaceOffers)
        .where(eq(marketplaceOffers.id, offerId))
        .limit(1);

      if (!offer) {
        throw new TRPCError({ code: "NOT_FOUND", message: "العرض غير موجود" });
      }

      if (offer.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "ليس لديك صلاحية لحذف هذا العرض" });
      }

      await db.delete(marketplaceOffers).where(eq(marketplaceOffers.id, offerId));

      return { success: true, message: "تم حذف العرض بنجاح" };
    }),

  // Toggle offer status
  toggleStatus: protectedProcedure
    .input(z.object({
      offerId: z.number(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const { offerId } = input;

      // Check ownership
      const [offer] = await db
        .select({ userId: marketplaceOffers.userId, isActive: marketplaceOffers.isActive })
        .from(marketplaceOffers)
        .where(eq(marketplaceOffers.id, offerId))
        .limit(1);

      if (!offer) {
        throw new TRPCError({ code: "NOT_FOUND", message: "العرض غير موجود" });
      }

      if (offer.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "ليس لديك صلاحية لتعديل هذا العرض" });
      }

      await db
        .update(marketplaceOffers)
        .set({ isActive: !offer.isActive })
        .where(eq(marketplaceOffers.id, offerId));

      return { success: true, isActive: !offer.isActive };
    }),

  // ============ Admin Functions ============

  // Get all offers for admin
  getAllForAdmin: protectedProcedure
    .input(z.object({
      status: z.enum(["all", "active", "inactive", "expired"]).optional().default("all"),
      limit: z.number().optional().default(20),
      offset: z.number().optional().default(0),
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "صلاحيات الأدمن مطلوبة" });
      }

      const { status, limit, offset } = input;
      const now = new Date();

      const conditions = [];
      if (status === "active") {
        conditions.push(
          eq(marketplaceOffers.isActive, true),
          lte(marketplaceOffers.validFrom, now),
          gte(marketplaceOffers.validUntil, now)
        );
      } else if (status === "inactive") {
        conditions.push(eq(marketplaceOffers.isActive, false));
      } else if (status === "expired") {
        conditions.push(lte(marketplaceOffers.validUntil, now));
      }

      const offers = await db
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
          maxRedemptions: marketplaceOffers.maxRedemptions,
          currentRedemptions: marketplaceOffers.currentRedemptions,
          isActive: marketplaceOffers.isActive,
          isFeatured: marketplaceOffers.isFeatured,
          viewCount: marketplaceOffers.viewCount,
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

      const [{ count }] = await db
        .select({ count: sql<number>`count(*)` })
        .from(marketplaceOffers)
        .where(conditions.length > 0 ? and(...conditions) : undefined);

      return {
        offers,
        total: count,
        hasMore: offset + limit < count,
      };
    }),

  // Toggle featured status (admin only)
  toggleFeatured: protectedProcedure
    .input(z.object({
      offerId: z.number(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "صلاحيات الأدمن مطلوبة" });
      }

      const { offerId } = input;

      const [offer] = await db
        .select({ isFeatured: marketplaceOffers.isFeatured })
        .from(marketplaceOffers)
        .where(eq(marketplaceOffers.id, offerId))
        .limit(1);

      if (!offer) {
        throw new TRPCError({ code: "NOT_FOUND", message: "العرض غير موجود" });
      }

      await db
        .update(marketplaceOffers)
        .set({ isFeatured: !offer.isFeatured })
        .where(eq(marketplaceOffers.id, offerId));

      return { success: true, isFeatured: !offer.isFeatured };
    }),
});
