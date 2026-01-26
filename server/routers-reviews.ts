import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { reviews, reviewImages, services, users, bookings } from "../drizzle/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { storagePut } from "./storage";

export const reviewsRouter = router({
  // Get reviews for a service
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
      serviceId: z.number(),
      bookingId: z.number(), // الآن مطلوب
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
      reviewId: z.number(),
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
      reviewId: z.number(),
      reason: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      // In a real app, you would store this in a reports table
      // For now, we'll just return success
      console.log(`Review ${input.reviewId} reported by user ${ctx.user.id}: ${input.reason}`);
      return { success: true };
    }),
});
