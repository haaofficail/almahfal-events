import { eq, sql, desc, and } from "drizzle-orm";
import { getDb } from "./db";
import { users, bookings, reviews, payments, couponUsage } from "../drizzle/schema";

/**
 * Get comprehensive customer profile
 */
export async function getCustomerProfile(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Get user info
  const [user] = await db.select().from(users).where(eq(users.id, userId));

  if (!user) {
    throw new Error("User not found");
  }

  // Get booking statistics
  const bookingStats = await db
    .select({
      totalBookings: sql<number>`COUNT(*)`,
      completedBookings: sql<number>`SUM(CASE WHEN ${bookings.status} = 'completed' THEN 1 ELSE 0 END)`,
      cancelledBookings: sql<number>`SUM(CASE WHEN ${bookings.status} = 'cancelled' THEN 1 ELSE 0 END)`,
      totalSpent: sql<number>`COALESCE(SUM(${bookings.totalPrice}), 0)`,
      averageBookingValue: sql<number>`COALESCE(AVG(${bookings.totalPrice}), 0)`,
    })
    .from(bookings)
    .where(eq(bookings.userId, userId));

  // Get recent bookings
  const recentBookings = await db
    .select({
      id: bookings.id,
      serviceId: bookings.serviceId,
      startDate: bookings.startDate,
      endDate: bookings.endDate,
      totalPrice: bookings.totalPrice,
      status: bookings.status,
      paymentStatus: bookings.paymentStatus,
      createdAt: bookings.createdAt,
    })
    .from(bookings)
    .where(eq(bookings.userId, userId))
    .orderBy(desc(bookings.createdAt))
    .limit(10);

  // Get review statistics
  const reviewStats = await db
    .select({
      totalReviews: sql<number>`COUNT(*)`,
      averageRating: sql<number>`COALESCE(AVG(${reviews.rating}), 0)`,
    })
    .from(reviews)
    .where(eq(reviews.userId, userId));

  // Get coupon usage
  const couponStats = await db
    .select({
      totalCouponsUsed: sql<number>`COUNT(*)`,
      totalSavings: sql<number>`COALESCE(SUM(${couponUsage.discountAmount}), 0)`,
    })
    .from(couponUsage)
    .where(eq(couponUsage.userId, userId));

  // Get payment history
  const paymentHistory = await db
    .select({
      totalPaid: sql<number>`COALESCE(SUM(CASE WHEN ${payments.status} = 'completed' THEN ${payments.amount} ELSE 0 END), 0)`,
      totalRefunded: sql<number>`COALESCE(SUM(CASE WHEN ${payments.status} = 'refunded' THEN ${payments.amount} ELSE 0 END), 0)`,
    })
    .from(payments)
    .where(eq(payments.userId, userId));

  // Calculate customer lifetime value
  const lifetimeValue = Number(bookingStats[0]?.totalSpent || 0);
  
  // Calculate customer tier based on spending
  let customerTier: "bronze" | "silver" | "gold" | "platinum" = "bronze";
  if (lifetimeValue >= 50000) customerTier = "platinum";
  else if (lifetimeValue >= 20000) customerTier = "gold";
  else if (lifetimeValue >= 5000) customerTier = "silver";

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      role: user.role,
      createdAt: user.createdAt,
      lastSignedIn: user.lastSignedIn,
    },
    statistics: {
      bookings: bookingStats[0] || {
        totalBookings: 0,
        completedBookings: 0,
        cancelledBookings: 0,
        totalSpent: 0,
        averageBookingValue: 0,
      },
      reviews: reviewStats[0] || {
        totalReviews: 0,
        averageRating: 0,
      },
      coupons: couponStats[0] || {
        totalCouponsUsed: 0,
        totalSavings: 0,
      },
      payments: paymentHistory[0] || {
        totalPaid: 0,
        totalRefunded: 0,
      },
      lifetimeValue,
      customerTier,
    },
    recentBookings,
  };
}

/**
 * Get customer activity timeline
 */
export async function getCustomerTimeline(userId: number, limit: number = 20) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Get bookings
  const bookingActivities = await db
    .select({
      type: sql<string>`'booking'`,
      id: bookings.id,
      description: sql<string>`CONCAT('حجز جديد #', ${bookings.id})`,
      amount: bookings.totalPrice,
      status: bookings.status,
      createdAt: bookings.createdAt,
    })
    .from(bookings)
    .where(eq(bookings.userId, userId))
    .orderBy(desc(bookings.createdAt))
    .limit(limit);

  // Get reviews
  const reviewActivities = await db
    .select({
      type: sql<string>`'review'`,
      id: reviews.id,
      description: sql<string>`CONCAT('تقييم بـ ', ${reviews.rating}, ' نجوم')`,
      amount: sql<number>`NULL`,
      status: sql<string>`'completed'`,
      createdAt: reviews.createdAt,
    })
    .from(reviews)
    .where(eq(reviews.userId, userId))
    .orderBy(desc(reviews.createdAt))
    .limit(limit);

  // Combine and sort
  const timeline = [...bookingActivities, ...reviewActivities]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);

  return timeline;
}

/**
 * Get customer preferences and behavior insights
 */
export async function getCustomerInsights(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Most booked service categories
  const favoriteCategories = await db
    .select({
      categoryId: sql<number>`services.categoryId`,
      bookingCount: sql<number>`COUNT(*)`,
    })
    .from(bookings)
    .innerJoin(sql`services`, sql`bookings.serviceId = services.id`)
    .where(eq(bookings.userId, userId))
    .groupBy(sql`services.categoryId`)
    .orderBy(desc(sql`COUNT(*)`))
    .limit(3);

  // Booking patterns
  const bookingPatterns = await db
    .select({
      dayOfWeek: sql<number>`DAYOFWEEK(FROM_UNIXTIME(${bookings.startDate} / 1000))`,
      bookingCount: sql<number>`COUNT(*)`,
    })
    .from(bookings)
    .where(eq(bookings.userId, userId))
    .groupBy(sql`DAYOFWEEK(FROM_UNIXTIME(${bookings.startDate} / 1000))`);

  // Average booking duration
  const avgDuration = await db
    .select({
      averageDays: sql<number>`AVG((${bookings.endDate} - ${bookings.startDate}) / (1000 * 60 * 60 * 24))`,
    })
    .from(bookings)
    .where(eq(bookings.userId, userId));

  return {
    favoriteCategories,
    bookingPatterns,
    averageBookingDuration: avgDuration[0]?.averageDays || 0,
  };
}

/**
 * Update customer notes (admin only)
 */
export async function updateCustomerNotes(userId: number, notes: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Note: You might want to add a 'notes' field to the users table
  // For now, this is a placeholder
  return { success: true, message: "Notes feature requires schema update" };
}
