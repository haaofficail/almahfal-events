import { getDb } from "./db";
import { sql } from "drizzle-orm";
import { PERMISSIONS } from "./_core/permissions";

/**
 * Seed default RBAC roles + templates (idempotent)
 */
export async function ensureRbacSeed() {
  const db = await getDb();
  if (!db) return;

  try {
    // check table exists quickly
    await db.execute(sql`SELECT 1 FROM rbac_roles LIMIT 1`);
  } catch {
    // RBAC migrations not applied
    return;
  }

  // Seed roles if empty
  const roleCountRes = await db.execute(sql`SELECT COUNT(*) AS c FROM rbac_roles`);
  const roleCount = Number((roleCountRes as any)[0]?.[0]?.c ?? 0);
  if (roleCount === 0) {
    await db.execute(sql`
      INSERT INTO rbac_roles (name, description, isSystem)
      VALUES
        ('SUPER_ADMIN','Full access across all portals', true),
        ('CORE_ADMIN','Platform admin operations', true),
        ('CORE_MODERATOR','Moderation ops', true),
        ('VENDOR_ADMIN','Vendor portal admin', true),
        ('VENDOR_STAFF','Vendor staff', true),
        ('SOUQ_ADMIN','Marketplace admin', true),
        ('MAHFAL_CUSTOMER','Customer (Mahfal)', true)
    `);
  }

  // Seed templates if empty
  const tplCountRes = await db.execute(sql`SELECT COUNT(*) AS c FROM rbac_permission_templates`);
  const tplCount = Number((tplCountRes as any)[0]?.[0]?.c ?? 0);
  if (tplCount === 0) {
    await db.execute(sql`
      INSERT INTO rbac_permission_templates (name, description, portal, isSystem)
      VALUES
        ('SUPER_ADMIN','Full access (dev)', 'all', true),
        ('VENDOR_ADMIN','Full vendor management', 'vendor', true),
        ('SOUQ_ADMIN','Marketplace moderation + management', 'souq', true),
        ('MAHFAL_CUSTOMER','Customer abilities', 'mahfal', true)
    `);
  }

  // Seed template permissions (idempotent insert-ignore)
  // NOTE: MySQL safe insert ignore pattern
  const getTplId = async (name: string): Promise<number | null> => {
    const r = await db.execute(sql`SELECT id FROM rbac_permission_templates WHERE name = ${name} LIMIT 1`);
    return Number((r as any)[0]?.[0]?.id ?? 0) || null;
  };

  const superTpl = await getTplId('SUPER_ADMIN');
  if (superTpl) {
    for (const p of PERMISSIONS) {
      await db.execute(sql`
        INSERT IGNORE INTO rbac_template_permissions (template_id, permission_key)
        VALUES (${superTpl}, ${p})
      `);
    }
  }

  const vendorTpl = await getTplId('VENDOR_ADMIN');
  if (vendorTpl) {
    const vendorPerms = [
      'vendor.portal.access',
      'vendor.facilities.manage',
      'vendor.services.manage',
      'vendor.bookings.manage',
      'vendor.employees.manage',
      'market.offers.read',
      'market.offers.write',
    ];
    for (const p of vendorPerms) {
      await db.execute(sql`
        INSERT IGNORE INTO rbac_template_permissions (template_id, permission_key)
        VALUES (${vendorTpl}, ${p})
      `);
    }
  }

  const souqTpl = await getTplId('SOUQ_ADMIN');
  if (souqTpl) {
    const perms = [
      'core.moderator',
      'market.facilities.moderate',
      'market.reviews.moderate',
      'market.offers.read',
      'market.offers.write',
    ];
    for (const p of perms) {
      await db.execute(sql`
        INSERT IGNORE INTO rbac_template_permissions (template_id, permission_key)
        VALUES (${souqTpl}, ${p})
      `);
    }
  }

  const mahfalTpl = await getTplId('MAHFAL_CUSTOMER');
  if (mahfalTpl) {
    const perms = [
      'market.offers.read',
      'mahfal.events.manage',
      'mahfal.tasks.manage',
      'mahfal.messages.manage',
    ];
    for (const p of perms) {
      await db.execute(sql`
        INSERT IGNORE INTO rbac_template_permissions (template_id, permission_key)
        VALUES (${mahfalTpl}, ${p})
      `);
    }
  }
}
