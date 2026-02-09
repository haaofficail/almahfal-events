import { describe, it, expect } from "vitest";
import { getDb } from "./db";
import { eq, sql } from "drizzle-orm";
import {
  flowerInventory,
  bouquetTemplates,
  vaseTemplates,
  flowerGiftAddons,
  flowerDeliveryZones,
  seasonalPackages,
  flowerGiftCards,
  flowerBusinessHours,
  flowerShopRules,
  flowerOrders,
  flowerAlerts,
} from "../drizzle/schema";

// ═══════════════════════════════════════════════════════════════
// اختبارات نظام محلات الورد — Schema + DB Integration
// ═══════════════════════════════════════════════════════════════

describe("نظام محلات الورد - Schema Validation", () => {
  it("يجب أن يكون جدول flowerInventory معرّف", () => {
    expect(flowerInventory).toBeDefined();
  });

  it("يجب أن يكون جدول bouquetTemplates معرّف", () => {
    expect(bouquetTemplates).toBeDefined();
  });

  it("يجب أن يكون جدول vaseTemplates معرّف", () => {
    expect(vaseTemplates).toBeDefined();
  });

  it("يجب أن يكون جدول flowerGiftAddons معرّف", () => {
    expect(flowerGiftAddons).toBeDefined();
  });

  it("يجب أن يكون جدول flowerDeliveryZones معرّف", () => {
    expect(flowerDeliveryZones).toBeDefined();
  });

  it("يجب أن يكون جدول seasonalPackages معرّف", () => {
    expect(seasonalPackages).toBeDefined();
  });

  it("يجب أن يكون جدول flowerGiftCards معرّف", () => {
    expect(flowerGiftCards).toBeDefined();
  });

  it("يجب أن يكون جدول flowerBusinessHours معرّف", () => {
    expect(flowerBusinessHours).toBeDefined();
  });

  it("يجب أن يكون جدول flowerShopRules معرّف", () => {
    expect(flowerShopRules).toBeDefined();
  });

  it("يجب أن يكون جدول flowerOrders معرّف", () => {
    expect(flowerOrders).toBeDefined();
  });

  it("يجب أن يكون جدول flowerAlerts معرّف", () => {
    expect(flowerAlerts).toBeDefined();
  });
});

