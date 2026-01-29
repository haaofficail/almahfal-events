/**
 * نظام إدارة عرض المنشآت في السوق (للأدمن)
 * 
 * المبادئ:
 * - السوق قناة بيع إضافية (Add-on)
 * - الأدمن يتحكم بتفعيل/إيقاف عرض المنشأة في السوق
 * - التفعيل مرتبط بنوع الاشتراك (يجب أن يسمح الاشتراك بالعرض في السوق)
 * - المورد لا يرى واجهة السوق، فقط يرى حالة الظهور في لوحته
 */

import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { facilities, subscriptionPlans, userSubscriptions, users } from "../drizzle/schema";
import { eq, and, desc, sql } from "drizzle-orm";

// Admin procedure - يتحقق من أن المستخدم مسؤول
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'يجب أن تكون مسؤولاً للوصول إلى هذه الميزة' });
  }
  return next({ ctx });
});

export const marketplaceAdminRouter = router({
  /**
   * جلب جميع المنشآت مع حالة العرض في السوق
   */
  getFacilitiesWithMarketplaceStatus: adminProcedure
    .input(z.object({
      page: z.number().default(1),
      limit: z.number().default(20),
      search: z.string().optional(),
      marketplaceFilter: z.enum(['all', 'enabled', 'disabled']).default('all'),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'خطأ في الاتصال بقاعدة البيانات' });
      
      const { page, limit, search, marketplaceFilter } = input;
      const offset = (page - 1) * limit;

      // جلب المنشآت مع معلومات المالك والاشتراك
      const facilitiesData = await db
        .select({
          facility: facilities,
          owner: {
            id: users.id,
            name: users.name,
            phone: users.phone,
            email: users.email,
          },
        })
        .from(facilities)
        .leftJoin(users, eq(facilities.ownerId, users.id))
        .where(
          and(
            search ? sql`${facilities.name} LIKE ${`%${search}%`}` : undefined,
            marketplaceFilter === 'enabled' ? eq(facilities.marketplaceEnabled, true) : undefined,
            marketplaceFilter === 'disabled' ? eq(facilities.marketplaceEnabled, false) : undefined,
          )
        )
        .orderBy(desc(facilities.createdAt))
        .limit(limit)
        .offset(offset);

      // جلب معلومات الاشتراك لكل مالك
      const facilitiesWithSubscription = await Promise.all(
        facilitiesData.map(async (item) => {
          // جلب اشتراك المالك
          const subscription = await db
            .select({
              subscription: userSubscriptions,
              plan: subscriptionPlans,
            })
            .from(userSubscriptions)
            .leftJoin(subscriptionPlans, eq(userSubscriptions.planId, subscriptionPlans.id))
            .where(
              and(
                eq(userSubscriptions.userId, item.facility.ownerId),
                eq(userSubscriptions.status, 'active')
              )
            )
            .limit(1);

          const activeSubscription = subscription[0];
          const planAllowsMarketplace = activeSubscription?.plan?.marketplaceAccess ?? false;

          return {
            ...item.facility,
            owner: item.owner,
            subscription: activeSubscription ? {
              status: activeSubscription.subscription.status,
              planName: activeSubscription.plan?.nameAr || activeSubscription.plan?.name,
              marketplaceAccess: planAllowsMarketplace,
              endDate: activeSubscription.subscription.endDate,
            } : null,
            canEnableMarketplace: planAllowsMarketplace,
          };
        })
      );

      // عدد إجمالي المنشآت
      const totalResult = await db
        .select({ count: sql<number>`COUNT(*)` })
        .from(facilities)
        .where(
          and(
            search ? sql`${facilities.name} LIKE ${`%${search}%`}` : undefined,
            marketplaceFilter === 'enabled' ? eq(facilities.marketplaceEnabled, true) : undefined,
            marketplaceFilter === 'disabled' ? eq(facilities.marketplaceEnabled, false) : undefined,
          )
        );

      return {
        facilities: facilitiesWithSubscription,
        total: totalResult[0]?.count || 0,
        page,
        limit,
        totalPages: Math.ceil((totalResult[0]?.count || 0) / limit),
      };
    }),

  /**
   * تفعيل/إيقاف عرض منشأة في السوق
   */
  toggleMarketplaceVisibility: adminProcedure
    .input(z.object({
      facilityId: z.number(),
      enabled: z.boolean(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'خطأ في الاتصال بقاعدة البيانات' });
      
      const { facilityId, enabled } = input;

      // جلب المنشأة
      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.id, facilityId))
        .limit(1);

      if (!facility) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'المنشأة غير موجودة',
        });
      }

      // التحقق من اشتراك المالك إذا كان التفعيل
      if (enabled) {
        const subscription = await db
          .select({
            subscription: userSubscriptions,
            plan: subscriptionPlans,
          })
          .from(userSubscriptions)
          .leftJoin(subscriptionPlans, eq(userSubscriptions.planId, subscriptionPlans.id))
          .where(
            and(
              eq(userSubscriptions.userId, facility.ownerId),
              eq(userSubscriptions.status, 'active')
            )
          )
          .limit(1);

        const activeSubscription = subscription[0];
        
        if (!activeSubscription) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'لا يوجد اشتراك نشط لهذا المورد',
          });
        }

        if (!activeSubscription.plan?.marketplaceAccess) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'خطة الاشتراك الحالية لا تسمح بالعرض في السوق. يجب ترقية الاشتراك أولاً.',
          });
        }
      }

      // تحديث حالة العرض في السوق
      await db
        .update(facilities)
        .set({
          marketplaceEnabled: enabled,
          marketplaceEnabledAt: enabled ? new Date() : null,
          marketplaceEnabledBy: enabled ? ctx.user.id : null,
        })
        .where(eq(facilities.id, facilityId));

      return {
        success: true,
        message: enabled ? 'تم تفعيل عرض المنشأة في السوق' : 'تم إيقاف عرض المنشأة في السوق',
        facilityId,
        marketplaceEnabled: enabled,
      };
    }),

  /**
   * تحديث خطة اشتراك للسماح/منع العرض في السوق
   */
  updatePlanMarketplaceAccess: adminProcedure
    .input(z.object({
      planId: z.number(),
      marketplaceAccess: z.boolean(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'خطأ في الاتصال بقاعدة البيانات' });
      
      const { planId, marketplaceAccess } = input;

      // التحقق من وجود الخطة
      const [plan] = await db
        .select()
        .from(subscriptionPlans)
        .where(eq(subscriptionPlans.id, planId))
        .limit(1);

      if (!plan) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'خطة الاشتراك غير موجودة',
        });
      }

      // تحديث صلاحية العرض في السوق
      await db
        .update(subscriptionPlans)
        .set({
          marketplaceAccess,
        })
        .where(eq(subscriptionPlans.id, planId));

      // إذا تم إلغاء الصلاحية، إيقاف عرض جميع المنشآت المشتركة بهذه الخطة
      if (!marketplaceAccess) {
        // جلب جميع المستخدمين المشتركين بهذه الخطة
        const activeSubscribers = await db
          .select({ userId: userSubscriptions.userId })
          .from(userSubscriptions)
          .where(
            and(
              eq(userSubscriptions.planId, planId),
              eq(userSubscriptions.status, 'active')
            )
          );

        // إيقاف عرض منشآتهم في السوق
        for (const subscriber of activeSubscribers) {
          await db
            .update(facilities)
            .set({
              marketplaceEnabled: false,
              marketplaceEnabledAt: null,
              marketplaceEnabledBy: null,
            })
            .where(eq(facilities.ownerId, subscriber.userId));
        }
      }

      return {
        success: true,
        message: marketplaceAccess 
          ? 'تم تفعيل صلاحية العرض في السوق لهذه الخطة'
          : 'تم إلغاء صلاحية العرض في السوق لهذه الخطة',
        planId,
        marketplaceAccess,
      };
    }),

  /**
   * جلب إحصائيات السوق
   */
  getMarketplaceStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'خطأ في الاتصال بقاعدة البيانات' });
    
    // إجمالي المنشآت
    const totalFacilities = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(facilities);

    // المنشآت المعروضة في السوق
    const enabledFacilities = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(facilities)
      .where(eq(facilities.marketplaceEnabled, true));

    // الخطط التي تسمح بالعرض في السوق
    const plansWithMarketplace = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(subscriptionPlans)
      .where(eq(subscriptionPlans.marketplaceAccess, true));

    // المشتركين في خطط تسمح بالسوق
    const subscribersWithMarketplaceAccess = await db
      .select({ count: sql<number>`COUNT(DISTINCT ${userSubscriptions.userId})` })
      .from(userSubscriptions)
      .innerJoin(subscriptionPlans, eq(userSubscriptions.planId, subscriptionPlans.id))
      .where(
        and(
          eq(userSubscriptions.status, 'active'),
          eq(subscriptionPlans.marketplaceAccess, true)
        )
      );

    return {
      totalFacilities: totalFacilities[0]?.count || 0,
      enabledInMarketplace: enabledFacilities[0]?.count || 0,
      disabledInMarketplace: (totalFacilities[0]?.count || 0) - (enabledFacilities[0]?.count || 0),
      plansWithMarketplaceAccess: plansWithMarketplace[0]?.count || 0,
      subscribersEligibleForMarketplace: subscribersWithMarketplaceAccess[0]?.count || 0,
    };
  }),

  /**
   * جلب خطط الاشتراك مع حالة العرض في السوق
   */
  getPlansWithMarketplaceStatus: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'خطأ في الاتصال بقاعدة البيانات' });
    
    const plans = await db
      .select()
      .from(subscriptionPlans)
      .where(eq(subscriptionPlans.isActive, true))
      .orderBy(subscriptionPlans.displayOrder);

    return plans.map((plan) => ({
      id: plan.id,
      name: plan.name,
      nameAr: plan.nameAr,
      price: plan.price,
      targetRole: plan.targetRole,
      marketplaceAccess: plan.marketplaceAccess,
    }));
  }),
});
