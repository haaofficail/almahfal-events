/**
 * Subscription Middleware
 * التحقق من حالة الاشتراك قبل السماح بالوصول للميزات المحمية
 */

import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { userSubscriptions, marketplaceSubscriptions, facilities } from "../drizzle/schema";
import { eq, and, desc, gte } from "drizzle-orm";

// أنواع حالات الاشتراك
export type SubscriptionStatus = "active" | "trial" | "pending" | "expired" | "cancelled";

// نتيجة التحقق من الاشتراك
export interface SubscriptionCheckResult {
  hasSubscription: boolean;
  isActive: boolean;
  isTrial: boolean;
  isExpired: boolean;
  isPending: boolean;
  canAccessFeatures: boolean;
  status: SubscriptionStatus | null;
  endDate: Date | null;
  daysRemaining: number;
  message: string;
}

/**
 * التحقق من حالة اشتراك المستخدم
 */
export async function checkUserSubscription(userId: number): Promise<SubscriptionCheckResult> {
  const db = await getDb();
  if (!db) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
  }

  const [subscription] = await db.select()
    .from(userSubscriptions)
    .where(eq(userSubscriptions.userId, userId))
    .orderBy(desc(userSubscriptions.createdAt))
    .limit(1);

  if (!subscription) {
    return {
      hasSubscription: false,
      isActive: false,
      isTrial: false,
      isExpired: false,
      isPending: false,
      canAccessFeatures: false,
      status: null,
      endDate: null,
      daysRemaining: 0,
      message: "لا يوجد اشتراك. يرجى الاشتراك للوصول إلى هذه الميزة."
    };
  }

  const now = new Date();
  const endDate = new Date(subscription.endDate);
  const isExpired = endDate < now;
  const isActive = subscription.status === "active" && !isExpired;
  const isTrial = subscription.status === "trial" && !isExpired;
  const isPending = subscription.status === "pending";
  const canAccessFeatures = isActive || isTrial;

  // تحديث حالة الاشتراك إذا انتهى
  if (isExpired && subscription.status !== "expired" && subscription.status !== "cancelled") {
    await db.update(userSubscriptions)
      .set({ status: "expired" })
      .where(eq(userSubscriptions.id, subscription.id));
  }

  const daysRemaining = Math.max(0, Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

  let message = "";
  if (isPending) {
    message = "اشتراكك في انتظار تأكيد الدفع.";
  } else if (isExpired) {
    message = "انتهى اشتراكك. يرجى التجديد للاستمرار في استخدام الميزات.";
  } else if (isTrial) {
    message = `أنت في فترة التجربة. متبقي ${daysRemaining} يوم.`;
  } else if (isActive) {
    message = `اشتراكك نشط. متبقي ${daysRemaining} يوم.`;
  }

  return {
    hasSubscription: true,
    isActive,
    isTrial,
    isExpired,
    isPending,
    canAccessFeatures,
    status: subscription.status as SubscriptionStatus,
    endDate,
    daysRemaining,
    message
  };
}

/**
 * التحقق من اشتراك سوق العروض
 */
export async function checkMarketplaceSubscription(userId: number): Promise<{
  hasSubscription: boolean;
  isActive: boolean;
  canShowInMarketplace: boolean;
  message: string;
}> {
  const db = await getDb();
  if (!db) {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
  }

  const [subscription] = await db.select()
    .from(marketplaceSubscriptions)
    .where(eq(marketplaceSubscriptions.userId, userId))
    .orderBy(desc(marketplaceSubscriptions.createdAt))
    .limit(1);

  if (!subscription) {
    return {
      hasSubscription: false,
      isActive: false,
      canShowInMarketplace: false,
      message: "لا يوجد اشتراك في سوق العروض. اشترك للظهور في السوق."
    };
  }

  const now = new Date();
  const isExpired = new Date(subscription.endDate) < now;
  const isActive = subscription.status === "active" && !isExpired;

  // تحديث حالة الاشتراك إذا انتهى
  if (isExpired && subscription.status === "active") {
    await db.update(marketplaceSubscriptions)
      .set({ status: "expired" })
      .where(eq(marketplaceSubscriptions.id, subscription.id));
  }

  return {
    hasSubscription: true,
    isActive,
    canShowInMarketplace: isActive,
    message: isActive ? "اشتراكك في السوق نشط." : "انتهى اشتراكك في السوق. جدد للظهور مجدداً."
  };
}

/**
 * التحقق من إمكانية إضافة خدمة جديدة
 * يتطلب اشتراك نشط
 */
