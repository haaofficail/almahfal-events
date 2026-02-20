import { describe, it, expect, vi, beforeEach } from "vitest";
import { TRPCError } from "@trpc/server";
import { assertBookingInOrg } from "./_core/orgGuards";
import { hasPermission } from "./_core/rbac";

vi.mock("./_core/rbac", () => ({
  hasPermission: vi.fn(),
}));

function createDbWithResponses(responses: Array<any[]>) {
  const queue = [...responses];
  return {
    select: vi.fn(() => ({
      from: vi.fn(() => ({
        where: vi.fn(() => ({
          limit: vi.fn(() => Promise.resolve(queue.shift() ?? [])),
        })),
      })),
    })),
  };
}

describe("orgGuards.assertBookingInOrg", () => {
  beforeEach(() => {
    vi.mocked(hasPermission).mockResolvedValue(false);
  });

  it("يرفض عند غياب org context", async () => {
    const db = createDbWithResponses([]);
    await expect(
      assertBookingInOrg({
        db,
        ctx: { user: { id: 10 }, orgId: null },
        bookingId: 1,
      })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" } as Partial<TRPCError>);
  });

  it("يسمح عندما booking.orgId يطابق ctx.orgId", async () => {
    const db = createDbWithResponses([[{ id: 1, orgId: 100, serviceId: 5, userId: 10 }]]);

    await expect(
      assertBookingInOrg({
        db,
        ctx: { user: { id: 10 }, orgId: 100 },
        bookingId: 1,
      })
    ).resolves.toBeUndefined();
  });

  it("يرفض عندما booking.orgId لا يطابق ctx.orgId", async () => {
    const db = createDbWithResponses([[{ id: 1, orgId: 200, serviceId: 5, userId: 10 }]]);

    await expect(
      assertBookingInOrg({
        db,
        ctx: { user: { id: 10 }, orgId: 100 },
        bookingId: 1,
      })
    ).rejects.toMatchObject({ code: "FORBIDDEN" } as Partial<TRPCError>);
  });

  it("يسمح في legacy bridge إذا service.userId يطابق المستخدم", async () => {
    const db = createDbWithResponses([
      [{ id: 1, orgId: null, serviceId: 5, userId: 77 }],
      [{ id: 5, orgId: null, userId: 77 }],
    ]);

    await expect(
      assertBookingInOrg({
        db,
        ctx: { user: { id: 77 }, orgId: 100 },
        bookingId: 1,
      })
    ).resolves.toBeUndefined();
  });

  it("يرفض في legacy bridge إذا service لا يتبع org ولا المالك", async () => {
    const db = createDbWithResponses([
      [{ id: 1, orgId: null, serviceId: 5, userId: 20 }],
      [{ id: 5, orgId: null, userId: 30 }],
    ]);

    await expect(
      assertBookingInOrg({
        db,
        ctx: { user: { id: 77 }, orgId: 100 },
        bookingId: 1,
      })
    ).rejects.toMatchObject({ code: "FORBIDDEN" } as Partial<TRPCError>);
  });
});
