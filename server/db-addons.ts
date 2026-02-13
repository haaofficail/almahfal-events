import { eq, and, desc, or, isNull } from "drizzle-orm";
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
 * Get all add-ons for a facility
 */
export async function getFacilityAddons(facilityId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(serviceAddons)
    .where(eq(serviceAddons.facilityId, facilityId))
    .orderBy(serviceAddons.displayOrder, serviceAddons.id);
}

/**
 * Get available add-ons for a service (includes facility-level and category-level addons)
 */
export async function getAvailableAddons(serviceId: number, facilityId?: number, categoryId?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Build conditions for service-specific, facility-level, or category-level addons
  const conditions = [
    and(
      eq(serviceAddons.serviceId, serviceId),
      eq(serviceAddons.isAvailable, true)
    )
  ];

  // Add facility-level addons (where serviceId is null but facilityId matches)
  if (facilityId) {
    conditions.push(
      and(
        isNull(serviceAddons.serviceId),
        eq(serviceAddons.facilityId, facilityId),
        eq(serviceAddons.isAvailable, true)
      )
    );
  }

  // Add category-level addons
  if (categoryId) {
    conditions.push(
      and(
        isNull(serviceAddons.serviceId),
        eq(serviceAddons.categoryId, categoryId),
        eq(serviceAddons.isAvailable, true)
      )
    );
  }

  return await db
    .select()
    .from(serviceAddons)
    .where(or(...conditions))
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

  return await db.insert(serviceAddons).values({
    isAvailable: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...data,
  });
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
      unitPrice: bookingAddons.unitPrice,
      totalPrice: bookingAddons.totalPrice,
      price: bookingAddons.price,
      notes: bookingAddons.notes,
      createdAt: bookingAddons.createdAt,
      addonName: serviceAddons.name,
      addonNameAr: serviceAddons.nameAr,
      addonDescription: serviceAddons.description,
      pricingType: serviceAddons.pricingType,
    })
    .from(bookingAddons)
    .innerJoin(serviceAddons, eq(bookingAddons.addonId, serviceAddons.id))
    .where(eq(bookingAddons.bookingId, bookingId));

  return result;
}

/**
 * Add add-ons to a booking with proper pricing calculation
 */
export async function addBookingAddons(
  bookingId: number, 
  addons: Array<{ addonId: number; quantity: number; notes?: string }>,
  bookingDays: number = 1
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Get addon prices and calculate totals
  const addonData = await Promise.all(
    addons.map(async (addon) => {
      const addonInfo = await getAddonById(addon.addonId);
      if (!addonInfo) {
        throw new Error(`Add-on ${addon.addonId} not found`);
      }
      
      const unitPrice = Number(addonInfo.price);
      let totalPrice: number;
      
      // Calculate based on pricing type
      switch (addonInfo.pricingType) {
        case 'per_unit':
          totalPrice = unitPrice * addon.quantity;
          break;
        case 'per_day':
          totalPrice = unitPrice * addon.quantity * bookingDays;
          break;
        case 'flat':
        default:
          totalPrice = unitPrice * addon.quantity;
          break;
      }
      
      return {
        bookingId,
        addonId: addon.addonId,
        quantity: addon.quantity,
        unitPrice: unitPrice.toFixed(2),
        totalPrice: totalPrice.toFixed(2),
        price: unitPrice.toFixed(2), // للتوافق مع الحقل القديم
        notes: addon.notes || null,
      };
    })
  );

  return await db.insert(bookingAddons).values(addonData);
}

/**
 * Calculate total price for add-ons with support for different pricing types
 */
export async function calculateAddonsTotal(
  addonSelections: Array<{ addonId: number; quantity: number }>,
  bookingDays: number = 1
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  let total = 0;

  for (const selection of addonSelections) {
    const addon = await getAddonById(selection.addonId);
    if (addon && addon.isAvailable) {
      const unitPrice = Number(addon.price);
      
      switch (addon.pricingType) {
        case 'per_unit':
          total += unitPrice * selection.quantity;
          break;
        case 'per_day':
          total += unitPrice * selection.quantity * bookingDays;
          break;
        case 'flat':
        default:
          total += unitPrice * selection.quantity;
          break;
      }
    }
  }

  return total;
}

/**
 * Validate addon quantity against min/max limits
 */
export async function validateAddonQuantity(addonId: number, quantity: number): Promise<{ valid: boolean; error?: string }> {
  const addon = await getAddonById(addonId);
  if (!addon) {
    return { valid: false, error: 'الإضافة غير موجودة' };
  }
  
  if (!addon.isAvailable) {
    return { valid: false, error: 'الإضافة غير متاحة حالياً' };
  }
  
  if (quantity < addon.minQty) {
    return { valid: false, error: `الحد الأدنى للكمية هو ${addon.minQty}` };
  }
  
  if (quantity > addon.maxQty) {
    return { valid: false, error: `الحد الأقصى للكمية هو ${addon.maxQty}` };
  }
  
  return { valid: true };
}

/**
 * Get addon pricing breakdown for display
 */
export async function getAddonPricingBreakdown(
  addonId: number, 
  quantity: number, 
  bookingDays: number = 1
): Promise<{
  unitPrice: number;
  quantity: number;
  days: number;
  totalPrice: number;
  pricingType: string;
  displayText: string;
}> {
  const addon = await getAddonById(addonId);
  if (!addon) {
    throw new Error('الإضافة غير موجودة');
  }
  
  const unitPrice = Number(addon.price);
  let totalPrice: number;
  let displayText: string;
  
  switch (addon.pricingType) {
    case 'per_unit':
      totalPrice = unitPrice * quantity;
      displayText = `${unitPrice} ر.س × ${quantity} = ${totalPrice} ر.س`;
      break;
    case 'per_day':
      totalPrice = unitPrice * quantity * bookingDays;
      displayText = `${unitPrice} ر.س × ${quantity} × ${bookingDays} يوم = ${totalPrice} ر.س`;
      break;
    case 'flat':
    default:
      totalPrice = unitPrice * quantity;
      displayText = `${unitPrice} ر.س × ${quantity} = ${totalPrice} ر.س`;
      break;
  }
  
  return {
    unitPrice,
    quantity,
    days: bookingDays,
    totalPrice,
    pricingType: addon.pricingType,
    displayText,
  };
}
