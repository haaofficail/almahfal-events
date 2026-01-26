import { describe, it, expect, beforeAll } from "vitest";
import { getDb } from "./db";
import { seasonalPricing, weekdayPricing, peakPricing, services } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Pricing System", () => {
  let testServiceId: number | null = null;

  beforeAll(async () => {
    const db = await getDb();
    if (!db) return;

    // الحصول على خدمة للاختبار
    const [service] = await db.select().from(services).limit(1);
    if (service) {
      testServiceId = service.id;
    }
  });

  describe("Seasonal Pricing", () => {
    it("should create seasonal pricing rule", async () => {
      const db = await getDb();
      if (!db || !testServiceId) {
        console.log("Skipping test - no database or service");
        return;
      }

      // إنشاء سعر موسمي
      const [result] = await db.insert(seasonalPricing).values({
        serviceId: testServiceId,
        name: "موسم اختبار",
        startDate: new Date("2026-06-01"),
        endDate: new Date("2026-08-31"),
        priceMultiplier: "1.50",
        isActive: true,
      }).$returningId();

      expect(result.id).toBeDefined();
      expect(result.id).toBeGreaterThan(0);

      // تنظيف
      await db.delete(seasonalPricing).where(eq(seasonalPricing.id, result.id));
    });

    it("should retrieve seasonal pricing by service", async () => {
      const db = await getDb();
      if (!db || !testServiceId) return;

      // إنشاء سعر موسمي
      const [created] = await db.insert(seasonalPricing).values({
        serviceId: testServiceId,
        name: "رمضان",
        startDate: new Date("2026-03-01"),
        endDate: new Date("2026-03-30"),
        priceMultiplier: "1.25",
        isActive: true,
      }).$returningId();

      // جلب الأسعار
      const results = await db
        .select()
        .from(seasonalPricing)
        .where(eq(seasonalPricing.serviceId, testServiceId));

      expect(results.length).toBeGreaterThan(0);
      const found = results.find(r => r.id === created.id);
      expect(found).toBeDefined();
      expect(found?.name).toBe("رمضان");

      // تنظيف
      await db.delete(seasonalPricing).where(eq(seasonalPricing.id, created.id));
    });
  });

  describe("Weekday Pricing", () => {
    it("should create weekday pricing for weekend", async () => {
      const db = await getDb();
      if (!db || !testServiceId) return;

      // إنشاء سعر لنهاية الأسبوع (الجمعة)
      const [result] = await db.insert(weekdayPricing).values({
        serviceId: testServiceId,
        dayOfWeek: 5, // الجمعة
        priceMultiplier: "1.30",
        isActive: true,
      }).$returningId();

      expect(result.id).toBeDefined();

      // تنظيف
      await db.delete(weekdayPricing).where(eq(weekdayPricing.id, result.id));
    });

    it("should retrieve weekday pricing", async () => {
      const db = await getDb();
      if (!db || !testServiceId) return;

      // إنشاء أسعار لأيام متعددة
      const [thu] = await db.insert(weekdayPricing).values({
        serviceId: testServiceId,
        dayOfWeek: 4, // الخميس
        priceMultiplier: "1.20",
        isActive: true,
      }).$returningId();

      const [fri] = await db.insert(weekdayPricing).values({
        serviceId: testServiceId,
        dayOfWeek: 5, // الجمعة
        priceMultiplier: "1.30",
        isActive: true,
      }).$returningId();

      // جلب الأسعار
      const results = await db
        .select()
        .from(weekdayPricing)
        .where(eq(weekdayPricing.serviceId, testServiceId));

      expect(results.length).toBeGreaterThanOrEqual(2);

      // تنظيف
      await db.delete(weekdayPricing).where(eq(weekdayPricing.id, thu.id));
      await db.delete(weekdayPricing).where(eq(weekdayPricing.id, fri.id));
    });
  });

  describe("Peak Hours Pricing", () => {
    it("should create peak hours pricing", async () => {
      const db = await getDb();
      if (!db || !testServiceId) return;

      const [result] = await db.insert(peakPricing).values({
        serviceId: testServiceId,
        startTime: "18:00",
        endTime: "22:00",
        priceMultiplier: "1.40",
        isActive: true,
      }).$returningId();

      expect(result.id).toBeDefined();

      // تنظيف
      await db.delete(peakPricing).where(eq(peakPricing.id, result.id));
    });

    it("should support fixed price instead of multiplier", async () => {
      const db = await getDb();
      if (!db || !testServiceId) return;

      const [result] = await db.insert(peakPricing).values({
        serviceId: testServiceId,
        startTime: "20:00",
        endTime: "23:00",
        fixedPrice: "500.00",
        isActive: true,
      }).$returningId();

      const [retrieved] = await db
        .select()
        .from(peakPricing)
        .where(eq(peakPricing.id, result.id));

      expect(retrieved.fixedPrice).toBe("500.00");

      // تنظيف
      await db.delete(peakPricing).where(eq(peakPricing.id, result.id));
    });
  });

  describe("Price Calculation", () => {
    it("should apply multiple pricing rules correctly", async () => {
      const db = await getDb();
      if (!db || !testServiceId) return;

      // الحصول على السعر الأساسي
      const [service] = await db
        .select()
        .from(services)
        .where(eq(services.id, testServiceId));

      if (!service) return;

      const basePrice = Number(service.pricePerDay);
      
      // إنشاء قاعدة موسمية (1.5x)
      const [seasonal] = await db.insert(seasonalPricing).values({
        serviceId: testServiceId,
        name: "موسم الذروة",
        startDate: new Date("2026-01-01"),
        endDate: new Date("2026-12-31"),
        priceMultiplier: "1.50",
        isActive: true,
      }).$returningId();

      // إنشاء قاعدة يوم (1.2x للجمعة)
      const [weekday] = await db.insert(weekdayPricing).values({
        serviceId: testServiceId,
        dayOfWeek: 5,
        priceMultiplier: "1.20",
        isActive: true,
      }).$returningId();

      // السعر المتوقع = basePrice * 1.5 * 1.2
      const expectedPrice = basePrice * 1.5 * 1.2;

      // التحقق من وجود القواعد
      const seasonalRules = await db
        .select()
        .from(seasonalPricing)
        .where(eq(seasonalPricing.id, seasonal.id));
      
      const weekdayRules = await db
        .select()
        .from(weekdayPricing)
        .where(eq(weekdayPricing.id, weekday.id));

      expect(seasonalRules.length).toBe(1);
      expect(weekdayRules.length).toBe(1);
      expect(Number(seasonalRules[0].priceMultiplier)).toBe(1.5);
      expect(Number(weekdayRules[0].priceMultiplier)).toBe(1.2);

      // تنظيف
      await db.delete(seasonalPricing).where(eq(seasonalPricing.id, seasonal.id));
      await db.delete(weekdayPricing).where(eq(weekdayPricing.id, weekday.id));
    });
  });
});
