import { TRPCError } from "@trpc/server";
import type { User } from "../../drizzle/schema";
import { getDb } from "../db";
import { PermissionKey, PERMISSIONS } from "./permissions";
import { sql } from "drizzle-orm";

/**
 * RBAC Runtime
 *
 * - المصدر الأساسي: جداول RBAC (إذا كانت موجودة ومهاجرة)
 * - fallback (مؤقت): تحويل role إلى permissions عشان ما ينكسر النظام قبل ما تفعل الـ migrations
 */

function roleFallback(role: User["role"]): Set<PermissionKey> {
  const set = new Set<PermissionKey>();

  if (role === "admin") {
    // الأدمن = كل شيء (في مرحلة التطوير)
    for (const p of PERMISSIONS) set.add(p);
    return set;
  }

  if (role === "moderator") {
    set.add("core.moderator");
    set.add("market.facilities.moderate");
    set.add("market.reviews.moderate");
    set.add("market.offers.read");
    return set;
  }

  if (role === "provider") {
    set.add("vendor.portal.access");
    set.add("vendor.facilities.manage");
    set.add("vendor.services.manage");
    set.add("vendor.bookings.manage");
    set.add("vendor.employees.manage");
    set.add("market.offers.read");
    set.add("market.offers.write");
    return set;
  }

  // user
  set.add("market.offers.read");
  set.add("mahfal.events.manage");
  set.add("mahfal.tasks.manage");
  set.add("mahfal.messages.manage");
  return set;
}

export type PermissionSet = ReadonlySet<PermissionKey>;

/**
 * محاولة جلب الصلاحيات من DB (RBAC tables)
 * إذا ما كانت الجداول موجودة أو DB غير متاحة: fallback
 */
export async function getUserPermissions(user: User): Promise<PermissionSet> {
  const db = await getDb();
  if (!db) return roleFallback(user.role);

  // إذا ما عندنا userId واضح نرجع fallback (احتياط)
  if (!user.id) return roleFallback(user.role);

  try {
    // نقرأ effective permissions كـ union من:
    // - rbac_user_roles -> rbac_role_permissions
    // - rbac_user_permission_overrides (grant/deny)

    const res = await db.execute(sql`
      SELECT rp.permission_key AS k
      FROM rbac_user_roles ur
      JOIN rbac_role_permissions rp ON rp.role_id = ur.role_id
      WHERE ur.user_id = ${user.id}
      UNION
      SELECT uo.permission_key AS k
      FROM rbac_user_permission_overrides uo
      WHERE uo.user_id = ${user.id} AND uo.effect = 'grant'
    `);

    const rows = (res as any)[0] as Array<{ k: string }>;
    const set = new Set<PermissionKey>();
    for (const r of rows || []) {
      if ((PERMISSIONS as readonly string[]).includes(r.k)) set.add(r.k as PermissionKey);
    }

    // تطبيق denies
    const denyRes = await db.execute(sql`
      SELECT permission_key AS k
      FROM rbac_user_permission_overrides
      WHERE user_id = ${user.id} AND effect = 'deny'
    `);
    const denyRows = (denyRes as any)[0] as Array<{ k: string }>;
    for (const r of denyRows || []) {
      if ((PERMISSIONS as readonly string[]).includes(r.k)) set.delete(r.k as PermissionKey);
    }

    // إذا ما حصلنا شيء (مستخدم ما عليه roles) نرجع fallback عشان ما نكسر UX
    return set.size ? set : roleFallback(user.role);
  } catch {
    // غالباً الجداول ما تهاجرت أو DB ما فيها RBAC بعد
    return roleFallback(user.role);
  }
}

export async function hasPermission(user: User, permission: PermissionKey): Promise<boolean> {
  const set = await getUserPermissions(user);
  return set.has(permission) || set.has("core.admin");
}

export async function assertPermission(user: User, permission: PermissionKey, message?: string) {
  const ok = await hasPermission(user, permission);
  if (!ok) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: message || "ما عندك صلاحية للميزة هذي",
    });
  }
}
