import { eq, and, desc, asc, sql, lte, gte, isNull, ne } from "drizzle-orm";
import { getDb } from "./db";
import {
  flowerInventory, bouquetTemplates, vaseTemplates,
  flowerGiftAddons, seasonalPackages, flowerDeliveryZones,
  flowerGiftCards, flowerBusinessHours, flowerShopRules,
  flowerOrders, flowerAlerts,
  type InsertFlowerInventory, type InsertBouquetTemplate,
  type InsertVaseTemplate, type InsertFlowerGiftAddon,
  type InsertSeasonalPackage, type InsertFlowerDeliveryZone,
  type InsertFlowerGiftCard, type InsertFlowerBusinessHours,
  type InsertFlowerShopRules, type InsertFlowerOrder,
} from "../drizzle/schema";

async function db() {
  const d = await getDb();
  if (!d) throw new Error("Database not available");
  return d;
}

// ═══════════════════════════════════════════════════════════════
// مخزون الورد (Flower Inventory)
// ═══════════════════════════════════════════════════════════════

export async function getFlowerInventory(facilityId: number) {
  const d = await db();
  return d.select().from(flowerInventory)
    .where(and(
      eq(flowerInventory.facilityId, facilityId),
      ne(flowerInventory.status, "archived")
    ))
    .orderBy(desc(flowerInventory.createdAt));
}

export async function getFlowerById(id: number) {
  const d = await db();
  const [flower] = await d.select().from(flowerInventory).where(eq(flowerInventory.id, id));
  return flower;
}

export async function createFlower(data: InsertFlowerInventory) {
  const d = await db();
  const [result] = await d.insert(flowerInventory).values(data);
  return result;
}

export async function updateFlower(id: number, data: Partial<InsertFlowerInventory>) {
  const d = await db();
  await d.update(flowerInventory).set(data).where(eq(flowerInventory.id, id));
}

export async function archiveFlower(id: number) {
  const d = await db();
  await d.update(flowerInventory).set({ status: "archived" }).where(eq(flowerInventory.id, id));
}

export async function deleteFlowerIfUnsold(id: number) {
  const d = await db();
  const [order] = await d.select({ id: flowerOrders.id }).from(flowerOrders)
    .where(sql`JSON_CONTAINS(${flowerOrders.orderSnapshot}, JSON_QUOTE(CAST(${id} AS CHAR)), '$.inventoryIds')`)
    .limit(1);
  if (order) return { success: false, reason: "used_in_order" };
  await d.delete(flowerInventory).where(eq(flowerInventory.id, id));
  return { success: true };
}

// ═══════════════════════════════════════════════════════════════
// الباقات (Bouquet Templates)
// ═══════════════════════════════════════════════════════════════

export async function getBouquetTemplates(facilityId: number) {
  const d = await db();
  return d.select().from(bouquetTemplates)
    .where(and(
      eq(bouquetTemplates.facilityId, facilityId),
      ne(bouquetTemplates.status, "archived")
    ))
    .orderBy(asc(bouquetTemplates.displayOrder));
}

export async function getBouquetById(id: number) {
  const d = await db();
  const [bouquet] = await d.select().from(bouquetTemplates).where(eq(bouquetTemplates.id, id));
  return bouquet;
}

export async function createBouquet(data: InsertBouquetTemplate) {
  const d = await db();
  const [result] = await d.insert(bouquetTemplates).values(data);
  return result;
}

export async function updateBouquet(id: number, data: Partial<InsertBouquetTemplate>) {
  const d = await db();
  await d.update(bouquetTemplates).set(data).where(eq(bouquetTemplates.id, id));
}

export async function archiveBouquet(id: number) {
  const d = await db();
  const [bouquet] = await d.select().from(bouquetTemplates).where(eq(bouquetTemplates.id, id));
  if (bouquet && bouquet.totalSold > 0) {
    await d.update(bouquetTemplates).set({ status: "archived" }).where(eq(bouquetTemplates.id, id));
    return { success: true, archived: true };
  }
  await d.delete(bouquetTemplates).where(eq(bouquetTemplates.id, id));
  return { success: true, archived: false };
}

export async function getPublishedBouquets(facilityId: number) {
  const d = await db();
  return d.select().from(bouquetTemplates)
    .where(and(
      eq(bouquetTemplates.facilityId, facilityId),
      eq(bouquetTemplates.status, "published"),
      eq(bouquetTemplates.isActive, true)
    ))
    .orderBy(asc(bouquetTemplates.displayOrder));
}

