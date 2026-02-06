import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: userId,
    openId: "sample-user",
    email: "sample@example.com",
    name: "Sample User",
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
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };

  return { ctx };
}

// Helper to get a valid event ID for user 1
async function getFirstEventId(ctx: TrpcContext): Promise<number | null> {
  const caller = appRouter.createCaller(ctx);
  const result = await caller.events.getMyEvents();
  if (result.events.length === 0) return null;
  return result.events[0].id;
}

describe("events.getEventGuests", () => {
  it("returns guests array for a valid event", async () => {
    const { ctx } = createAuthContext(1);
    const eventId = await getFirstEventId(ctx);
    if (!eventId) return;

    const caller = appRouter.createCaller(ctx);
    const result = await caller.events.getEventGuests({ eventId });

    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      const guest = result[0];
      expect(guest).toHaveProperty("id");
      expect(guest).toHaveProperty("name");
      expect(guest).toHaveProperty("status");
      expect(["confirmed", "pending", "declined", "maybe"]).toContain(guest.status);
    }
  });

  it("returns empty array for non-existent event", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);
    const result = await caller.events.getEventGuests({ eventId: 999999 });
    expect(Array.isArray(result)).toBe(true);
    expect(result).toHaveLength(0);
  });
});

describe("events.getEventBudget", () => {
  it("returns budget items for a valid event", async () => {
    const { ctx } = createAuthContext(1);
    const eventId = await getFirstEventId(ctx);
    if (!eventId) return;

    const caller = appRouter.createCaller(ctx);
    const result = await caller.events.getEventBudget({ eventId });

    // Budget returns flat structure with totalBudget, totalEstimated, totalPaid, remaining, categories, items
    expect(result).toHaveProperty("totalBudget");
    expect(result).toHaveProperty("totalEstimated");
    expect(result).toHaveProperty("totalPaid");
    expect(result).toHaveProperty("remaining");
    expect(result).toHaveProperty("categories");
    expect(result).toHaveProperty("items");
    expect(typeof result.totalBudget).toBe("number");
    expect(typeof result.totalEstimated).toBe("number");
    expect(typeof result.totalPaid).toBe("number");
    expect(typeof result.remaining).toBe("number");
    expect(Array.isArray(result.items)).toBe(true);
    expect(Array.isArray(result.categories)).toBe(true);

    if (result.items.length > 0) {
      const item = result.items[0];
      expect(item).toHaveProperty("id");
      expect(item).toHaveProperty("title");
      expect(item).toHaveProperty("category");
      expect(item).toHaveProperty("estimatedCost");
    }
  });
});

describe("events.getEventVendors", () => {
  it("returns vendors for a valid event", async () => {
    const { ctx } = createAuthContext(1);
    const eventId = await getFirstEventId(ctx);
    if (!eventId) return;

    const caller = appRouter.createCaller(ctx);
    const result = await caller.events.getEventVendors({ eventId });

    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      const vendor = result[0];
      expect(vendor).toHaveProperty("id");
      expect(vendor).toHaveProperty("vendorName");
      expect(vendor).toHaveProperty("category");
      expect(vendor).toHaveProperty("status");
      // Vendors have bookingId (non-null for mahfal, null for external)
      expect(vendor).toHaveProperty("bookingId");
    }
  });

  it("returns vendors with facility details for mahfal-booked vendors", async () => {
    const { ctx } = createAuthContext(1);
    const eventId = await getFirstEventId(ctx);
    if (!eventId) return;

    const caller = appRouter.createCaller(ctx);
    const result = await caller.events.getEventVendors({ eventId });

    const mahfalVendors = result.filter((v: any) => v.source === "mahfal");
    if (mahfalVendors.length > 0) {
      const vendor = mahfalVendors[0];
      // Mahfal vendors should have facility details
      expect(vendor).toHaveProperty("facilityName");
      expect(vendor).toHaveProperty("facilityPhone");
      expect(vendor).toHaveProperty("facilityEmail");
      expect(vendor).toHaveProperty("facilityPageUrl");
    }
  });
});

describe("events.getEventTimeline", () => {
  it("returns timeline items for a valid event", async () => {
    const { ctx } = createAuthContext(1);
    const eventId = await getFirstEventId(ctx);
    if (!eventId) return;

    const caller = appRouter.createCaller(ctx);
    const result = await caller.events.getEventTimeline({ eventId });

    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      const item = result[0];
      expect(item).toHaveProperty("id");
      expect(item).toHaveProperty("title");
      expect(item).toHaveProperty("time");
    }
  });
});

describe("events.getEventWebsite", () => {
  it("returns website data for a valid event", async () => {
    const { ctx } = createAuthContext(1);
    const eventId = await getFirstEventId(ctx);
    if (!eventId) return;

    const caller = appRouter.createCaller(ctx);
    const result = await caller.events.getEventWebsite({ eventId });

    // May return null if no website exists
    if (result) {
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("eventId");
    }
  });
});
