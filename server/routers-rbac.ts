import { z } from "zod";
import { router, adminProcedure } from "./_core/trpc";
import { PERMISSIONS } from "./_core/permissions";
import { getDb } from "./db";
import { TRPCError } from "@trpc/server";
import { sql } from "drizzle-orm";
import { zLocalizedNumber } from "./_core/localeNumbers";

/**
 * RBAC Admin Router
 *
 * هدفه: يعطيك APIs جاهزة للواجهات (checkbox tree + templates)
 */

export const rbacRouter = router({
  listPermissions: adminProcedure.query(() => {
    // Group by prefix
    const groups: Record<string, string[]> = {};
    for (const p of PERMISSIONS) {
      const [g] = p.split(".");
      if (!groups[g]) groups[g] = [];
      groups[g].push(p);
    }
    Object.values(groups).forEach(arr => arr.sort());
    return {
      all: PERMISSIONS,
      groups,
    };
  }),

  listTemplates: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

    try {
      const tpls = await db.execute(sql`
        SELECT id, name, description, portal, isSystem, createdAt
        FROM rbac_permission_templates
        ORDER BY isSystem DESC, name ASC
      `);
      const rows = (tpls as any)[0] as any[];

      const permsRes = await db.execute(sql`
        SELECT template_id, permission_key
        FROM rbac_template_permissions
      `);
      const permRows = (permsRes as any)[0] as Array<{ template_id: number; permission_key: string }>;

      const byTpl: Record<number, string[]> = {};
      for (const r of permRows || []) {
        if (!byTpl[r.template_id]) byTpl[r.template_id] = [];
        byTpl[r.template_id].push(r.permission_key);
      }
      for (const k of Object.keys(byTpl)) byTpl[Number(k)].sort();

      return rows.map(t => ({
        ...t,
        permissions: byTpl[Number(t.id)] || [],
      }));
    } catch {
      throw new TRPCError({
        code: "FAILED_PRECONDITION",
        message: "RBAC tables not ready. طبق migration 0006_rbac_foundation.sql",
      });
    }
  }),

  applyTemplateToUser: adminProcedure
    .input(z.object({
      userId: zLocalizedNumber(),
      templateId: zLocalizedNumber(),
      // إذا true: يمسح grant overrides القديمة قبل التطبيق
      replaceGrants: z.boolean().default(true),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      // تحقق template
      const tpl = await db.execute(sql`SELECT id FROM rbac_permission_templates WHERE id = ${input.templateId} LIMIT 1`);
      const tplId = Number((tpl as any)[0]?.[0]?.id ?? 0);
      if (!tplId) throw new TRPCError({ code: "NOT_FOUND", message: "Template غير موجود" });

      // جلب permissions
      const perms = await db.execute(sql`
        SELECT permission_key AS k
        FROM rbac_template_permissions
        WHERE template_id = ${tplId}
      `);
      const permRows = (perms as any)[0] as Array<{ k: string }>;
      const keys = (permRows || []).map(r => r.k).filter(Boolean);

      if (input.replaceGrants) {
        await db.execute(sql`
          DELETE FROM rbac_user_permission_overrides
          WHERE user_id = ${input.userId} AND effect = 'grant'
        `);
      }

      for (const k of keys) {
        await db.execute(sql`
          INSERT INTO rbac_user_permission_overrides (user_id, permission_key, effect)
          VALUES (${input.userId}, ${k}, 'grant')
          ON DUPLICATE KEY UPDATE effect = 'grant'
        `);
      }

      return { success: true, applied: keys.length };
    }),
});
