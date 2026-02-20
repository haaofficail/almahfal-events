/**
 * Stripe Webhook Handler - منصة محفل
 * معالجة أحداث Stripe مع Idempotency
 */

import crypto from "crypto";
import { getDb } from "./db";
import { userSubscriptions, subscriptionPayments, idempotencyKeys, auditLogs } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { getEnvConfig } from "./environment";
import { appLogger } from "./logger";
import { logCriticalAudit } from "./security-audit";

export interface StripeEvent {
  id: string;
  type: string;
  data: { object: any };
  created: number;
}

export interface WebhookResult {
  success: boolean;
  message?: string;
  error?: string;
}

export function verifyStripeSignature(payload: string, signature: string, secret: string): boolean {
  const config = getEnvConfig();
  const isProduction = process.env.NODE_ENV === "production" || process.env.MAHFAL_ENV === "production";
  if (config.skipStripeWebhookVerification && !isProduction) {
    appLogger.info("stripe_webhook.signature_skipped_demo");
    return true;
  }
  
  try {
    const parts = signature.split(",");
    const timestamp = parts.find(p => p.startsWith("t="))?.split("=")[1];
    const v1 = parts.find(p => p.startsWith("v1="))?.split("=")[1];
    if (!timestamp || !v1) return false;
    
    const signedPayload = `${timestamp}.${payload}`;
    const expectedSignature = crypto.createHmac("sha256", secret).update(signedPayload).digest("hex");
    return crypto.timingSafeEqual(Buffer.from(v1), Buffer.from(expectedSignature));
  } catch {
    return false;
  }
}

async function checkIdempotency(eventId: string): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  try {
    const [existing] = await db.select()
      .from(idempotencyKeys)
      .where(eq(idempotencyKeys.key, `stripe_webhook_${eventId}`))
      .limit(1);
    return !!existing;
  } catch {
    return false;
  }
}

async function saveIdempotency(eventId: string, result: WebhookResult): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);
  
  try {
    await db.insert(idempotencyKeys).values({
      key: `stripe_webhook_${eventId}`,
      userId: 0,
      endpoint: "stripe_webhook",
      requestHash: crypto.createHash("sha256").update(eventId).digest("hex"),
      responseStatus: result.success ? 200 : 500,
      responseBody: JSON.stringify(result),
      expiresAt,
    });
  } catch {
    // Key already exists
  }
}

async function logWebhookEvent(eventId: string, eventType: string, success: boolean, details: any): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  try {
    await db.insert(auditLogs).values({
      action: "stripe_webhook",
      resource: "subscription",
      resourceId: details.subscriptionId || 0,
      metadata: JSON.stringify({ eventId, eventType, ...details }),
      success,
      userIp: "webhook",
      userAgent: "Stripe",
    });
  } catch (error) {
    console.error("[Stripe Webhook] Failed to log event:", error);
  }
}

export async function handleStripeWebhook(event: StripeEvent): Promise<WebhookResult> {
  appLogger.info("stripe_webhook.received", { eventId: event.id, eventType: event.type });
  
  if (await checkIdempotency(event.id)) {
    appLogger.warn("stripe_webhook.duplicate_replay", { eventId: event.id, eventType: event.type });
    await logCriticalAudit({
      action: "webhook_replay_blocked",
      entityType: "stripe_webhook",
      entityId: null,
      actorId: 0,
      ipAddress: "webhook",
    });
    return { success: true, message: "Event already processed" };
  }
  
  let result: WebhookResult;
  
  try {
    switch (event.type) {
      case "checkout.session.completed":
        result = await handleCheckoutCompleted(event);
        break;
      case "checkout.session.expired":
        result = await handleCheckoutSessionExpired(event);
        break;
      case "invoice.paid":
        result = await handleInvoicePaid(event);
        break;
      case "charge.refunded":
        result = await handleChargeRefunded(event);
        break;
      case "customer.subscription.updated":
        result = await handleSubscriptionUpdated(event);
        break;
      case "customer.subscription.deleted":
        result = await handleSubscriptionDeleted(event);
        break;
      default:
        result = { success: true, message: `Event ${event.type} acknowledged` };
    }
  } catch (error: any) {
    result = { success: false, error: error.message };
  }
  
  await saveIdempotency(event.id, result);
  await logWebhookEvent(event.id, event.type, result.success, {
    subscriptionId: event.data.object?.metadata?.subscription_id,
    userId: event.data.object?.metadata?.user_id,
  });
  
  return result;
}

