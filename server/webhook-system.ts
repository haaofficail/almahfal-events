/**
 * نظام Webhook Events - منصة محفل
 * إرسال أحداث للأنظمة الخارجية
 */

import { getDb } from "./db";
import { webhookEndpoints, webhookLogs } from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";
import crypto from "crypto";

// أنواع الأحداث المدعومة
export type WebhookEventType = 
  | "booking.created"
  | "booking.updated"
  | "booking.confirmed"
  | "booking.cancelled"
  | "booking.completed"
  | "vendor.confirmed"
  | "vendor.rejected"
  | "payment.pending"
  | "payment.completed"
  | "payment.failed"
  | "task.created"
  | "task.updated"
  | "task.completed"
  | "reminder.sent"
  | "invoice.created"
  | "invoice.paid";

// واجهة حدث Webhook
export interface WebhookEvent {
  id: string;
  type: WebhookEventType;
  timestamp: string;
  data: Record<string, any>;
  metadata?: {
    bookingId?: number;
    userId?: number;
    vendorId?: number;
    serviceId?: number;
  };
}

// واجهة نقطة نهاية Webhook
export interface WebhookEndpoint {
  id: number;
  userId: number;
  url: string;
  secret: string;
  events: WebhookEventType[];
  isActive: boolean;
  createdAt: Date;
}

/**
 * توليد معرف فريد للحدث
 */
function generateEventId(): string {
  return `evt_${Date.now()}_${crypto.randomBytes(8).toString("hex")}`;
}

/**
 * توليد توقيع HMAC للحدث
 */
function generateSignature(payload: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
}

/**
 * إرسال حدث Webhook
 */
export async function sendWebhookEvent(
  eventType: WebhookEventType,
  data: Record<string, any>,
  metadata?: WebhookEvent["metadata"]
): Promise<{ sent: number; failed: number }> {
  const db = await getDb();
  if (!db) return { sent: 0, failed: 0 };

  // جلب جميع نقاط النهاية المفعلة لهذا النوع من الأحداث
  const endpoints = await db
    .select()
    .from(webhookEndpoints)
    .where(eq(webhookEndpoints.isActive, true));

  // فلترة النقاط التي تستمع لهذا الحدث
  const relevantEndpoints = endpoints.filter(ep => {
    const events = JSON.parse(ep.events || "[]") as WebhookEventType[];
    return events.includes(eventType) || events.includes("*" as any);
  });

  if (relevantEndpoints.length === 0) {
    return { sent: 0, failed: 0 };
  }

  // إنشاء الحدث
  const event: WebhookEvent = {
    id: generateEventId(),
    type: eventType,
    timestamp: new Date().toISOString(),
    data,
    metadata,
  };

  let sent = 0;
  let failed = 0;

  // إرسال لكل نقطة نهاية
  for (const endpoint of relevantEndpoints) {
    const result = await deliverWebhook(endpoint, event);
    if (result.success) {
      sent++;
    } else {
      failed++;
      // جدولة إعادة المحاولة
      await scheduleRetry(endpoint.id, event, result.error);
    }
  }

  return { sent, failed };
}

/**
 * تسليم Webhook لنقطة نهاية محددة
 */
async function deliverWebhook(
  endpoint: any,
  event: WebhookEvent
): Promise<{ success: boolean; statusCode?: number; error?: string }> {
  const db = await getDb();
  if (!db) return { success: false, error: "Database connection failed" };

  const payload = JSON.stringify(event);
  const signature = generateSignature(payload, endpoint.secret);

  const startTime = Date.now();

  try {
    const response = await fetch(endpoint.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Webhook-Signature": signature,
        "X-Webhook-Event": event.type,
        "X-Webhook-Id": event.id,
        "X-Webhook-Timestamp": event.timestamp,
      },
      body: payload,
      signal: AbortSignal.timeout(30000), // 30 ثانية timeout
    });

    const duration = Date.now() - startTime;
    const success = response.status >= 200 && response.status < 300;

    // تسجيل في السجل
    await db.insert(webhookLogs).values({
      endpointId: endpoint.id,
      eventId: event.id,
      eventType: event.type,
      payload: payload,
      statusCode: response.status,
      responseBody: await response.text().catch(() => ""),
      duration,
      success,
    });

    return { success, statusCode: response.status };
  } catch (error: any) {
    const duration = Date.now() - startTime;

    // تسجيل الفشل
    await db.insert(webhookLogs).values({
      endpointId: endpoint.id,
      eventId: event.id,
      eventType: event.type,
      payload: payload,
      statusCode: 0,
      responseBody: error.message,
      duration,
      success: false,
    });

    return { success: false, error: error.message };
  }
}

/**
 * جدولة إعادة المحاولة
 */
