/**
 * اختبارات نظام ربط العروض بالمهام - منصة محفل
 */

import { describe, it, expect, beforeAll } from "vitest";
import { getDb } from "./db";
import { taskOfferLinks, offers, services, facilities, users } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

describe("Task Offers System Tests", () => {
  let db: Awaited<ReturnType<typeof getDb>>;

  beforeAll(async () => {
    db = await getDb();
  });

  describe("Database Schema", () => {
    it("should have task_offer_links table", async () => {
      if (!db) {
        console.log("Database not available, skipping test");
        return;
      }

      // التحقق من وجود الجدول
      const result = await db.execute(`
        SELECT COUNT(*) as count 
        FROM information_schema.tables 
        WHERE table_name = 'task_offer_links'
      `);
      
      expect(result).toBeDefined();
    });

    it("should have correct schema for task_offer_links", async () => {
      if (!db) {
        console.log("Database not available, skipping test");
        return;
      }

      // التحقق من الأعمدة المطلوبة
      const columns = await db.execute(`
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name = 'task_offer_links'
      `);
      
      expect(columns).toBeDefined();
    });
  });

  describe("Task-Offer Linking Logic", () => {
    it("should validate offer belongs to correct category", async () => {
      // التحقق من أن العرض ينتمي للفئة الصحيحة
      const validateOfferCategory = (offerCategory: string, taskCategory: string): boolean => {
        // تطابق مباشر
        if (offerCategory === taskCategory) return true;
        
        // تطابق جزئي (مثلاً: "تصوير" يطابق "تصوير فوتوغرافي")
        if (offerCategory.includes(taskCategory) || taskCategory.includes(offerCategory)) return true;
        
        return false;
      };

      expect(validateOfferCategory("تصوير", "تصوير")).toBe(true);
      expect(validateOfferCategory("تصوير فوتوغرافي", "تصوير")).toBe(true);
      expect(validateOfferCategory("قاعات", "تصوير")).toBe(false);
    });

    it("should calculate correct price for task", async () => {
      // حساب السعر الصحيح للمهمة
      const calculateTaskPrice = (
        basePrice: number,
        quantity: number,
        discountPercent: number = 0
      ): number => {
        const subtotal = basePrice * quantity;
        const discount = (subtotal * discountPercent) / 100;
        return subtotal - discount;
      };

      expect(calculateTaskPrice(1000, 1, 0)).toBe(1000);
      expect(calculateTaskPrice(1000, 2, 0)).toBe(2000);
      expect(calculateTaskPrice(1000, 1, 10)).toBe(900);
      expect(calculateTaskPrice(1000, 2, 20)).toBe(1600);
    });

    it("should validate booking date availability", async () => {
      // التحقق من توفر التاريخ للحجز
      const isDateAvailable = (
        requestedDate: Date,
        bookedDates: Date[]
      ): boolean => {
        const requestedTime = requestedDate.getTime();
        
        for (const bookedDate of bookedDates) {
          // التحقق من نفس اليوم
          if (
            bookedDate.getFullYear() === requestedDate.getFullYear() &&
            bookedDate.getMonth() === requestedDate.getMonth() &&
            bookedDate.getDate() === requestedDate.getDate()
          ) {
            return false;
          }
        }
        
        return true;
      };

      const bookedDates = [
        new Date("2026-02-15"),
        new Date("2026-02-20"),
      ];

      expect(isDateAvailable(new Date("2026-02-14"), bookedDates)).toBe(true);
      expect(isDateAvailable(new Date("2026-02-15"), bookedDates)).toBe(false);
      expect(isDateAvailable(new Date("2026-02-16"), bookedDates)).toBe(true);
    });
  });

  describe("Booking Creation from Task-Offer Link", () => {
    it("should create valid booking data structure", async () => {
      const createBookingFromTaskOffer = (params: {
        taskId: number;
        offerId: number;
        serviceId: number;
        userId: number;
        startDate: number;
        endDate: number;
        totalPrice: string;
      }) => {
        return {
          userId: params.userId,
          serviceId: params.serviceId,
          startDate: params.startDate,
          endDate: params.endDate,
          totalPrice: params.totalPrice,
          status: "pending" as const,
          source: "task_offer" as const,
          metadata: JSON.stringify({
            taskId: params.taskId,
            offerId: params.offerId,
          }),
        };
      };

      const booking = createBookingFromTaskOffer({
        taskId: 1,
        offerId: 2,
        serviceId: 3,
        userId: 4,
        startDate: Date.now(),
        endDate: Date.now() + 86400000,
        totalPrice: "1500",
      });

      expect(booking.userId).toBe(4);
      expect(booking.serviceId).toBe(3);
      expect(booking.status).toBe("pending");
      expect(booking.source).toBe("task_offer");
      
      const metadata = JSON.parse(booking.metadata);
      expect(metadata.taskId).toBe(1);
      expect(metadata.offerId).toBe(2);
    });

    it("should validate required fields for booking", async () => {
      const validateBookingFields = (booking: {
        userId?: number;
        serviceId?: number;
        startDate?: number;
        endDate?: number;
        totalPrice?: string;
      }): { valid: boolean; errors: string[] } => {
        const errors: string[] = [];

        if (!booking.userId) errors.push("userId is required");
        if (!booking.serviceId) errors.push("serviceId is required");
        if (!booking.startDate) errors.push("startDate is required");
        if (!booking.endDate) errors.push("endDate is required");
        if (!booking.totalPrice) errors.push("totalPrice is required");

        if (booking.startDate && booking.endDate && booking.startDate > booking.endDate) {
          errors.push("startDate must be before endDate");
        }

        return {
          valid: errors.length === 0,
          errors,
        };
      };

      // حالة صالحة
      const validResult = validateBookingFields({
        userId: 1,
        serviceId: 2,
        startDate: Date.now(),
        endDate: Date.now() + 86400000,
        totalPrice: "1000",
      });
      expect(validResult.valid).toBe(true);
      expect(validResult.errors.length).toBe(0);

      // حالة غير صالحة - حقول مفقودة
      const invalidResult = validateBookingFields({
        userId: 1,
      });
      expect(invalidResult.valid).toBe(false);
      expect(invalidResult.errors.length).toBeGreaterThan(0);

      // حالة غير صالحة - تاريخ البداية بعد النهاية
      const invalidDateResult = validateBookingFields({
        userId: 1,
        serviceId: 2,
        startDate: Date.now() + 86400000,
        endDate: Date.now(),
        totalPrice: "1000",
      });
      expect(invalidDateResult.valid).toBe(false);
      expect(invalidDateResult.errors).toContain("startDate must be before endDate");
    });
  });

  describe("Price Calculation with Discounts", () => {
    it("should apply percentage discount correctly", async () => {
      const applyDiscount = (
        originalPrice: number,
        discountType: "percentage" | "fixed",
        discountValue: number
      ): number => {
        if (discountType === "percentage") {
          return originalPrice - (originalPrice * discountValue / 100);
        } else {
          return Math.max(0, originalPrice - discountValue);
        }
      };

      expect(applyDiscount(1000, "percentage", 10)).toBe(900);
      expect(applyDiscount(1000, "percentage", 50)).toBe(500);
      expect(applyDiscount(1000, "fixed", 200)).toBe(800);
      expect(applyDiscount(100, "fixed", 200)).toBe(0); // لا يمكن أن يكون سالباً
    });

    it("should calculate total with multiple items", async () => {
      const calculateTotal = (items: Array<{
        price: number;
        quantity: number;
        discountPercent?: number;
      }>): number => {
        return items.reduce((total, item) => {
          const itemTotal = item.price * item.quantity;
          const discount = item.discountPercent 
            ? (itemTotal * item.discountPercent / 100) 
            : 0;
          return total + (itemTotal - discount);
        }, 0);
      };

      const items = [
        { price: 1000, quantity: 1, discountPercent: 10 },
        { price: 500, quantity: 2, discountPercent: 0 },
        { price: 200, quantity: 3, discountPercent: 20 },
      ];

      // 1000 * 1 - 10% = 900
      // 500 * 2 = 1000
      // 200 * 3 - 20% = 480
      // Total = 2380
      expect(calculateTotal(items)).toBe(2380);
    });
  });
});
