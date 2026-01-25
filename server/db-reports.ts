import { sql, eq, and, gte, lte, desc } from "drizzle-orm";
import { getDb } from "./db";
import { bookings, payments, services, users, coupons, couponUsage } from "../drizzle/schema";

/**
 * Get revenue statistics for a date range
 */
export async function getRevenueStats(startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select({
      totalRevenue: sql<number>`COALESCE(SUM(${bookings.totalPrice}), 0)`,
      totalBookings: sql<number>`COUNT(*)`,
      averageBookingValue: sql<number>`COALESCE(AVG(${bookings.totalPrice}), 0)`,
      totalDiscount: sql<number>`COALESCE(SUM(${bookings.discountAmount}), 0)`,
    })
    .from(bookings)
    .where(
      and(
        gte(bookings.createdAt, startDate),
        lte(bookings.createdAt, endDate)
      )
    );

  return result[0] || {
    totalRevenue: 0,
    totalBookings: 0,
    averageBookingValue: 0,
    totalDiscount: 0,
  };
}

/**
 * Get revenue by status
 */
export async function getRevenueByStatus(startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select({
      status: bookings.status,
      count: sql<number>`COUNT(*)`,
      revenue: sql<number>`COALESCE(SUM(${bookings.totalPrice}), 0)`,
    })
    .from(bookings)
    .where(
      and(
        gte(bookings.createdAt, startDate),
        lte(bookings.createdAt, endDate)
      )
    )
    .groupBy(bookings.status);
}

/**
 * Get daily revenue for chart
 */
export async function getDailyRevenue(startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select({
      date: sql<string>`DATE(${bookings.createdAt})`,
      revenue: sql<number>`COALESCE(SUM(${bookings.totalPrice}), 0)`,
      bookings: sql<number>`COUNT(*)`,
    })
    .from(bookings)
    .where(
      and(
        gte(bookings.createdAt, startDate),
        lte(bookings.createdAt, endDate)
      )
    )
    .groupBy(sql`DATE(${bookings.createdAt})`)
    .orderBy(sql`DATE(${bookings.createdAt})`);
}

/**
 * Get monthly revenue for chart
 */
export async function getMonthlyRevenue(year: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select({
      month: sql<number>`MONTH(${bookings.createdAt})`,
      revenue: sql<number>`COALESCE(SUM(${bookings.totalPrice}), 0)`,
      bookings: sql<number>`COUNT(*)`,
    })
    .from(bookings)
    .where(sql`YEAR(${bookings.createdAt}) = ${year}`)
    .groupBy(sql`MONTH(${bookings.createdAt})`)
    .orderBy(sql`MONTH(${bookings.createdAt})`);
}

/**
 * Get top services by revenue
 */
export async function getTopServicesByRevenue(startDate: Date, endDate: Date, limit: number = 10) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select({
      serviceId: bookings.serviceId,
      serviceName: services.title,
      bookings: sql<number>`COUNT(*)`,
      revenue: sql<number>`COALESCE(SUM(${bookings.totalPrice}), 0)`,
    })
    .from(bookings)
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .where(
      and(
        gte(bookings.createdAt, startDate),
        lte(bookings.createdAt, endDate)
      )
    )
    .groupBy(bookings.serviceId, services.title)
    .orderBy(desc(sql`COALESCE(SUM(${bookings.totalPrice}), 0)`))
    .limit(limit);
}

/**
 * Get top customers by spending
 */
export async function getTopCustomers(startDate: Date, endDate: Date, limit: number = 10) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select({
      userId: bookings.userId,
      userName: users.name,
      userEmail: users.email,
      bookings: sql<number>`COUNT(*)`,
      totalSpent: sql<number>`COALESCE(SUM(${bookings.totalPrice}), 0)`,
    })
    .from(bookings)
    .innerJoin(users, eq(bookings.userId, users.id))
    .where(
      and(
        gte(bookings.createdAt, startDate),
        lte(bookings.createdAt, endDate)
      )
    )
    .groupBy(bookings.userId, users.name, users.email)
    .orderBy(desc(sql`COALESCE(SUM(${bookings.totalPrice}), 0)`))
    .limit(limit);
}