async function scheduleRetry(
  endpointId: number,
  event: WebhookEvent,
  error?: string
): Promise<void> {
  const db = await getDb();
  if (!db) return;

  // التحقق من عدد المحاولات السابقة
  const previousAttempts = await db
    .select()
    .from(webhookLogs)
    .where(
      and(
        eq(webhookLogs.endpointId, endpointId),
        eq(webhookLogs.eventId, event.id)
      )
    );

  const attemptCount = previousAttempts.length;

  // الحد الأقصى 5 محاولات
  if (attemptCount >= 5) {
    console.log(`[Webhook] Max retries reached for event ${event.id}`);
    return;
  }

  // حساب وقت الانتظار (exponential backoff)
  const delays = [60, 300, 900, 3600, 7200]; // 1m, 5m, 15m, 1h, 2h
  const delay = delays[attemptCount] || 7200;

  console.log(`[Webhook] Scheduling retry for event ${event.id} in ${delay}s (attempt ${attemptCount + 1})`);

  // في بيئة الإنتاج، استخدم job queue مثل Bull أو Agenda
  // هنا نستخدم setTimeout للتبسيط
  setTimeout(async () => {
    const endpoint = await db
      .select()
      .from(webhookEndpoints)
      .where(eq(webhookEndpoints.id, endpointId))
      .limit(1);

    if (endpoint[0] && endpoint[0].isActive) {
      await deliverWebhook(endpoint[0], event);
    }
  }, delay * 1000);
}

/**
 * إنشاء نقطة نهاية Webhook جديدة
 */
export async function createWebhookEndpoint(params: {
  userId: number;
  url: string;
  events: WebhookEventType[];
  description?: string;
}): Promise<{ id: number; secret: string } | null> {
  const db = await getDb();
  if (!db) return null;

  // توليد سر عشوائي
  const secret = `whsec_${crypto.randomBytes(32).toString("hex")}`;

  const [result] = await db.insert(webhookEndpoints).values({
    userId: params.userId,
    url: params.url,
    secret,
    events: JSON.stringify(params.events),
    description: params.description || null,
    isActive: true,
  });

  return { id: (result as any).insertId, secret };
}

/**
 * حذف نقطة نهاية Webhook
 */
export async function deleteWebhookEndpoint(
  endpointId: number,
  userId: number
): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  await db
    .delete(webhookEndpoints)
    .where(
      and(
        eq(webhookEndpoints.id, endpointId),
        eq(webhookEndpoints.userId, userId)
      )
    );

  return true;
}

/**
 * جلب سجل Webhook
 */
export async function getWebhookLogs(
  endpointId: number,
  limit: number = 50
): Promise<any[]> {
  const db = await getDb();
  if (!db) return [];

  const logs = await db
    .select()
    .from(webhookLogs)
    .where(eq(webhookLogs.endpointId, endpointId))
    .orderBy(desc(webhookLogs.createdAt))
    .limit(limit);

  return logs;
}

// ===== Helper functions للاستخدام في الكود =====

/**
 * إرسال حدث إنشاء حجز
 */
export async function emitBookingCreated(booking: any): Promise<void> {
  await sendWebhookEvent("booking.created", {
    booking_id: booking.id,
    service_id: booking.serviceId,
    user_id: booking.userId,
    start_date: booking.startDate,
    end_date: booking.endDate,
    total_price: booking.totalPrice,
    status: booking.status,
  }, {
    bookingId: booking.id,
    userId: booking.userId,
    serviceId: booking.serviceId,
  });
}

/**
 * إرسال حدث تحديث حجز
 */
export async function emitBookingUpdated(booking: any, changes: Record<string, any>): Promise<void> {
  await sendWebhookEvent("booking.updated", {
    booking_id: booking.id,
    changes,
    current_status: booking.status,
  }, {
    bookingId: booking.id,
    userId: booking.userId,
  });
}

/**
 * إرسال حدث تأكيد المورد
 */
export async function emitVendorConfirmed(booking: any, vendorId: number): Promise<void> {
  await sendWebhookEvent("vendor.confirmed", {
    booking_id: booking.id,
    vendor_id: vendorId,
    confirmed_at: new Date().toISOString(),
  }, {
    bookingId: booking.id,
    vendorId,
  });
}

/**
 * إرسال حدث تحديث الدفع
 */
export async function emitPaymentUpdated(booking: any, paymentStatus: string): Promise<void> {
  await sendWebhookEvent("payment.completed", {
    booking_id: booking.id,
    payment_status: paymentStatus,
    updated_at: new Date().toISOString(),
  }, {
    bookingId: booking.id,
    userId: booking.userId,
  });
}

/**
 * إرسال حدث تحديث مهمة
 */
export async function emitTaskUpdated(task: any, changes: Record<string, any>): Promise<void> {
  await sendWebhookEvent("task.updated", {
    task_id: task.id,
    booking_id: task.mahfalBookingId,
    changes,
    current_status: task.status,
  }, {
    bookingId: task.mahfalBookingId,
  });
}

/**
 * إرسال حدث تذكير
 */
export async function emitReminderSent(booking: any, reminderType: string): Promise<void> {
  await sendWebhookEvent("reminder.sent", {
    booking_id: booking.id,
    reminder_type: reminderType,
    sent_at: new Date().toISOString(),
  }, {
    bookingId: booking.id,
    userId: booking.userId,
  });
}
