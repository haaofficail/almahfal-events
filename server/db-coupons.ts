import { eq, and, gte, lte, sql, inArray } from "drizzle-orm";
import { getDb } from "./db";
import { coupons, couponUsage, type Coupon, type InsertCoupon, type CouponUsage } from "../drizzle/schema";

/**
 * Get all coupons (admin)
 */
export async function getAllCoupons() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db
    .select()
    .from(coupons)
    .orderBy(sql`${coupons.createdAt} DESC`);
}

/**
 * Get active coupons only
 */
export async function getActiveCoupons() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const now = new Date();
  
  return await db
    .select()
    .from(coupons)
    .where(
      and(
        eq(coupons.isActive, true),
        lte(coupons.validFrom, now),
        gte(coupons.validUntil, now)
      )
    );
}

/**
 * Get coupon by code
 */
export async function getCouponByCode(code: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const [coupon] = await db
    .select()
    .from(coupons)
    .where(eq(coupons.code, code.toUpperCase()));
  
  return coupon;
}

/**
 * Get coupon by ID
 */
export async function getCouponById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const [coupon] = await db
    .select()
    .from(coupons)
    .where(eq(coupons.id, id));
  
  return coupon;
}

/**
 * Create new coupon
 */
export async function createCoupon(data: InsertCoupon) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Ensure code is uppercase
  const couponData = {
    ...data,
    code: data.code.toUpperCase(),
  };
  
  const [result] = await db.insert(coupons).values(couponData);
  const newId = Number((result as any)?.insertId ?? (result as any)?.id ?? (Array.isArray(result) ? (result as any)[0]?.id : undefined));
  if (!newId) {
    throw new Error("Failed to create coupon");
  }
  return await getCouponById(newId);
}

/**
 * Update coupon
 */
export async function updateCoupon(id: number, data: Partial<InsertCoupon>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // If code is being updated, make it uppercase
  const updateData = data.code 
    ? { ...data, code: data.code.toUpperCase() }
    : data;
  
  await db
    .update(coupons)
    .set(updateData)
    .where(eq(coupons.id, id));
  
  return await getCouponById(id);
}

/**
 * Delete coupon
 */
export async function deleteCoupon(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(coupons).where(eq(coupons.id, id));
  return true;
}

/**
 * Toggle coupon active status
 */
export async function toggleCouponStatus(id: number, isActive: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(coupons)
    .set({ isActive })
    .where(eq(coupons.id, id));
  
  return await getCouponById(id);
}

/**
 * Validate coupon for a booking
 */
export async function validateCoupon(
  code: string,
  userId: number,
  serviceId: number,
  categoryId: number,
  orderAmount: number
): Promise<{ valid: boolean; message?: string; coupon?: Coupon }> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const coupon = await getCouponByCode(code);
  
  if (!coupon) {
    return { valid: false, message: "الكوبون غير موجود" };
  }
  
  // Check if active
  if (!coupon.isActive) {
    return { valid: false, message: "الكوبون غير نشط" };
  }
  
  // Check date validity
  const now = new Date();
  if (now < coupon.validFrom) {
    return { valid: false, message: "الكوبون لم يبدأ بعد" };
  }
  if (now > coupon.validUntil) {
    return { valid: false, message: "الكوبون منتهي الصلاحية" };
  }
  
  // Check usage limit
  if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
    return { valid: false, message: "تم استنفاد عدد مرات استخدام الكوبون" };
  }
  
  // Check per-user limit
  const userUsageCount = await db
    .select({ count: sql<number>`count(*)` })
    .from(couponUsage)
    .where(
      and(
        eq(couponUsage.couponId, coupon.id),
        eq(couponUsage.userId, userId)
      )
    );
  
  if (coupon.perUserLimit && userUsageCount[0]?.count >= coupon.perUserLimit) {
    return { valid: false, message: "لقد استخدمت هذا الكوبون الحد الأقصى من المرات" };
  }
  
  // Check minimum order amount
  if (orderAmount < Number(coupon.minOrderAmount)) {
    return { 
      valid: false, 
      message: `الحد الأدنى للطلب ${coupon.minOrderAmount} ريال` 
    };
  }
  
  // Check applicable categories
  if (coupon.applicableCategories && coupon.applicableCategories.length > 0) {
    if (!coupon.applicableCategories.includes(categoryId)) {
      return { valid: false, message: "الكوبون غير صالح لهذه الفئة" };
    }
  }
  
  // Check applicable services
  if (coupon.applicableServices && coupon.applicableServices.length > 0) {
    if (!coupon.applicableServices.includes(serviceId)) {
      return { valid: false, message: "الكوبون غير صالح لهذه الخدمة" };
    }
  }
  
  return { valid: true, coupon };
}