export async function getDailyOfferBouquets(facilityId: number) {
  const d = await db();
  return d.select().from(bouquetTemplates)
    .where(and(
      eq(bouquetTemplates.facilityId, facilityId),
      eq(bouquetTemplates.isDailyOffer, true),
      eq(bouquetTemplates.isActive, true),
      eq(bouquetTemplates.status, "published")
    ));
}

// ═══════════════════════════════════════════════════════════════
// الفازات (Vase Templates)
// ═══════════════════════════════════════════════════════════════

export async function getVaseTemplates(facilityId: number) {
  const d = await db();
  return d.select().from(vaseTemplates)
    .where(and(
      eq(vaseTemplates.facilityId, facilityId),
      ne(vaseTemplates.status, "archived")
    ));
}

export async function createVase(data: InsertVaseTemplate) {
  const d = await db();
  const [result] = await d.insert(vaseTemplates).values(data);
  return result;
}

export async function updateVase(id: number, data: Partial<InsertVaseTemplate>) {
  const d = await db();
  await d.update(vaseTemplates).set(data).where(eq(vaseTemplates.id, id));
}

export async function archiveVase(id: number) {
  const d = await db();
  const [vase] = await d.select().from(vaseTemplates).where(eq(vaseTemplates.id, id));
  if (vase && vase.totalSold > 0) {
    await d.update(vaseTemplates).set({ status: "archived" }).where(eq(vaseTemplates.id, id));
    return { success: true, archived: true };
  }
  await d.delete(vaseTemplates).where(eq(vaseTemplates.id, id));
  return { success: true, archived: false };
}

export async function getAvailableVases(facilityId: number) {
  const d = await db();
  return d.select().from(vaseTemplates)
    .where(and(
      eq(vaseTemplates.facilityId, facilityId),
      eq(vaseTemplates.isAvailableToday, true),
      eq(vaseTemplates.isActive, true),
      eq(vaseTemplates.status, "published")
    ));
}

// ═══════════════════════════════════════════════════════════════
// الهدايا (Gift Addons)
// ═══════════════════════════════════════════════════════════════

export async function getGiftAddons(facilityId: number) {
  const d = await db();
  return d.select().from(flowerGiftAddons)
    .where(and(
      eq(flowerGiftAddons.facilityId, facilityId),
      ne(flowerGiftAddons.status, "archived")
    ))
    .orderBy(asc(flowerGiftAddons.displayOrder));
}

export async function createGiftAddon(data: InsertFlowerGiftAddon) {
  const d = await db();
  const [result] = await d.insert(flowerGiftAddons).values(data);
  return result;
}

export async function updateGiftAddon(id: number, data: Partial<InsertFlowerGiftAddon>) {
  const d = await db();
  await d.update(flowerGiftAddons).set(data).where(eq(flowerGiftAddons.id, id));
}

export async function archiveGiftAddon(id: number) {
  const d = await db();
  const [addon] = await d.select().from(flowerGiftAddons).where(eq(flowerGiftAddons.id, id));
  if (addon && addon.totalSold > 0) {
    await d.update(flowerGiftAddons).set({ status: "archived" }).where(eq(flowerGiftAddons.id, id));
    return { success: true, archived: true };
  }
  await d.delete(flowerGiftAddons).where(eq(flowerGiftAddons.id, id));
  return { success: true, archived: false };
}

export async function getAvailableGiftAddons(facilityId: number) {
  const d = await db();
  return d.select().from(flowerGiftAddons)
    .where(and(
      eq(flowerGiftAddons.facilityId, facilityId),
      eq(flowerGiftAddons.isAvailableToday, true),
      eq(flowerGiftAddons.isActive, true),
      eq(flowerGiftAddons.status, "published")
    ))
    .orderBy(asc(flowerGiftAddons.displayOrder));
}

// ═══════════════════════════════════════════════════════════════
// الباقات الموسمية (Seasonal Packages)
// ═══════════════════════════════════════════════════════════════

export async function getSeasonalPackages(facilityId: number) {
  const d = await db();
  return d.select().from(seasonalPackages)
    .where(and(
      eq(seasonalPackages.facilityId, facilityId),
      ne(seasonalPackages.status, "archived")
    ));
}