export async function canAddService(userId: number): Promise<{ allowed: boolean; message: string }> {
  const subscription = await checkUserSubscription(userId);
  
  if (!subscription.canAccessFeatures) {
    return {
      allowed: false,
      message: subscription.isPending 
        ? "لا يمكنك إضافة خدمات حتى يتم تأكيد الدفع."
        : subscription.isExpired
          ? "انتهى اشتراكك. جدد اشتراكك لإضافة خدمات جديدة."
          : "يجب الاشتراك أولاً لإضافة خدمات."
    };
  }

  return { allowed: true, message: "يمكنك إضافة خدمات." };
}

/**
 * التحقق من إمكانية استقبال حجوزات جديدة
 * يتطلب اشتراك نشط
 */
export async function canReceiveBookings(userId: number): Promise<{ allowed: boolean; message: string }> {
  const subscription = await checkUserSubscription(userId);
  
  if (!subscription.canAccessFeatures) {
    return {
      allowed: false,
      message: subscription.isPending 
        ? "لا يمكنك استقبال حجوزات حتى يتم تأكيد الدفع."
        : subscription.isExpired
          ? "انتهى اشتراكك. جدد اشتراكك لاستقبال حجوزات جديدة."
          : "يجب الاشتراك أولاً لاستقبال حجوزات."
    };
  }

  return { allowed: true, message: "يمكنك استقبال حجوزات." };
}

/**
 * التحقق من إمكانية الظهور في السوق
 * يتطلب اشتراك أساسي نشط + اشتراك سوق العروض
 */
export async function canAppearInMarketplace(userId: number): Promise<{ allowed: boolean; message: string }> {
  // أولاً: التحقق من الاشتراك الأساسي
  const baseSubscription = await checkUserSubscription(userId);
  
  if (!baseSubscription.canAccessFeatures) {
    return {
      allowed: false,
      message: "يجب أن يكون لديك اشتراك أساسي نشط للظهور في السوق."
    };
  }

  // ثانياً: التحقق من اشتراك السوق
  const marketplaceSubscription = await checkMarketplaceSubscription(userId);
  
  if (!marketplaceSubscription.canShowInMarketplace) {
    return {
      allowed: false,
      message: marketplaceSubscription.message
    };
  }

  return { allowed: true, message: "يمكنك الظهور في السوق." };
}

/**
 * التحقق من إمكانية إضافة عرض في سوق العروض
 * يتطلب اشتراك أساسي نشط + اشتراك سوق العروض
 */
export async function canAddMarketplaceOffer(userId: number): Promise<{ allowed: boolean; message: string }> {
  return canAppearInMarketplace(userId);
}

/**
 * إخفاء المنشآت التي انتهى اشتراكها من نتائج البحث
 */
export async function getVisibleFacilityIds(): Promise<number[]> {
  const db = await getDb();
  if (!db) return [];

  const now = new Date();
  
  // جلب جميع الاشتراكات النشطة
  const activeSubscriptions = await db.select({
    userId: userSubscriptions.userId
  })
  .from(userSubscriptions)
  .where(
    and(
      eq(userSubscriptions.status, "active"),
      gte(userSubscriptions.endDate, now)
    )
  );

  const activeUserIds = activeSubscriptions.map(s => s.userId);
  
  if (activeUserIds.length === 0) return [];

  // جلب المنشآت التابعة للمستخدمين النشطين
  const visibleFacilities = await db.select({
    id: facilities.id
  })
  .from(facilities)
  .where(eq(facilities.isActive, true));

  // فلترة المنشآت حسب المستخدمين النشطين
  // ملاحظة: هذا يتطلب ربط المنشأة بالمستخدم
  // حالياً نعيد جميع المنشآت النشطة
  return visibleFacilities.map(f => f.id);
}

/**
 * رسائل الخطأ الموحدة
 */
export const SUBSCRIPTION_ERRORS = {
  NO_SUBSCRIPTION: "لا يوجد اشتراك. يرجى الاشتراك للوصول إلى هذه الميزة.",
  SUBSCRIPTION_EXPIRED: "انتهى اشتراكك. يرجى التجديد للاستمرار.",
  SUBSCRIPTION_PENDING: "اشتراكك في انتظار تأكيد الدفع.",
  FEATURE_LOCKED: "هذه الميزة غير متاحة في خطتك الحالية.",
  MARKETPLACE_SUBSCRIPTION_REQUIRED: "يجب الاشتراك في سوق العروض للظهور في السوق.",
};
