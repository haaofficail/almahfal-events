import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { subscriptionPlans, userSubscriptions, subscriptionPayments, marketplaceSubscriptions, users } from "../drizzle/schema";
import { eq, and, desc, gte, lte, or } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
import { extractIpFromRequest, logCriticalAudit } from "./security-audit";

export const subscriptionsRouter = router({
  // الحصول على جميع خطط الاشتراك
  getPlans: publicProcedure
    .input(z.object({
      targetRole: z.enum(["provider", "user", "all"]).optional(),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      let query = db.select().from(subscriptionPlans).where(eq(subscriptionPlans.isActive, true));
      
      if (input?.targetRole && input.targetRole !== "all") {
        query = db.select().from(subscriptionPlans).where(
          and(
            eq(subscriptionPlans.isActive, true),
            or(
              eq(subscriptionPlans.targetRole, input.targetRole),
              eq(subscriptionPlans.targetRole, "all")
            )
          )
        );
      }
      
      const plans = await query.orderBy(subscriptionPlans.displayOrder);
      
      return plans.map(plan => ({
        ...plan,
        features: plan.features ? JSON.parse(plan.features) : [],
        limits: plan.limits ? JSON.parse(plan.limits) : {},
      }));
    }),

  // الحصول على اشتراك المستخدم الحالي
  getMySubscription: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
    
    const [subscription] = await db.select()
      .from(userSubscriptions)
      .where(eq(userSubscriptions.userId, ctx.user.id))
      .orderBy(desc(userSubscriptions.createdAt))
      .limit(1);
    
    if (!subscription) {
      return null;
    }
    
    const [plan] = await db.select()
      .from(subscriptionPlans)
      .where(eq(subscriptionPlans.id, subscription.planId))
      .limit(1);
    
    const now = new Date();
    const endDate = new Date(subscription.endDate);
    const isExpired = endDate < now;
    const daysRemaining = Math.max(0, Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    
    return {
      ...subscription,
      planName: plan?.name || null,
      planNameAr: plan?.nameAr || null,
      planFeatures: plan?.features || null,
      isActive: (subscription.status === "active" || subscription.status === "trial") && !isExpired,
      isExpired,
      daysRemaining,
      trialDurationDays: subscription.trialDurationDays || null,
    };
  }),

  // إنشاء اشتراك جديد (بعد الدفع)
  createSubscription: protectedProcedure
    .input(z.object({
      planId: zLocalizedNumber(),
      billingCycle: z.enum(["monthly", "yearly"]).default("monthly"),
      autoRenew: z.boolean().default(false),
      paymentId: z.string().optional(), // معرف عملية الدفع من بوابة الدفع
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      // التحقق من الخطة
      const [plan] = await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.id, input.planId)).limit(1);
      if (!plan) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الخطة غير موجودة" });
      }
      
      // حساب تواريخ الاشتراك
      const startDate = new Date();
      const endDate = new Date();
      if (input.billingCycle === "yearly") {
        endDate.setFullYear(endDate.getFullYear() + 1);
      } else {
        endDate.setMonth(endDate.getMonth() + 1);
      }
      
      // إضافة أيام التجربة إذا كانت متاحة
      if (plan.trialDays && plan.trialDays > 0) {
        endDate.setDate(endDate.getDate() + plan.trialDays);
      }
      
      // حساب السعر
      const price = input.billingCycle === "yearly" && plan.yearlyPrice 
        ? parseFloat(plan.yearlyPrice) 
        : parseFloat(plan.price);
      
      // إنشاء سجل الدفع
      const [payment] = await db.insert(subscriptionPayments).values({
        subscriptionId: 0, // سيتم تحديثه لاحقاً
        userId: ctx.user.id,
        planId: input.planId,
        amount: price.toString(),
        status: input.paymentId ? "completed" : "pending",
        transactionId: input.paymentId,
        paidAt: input.paymentId ? new Date() : null,
      });
      
      const paymentId = (payment as any).insertId;
      
      // إنشاء الاشتراك (دائماً pending حتى يتم تأكيد الدفع عبر Webhook)
      // للديمو: يمكن تفعيله يدوياً من لوحة الأدمن أو عبر activateSubscription API
      const [subscription] = await db.insert(userSubscriptions).values({
        userId: ctx.user.id,
        planId: input.planId,
        status: "pending", // سيتغير إلى active عبر Webhook بعد تأكيد الدفع
        startDate: startDate,
        endDate: endDate,
        autoRenew: input.autoRenew,
        billingCycle: input.billingCycle,
        lastPaymentId: paymentId,
        nextPaymentDate: input.autoRenew ? endDate : null,
      });
      
      const subscriptionId = (subscription as any).insertId;
      
      // تحديث سجل الدفع بمعرف الاشتراك
      await db.update(subscriptionPayments)
        .set({ subscriptionId: subscriptionId })
        .where(eq(subscriptionPayments.id, paymentId));

      await logCriticalAudit({
        actorId: ctx.user.id,
        action: "subscription_changed",
        entityType: "user_subscription",
        entityId: subscriptionId,
        ipAddress: extractIpFromRequest(ctx.req),
      });
      
      return { 
        success: true, 
        subscriptionId,
        message: input.paymentId ? "تم تفعيل الاشتراك بنجاح" : "تم إنشاء الاشتراك، في انتظار الدفع"
      };
    }),

  // تفعيل الاشتراك بعد تأكيد الدفع (Webhook)
  activateSubscription: publicProcedure
    .input(z.object({
      paymentId: zLocalizedNumber(),
      transactionId: z.string(),
      gatewayResponse: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      // تحديث سجل الدفع
      await db.update(subscriptionPayments)
        .set({ 
          status: "completed",
          transactionId: input.transactionId,
          gatewayResponse: input.gatewayResponse,
          paidAt: new Date(),
        })
        .where(eq(subscriptionPayments.id, input.paymentId));
      
      // الحصول على معرف الاشتراك
      const [payment] = await db.select()
        .from(subscriptionPayments)
        .where(eq(subscriptionPayments.id, input.paymentId))
        .limit(1);
      
      if (!payment) {
        throw new TRPCError({ code: "NOT_FOUND", message: "عملية الدفع غير موجودة" });
      }
      
      // تفعيل الاشتراك
      await db.update(userSubscriptions)
        .set({ status: "active" })
        .where(eq(userSubscriptions.id, payment.subscriptionId));

      await logCriticalAudit({
        actorId: payment.userId,
        action: "subscription_changed",
        entityType: "user_subscription",
        entityId: payment.subscriptionId,
        ipAddress: null,
      });
      
      return { success: true, message: "تم تفعيل الاشتراك بنجاح" };
    }),

  // إلغاء الاشتراك
  cancelSubscription: protectedProcedure
    .input(z.object({
      reason: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      const [subscription] = await db.select()
        .from(userSubscriptions)
        .where(and(
          eq(userSubscriptions.userId, ctx.user.id),
          eq(userSubscriptions.status, "active")
        ))
        .limit(1);
      
      if (!subscription) {
        throw new TRPCError({ code: "NOT_FOUND", message: "لا يوجد اشتراك نشط" });
      }
      
      await db.update(userSubscriptions)
        .set({ 
          status: "cancelled",
          cancelledAt: new Date(),
          cancelReason: input.reason,
          autoRenew: false,
        })
        .where(eq(userSubscriptions.id, subscription.id));

      await logCriticalAudit({
        actorId: ctx.user.id,
        action: "subscription_changed",
        entityType: "user_subscription",
        entityId: subscription.id,
        ipAddress: extractIpFromRequest(ctx.req),
      });
      
      return { success: true, message: "تم إلغاء الاشتراك. ستبقى الميزات متاحة حتى نهاية الفترة الحالية." };
    }),

  // التحقق من صلاحية الاشتراك
  checkSubscriptionStatus: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
    
    const [subscription] = await db.select()
      .from(userSubscriptions)
      .where(eq(userSubscriptions.userId, ctx.user.id))
      .orderBy(desc(userSubscriptions.createdAt))
      .limit(1);
    
    if (!subscription) {
      return { 
        hasSubscription: false, 
        isActive: false,
        canAccessFeatures: false,
        message: "لا يوجد اشتراك" 
      };
    }
    
    const now = new Date();
    const isExpired = new Date(subscription.endDate) < now;
    const isActive = subscription.status === "active" && !isExpired;
    const isTrial = subscription.status === "trial" && !isExpired;
    
    // تحديث حالة الاشتراك إذا انتهى
    if (isExpired && subscription.status !== "expired" && subscription.status !== "cancelled") {
      await db.update(userSubscriptions)
        .set({ status: "expired" })
        .where(eq(userSubscriptions.id, subscription.id));
    }
    
    return {
      hasSubscription: true,
      isActive: isActive || isTrial,
      isTrial,
      isExpired,
      canAccessFeatures: isActive || isTrial,
      endDate: subscription.endDate,
      daysRemaining: Math.max(0, Math.ceil((new Date(subscription.endDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))),
      message: isExpired ? "انتهى اشتراكك. يرجى التجديد للاستمرار." : (isTrial ? "أنت في فترة التجربة" : "اشتراكك نشط"),
    };
  }),

  // ===== إدارة سوق العروض =====
  
  // الحصول على اشتراك سوق العروض
  getMarketplaceSubscription: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
    
    const [subscription] = await db.select()
      .from(marketplaceSubscriptions)
      .where(eq(marketplaceSubscriptions.userId, ctx.user.id))
      .orderBy(desc(marketplaceSubscriptions.createdAt))
      .limit(1);
    
    if (!subscription) {
      return null;
    }
    
    const now = new Date();
    const isExpired = new Date(subscription.endDate) < now;
    
    return {
      ...subscription,
      isActive: subscription.status === "active" && !isExpired,
      isExpired,
    };
  }),

  // إنشاء اشتراك سوق العروض
  createMarketplaceSubscription: protectedProcedure
    .input(z.object({
      facilityId: zLocalizedNumber().optional(),
      autoRenew: z.boolean().default(false),
      paymentId: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      const MARKETPLACE_PRICE = 149.00; // سعر اشتراك سوق العروض الشهري
      
      const startDate = new Date();
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 1);
      
      const [subscription] = await db.insert(marketplaceSubscriptions).values({
        userId: ctx.user.id,
        facilityId: input.facilityId,
        status: input.paymentId ? "active" : "pending",
        startDate: startDate,
        endDate: endDate,
        autoRenew: input.autoRenew,
        price: MARKETPLACE_PRICE.toString(),
      });
      
      return { 
        success: true, 
        subscriptionId: (subscription as any).insertId,
        message: input.paymentId ? "تم تفعيل اشتراك سوق العروض" : "في انتظار الدفع"
      };
    }),

  // ===== لوحة الأدمن =====
  
  // الحصول على جميع الاشتراكات (للأدمن)
  getAllSubscriptions: protectedProcedure
    .input(z.object({
      status: z.enum(["active", "expired", "cancelled", "pending", "trial", "all"]).optional(),
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(20),
    }).optional())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      // التحقق من صلاحية الأدمن
      const [user] = await db.select().from(users).where(eq(users.id, ctx.user.id)).limit(1);
      if (!user || user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بهذا الإجراء" });
      }
      
      const offset = ((input?.page || 1) - 1) * (input?.limit || 20);
      
      let subscriptions;
      if (input?.status && input.status !== "all") {
        subscriptions = await db.select()
          .from(userSubscriptions)
          .where(eq(userSubscriptions.status, input.status))
          .orderBy(desc(userSubscriptions.createdAt))
          .limit(input?.limit || 20)
          .offset(offset);
      } else {
        subscriptions = await db.select()
          .from(userSubscriptions)
          .orderBy(desc(userSubscriptions.createdAt))
          .limit(input?.limit || 20)
          .offset(offset);
      }
      
      // إضافة بيانات المستخدم والخطة
      const enrichedSubscriptions = await Promise.all(subscriptions.map(async (sub) => {
        const [user] = await db.select({ id: users.id, name: users.name, phone: users.phone })
          .from(users)
          .where(eq(users.id, sub.userId))
          .limit(1);
        
        const [plan] = await db.select({ id: subscriptionPlans.id, nameAr: subscriptionPlans.nameAr })
          .from(subscriptionPlans)
          .where(eq(subscriptionPlans.id, sub.planId))
          .limit(1);
        
        return {
          ...sub,
          user,
          plan,
        };
      }));
      
      return enrichedSubscriptions;
    }),

  // تحديث حالة الاشتراك (للأدمن)
  updateSubscriptionStatus: protectedProcedure
    .input(z.object({
      subscriptionId: zLocalizedNumber(),
      status: z.enum(["active", "expired", "cancelled", "pending", "trial"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      // التحقق من صلاحية الأدمن
      const [user] = await db.select().from(users).where(eq(users.id, ctx.user.id)).limit(1);
      if (!user || user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بهذا الإجراء" });
      }
      
      await db.update(userSubscriptions)
        .set({ status: input.status })
        .where(eq(userSubscriptions.id, input.subscriptionId));
      
      return { success: true, message: "تم تحديث حالة الاشتراك" };
    }),

  // تحديث حالة اشتراك سوق العروض (للأدمن)
  updateMarketplaceSubscriptionStatus: protectedProcedure
    .input(z.object({
      subscriptionId: zLocalizedNumber(),
      status: z.enum(["active", "expired", "cancelled", "pending"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      // التحقق من صلاحية الأدمن
      const [user] = await db.select().from(users).where(eq(users.id, ctx.user.id)).limit(1);
      if (!user || user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بهذا الإجراء" });
      }
      
      await db.update(marketplaceSubscriptions)
        .set({ status: input.status })
        .where(eq(marketplaceSubscriptions.id, input.subscriptionId));
      
      return { success: true, message: "تم تحديث حالة اشتراك سوق العروض" };
    }),
});