export async function createSeasonalPackage(data: InsertSeasonalPackage) {
  const d = await db();
  const [result] = await d.insert(seasonalPackages).values(data);
  return result;
}

export async function updateSeasonalPackage(id: number, data: Partial<InsertSeasonalPackage>) {
  const d = await db();
  await d.update(seasonalPackages).set(data).where(eq(seasonalPackages.id, id));
}

export async function archiveSeasonalPackage(id: number) {
  const d = await db();
  const [pkg] = await d.select().from(seasonalPackages).where(eq(seasonalPackages.id, id));
  if (pkg && pkg.totalSold > 0) {
    await d.update(seasonalPackages).set({ status: "archived" }).where(eq(seasonalPackages.id, id));
    return { success: true, archived: true };
  }
  await d.delete(seasonalPackages).where(eq(seasonalPackages.id, id));
  return { success: true, archived: false };
}

export async function getActiveSeasonalPackages(facilityId: number) {
  const d = await db();
  const now = Date.now();
  return d.select().from(seasonalPackages)
    .where(and(
      eq(seasonalPackages.facilityId, facilityId),
      eq(seasonalPackages.isActive, true),
      eq(seasonalPackages.status, "published"),
      lte(seasonalPackages.startDate, now),
      gte(seasonalPackages.endDate, now)
    ));
}

// ═══════════════════════════════════════════════════════════════
// مناطق التوصيل (Delivery Zones)
// ═══════════════════════════════════════════════════════════════

export async function getDeliveryZones(facilityId: number) {
  const d = await db();
  return d.select().from(flowerDeliveryZones)
    .where(eq(flowerDeliveryZones.facilityId, facilityId));
}

export async function createDeliveryZone(data: InsertFlowerDeliveryZone) {
  const d = await db();
  const [result] = await d.insert(flowerDeliveryZones).values(data);
  return result;
}

export async function updateDeliveryZone(id: number, data: Partial<InsertFlowerDeliveryZone>) {
  const d = await db();
  await d.update(flowerDeliveryZones).set(data).where(eq(flowerDeliveryZones.id, id));
}

export async function deleteDeliveryZone(id: number) {
  const d = await db();
  await d.delete(flowerDeliveryZones).where(eq(flowerDeliveryZones.id, id));
}

export async function getActiveDeliveryZones(facilityId: number) {
  const d = await db();
  return d.select().from(flowerDeliveryZones)
    .where(and(
      eq(flowerDeliveryZones.facilityId, facilityId),
      eq(flowerDeliveryZones.isActive, true)
    ));
}

// ═══════════════════════════════════════════════════════════════
// كروت الإهداء (Gift Cards)
// ═══════════════════════════════════════════════════════════════

export async function getFlowerGiftCards(facilityId: number) {
  const d = await db();
  return d.select().from(flowerGiftCards)
    .where(and(
      eq(flowerGiftCards.facilityId, facilityId),
      ne(flowerGiftCards.status, "archived")
    ));
}

export async function createFlowerGiftCard(data: InsertFlowerGiftCard) {
  const d = await db();
  const [result] = await d.insert(flowerGiftCards).values(data);
  return result;
}

export async function updateFlowerGiftCard(id: number, data: Partial<InsertFlowerGiftCard>) {
  const d = await db();
  await d.update(flowerGiftCards).set(data).where(eq(flowerGiftCards.id, id));
}

export async function archiveFlowerGiftCard(id: number) {
  const d = await db();
  await d.update(flowerGiftCards).set({ status: "archived" }).where(eq(flowerGiftCards.id, id));
}

// ═══════════════════════════════════════════════════════════════
// أوقات الدوام (Business Hours)
// ═══════════════════════════════════════════════════════════════

export async function getBusinessHours(facilityId: number) {
  const d = await db();
  return d.select().from(flowerBusinessHours)
    .where(eq(flowerBusinessHours.facilityId, facilityId))
    .orderBy(asc(flowerBusinessHours.dayOfWeek));
}

export async function upsertBusinessHours(facilityId: number, hours: InsertFlowerBusinessHours[]) {
  const d = await db();
  await d.delete(flowerBusinessHours).where(eq(flowerBusinessHours.facilityId, facilityId));
  if (hours.length > 0) {
    await d.insert(flowerBusinessHours).values(hours);
  }
}

