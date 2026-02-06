import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

function createUserContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "regular-user",
    email: "user@example.com",
    name: "Regular User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

// Generate unique code to avoid conflicts with existing data
const uid = () => Math.random().toString(36).substring(2, 8).toUpperCase();

// Helper to create a coupon with all required fields
function makeCouponInput(overrides: Record<string, any> = {}) {
  return {
    code: `COUPON_${uid()}`,
    discountType: "percentage" as const,
    discountValue: 10,
    validFrom: new Date(),
    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    ...overrides,
  };
}

describe("coupons", () => {
  describe("coupons.getAll", () => {
    it("should return all coupons for admin", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.coupons.getAll();

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should throw FORBIDDEN for non-admin users", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.coupons.getAll()).rejects.toThrow();
    });
  });

  describe("coupons.getById", () => {
    it("should return a coupon by id for admin", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const newCoupon = await caller.coupons.create(makeCouponInput({
        discountValue: 10,
      }));

      const result = await caller.coupons.getById({ id: newCoupon.id });

      expect(result).toBeDefined();
      // discountValue is stored as decimal string "10.00"
      expect(parseFloat(String(result.discountValue))).toBe(10);
    });

    it("should throw error for non-existent coupon", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.coupons.getById({ id: 999999 })).rejects.toThrow();
    });
  });

  describe("coupons.create", () => {
    it("should create a new coupon with valid data", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const code = `NEWCOUPON_${uid()}`;
      const result = await caller.coupons.create(makeCouponInput({
        code,
        discountType: "percentage",
        discountValue: 20,
      }));

      expect(result).toBeDefined();
      expect(result.code).toBe(code);
      expect(result.discountType).toBe("percentage");
      expect(parseFloat(String(result.discountValue))).toBe(20);
    });

    it("should create a fixed discount coupon", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const code = `FIXED_${uid()}`;
      const result = await caller.coupons.create(makeCouponInput({
        code,
        discountType: "fixed",
        discountValue: 50,
      }));

      expect(result).toBeDefined();
      expect(result.code).toBe(code);
      expect(result.discountType).toBe("fixed");
      expect(parseFloat(String(result.discountValue))).toBe(50);
    });

    it("should throw FORBIDDEN for non-admin users", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.coupons.create(makeCouponInput({
          code: `UNAUTH_${uid()}`,
        }))
      ).rejects.toThrow();
    });
  });

  describe("coupons.update", () => {
    it("should update an existing coupon", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create a coupon first
      const newCoupon = await caller.coupons.create(makeCouponInput({
        discountValue: 15,
      }));

      // Update it
      const result = await caller.coupons.update({
        id: newCoupon.id,
        discountValue: 25,
      });

      // API may return { success: true } or the updated coupon
      expect(result).toBeDefined();

      // Verify the update
      const updated = await caller.coupons.getById({ id: newCoupon.id });
      expect(parseFloat(String(updated.discountValue))).toBe(25);
    });

    it("should throw error for non-existent coupon", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.coupons.update({
          id: 999999,
          discountValue: 30,
        })
      ).rejects.toThrow();
    });
  });

  describe("coupons.delete", () => {
    it("should delete an existing coupon", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create a coupon first
      const newCoupon = await caller.coupons.create(makeCouponInput());

      // Delete it
      const result = await caller.coupons.delete({ id: newCoupon.id });

      expect(result).toBeDefined();

      // Verify deletion
      await expect(caller.coupons.getById({ id: newCoupon.id })).rejects.toThrow();
    });

    it("should throw error for non-existent coupon", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.coupons.delete({ id: 999999 })).rejects.toThrow();
    });
  });

  describe("coupons.toggleStatus", () => {
    it("should toggle coupon status from active to inactive", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create an active coupon
      const newCoupon = await caller.coupons.create(makeCouponInput({
        isActive: true,
      }));

      // Toggle to inactive - API requires isActive param
      const result = await caller.coupons.toggleStatus({ id: newCoupon.id, isActive: false });

      expect(result).toBeDefined();

      // Verify the toggle
      const updated = await caller.coupons.getById({ id: newCoupon.id });
      expect(updated.isActive).toBe(false);
    });

    it("should toggle coupon status from inactive to active", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create a coupon and set it to inactive
      const newCoupon = await caller.coupons.create(makeCouponInput({
        isActive: true,
      }));

      await caller.coupons.toggleStatus({ id: newCoupon.id, isActive: false });

      // Toggle back to active
      const result = await caller.coupons.toggleStatus({ id: newCoupon.id, isActive: true });

      expect(result).toBeDefined();

      // Verify the toggle
      const updated = await caller.coupons.getById({ id: newCoupon.id });
      expect(updated.isActive).toBe(true);
    });
  });

  describe("coupons.validate", () => {
    it("should validate an active coupon", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const code = `VALID_${uid()}`;
      await caller.coupons.create(makeCouponInput({
        code,
        discountType: "percentage",
        discountValue: 15,
      }));

      const result = await caller.coupons.validate({
        code,
        serviceId: 1,
        categoryId: 1,
        orderAmount: 100,
      });

      expect(result.valid).toBe(true);
      expect(result.discountAmount).toBe(15); // 15% of 100
    });

    it("should reject an expired coupon", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const code = `EXPIRED_${uid()}`;
      await caller.coupons.create(makeCouponInput({
        code,
        validFrom: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
        validUntil: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      }));

      await expect(
        caller.coupons.validate({
          code,
          serviceId: 1,
          categoryId: 1,
          orderAmount: 100,
        })
      ).rejects.toThrow();
    });

    it("should reject an inactive coupon", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const code = `INACTIVE_${uid()}`;
      const newCoupon = await caller.coupons.create(makeCouponInput({
        code,
        isActive: true,
      }));

      await caller.coupons.toggleStatus({ id: newCoupon.id, isActive: false });

      await expect(
        caller.coupons.validate({
          code,
          serviceId: 1,
          categoryId: 1,
          orderAmount: 100,
        })
      ).rejects.toThrow();
    });

    it("should calculate fixed discount correctly", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const code = `FIXEDDISC_${uid()}`;
      await caller.coupons.create(makeCouponInput({
        code,
        discountType: "fixed",
        discountValue: 50,
      }));

      const result = await caller.coupons.validate({
        code,
        serviceId: 1,
        categoryId: 1,
        orderAmount: 200,
      });

      expect(result.valid).toBe(true);
      expect(result.discountAmount).toBe(50);
    });
  });

  describe("coupons.getAllStats", () => {
    it("should return statistics for all coupons", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.coupons.getAllStats();

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should throw FORBIDDEN for non-admin users", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.coupons.getAllStats()).rejects.toThrow();
    });
  });
});
