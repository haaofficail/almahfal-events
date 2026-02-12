import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * نظام إدارة الاشتراكات المتقدم للأدمن
 * Advanced Subscription Management System for Admin
 */

import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router } from "./_core/trpc";
import { adminProcedure } from "./_core/procedures";
import { getDb } from "./db";
import { 
  users, 
  subscriptionPlans,
  userSubscriptions,
} from "../drizzle/schema";
import { eq, and, or, like, desc, asc, sql, count, sum, avg, gte, lte, isNull, isNotNull, inArray, between } from "drizzle-orm";

// دالة تسجيل نشاط الأدمن
async function logAdminActivity(
  adminId: number,
  activityType: string,
  activityCategory: string,
  description: string,
  entityType?: string,
  entityId?: number,
  oldData?: any,
  newData?: any
) {
  const db = await getDb();
  if (!db) return;
  
  await db.execute(sql`
    INSERT INTO admin_activity_log 
    (admin_id, activity_type, activity_category, description, entity_type, entity_id, old_data, new_data)
    VALUES (${adminId}, ${activityType}, ${activityCategory}, ${description}, ${entityType || null}, ${entityId || null}, 
            ${oldData ? JSON.stringify(oldData) : null}, ${newData ? JSON.stringify(newData) : null})
  `);
}

