/**
 * Organizations Router - Multi-tenant SaaS foundation
 */

import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "./_core/trpc";
import { adminProcedure } from "./_core/procedures";
import { assertPermission } from "./_core/rbac";
import { getDb } from "./db";
import { organizations, organizationMembers, users } from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";
import { extractIpFromRequest, logCriticalAudit } from "./security-audit";

function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export const organizationsRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(2),
        slug: z.string().min(2).max(80).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });

      const slug = (input.slug ?? slugify(input.name)).trim();
      if (!slug) throw new TRPCError({ code: "BAD_REQUEST", message: "slug غير صالح" });

      const existing = await db.select({ id: organizations.id }).from(organizations).where(eq(organizations.slug, slug)).limit(1);
      if (existing.length) {
        throw new TRPCError({ code: "CONFLICT", message: "slug مستخدم مسبقًا" });
      }

      const [org] = await db
        .insert(organizations)
        .values({
          name: input.name,
          slug,
          ownerUserId: ctx.user.id,
          isActive: true,
        })
        .$returningId();

      await db.insert(organizationMembers).values({
        orgId: org.id,
        userId: ctx.user.id,
        memberRole: "owner",
        isActive: true,
      });

      // set as current org for user
      await db.update(users).set({ currentOrgId: org.id }).where(eq(users.id, ctx.user.id));

      await logCriticalAudit({
        organizationId: org.id,
        actorId: ctx.user.id,
        action: "organization_created",
        entityType: "organization",
        entityId: org.id,
        ipAddress: extractIpFromRequest(ctx.req),
      });

      return { id: org.id, slug, success: true };
    }),

  listMine: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });

    const rows = await db
      .select({
        orgId: organizationMembers.orgId,
        memberRole: organizationMembers.memberRole,
        orgName: organizations.name,
        orgSlug: organizations.slug,
        isActive: organizations.isActive,
        createdAt: organizations.createdAt,
      })
      .from(organizationMembers)
      .innerJoin(organizations, eq(organizations.id, organizationMembers.orgId))
      .where(and(eq(organizationMembers.userId, ctx.user.id), eq(organizationMembers.isActive, true)))
      .orderBy(desc(organizations.createdAt));

    return {
      currentOrgId: (ctx.user as any).currentOrgId ?? null,
      organizations: rows,
    };
  }),

  switchCurrent: protectedProcedure
    .input(z.object({ orgId: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });

      const member = await db
        .select({ id: organizationMembers.id })
        .from(organizationMembers)
        .where(and(eq(organizationMembers.orgId, input.orgId), eq(organizationMembers.userId, ctx.user.id), eq(organizationMembers.isActive, true)))
        .limit(1);

      if (!member.length) {
        // Allow core admin override (RBAC-first)
        await assertPermission(ctx.user, "core.admin");
      }

      await db.update(users).set({ currentOrgId: input.orgId }).where(eq(users.id, ctx.user.id));
      return { success: true };
    }),

  // Support endpoint: list all orgs (core.admin)
  listAll: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
    const rows = await db.select().from(organizations).orderBy(desc(organizations.createdAt));
    return rows;
  }),

  // Minimal admin listing (support/debug)
  adminListAll: adminProcedure
    .input(z.object({ limit: z.number().int().min(1).max(200).default(50) }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });

      const rows = await db
        .select({ id: organizations.id, name: organizations.name, slug: organizations.slug, isActive: organizations.isActive, createdAt: organizations.createdAt })
        .from(organizations)
        .orderBy(desc(organizations.createdAt))
        .limit(input.limit);

      return { organizations: rows };
    }),
});
