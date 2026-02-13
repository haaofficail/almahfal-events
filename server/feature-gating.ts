/**
 * Feature Gating System - منصة محفل
 * نظام التحقق من الاشتراكات والصلاحيات
 */

import { getDb } from "./db";
import { userSubscriptions, subscriptionPlans, services, marketplaceOffers } from "../drizzle/schema";
import { eq, and, count } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

// ============================================
// أنواع الميزات والحدود
// ============================================

export interface FeatureLimits {
  maxServices: number;
  maxOffers: number;
  maxBookingsPerMonth: number;
  canAccessMarketplace: boolean;
  canAccessAnalytics: boolean;
  canAccessPrioritySupport: boolean;
  canAccessCustomBranding: boolean;
}

// الحدود الافتراضية (بدون اشتراك)
const DEFAULT_LIMITS: FeatureLimits = {
  maxServices: 0,
  maxOffers: 0,
  maxBookingsPerMonth: 0,
  canAccessMarketplace: false,
  canAccessAnalytics: false,
  canAccessPrioritySupport: false,
  canAccessCustomBranding: false,
};

// الحدود للخطة الأساسية
const BASIC_LIMITS: FeatureLimits = {
  maxServices: 5,
  maxOffers: 3,
  maxBookingsPerMonth: 50,
  canAccessMarketplace: false,
  canAccessAnalytics: true,
  canAccessPrioritySupport: false,
  canAccessCustomBranding: false,
};

// الحدود للخطة المميزة
const PREMIUM_LIMITS: FeatureLimits = {
  maxServices: 20,
  maxOffers: 10,
  maxBookingsPerMonth: 200,
  canAccessMarketplace: true,
  canAccessAnalytics: true,
  canAccessPrioritySupport: true,
  canAccessCustomBranding: true,
};

// الحدود للخطة الاحترافية
const PROFESSIONAL_LIMITS: FeatureLimits = {
  maxServices: -1, // غير محدود
  maxOffers: -1, // غير محدود
  maxBookingsPerMonth: -1, // غير محدود
  canAccessMarketplace: true,
  canAccessAnalytics: true,
  canAccessPrioritySupport: true,
  canAccessCustomBranding: true,
};

// ============================================
// دوال التحقق من الاشتراك
// ============================================

/**
 * جلب حالة الاشتراك للمستخدم
 */
