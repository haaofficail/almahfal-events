import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock getDb
const mockDb = {
  select: vi.fn().mockReturnThis(),
  from: vi.fn().mockReturnThis(),
  where: vi.fn().mockReturnThis(),
  orderBy: vi.fn().mockReturnThis(),
  limit: vi.fn().mockReturnThis(),
  update: vi.fn().mockReturnThis(),
  set: vi.fn().mockReturnThis(),
};

vi.mock("./db", () => ({
  getDb: vi.fn(() => Promise.resolve(mockDb)),
}));

// Import after mocking
import {
  canAddService,
  canReceiveBookings,
  canAddMarketplaceOffer,
  checkUserSubscription,
} from "./subscription-middleware";

describe("نظام تقفيل الميزات - Subscription Middleware", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset mock implementations
    mockDb.select.mockReturnThis();
    mockDb.from.mockReturnThis();
    mockDb.where.mockReturnThis();
    mockDb.orderBy.mockReturnThis();
    mockDb.update.mockReturnThis();
    mockDb.set.mockReturnThis();
  });

  describe("checkUserSubscription", () => {
    it("يجب أن يرفض المستخدم بدون اشتراك", async () => {
      mockDb.limit.mockResolvedValueOnce([]);
      
      const result = await checkUserSubscription(1);
      
      expect(result.hasSubscription).toBe(false);
      expect(result.isActive).toBe(false);
      expect(result.canAccessFeatures).toBe(false);
    });

    it("يجب أن يقبل المستخدم باشتراك نشط", async () => {
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      
      mockDb.limit.mockResolvedValueOnce([{
        id: 1,
        userId: 1,
        status: "active",
        endDate: futureDate,
      }]);
      
      const result = await checkUserSubscription(1);
      
      expect(result.hasSubscription).toBe(true);
      expect(result.isActive).toBe(true);
      expect(result.canAccessFeatures).toBe(true);
    });

    it("يجب أن يرفض المستخدم باشتراك منتهي", async () => {
      const pastDate = new Date();
      pastDate.setMonth(pastDate.getMonth() - 1);
      
      mockDb.limit.mockResolvedValueOnce([{
        id: 1,
        userId: 1,
        status: "active",
        endDate: pastDate,
      }]);
      mockDb.where.mockResolvedValueOnce([]); // for update
      
      const result = await checkUserSubscription(1);
      
      expect(result.hasSubscription).toBe(true);
      expect(result.isActive).toBe(false);
      expect(result.isExpired).toBe(true);
      expect(result.canAccessFeatures).toBe(false);
    });

    it("يجب أن يرفض المستخدم باشتراك pending", async () => {
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      
      mockDb.limit.mockResolvedValueOnce([{
        id: 1,
        userId: 1,
        status: "pending",
        endDate: futureDate,
      }]);
      
      const result = await checkUserSubscription(1);
      
      expect(result.hasSubscription).toBe(true);
      expect(result.isActive).toBe(false);
      expect(result.isPending).toBe(true);
      expect(result.canAccessFeatures).toBe(false);
    });
  });

  describe("canAddService", () => {
    it("يجب أن يمنع إضافة خدمات بدون اشتراك نشط", async () => {
      mockDb.limit.mockResolvedValueOnce([]);
      
      const result = await canAddService(1);
      
      expect(result.allowed).toBe(false);
      expect(result.message).toContain("اشتراك");
    });

    it("يجب أن يسمح بإضافة خدمات مع اشتراك نشط", async () => {
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      
      mockDb.limit.mockResolvedValueOnce([{
        id: 1,
        userId: 1,
        status: "active",
        endDate: futureDate,
      }]);
      
      const result = await canAddService(1);
      
      expect(result.allowed).toBe(true);
    });

    it("يجب أن يمنع إضافة خدمات مع اشتراك pending", async () => {
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      
      mockDb.limit.mockResolvedValueOnce([{
        id: 1,
        userId: 1,
        status: "pending",
        endDate: futureDate,
      }]);
      
      const result = await canAddService(1);
      
      expect(result.allowed).toBe(false);
      expect(result.message).toContain("تأكيد الدفع");
    });
  });

  describe("canReceiveBookings", () => {
    it("يجب أن يمنع استقبال الحجوزات بدون اشتراك نشط", async () => {
      mockDb.limit.mockResolvedValueOnce([]);
      
      const result = await canReceiveBookings(1);
      
      expect(result.allowed).toBe(false);
      expect(result.message).toContain("اشتراك");
    });

    it("يجب أن يسمح باستقبال الحجوزات مع اشتراك نشط", async () => {
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      
      mockDb.limit.mockResolvedValueOnce([{
        id: 1,
        userId: 1,
        status: "active",
        endDate: futureDate,
      }]);
      
      const result = await canReceiveBookings(1);
      
      expect(result.allowed).toBe(true);
    });

    it("يجب أن يمنع استقبال الحجوزات مع اشتراك منتهي", async () => {
      const pastDate = new Date();
      pastDate.setMonth(pastDate.getMonth() - 1);
      
      mockDb.limit.mockResolvedValueOnce([{
        id: 1,
        userId: 1,
        status: "active",
        endDate: pastDate,
      }]);
      mockDb.where.mockResolvedValueOnce([]);
      
      const result = await canReceiveBookings(1);
      
      expect(result.allowed).toBe(false);
      expect(result.message).toContain("جدد");
    });
  });

  describe("canAddMarketplaceOffer", () => {
    it("يجب أن يمنع إضافة عروض بدون اشتراك أساسي", async () => {
      mockDb.limit.mockResolvedValueOnce([]);
      
      const result = await canAddMarketplaceOffer(1);
      
      expect(result.allowed).toBe(false);
      expect(result.message).toContain("اشتراك");
    });

    it("يجب أن يمنع إضافة عروض بدون اشتراك سوق العروض", async () => {
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      
      // اشتراك أساسي نشط
      mockDb.limit
        .mockResolvedValueOnce([{
          id: 1,
          userId: 1,
          status: "active",
          endDate: futureDate,
        }])
        // لا يوجد اشتراك سوق
        .mockResolvedValueOnce([]);
      
      const result = await canAddMarketplaceOffer(1);
      
      expect(result.allowed).toBe(false);
      expect(result.message).toContain("سوق");
    });

    it("يجب أن يسمح بإضافة عروض مع الاشتراكين", async () => {
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      
      // اشتراك أساسي نشط
      mockDb.limit
        .mockResolvedValueOnce([{
          id: 1,
          userId: 1,
          status: "active",
          endDate: futureDate,
        }])
        // اشتراك سوق نشط
        .mockResolvedValueOnce([{
          id: 1,
          userId: 1,
          status: "active",
          endDate: futureDate,
        }]);
      
      const result = await canAddMarketplaceOffer(1);
      
      expect(result.allowed).toBe(true);
    });
  });
});
