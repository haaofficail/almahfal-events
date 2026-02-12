import { TRPCError } from "@trpc/server";
import { eq, and } from "drizzle-orm";
import { db } from "../db";
import { organizationMembers } from "../../drizzle/schema";
import type { TrpcContext } from "./context";
import { hasPermission } from "./rbac";

/**
 * Tenant resolution rules (institutional default):
 * - All vendor/admin mutable operations should be scoped to a tenant (orgId).
 * - Super-admin (core.admin) can operate cross-tenant but should still pass orgId.
 */
export function assertOrgContext(ctx: TrpcContext): number {
  if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED", message: "Login required" });
  if (!(ctx as any).orgId) throw new TRPCError({ code: "BAD_REQUEST", message: "Missing org context" });
  return (ctx as any).orgId;
}

export async function assertOrgMember(ctx: TrpcContext, orgId: number): Promise<void> {
  if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED", message: "Login required" });

  // Super admin override
  if (hasPermission(ctx.user, "core.admin")) return;

  const rows = await db
    .select({ id: organizationMembers.id })
    .from(organizationMembers)
    .where(and(eq(organizationMembers.orgId, orgId), eq(organizationMembers.userId, ctx.user.id), eq(organizationMembers.isActive, true)))
    .limit(1);

  if (!rows.length) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Not a member of this organization" });
  }
}