async function handleCheckoutCompleted(event: StripeEvent): Promise<WebhookResult> {
  const session = event.data.object;
  const metadata = session.metadata || {};
  const subscriptionId = parseInt(metadata.subscription_id || "0");
  
  if (!subscriptionId) {
    return { success: false, error: "Missing subscription_id in metadata" };
  }
  
  appLogger.info("stripe_webhook.activate_subscription", { subscriptionId });
  
  const db = await getDb();
  if (!db) return { success: false, error: "Database connection failed" };
  
  try {
    await db.update(userSubscriptions)
      .set({ status: "active" })
      .where(eq(userSubscriptions.id, subscriptionId));
    
    if (session.payment_intent) {
      await db.update(subscriptionPayments)
        .set({ status: "completed", transactionId: session.payment_intent, paidAt: new Date() })
        .where(eq(subscriptionPayments.subscriptionId, subscriptionId));

      await logCriticalAudit({
        action: "payment_success",
        entityType: "subscription_payment",
        entityId: subscriptionId,
        actorId: 0,
        ipAddress: "webhook",
      });
    }

    await logCriticalAudit({
      action: "subscription_changed",
      entityType: "user_subscription",
      entityId: subscriptionId,
      actorId: 0,
      ipAddress: "webhook",
    });
    
    return { success: true, message: `Subscription ${subscriptionId} activated` };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

async function handleCheckoutSessionExpired(event: StripeEvent): Promise<WebhookResult> {
  const session = event.data.object;
  const metadata = session.metadata || {};
  const subscriptionId = parseInt(metadata.subscription_id || "0");

  if (!subscriptionId) {
    return { success: false, error: "Missing subscription_id in metadata" };
  }

  const db = await getDb();
  if (!db) return { success: false, error: "Database connection failed" };

  try {
    await db
      .update(userSubscriptions)
      .set({
        status: "cancelled",
        cancelledAt: new Date(),
        cancelReason: "checkout_session_expired",
      })
      .where(eq(userSubscriptions.id, subscriptionId));

    await db
      .update(subscriptionPayments)
      .set({ status: "failed" })
      .where(eq(subscriptionPayments.subscriptionId, subscriptionId));

    await logCriticalAudit({
      action: "subscription_changed",
      entityType: "user_subscription",
      entityId: subscriptionId,
      actorId: 0,
      ipAddress: "webhook",
    });

    return { success: true, message: `Subscription ${subscriptionId} cancelled due to checkout expiration` };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

async function handleChargeRefunded(event: StripeEvent): Promise<WebhookResult> {
  const charge = event.data.object;
  const transactionId = charge?.payment_intent || charge?.id;

  if (!transactionId) {
    return { success: false, error: "Missing payment_intent in charge.refunded event" };
  }

  const db = await getDb();
  if (!db) return { success: false, error: "Database connection failed" };

  try {
    await db
      .update(subscriptionPayments)
      .set({ status: "refunded" })
      .where(eq(subscriptionPayments.transactionId, String(transactionId)));

    await logCriticalAudit({
      action: "refund_processed",
      entityType: "subscription_payment",
      entityId: null,
      actorId: 0,
      ipAddress: "webhook",
    });

    return { success: true, message: `Payment ${transactionId} marked as refunded` };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

async function handleInvoicePaid(event: StripeEvent): Promise<WebhookResult> {
  return { success: true, message: "Invoice paid acknowledged" };
}

async function handleSubscriptionUpdated(event: StripeEvent): Promise<WebhookResult> {
  return { success: true, message: "Subscription updated acknowledged" };
}

async function handleSubscriptionDeleted(event: StripeEvent): Promise<WebhookResult> {
  return { success: true, message: "Subscription deleted acknowledged" };
}