export async function getUserSubscriptionStatus(userId: number): Promise<{
  hasActiveSubscription: boolean;
  subscription: any | null;
  plan: any | null;
  limits: FeatureLimits;
  daysRemaining: number;
  isInGracePeriod: boolean;
}> {
  const db = await getDb();
  if (!db) {
    return {
      hasActiveSubscription: false,
      subscription: null,
      plan: null,
      limits: DEFAULT_LIMITS,
      daysRemaining: 0,
      isInGracePeriod: false,
    };
  }

  const [subscription] = await db
    .select()
    .from(userSubscriptions)
    .where(
      and(
        eq(userSubscriptions.userId, userId),
        // نقبل active, trial, past_due (في فترة السماح)
      )
    )
    .orderBy(userSubscriptions.endDate)
    .limit(1);

  if (!subscription) {
    return {
      hasActiveSubscription: false,
      subscription: null,
      plan: null,
      limits: DEFAULT_LIMITS,
      daysRemaining: 0,
      isInGracePeriod: false,
    };
  }

  // التحقق من الحالة
  const isActive = subscription.status === "active" || subscription.status === "trial";
  const isInGracePeriod = subscription.status === "past_due" && 
    subscription.gracePeriodEnd && 
    new Date() < new Date(subscription.gracePeriodEnd);

  if (!isActive && !isInGracePeriod) {
    return {
      hasActiveSubscription: false,
      subscription,
      plan: null,
      limits: DEFAULT_LIMITS,
      daysRemaining: 0,
      isInGracePeriod: false,
    };
  }

  // جلب الخطة
  const [plan] = await db
    .select()
    .from(subscriptionPlans)
    .where(eq(subscriptionPlans.id, subscription.planId))
    .limit(1);

  // حساب الأيام المتبقية
  const now = new Date();
  const endDate = new Date(subscription.endDate);
  const daysRemaining = Math.max(0, Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

  // تحديد الحدود بناءً على الخطة
  let limits = DEFAULT_LIMITS;
  if (plan) {
    // محاولة قراءة الحدود من JSON
    try {
      const planLimits = plan.limits ? JSON.parse(plan.limits) : null;
      if (planLimits) {
        limits = { ...DEFAULT_LIMITS, ...planLimits };
      } else {
        // استخدام الحدود الافتراضية بناءً على اسم الخطة
        const planName = plan.name.toLowerCase();
        if (planName.includes("premium") || planName.includes("مميز")) {
          limits = PREMIUM_LIMITS;
        } else if (planName.includes("professional") || planName.includes("احترافي")) {
          limits = PROFESSIONAL_LIMITS;
        } else {
          limits = BASIC_LIMITS;
        }
      }
    } catch {
      limits = BASIC_LIMITS;
    }
  }

  return {
    hasActiveSubscription: isActive || !!isInGracePeriod,
    subscription,
    plan,
    limits,
    daysRemaining,
    isInGracePeriod: !!isInGracePeriod,
  };
}

/**
 * التحقق من إمكانية إضافة خدمة جديدة
 */
export async function canAddService(userId: number): Promise<{
  allowed: boolean;
  reason?: string;
  currentCount: number;
  maxAllowed: number;
}> {
  const status = await getUserSubscriptionStatus(userId);
  
  if (!status.hasActiveSubscription) {
    return {
      allowed: false,
      reason: "يجب الاشتراك في خطة لإضافة خدمات",
      currentCount: 0,
      maxAllowed: 0,
    };
  }

  const db = await getDb();
  if (!db) {
    return { allowed: false, reason: "فشل الاتصال بقاعدة البيانات", currentCount: 0, maxAllowed: status.limits.maxServices };
  }

  // عد الخدمات الحالية
  const [result] = await db
    .select({ count: count() })
    .from(services)
    .where(eq(services.userId, userId));

  const currentCount = result?.count || 0;
  const maxAllowed = status.limits.maxServices;

  // -1 يعني غير محدود
  if (maxAllowed === -1) {
    return { allowed: true, currentCount, maxAllowed };
  }

  if (currentCount >= maxAllowed) {
    return {
      allowed: false,
      reason: `وصلت للحد الأقصى من الخدمات (${maxAllowed}). قم بترقية اشتراكك لإضافة المزيد.`,
      currentCount,
      maxAllowed,
    };
  }

  return { allowed: true, currentCount, maxAllowed };
}

/**
 * التحقق من إمكانية إضافة عرض جديد
 */
export async function canAddOffer(userId: number): Promise<{
  allowed: boolean;
  reason?: string;
  currentCount: number;
  maxAllowed: number;
}> {
  const status = await getUserSubscriptionStatus(userId);
  
  if (!status.hasActiveSubscription) {
    return {
      allowed: false,
      reason: "يجب الاشتراك في خطة لإضافة عروض",
      currentCount: 0,
      maxAllowed: 0,
    };
  }

  const db = await getDb();
  if (!db) {
    return { allowed: false, reason: "فشل الاتصال بقاعدة البيانات", currentCount: 0, maxAllowed: status.limits.maxOffers };
  }

  if (!status.limits.canAccessMarketplace) {
    return {
      allowed: false,
      reason: "سوق العروض متاح فقط في الخطة المميزة والاحترافية",
      currentCount: 0,
      maxAllowed: 0,
    };
  }

  // عد العروض الحالية
  const [result] = await db
    .select({ count: count() })
    .from(marketplaceOffers)
    .where(eq(marketplaceOffers.userId, userId));

  const currentCount = result?.count || 0;
  const maxAllowed = status.limits.maxOffers;

  if (maxAllowed === -1) {
    return { allowed: true, currentCount, maxAllowed };
  }

  if (currentCount >= maxAllowed) {
    return {
      allowed: false,
      reason: `وصلت للحد الأقصى من العروض (${maxAllowed}). قم بترقية اشتراكك لإضافة المزيد.`,
      currentCount,
      maxAllowed,
    };
  }

  return { allowed: true, currentCount, maxAllowed };
}

/**
 * التحقق من إمكانية استقبال حجز جديد
 */
export async function canReceiveBooking(userId: number): Promise<{
  allowed: boolean;
  reason?: string;
}> {
  const status = await getUserSubscriptionStatus(userId);
  
  if (!status.hasActiveSubscription) {
    return {
      allowed: false,
      reason: "يجب تجديد الاشتراك لاستقبال حجوزات جديدة",
    };
  }

  if (status.isInGracePeriod) {
    return {
      allowed: true,
      reason: "أنت في فترة السماح. يرجى تجديد الاشتراك لتجنب إيقاف الخدمة.",
    };
  }

  return { allowed: true };
}

// ============================================
// Middleware للتحقق من الاشتراك
// ============================================

/**
 * التحقق من وجود اشتراك نشط
 */
export async function requireActiveSubscription(userId: number): Promise<void> {
  const status = await getUserSubscriptionStatus(userId);
  
  if (!status.hasActiveSubscription) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "هذه الميزة تتطلب اشتراكاً نشطاً. يرجى الاشتراك أو تجديد اشتراكك.",
    });
  }
}

