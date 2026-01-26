/**
 * نظام إشعارات الاشتراكات
 * - إشعار قبل 7 أيام من انتهاء الاشتراك
 * - إشعار قبل 3 أيام من انتهاء الاشتراك
 * - إشعار قبل يوم واحد من انتهاء الاشتراك
 * - إشعار عند انتهاء الاشتراك
 */

import { getDb } from "./db";
import { userSubscriptions, subscriptionPlans, users, notifications } from "../drizzle/schema";
import { eq, and, lte, gte, sql } from "drizzle-orm";

// أنواع الإشعارات
const NOTIFICATION_TYPES = {
  EXPIRING_7_DAYS: "subscription_expiring_7_days",
  EXPIRING_3_DAYS: "subscription_expiring_3_days",
  EXPIRING_1_DAY: "subscription_expiring_1_day",
  EXPIRED: "subscription_expired",
};

// إرسال إشعار للمستخدم
async function sendNotification(
  db: any,
  userId: number,
  type: string,
  title: string,
  message: string,
  data?: any
) {
  try {
    // التحقق من عدم إرسال نفس الإشعار مسبقاً (خلال 24 ساعة)
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    const existingNotification = await db
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, userId),
          sql`${notifications.type} = ${type}`,
          gte(notifications.createdAt, oneDayAgo)
        )
      )
      .limit(1);

    if (existingNotification.length > 0) {
      console.log(`[Subscription Notifications] إشعار ${type} مرسل مسبقاً للمستخدم ${userId}`);
      return false;
    }

    // إنشاء الإشعار
    await db.insert(notifications).values({
      userId,
      type: "custom" as const, // نستخدم custom كنوع عام لإشعارات الاشتراك
      title,
      message,
      relatedType: type, // نحفظ النوع الفعلي هنا
      isRead: false,
    });

    console.log(`[Subscription Notifications] تم إرسال إشعار ${type} للمستخدم ${userId}`);
    return true;
  } catch (error) {
    console.error(`[Subscription Notifications] خطأ في إرسال الإشعار:`, error);
    return false;
  }
}

// التحقق من الاشتراكات القريبة من الانتهاء
export async function checkExpiringSubscriptions() {
  console.log("[Subscription Notifications] بدء التحقق من الاشتراكات...");

  const db = await getDb();
  if (!db) {
    console.error("[Subscription Notifications] فشل الاتصال بقاعدة البيانات");
    return;
  }

  const now = new Date();
  const in7Days = new Date();
  in7Days.setDate(now.getDate() + 7);
  const in3Days = new Date();
  in3Days.setDate(now.getDate() + 3);
  const in1Day = new Date();
  in1Day.setDate(now.getDate() + 1);

  try {
    // الحصول على جميع الاشتراكات النشطة
    const activeSubscriptions = await db
      .select({
        subscription: userSubscriptions,
        user: users,
        plan: subscriptionPlans,
      })
      .from(userSubscriptions)
      .innerJoin(users, eq(userSubscriptions.userId, users.id))
      .innerJoin(subscriptionPlans, eq(userSubscriptions.planId, subscriptionPlans.id))
      .where(eq(userSubscriptions.status, "active"));

    let notificationsSent = 0;

    for (const { subscription, user, plan } of activeSubscriptions) {
      const endDate = new Date(subscription.endDate);
      const daysRemaining = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      // إشعار قبل 7 أيام
      if (daysRemaining === 7) {
        const sent = await sendNotification(
          db,
          user.id,
          NOTIFICATION_TYPES.EXPIRING_7_DAYS,
          "اشتراكك على وشك الانتهاء",
          `متبقي 7 أيام على انتهاء اشتراكك في خطة "${plan.nameAr}". جدد الآن للاستمرار في الاستفادة من جميع الميزات.`,
          { subscriptionId: subscription.id, planId: plan.id, daysRemaining: 7 }
        );
        if (sent) notificationsSent++;
      }

      // إشعار قبل 3 أيام
      if (daysRemaining === 3) {
        const sent = await sendNotification(
          db,
          user.id,
          NOTIFICATION_TYPES.EXPIRING_3_DAYS,
          "⚠️ اشتراكك ينتهي قريباً",
          `متبقي 3 أيام فقط على انتهاء اشتراكك في خطة "${plan.nameAr}". لا تفقد الوصول إلى خدماتك!`,
          { subscriptionId: subscription.id, planId: plan.id, daysRemaining: 3 }
        );
        if (sent) notificationsSent++;
      }

      // إشعار قبل يوم واحد
      if (daysRemaining === 1) {
        const sent = await sendNotification(
          db,
          user.id,
          NOTIFICATION_TYPES.EXPIRING_1_DAY,
          "🚨 آخر يوم في اشتراكك",
          `اشتراكك في خطة "${plan.nameAr}" ينتهي غداً! جدد الآن لتجنب انقطاع الخدمة.`,
          { subscriptionId: subscription.id, planId: plan.id, daysRemaining: 1 }
        );
        if (sent) notificationsSent++;
      }

      // إشعار عند الانتهاء
      if (daysRemaining <= 0 && subscription.status === "active") {
        // تحديث حالة الاشتراك إلى منتهي
        await db
          .update(userSubscriptions)
          .set({ status: "expired" })
          .where(eq(userSubscriptions.id, subscription.id));

        const sent = await sendNotification(
          db,
          user.id,
          NOTIFICATION_TYPES.EXPIRED,
          "❌ انتهى اشتراكك",
          `انتهى اشتراكك في خطة "${plan.nameAr}". جدد الآن لاستعادة الوصول إلى جميع الميزات.`,
          { subscriptionId: subscription.id, planId: plan.id, daysRemaining: 0 }
        );
        if (sent) notificationsSent++;
      }
    }

    console.log(`[Subscription Notifications] تم إرسال ${notificationsSent} إشعار`);
    return { success: true, notificationsSent };
  } catch (error) {
    console.error("[Subscription Notifications] خطأ:", error);
    return { success: false, error };
  }
}

// تشغيل التحقق يومياً
export function startSubscriptionNotificationCron() {
  console.log("[Subscription Notifications] بدء تشغيل الـ cron job...");

  // تشغيل فوري عند بدء السيرفر
  checkExpiringSubscriptions();

  // تشغيل كل 6 ساعات
  setInterval(() => {
    checkExpiringSubscriptions();
  }, 6 * 60 * 60 * 1000);
}
