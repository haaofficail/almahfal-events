import { describe, expect, it, vi, beforeEach } from "vitest";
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

describe("events.getMyEvents", () => {
  it("returns events with stats for each event", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.events.getMyEvents();

    // يجب أن يرجع events و stats
    expect(result).toHaveProperty("events");
    expect(result).toHaveProperty("stats");
    expect(Array.isArray(result.events)).toBe(true);

    // التحقق من أن stats الإجمالية موجودة
    expect(result.stats).toHaveProperty("total");
    expect(result.stats).toHaveProperty("draft");
    expect(result.stats).toHaveProperty("planning");
    expect(result.stats).toHaveProperty("confirmed");
    expect(result.stats).toHaveProperty("completed");
    expect(result.stats).toHaveProperty("cancelled");

    // إذا كانت هناك مناسبات، التحقق من أن كل مناسبة تحتوي على stats
    if (result.events.length > 0) {
      const firstEvent = result.events[0];
      expect(firstEvent).toHaveProperty("stats");
      expect(firstEvent.stats).toHaveProperty("totalTasks");
      expect(firstEvent.stats).toHaveProperty("completedTasks");
      expect(firstEvent.stats).toHaveProperty("progressPercent");
      expect(firstEvent.stats).toHaveProperty("totalCost");
      expect(typeof firstEvent.stats.totalTasks).toBe("number");
      expect(typeof firstEvent.stats.completedTasks).toBe("number");
      expect(typeof firstEvent.stats.progressPercent).toBe("number");
      expect(typeof firstEvent.stats.totalCost).toBe("number");
      // progressPercent يجب أن يكون بين 0 و 100
      expect(firstEvent.stats.progressPercent).toBeGreaterThanOrEqual(0);
      expect(firstEvent.stats.progressPercent).toBeLessThanOrEqual(100);
    }
  });

  it("returns empty events for non-existent user", async () => {
    const { ctx } = createAuthContext(99999);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.events.getMyEvents();

    expect(result.events).toHaveLength(0);
    expect(result.stats.total).toBe(0);
  });
});

describe("events.getById", () => {
  it("returns event with tasks and stats for valid event", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    // أولاً نجلب المناسبات للحصول على ID حقيقي
    const eventsResult = await caller.events.getMyEvents();
    if (eventsResult.events.length === 0) {
      // لا توجد مناسبات - نتخطى الاختبار
      return;
    }

    const eventId = eventsResult.events[0].id;
    const result = await caller.events.getById({ id: eventId });

    // التحقق من الحقول الأساسية
    expect(result).toHaveProperty("id");
    expect(result).toHaveProperty("name");
    expect(result).toHaveProperty("tasks");
    expect(result).toHaveProperty("stats");
    expect(result).toHaveProperty("bookings");
    expect(result).toHaveProperty("budgetSummary");

    // التحقق من stats
    expect(result.stats).toHaveProperty("totalTasks");
    expect(result.stats).toHaveProperty("completedTasks");
    expect(result.stats).toHaveProperty("progressPercent");
    expect(result.stats).toHaveProperty("totalCost");

    // التحقق من أن tasks مصفوفة
    expect(Array.isArray(result.tasks)).toBe(true);

    // التحقق من أن عدد المهام يتطابق مع stats
    expect(result.tasks.length).toBe(result.stats.totalTasks);

    // التحقق من أن المهام المكتملة <= إجمالي المهام
    expect(result.stats.completedTasks).toBeLessThanOrEqual(result.stats.totalTasks);

    // التحقق من budgetSummary
    expect(result.budgetSummary).toHaveProperty("total");
    expect(result.budgetSummary).toHaveProperty("spent");
    expect(result.budgetSummary).toHaveProperty("remaining");
    expect(result.budgetSummary).toHaveProperty("percentage");
  });

  it("throws NOT_FOUND for non-existent event", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.events.getById({ id: 999999 })
    ).rejects.toThrow();
  });

  it("throws NOT_FOUND when accessing another user's event", async () => {
    const { ctx: ctx1 } = createAuthContext(1);
    const caller1 = appRouter.createCaller(ctx1);

    // جلب مناسبة المستخدم 1
    const eventsResult = await caller1.events.getMyEvents();
    if (eventsResult.events.length === 0) return;

    const eventId = eventsResult.events[0].id;

    // محاولة الوصول بمستخدم آخر
    const { ctx: ctx2 } = createAuthContext(99999);
    const caller2 = appRouter.createCaller(ctx2);

    await expect(
      caller2.events.getById({ id: eventId })
    ).rejects.toThrow();
  });
});
