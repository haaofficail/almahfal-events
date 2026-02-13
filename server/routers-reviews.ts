import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb, isMemoryDb } from "./db";
import { reviews, reviewImages, services, users, bookings } from "../drizzle/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { storagePut } from "./storage";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";

export const reviewsRouter = router({
  // Get reviews for a service
  getByServiceId: publicProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      sortBy: z.enum(["recent", "highest", "lowest"]).optional().default("recent"),
      limit: zLocalizedNumber().optional().default(10),
      offset: zLocalizedNumber().optional().default(0),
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
          createdAt: reviews.createdAt,
          updatedAt: reviews.updatedAt,
          userName: users.name,
          userAvatar: users.avatar,
        })
        .from(reviews)
        .leftJoin(users, eq(reviews.userId, users.id))
        .where(eq(reviews.serviceId, serviceId))
        .orderBy(orderBy)
        .limit(limit)
        .offset(offset);
      if (isMemoryDb(db) && reviewList.length === 0) {
        return {
          reviews: [{
            id: 1,
            serviceId,
            userId: 1,
            bookingId: 1,
            rating: 5,
            comment: "مراجعة تجريبية",
            response: null,
            createdAt: new Date(),
            updatedAt: new Date(),
            userName: "مستخدم تجريبي",
            userAvatar: null,
            images: [],
          }],
          total: 1,
          hasMore: false,
        };
      }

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
        .where(eq(reviews.serviceId, serviceId));

      return {
        reviews: reviewsWithImages,
        total: count,
        hasMore: offset + limit < count,
      };
    }),

  // Create a new review (requires completed booking)
  create: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      bookingId: zLocalizedNumber(), // الآن مطلوب
      rating: zLocalizedNumber().min(1).max(5),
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

      // Create review
      const [review] = await db.insert(reviews).values({
        serviceId,
        userId: ctx.user.id,
        bookingId,
        rating,
        comment,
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

      // Update service rating
      const [{ avgRating, totalReviews }] = await db
        .select({
          avgRating: sql<number>`AVG(${reviews.rating})`,
          totalReviews: sql<number>`COUNT(*)`,
        })
        .from(reviews)
        .where(eq(reviews.serviceId, serviceId));

      await db
        .update(services)
        .set({
          rating: avgRating ? Number(avgRating).toFixed(2) : "0.00",
          totalReviews,
        })
        .where(eq(services.id, serviceId));

      return { success: true, reviewId };
    }),

  // Add response to a review (admin/supplier only)
  addResponse: protectedProcedure
    .input(z.object({
      reviewId: zLocalizedNumber(),
      response: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const { reviewId, response } = input;

      // Check if user is admin
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "ليس لديك صلاحية للرد على التقييمات",
        });
      }

      await db
        .update(reviews)
        .set({ response })
        .where(eq(reviews.id, reviewId));

      return { success: true };
    }),

  // Delete a review (user can delete their own, admin can delete any)
  delete: protectedProcedure
    .input(z.object({
      reviewId: zLocalizedNumber(),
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

      // Update service rating
      const [{ avgRating, totalReviews }] = await db
        .select({
          avgRating: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`,
          totalReviews: sql<number>`COUNT(*)`,
        })
        .from(reviews)
        .where(eq(reviews.serviceId, review.serviceId));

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
      reviewId: zLocalizedNumber(),
      reason: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      // In a real app, you would store this in a reports table
      // For now, we'll just return success
      console.log(`Review ${input.reviewId} reported by user ${ctx.user.id}: ${input.reason}`);
      return { success: true };
    }),

  // جلب تقييمات المورد
  getMyReviews: protectedProcedure
    .input(z.object({
      status: z.enum(["all", "pending", "approved", "rejected"]).optional(),
      limit: zLocalizedNumber().min(1).max(50).default(20),
      offset: zLocalizedNumber().min(0).default(0),
    }).optional())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      if (ctx.user.role !== "provider" && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "صلاحيات المورد مطلوبة" });
      }

      const limit = input?.limit || 20;
      const offset = input?.offset || 0;

      // الحصول على خدمات المورد
      const vendorServices = await db
        .select({ id: services.id })
        .from(services)
        .where(eq(services.userId, ctx.user.id));

      const serviceIds = vendorServices.map(s => s.id);
      if (serviceIds.length === 0) {
        return {
          reviews: [],
          stats: { total: 0, pending: 0, approved: 0, rejected: 0, averageRating: 0 },
          hasMore: false,
        };
      }

      // جلب التقييمات
      const conditions: any[] = [sql`${reviews.serviceId} IN (${sql.join(serviceIds, sql`, `)})`];
      if (input?.status && input.status !== "all") {
        conditions.push(eq(reviews.status, input.status));
      }

      const reviewList = await db
        .select({
          id: reviews.id,
          rating: reviews.rating,
          comment: reviews.comment,
          response: reviews.response,
          responseAt: reviews.responseAt,
          status: reviews.status,
          rejectionReason: reviews.rejectionReason,
          isVerifiedPurchase: reviews.isVerifiedPurchase,
          createdAt: reviews.createdAt,
          customerName: users.name,
          serviceName: services.title,
        })
        .from(reviews)
        .leftJoin(users, eq(reviews.userId, users.id))
        .leftJoin(services, eq(reviews.serviceId, services.id))
        .where(and(...conditions))
        .orderBy(desc(reviews.createdAt))
        .limit(limit)
        .offset(offset);

      // إحصائيات
      const [stats] = await db
        .select({
          total: sql<number>`COUNT(*)`,
          pending: sql<number>`SUM(CASE WHEN ${reviews.status} = 'pending' THEN 1 ELSE 0 END)`,
          approved: sql<number>`SUM(CASE WHEN ${reviews.status} = 'approved' THEN 1 ELSE 0 END)`,
          rejected: sql<number>`SUM(CASE WHEN ${reviews.status} = 'rejected' THEN 1 ELSE 0 END)`,
          averageRating: sql<number>`AVG(${reviews.rating})`,
        })
        .from(reviews)
        .where(sql`${reviews.serviceId} IN (${sql.join(serviceIds, sql`, `)})`);

      return {
        reviews: reviewList,
        stats: {
          total: Number(stats?.total || 0),
          pending: Number(stats?.pending || 0),
          approved: Number(stats?.approved || 0),
          rejected: Number(stats?.rejected || 0),
          averageRating: Number(stats?.averageRating || 0),
        },
        hasMore: reviewList.length === limit,
      };
    }),

  // رد المورد على تقييم
  respond: protectedProcedure
    .input(z.object({
      reviewId: zLocalizedNumber(),
      response: z.string().min(3),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      if (ctx.user.role !== "provider" && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "صلاحيات المورد مطلوبة" });
      }

      // التحقق من أن التقييم يخص خدمة المورد
      const [review] = await db
        .select({
          id: reviews.id,
          serviceId: reviews.serviceId,
        })
        .from(reviews)
        .where(eq(reviews.id, input.reviewId))
        .limit(1);

      if (!review) {
        throw new TRPCError({ code: "NOT_FOUND", message: "التقييم غير موجود" });
      }

      // التحقق من ملكية الخدمة
      const [service] = await db
        .select({ userId: services.userId })
        .from(services)
        .where(eq(services.id, review.serviceId))
        .limit(1);

      if (!service || (service.userId !== ctx.user.id && ctx.user.role !== "admin")) {
        throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك الرد على هذا التقييم" });
      }

      await db
        .update(reviews)
        .set({
          response: input.response,
          responseAt: new Date(),
        })
        .where(eq(reviews.id, input.reviewId));

      return { success: true, message: "تم إرسال الرد بنجاح" };
    }),
});
