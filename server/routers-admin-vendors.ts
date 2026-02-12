import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * نظام إدارة الموردين المتقدم للأدمن
 * Advanced Vendor Management System for Admin
 */

import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router } from "./_core/trpc";
import { adminProcedure } from "./_core/procedures";
import { getDb } from "./db";
import { 
  users, 
  facilities, 
  services, 
  vendorProfiles, 
  vendorBalances,
  userSubscriptions,
  bookings,
  reviews
} from "../drizzle/schema";
import { eq, and, or, like, desc, asc, sql, count, sum, avg, gte, lte, isNull, isNotNull, inArray } from "drizzle-orm";

// دالة تسجيل نشاط الأدمن
async function logAdminActivity(
  adminId: number,
  activityType: string,
  activityCategory: string,
  description: string,
  entityType?: string,
  entityId?: number,
  oldData?: any,
  newData?: any,
  ipAddress?: string,
  userAgent?: string
) {
  const db = await getDb();
  if (!db) return;
  
  await db.execute(sql`
    INSERT INTO admin_activity_log 
    (admin_id, activity_type, activity_category, description, entity_type, entity_id, old_data, new_data, ip_address, user_agent)
    VALUES (${adminId}, ${activityType}, ${activityCategory}, ${description}, ${entityType || null}, ${entityId || null}, 
            ${oldData ? JSON.stringify(oldData) : null}, ${newData ? JSON.stringify(newData) : null}, 
            ${ipAddress || null}, ${userAgent || null})
  `);
}

