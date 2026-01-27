import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { reviews, reviewImages, services, users, bookings, facilities } from "../drizzle/schema";
import { eq, desc, and, sql, inArray, gte, lte } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { storagePut } from "./storage";

export const reviewsRouter = router({
  // Get reviews for a service (only approved reviews for public)
  getByServiceId: publicProcedure
    .input(z.object({
      serviceId: z.number(),
      sortBy: z.enum(["recent", "highest", "lowest"]).optional().default("recent"),
      limit: z.number().optional().default(10),
      offset: z.number().optional().default(0),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const { serviceId, sortBy, limit, offset } = input;

      let orderBy;
      if (sortBy === "highest") {
        orderBy = desc(reviews.rating);
      } else if (sortBy === "lowest") {
        orderBy = reviews.rating;
      } else {
        orderBy = desc(reviews.createdAt);
      }

      const reviewList = await db
        .select({
          id: reviews.id,
          serviceId: reviews.serviceId,
          userId: reviews.userId,
          bookingId: reviews.bookingId,
          rating: reviews.rating,
          comment: reviews.comment,
          response: reviews.response,
          responseAt: reviews.responseAt,
          isVerifiedPurchase: reviews.isVerifiedPurchase,
          helpfulCount: reviews.helpfulCount,
          createdAt: reviews.createdAt,
          updatedAt: reviews.updatedAt,
          userName: users.name,
          userAvatar: users.avatar,
        })
        .from(reviews)
        .leftJoin(users, eq(reviews.userId, users.id))
        .where(and(
          eq(reviews.serviceId, serviceId),
          eq(reviews.status, "approved") // فقط التقييمات المعتمدة
        ))
        .orderBy(orderBy)
        .limit(limit)
        .offset(offset);

      // Get images for each review
      const reviewsWithImages = await Promise.all(
        reviewList.map(async (review: typeof reviewList[0]) => {
          const images = await db
            .select()
            .from(reviewImages)
            .where(eq(reviewImages.reviewId, review.id))
            .orderBy(reviewImages.displayOrder);

          return {
            ...review,
            images,
          };
        })
      );

      // Get total count (only approved)
      const [{ count }] = await db
        .select({ count: sql<number>`count(*)` })
        .from(reviews)
        .where(and(
          eq(reviews.serviceId, serviceId),
          eq(reviews.status, "approved")
        ));

      return {
        reviews: reviewsWithImages,
        total: count,
        hasMore: offset + limit < count,
      };
    }),

  // Get reviews for a facility (for vendor page)
  getByFacilityId: publicProcedure
    .input(z.object({
      facilityId: z.number(),
      sortBy: z.enum(["recent", "highest", "lowest"]).optional().default("recent"),
      limit: z.number().optional().default(10),
      offset: z.number().optional().default(0),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const { facilityId, sortBy, limit, offset } = input;

      let orderBy;
      if (sortBy === "highest") {
        orderBy = desc(reviews.rating);
      } else if (sortBy === "lowest") {
        orderBy = reviews.rating;
      } else {
        orderBy = desc(reviews.createdAt);
      }

      // Get services for this facility
      const facilityServices = await db
        .select({ id: services.id })
        .from(services)
        .where(eq(services.facilityId, facilityId));

      if (facilityServices.length === 0) {
        return { reviews: [], total: 0, hasMore: false };
      }

      const serviceIds = facilityServices.map(s => s.id);

      const reviewList = await db
        .select({
          id: reviews.id,
          serviceId: reviews.serviceId,
          userId: reviews.userId,
          bookingId: reviews.bookingId,
          rating: reviews.rating,
          comment: reviews.comment,
          response: reviews.response,
          responseAt: reviews.responseAt,
          isVerifiedPurchase: reviews.isVerifiedPurchase,
          helpfulCount: reviews.helpfulCount,
          createdAt: reviews.createdAt,
          updatedAt: reviews.updatedAt,
          userName: users.name,
          userAvatar: users.avatar,
          serviceName: services.title,
        })
        .from(reviews)
        .leftJoin(users, eq(reviews.userId, users.id))
        .leftJoin(services, eq(reviews.serviceId, services.id))
        .where(and(
          inArray(reviews.serviceId, serviceIds),
          eq(reviews.status, "approved")
        ))
        .orderBy(orderBy)
        .limit(limit)
        .offset(offset);

      // Get images for each review
      const reviewsWithImages = await Promise.all(
        reviewList.map(async (review: typeof reviewList[0]) => {
          const images = await db
            .select()
            .from(reviewImages)
            .where(eq(reviewImages.reviewId, review.id))
            .orderBy(reviewImages.displayOrder);

          return {
            ...review,
            images,
          };
        })
      );

      // Get total count
      const [{ count }] = await db
        .select({ count: sql<number>`count(*)` })
        .from(reviews)
        .where(and(
          inArray(reviews.serviceId, serviceIds),
          eq(reviews.status, "approved")
        ));

      return {
        reviews: reviewsWithImages,
        total: count,
        hasMore: offset + limit < count,
      };
    }),

  // Create a new review (requires completed booking)
  create: protectedProcedure
    .input(z.object({
      serviceId: z.number(),
      bookingId: z.number(),
      rating: z.number().min(1).max(5),
      comment: z.string().optional(),
      images: z.array(z.object({
        base64: z.string(),
        mimeType: z.string(),
      })).optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const { serviceId, bookingId, rating, comment, images } = input;

      // التحقق من وجود حجز مكتمل للمستخدم
      const [completedBooking] = await db
        .select()
        .from(bookings)
        .where(
          and(
            eq(bookings.id, bookingId),
            eq(bookings.userId, ctx.user.id),
            eq(bookings.serviceId, serviceId),
            eq(bookings.status, "completed")
          )
        )
        .limit(1);

      if (!completedBooking) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "يمكنك التقييم فقط بعد إتمام الحجز",
        });
      }

      // Check if user already reviewed this booking
      const existingReview = await db
        .select()
        .from(reviews)
        .where(
          and(
            eq(reviews.bookingId, bookingId),
            eq(reviews.userId, ctx.user.id)
          )
        )
        .limit(1);

      if (existingReview.length > 0) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "لقد قمت بتقييم هذا الحجز مسبقاً",
        });
      }

      // Get facility ID from service
      const [service] = await db
        .select({ facilityId: services.facilityId })
        .from(services)
        .where(eq(services.id, serviceId))
        .limit(1);

      // Create review with pending status
      const [review] = await db.insert(reviews).values({
        serviceId,
        facilityId: service?.facilityId || null,
        userId: ctx.user.id,
        bookingId,
        rating,
        comment,
        status: "pending", // يحتاج موافقة الأدمن
        isVerifiedPurchase: true, // تم التحقق من الشراء
      });

      const reviewId = review.insertId;

      // Upload images if provided
      if (images && images.length > 0) {
        for (let i = 0; i < images.length; i++) {
          const img = images[i];
          const buffer = Buffer.from(img.base64, "base64");
          const fileKey = `reviews/${reviewId}/${Date.now()}-${i}.${img.mimeType.split("/")[1]}`;
          
          const { url } = await storagePut(fileKey, buffer, img.mimeType);

          await db.insert(reviewImages).values({
            reviewId,
            imageUrl: url,
            displayOrder: i,
          });
        }
      }

      return { success: true, reviewId, message: "تم إرسال التقييم وسيتم مراجعته قريباً" };
    }),

  // Add response to a review (vendor/admin only)
  addResponse: protectedProcedure
    .input(z.object({
      reviewId: z.number(),
      response: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const { reviewId, response } = input;

      // Get review details
      const [review] = await db
        .select({
          id: reviews.id,
          serviceId: reviews.serviceId,
        })
        .from(reviews)
        .where(eq(reviews.id, reviewId))
        .limit(1);

      if (!review) {
        throw new TRPCError({ code: "NOT_FOUND", message: "التقييم غير موجود" });
      }

      // Check if user is admin or the service owner
      if (ctx.user.role === "admin") {
        // Admin can respond to any review
      } else if (ctx.user.role === "provider") {
        // Check if provider owns this service
        const [service] = await db
          .select({ userId: services.userId })
          .from(services)
          .where(eq(services.id, review.serviceId))
          .limit(1);

        if (!service || service.userId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "ليس لديك صلاحية للرد على هذا التقييم",
          });
        }
      } else {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "ليس لديك صلاحية للرد على التقييمات",
        });
      }

      await db
        .update(reviews)
        .set({ 
          response,
          responseAt: new Date(),
        })
        .where(eq(reviews.id, reviewId));

      return { success: true };
    }),

  // ============ Admin Functions ============

  // Get pending reviews for admin moderation
  getPending: protectedProcedure
    .input(z.object({
      limit: z.number().optional().default(20),
      offset: z.number().optional().default(0),
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "صلاحيات الأدمن مطلوبة" });
      }

      const { limit, offset } = input;

      const pendingReviews = await db
        .select({
          id: reviews.id,
          serviceId: reviews.serviceId,
          userId: reviews.userId,
          rating: reviews.rating,
          comment: reviews.comment,
          status: reviews.status,
          isVerifiedPurchase: reviews.isVerifiedPurchase,
          reportCount: reviews.reportCount,
          createdAt: reviews.createdAt,
          userName: users.name,
          userAvatar: users.avatar,
          serviceName: services.title,
          facilityName: facilities.name,
        })
        .from(reviews)
        .leftJoin(users, eq(reviews.userId, users.id))
        .leftJoin(services, eq(reviews.serviceId, services.id))
        .leftJoin(facilities, eq(services.facilityId, facilities.id))
        .where(eq(reviews.status, "pending"))
        .orderBy(desc(reviews.createdAt))
        .limit(limit)
        .offset(offset);

      const [{ count }] = await db
        .select({ count: sql<number>`count(*)` })
        .from(reviews)
        .where(eq(reviews.status, "pending"));

      return {
        reviews: pendingReviews,
        total: count,
        hasMore: offset + limit < count,
      };
    }),

  // Get all reviews for admin (with filters)
  getAllForAdmin: protectedProcedure
    .input(z.object({
      status: z.enum(["all", "pending", "approved", "rejected"]).optional().default("all"),
      minRating: z.number().optional(),
      maxRating: z.number().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      limit: z.number().optional().default(20),
      offset: z.number().optional().default(0),
    }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "صلاحيات الأدمن مطلوبة" });
      }

      const { status, minRating, maxRating, startDate, endDate, limit, offset } = input;

      const conditions = [];
      if (status !== "all") {
        conditions.push(eq(reviews.status, status));
      }
      if (minRating) {
        conditions.push(gte(reviews.rating, minRating));
      }
      if (maxRating) {
        conditions.push(lte(reviews.rating, maxRating));
      }
      if (startDate) {
        conditions.push(gte(reviews.createdAt, new Date(startDate)));
      }
      if (endDate) {
        conditions.push(lte(reviews.createdAt, new Date(endDate)));
      }

      const allReviews = await db
        .select({
          id: reviews.id,
          serviceId: reviews.serviceId,
          userId: reviews.userId,
          rating: reviews.rating,
          comment: reviews.comment,
          response: reviews.response,
          status: reviews.status,
          isVerifiedPurchase: reviews.isVerifiedPurchase,
          helpfulCount: reviews.helpfulCount,
          reportCount: reviews.reportCount,
          moderatedBy: reviews.moderatedBy,
          moderatedAt: reviews.moderatedAt,
          rejectionReason: reviews.rejectionReason,
          createdAt: reviews.createdAt,
          userName: users.name,
          userAvatar: users.avatar,
          serviceName: services.title,
          facilityName: facilities.name,
        })
        .from(reviews)
        .leftJoin(users, eq(reviews.userId, users.id))
        .leftJoin(services, eq(reviews.serviceId, services.id))
        .leftJoin(facilities, eq(services.facilityId, facilities.id))
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(reviews.createdAt))
        .limit(limit)
        .offset(offset);

      const [{ count }] = await db
        .select({ count: sql<number>`count(*)` })
        .from(reviews)
        .where(conditions.length > 0 ? and(...conditions) : undefined);

      return {
        reviews: allReviews,
        total: count,
        hasMore: offset + limit < count,
      };
    }),

  // Approve a review (admin only)
  approve: protectedProcedure
    .input(z.object({
      reviewId: z.number(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "صلاحيات الأدمن مطلوبة" });
      }

      const { reviewId } = input;

      const [review] = await db
        .select()
        .from(reviews)
        .where(eq(reviews.id, reviewId))
        .limit(1);

      if (!review) {
        throw new TRPCError({ code: "NOT_FOUND", message: "التقييم غير موجود" });
      }

      await db
        .update(reviews)
        .set({
          status: "approved",
          moderatedBy: ctx.user.id,
          moderatedAt: new Date(),
        })
        .where(eq(reviews.id, reviewId));

      // Update service rating (only count approved reviews)
      const [{ avgRating, totalReviews }] = await db
        .select({
          avgRating: sql<number>`AVG(${reviews.rating})`,
          totalReviews: sql<number>`COUNT(*)`,
        })
        .from(reviews)
        .where(and(
          eq(reviews.serviceId, review.serviceId),
          eq(reviews.status, "approved")
        ));

      await db
        .update(services)
        .set({
          rating: avgRating ? Number(avgRating).toFixed(2) : "0.00",
          totalReviews,
        })
        .where(eq(services.id, review.serviceId));

      return { success: true, message: "تم اعتماد التقييم بنجاح" };
    }),

  // Reject a review (admin only)
  reject: protectedProcedure
    .input(z.object({
      reviewId: z.number(),
      reason: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "صلاحيات الأدمن مطلوبة" });
      }

      const { reviewId, reason } = input;

      await db
        .update(reviews)
        .set({
          status: "rejected",
          moderatedBy: ctx.user.id,
          moderatedAt: new Date(),
          rejectionReason: reason,
        })
        .where(eq(reviews.id, reviewId));

      return { success: true, message: "تم رفض التقييم" };
    }),

  // ============ Vendor Functions ============

  // Get reviews for vendor's services
  getForVendor: protectedProcedure
    .input(z.object({
      status: z.enum(["all", "pending", "approved", "rejected"]).optional().default("all"),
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

      // Get vendor's services
      const vendorServices = await db
        .select({ id: services.id })
        .from(services)
        .where(eq(services.userId, ctx.user.id));

      if (vendorServices.length === 0) {
        return { reviews: [], total: 0, hasMore: false, stats: { total: 0, pending: 0, approved: 0, rejected: 0, avgRating: 0 } };
      }

      const serviceIds = vendorServices.map(s => s.id);

      const conditions = [inArray(reviews.serviceId, serviceIds)];
      if (status !== "all") {
        conditions.push(eq(reviews.status, status));
      }

      const vendorReviews = await db
        .select({
          id: reviews.id,
          serviceId: reviews.serviceId,
          userId: reviews.userId,
          rating: reviews.rating,
          comment: reviews.comment,
          response: reviews.response,
          responseAt: reviews.responseAt,
          status: reviews.status,
          isVerifiedPurchase: reviews.isVerifiedPurchase,
          helpfulCount: reviews.helpfulCount,
          createdAt: reviews.createdAt,
          userName: users.name,
          userAvatar: users.avatar,
          serviceName: services.title,
        })
        .from(reviews)
        .leftJoin(users, eq(reviews.userId, users.id))
        .leftJoin(services, eq(reviews.serviceId, services.id))
        .where(and(...conditions))
        .orderBy(desc(reviews.createdAt))
        .limit(limit)
        .offset(offset);

      const [{ count }] = await db
        .select({ count: sql<number>`count(*)` })
        .from(reviews)
        .where(and(...conditions));

      // Get stats
      const stats = await db
        .select({
          total: sql<number>`COUNT(*)`,
          pending: sql<number>`SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END)`,
          approved: sql<number>`SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END)`,
          rejected: sql<number>`SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END)`,
          avgRating: sql<number>`AVG(CASE WHEN status = 'approved' THEN rating ELSE NULL END)`,
        })
        .from(reviews)
        .where(inArray(reviews.serviceId, serviceIds));

      return {
        reviews: vendorReviews,
        total: count,
        hasMore: offset + limit < count,
        stats: {
          total: stats[0]?.total || 0,
          pending: stats[0]?.pending || 0,
          approved: stats[0]?.approved || 0,
          rejected: stats[0]?.rejected || 0,
          avgRating: stats[0]?.avgRating ? Number(stats[0].avgRating).toFixed(1) : "0.0",
        },
      };
    }),

  // Delete a review (user can delete their own, admin can delete any)
  delete: protectedProcedure
    .input(z.object({
      reviewId: z.number(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const { reviewId } = input;

      const [review] = await db
        .select()
        .from(reviews)
        .where(eq(reviews.id, reviewId))
        .limit(1);

      if (!review) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "التقييم غير موجود",
        });
      }

      // Check permissions
      if (review.userId !== ctx.user.id && ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "ليس لديك صلاحية لحذف هذا التقييم",
        });
      }

      // Delete review images
      await db.delete(reviewImages).where(eq(reviewImages.reviewId, reviewId));

      // Delete review
      await db.delete(reviews).where(eq(reviews.id, reviewId));

      // Update service rating (only count approved reviews)
      const [{ avgRating, totalReviews }] = await db
        .select({
          avgRating: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`,
          totalReviews: sql<number>`COUNT(*)`,
        })
        .from(reviews)
        .where(and(
          eq(reviews.serviceId, review.serviceId),
          eq(reviews.status, "approved")
        ));

      await db
        .update(services)
        .set({
          rating: avgRating ? Number(avgRating).toFixed(2) : "0.00",
          totalReviews,
        })
        .where(eq(services.id, review.serviceId));

      return { success: true };
    }),

  // Report a review
  report: protectedProcedure
    .input(z.object({
      reviewId: z.number(),
      reason: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const { reviewId } = input;

      // Increment report count
      await db
        .update(reviews)
        .set({
          reportCount: sql`${reviews.reportCount} + 1`,
        })
        .where(eq(reviews.id, reviewId));

      console.log(`Review ${reviewId} reported by user ${ctx.user.id}: ${input.reason}`);
      return { success: true, message: "تم الإبلاغ عن التقييم وسيتم مراجعته" };
    }),

  // Mark review as helpful
  markHelpful: protectedProcedure
    .input(z.object({
      reviewId: z.number(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const { reviewId } = input;

      await db
        .update(reviews)
        .set({
          helpfulCount: sql`${reviews.helpfulCount} + 1`,
        })
        .where(eq(reviews.id, reviewId));

      return { success: true };
    }),
});
