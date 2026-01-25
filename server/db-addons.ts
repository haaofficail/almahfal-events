import { eq, and, desc } from "drizzle-orm";
import { getDb } from "./db";
import { serviceAddons, bookingAddons, InsertServiceAddon, InsertBookingAddon } from "../drizzle/schema";

/**
 * Get all add-ons for a service
 */
export async function getServiceAddons(serviceId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(serviceAddons)
    .where(eq(serviceAddons.serviceId, serviceId))
    .orderBy(serviceAddons.displayOrder, serviceAddons.id);
}

/**
 * Get available add-ons for a service
 */
export async function getAvailableAddons(serviceId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(serviceAddons)
    .where(
      and(
        eq(serviceAddons.serviceId, serviceId),
        eq(serviceAddons.isAvailable, true)
      )
    )
    .orderBy(serviceAddons.displayOrder, serviceAddons.id);
}

/**
 * Get add-on by ID
 */
export async function getAddonById(addonId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const [addon] = await db
    .select()
    .from(serviceAddons)
    .where(eq(serviceAddons.id, addonId))
    .limit(1);

  return addon;
}

/**
 * Create a new add-on
 */
export async function createAddon(data: InsertServiceAddon) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(serviceAddons).values(data);
}

/**
 * Update an add-on
 */
export async function updateAddon(addonId: number, data: Partial<InsertServiceAddon>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .update(serviceAddons)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(serviceAddons.id, addonId));
}

/**
 * Delete an add-on
 */
export async function deleteAddon(addonId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .delete(serviceAddons)
    .where(eq(serviceAddons.id, addonId));
}

/**
 * Get add-ons for a booking
 */
export async function getBookingAddons(bookingId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select({
      id: bookingAddons.id,
      bookingId: bookingAddons.bookingId,
      addonId: bookingAddons.addonId,
      quantity: bookingAddons.quantity,
      price: bookingAddons.price,
      createdAt: bookingAddons.createdAt,
      addonName: serviceAddons.nameAr,
      addonDescription: serviceAddons.description,
    })
    .from(bookingAddons)
    .innerJoin(serviceAddons, eq(bookingAddons.addonId, serviceAddons.id))
    .where(eq(bookingAddons.bookingId, bookingId));

  return result;
}

/**
 * Add add-ons to a booking
 */
export async function addBookingAddons(bookingId: number, addons: Array<{ addonId: number; quantity: number }>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Get addon prices
  const addonData = await Promise.all(
    addons.map(async (addon) => {
      const addonInfo = await getAddonById(addon.addonId);
      if (!addonInfo) {
        throw new Error(`Add-on ${addon.addonId} not found`);
      }
      return {
        bookingId,
        addonId: addon.addonId,
        quantity: addon.quantity,
        price: addonInfo.price,
      };
    })
  );

  return await db.insert(bookingAddons).values(addonData);
}

/**
 * Calculate total price for add-ons
 */
export async function calculateAddonsTotal(addonSelections: Array<{ addonId: number; quantity: number }>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  let total = 0;

  for (const selection of addonSelections) {
    const addon = await getAddonById(selection.addonId);
    if (addon && addon.isAvailable) {
      total += Number(addon.price) * selection.quantity;
    }
  }

  return total;
}