/**
 * Get payment statistics
 */
export async function getPaymentStats(startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select({
      paymentStatus: bookings.paymentStatus,
      count: sql<number>`COUNT(*)`,
      amount: sql<number>`COALESCE(SUM(${bookings.totalPrice}), 0)`,
    })
    .from(bookings)
    .where(
      and(
        gte(bookings.createdAt, startDate),
        lte(bookings.createdAt, endDate)
      )
    )
    .groupBy(bookings.paymentStatus);
}

/**
 * Get coupon usage statistics
 */
export async function getCouponStats(startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select({
      couponId: coupons.id,
      couponCode: coupons.code,
      usageCount: sql<number>`COUNT(*)`,
      totalDiscount: sql<number>`COALESCE(SUM(${couponUsage.discountAmount}), 0)`,
    })
    .from(couponUsage)
    .innerJoin(coupons, eq(couponUsage.couponId, coupons.id))
    .where(
      and(
        gte(couponUsage.createdAt, startDate),
        lte(couponUsage.createdAt, endDate)
      )
    )
    .groupBy(coupons.id, coupons.code)
    .orderBy(desc(sql`COUNT(*)`));
}

/**
 * Get booking trends (comparison with previous period)
 */
export async function getBookingTrends(currentStart: Date, currentEnd: Date) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const periodLength = currentEnd.getTime() - currentStart.getTime();
  const previousStart = new Date(currentStart.getTime() - periodLength);
  const previousEnd = new Date(currentStart.getTime());

  const [current, previous] = await Promise.all([
    db
      .select({
        count: sql<number>`COUNT(*)`,
        revenue: sql<number>`COALESCE(SUM(${bookings.totalPrice}), 0)`,
      })
      .from(bookings)
      .where(
        and(
          gte(bookings.createdAt, currentStart),
          lte(bookings.createdAt, currentEnd)
        )
      ),
    db
      .select({
        count: sql<number>`COUNT(*)`,
        revenue: sql<number>`COALESCE(SUM(${bookings.totalPrice}), 0)`,
      })
      .from(bookings)
      .where(
        and(
          gte(bookings.createdAt, previousStart),
          lte(bookings.createdAt, previousEnd)
        )
      ),
  ]);

  const currentData = current[0] || { count: 0, revenue: 0 };
  const previousData = previous[0] || { count: 0, revenue: 0 };

  const bookingGrowth = previousData.count > 0
    ? ((currentData.count - previousData.count) / previousData.count) * 100
    : 0;

  const revenueGrowth = previousData.revenue > 0
    ? ((Number(currentData.revenue) - Number(previousData.revenue)) / Number(previousData.revenue)) * 100
    : 0;

  return {
    current: currentData,
    previous: previousData,
    bookingGrowth,
    revenueGrowth,
  };
}

/**
 * Get comprehensive financial report
 */
export async function getFinancialReport(startDate: Date, endDate: Date) {
  const [
    revenueStats,
    revenueByStatus,
    paymentStats,
    topServices,
    topCustomers,
    couponStats,
    trends,
  ] = await Promise.all([
    getRevenueStats(startDate, endDate),
    getRevenueByStatus(startDate, endDate),
    getPaymentStats(startDate, endDate),
    getTopServicesByRevenue(startDate, endDate, 5),
    getTopCustomers(startDate, endDate, 5),
    getCouponStats(startDate, endDate),
    getBookingTrends(startDate, endDate),
  ]);

  return {
    revenueStats,
    revenueByStatus,
    paymentStats,
    topServices,
    topCustomers,
    couponStats,
    trends,
  };
}
