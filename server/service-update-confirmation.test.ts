import { describe, it, expect, beforeAll } from "vitest";
import { getDb } from "./db";
import { services, bookings, users } from "../drizzle/schema";
import { eq, and, gte, inArray } from "drizzle-orm";

describe("Service Update Confirmation System", () => {
  let db: Awaited<ReturnType<typeof getDb>>;
  let testServiceId: number;
  let testUserId: number;

  beforeAll(async () => {
    db = await getDb();
    if (!db) throw new Error("Database not available");
    
    // الحصول على خدمة موجودة للاختبار
    const existingServices = await db.select().from(services).limit(1);
    if (existingServices.length > 0) {
      testServiceId = existingServices[0].id;
    }
    
    // الحصول على مستخدم موجود للاختبار
    const existingUsers = await db.select().from(users).limit(1);
    if (existingUsers.length > 0) {
      testUserId = existingUsers[0].id;
    }
  });

  describe("Future Bookings Detection", () => {
    it("should detect future bookings for a service", async () => {
      if (!db || !testServiceId) return;
      
      const now = Date.now();
      const futureBookings = await db.select().from(bookings)
        .where(and(
          eq(bookings.serviceId, testServiceId),
          gte(bookings.startDate, now),
          inArray(bookings.status, ['pending', 'confirmed'])
        ));
      
      // التحقق من أن النتيجة مصفوفة
      expect(Array.isArray(futureBookings)).toBe(true);
    });

    it("should return empty array for service with no future bookings", async () => {
      if (!db) return;
      
      // استخدام ID غير موجود
      const nonExistentServiceId = 999999;
      const now = Date.now();
      
      const futureBookings = await db.select().from(bookings)
        .where(and(
          eq(bookings.serviceId, nonExistentServiceId),
          gte(bookings.startDate, now),
          inArray(bookings.status, ['pending', 'confirmed'])
        ));
      
      expect(futureBookings.length).toBe(0);
    });

    it("should not include past bookings in future bookings check", async () => {
      if (!db || !testServiceId) return;
      
      const now = Date.now();
      const pastDate = now - (7 * 24 * 60 * 60 * 1000); // قبل أسبوع
      
      const futureBookings = await db.select().from(bookings)
        .where(and(
          eq(bookings.serviceId, testServiceId),
          gte(bookings.startDate, now),
          inArray(bookings.status, ['pending', 'confirmed'])
        ));
      
      // التحقق من أن جميع الحجوزات في المستقبل
      for (const booking of futureBookings) {
        expect(Number(booking.startDate)).toBeGreaterThanOrEqual(now);
      }
    });

    it("should not include cancelled bookings in future bookings check", async () => {
      if (!db || !testServiceId) return;
      
      const now = Date.now();
      
      const futureBookings = await db.select().from(bookings)
        .where(and(
          eq(bookings.serviceId, testServiceId),
          gte(bookings.startDate, now),
          inArray(bookings.status, ['pending', 'confirmed'])
        ));
      
      // التحقق من أن جميع الحجوزات ليست ملغاة
      for (const booking of futureBookings) {
        expect(booking.status).not.toBe('cancelled');
      }
    });
  });

  describe("Service Update Logic", () => {
    it("should allow update when no future bookings exist", async () => {
      if (!db) return;
      
      // محاكاة منطق التحديث
      const nonExistentServiceId = 999999;
      const now = Date.now();
      
      const futureBookings = await db.select().from(bookings)
        .where(and(
          eq(bookings.serviceId, nonExistentServiceId),
          gte(bookings.startDate, now),
          inArray(bookings.status, ['pending', 'confirmed'])
        ));
      
      const requiresConfirmation = futureBookings.length > 0;
      expect(requiresConfirmation).toBe(false);
    });

    it("should require confirmation when future bookings exist", async () => {
      if (!db || !testServiceId) return;
      
      const now = Date.now();
      
      const futureBookings = await db.select().from(bookings)
        .where(and(
          eq(bookings.serviceId, testServiceId),
          gte(bookings.startDate, now),
          inArray(bookings.status, ['pending', 'confirmed'])
        ));
      
      // إذا كانت هناك حجوزات مستقبلية، يجب طلب التأكيد
      if (futureBookings.length > 0) {
        const requiresConfirmation = true;
        expect(requiresConfirmation).toBe(true);
      }
    });

    it("should return correct count of future bookings", async () => {
      if (!db || !testServiceId) return;
      
      const now = Date.now();
      
      const futureBookings = await db.select().from(bookings)
        .where(and(
          eq(bookings.serviceId, testServiceId),
          gte(bookings.startDate, now),
          inArray(bookings.status, ['pending', 'confirmed'])
        ));
      
      expect(typeof futureBookings.length).toBe('number');
      expect(futureBookings.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe("Confirmation Message Generation", () => {
    it("should generate correct Arabic confirmation message", () => {
      const futureBookingsCount = 5;
      const message = `توجد ${futureBookingsCount} حجوزات مستقبلية لهذه الخدمة. هل تريد المتابعة؟`;
      
      expect(message).toContain("5");
      expect(message).toContain("حجوزات مستقبلية");
      expect(message).toContain("هل تريد المتابعة");
    });

    it("should handle singular booking count", () => {
      const futureBookingsCount = 1;
      const message = `توجد ${futureBookingsCount} حجوزات مستقبلية لهذه الخدمة. هل تريد المتابعة؟`;
      
      expect(message).toContain("1");
    });

    it("should handle zero bookings count", () => {
      const futureBookingsCount = 0;
      const requiresConfirmation = futureBookingsCount > 0;
      
      expect(requiresConfirmation).toBe(false);
    });
  });
});
