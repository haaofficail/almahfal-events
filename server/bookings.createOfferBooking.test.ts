import { describe, it, expect, beforeAll } from "vitest";
import { appRouter } from "./routers";
import { getDb } from "./db";
import { users, categories, services, marketplaceOffers, facilities } from "../drizzle/schema";

describe("Bookings - createOfferBooking", () => {
  let testUserId: number;
  let testVendorId: number;
  let testOfferId: number;
  let testFacilityId: number;
  let testServiceId: number;
  let testCategoryId: number;

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // 1. تصنيف اختباري
    const [categoryResult] = await db
      .insert(categories)
      .values({
        name: "Test Category",
        nameAr: "تصنيف اختباري",
        slug: `test-cat-${Date.now()}`,
      })
      .$returningId();
    testCategoryId = categoryResult.id;

    // 2. عميل اختباري
    const [customerResult] = await db
      .insert(users)
      .values({
        name: "Test Customer",
        email: `test-customer-${Date.now()}@example.com`,
        role: "user",
      })
      .$returningId();
    testUserId = customerResult.id;

    // 3. مورد اختباري
    const [vendorResult] = await db
      .insert(users)
      .values({
        name: "Test Vendor",
        email: `test-vendor-${Date.now()}@example.com`,
        role: "provider",
      })
      .$returningId();
    testVendorId = vendorResult.id;

    // 4. منشأة اختبارية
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

    // 5. خدمة اختبارية (مطلوبة لـ bookings.serviceId FK constraint)
    const [serviceResult] = await db
      .insert(services)
      .values({
        userId: testVendorId,
        facilityId: testFacilityId,
        categoryId: testCategoryId,
        title: "Test Service for Booking",
        description: "Test service description",
        supplierName: "Test Vendor",
        supplierPhone: "0500000000",
        pricePerDay: "500.00",
        location: "Riyadh",
        city: "Riyadh",
        isAvailable: true,
      })
      .$returningId();
    testServiceId = serviceResult.id;

    // 6. عرض اختباري مرتبط بالخدمة عبر serviceId
    const [offerResult] = await db
      .insert(marketplaceOffers)
      .values({
        userId: testVendorId,
        facilityId: testFacilityId,
        serviceId: testServiceId, // ربط العرض بالخدمة
        title: "Test Offer",
        description: "Test offer description",
        originalPrice: "1000.00",
        discountedPrice: "800.00",
        discountPercent: 20,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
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

    const eventDate = Date.now() + 7 * 24 * 60 * 60 * 1000;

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
        offerId: 999999,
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
