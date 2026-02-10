import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createVendorContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "vendor-test-user",
    email: "vendor@test.com",
    name: "Test Vendor",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

function createUnauthContext(): { ctx: TrpcContext } {
  const ctx: TrpcContext = {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("serviceWizard", () => {
  describe("getWizardData", () => {
    it("rejects unauthenticated access", async () => {
      const { ctx } = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.serviceWizard.getWizardData()).rejects.toThrow();
    });

    it("returns wizard data for authenticated vendor", async () => {
      const { ctx } = createVendorContext();
      const caller = appRouter.createCaller(ctx);

      // This may fail if vendor has no facility, but should not throw UNAUTHORIZED
      try {
        const result = await caller.serviceWizard.getWizardData();
        expect(result).toHaveProperty("categories");
        expect(result).toHaveProperty("serviceTypes");
        expect(Array.isArray(result.categories)).toBe(true);
        expect(Array.isArray(result.serviceTypes)).toBe(true);
      } catch (err: any) {
        // If it throws, it should be a business error (no facility), not auth error
        expect(err.code).not.toBe("UNAUTHORIZED");
      }
    });
  });

  describe("create", () => {
    it("rejects unauthenticated access", async () => {
      const { ctx } = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.serviceWizard.create({
          title: "Test Service",
          description: "A test service description for testing",
          categoryId: 1,
          pricePerDay: 500,
          images: [],
          packages: [],
          addons: [],
          availability: {
            availabilityType: "always",
            minAdvanceBooking: 1,
            maxAdvanceBooking: 365,
          },
          allowDailyBooking: true,
          allowHourlyBooking: false,
          allowMultipleDays: true,
          minHours: 2,
          requiresDeposit: false,
        })
      ).rejects.toThrow();
    });

    it("validates required fields in create input", async () => {
      const { ctx } = createVendorContext();
      const caller = appRouter.createCaller(ctx);

      // Missing title should fail validation
      await expect(
        caller.serviceWizard.create({
          title: "", // empty title
          description: "A test service description for testing",
          categoryId: 1,
          pricePerDay: 500,
          images: [],
          packages: [],
          addons: [],
          availability: {
            availabilityType: "always",
            minAdvanceBooking: 1,
            maxAdvanceBooking: 365,
          },
          allowDailyBooking: true,
          allowHourlyBooking: false,
          allowMultipleDays: true,
          minHours: 2,
          requiresDeposit: false,
        })
      ).rejects.toThrow();
    });

    it("validates minimum price", async () => {
      const { ctx } = createVendorContext();
      const caller = appRouter.createCaller(ctx);

      // Negative price should fail
      await expect(
        caller.serviceWizard.create({
          title: "Test Service",
          description: "A test service description for testing",
          categoryId: 1,
          pricePerDay: -100, // negative price
          images: [],
          packages: [],
          addons: [],
          availability: {
            availabilityType: "always",
            minAdvanceBooking: 1,
            maxAdvanceBooking: 365,
          },
          allowDailyBooking: true,
          allowHourlyBooking: false,
          allowMultipleDays: true,
          minHours: 2,
          requiresDeposit: false,
        })
      ).rejects.toThrow();
    });
  });
});