/**
 * التحقق من إمكانية الوصول لميزة معينة
 */
export async function requireFeature(
  userId: number,
  feature: keyof Pick<FeatureLimits, "canAccessMarketplace" | "canAccessAnalytics" | "canAccessPrioritySupport" | "canAccessCustomBranding">
): Promise<void> {
  const status = await getUserSubscriptionStatus(userId);
  
  if (!status.hasActiveSubscription) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "هذه الميزة تتطلب اشتراكاً نشطاً.",
    });
  }

  if (!status.limits[feature as keyof FeatureLimits]) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "هذه الميزة غير متاحة في خطتك الحالية. قم بالترقية للوصول إليها.",
    });
  }
}

// ============================================
// Grace Period Management
// ============================================

/**
 * تعيين فترة السماح للاشتراك
 */
export async function setGracePeriod(subscriptionId: number, days: number = 7): Promise<void> {
  const db = await getDb();
  if (!db) return;

  const gracePeriodEnd = new Date();
  gracePeriodEnd.setDate(gracePeriodEnd.getDate() + days);

  await db
    .update(userSubscriptions)
    .set({
      status: "past_due",
      gracePeriodEnd,
      dunningAttempts: 1,
      lastDunningAt: new Date(),
    })
    .where(eq(userSubscriptions.id, subscriptionId));
}

/**
 * زيادة محاولات التحصيل
 */
export async function incrementDunningAttempt(subscriptionId: number): Promise<void> {
  const db = await getDb();
  if (!db) return;

  const [subscription] = await db
    .select()
    .from(userSubscriptions)
    .where(eq(userSubscriptions.id, subscriptionId))
    .limit(1);

  if (!subscription) return;

  const newAttempts = (subscription.dunningAttempts || 0) + 1;

  // بعد 3 محاولات، إلغاء الاشتراك
  if (newAttempts >= 3) {
    await db
      .update(userSubscriptions)
      .set({
        status: "cancelled",
        cancelledAt: new Date(),
        cancelReason: "فشل التحصيل بعد 3 محاولات",
      })
      .where(eq(userSubscriptions.id, subscriptionId));
  } else {
    await db
      .update(userSubscriptions)
      .set({
        dunningAttempts: newAttempts,
        lastDunningAt: new Date(),
      })
      .where(eq(userSubscriptions.id, subscriptionId));
  }
}
