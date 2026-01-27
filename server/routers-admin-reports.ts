/**
 * نظام التقارير والإحصائيات المتقدم للأدمن
 * Advanced Reports & Analytics System for Admin
 */

import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { 
  users, 
  bookings,
  services,
  facilities,
  payments,
  reviews,
  userSubscriptions,
  subscriptionPlans,
  vendorBalances,
} from "../drizzle/schema";
import { eq, and, or, like, desc, asc, sql, count, sum, avg, gte, lte, between } from "drizzle-orm";

// Admin procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'يجب أن تكون مسؤولاً للوصول إلى هذه الميزة' });
  }
  return next({ ctx });
});

export const adminReportsRouter = router({
  /**
   * لوحة التحكم الرئيسية - إحصائيات عامة
   */
  getDashboardStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
    
    // إجمالي المستخدمين
    const [totalUsers] = await db.select({ count: count() }).from(users);
    
    // إجمالي الموردين
    const [totalVendors] = await db.select({ count: count() }).from(users).where(eq(users.role, 'provider'));
    
    // إجمالي العملاء
    const [totalCustomers] = await db.select({ count: count() }).from(users).where(eq(users.role, 'user'));
    
    // إجمالي الخدمات
    const [totalServices] = await db.select({ count: count() }).from(services);
    
    // إجمالي المنشآت
    const [totalFacilities] = await db.select({ count: count() }).from(facilities);
    
    // إجمالي الحجوزات
    const [totalBookings] = await db.select({ count: count() }).from(bookings);
    
    // الحجوزات المكتملة
    const [completedBookings] = await db.select({ count: count() }).from(bookings).where(eq(bookings.status, 'completed'));
    
    // الحجوزات الملغاة
    const [cancelledBookings] = await db.select({ count: count() }).from(bookings).where(eq(bookings.status, 'cancelled'));
    
    // إجمالي الإيرادات
    const [totalRevenue] = await db.select({ sum: sum(payments.amount) }).from(payments).where(eq(payments.status, 'completed'));
    
    // إيرادات اليوم
    const [todayRevenue] = await db.select({ sum: sum(payments.amount) }).from(payments)
      .where(and(eq(payments.status, 'completed'), gte(payments.createdAt, sql`CURDATE()`)));
    
    // إيرادات هذا الشهر
    const [monthRevenue] = await db.select({ sum: sum(payments.amount) }).from(payments)
      .where(and(eq(payments.status, 'completed'), gte(payments.createdAt, sql`DATE_SUB(NOW(), INTERVAL 30 DAY)`)));
    
    // الاشتراكات النشطة
    const [activeSubscriptions] = await db.select({ count: count() }).from(userSubscriptions).where(eq(userSubscriptions.status, 'active'));
    
    // متوسط التقييم العام
    const [avgRating] = await db.select({ avg: avg(reviews.rating) }).from(reviews);
    
    // المستخدمين الجدد اليوم
    const [newUsersToday] = await db.select({ count: count() }).from(users).where(gte(users.createdAt, sql`CURDATE()`));
    
    // المستخدمين الجدد هذا الشهر
    const [newUsersMonth] = await db.select({ count: count() }).from(users).where(gte(users.createdAt, sql`DATE_SUB(NOW(), INTERVAL 30 DAY)`));
    
    // الحجوزات اليوم
    const [bookingsToday] = await db.select({ count: count() }).from(bookings).where(gte(bookings.createdAt, sql`CURDATE()`));
    
    // الحجوزات هذا الشهر
    const [bookingsMonth] = await db.select({ count: count() }).from(bookings).where(gte(bookings.createdAt, sql`DATE_SUB(NOW(), INTERVAL 30 DAY)`));
    
    return {
      users: {
        total: totalUsers?.count || 0,
        vendors: totalVendors?.count || 0,
        customers: totalCustomers?.count || 0,
        newToday: newUsersToday?.count || 0,
        newThisMonth: newUsersMonth?.count || 0,
      },
      services: {
        total: totalServices?.count || 0,
        facilities: totalFacilities?.count || 0,
      },
      bookings: {
        total: totalBookings?.count || 0,
        completed: completedBookings?.count || 0,
        cancelled: cancelledBookings?.count || 0,
        today: bookingsToday?.count || 0,
        thisMonth: bookingsMonth?.count || 0,
        completionRate: totalBookings?.count ? ((completedBookings?.count || 0) / (totalBookings?.count || 1) * 100).toFixed(2) : '0.00',
      },
      revenue: {
        total: totalRevenue?.sum || '0.00',
        today: todayRevenue?.sum || '0.00',
        thisMonth: monthRevenue?.sum || '0.00',
      },
      subscriptions: {
        active: activeSubscriptions?.count || 0,
      },
      ratings: {
        average: avgRating?.avg ? parseFloat(String(avgRating.avg)).toFixed(2) : '0.00',
      }
    };
  }),

  /**
   * تقرير الإيرادات التفصيلي
   */
  getRevenueReport: adminProcedure
    .input(z.object({
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      groupBy: z.enum(['day', 'week', 'month', 'year']).default('day'),
      type: z.enum(['all', 'bookings', 'subscriptions', 'commissions']).default('all'),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { startDate, endDate, groupBy = 'day', type = 'all' } = input || {};
      
      let dateFormat: string;
      switch (groupBy) {
        case 'week': dateFormat = '%Y-%u'; break;
        case 'month': dateFormat = '%Y-%m'; break;
        case 'year': dateFormat = '%Y'; break;
        default: dateFormat = '%Y-%m-%d';
      }
      
      let whereClause = sql`status = 'completed'`;
      if (startDate) {
        whereClause = sql`${whereClause} AND created_at >= ${startDate}`;
      }
      if (endDate) {
        whereClause = sql`${whereClause} AND created_at <= ${endDate}`;
      }
      
      const revenueData = await db.execute(sql`
        SELECT 
          DATE_FORMAT(created_at, ${dateFormat}) as period,
          COUNT(*) as transactions,
          SUM(amount) as total_amount,
          AVG(amount) as avg_amount
        FROM payments
        WHERE ${whereClause}
        GROUP BY period
        ORDER BY period DESC
        LIMIT 100
      `);
      
      // إجمالي العمولات
      const [totalCommissions] = await db.select({ sum: sum(vendorBalances.totalCommission) }).from(vendorBalances);
      
      // إجمالي إيرادات الاشتراكات
      const subscriptionRevenue = await db.execute(sql`
        SELECT 
          COALESCE(SUM(
            CASE 
              WHEN us.billing_cycle = 'yearly' THEN CAST(sp.yearly_price AS DECIMAL(10,2))
              ELSE CAST(sp.price AS DECIMAL(10,2))
            END
          ), 0) as total
        FROM user_subscriptions us
        INNER JOIN subscription_plans sp ON us.plan_id = sp.id
        WHERE us.status = 'active'
      `);
      
      return {
        chartData: (revenueData as any)[0] || [],
        summary: {
          totalCommissions: totalCommissions?.sum || '0.00',
          subscriptionRevenue: (subscriptionRevenue as any)[0]?.[0]?.total || '0.00',
        }
      };
    }),

  /**
   * تقرير الحجوزات التفصيلي
   */
  getBookingsReport: adminProcedure
    .input(z.object({
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      groupBy: z.enum(['day', 'week', 'month', 'year']).default('day'),
      status: z.enum(['all', 'pending', 'confirmed', 'completed', 'cancelled']).default('all'),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { startDate, endDate, groupBy = 'day', status = 'all' } = input || {};
      
      let dateFormat: string;
      switch (groupBy) {
        case 'week': dateFormat = '%Y-%u'; break;
        case 'month': dateFormat = '%Y-%m'; break;
        case 'year': dateFormat = '%Y'; break;
        default: dateFormat = '%Y-%m-%d';
      }
      
      let whereClause = sql`1=1`;
      if (startDate) {
        whereClause = sql`${whereClause} AND created_at >= ${startDate}`;
      }
      if (endDate) {
        whereClause = sql`${whereClause} AND created_at <= ${endDate}`;
      }
      if (status !== 'all') {
        whereClause = sql`${whereClause} AND status = ${status}`;
      }
      
      const bookingsData = await db.execute(sql`
        SELECT 
          DATE_FORMAT(created_at, ${dateFormat}) as period,
          COUNT(*) as total_bookings,
          SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
          SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
          SUM(total_price) as total_value
        FROM bookings
        WHERE ${whereClause}
        GROUP BY period
        ORDER BY period DESC
        LIMIT 100
      `);
      
      // توزيع الحجوزات حسب الحالة
      const statusDistribution = await db.execute(sql`
        SELECT status, COUNT(*) as count
        FROM bookings
        WHERE ${whereClause}
        GROUP BY status
      `);
      
      // أكثر الخدمات حجزاً
      const topServices = await db.execute(sql`
        SELECT 
          s.id, s.title, COUNT(b.id) as booking_count, SUM(b.total_price) as total_revenue
        FROM services s
        LEFT JOIN bookings b ON s.id = b.service_id
        GROUP BY s.id, s.title
        ORDER BY booking_count DESC
        LIMIT 10
      `);
      
      return {
        chartData: (bookingsData as any)[0] || [],
        statusDistribution: (statusDistribution as any)[0] || [],
        topServices: (topServices as any)[0] || [],
      };
    }),

  /**
   * تقرير المستخدمين
   */
  getUsersReport: adminProcedure
    .input(z.object({
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      groupBy: z.enum(['day', 'week', 'month', 'year']).default('day'),
      role: z.enum(['all', 'user', 'provider', 'admin']).default('all'),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { startDate, endDate, groupBy = 'day', role = 'all' } = input || {};
      
      let dateFormat: string;
      switch (groupBy) {
        case 'week': dateFormat = '%Y-%u'; break;
        case 'month': dateFormat = '%Y-%m'; break;
        case 'year': dateFormat = '%Y'; break;
        default: dateFormat = '%Y-%m-%d';
      }
      
      let whereClause = sql`1=1`;
      if (startDate) {
        whereClause = sql`${whereClause} AND created_at >= ${startDate}`;
      }
      if (endDate) {
        whereClause = sql`${whereClause} AND created_at <= ${endDate}`;
      }
      if (role !== 'all') {
        whereClause = sql`${whereClause} AND role = ${role}`;
      }
      
      const usersData = await db.execute(sql`
        SELECT 
          DATE_FORMAT(created_at, ${dateFormat}) as period,
          COUNT(*) as new_users,
          SUM(CASE WHEN role = 'provider' THEN 1 ELSE 0 END) as new_vendors,
          SUM(CASE WHEN role = 'user' THEN 1 ELSE 0 END) as new_customers
        FROM users
        WHERE ${whereClause}
        GROUP BY period
        ORDER BY period DESC
        LIMIT 100
      `);
      
      // توزيع المستخدمين حسب الدور
      const roleDistribution = await db.execute(sql`
        SELECT role, COUNT(*) as count
        FROM users
        GROUP BY role
      `);
      
      // أكثر المستخدمين نشاطاً (حجوزات)
      const topCustomers = await db.execute(sql`
        SELECT 
          u.id, u.name, u.email, COUNT(b.id) as booking_count, SUM(b.total_price) as total_spent
        FROM users u
        LEFT JOIN bookings b ON u.id = b.user_id
        WHERE u.role = 'user'
        GROUP BY u.id, u.name, u.email
        ORDER BY booking_count DESC
        LIMIT 10
      `);
      
      // أكثر الموردين إيرادات
      const topVendors = await db.execute(sql`
        SELECT 
          u.id, u.name, u.email, vb.total_earnings, vb.total_commission
        FROM users u
        LEFT JOIN vendor_balances vb ON u.id = vb.vendor_id
        WHERE u.role = 'provider'
        ORDER BY CAST(vb.total_earnings AS DECIMAL(10,2)) DESC
        LIMIT 10
      `);
      
      return {
        chartData: (usersData as any)[0] || [],
        roleDistribution: (roleDistribution as any)[0] || [],
        topCustomers: (topCustomers as any)[0] || [],
        topVendors: (topVendors as any)[0] || [],
      };
    }),

  /**
   * تقرير التقييمات
   */
  getReviewsReport: adminProcedure
    .input(z.object({
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      minRating: z.number().optional(),
      maxRating: z.number().optional(),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { startDate, endDate, minRating, maxRating } = input || {};
      
      let whereClause = sql`1=1`;
      if (startDate) {
        whereClause = sql`${whereClause} AND created_at >= ${startDate}`;
      }
      if (endDate) {
        whereClause = sql`${whereClause} AND created_at <= ${endDate}`;
      }
      if (minRating) {
        whereClause = sql`${whereClause} AND rating >= ${minRating}`;
      }
      if (maxRating) {
        whereClause = sql`${whereClause} AND rating <= ${maxRating}`;
      }
      
      // توزيع التقييمات
      const ratingDistribution = await db.execute(sql`
        SELECT rating, COUNT(*) as count
        FROM reviews
        WHERE ${whereClause}
        GROUP BY rating
        ORDER BY rating DESC
      `);
      
      // متوسط التقييم بمرور الوقت
      const ratingTrend = await db.execute(sql`
        SELECT 
          DATE_FORMAT(created_at, '%Y-%m') as period,
          AVG(rating) as avg_rating,
          COUNT(*) as review_count
        FROM reviews
        WHERE ${whereClause}
        GROUP BY period
        ORDER BY period DESC
        LIMIT 12
      `);
      
      // أحدث التقييمات السلبية
      const negativeReviews = await db.execute(sql`
        SELECT r.*, u.name as user_name, s.title as service_title
        FROM reviews r
        LEFT JOIN users u ON r.user_id = u.id
        LEFT JOIN services s ON r.service_id = s.id
        WHERE r.rating <= 2
        ORDER BY r.created_at DESC
        LIMIT 20
      `);
      
      // الخدمات الأعلى تقييماً
      const topRatedServices = await db.execute(sql`
        SELECT 
          s.id, s.title, AVG(r.rating) as avg_rating, COUNT(r.id) as review_count
        FROM services s
        INNER JOIN reviews r ON s.id = r.service_id
        GROUP BY s.id, s.title
        HAVING review_count >= 3
        ORDER BY avg_rating DESC
        LIMIT 10
      `);
      
      return {
        ratingDistribution: (ratingDistribution as any)[0] || [],
        ratingTrend: (ratingTrend as any)[0] || [],
        negativeReviews: (negativeReviews as any)[0] || [],
        topRatedServices: (topRatedServices as any)[0] || [],
      };
    }),

  /**
   * تقرير الاشتراكات
   */
  getSubscriptionsReport: adminProcedure
    .input(z.object({
      startDate: z.string().optional(),
      endDate: z.string().optional(),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { startDate, endDate } = input || {};
      
      let whereClause = sql`1=1`;
      if (startDate) {
        whereClause = sql`${whereClause} AND created_at >= ${startDate}`;
      }
      if (endDate) {
        whereClause = sql`${whereClause} AND created_at <= ${endDate}`;
      }
      
      // توزيع الاشتراكات حسب الخطة
      const planDistribution = await db.execute(sql`
        SELECT 
          sp.name_ar as plan_name,
          COUNT(us.id) as subscriber_count,
          SUM(CASE WHEN us.status = 'active' THEN 1 ELSE 0 END) as active_count
        FROM subscription_plans sp
        LEFT JOIN user_subscriptions us ON sp.id = us.plan_id
        GROUP BY sp.id, sp.name_ar
      `);
      
      // نمو الاشتراكات بمرور الوقت
      const subscriptionGrowth = await db.execute(sql`
        SELECT 
          DATE_FORMAT(created_at, '%Y-%m') as period,
          COUNT(*) as new_subscriptions,
          SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled
        FROM user_subscriptions
        WHERE ${whereClause}
        GROUP BY period
        ORDER BY period DESC
        LIMIT 12
      `);
      
      // معدل الإلغاء (Churn Rate)
      const churnData = await db.execute(sql`
        SELECT 
          (SELECT COUNT(*) FROM user_subscriptions WHERE status = 'cancelled' AND cancelled_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)) as cancelled_last_month,
          (SELECT COUNT(*) FROM user_subscriptions WHERE created_at < DATE_SUB(NOW(), INTERVAL 30 DAY)) as total_before_month
      `);
      
      const churnRate = (churnData as any)[0]?.[0]?.total_before_month > 0 
        ? (((churnData as any)[0]?.[0]?.cancelled_last_month / (churnData as any)[0]?.[0]?.total_before_month) * 100).toFixed(2)
        : '0.00';
      
      return {
        planDistribution: (planDistribution as any)[0] || [],
        subscriptionGrowth: (subscriptionGrowth as any)[0] || [],
        churnRate: `${churnRate}%`,
      };
    }),

  /**
   * تقرير المدن والمناطق
   */
  getGeographicReport: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
    
    // توزيع الخدمات حسب المدينة
    const servicesByCity = await db.execute(sql`
      SELECT city, COUNT(*) as service_count
      FROM services
      WHERE city IS NOT NULL
      GROUP BY city
      ORDER BY service_count DESC
      LIMIT 20
    `);
    
    // توزيع الحجوزات حسب المدينة
    const bookingsByCity = await db.execute(sql`
      SELECT s.city, COUNT(b.id) as booking_count, SUM(b.total_price) as total_revenue
      FROM bookings b
      INNER JOIN services s ON b.service_id = s.id
      WHERE s.city IS NOT NULL
      GROUP BY s.city
      ORDER BY booking_count DESC
      LIMIT 20
    `);
    
    return {
      servicesByCity: (servicesByCity as any)[0] || [],
      bookingsByCity: (bookingsByCity as any)[0] || [],
    };
  }),

  /**
   * تصدير تقرير
   */
  exportReport: adminProcedure
    .input(z.object({
      reportType: z.enum(['revenue', 'bookings', 'users', 'reviews', 'subscriptions']),
      format: z.enum(['csv', 'excel', 'pdf']).default('csv'),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      // تسجيل نشاط التصدير
      await db.execute(sql`
        INSERT INTO admin_activity_log 
        (admin_id, activity_type, activity_category, description)
        VALUES (${ctx.user.id}, 'report_exported', 'reports', ${`تصدير تقرير ${input.reportType} بصيغة ${input.format}`})
      `);
      
      // في التطبيق الحقيقي، سيتم إنشاء الملف وإرجاع رابط التحميل
      return {
        success: true,
        message: 'سيتم إرسال التقرير إلى بريدك الإلكتروني',
      };
    }),

  /**
   * مقارنة الفترات
   */
  comparePeriods: adminProcedure
    .input(z.object({
      period1Start: z.string(),
      period1End: z.string(),
      period2Start: z.string(),
      period2End: z.string(),
      metrics: z.array(z.enum(['revenue', 'bookings', 'users', 'reviews'])).default(['revenue', 'bookings']),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const results: any = {};
      
      if (input.metrics.includes('revenue')) {
        const [period1Revenue] = await db.execute(sql`
          SELECT COALESCE(SUM(amount), 0) as total
          FROM payments
          WHERE status = 'completed' AND created_at BETWEEN ${input.period1Start} AND ${input.period1End}
        `);
        
        const [period2Revenue] = await db.execute(sql`
          SELECT COALESCE(SUM(amount), 0) as total
          FROM payments
          WHERE status = 'completed' AND created_at BETWEEN ${input.period2Start} AND ${input.period2End}
        `);
        
        const p1 = parseFloat((period1Revenue as any)[0]?.total || '0');
        const p2 = parseFloat((period2Revenue as any)[0]?.total || '0');
        
        results.revenue = {
          period1: p1,
          period2: p2,
          change: p1 > 0 ? (((p2 - p1) / p1) * 100).toFixed(2) : '0.00',
        };
      }
      
      if (input.metrics.includes('bookings')) {
        const [period1Bookings] = await db.execute(sql`
          SELECT COUNT(*) as total
          FROM bookings
          WHERE created_at BETWEEN ${input.period1Start} AND ${input.period1End}
        `);
        
        const [period2Bookings] = await db.execute(sql`
          SELECT COUNT(*) as total
          FROM bookings
          WHERE created_at BETWEEN ${input.period2Start} AND ${input.period2End}
        `);
        
        const p1 = parseInt((period1Bookings as any)[0]?.total || '0');
        const p2 = parseInt((period2Bookings as any)[0]?.total || '0');
        
        results.bookings = {
          period1: p1,
          period2: p2,
          change: p1 > 0 ? (((p2 - p1) / p1) * 100).toFixed(2) : '0.00',
        };
      }
      
      if (input.metrics.includes('users')) {
        const [period1Users] = await db.execute(sql`
          SELECT COUNT(*) as total
          FROM users
          WHERE created_at BETWEEN ${input.period1Start} AND ${input.period1End}
        `);
        
        const [period2Users] = await db.execute(sql`
          SELECT COUNT(*) as total
          FROM users
          WHERE created_at BETWEEN ${input.period2Start} AND ${input.period2End}
        `);
        
        const p1 = parseInt((period1Users as any)[0]?.total || '0');
        const p2 = parseInt((period2Users as any)[0]?.total || '0');
        
        results.users = {
          period1: p1,
          period2: p2,
          change: p1 > 0 ? (((p2 - p1) / p1) * 100).toFixed(2) : '0.00',
        };
      }
      
      return results;
    }),
});
