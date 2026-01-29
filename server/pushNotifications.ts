/**
 * نظام إشعارات التطبيق (Push Notifications)
 * يدعم iOS + Android + Web
 */

import { getDb } from "./db";
import { pushTokens, pushNotificationsLog } from "../drizzle/schema";
import { eq, and, inArray } from "drizzle-orm";

// Expo Push Notification API
const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";

interface PushMessage {
  to: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  sound?: "default" | null;
  badge?: number;
  channelId?: string;
  priority?: "default" | "normal" | "high";
  ttl?: number;
}

interface SendNotificationOptions {
  userId?: number;
  userIds?: number[];
  targetRole?: "all" | "user" | "provider" | "admin";
  title: string;
  body: string;
  data?: Record<string, unknown>;
  type: "booking_new" | "booking_confirmed" | "booking_cancelled" | "payment_success" | "payment_failed" | "reminder" | "subscription_expiring" | "subscription_expired" | "general" | "promo";
  sentBy?: number;
}

/**
 * تسجيل توكن الإشعارات للمستخدم
 */
export async function registerPushToken(
  userId: number,
  token: string,
  platform: "ios" | "android" | "web",
  deviceName?: string
): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  try {
    // التحقق من وجود التوكن
    const existing = await db
      .select()
      .from(pushTokens)
      .where(eq(pushTokens.token, token))
      .limit(1);

    if (existing.length > 0) {
      // تحديث التوكن الموجود
      await db
        .update(pushTokens)
        .set({
          userId,
          platform,
          deviceName,
          isActive: true,
          lastUsedAt: new Date(),
        })
        .where(eq(pushTokens.token, token));
    } else {
      // إضافة توكن جديد
      await db.insert(pushTokens).values({
        userId,
        token,
        platform,
        deviceName,
        isActive: true,
      });
    }

    console.log(`[Push] Token registered for user ${userId}`);
    return true;
  } catch (error) {
    console.error("[Push] Error registering token:", error);
    return false;
  }
}

/**
 * إلغاء تسجيل توكن الإشعارات
 */
export async function unregisterPushToken(token: string): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  try {
    await db
      .update(pushTokens)
      .set({ isActive: false })
      .where(eq(pushTokens.token, token));

    console.log(`[Push] Token unregistered: ${token.substring(0, 20)}...`);
    return true;
  } catch (error) {
    console.error("[Push] Error unregistering token:", error);
    return false;
  }
}

/**
 * الحصول على توكنات المستخدم
 */
export async function getUserTokens(userId: number): Promise<string[]> {
  const db = await getDb();
  if (!db) return [];
  
  const tokens = await db
    .select({ token: pushTokens.token })
    .from(pushTokens)
    .where(and(eq(pushTokens.userId, userId), eq(pushTokens.isActive, true)));

  return tokens.map((t) => t.token);
}

/**
 * الحصول على توكنات حسب الدور
 */
export async function getTokensByRole(role: "all" | "user" | "provider" | "admin"): Promise<string[]> {
  const db = await getDb();
  if (!db) return [];
  
  // نستخدم استعلام بسيط لجلب جميع التوكنات النشطة
  const tokens = await db
    .select({ token: pushTokens.token })
    .from(pushTokens)
    .where(eq(pushTokens.isActive, true));

  return tokens.map((t) => t.token);
}

/**
 * إرسال إشعار عبر Expo Push API
 */
async function sendToExpo(messages: PushMessage[]): Promise<{ success: number; failed: number; errors: string[] }> {
  if (messages.length === 0) {
    return { success: 0, failed: 0, errors: [] };
  }

  try {
    const response = await fetch(EXPO_PUSH_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(messages),
    });

    const result = await response.json();
    
    let success = 0;
    let failed = 0;
    const errors: string[] = [];

    if (result.data) {
      for (const ticket of result.data) {
        if (ticket.status === "ok") {
          success++;
        } else {
          failed++;
          if (ticket.message) {
            errors.push(ticket.message);
          }
        }
      }
    }

    return { success, failed, errors };
  } catch (error) {
    console.error("[Push] Expo API error:", error);
    return { success: 0, failed: messages.length, errors: [String(error)] };
  }
}

/**
 * إرسال إشعار للمستخدمين
 */
