import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { appRouter } from "./routers";
import { getDb } from "./db";
import { bookings, services, categories, users } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Booking Cancel and Modify", () => {
  let testUserId: number;
  let testServiceId: number;
  let testBookingId: number;
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // إنشاء مستخدم تجريبي
    const [user] = await db
      .insert(users)
      .values({
        openId: "test-user-cancel-modify",
        name: "Test User",
        email: "testcancelmodify@example.com",
        role: "user",
      })
      .onDuplicateKeyUpdate({
        set: { name: "Test User" },
      });

    // الحصول على userId الرقمي من المستخدم المنشأ
    const [existingUser] = await db.select().from(users).where(eq(users.openId, "test-user-cancel-modify"));
    testUserId = existingUser?.id || 1;

    // إنشاء فئة تجريبية
    const [category] = await db
      .insert(categories)
      .values({
        name: "Test Category",
        nameAr: "فئة تجريبية",
        slug: "test-category",
        description: "فئة للاختبار",
        icon: "test",
      })
      .onDuplicateKeyUpdate({
        set: { name: "Test Category" },
      });

    // إنشاء خدمة تجريبية
    const [service] = await db.insert(services).values({
      title: "خدمة تجريبية للإلغاء والتعديل",
      description: "خدمة للاختبار",
      categoryId: category.insertId || 1,
      supplierName: "Test Supplier",
      supplierPhone: "0501234567",
      supplierEmail: "supplier@test.com",
      pricePerDay: 1000,
      location: "الرياض",
      city: "الرياض",
      latitude: 24.7136,
      longitude: 46.6753,
      isAvailable: true,
    });

    testServiceId = Number(service.insertId);

    // إنشاء حجز تجريبي
    const startDate = Date.now() + 10 * 24 * 60 * 60 * 1000; // بعد 10 أيام
    const endDate = startDate + 2 * 24 * 60 * 60 * 1000; // يومين

    const [booking] = await db.insert(bookings).values({
      userId: testUserId,
      serviceId: testServiceId,
      startDate,
      endDate,
      totalPrice: 2000,
      status: "confirmed",
      paymentStatus: "paid",
      notes: "حجز تجريبي",
    });

    testBookingId = Number(booking.insertId);

    // إنشاء caller مع سياق المستخدم
    caller = appRouter.createCaller({
      user: { id: testUserId, role: "user" },
      req: {} as any,
      res: {} as any,
    });
  });

  afterAll(async () => {
    const db = await getDb();
    if (!db) return;

    // تنظيف البيانات التجريبية
    await db.delete(bookings).where(eq(bookings.id, testBookingId));
    await db.delete(services).where(eq(services.id, testServiceId));
    await db.delete(users).where(eq(users.openId, "test-user-cancel-modify"));
  });

  it("should cancel a booking successfully", async () => {
    const result = await caller.bookings.cancel({
      id: testBookingId,
      reason: "تغيير في الخطط",
    });

    expect(result.success).toBe(true);
    expect(result.refundPercentage).toBeGreaterThan(0);
    expect(result.refundAmount).toBeGreaterThan(0);

    // التحقق من تحديث الحجز
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const [booking] = await db
      .select()
      .from(bookings)
      .where(eq(bookings.id, testBookingId));

    expect(booking.status).toBe("cancelled");
    expect(booking.cancellationReason).toBe("تغيير في الخطط");
  });

  it("should not cancel an already cancelled booking", async () => {
    await expect(
      caller.bookings.cancel({
        id: testBookingId,
        reason: "محاولة إلغاء مرة أخرى",
      })
    ).rejects.toThrow();
  });

  it("should modify booking dates successfully", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // إنشاء حجز جديد للتعديل
    const startDate = Date.now() + 15 * 24 * 60 * 60 * 1000; // بعد 15 يوم
    const endDate = startDate + 2 * 24 * 60 * 60 * 1000; // يومين

    const [booking] = await db.insert(bookings).values({
      userId: testUserId,
      serviceId: testServiceId,
      startDate,
      endDate,
      totalPrice: 2000,
      status: "confirmed",
      paymentStatus: "paid",
      notes: "حجز للتعديل",
    });

    const bookingId = Number(booking.insertId);

    // تعديل التواريخ
    const newStartDate = Date.now() + 20 * 24 * 60 * 60 * 1000; // بعد 20 يوم
    const newEndDate = newStartDate + 3 * 24 * 60 * 60 * 1000; // 3 أيام

    const result = await caller.bookings.modify({
      id: bookingId,
      startDate: newStartDate,
      endDate: newEndDate,
    });

    expect(result.success).toBe(true);
    expect(result.newTotalPrice).toBeGreaterThan(0);

    // التحقق من تحديث الحجز
    const [updatedBooking] = await db
      .select()
      .from(bookings)
      .where(eq(bookings.id, bookingId));

    expect(updatedBooking.startDate).toBe(newStartDate);
    expect(updatedBooking.endDate).toBe(newEndDate);
    expect(updatedBooking.modificationHistory).toBeTruthy();

    // تنظيف
    await db.delete(bookings).where(eq(bookings.id, bookingId));
  });

  it("should not modify booking with overlapping dates", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // إنشاء حجزين متداخلين
    const startDate1 = Date.now() + 25 * 24 * 60 * 60 * 1000;
    const endDate1 = startDate1 + 2 * 24 * 60 * 60 * 1000;

    const [booking1] = await db.insert(bookings).values({
      userId: testUserId,
      serviceId: testServiceId,
      startDate: startDate1,
      endDate: endDate1,
      totalPrice: 2000,
      status: "confirmed",
      paymentStatus: "paid",
    });

    const startDate2 = Date.now() + 30 * 24 * 60 * 60 * 1000;
    const endDate2 = startDate2 + 2 * 24 * 60 * 60 * 1000;

    const [booking2] = await db.insert(bookings).values({
      userId: testUserId,
      serviceId: testServiceId,
      startDate: startDate2,
      endDate: endDate2,
      totalPrice: 2000,
      status: "confirmed",
      paymentStatus: "paid",
    });

    const bookingId1 = Number(booking1.insertId);
    const bookingId2 = Number(booking2.insertId);

    // محاولة تعديل الحجز الثاني ليتداخل مع الأول
    await expect(
      caller.bookings.modify({
        id: bookingId2,
        startDate: startDate1,
        endDate: endDate1,
      })
    ).rejects.toThrow();

    // تنظيف
    await db.delete(bookings).where(eq(bookings.id, bookingId1));
    await db.delete(bookings).where(eq(bookings.id, bookingId2));
  });
});
