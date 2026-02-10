import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock whatsapp-service
vi.mock("./whatsapp-service", () => ({
  sendAutoNotification: vi.fn().mockResolvedValue({ success: true, messageId: "mock-123" }),
}));

// Mock db
vi.mock("./db", () => ({
  getUserById: vi.fn().mockResolvedValue({
    id: 1,
    name: "أحمد",
    phone: "+966500000000",
    email: "ahmed@test.com",
  }),
  getServiceById: vi.fn().mockResolvedValue({
    id: 1,
    title: "قاعة الأفراح الملكية",
    supplierName: "منشأة الأفراح",
    supplierPhone: "+966511111111",
    facilityId: 10,
  }),
}));

import {
  onBookingCreated,
  onBookingConfirmed,
  onBookingCancelled,
  onBookingCompleted,
  sendBookingReminder,
  onPaymentReceived,
} from "./booking-whatsapp-integration";
import { sendAutoNotification } from "./whatsapp-service";
import * as db from "./db";

describe("Booking WhatsApp Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("onBookingCreated", () => {
    it("should send notification to customer and vendor when booking is created", async () => {
      await onBookingCreated({
        bookingId: 100,
        userId: 1,
        serviceId: 1,
        totalPrice: "5000",
        startDate: Date.now(),
        endDate: Date.now() + 86400000,
      });

      // Should call sendAutoNotification twice (customer + vendor)
      expect(sendAutoNotification).toHaveBeenCalledTimes(2);
      
      // First call: customer notification
      const firstCall = (sendAutoNotification as any).mock.calls[0];
      expect(firstCall[0]).toBe("booking_created");
      expect(firstCall[1]).toBe("+966500000000");
      expect(firstCall[2]).toBe("أحمد");
      expect(firstCall[3]).toHaveProperty("booking_id", "100");
      expect(firstCall[3]).toHaveProperty("service_name", "قاعة الأفراح الملكية");

      // Second call: vendor notification
      const secondCall = (sendAutoNotification as any).mock.calls[1];
      expect(secondCall[0]).toBe("booking_created");
      expect(secondCall[1]).toBe("+966511111111");
    });

    it("should skip if user has no phone", async () => {
      (db.getUserById as any).mockResolvedValueOnce({ id: 1, name: "أحمد", phone: null });

      await onBookingCreated({
        bookingId: 101,
        userId: 1,
        serviceId: 1,
        totalPrice: "3000",
        startDate: Date.now(),
        endDate: Date.now() + 86400000,
      });

      expect(sendAutoNotification).not.toHaveBeenCalled();
    });

    it("should skip if service not found", async () => {
      (db.getServiceById as any).mockResolvedValueOnce(null);

      await onBookingCreated({
        bookingId: 102,
        userId: 1,
        serviceId: 999,
        totalPrice: "3000",
        startDate: Date.now(),
        endDate: Date.now() + 86400000,
      });

      expect(sendAutoNotification).not.toHaveBeenCalled();
    });
  });

  describe("onBookingConfirmed", () => {
    it("should send confirmation notification to customer", async () => {
      await onBookingConfirmed({
        bookingId: 200,
        userId: 1,
        serviceId: 1,
        totalPrice: "5000",
        startDate: Date.now(),
        endDate: Date.now() + 86400000,
      });

      expect(sendAutoNotification).toHaveBeenCalledTimes(1);
      const call = (sendAutoNotification as any).mock.calls[0];
      expect(call[0]).toBe("booking_confirmed");
      expect(call[1]).toBe("+966500000000");
      expect(call[3]).toHaveProperty("booking_id", "200");
    });
  });

  describe("onBookingCancelled", () => {
    it("should send cancellation notification with refund info", async () => {
      await onBookingCancelled({
        bookingId: 300,
        userId: 1,
        serviceId: 1,
        reason: "تغيير الموعد",
        refundAmount: 2500,
        refundPercentage: 50,
      });

      // Customer + vendor
      expect(sendAutoNotification).toHaveBeenCalledTimes(2);
      
      const customerCall = (sendAutoNotification as any).mock.calls[0];
      expect(customerCall[0]).toBe("booking_cancelled");
      expect(customerCall[3]).toHaveProperty("cancellation_reason", "تغيير الموعد");
      expect(customerCall[3].refund_info).toContain("50%");
      expect(customerCall[3].refund_info).toContain("2500.00");
    });

    it("should show no refund message when refundAmount is 0", async () => {
      await onBookingCancelled({
        bookingId: 301,
        userId: 1,
        serviceId: 1,
        reason: "إلغاء متأخر",
        refundAmount: 0,
        refundPercentage: 0,
      });

      const customerCall = (sendAutoNotification as any).mock.calls[0];
      expect(customerCall[3].refund_info).toBe("لا يوجد استرداد");
    });
  });

  describe("onBookingCompleted", () => {
    it("should send completion notification", async () => {
      await onBookingCompleted({
        bookingId: 400,
        userId: 1,
        serviceId: 1,
      });

      expect(sendAutoNotification).toHaveBeenCalledTimes(1);
      const call = (sendAutoNotification as any).mock.calls[0];
      expect(call[0]).toBe("booking_completed");
      expect(call[3]).toHaveProperty("booking_id", "400");
    });
  });

  describe("sendBookingReminder", () => {
    it("should send reminder notification", async () => {
      const startDate = Date.now() + 86400000; // tomorrow
      await sendBookingReminder({
        bookingId: 500,
        userId: 1,
        serviceId: 1,
        startDate,
      });

      expect(sendAutoNotification).toHaveBeenCalledTimes(1);
      const call = (sendAutoNotification as any).mock.calls[0];
      expect(call[0]).toBe("booking_reminder");
      expect(call[3]).toHaveProperty("booking_id", "500");
    });
  });

  describe("onPaymentReceived", () => {
    it("should send payment notification with deposit type", async () => {
      await onPaymentReceived({
        bookingId: 600,
        userId: 1,
        serviceId: 1,
        amount: "1000",
        paymentType: "deposit",
      });

      expect(sendAutoNotification).toHaveBeenCalledTimes(1);
      const call = (sendAutoNotification as any).mock.calls[0];
      expect(call[0]).toBe("payment_received");
      expect(call[3]).toHaveProperty("payment_type", "عربون");
      expect(call[3]).toHaveProperty("payment_amount", "1000 ر.س");
    });

    it("should send payment notification with full type", async () => {
      await onPaymentReceived({
        bookingId: 601,
        userId: 1,
        serviceId: 1,
        amount: "5000",
        paymentType: "full",
      });

      const call = (sendAutoNotification as any).mock.calls[0];
      expect(call[3]).toHaveProperty("payment_type", "الدفع الكامل");
    });

    it("should send payment notification with remaining type", async () => {
      await onPaymentReceived({
        bookingId: 602,
        userId: 1,
        serviceId: 1,
        amount: "4000",
        paymentType: "remaining",
      });

      const call = (sendAutoNotification as any).mock.calls[0];
      expect(call[3]).toHaveProperty("payment_type", "المبلغ المتبقي");
    });
  });

  describe("Error handling", () => {
    it("should not throw when sendAutoNotification fails", async () => {
      (sendAutoNotification as any).mockRejectedValueOnce(new Error("API Error"));

      // Should not throw
      await expect(
        onBookingCreated({
          bookingId: 700,
          userId: 1,
          serviceId: 1,
          totalPrice: "5000",
          startDate: Date.now(),
          endDate: Date.now() + 86400000,
        })
      ).resolves.not.toThrow();
    });

    it("should not throw when getUserById fails", async () => {
      (db.getUserById as any).mockRejectedValueOnce(new Error("DB Error"));

      await expect(
        onBookingConfirmed({
          bookingId: 701,
          userId: 1,
          serviceId: 1,
          totalPrice: "5000",
          startDate: Date.now(),
          endDate: Date.now() + 86400000,
        })
      ).resolves.not.toThrow();
    });
  });
});
