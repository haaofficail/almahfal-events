import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { services, bookings } from "../../drizzle/schema";
import { hasPermission } from "./rbac";

/**
 * Assert that a given service belongs to the current org context.
 *
 * Institutional rules:
 * - In SaaS mode, all mutable vendor actions must be scoped to orgId.
 * - Super admin (core.admin) bypasses org ownership checks, but should still pass orgId context.
 * - Legacy records: if service.orgId is NULL, allow the owning provider (service.userId === ctx.user.id) as a compatibility bridge.
 */
export async function assertServiceInOrg(params: {
  db: any;
  ctx: { user: { id: number }; orgId: number | null };
  serviceId: number;
}) {
  const { db, ctx, serviceId } = params;

  if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED", message: "Login required" });
  if (!ctx.orgId) throw new TRPCError({ code: "BAD_REQUEST", message: "Missing org context" });

  // Super admin bypass (still requires orgId context)
  if (await hasPermission(ctx.user as any, "core.admin")) return;

  const rows = await db
    .select({ id: services.id, orgId: services.orgId, userId: services.userId })
    .from(services)
    .where(eq(services.id, serviceId))
    .limit(1);

  const svc = rows[0];
  if (!svc) throw new TRPCError({ code: "NOT_FOUND", message: "الخدمة غير موجودة" });

  // Primary SaaS rule
  if (svc.orgId != null) {
    if (svc.orgId !== ctx.orgId) {
      throw new TRPCError({ code: "FORBIDDEN", message: "لا تملك صلاحية الوصول لهذه الخدمة ضمن المنشأة الحالية" });
    }
    return;
  }

  // Legacy bridge (temporary): allow owner userId
  if (svc.userId === ctx.user.id) return;

  throw new TRPCError({ code: "FORBIDDEN", message: "لا تملك صلاحية الوصول لهذه الخدمة" });
}


/**
 * Assert that a given booking belongs to the current org context.
 *
 * Rules:
 * - Vendor/Admin access MUST be org-scoped (ctx.orgId).
 * - core.admin bypasses org ownership check.
 * - Legacy bridge: if booking.orgId is NULL, fall back to service ownership check (service.userId === ctx.user.id)
 *   ONLY temporarily until Pass G removes legacy compatibility.
 */
export async function assertBookingInOrg(params: {
  db: any;
  ctx: { user: { id: number }; orgId: number | null };
  bookingId: number;
}) {
  const { db, ctx, bookingId } = params;

  if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED", message: "Login required" });
  if (!ctx.orgId) throw new TRPCError({ code: "BAD_REQUEST", message: "Missing org context" });

  if (await hasPermission(ctx.user as any, "core.admin")) return;

  const rows = await db
    .select({ id: bookings.id, orgId: (bookings as any).orgId, serviceId: bookings.serviceId, userId: bookings.userId })
    .from(bookings)
    .where(eq(bookings.id, bookingId))
    .limit(1);

  const b = rows[0];
  if (!b) throw new TRPCError({ code: "NOT_FOUND", message: "الحجز غير موجود" });

  if (b.orgId != null) {
    if (b.orgId !== ctx.orgId) {
      throw new TRPCError({ code: "FORBIDDEN", message: "لا تملك صلاحية الوصول لهذا الحجز ضمن المنشأة الحالية" });
    }
    return;
  }

  // Legacy bridge: verify through service ownership
  const svcRows = await db
    .select({ id: services.id, orgId: services.orgId, userId: services.userId })
    .from(services)
    .where(eq(services.id, b.serviceId))
    .limit(1);

  const svc = svcRows[0];
  if (svc?.orgId != null) {
    if (svc.orgId !== ctx.orgId) throw new TRPCError({ code: "FORBIDDEN", message: "لا تملك صلاحية الوصول لهذا الحجز" });
    return;
  }

  if (svc?.userId === ctx.user.id) return;

  throw new TRPCError({ code: "FORBIDDEN", message: "لا تملك صلاحية الوصول لهذا الحجز" });
}