export async function sendPushNotification(options: SendNotificationOptions): Promise<{
  success: boolean;
  sentCount: number;
  failedCount: number;
  logId?: number;
}> {
  const db = await getDb();
  if (!db) return { success: false, sentCount: 0, failedCount: 0 };
  
  const { userId, userIds, targetRole, title, body, data, type, sentBy } = options;

  // جمع التوكنات
  let tokens: string[] = [];

  if (userId) {
    tokens = await getUserTokens(userId);
  } else if (userIds && userIds.length > 0) {
    for (const uid of userIds) {
      const userTokens = await getUserTokens(uid);
      tokens.push(...userTokens);
    }
  } else if (targetRole) {
    tokens = await getTokensByRole(targetRole);
  }

  // إزالة التكرارات
  tokens = Array.from(new Set(tokens));

  if (tokens.length === 0) {
    console.log("[Push] No tokens found for notification");
    return { success: false, sentCount: 0, failedCount: 0 };
  }

  // تحضير الرسائل
  const messages: PushMessage[] = tokens.map((token) => ({
    to: token,
    title,
    body,
    data: {
      ...data,
      type,
      timestamp: Date.now(),
    },
    sound: "default",
    priority: "high",
  }));

  // إرسال الإشعارات
  const result = await sendToExpo(messages);

  // تسجيل الإشعار في قاعدة البيانات
  const logEntry = await db.insert(pushNotificationsLog).values({
    userId: userId || null,
    targetRole: targetRole || null,
    title,
    body,
    data: data ? JSON.stringify(data) : null,
    type,
    status: result.failed === 0 ? "sent" : result.success === 0 ? "failed" : "partial",
    sentCount: result.success,
    failedCount: result.failed,
    errorMessage: result.errors.length > 0 ? result.errors.join("; ") : null,
    sentBy: sentBy || null,
    sentAt: new Date(),
  });

  console.log(`[Push] Notification sent: ${result.success} success, ${result.failed} failed`);

  return {
    success: result.success > 0,
    sentCount: result.success,
    failedCount: result.failed,
    logId: (logEntry as any).insertId,
  };
}

/**
 * إرسال إشعار حجز جديد للمورد
 */
export async function notifyVendorNewBooking(
  vendorUserId: number,
  customerName: string,
  serviceName: string,
  bookingDate: string,
  bookingId: number
): Promise<boolean> {
  const result = await sendPushNotification({
    userId: vendorUserId,
    title: "🎉 حجز جديد!",
    body: `${customerName} حجز ${serviceName} بتاريخ ${bookingDate}`,
    data: {
      deepLink: `/vendor/bookings/${bookingId}`,
      bookingId,
    },
    type: "booking_new",
  });

  return result.success;
}

/**
 * إرسال إشعار تأكيد الحجز للعميل
 */
export async function notifyCustomerBookingConfirmed(
  customerUserId: number,
  serviceName: string,
  vendorName: string,
  bookingId: number
): Promise<boolean> {
  const result = await sendPushNotification({
    userId: customerUserId,
    title: "✅ تم تأكيد حجزك",
    body: `${vendorName} أكد حجزك لـ ${serviceName}`,
    data: {
      deepLink: `/bookings/${bookingId}`,
      bookingId,
    },
    type: "booking_confirmed",
  });

  return result.success;
}

/**
 * إرسال تذكير بالمناسبة
 */
export async function notifyEventReminder(
  userId: number,
  eventName: string,
  daysLeft: number,
  eventId: number
): Promise<boolean> {
  const result = await sendPushNotification({
    userId,
    title: "⏰ تذكير بمناسبتك",
    body: daysLeft === 0
      ? `مناسبتك "${eventName}" اليوم!`
      : `باقي ${daysLeft} يوم على مناسبتك "${eventName}"`,
    data: {
      deepLink: `/events/${eventId}`,
      eventId,
    },
    type: "reminder",
  });

  return result.success;
}

/**
 * إرسال إشعار انتهاء الاشتراك
 */
export async function notifySubscriptionExpiring(
  userId: number,
  daysLeft: number
): Promise<boolean> {
  const result = await sendPushNotification({
    userId,
    title: "⚠️ اشتراكك على وشك الانتهاء",
    body: `باقي ${daysLeft} يوم على انتهاء اشتراكك. جدد الآن للاستمرار`,
    data: {
      deepLink: "/subscription",
    },
    type: "subscription_expiring",
  });

  return result.success;
}

/**
 * إرسال إشعار عام لجميع المستخدمين
 */
export async function sendBroadcastNotification(
  title: string,
  body: string,
  targetRole: "all" | "user" | "provider" | "admin" = "all",
  sentBy?: number
): Promise<{ success: boolean; sentCount: number; failedCount: number }> {
  return sendPushNotification({
    targetRole,
    title,
    body,
    type: "general",
    sentBy,
  });
}

/**
 * إرسال إشعار عرض خاص
 */
export async function sendPromoNotification(
  title: string,
  body: string,
  targetRole: "all" | "user" | "provider" = "all",
  sentBy?: number
): Promise<{ success: boolean; sentCount: number; failedCount: number }> {
  return sendPushNotification({
    targetRole,
    title: `🎁 ${title}`,
    body,
    type: "promo",
    sentBy,
  });
}