/**
 * Calculate discount amount
 */
export function calculateDiscount(coupon: Coupon, orderAmount: number): number {
  let discount = 0;
  
  if (coupon.discountType === "percentage") {
    discount = (orderAmount * Number(coupon.discountValue)) / 100;
    
    // Apply max discount limit if set
    if (coupon.maxDiscountAmount) {
      discount = Math.min(discount, Number(coupon.maxDiscountAmount));
    }
  } else {
    // Fixed amount
    discount = Number(coupon.discountValue);
  }
  
  // Discount cannot exceed order amount
  return Math.min(discount, orderAmount);
}

/**
 * Record coupon usage
 */
export async function recordCouponUsage(
  couponId: number,
  userId: number,
  bookingId: number,
  discountAmount: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Insert usage record
  await db.insert(couponUsage).values({
    couponId,
    userId,
    bookingId,
    discountAmount: discountAmount.toString(),
  });
  
  // Increment usage count
  await db
    .update(coupons)
    .set({ usageCount: sql`${coupons.usageCount} + 1` })
    .where(eq(coupons.id, couponId));
  
  return true;
}

/**
 * Get coupon usage history
 */
export async function getCouponUsageHistory(couponId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db
    .select({
      id: couponUsage.id,
      userId: couponUsage.userId,
      bookingId: couponUsage.bookingId,
      discountAmount: couponUsage.discountAmount,
      createdAt: couponUsage.createdAt,
    })
    .from(couponUsage)
    .where(eq(couponUsage.couponId, couponId))
    .orderBy(sql`${couponUsage.createdAt} DESC`);
}

/**
 * Get coupon usage statistics
 */
export async function getCouponStats(couponId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const stats = await db
    .select({
      totalUsage: sql<number>`count(*)`,
      totalDiscount: sql<number>`sum(${couponUsage.discountAmount})`,
      uniqueUsers: sql<number>`count(distinct ${couponUsage.userId})`,
    })
    .from(couponUsage)
    .where(eq(couponUsage.couponId, couponId));
  
  return stats[0] || { totalUsage: 0, totalDiscount: 0, uniqueUsers: 0 };
}

/**
 * Get all coupon usage statistics (admin dashboard)
 */
export async function getAllCouponsStats() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db
    .select({
      couponId: coupons.id,
      code: coupons.code,
      description: coupons.description,
      discountType: coupons.discountType,
      discountValue: coupons.discountValue,
      usageCount: coupons.usageCount,
      usageLimit: coupons.usageLimit,
      isActive: coupons.isActive,
      validFrom: coupons.validFrom,
      validUntil: coupons.validUntil,
      totalDiscount: sql<number>`COALESCE(SUM(${couponUsage.discountAmount}), 0)`,
      uniqueUsers: sql<number>`COUNT(DISTINCT ${couponUsage.userId})`,
    })
    .from(coupons)
    .leftJoin(couponUsage, eq(coupons.id, couponUsage.couponId))
    .groupBy(coupons.id)
    .orderBy(sql`${coupons.createdAt} DESC`);
}