// ═══════════════════════════════════════════════════════════════
// قواعد المحل (Shop Rules)
// ═══════════════════════════════════════════════════════════════

export async function getShopRules(facilityId: number) {
  const d = await db();
  const [rules] = await d.select().from(flowerShopRules)
    .where(eq(flowerShopRules.facilityId, facilityId));
  return rules;
}

export async function upsertShopRules(facilityId: number, data: Partial<InsertFlowerShopRules>) {
  const d = await db();
  const existing = await getShopRules(facilityId);
  if (existing) {
    await d.update(flowerShopRules).set(data).where(eq(flowerShopRules.facilityId, facilityId));
  } else {
    await d.insert(flowerShopRules).values({ ...data, facilityId } as InsertFlowerShopRules);
  }
}

// ═══════════════════════════════════════════════════════════════
// الطلبات (Flower Orders)
// ═══════════════════════════════════════════════════════════════

export async function getFlowerOrders(facilityId: number, status?: string) {
  const d = await db();
  const conditions = [eq(flowerOrders.facilityId, facilityId)];
  if (status) {
    conditions.push(eq(flowerOrders.status, status as any));
  }
  return d.select().from(flowerOrders)
    .where(and(...conditions))
    .orderBy(desc(flowerOrders.createdAt));
}

export async function getFlowerOrderById(id: number) {
  const d = await db();
  const [order] = await d.select().from(flowerOrders).where(eq(flowerOrders.id, id));
  return order;
}

export async function createFlowerOrder(data: InsertFlowerOrder) {
  const d = await db();
  const snapshot = { ...data, snapshotAt: Date.now() };
  const [result] = await d.insert(flowerOrders).values({ ...data, orderSnapshot: snapshot });
  
  if (data.bouquetTemplateId) {
    await d.update(bouquetTemplates)
      .set({ totalSold: sql`total_sold + 1` })
      .where(eq(bouquetTemplates.id, data.bouquetTemplateId));
  }
  if (data.vaseTemplateId) {
    await d.update(vaseTemplates)
      .set({ totalSold: sql`vase_total_sold + 1` })
      .where(eq(vaseTemplates.id, data.vaseTemplateId));
  }
  if (data.seasonalPackageId) {
    await d.update(seasonalPackages)
      .set({ totalSold: sql`season_total_sold + 1` })
      .where(eq(seasonalPackages.id, data.seasonalPackageId));
  }
  
  return result;
}

export async function updateFlowerOrderStatus(id: number, status: string, cancelReason?: string) {
  const d = await db();
  const updateData: any = { status };
  if (status === "cancelled") {
    updateData.cancelledAt = new Date();
    updateData.cancelReason = cancelReason;
  }
  await d.update(flowerOrders).set(updateData).where(eq(flowerOrders.id, id));
}

export async function getCustomerFlowerOrders(customerId: number) {
  const d = await db();
  return d.select().from(flowerOrders)
    .where(eq(flowerOrders.customerId, customerId))
    .orderBy(desc(flowerOrders.createdAt));
}

// ═══════════════════════════════════════════════════════════════
// التنبيهات الذكية (Flower Alerts)
// ═══════════════════════════════════════════════════════════════

export async function getFlowerAlerts(facilityId: number) {
  const d = await db();
  return d.select().from(flowerAlerts)
    .where(and(
      eq(flowerAlerts.facilityId, facilityId),
      eq(flowerAlerts.isDismissed, false)
    ))
    .orderBy(desc(flowerAlerts.createdAt));
}

export async function createFlowerAlert(data: { facilityId: number; inventoryId: number; alertType: "warning_24h" | "critical_48h" | "expired"; message: string }) {
  const d = await db();
  await d.insert(flowerAlerts).values(data);
}

export async function updateAlertAction(id: number, action: "none" | "daily_offer" | "discount" | "hidden") {
  const d = await db();
  await d.update(flowerAlerts).set({ actionTaken: action, isRead: true }).where(eq(flowerAlerts.id, id));
}

export async function dismissAlert(id: number) {
  const d = await db();
  await d.update(flowerAlerts).set({ isDismissed: true }).where(eq(flowerAlerts.id, id));
}

// ═══════════════════════════════════════════════════════════════
// فحص عمر الورد وتوليد التنبيهات
// ═══════════════════════════════════════════════════════════════

