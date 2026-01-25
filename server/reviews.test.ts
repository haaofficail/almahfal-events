import { describe, it, expect, beforeAll } from "vitest";
import { appRouter } from "./routers";
import { getDb } from "./db";
import { reviews, services, users } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Reviews System", () => {
  let testUserId: number;
  let testServiceId: number;
  let adminUserId: number;

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // Create test user
    const [user] = await db.insert(users).values({
      openId: `test-review-user-${Date.now()}`,
      name: "Test Review User",
      email: "test-review@example.com",
      role: "user",
    });
    testUserId = user.insertId;

    // Create admin user
    const [admin] = await db.insert(users).values({
      openId: `test-admin-${Date.now()}`,
      name: "Test Admin",
      email: "admin@example.com",
      role: "admin",
    });
    adminUserId = admin.insertId;

    // Create test service
    const [service] = await db.insert(services).values({
      categoryId: 1,
      title: "Test Service for Reviews",
      description: "Test service description",
      supplierName: "Test Supplier",
      supplierPhone: "0501234567",
      pricePerDay: "500.00",
      location: "Riyadh",
      city: "Riyadh",
      isAvailable: true,
    });
    testServiceId = service.insertId;
  });

  it("should create a review successfully", async () => {
    const caller = appRouter.createCaller({
      user: { id: testUserId, role: "user" },
      req: {} as any,
      res: {} as any,
    });

    const result = await caller.reviews.create({
      serviceId: testServiceId,
      rating: 5,
      comment: "Excellent service!",
    });

    expect(result.success).toBe(true);
    expect(result.reviewId).toBeDefined();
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
        rating: 4,
        comment: "Another review",
      })
    ).rejects.toThrow("لقد قمت بتقييم هذه الخدمة مسبقاً");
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

    // Get the review ID
    const [review] = await db
      .select()
      .from(reviews)
      .where(eq(reviews.serviceId, testServiceId))
      .limit(1);

    const caller = appRouter.createCaller({
      user: { id: adminUserId, role: "admin" },
      req: {} as any,
      res: {} as any,
    });

    const result = await caller.reviews.addResponse({
      reviewId: review.id,
      response: "Thank you for your feedback!",
    });

    expect(result.success).toBe(true);

    // Verify response was added
    const [updatedReview] = await db
      .select()
      .from(reviews)
      .where(eq(reviews.id, review.id))
      .limit(1);

    expect(updatedReview.response).toBe("Thank you for your feedback!");
  });

  it("should prevent non-admin from adding response", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // Get the review ID
    const [review] = await db
      .select()
      .from(reviews)
      .where(eq(reviews.serviceId, testServiceId))
      .limit(1);

    const caller = appRouter.createCaller({
      user: { id: testUserId, role: "user" },
      req: {} as any,
      res: {} as any,
    });

    await expect(
      caller.reviews.addResponse({
        reviewId: review.id,
        response: "Unauthorized response",
      })
    ).rejects.toThrow("ليس لديك صلاحية للرد على التقييمات");
  });

  it("should delete a review", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // Get the review ID
    const [review] = await db
      .select()
      .from(reviews)
      .where(eq(reviews.serviceId, testServiceId))
      .limit(1);

    const caller = appRouter.createCaller({
      user: { id: testUserId, role: "user" },
      req: {} as any,
      res: {} as any,
    });

    const result = await caller.reviews.delete({
      reviewId: review.id,
    });

    expect(result.success).toBe(true);

    // Verify review was deleted
    const deletedReview = await db
      .select()
      .from(reviews)
      .where(eq(reviews.id, review.id))
      .limit(1);

    expect(deletedReview.length).toBe(0);
  });
});