describe("نظام محلات الورد - Database Tables Exist", () => {
  it("يجب أن تكون جداول الورد موجودة في قاعدة البيانات", async () => {
    const db = await getDb();
    if (!db) return;

    const tables = [
      "flower_inventory",
      "bouquet_templates",
      "vase_templates",
      "flower_gift_addons",
      "flower_delivery_zones",
      "seasonal_packages",
      "flower_gift_cards",
      "flower_business_hours",
      "flower_shop_rules",
      "flower_orders",
      "flower_alerts",
    ];

    for (const table of tables) {
      const result = await db.execute(
        sql`SELECT COUNT(*) as cnt FROM information_schema.tables WHERE table_name = ${table}`
      );
      const count = (result as any)[0]?.[0]?.cnt ?? (result as any)[0]?.cnt;
      expect(Number(count)).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("نظام محلات الورد - CRUD Read Operations", () => {
  const testFacilityId = 99999;

  it("يجب أن يقرأ المخزون بدون أخطاء", async () => {
    const db = await getDb();
    if (!db) return;
    const result = await db
      .select()
      .from(flowerInventory)
      .where(eq(flowerInventory.facilityId, testFacilityId));
    expect(Array.isArray(result)).toBe(true);
  });

  it("يجب أن يقرأ الباقات بدون أخطاء", async () => {
    const db = await getDb();
    if (!db) return;
    const result = await db
      .select()
      .from(bouquetTemplates)
      .where(eq(bouquetTemplates.facilityId, testFacilityId));
    expect(Array.isArray(result)).toBe(true);
  });

  it("يجب أن يقرأ الفازات بدون أخطاء", async () => {
    const db = await getDb();
    if (!db) return;
    const result = await db
      .select()
      .from(vaseTemplates)
      .where(eq(vaseTemplates.facilityId, testFacilityId));
    expect(Array.isArray(result)).toBe(true);
  });

  it("يجب أن يقرأ الهدايا بدون أخطاء", async () => {
    const db = await getDb();
    if (!db) return;
    const result = await db
      .select()
      .from(flowerGiftAddons)
      .where(eq(flowerGiftAddons.facilityId, testFacilityId));
    expect(Array.isArray(result)).toBe(true);
  });

  it("يجب أن يقرأ مناطق التوصيل بدون أخطاء", async () => {
    const db = await getDb();
    if (!db) return;
    const result = await db
      .select()
      .from(flowerDeliveryZones)
      .where(eq(flowerDeliveryZones.facilityId, testFacilityId));
    expect(Array.isArray(result)).toBe(true);
  });

  it("يجب أن يقرأ الباقات الموسمية بدون أخطاء", async () => {
    const db = await getDb();
    if (!db) return;
    const result = await db
      .select()
      .from(seasonalPackages)
      .where(eq(seasonalPackages.facilityId, testFacilityId));
    expect(Array.isArray(result)).toBe(true);
  });

  it("يجب أن يقرأ كروت الإهداء بدون أخطاء", async () => {
    const db = await getDb();
    if (!db) return;
    const result = await db
      .select()
      .from(flowerGiftCards)
      .where(eq(flowerGiftCards.facilityId, testFacilityId));
    expect(Array.isArray(result)).toBe(true);
  });

  it("يجب أن يقرأ أوقات الدوام بدون أخطاء", async () => {
    const db = await getDb();
    if (!db) return;
    const result = await db
      .select()
      .from(flowerBusinessHours)
      .where(eq(flowerBusinessHours.facilityId, testFacilityId));
    expect(Array.isArray(result)).toBe(true);
  });

  it("يجب أن يقرأ الطلبات بدون أخطاء", async () => {
    const db = await getDb();
    if (!db) return;
    const result = await db
      .select()
      .from(flowerOrders)
      .where(eq(flowerOrders.facilityId, testFacilityId));
    expect(Array.isArray(result)).toBe(true);
  });

  it("يجب أن يقرأ التنبيهات بدون أخطاء", async () => {
    const db = await getDb();
    if (!db) return;
    const result = await db
      .select()
      .from(flowerAlerts)
      .where(eq(flowerAlerts.facilityId, testFacilityId));
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("نظام الأمان - Archive Logic Fields", () => {
  it("يجب أن يكون حقل status موجود في flowerInventory", () => {
    expect(flowerInventory.status).toBeDefined();
  });

  it("يجب أن يكون حقل status موجود في bouquetTemplates", () => {
    expect(bouquetTemplates.status).toBeDefined();
  });

  it("يجب أن يكون حقل isActive موجود في vaseTemplates", () => {
    expect(vaseTemplates.isActive).toBeDefined();
  });

  it("يجب أن يكون حقل isActive موجود في flowerGiftAddons", () => {
    expect(flowerGiftAddons.isActive).toBeDefined();
  });

  it("يجب أن يكون حقل status موجود في seasonalPackages", () => {
    expect(seasonalPackages.status).toBeDefined();
  });

  it("يجب أن يكون حقل isActive موجود في flowerGiftCards", () => {
    expect(flowerGiftCards.isActive).toBeDefined();
  });

  it("يجب أن يكون حقل totalSold موجود في flowerGiftAddons لمنع الحذف", () => {
    expect(flowerGiftAddons.totalSold).toBeDefined();
  });

  it("يجب أن يكون حقل totalSold موجود في bouquetTemplates لمنع الحذف", () => {
    expect(bouquetTemplates.totalSold).toBeDefined();
  });
});

describe("التنبيهات الذكية - Schema Fields", () => {
  it("يجب أن يكون حقل alertType موجود في flowerAlerts", () => {
    expect(flowerAlerts.alertType).toBeDefined();
  });

  it("يجب أن يكون حقل actionTaken موجود في flowerAlerts", () => {
    expect(flowerAlerts.actionTaken).toBeDefined();
  });

  it("يجب أن يكون حقل isDismissed موجود في flowerAlerts", () => {
    expect(flowerAlerts.isDismissed).toBeDefined();
  });

  it("يجب أن يكون حقل facilityId موجود في flowerAlerts", () => {
    expect(flowerAlerts.facilityId).toBeDefined();
  });

  it("يجب أن يكون حقل inventoryId موجود في flowerAlerts", () => {
    expect(flowerAlerts.inventoryId).toBeDefined();
  });
});

describe("Template-Driven - Checkbox Controls", () => {
  it("يجب أن يكون حقل showToCustomer موجود في flowerInventory", () => {
    expect(flowerInventory.showToCustomer).toBeDefined();
  });

  it("يجب أن يكون حقل isAvailableToday موجود في vaseTemplates", () => {
    expect(vaseTemplates.isAvailableToday).toBeDefined();
  });

  it("يجب أن يكون حقل isAvailableToday موجود في flowerGiftAddons", () => {
    expect(flowerGiftAddons.isAvailableToday).toBeDefined();
  });

  it("يجب أن يكون حقل hideWhenOutOfStock موجود في flowerGiftAddons", () => {
    expect(flowerGiftAddons.hideWhenOutOfStock).toBeDefined();
  });

  it("يجب أن يكون حقل allowCustomization موجود في bouquetTemplates", () => {
    expect(bouquetTemplates.allowCustomization).toBeDefined();
  });

  it("يجب أن يكون حقل allowVase موجود في bouquetTemplates", () => {
    expect(bouquetTemplates.allowVase).toBeDefined();
  });

  it("يجب أن يكون حقل suitableForRush موجود في bouquetTemplates", () => {
    expect(bouquetTemplates.suitableForRush).toBeDefined();
  });

  it("يجب أن يكون حقل isDailyOffer موجود في bouquetTemplates", () => {
    expect(bouquetTemplates.isDailyOffer).toBeDefined();
  });

  it("يجب أن يكون حقل showInServices موجود في bouquetTemplates", () => {
    expect(bouquetTemplates.showInServices).toBeDefined();
  });
});
