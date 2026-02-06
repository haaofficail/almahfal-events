import { describe, it, expect, beforeAll } from "vitest";
import { appRouter } from "./routers";
import { getDb } from "./db";
import { users, marketplaceOffers, facilities } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Bookings - createOfferBooking", () => {
  let testUserId: number;
  let testVendorId: number;
  let testOfferId: number;
  let testFacilityId: number;

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // إنشاء مستخدم اختباري (عميل)
    const [customerResult] = await db
      .insert(users)
      .values({
        name: "Test Customer",
        email: `test-customer-${Date.now()}@example.com`,
        role: "user",
      })
      .$returningId();
    testUserId = customerResult.id;

    // إنشاء مستخدم اختباري (مورد)
    const [vendorResult] = await db
      .insert(users)
      .values({
        name: "Test Vendor",
        email: `test-vendor-${Date.now()}@example.com`,
        role: "provider",
      })
      .$returningId();
    testVendorId = vendorResult.id;

    // إنشاء منشأة اختبارية
    const [facilityResult] = await db
      .insert(facilities)
      .values({
        ownerId: testVendorId,
        name: "Test Facility",
        slug: `test-facility-${Date.now()}`,
        city: "Riyadh",
        isActive: true,
      })
      .$returningId();
    testFacilityId = facilityResult.id;

    // إنشاء عرض اختباري
    const [offerResult] = await db
      .insert(marketplaceOffers)
      .values({
        userId: testVendorId,
        facilityId: testFacilityId,
        title: "Test Offer",
        description: "Test offer description",
        originalPrice: 1000,
        discountedPrice: 800,
        discountPercent: 20,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        status: "approved",
        isActive: true,
      })
      .$returningId();
    testOfferId = offerResult.id;
  });

  it("يجب أن ينشئ حجزاً بنجاح", async () => {
    const caller = appRouter.createCaller({
      user: {
        id: testUserId,
        name: "Test Customer",
        email: "test-customer@example.com",
        role: "user",
      },
      req: {} as any,
      res: {} as any,
    });

    const eventDate = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days from now

    const result = await caller.bookings.createOfferBooking({
      offerId: testOfferId,
      vendorId: testVendorId,
      eventDate,
      guestCount: 100,
      duration: 1,
      notes: "Test booking notes",
      totalPrice: 800,
      status: "pending",
    });

    expect(result.success).toBe(true);
    expect(result.bookingId).toBeGreaterThan(0);
  });

  it("يجب أن يفشل إذا كان العرض غير موجود", async () => {
    const caller = appRouter.createCaller({
      user: {
        id: testUserId,
        name: "Test Customer",
        email: "test-customer@example.com",
        role: "user",
      },
      req: {} as any,
      res: {} as any,
    });

    const eventDate = Date.now() + 7 * 24 * 60 * 60 * 1000;

    await expect(
      caller.bookings.createOfferBooking({
        offerId: 999999, // عرض غير موجود
        vendorId: testVendorId,
        eventDate,
        guestCount: 100,
        duration: 1,
        notes: "Test booking notes",
        totalPrice: 800,
        status: "pending",
      })
    ).rejects.toThrow("العرض غير موجود");
  });

  it("يجب أن يفشل إذا لم يكن المستخدم مسجلاً", async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: {} as any,
      res: {} as any,
    });

    const eventDate = Date.now() + 7 * 24 * 60 * 60 * 1000;

    await expect(
      caller.bookings.createOfferBooking({
        offerId: testOfferId,
        vendorId: testVendorId,
        eventDate,
        guestCount: 100,
        duration: 1,
        notes: "Test booking notes",
        totalPrice: 800,
        status: "pending",
      })
    ).rejects.toThrow();
  });
});
