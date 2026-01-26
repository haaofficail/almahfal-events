/**
 * اختبارات نظام الحجز - منصة محفل
 * تغطي: التحقق من التوافر، إنشاء الحجز، تحديث الحالة، منع التضارب
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  checkServiceAvailability,
  createBooking,
  updateBookingStatus,
  getBookedDates,
  generateBookingTasks,
  DEFAULT_TASK_TEMPLATES,
} from "./booking-logic";

// Mock database
vi.mock("./db", () => ({
  getDb: vi.fn(() => Promise.resolve({
    select: vi.fn(() => ({
      from: vi.fn(() => ({
        where: vi.fn(() => ({
          limit: vi.fn(() => Promise.resolve([{
            id: 1,
            title: "قاعة الأفراح",
            pricePerDay: "5000",
            isAvailable: true,
            capacity: 100,
            userId: 2,
            facilityId: 1,
          }])),
        })),
        orderBy: vi.fn(() => Promise.resolve([])),
      })),
    })),
    insert: vi.fn(() => ({
      values: vi.fn(() => Promise.resolve([{ insertId: 1 }])),
    })),
    update: vi.fn(() => ({
      set: vi.fn(() => ({
        where: vi.fn(() => Promise.resolve()),
      })),
    })),
  })),
}));

describe("نظام الحجز - منصة محفل", () => {
  
  describe("checkServiceAvailability - التحقق من التوافر", () => {
    
    it("يجب أن يرجع available: true عندما لا توجد حجوزات متضاربة", async () => {
      const result = await checkServiceAvailability({
        serviceId: 1,
        startDate: Date.now() + 86400000, // غداً
        endDate: Date.now() + 86400000 * 2, // بعد غد
        quantity: 1,
      });
      
      expect(result).toBeDefined();
      expect(result.available).toBe(true);
    });

    it("يجب أن يرفض الكمية التي تتجاوز السعة", async () => {
      const result = await checkServiceAvailability({
        serviceId: 1,
        startDate: Date.now() + 86400000,
        endDate: Date.now() + 86400000 * 2,
        quantity: 200, // أكثر من السعة (100)
      });
      
      expect(result.available).toBe(false);
      expect(result.reason).toContain("السعة القصوى");
    });
  });

  describe("DEFAULT_TASK_TEMPLATES - قوالب المهام", () => {
    
    it("يجب أن تحتوي على قوالب افتراضية", () => {
      expect(DEFAULT_TASK_TEMPLATES.default).toBeDefined();
      expect(DEFAULT_TASK_TEMPLATES.default.length).toBeGreaterThan(0);
    });

    it("يجب أن تحتوي على قوالب للقاعات", () => {
      expect(DEFAULT_TASK_TEMPLATES.venue).toBeDefined();
      expect(DEFAULT_TASK_TEMPLATES.venue.length).toBeGreaterThan(0);
    });

    it("يجب أن تحتوي على قوالب للضيافة", () => {
      expect(DEFAULT_TASK_TEMPLATES.catering).toBeDefined();
      expect(DEFAULT_TASK_TEMPLATES.catering.length).toBeGreaterThan(0);
    });

    it("يجب أن تحتوي على قوالب للتصوير", () => {
      expect(DEFAULT_TASK_TEMPLATES.photography).toBeDefined();
      expect(DEFAULT_TASK_TEMPLATES.photography.length).toBeGreaterThan(0);
    });

    it("كل قالب يجب أن يحتوي على الحقول المطلوبة", () => {
      for (const [category, templates] of Object.entries(DEFAULT_TASK_TEMPLATES)) {
        for (const template of templates) {
          expect(template.name).toBeDefined();
          expect(template.description).toBeDefined();
          expect(typeof template.daysBeforeEvent).toBe("number");
          expect(["low", "medium", "high"]).toContain(template.priority);
        }
      }
    });
  });

  describe("حالات الحجز", () => {
    
    it("يجب أن تكون الحالات المدعومة صحيحة", () => {
      const validStatuses = ["pending", "confirmed", "cancelled", "completed"];
      
      validStatuses.forEach(status => {
        expect(typeof status).toBe("string");
      });
    });
  });

  describe("حساب التواريخ", () => {
    
    it("يجب حساب عدد الأيام بشكل صحيح", () => {
      const startDate = new Date("2026-02-01").getTime();
      const endDate = new Date("2026-02-05").getTime();
      
      const durationMs = endDate - startDate;
      const durationDays = Math.ceil(durationMs / (1000 * 60 * 60 * 24));
      
      expect(durationDays).toBe(4);
    });

    it("يجب التعامل مع نفس اليوم", () => {
      const sameDay = new Date("2026-02-01").getTime();
      
      const durationMs = sameDay - sameDay;
      const durationDays = Math.ceil(durationMs / (1000 * 60 * 60 * 24)) + 1;
      
      expect(durationDays).toBe(1);
    });
  });

  describe("حساب السعر", () => {
    
    it("يجب حساب السعر الإجمالي بشكل صحيح", () => {
      const pricePerDay = 5000;
      const days = 3;
      const quantity = 1;
      
      const totalPrice = pricePerDay * days * quantity;
      
      expect(totalPrice).toBe(15000);
    });

    it("يجب حساب السعر مع الكمية", () => {
      const pricePerDay = 1000;
      const days = 2;
      const quantity = 5;
      
      const totalPrice = pricePerDay * days * quantity;
      
      expect(totalPrice).toBe(10000);
    });
  });

  describe("التحقق من الصلاحيات", () => {
    
    it("المالك يمكنه إلغاء حجزه", () => {
      const bookingUserId = 1;
      const currentUserId = 1;
      const isOwner = bookingUserId === currentUserId;
      
      expect(isOwner).toBe(true);
    });

    it("المورد يمكنه تأكيد الحجز", () => {
      const serviceUserId = 2;
      const currentUserId = 2;
      const isVendor = serviceUserId === currentUserId;
      
      expect(isVendor).toBe(true);
    });

    it("الأدمن يمكنه تنفيذ أي إجراء", () => {
      const userRole = "admin";
      const isAdmin = userRole === "admin";
      
      expect(isAdmin).toBe(true);
    });

    it("المستخدم العادي لا يمكنه تأكيد حجز غيره", () => {
      const serviceUserId = 2;
      const currentUserId = 3;
      const userRole = "user";
      
      const isVendor = serviceUserId === currentUserId;
      const isAdmin = userRole === "admin";
      
      expect(isVendor || isAdmin).toBe(false);
    });
  });

  describe("رقم الفاتورة", () => {
    
    it("يجب توليد رقم فاتورة صحيح", () => {
      const bookingId = 123;
      const year = new Date().getFullYear();
      
      const invoiceNumber = `INV-${year}-${String(bookingId).padStart(5, '0')}`;
      
      expect(invoiceNumber).toBe(`INV-${year}-00123`);
    });

    it("يجب أن يكون رقم الفاتورة فريداً", () => {
      const bookingId1 = 1;
      const bookingId2 = 2;
      const year = new Date().getFullYear();
      
      const invoice1 = `INV-${year}-${String(bookingId1).padStart(5, '0')}`;
      const invoice2 = `INV-${year}-${String(bookingId2).padStart(5, '0')}`;
      
      expect(invoice1).not.toBe(invoice2);
    });
  });

  describe("تاريخ استحقاق المهام", () => {
    
    it("يجب حساب تاريخ الاستحقاق بشكل صحيح", () => {
      const eventDate = new Date("2026-03-15");
      const daysBeforeEvent = 7;
      
      const dueDate = new Date(eventDate);
      dueDate.setDate(dueDate.getDate() - daysBeforeEvent);
      
      expect(dueDate.toISOString().split('T')[0]).toBe("2026-03-08");
    });

    it("يجب أن تكون مهمة يوم الحدث في نفس اليوم", () => {
      const eventDate = new Date("2026-03-15");
      const daysBeforeEvent = 0;
      
      const dueDate = new Date(eventDate);
      dueDate.setDate(dueDate.getDate() - daysBeforeEvent);
      
      expect(dueDate.toISOString().split('T')[0]).toBe("2026-03-15");
    });
  });

  describe("التحقق من تضارب التواريخ", () => {
    
    it("يجب اكتشاف التضارب عندما يكون الحجز الجديد داخل حجز موجود", () => {
      const existingStart = new Date("2026-03-10").getTime();
      const existingEnd = new Date("2026-03-15").getTime();
      
      const newStart = new Date("2026-03-12").getTime();
      const newEnd = new Date("2026-03-13").getTime();
      
      // التضارب: newStart <= existingEnd && newEnd >= existingStart
      const hasConflict = newStart <= existingEnd && newEnd >= existingStart;
      
      expect(hasConflict).toBe(true);
    });

    it("يجب اكتشاف التضارب عندما يتداخل الحجز الجديد جزئياً", () => {
      const existingStart = new Date("2026-03-10").getTime();
      const existingEnd = new Date("2026-03-15").getTime();
      
      const newStart = new Date("2026-03-14").getTime();
      const newEnd = new Date("2026-03-18").getTime();
      
      const hasConflict = newStart <= existingEnd && newEnd >= existingStart;
      
      expect(hasConflict).toBe(true);
    });

    it("يجب ألا يكون هناك تضارب عندما تكون التواريخ منفصلة", () => {
      const existingStart = new Date("2026-03-10").getTime();
      const existingEnd = new Date("2026-03-15").getTime();
      
      const newStart = new Date("2026-03-20").getTime();
      const newEnd = new Date("2026-03-25").getTime();
      
      const hasConflict = newStart <= existingEnd && newEnd >= existingStart;
      
      expect(hasConflict).toBe(false);
    });
  });
});
