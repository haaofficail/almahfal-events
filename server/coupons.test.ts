import { describe, expect, it, beforeEach } from "vitest";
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

      // First create a coupon
      const newCoupon = await caller.coupons.create({
        code: "TEST10",
        discountType: "percentage",
        discountValue: 10,
        validFrom: new Date(),
        validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      });

      const result = await caller.coupons.getById({ id: newCoupon.id });

      expect(result).toBeDefined();
      expect(result.code).toBe("TEST10");
      expect(result.discountValue).toBe(10);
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

      const result = await caller.coupons.create({
        code: "NEWCOUPON20",
        discountType: "percentage",
        discountValue: 20,
        validFrom: new Date(),
        validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });

      expect(result).toBeDefined();
      expect(result.code).toBe("NEWCOUPON20");
      expect(result.discountType).toBe("percentage");
      expect(result.discountValue).toBe(20);
    });

    it("should create a fixed discount coupon", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.coupons.create({
        code: "FIXED50",
        discountType: "fixed",
        discountValue: 50,
        validFrom: new Date(),
        validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });

      expect(result).toBeDefined();
      expect(result.code).toBe("FIXED50");
      expect(result.discountType).toBe("fixed");
      expect(result.discountValue).toBe(50);
    });

    it("should throw FORBIDDEN for non-admin users", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.coupons.create({
          code: "UNAUTHORIZED",
          discountType: "percentage",
          discountValue: 10,
          validFrom: new Date(),
          validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        })
      ).rejects.toThrow();
    });
  });

  describe("coupons.update", () => {
    it("should update an existing coupon", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create a coupon first
      const newCoupon = await caller.coupons.create({
        code: "UPDATE_TEST",
        discountType: "percentage",
        discountValue: 15,
        validFrom: new Date(),
        validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });

      // Update it
      const result = await caller.coupons.update({
        id: newCoupon.id,
        discountValue: 25,
      });

      expect(result.success).toBe(true);

      // Verify the update
      const updated = await caller.coupons.getById({ id: newCoupon.id });
      expect(updated.discountValue).toBe(25);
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
      const newCoupon = await caller.coupons.create({
        code: "DELETE_TEST",
        discountType: "percentage",
        discountValue: 10,
        validFrom: new Date(),
        validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });

      // Delete it
      const result = await caller.coupons.delete({ id: newCoupon.id });

      expect(result.success).toBe(true);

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
      const newCoupon = await caller.coupons.create({
        code: "TOGGLE_TEST",
        discountType: "percentage",
        discountValue: 10,
        validFrom: new Date(),
        validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });

      // Toggle to inactive
      const result = await caller.coupons.toggleStatus({ id: newCoupon.id });

      expect(result.success).toBe(true);

      // Verify the toggle
      const updated = await caller.coupons.getById({ id: newCoupon.id });
      expect(updated.isActive).toBe(false);
    });

    it("should toggle coupon status from inactive to active", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create a coupon and toggle it to inactive
      const newCoupon = await caller.coupons.create({
        code: "TOGGLE_TEST2",
        discountType: "percentage",
        discountValue: 10,
        validFrom: new Date(),
        validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });

      await caller.coupons.toggleStatus({ id: newCoupon.id });

      // Toggle back to active
      const result = await caller.coupons.toggleStatus({ id: newCoupon.id });

      expect(result.success).toBe(true);

      // Verify the toggle
      const updated = await caller.coupons.getById({ id: newCoupon.id });
      expect(updated.isActive).toBe(true);
    });
  });

  describe("coupons.validate", () => {
    it("should validate an active coupon", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create an active coupon
      const newCoupon = await caller.coupons.create({
        code: "VALID_TEST",
        discountType: "percentage",
        discountValue: 15,
        validFrom: new Date(),
        validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });

      const result = await caller.coupons.validate({
        code: "VALID_TEST",
        orderAmount: 100,
      });

      expect(result.valid).toBe(true);
      expect(result.discountAmount).toBe(15); // 15% of 100
    });

    it("should reject an expired coupon", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create an expired coupon
      const newCoupon = await caller.coupons.create({
        code: "EXPIRED_TEST",
        discountType: "percentage",
        discountValue: 10,
        validFrom: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), // 60 days ago
        validTo: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
      });

      await expect(
        caller.coupons.validate({
          code: "EXPIRED_TEST",
          orderAmount: 100,
        })
      ).rejects.toThrow();
    });

    it("should reject an inactive coupon", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create a coupon and toggle it to inactive
      const newCoupon = await caller.coupons.create({
        code: "INACTIVE_TEST",
        discountType: "percentage",
        discountValue: 10,
        validFrom: new Date(),
        validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });

      await caller.coupons.toggleStatus({ id: newCoupon.id });

      await expect(
        caller.coupons.validate({
          code: "INACTIVE_TEST",
          orderAmount: 100,
        })
      ).rejects.toThrow();
    });

    it("should calculate fixed discount correctly", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      // Create a fixed discount coupon
      const newCoupon = await caller.coupons.create({
        code: "FIXED_DISCOUNT",
        discountType: "fixed",
        discountValue: 50,
        validFrom: new Date(),
        validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });

      const result = await caller.coupons.validate({
        code: "FIXED_DISCOUNT",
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
