import { describe, it, expect, beforeAll } from "vitest";
import { appRouter } from "./routers";
import { getDb } from "./db";
import { reviews, services, users } from "../drizzle/schema";
import { eq } from "drizzle-orm";

import { bookings } from "../drizzle/schema";

describe("Reviews System", () => {
  let testUserId: number;
  let testServiceId: number;
  let adminUserId: number;
  let createdReviewId: number;
  let testBookingId: number;
  const testTimestamp = Date.now() + Math.random().toString(36).substring(7);

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    
    // Create test user
    const [user] = await db.insert(users).values({
      openId: `test-review-user-${testTimestamp}`,
      name: "Test Review User",
      email: `test-review-${testTimestamp}@example.com`,
      role: "user",
    });
    testUserId = user.insertId;

    // Create admin user
    const [admin] = await db.insert(users).values({
      openId: `test-admin-${testTimestamp}`,
      name: "Test Admin",
      email: `admin-${testTimestamp}@example.com`,
      role: "admin",
    });
    adminUserId = admin.insertId;

    // Create test service
    const [service] = await db.insert(services).values({
      categoryId: 1,
      title: `Test Service for Reviews ${testTimestamp}`,
      description: "Test service description",
      supplierName: "Test Supplier",
      supplierPhone: "0501234567",
      pricePerDay: "500.00",
      location: "Riyadh",
      city: "Riyadh",
      isAvailable: true,
    });
    testServiceId = service.insertId;

    // Create completed booking for review
    const now = Date.now();
    const [booking] = await db.insert(bookings).values({
      userId: testUserId,
      serviceId: testServiceId,
      startDate: now,
      endDate: now + 86400000, // +1 day
      totalPrice: "500.00",
      status: "completed",
    });
    testBookingId = booking.insertId;
  });

  it("should create a review successfully", async () => {
    const caller = appRouter.createCaller({
      user: { id: testUserId, role: "user" },
      req: {} as any,
      res: {} as any,
    });

    const result = await caller.reviews.create({
      serviceId: testServiceId,
      bookingId: testBookingId,
      rating: 5,
      comment: "Excellent service!",
    });

    expect(result.success).toBe(true);
    expect(result.reviewId).toBeDefined();
    createdReviewId = result.reviewId!;
  });

  it("should prevent duplicate reviews from the same user", async () => {
    const caller = appRouter.createCaller({
      user: { id: testUserId, role: "user" },
      req: {} as any,
      res: {} as any,
    });

    await expect(
      caller.reviews.create({
        serviceId: testServiceId,
        bookingId: testBookingId,
        rating: 4,
        comment: "Another review",
      })
    ).rejects.toThrow("لقد قمت بتقييم هذا الحجز مسبقاً");
  });

  it("should get reviews for a service", async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
    });

    const result = await caller.reviews.getByServiceId({
      serviceId: testServiceId,
      sortBy: "recent",
      limit: 10,
      offset: 0,
    });

    expect(result.reviews).toBeDefined();
    expect(result.reviews.length).toBeGreaterThan(0);
    expect(result.total).toBeGreaterThan(0);
  });

  it("should add response to a review (admin only)", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const caller = appRouter.createCaller({
      user: { id: adminUserId, role: "admin" },
      req: {} as any,
      res: {} as any,
    });

    const result = await caller.reviews.addResponse({
      reviewId: createdReviewId,
      response: "Thank you for your feedback!",
    });

    expect(result.success).toBe(true);

    // Verify response was added
    const [updatedReview] = await db
      .select()
      .from(reviews)
      .where(eq(reviews.id, createdReviewId))
      .limit(1);

    expect(updatedReview.response).toBe("Thank you for your feedback!");
  });

  it("should prevent non-admin from adding response", async () => {
    const caller = appRouter.createCaller({
      user: { id: testUserId, role: "user" },
      req: {} as any,
      res: {} as any,
    });

    await expect(
      caller.reviews.addResponse({
        reviewId: createdReviewId,
        response: "Unauthorized response",
      })
    ).rejects.toThrow("ليس لديك صلاحية للرد على التقييمات");
  });

  it("should delete a review", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const caller = appRouter.createCaller({
      user: { id: testUserId, role: "user" },
      req: {} as any,
      res: {} as any,
    });

    const result = await caller.reviews.delete({
      reviewId: createdReviewId,
    });

    expect(result.success).toBe(true);

    // Verify review was deleted
    const deletedReview = await db
      .select()
      .from(reviews)
      .where(eq(reviews.id, createdReviewId))
      .limit(1);

    expect(deletedReview.length).toBe(0);
  });
});
