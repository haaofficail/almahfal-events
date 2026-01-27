import { describe, it, expect, vi, beforeEach } from "vitest";

// Create chainable mock
function createChainableMock(finalResult: any) {
  return {
    from: vi.fn(() => ({
      where: vi.fn(() => ({
        orderBy: vi.fn(() => ({
          limit: vi.fn().mockResolvedValue(finalResult),
        })),
        limit: vi.fn().mockResolvedValue(finalResult),
      })),
    })),
  };
}

// Mock database
let mockSelectResults: any[][] = [];
let selectCallIndex = 0;

const mockDb = {
  select: vi.fn(() => {
    const result = mockSelectResults[selectCallIndex] || [];
    selectCallIndex++;
    return createChainableMock(result);
  }),
  update: vi.fn(() => ({
    set: vi.fn(() => ({
      where: vi.fn().mockResolvedValue([]),
    })),
  })),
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
    mockSelectResults = [];
    selectCallIndex = 0;
  });

  describe("checkUserSubscription", () => {
    it("يجب أن يرفض المستخدم بدون اشتراك", async () => {
      mockSelectResults = [[]];
      
      const result = await checkUserSubscription(1);
      
      expect(result.hasSubscription).toBe(false);
      expect(result.isActive).toBe(false);
      expect(result.canAccessFeatures).toBe(false);
    });

    it("يجب أن يقبل المستخدم باشتراك نشط", async () => {
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      
      mockSelectResults = [[{
        id: 1,
        userId: 1,
        status: "active",
        endDate: futureDate,
      }]];
      
      const result = await checkUserSubscription(1);
      
      expect(result.hasSubscription).toBe(true);
      expect(result.isActive).toBe(true);
      expect(result.canAccessFeatures).toBe(true);
    });

    it("يجب أن يرفض المستخدم باشتراك منتهي", async () => {
      const pastDate = new Date();
      pastDate.setMonth(pastDate.getMonth() - 1);
      
      mockSelectResults = [[{
        id: 1,
        userId: 1,
        status: "active",
        endDate: pastDate,
      }]];
      
      const result = await checkUserSubscription(1);
      
      expect(result.hasSubscription).toBe(true);
      expect(result.isActive).toBe(false);
      expect(result.isExpired).toBe(true);
      expect(result.canAccessFeatures).toBe(false);
    });

    it("يجب أن يرفض المستخدم باشتراك pending", async () => {
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      
      mockSelectResults = [[{
        id: 1,
        userId: 1,
        status: "pending",
        endDate: futureDate,
      }]];
      
      const result = await checkUserSubscription(1);
      
      expect(result.hasSubscription).toBe(true);
      expect(result.isActive).toBe(false);
      expect(result.isPending).toBe(true);
      expect(result.canAccessFeatures).toBe(false);
    });

    it("يجب أن يقبل المستخدم باشتراك trial", async () => {
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      
      mockSelectResults = [[{
        id: 1,
        userId: 1,
        status: "trial",
        endDate: futureDate,
      }]];
      
      const result = await checkUserSubscription(1);
      
      expect(result.hasSubscription).toBe(true);
      expect(result.isTrial).toBe(true);
      expect(result.canAccessFeatures).toBe(true);
    });

    it("يجب أن يحسب الأيام المتبقية بشكل صحيح", async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 10);
      
      mockSelectResults = [[{
        id: 1,
        userId: 1,
        status: "active",
        endDate: futureDate,
      }]];
      
      const result = await checkUserSubscription(1);
      
      expect(result.daysRemaining).toBeGreaterThanOrEqual(9);
      expect(result.daysRemaining).toBeLessThanOrEqual(11);
    });
  });

  describe("canAddService", () => {
    it("يجب أن يمنع إضافة خدمات بدون اشتراك", async () => {
      mockSelectResults = [[]];
      
      const result = await canAddService(1);
      
      expect(result.allowed).toBe(false);
      expect(result.message).toContain("اشتراك");
    });

    it("يجب أن يسمح بإضافة خدمات مع اشتراك نشط", async () => {
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      
      mockSelectResults = [[{
        id: 1,
        userId: 1,
        status: "active",
        endDate: futureDate,
      }]];
      
      const result = await canAddService(1);
      
      expect(result.allowed).toBe(true);
    });

    it("يجب أن يمنع إضافة خدمات مع اشتراك منتهي", async () => {
      const pastDate = new Date();
      pastDate.setMonth(pastDate.getMonth() - 1);
      
      mockSelectResults = [[{
        id: 1,
        userId: 1,
        status: "active",
        endDate: pastDate,
      }]];
      
      const result = await canAddService(1);
      
      expect(result.allowed).toBe(false);
      expect(result.message).toContain("جدد");
    });
  });

  describe("canReceiveBookings", () => {
    it("يجب أن يسمح باستقبال الحجوزات مع اشتراك نشط", async () => {
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      
      mockSelectResults = [[{
        id: 1,
        userId: 1,
        status: "active",
        endDate: futureDate,
      }]];
      
      const result = await canReceiveBookings(1);
      
      expect(result.allowed).toBe(true);
    });

    it("يجب أن يمنع استقبال الحجوزات مع اشتراك منتهي", async () => {
      const pastDate = new Date();
      pastDate.setMonth(pastDate.getMonth() - 1);
      
      mockSelectResults = [[{
        id: 1,
        userId: 1,
        status: "active",
        endDate: pastDate,
      }]];
      
      const result = await canReceiveBookings(1);
      
      expect(result.allowed).toBe(false);
      expect(result.message).toContain("جدد");
    });
  });

  describe("canAddMarketplaceOffer", () => {
    it("يجب أن يمنع إضافة عروض بدون اشتراك أساسي", async () => {
      mockSelectResults = [[]];
      
      const result = await canAddMarketplaceOffer(1);
      
      expect(result.allowed).toBe(false);
      expect(result.message).toContain("اشتراك");
    });

    it("يجب أن يمنع إضافة عروض بدون اشتراك سوق العروض", async () => {
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      
      // اشتراك أساسي نشط، لا يوجد اشتراك سوق
      mockSelectResults = [
        [{
          id: 1,
          userId: 1,
          status: "active",
          endDate: futureDate,
        }],
        [], // لا يوجد اشتراك سوق
      ];
      
      const result = await canAddMarketplaceOffer(1);
      
      expect(result.allowed).toBe(false);
      expect(result.message).toContain("سوق");
    });

    it("يجب أن يسمح بإضافة عروض مع الاشتراكين", async () => {
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 1);
      
      // اشتراك أساسي نشط + اشتراك سوق نشط
      mockSelectResults = [
        [{
          id: 1,
          userId: 1,
          status: "active",
          endDate: futureDate,
        }],
        [{
          id: 1,
          userId: 1,
          status: "active",
          endDate: futureDate,
        }],
      ];
      
      const result = await canAddMarketplaceOffer(1);
      
      expect(result.allowed).toBe(true);
    });
  });
});