export const adminSubscriptionsRouter = router({
  /**
   * قائمة خطط الاشتراك
   */
  listPlans: adminProcedure
    .input(z.object({
      includeInactive: z.boolean().default(false),
      targetRole: z.enum(['all', 'provider', 'user']).default('all'),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { includeInactive = false, targetRole = 'all' } = input || {};
      
      let conditions: any[] = [];
      
      if (!includeInactive) {
        conditions.push(eq(subscriptionPlans.isActive, true));
      }
      
      if (targetRole !== 'all') {
        conditions.push(eq(subscriptionPlans.targetRole, targetRole));
      }
      
      const plans = await db
        .select()
        .from(subscriptionPlans)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(asc(subscriptionPlans.displayOrder));
      
      // جلب عدد المشتركين لكل خطة
      const plansWithStats = await Promise.all(plans.map(async (plan: any) => {
        const [activeCount] = await db
          .select({ count: count() })
          .from(userSubscriptions)
          .where(and(
            eq(userSubscriptions.planId, plan.id),
            eq(userSubscriptions.status, 'active')
          ));
        
        const [totalCount] = await db
          .select({ count: count() })
          .from(userSubscriptions)
          .where(eq(userSubscriptions.planId, plan.id));
        
        return {
          ...plan,
          stats: {
            activeSubscribers: activeCount?.count || 0,
            totalSubscribers: totalCount?.count || 0,
          }
        };
      }));
      
      return plansWithStats;
    }),

  /**
   * إنشاء خطة اشتراك جديدة
   */
  createPlan: adminProcedure
    .input(z.object({
      name: z.string(),
      nameAr: z.string(),
      description: z.string().optional(),
      descriptionAr: z.string().optional(),
      targetRole: z.enum(['provider', 'user']).default('provider'),
      price: z.string(),
      yearlyPrice: z.string().optional(),
      currency: z.string().default('SAR'),
      features: z.any().optional(),
      limits: z.any().optional(),
      isPopular: z.boolean().default(false),
      isActive: z.boolean().default(true),
      displayOrder: zLocalizedNumber().default(0),
      trialDays: zLocalizedNumber().default(0),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [result] = await db
        .insert(subscriptionPlans)
        .values({
          name: input.name,
          nameAr: input.nameAr,
          description: input.description,
          descriptionAr: input.descriptionAr,
          targetRole: input.targetRole,
          price: input.price,
          yearlyPrice: input.yearlyPrice,
          currency: input.currency,
          features: input.features,
          limits: input.limits,
          isPopular: input.isPopular,
          isActive: input.isActive,
          displayOrder: input.displayOrder,
          trialDays: input.trialDays,
        });
      
      await logAdminActivity(
        ctx.user.id,
        'plan_created',
        'subscriptions',
        `إنشاء خطة اشتراك جديدة: ${input.nameAr}`,
        'subscription_plan',
        result.insertId,
        null,
        input
      );
      
      return { success: true, id: result.insertId };
    }),

  /**
   * تحديث خطة اشتراك
   */
  updatePlan: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      name: z.string().optional(),
      nameAr: z.string().optional(),
      description: z.string().optional(),
      descriptionAr: z.string().optional(),
      price: z.string().optional(),
      yearlyPrice: z.string().optional(),
      features: z.any().optional(),
      limits: z.any().optional(),
      isPopular: z.boolean().optional(),
      isActive: z.boolean().optional(),
      displayOrder: zLocalizedNumber().optional(),
      trialDays: zLocalizedNumber().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { id, ...updateData } = input;
      
      const [oldPlan] = await db
        .select()
        .from(subscriptionPlans)
        .where(eq(subscriptionPlans.id, id));
      
      if (!oldPlan) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'الخطة غير موجودة' });
      }
      
      await db
        .update(subscriptionPlans)
        .set(updateData)
        .where(eq(subscriptionPlans.id, id));
      
      await logAdminActivity(
        ctx.user.id,
        'plan_updated',
        'subscriptions',
        `تحديث خطة الاشتراك: ${oldPlan.nameAr}`,
        'subscription_plan',
        id,
        oldPlan,
        updateData
      );
      
      return { success: true };
    }),

  /**
   * حذف خطة اشتراك (تعطيل فقط)
   */
  deletePlan: adminProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [plan] = await db
        .select()
        .from(subscriptionPlans)
        .where(eq(subscriptionPlans.id, input.id));
      
      if (!plan) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'الخطة غير موجودة' });
      }
      
      // التحقق من عدم وجود مشتركين نشطين
      const [activeCount] = await db
        .select({ count: count() })
        .from(userSubscriptions)
        .where(and(
          eq(userSubscriptions.planId, input.id),
          eq(userSubscriptions.status, 'active')
        ));
      
      if ((activeCount?.count || 0) > 0) {
        throw new TRPCError({ 
          code: 'BAD_REQUEST', 
          message: `لا يمكن حذف الخطة لوجود ${activeCount?.count} مشترك نشط` 
        });
      }
      
      await db
        .update(subscriptionPlans)
        .set({ isActive: false })
        .where(eq(subscriptionPlans.id, input.id));
      
      await logAdminActivity(
        ctx.user.id,
        'plan_deleted',
        'subscriptions',
        `حذف خطة الاشتراك: ${plan.nameAr}`,
        'subscription_plan',
        input.id,
        { isActive: true },
        { isActive: false }
      );
      
      return { success: true };
    }),

  /**
   * قائمة الاشتراكات
   */
  listSubscriptions: adminProcedure
    .input(z.object({
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(20),
      status: z.enum(['all', 'active', 'cancelled', 'expired', 'pending', 'trial']).default('all'),
      planId: zLocalizedNumber().optional(),
      search: z.string().optional(),
      billingCycle: z.enum(['all', 'monthly', 'yearly']).default('all'),
      sortBy: z.enum(['newest', 'oldest', 'expiring_soon']).default('newest'),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { 
        page = 1, 
        limit = 20, 
        status = 'all',
        planId,
        search,
        billingCycle = 'all',
        sortBy = 'newest'
      } = input || {};
      
      const offset = (page - 1) * limit;
      
      let conditions: any[] = [];
      
      if (status !== 'all') {
        conditions.push(eq(userSubscriptions.status, status));
      }
      
      if (planId) {
        conditions.push(eq(userSubscriptions.planId, planId));
      }
      
      if (billingCycle !== 'all') {
        conditions.push(eq(userSubscriptions.billingCycle, billingCycle));
      }
      
      // البحث في اسم المستخدم
      let subscriptionsQuery = db
        .select({
          subscription: userSubscriptions,
          user: users,
          plan: subscriptionPlans,
        })
        .from(userSubscriptions)
        .innerJoin(users, eq(userSubscriptions.userId, users.id))
        .innerJoin(subscriptionPlans, eq(userSubscriptions.planId, subscriptionPlans.id));
      
      if (conditions.length > 0) {
        subscriptionsQuery = subscriptionsQuery.where(and(...conditions)) as any;
      }
      
      if (search) {
        subscriptionsQuery = subscriptionsQuery.where(
          or(
            like(users.name, `%${search}%`),
            like(users.email, `%${search}%`)
          )
        ) as any;
      }
      
      // الترتيب
      let orderedQuery;
      switch (sortBy) {
        case 'oldest':
          orderedQuery = subscriptionsQuery.orderBy(asc(userSubscriptions.createdAt));
          break;
        case 'expiring_soon':
          orderedQuery = subscriptionsQuery.orderBy(asc(userSubscriptions.endDate));
          break;
        default:
          orderedQuery = subscriptionsQuery.orderBy(desc(userSubscriptions.createdAt));
      }
      
      const subscriptions = await orderedQuery.limit(limit).offset(offset);
      
      // إجمالي العدد
      const [totalCount] = await db
        .select({ count: count() })
        .from(userSubscriptions)
        .where(conditions.length > 0 ? and(...conditions) : undefined);
      
      return {
        subscriptions: subscriptions.map((s: any) => ({
          ...s.subscription,
          user: s.user,
          plan: s.plan,
        })),
        pagination: {
          page,
          limit,
          total: totalCount?.count || 0,
          totalPages: Math.ceil((totalCount?.count || 0) / limit),
        }
      };
    }),

  /**
   * تفاصيل اشتراك
   */
  getSubscriptionById: adminProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [subscription] = await db
        .select({
          subscription: userSubscriptions,
          user: users,
          plan: subscriptionPlans,
        })
        .from(userSubscriptions)
        .innerJoin(users, eq(userSubscriptions.userId, users.id))
        .innerJoin(subscriptionPlans, eq(userSubscriptions.planId, subscriptionPlans.id))
        .where(eq(userSubscriptions.id, input.id));
      
      if (!subscription) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'الاشتراك غير موجود' });
      }
      
      return {
        ...subscription.subscription,
        user: subscription.user,
        plan: subscription.plan,
      };
    }),

  /**
   * تفعيل اشتراك يدوياً
   */
  activateSubscription: adminProcedure
    .input(z.object({
      userId: zLocalizedNumber(),
      planId: zLocalizedNumber(),
      billingCycle: z.enum(['monthly', 'yearly']).default('monthly'),
      durationMonths: zLocalizedNumber().default(1),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      // التحقق من وجود المستخدم
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, input.userId));
      
      if (!user) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'المستخدم غير موجود' });
      }
      
      // التحقق من وجود الخطة
      const [plan] = await db
        .select()
        .from(subscriptionPlans)
        .where(eq(subscriptionPlans.id, input.planId));
      
      if (!plan) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'الخطة غير موجودة' });
      }
      
      // إلغاء أي اشتراك نشط سابق
      await db
        .update(userSubscriptions)
        .set({ 
          status: 'cancelled',
          cancelledAt: new Date(),
          cancelReason: 'تم استبداله باشتراك جديد من الأدمن'
        })
        .where(and(
          eq(userSubscriptions.userId, input.userId),
          eq(userSubscriptions.status, 'active')
        ));
      
      // حساب تاريخ الانتهاء
      const startDate = new Date();
      const endDate = new Date();
      if (input.billingCycle === 'yearly') {
        endDate.setFullYear(endDate.getFullYear() + 1);
      } else {
        endDate.setMonth(endDate.getMonth() + input.durationMonths);
      }
      
      // إنشاء الاشتراك الجديد
      const [result] = await db
        .insert(userSubscriptions)
        .values({
          userId: input.userId,
          planId: input.planId,
          status: 'active',
          startDate,
          endDate,
          billingCycle: input.billingCycle,
          autoRenew: false,
        });
      
      await logAdminActivity(
        ctx.user.id,
        'subscription_activated',
        'subscriptions',
        `تفعيل اشتراك يدوي للمستخدم: ${user.name} - الخطة: ${plan.nameAr}`,
        'user_subscription',
        result.insertId,
        null,
        { ...input, notes: input.notes }
      );
      
      return { success: true, subscriptionId: result.insertId };
    }),

  /**
   * إلغاء اشتراك
   */
  cancelSubscription: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      reason: z.string(),
      immediate: z.boolean().default(false),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [subscription] = await db
        .select({
          subscription: userSubscriptions,
          user: users,
          plan: subscriptionPlans,
        })
        .from(userSubscriptions)
        .innerJoin(users, eq(userSubscriptions.userId, users.id))
        .innerJoin(subscriptionPlans, eq(userSubscriptions.planId, subscriptionPlans.id))
        .where(eq(userSubscriptions.id, input.id));
      
      if (!subscription) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'الاشتراك غير موجود' });
      }
      
      const updateData: any = {
        cancelledAt: new Date(),
        cancelReason: input.reason,
      };
      
      if (input.immediate) {
        updateData.status = 'cancelled';
        updateData.endDate = new Date();
      }
      
      await db
        .update(userSubscriptions)
        .set(updateData)
        .where(eq(userSubscriptions.id, input.id));
      
      await logAdminActivity(
        ctx.user.id,
        'subscription_cancelled',
        'subscriptions',
        `إلغاء اشتراك المستخدم: ${subscription.user.name} - الخطة: ${subscription.plan.nameAr}`,
        'user_subscription',
        input.id,
        { status: subscription.subscription.status },
        { status: 'cancelled', reason: input.reason, immediate: input.immediate }
      );
      
      return { success: true };
    }),

  /**
   * تمديد اشتراك
   */
  extendSubscription: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      days: zLocalizedNumber(),
      reason: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [subscription] = await db
        .select({
          subscription: userSubscriptions,
          user: users,
        })
        .from(userSubscriptions)
        .innerJoin(users, eq(userSubscriptions.userId, users.id))
        .where(eq(userSubscriptions.id, input.id));
      
      if (!subscription) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'الاشتراك غير موجود' });
      }
      
      const currentEndDate = subscription.subscription.endDate || new Date();
      const newEndDate = new Date(currentEndDate);
      newEndDate.setDate(newEndDate.getDate() + input.days);
      
      await db
        .update(userSubscriptions)
        .set({ 
          endDate: newEndDate,
          status: 'active'
        })
        .where(eq(userSubscriptions.id, input.id));
      
      await logAdminActivity(
        ctx.user.id,
        'subscription_extended',
        'subscriptions',
        `تمديد اشتراك المستخدم: ${subscription.user.name} بـ ${input.days} يوم`,
        'user_subscription',
        input.id,
        { endDate: currentEndDate },
        { endDate: newEndDate, days: input.days, reason: input.reason }
      );
      
      return { success: true, newEndDate };
    }),

  /**
   * تغيير خطة اشتراك
   */
  changePlan: adminProcedure
    .input(z.object({
      subscriptionId: zLocalizedNumber(),
      newPlanId: zLocalizedNumber(),
      reason: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [subscription] = await db
        .select({
          subscription: userSubscriptions,
          user: users,
          plan: subscriptionPlans,
        })
        .from(userSubscriptions)
        .innerJoin(users, eq(userSubscriptions.userId, users.id))
        .innerJoin(subscriptionPlans, eq(userSubscriptions.planId, subscriptionPlans.id))
        .where(eq(userSubscriptions.id, input.subscriptionId));
      
      if (!subscription) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'الاشتراك غير موجود' });
      }
      
      const [newPlan] = await db
        .select()
        .from(subscriptionPlans)
        .where(eq(subscriptionPlans.id, input.newPlanId));
      
      if (!newPlan) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'الخطة الجديدة غير موجودة' });
      }
      
      await db
        .update(userSubscriptions)
        .set({ planId: input.newPlanId })
        .where(eq(userSubscriptions.id, input.subscriptionId));
      
      await logAdminActivity(
        ctx.user.id,
        'subscription_plan_changed',
        'subscriptions',
        `تغيير خطة اشتراك المستخدم: ${subscription.user.name} من ${subscription.plan.nameAr} إلى ${newPlan.nameAr}`,
        'user_subscription',
        input.subscriptionId,
        { planId: subscription.subscription.planId, planName: subscription.plan.nameAr },
        { planId: input.newPlanId, planName: newPlan.nameAr, reason: input.reason }
      );
      
      return { success: true };
    }),

  /**
   * إحصائيات الاشتراكات
   */
  getStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
    
    // إجمالي الاشتراكات النشطة
    const [activeCount] = await db
      .select({ count: count() })
      .from(userSubscriptions)
      .where(eq(userSubscriptions.status, 'active'));
    
    // الاشتراكات الملغاة
    const [cancelledCount] = await db
      .select({ count: count() })
      .from(userSubscriptions)
      .where(eq(userSubscriptions.status, 'cancelled'));
    
    // الاشتراكات المنتهية
    const [expiredCount] = await db
      .select({ count: count() })
      .from(userSubscriptions)
      .where(eq(userSubscriptions.status, 'expired'));
    
    // الاشتراكات الجديدة هذا الشهر
    const [newThisMonth] = await db
      .select({ count: count() })
      .from(userSubscriptions)
      .where(gte(userSubscriptions.createdAt, sql`DATE_SUB(NOW(), INTERVAL 30 DAY)`));
    
    // الاشتراكات التي ستنتهي خلال 7 أيام
    const [expiringIn7Days] = await db
      .select({ count: count() })
      .from(userSubscriptions)
      .where(and(
        eq(userSubscriptions.status, 'active'),
        between(userSubscriptions.endDate, sql`NOW()`, sql`DATE_ADD(NOW(), INTERVAL 7 DAY)`)
      ));
    
    // توزيع الاشتراكات حسب الخطة
    const planDistribution = await db
      .select({
        planId: userSubscriptions.planId,
        planName: subscriptionPlans.nameAr,
        count: count(),
      })
      .from(userSubscriptions)
      .innerJoin(subscriptionPlans, eq(userSubscriptions.planId, subscriptionPlans.id))
      .where(eq(userSubscriptions.status, 'active'))
      .groupBy(userSubscriptions.planId, subscriptionPlans.nameAr);
    
    return {
      activeSubscriptions: activeCount?.count || 0,
      cancelledSubscriptions: cancelledCount?.count || 0,
      expiredSubscriptions: expiredCount?.count || 0,
      newThisMonth: newThisMonth?.count || 0,
      expiringIn7Days: expiringIn7Days?.count || 0,
      planDistribution,
    };
  }),

  /**
   * الاشتراكات المنتهية قريباً
   */
  getExpiringSoon: adminProcedure
    .input(z.object({
      days: zLocalizedNumber().default(7),
      limit: zLocalizedNumber().default(50),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { days = 7, limit = 50 } = input || {};
      
      const subscriptions = await db
        .select({
          subscription: userSubscriptions,
          user: users,
          plan: subscriptionPlans,
        })
        .from(userSubscriptions)
        .innerJoin(users, eq(userSubscriptions.userId, users.id))
        .innerJoin(subscriptionPlans, eq(userSubscriptions.planId, subscriptionPlans.id))
        .where(and(
          eq(userSubscriptions.status, 'active'),
          between(userSubscriptions.endDate, sql`NOW()`, sql`DATE_ADD(NOW(), INTERVAL ${days} DAY)`)
        ))
        .orderBy(asc(userSubscriptions.endDate))
        .limit(limit);
      
      return subscriptions.map((s: any) => ({
        ...s.subscription,
        user: s.user,
        plan: s.plan,
        daysRemaining: Math.ceil((new Date(s.subscription.endDate!).getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
      }));
    }),
});