export async function checkFlowerAges(facilityId: number) {
  const d = await db();
  const flowers = await d.select().from(flowerInventory)
    .where(and(
      eq(flowerInventory.facilityId, facilityId),
      eq(flowerInventory.status, "active")
    ));
  
  const now = Date.now();
  const alerts: { inventoryId: number; alertType: "warning_24h" | "critical_48h" | "expired"; message: string }[] = [];
  
  for (const flower of flowers) {
    const ageHours = (now - Number(flower.receivedAt)) / (1000 * 60 * 60);
    const shelfLife = flower.shelfLifeHours || 72;
    
    if (ageHours >= shelfLife) {
      alerts.push({
        inventoryId: flower.id,
        alertType: "expired",
        message: `${flower.name} (${flower.source}) — انتهى عمره الافتراضي (${Math.floor(ageHours)} ساعة)`
      });
    } else if (ageHours >= 48) {
      alerts.push({
        inventoryId: flower.id,
        alertType: "critical_48h",
        message: `${flower.name} (${flower.source}) — مر عليه أكثر من 48 ساعة`
      });
    } else if (ageHours >= 24) {
      alerts.push({
        inventoryId: flower.id,
        alertType: "warning_24h",
        message: `${flower.name} (${flower.source}) — مر عليه أكثر من 24 ساعة`
      });
    }
  }
  
  for (const alert of alerts) {
    const [existing] = await d.select().from(flowerAlerts)
      .where(and(
        eq(flowerAlerts.facilityId, facilityId),
        eq(flowerAlerts.inventoryId, alert.inventoryId),
        eq(flowerAlerts.alertType, alert.alertType),
        eq(flowerAlerts.isDismissed, false)
      ))
      .limit(1);
    
    if (!existing) {
      await createFlowerAlert({ facilityId, ...alert });
    }
  }
  
  return alerts;
}

// ═══════════════════════════════════════════════════════════════
// عرض اليوم — توليد تلقائي
// ═══════════════════════════════════════════════════════════════

export async function generateDailyOffer(facilityId: number) {
  const d = await db();
  await d.update(bouquetTemplates)
    .set({ isDailyOffer: false })
    .where(and(
      eq(bouquetTemplates.facilityId, facilityId),
      eq(bouquetTemplates.isDailyOffer, true)
    ));
  
  const rules = await getShopRules(facilityId);
  const discount = rules?.dailyOfferDiscountPercent || 20;
  
  const bouquets = await d.select().from(bouquetTemplates)
    .where(and(
      eq(bouquetTemplates.facilityId, facilityId),
      eq(bouquetTemplates.status, "published"),
      eq(bouquetTemplates.isActive, true),
      eq(bouquetTemplates.suitableForRush, true)
    ))
    .limit(3);
  
  for (const bouquet of bouquets) {
    await d.update(bouquetTemplates)
      .set({ isDailyOffer: true })
      .where(eq(bouquetTemplates.id, bouquet.id));
  }
  
  return { updatedCount: bouquets.length, discount };
}

// ═══════════════════════════════════════════════════════════════
// إحصائيات المحل
// ═══════════════════════════════════════════════════════════════

export async function getFlowerShopStats(facilityId: number) {
  const d = await db();
  const [inventoryCount] = await d.select({ count: sql<number>`COUNT(*)` })
    .from(flowerInventory)
    .where(and(eq(flowerInventory.facilityId, facilityId), eq(flowerInventory.status, "active")));
  
  const [bouquetCount] = await d.select({ count: sql<number>`COUNT(*)` })
    .from(bouquetTemplates)
    .where(and(eq(bouquetTemplates.facilityId, facilityId), eq(bouquetTemplates.status, "published")));
  
  const [orderCount] = await d.select({ count: sql<number>`COUNT(*)` })
    .from(flowerOrders)
    .where(eq(flowerOrders.facilityId, facilityId));
  
  const [alertCount] = await d.select({ count: sql<number>`COUNT(*)` })
    .from(flowerAlerts)
    .where(and(eq(flowerAlerts.facilityId, facilityId), eq(flowerAlerts.isDismissed, false)));
  
  return {
    inventoryCount: inventoryCount?.count || 0,
    bouquetCount: bouquetCount?.count || 0,
    orderCount: orderCount?.count || 0,
    alertCount: alertCount?.count || 0,
  };
}