export const adminVendorsRouter = router({
  /**
   * قائمة الموردين مع فلترة متقدمة
   */
  list: adminProcedure
    .input(z.object({
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(20),
      search: z.string().optional(),
      status: z.enum(['all', 'active', 'inactive', 'suspended', 'pending']).default('all'),
      city: z.string().optional(),
      hasSubscription: z.boolean().optional(),
      subscriptionPlanId: zLocalizedNumber().optional(),
      minRating: zLocalizedNumber().optional(),
      maxRating: zLocalizedNumber().optional(),
      minBookings: zLocalizedNumber().optional(),
      maxBookings: zLocalizedNumber().optional(),
      minRevenue: zLocalizedNumber().optional(),
      maxRevenue: zLocalizedNumber().optional(),
      isVerified: z.boolean().optional(),
      isFeatured: z.boolean().optional(),
      sortBy: z.enum(['newest', 'oldest', 'name', 'rating', 'bookings', 'revenue']).default('newest'),
      registeredAfter: z.string().optional(),
      registeredBefore: z.string().optional(),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { 
        page = 1, 
        limit = 20, 
        search, 
        status = 'all',
        city,
        hasSubscription,
        subscriptionPlanId,
        minRating,
        maxRating,
        minBookings,
        maxBookings,
        minRevenue,
        maxRevenue,
        isVerified,
        isFeatured,
        sortBy = 'newest',
        registeredAfter,
        registeredBefore
      } = input || {};
      
      const offset = (page - 1) * limit;
      
      // بناء الاستعلام الأساسي
      let conditions: any[] = [eq(users.role, 'provider')];
      
      // فلتر البحث
      if (search) {
        conditions.push(
          or(
            like(users.name, `%${search}%`),
            like(users.email, `%${search}%`)
          )
        );
      }
      
      // فلتر الحالة
      if (status !== 'all') {
        if (status === 'active') {
          conditions.push(eq(users.isActive, true));
        } else if (status === 'inactive') {
          conditions.push(eq(users.isActive, false));
        }
      }
      
      // فلتر التحقق
      if (isVerified !== undefined) {
        conditions.push(eq(users.isVerified, isVerified));
      }
      
      // جلب الموردين
      const vendorsQuery = db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          phone: users.phone,
          avatar: users.avatar,
          role: users.role,
          isActive: users.isActive,
          isVerified: users.isVerified,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(and(...conditions))
        .limit(limit)
        .offset(offset);
      
      // ترتيب النتائج
      let orderedQuery;
      switch (sortBy) {
        case 'oldest':
          orderedQuery = vendorsQuery.orderBy(asc(users.createdAt));
          break;
        case 'name':
          orderedQuery = vendorsQuery.orderBy(asc(users.name));
          break;
        default:
          orderedQuery = vendorsQuery.orderBy(desc(users.createdAt));
      }
      
      const vendors = await orderedQuery;
      
      // جلب إحصائيات كل مورد
      const vendorsWithStats = await Promise.all(vendors.map(async (vendor: any) => {
        // جلب المنشأة
        const [facility] = await db
          .select()
          .from(facilities)
          .where(eq(facilities.ownerId, vendor.id))
          .limit(1);
        
        // جلب البروفايل
        const [profile] = await db
          .select()
          .from(vendorProfiles)
          .where(eq(vendorProfiles.userId, vendor.id))
          .limit(1);
        
        // جلب الرصيد
        const [balance] = await db
          .select()
          .from(vendorBalances)
          .where(eq(vendorBalances.vendorId, vendor.id))
          .limit(1);
        
        // جلب الاشتراك الحالي
        const [subscription] = await db
          .select()
          .from(userSubscriptions)
          .where(and(
            eq(userSubscriptions.userId, vendor.id),
            eq(userSubscriptions.status, 'active')
          ))
          .limit(1);
        
        // عدد الخدمات
        const [servicesCount] = await db
          .select({ count: count() })
          .from(services)
          .where(eq(services.userId, vendor.id));
        
        // عدد الحجوزات
        const [bookingsCount] = await db
          .select({ count: count() })
          .from(bookings)
          .where(eq(bookings.userId, vendor.id));
        
        // متوسط التقييم
        const [avgRating] = await db
          .select({ avg: avg(reviews.rating) })
          .from(reviews)
          .innerJoin(services, eq(reviews.serviceId, services.id))
          .where(eq(services.userId, vendor.id));
        
        return {
          ...vendor,
          facility: facility || null,
          profile: profile || null,
          balance: balance || null,
          subscription: subscription || null,
          stats: {
            servicesCount: servicesCount?.count || 0,
            bookingsCount: bookingsCount?.count || 0,
            averageRating: avgRating?.avg ? parseFloat(String(avgRating.avg)).toFixed(2) : null,
            totalRevenue: balance?.totalEarnings || '0.00',
          }
        };
      }));
      
      // إجمالي العدد
      const [totalCount] = await db
        .select({ count: count() })
        .from(users)
        .where(and(...conditions));
      
      return {
        vendors: vendorsWithStats,
        pagination: {
          page,
          limit,
          total: totalCount?.count || 0,
          totalPages: Math.ceil((totalCount?.count || 0) / limit),
        }
      };
    }),

  /**
   * تفاصيل مورد محدد
   */
  getById: adminProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [vendor] = await db
        .select()
        .from(users)
        .where(and(eq(users.id, input.id), eq(users.role, 'provider')));
      
      if (!vendor) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'المورد غير موجود' });
      }
      
      // جلب المنشأة
      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.ownerId, vendor.id));
      
      // جلب البروفايل
      const [profile] = await db
        .select()
        .from(vendorProfiles)
        .where(eq(vendorProfiles.userId, vendor.id));
      
      // جلب الرصيد
      const [balance] = await db
        .select()
        .from(vendorBalances)
        .where(eq(vendorBalances.vendorId, vendor.id));
      
      // جلب الاشتراك الحالي
      const [subscription] = await db
        .select()
        .from(userSubscriptions)
        .where(and(
          eq(userSubscriptions.userId, vendor.id),
          eq(userSubscriptions.status, 'active')
        ));
      
      // جلب الخدمات
      const vendorServices = await db
        .select()
        .from(services)
        .where(eq(services.userId, vendor.id));
      
      // جلب آخر 10 حجوزات
      const recentBookings = await db
        .select()
        .from(bookings)
        .where(eq(bookings.userId, vendor.id))
        .orderBy(desc(bookings.createdAt))
        .limit(10);
      
      // جلب التقييمات
      const vendorReviews = await db
        .select({
          id: reviews.id,
          rating: reviews.rating,
          comment: reviews.comment,
          createdAt: reviews.createdAt,
          serviceId: reviews.serviceId,
        })
        .from(reviews)
        .innerJoin(services, eq(reviews.serviceId, services.id))
        .where(eq(services.userId, vendor.id))
        .orderBy(desc(reviews.createdAt))
        .limit(10);
      
      // إحصائيات شاملة
      const [servicesCount] = await db
        .select({ count: count() })
        .from(services)
        .where(eq(services.userId, vendor.id));
      
      const [bookingsStats] = await db
        .select({ 
          total: count(),
          completed: sql<number>`SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END)`,
          cancelled: sql<number>`SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END)`,
        })
        .from(bookings)
        .where(eq(bookings.userId, vendor.id));
      
      const [avgRating] = await db
        .select({ avg: avg(reviews.rating), count: count() })
        .from(reviews)
        .innerJoin(services, eq(reviews.serviceId, services.id))
        .where(eq(services.userId, vendor.id));
      
      return {
        vendor,
        facility,
        profile,
        balance,
        subscription,
        services: vendorServices,
        recentBookings,
        reviews: vendorReviews,
        stats: {
          servicesCount: servicesCount?.count || 0,
          totalBookings: bookingsStats?.total || 0,
          completedBookings: bookingsStats?.completed || 0,
          cancelledBookings: bookingsStats?.cancelled || 0,
          averageRating: avgRating?.avg ? parseFloat(String(avgRating.avg)).toFixed(2) : null,
          reviewsCount: avgRating?.count || 0,
          totalRevenue: balance?.totalEarnings || '0.00',
          availableBalance: balance?.availableBalance || '0.00',
          pendingBalance: balance?.pendingBalance || '0.00',
        }
      };
    }),

  /**
   * تفعيل/تعطيل حساب مورد
   */
  toggleStatus: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      isActive: z.boolean(),
      reason: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [vendor] = await db
        .select()
        .from(users)
        .where(and(eq(users.id, input.id), eq(users.role, 'provider')));
      
      if (!vendor) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'المورد غير موجود' });
      }
      
      await db
        .update(users)
        .set({ isActive: input.isActive })
        .where(eq(users.id, input.id));
      
      // تسجيل النشاط
      await logAdminActivity(
        ctx.user.id,
        input.isActive ? 'vendor_activated' : 'vendor_deactivated',
        'vendors',
        `${input.isActive ? 'تفعيل' : 'تعطيل'} حساب المورد: ${vendor.name}`,
        'user',
        input.id,
        { isActive: vendor.isActive },
        { isActive: input.isActive, reason: input.reason }
      );
      
      return { success: true, message: input.isActive ? 'تم تفعيل الحساب' : 'تم تعطيل الحساب' };
    }),

  /**
   * توثيق مورد
   */
  verify: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      isVerified: z.boolean(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [vendor] = await db
        .select()
        .from(users)
        .where(and(eq(users.id, input.id), eq(users.role, 'provider')));
      
      if (!vendor) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'المورد غير موجود' });
      }
      
      await db
        .update(users)
        .set({ isVerified: input.isVerified })
        .where(eq(users.id, input.id));
      
      // تسجيل النشاط
      await logAdminActivity(
        ctx.user.id,
        input.isVerified ? 'vendor_verified' : 'vendor_unverified',
        'vendors',
        `${input.isVerified ? 'توثيق' : 'إلغاء توثيق'} المورد: ${vendor.name}`,
        'user',
        input.id,
        { isVerified: vendor.isVerified },
        { isVerified: input.isVerified, notes: input.notes }
      );
      
      return { success: true, message: input.isVerified ? 'تم توثيق المورد' : 'تم إلغاء التوثيق' };
    }),

  /**
   * تعليق حساب مورد (مع تحذير)
   */
  suspend: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      reason: z.string(),
      warningType: z.enum([
        'policy_violation',
        'quality_issue',
        'customer_complaint',
        'payment_issue',
        'late_delivery',
        'no_show',
        'fraud_suspicion',
        'other'
      ]),
      actionTaken: z.enum([
        'warning_only',
        'temporary_suspension',
        'feature_restriction',
        'fine',
        'permanent_ban'
      ]).default('temporary_suspension'),
      suspensionDays: zLocalizedNumber().optional(),
      fineAmount: zLocalizedNumber().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [vendor] = await db
        .select()
        .from(users)
        .where(and(eq(users.id, input.id), eq(users.role, 'provider')));
      
      if (!vendor) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'المورد غير موجود' });
      }
      
      // إنشاء تحذير
      await db.execute(sql`
        INSERT INTO vendor_warnings 
        (vendor_id, warning_type, reason, action_taken, suspension_days, fine_amount, issued_by, expires_at)
        VALUES (
          ${input.id}, 
          ${input.warningType}, 
          ${input.reason}, 
          ${input.actionTaken},
          ${input.suspensionDays || null},
          ${input.fineAmount || null},
          ${ctx.user.id},
          ${input.suspensionDays ? sql`DATE_ADD(NOW(), INTERVAL ${input.suspensionDays} DAY)` : null}
        )
      `);
      
      // تعليق الحساب إذا لزم الأمر
      if (input.actionTaken === 'temporary_suspension' || input.actionTaken === 'permanent_ban') {
        await db
          .update(users)
          .set({ isActive: false })
          .where(eq(users.id, input.id));
      }
      
      // تسجيل النشاط
      await logAdminActivity(
        ctx.user.id,
        'vendor_suspended',
        'vendors',
        `تعليق حساب المورد: ${vendor.name} - السبب: ${input.reason}`,
        'user',
        input.id,
        { isActive: vendor.isActive },
        { 
          isActive: false, 
          warningType: input.warningType,
          actionTaken: input.actionTaken,
          suspensionDays: input.suspensionDays 
        }
      );
      
      return { success: true, message: 'تم تعليق الحساب وإصدار التحذير' };
    }),

  /**
   * تعديل نسبة العمولة لمورد
   */
  updateCommission: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      commissionRate: zLocalizedNumber().min(0).max(100),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [vendor] = await db
        .select()
        .from(users)
        .where(and(eq(users.id, input.id), eq(users.role, 'provider')));
      
      if (!vendor) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'المورد غير موجود' });
      }
      
      // تحديث نسبة العمولة في جدول الرصيد
      const [balance] = await db
        .select()
        .from(vendorBalances)
        .where(eq(vendorBalances.vendorId, input.id));
      
      const oldRate = balance?.commissionRate || '10.00';
      
      if (balance) {
        await db
          .update(vendorBalances)
          .set({ commissionRate: String(input.commissionRate) })
          .where(eq(vendorBalances.vendorId, input.id));
      } else {
        await db.execute(sql`
          INSERT INTO vendor_balances (vendor_id, commission_rate)
          VALUES (${input.id}, ${String(input.commissionRate)})
        `);
      }
      
      // تسجيل النشاط
      await logAdminActivity(
        ctx.user.id,
        'commission_updated',
        'vendors',
        `تعديل نسبة العمولة للمورد: ${vendor.name} من ${oldRate}% إلى ${input.commissionRate}%`,
        'user',
        input.id,
        { commissionRate: oldRate },
        { commissionRate: input.commissionRate }
      );
      
      return { success: true, message: 'تم تحديث نسبة العمولة' };
    }),

  /**
   * إحصائيات الموردين
   */
  getStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
    
    // إجمالي الموردين
    const [totalVendors] = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.role, 'provider'));
    
    // الموردين النشطين
    const [activeVendors] = await db
      .select({ count: count() })
      .from(users)
      .where(and(eq(users.role, 'provider'), eq(users.isActive, true)));
    
    // الموردين الموثقين
    const [verifiedVendors] = await db
      .select({ count: count() })
      .from(users)
      .where(and(eq(users.role, 'provider'), eq(users.isVerified, true)));
    
    // الموردين الجدد هذا الشهر
    const [newVendorsThisMonth] = await db
      .select({ count: count() })
      .from(users)
      .where(and(
        eq(users.role, 'provider'),
        gte(users.createdAt, sql`DATE_SUB(NOW(), INTERVAL 30 DAY)`)
      ));
    
    // الموردين بدون اشتراك
    const [vendorsWithoutSubscription] = await db
      .select({ count: count() })
      .from(users)
      .leftJoin(userSubscriptions, and(
        eq(users.id, userSubscriptions.userId),
        eq(userSubscriptions.status, 'active')
      ))
      .where(and(
        eq(users.role, 'provider'),
        isNull(userSubscriptions.id)
      ));
    
    // إجمالي الإيرادات من الموردين
    const [totalRevenue] = await db
      .select({ sum: sum(vendorBalances.totalEarnings) })
      .from(vendorBalances);
    
    // إجمالي العمولات
    const [totalCommissions] = await db
      .select({ sum: sum(vendorBalances.totalCommission) })
      .from(vendorBalances);
    
    return {
      totalVendors: totalVendors?.count || 0,
      activeVendors: activeVendors?.count || 0,
      inactiveVendors: (totalVendors?.count || 0) - (activeVendors?.count || 0),
      verifiedVendors: verifiedVendors?.count || 0,
      newVendorsThisMonth: newVendorsThisMonth?.count || 0,
      vendorsWithoutSubscription: vendorsWithoutSubscription?.count || 0,
      totalRevenue: totalRevenue?.sum || '0.00',
      totalCommissions: totalCommissions?.sum || '0.00',
    };
  }),

  /**
   * تحذيرات المورد
   */
  getWarnings: adminProcedure
    .input(z.object({ vendorId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const warnings = await db.execute(sql`
        SELECT vw.*, u.name as issued_by_name
        FROM vendor_warnings vw
        LEFT JOIN users u ON vw.issued_by = u.id
        WHERE vw.vendor_id = ${input.vendorId}
        ORDER BY vw.created_at DESC
      `);
      
      return (warnings as any)[0] || [];
    }),

  /**
   * الاعتراف بالتحذير
   */
  acknowledgeWarning: adminProcedure
    .input(z.object({ warningId: zLocalizedNumber() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`
        UPDATE vendor_warnings 
        SET is_acknowledged = TRUE, acknowledged_at = NOW()
        WHERE id = ${input.warningId}
      `);
      
      return { success: true };
    }),

  /**
   * طلبات الموافقة المعلقة
   */
  getPendingApprovals: adminProcedure
    .input(z.object({
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(20),
      requestType: z.enum(['all', 'new_registration', 'reactivation', 'upgrade', 'verification']).default('all'),
      priority: z.enum(['all', 'low', 'normal', 'high', 'urgent']).default('all'),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { page = 1, limit = 20, requestType = 'all', priority = 'all' } = input || {};
      const offset = (page - 1) * limit;
      
      let whereClause = sql`status IN ('pending', 'under_review')`;
      
      if (requestType !== 'all') {
        whereClause = sql`${whereClause} AND request_type = ${requestType}`;
      }
      
      if (priority !== 'all') {
        whereClause = sql`${whereClause} AND priority = ${priority}`;
      }
      
      const requests = await db.execute(sql`
        SELECT var.*, u.name as vendor_name, u.email as vendor_email, u.phone as vendor_phone
        FROM vendor_approval_requests var
        LEFT JOIN users u ON var.user_id = u.id
        WHERE ${whereClause}
        ORDER BY 
          CASE priority 
            WHEN 'urgent' THEN 1 
            WHEN 'high' THEN 2 
            WHEN 'normal' THEN 3 
            ELSE 4 
          END,
          var.created_at ASC
        LIMIT ${limit} OFFSET ${offset}
      `);
      
      const [totalCount] = await db.execute(sql`
        SELECT COUNT(*) as count FROM vendor_approval_requests WHERE ${whereClause}
      `);
      
      return {
        requests: (requests as any)[0] || [],
        pagination: {
          page,
          limit,
          total: (totalCount as any)[0]?.count || 0,
          totalPages: Math.ceil(((totalCount as any)[0]?.count || 0) / limit),
        }
      };
    }),

  /**
   * معالجة طلب الموافقة
   */
  processApproval: adminProcedure
    .input(z.object({
      requestId: zLocalizedNumber(),
      status: z.enum(['approved', 'rejected', 'needs_info']),
      reviewNotes: z.string().optional(),
      rejectionReason: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      // جلب الطلب
      const [request] = await db.execute(sql`
        SELECT * FROM vendor_approval_requests WHERE id = ${input.requestId}
      `);
      
      if (!request || !(request as any)[0]) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'الطلب غير موجود' });
      }
      
      const requestData = (request as any)[0];
      
      // تحديث الطلب
      await db.execute(sql`
        UPDATE vendor_approval_requests 
        SET 
          status = ${input.status},
          reviewed_by = ${ctx.user.id},
          reviewed_at = NOW(),
          review_notes = ${input.reviewNotes || null},
          rejection_reason = ${input.rejectionReason || null}
        WHERE id = ${input.requestId}
      `);
      
      // إذا تمت الموافقة، تفعيل الحساب
      if (input.status === 'approved') {
        await db
          .update(users)
          .set({ isActive: true })
          .where(eq(users.id, requestData.user_id));
      }
      
      // تسجيل النشاط
      await logAdminActivity(
        ctx.user.id,
        `approval_${input.status}`,
        'approvals',
        `معالجة طلب الموافقة #${input.requestId} - الحالة: ${input.status}`,
        'vendor_approval_request',
        input.requestId,
        { status: requestData.status },
        { status: input.status, reviewNotes: input.reviewNotes }
      );
      
      return { success: true, message: 'تم معالجة الطلب بنجاح' };
    }),

  /**
   * تصدير بيانات الموردين
   */
  export: adminProcedure
    .input(z.object({
      format: z.enum(['csv', 'excel']).default('csv'),
      filters: z.object({
        status: z.enum(['all', 'active', 'inactive']).optional(),
        city: z.string().optional(),
        hasSubscription: z.boolean().optional(),
      }).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      // جلب جميع الموردين حسب الفلاتر
      let conditions: any[] = [eq(users.role, 'provider')];
      
      if (input.filters?.status === 'active') {
        conditions.push(eq(users.isActive, true));
      } else if (input.filters?.status === 'inactive') {
        conditions.push(eq(users.isActive, false));
      }
      
      const vendors = await db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          phone: users.phone,
          isActive: users.isActive,
          isVerified: users.isVerified,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(and(...conditions));
      
      // تسجيل النشاط
      await logAdminActivity(
        ctx.user.id,
        'vendors_exported',
        'vendors',
        `تصدير بيانات ${vendors.length} مورد بصيغة ${input.format}`,
        'export',
        undefined,
        undefined,
        { count: vendors.length, format: input.format, filters: input.filters }
      );
      
      return {
        success: true,
        data: vendors,
        count: vendors.length,
      };
    }),

  /**
   * جلب جميع المنشآت للمراجعة (الوثائق القانونية)
   */
  getAllFacilitiesForReview: adminProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const results = await db
        .select({
          id: facilities.id,
          name: facilities.name,
          ownerId: facilities.ownerId,
          ownerName: users.name,
          documentType: facilities.documentType,
          commercialRegister: facilities.commercialRegister,
          commercialRegisterExpiryDate: facilities.commercialRegisterExpiryDate,
          freelanceDocumentNumber: facilities.freelanceDocumentNumber,
          freelanceDocumentExpiryDate: facilities.freelanceDocumentExpiryDate,
          legalVerificationStatus: facilities.legalVerificationStatus,
          verifiedAt: facilities.verifiedAt,
          isTemporarilyClosed: facilities.isTemporarilyClosed,
          createdAt: facilities.createdAt,
        })
        .from(facilities)
        .leftJoin(users, eq(facilities.ownerId, users.id))
        .orderBy(desc(facilities.createdAt));

      return results;
    }),

  /**
   * الموافقة على الوثائق القانونية
   */
  approveLegalDocuments: adminProcedure
    .input(z.object({
      facilityId: zLocalizedNumber(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      await db.update(facilities)
        .set({
          legalVerificationStatus: 'verified',
          verifiedAt: new Date(),
          isTemporarilyClosed: false,
          updatedAt: new Date(),
        })
        .where(eq(facilities.id, input.facilityId));

      // تسجيل النشاط
      await logAdminActivity(
        ctx.user.id,
        'legal_documents_approved',
        'facilities',
        `الموافقة على الوثائق القانونية للمنشأة`,
        'facility',
        input.facilityId
      );

      return { success: true, message: 'تمت الموافقة على الوثائق بنجاح' };
    }),

  /**
   * رفض الوثائق القانونية
   */
  rejectLegalDocuments: adminProcedure
    .input(z.object({
      facilityId: zLocalizedNumber(),
      reason: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      await db.update(facilities)
        .set({
          legalVerificationStatus: 'rejected',
          verifiedAt: new Date(),
          isTemporarilyClosed: true,
          updatedAt: new Date(),
        })
        .where(eq(facilities.id, input.facilityId));

      // تسجيل النشاط
      await logAdminActivity(
        ctx.user.id,
        'legal_documents_rejected',
        'facilities',
        `رفض الوثائق القانونية للمنشأة${input.reason ? ': ' + input.reason : ''}`,
        'facility',
        input.facilityId,
        undefined,
        { reason: input.reason }
      );

      return { success: true, message: 'تم رفض الوثائق' };
    }),
});
