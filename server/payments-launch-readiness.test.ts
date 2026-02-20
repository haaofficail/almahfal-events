import { afterAll, describe, expect, it } from "vitest";
import { and, eq, inArray } from "drizzle-orm";
import { getDb } from "./db";
import { handleStripeWebhook } from "./stripe-webhook";
import {
  idempotencyKeys,
  subscriptionPayments,
  subscriptionPlans,
  userSubscriptions,
  users,
} from "../drizzle/schema";

const createdUserIds: number[] = [];
const createdPlanIds: number[] = [];
const createdSubscriptionIds: number[] = [];

async function createSubscriptionFixture(tag: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available in integration test");

  const suffix = `${tag}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  const openId = `phase2-pay-${suffix}`;

  await db.insert(users).values({
    openId,
    name: "Phase 2 Payment Test User",
    email: `${openId}@example.com`,
    loginMethod: "phone",
    role: "user",
    lastSignedIn: new Date(),
  });

  const [createdUser] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  await db.insert(subscriptionPlans).values({
    name: `Phase2 Plan ${suffix}`,
    nameAr: `خطة المرحلة 2 ${suffix}`,
    targetRole: "user",
    price: "99.00",
    currency: "SAR",
    isActive: true,
  });

  const [createdPlan] = await db
    .select({ id: subscriptionPlans.id })
    .from(subscriptionPlans)
    .where(eq(subscriptionPlans.name, `Phase2 Plan ${suffix}`))
    .limit(1);

  const startDate = new Date();
  const endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  await db.insert(userSubscriptions).values({
    userId: createdUser.id,
    planId: createdPlan.id,
    status: "pending",
    startDate,
    endDate,
    billingCycle: "monthly",
  });

  const [createdSubscription] = await db
    .select({ id: userSubscriptions.id })
    .from(userSubscriptions)
    .where(
      and(
        eq(userSubscriptions.userId, createdUser.id),
        eq(userSubscriptions.planId, createdPlan.id),
      ),
    )
    .limit(1);

  const transactionId = `pi_phase2_${suffix}`;
  await db.insert(subscriptionPayments).values({
    subscriptionId: createdSubscription.id,
    userId: createdUser.id,
    planId: createdPlan.id,
    amount: "99.00",
    currency: "SAR",
    status: "pending",
    paymentMethod: "card",
    transactionId,
  });

  createdUserIds.push(createdUser.id);
  createdPlanIds.push(createdPlan.id);
  createdSubscriptionIds.push(createdSubscription.id);

  return {
    userId: createdUser.id,
    planId: createdPlan.id,
    subscriptionId: createdSubscription.id,
    transactionId,
  };
}

describe("Payment Launch Readiness - Stripe acceptance", () => {
  it("marks subscription active and payment completed on checkout success", async () => {
    const fixture = await createSubscriptionFixture("success");

    const result = await handleStripeWebhook({
      id: `phase2_success_${Date.now()}`,
      type: "checkout.session.completed",
      created: Math.floor(Date.now() / 1000),
      data: {
        object: {
          metadata: { subscription_id: String(fixture.subscriptionId) },
          payment_intent: fixture.transactionId,
        },
      },
    });

    expect(result.success).toBe(true);

    const db = await getDb();
    if (!db) throw new Error("Database not available in integration test");

    const [subscription] = await db
      .select({ status: userSubscriptions.status })
      .from(userSubscriptions)
      .where(eq(userSubscriptions.id, fixture.subscriptionId))
      .limit(1);

    const [payment] = await db
      .select({ status: subscriptionPayments.status })
      .from(subscriptionPayments)
      .where(eq(subscriptionPayments.transactionId, fixture.transactionId))
      .limit(1);

    expect(subscription?.status).toBe("active");
    expect(payment?.status).toBe("completed");
  });

  it("prevents duplicate webhook processing using idempotency key", async () => {
    const fixture = await createSubscriptionFixture("idempotency");
    const eventId = `phase2_idem_${Date.now()}`;

    const first = await handleStripeWebhook({
      id: eventId,
      type: "checkout.session.completed",
      created: Math.floor(Date.now() / 1000),
      data: {
        object: {
          metadata: { subscription_id: String(fixture.subscriptionId) },
          payment_intent: fixture.transactionId,
        },
      },
    });

    const second = await handleStripeWebhook({
      id: eventId,
      type: "checkout.session.completed",
      created: Math.floor(Date.now() / 1000),
      data: {
        object: {
          metadata: { subscription_id: String(fixture.subscriptionId) },
          payment_intent: fixture.transactionId,
        },
      },
    });

    expect(first.success).toBe(true);
    expect(second.success).toBe(true);
    expect(second.message).toContain("already processed");

    const db = await getDb();
    if (!db) throw new Error("Database not available in integration test");

    const idemRecords = await db
      .select({ id: idempotencyKeys.id })
      .from(idempotencyKeys)
      .where(eq(idempotencyKeys.key, `stripe_webhook_${eventId}`));

    expect(idemRecords).toHaveLength(1);
  });

  it("cancels subscription and marks payment failed when checkout session expires", async () => {
    const fixture = await createSubscriptionFixture("timeout");

    const result = await handleStripeWebhook({
      id: `phase2_expired_${Date.now()}`,
      type: "checkout.session.expired",
      created: Math.floor(Date.now() / 1000),
      data: {
        object: {
          metadata: { subscription_id: String(fixture.subscriptionId) },
        },
      },
    });

    expect(result.success).toBe(true);

    const db = await getDb();
    if (!db) throw new Error("Database not available in integration test");

    const [subscription] = await db
      .select({ status: userSubscriptions.status, cancelReason: userSubscriptions.cancelReason })
      .from(userSubscriptions)
      .where(eq(userSubscriptions.id, fixture.subscriptionId))
      .limit(1);

    const [payment] = await db
      .select({ status: subscriptionPayments.status })
      .from(subscriptionPayments)
      .where(eq(subscriptionPayments.transactionId, fixture.transactionId))
      .limit(1);

    expect(subscription?.status).toBe("cancelled");
    expect(subscription?.cancelReason).toBe("checkout_session_expired");
    expect(payment?.status).toBe("failed");
  });

  it("recovers after timeout by accepting a later successful checkout", async () => {
    const fixture = await createSubscriptionFixture("recovery");

    await handleStripeWebhook({
      id: `phase2_expired_recovery_${Date.now()}`,
      type: "checkout.session.expired",
      created: Math.floor(Date.now() / 1000),
      data: {
        object: {
          metadata: { subscription_id: String(fixture.subscriptionId) },
        },
      },
    });

    const recoveryResult = await handleStripeWebhook({
      id: `phase2_recovered_${Date.now()}`,
      type: "checkout.session.completed",
      created: Math.floor(Date.now() / 1000),
      data: {
        object: {
          metadata: { subscription_id: String(fixture.subscriptionId) },
          payment_intent: fixture.transactionId,
        },
      },
    });

    expect(recoveryResult.success).toBe(true);

    const db = await getDb();
    if (!db) throw new Error("Database not available in integration test");

    const [subscription] = await db
      .select({ status: userSubscriptions.status })
      .from(userSubscriptions)
      .where(eq(userSubscriptions.id, fixture.subscriptionId))
      .limit(1);

    const [payment] = await db
      .select({ status: subscriptionPayments.status })
      .from(subscriptionPayments)
      .where(eq(subscriptionPayments.transactionId, fixture.transactionId))
      .limit(1);

    expect(subscription?.status).toBe("active");
    expect(payment?.status).toBe("completed");
  });

  it("marks completed subscription payment as refunded from charge.refunded", async () => {
    const fixture = await createSubscriptionFixture("refund");

    await handleStripeWebhook({
      id: `phase2_refund_setup_${Date.now()}`,
      type: "checkout.session.completed",
      created: Math.floor(Date.now() / 1000),
      data: {
        object: {
          metadata: { subscription_id: String(fixture.subscriptionId) },
          payment_intent: fixture.transactionId,
        },
      },
    });

    const refundResult = await handleStripeWebhook({
      id: `phase2_refund_${Date.now()}`,
      type: "charge.refunded",
      created: Math.floor(Date.now() / 1000),
      data: {
        object: {
          payment_intent: fixture.transactionId,
        },
      },
    });

    expect(refundResult.success).toBe(true);

    const db = await getDb();
    if (!db) throw new Error("Database not available in integration test");

    const [payment] = await db
      .select({ status: subscriptionPayments.status })
      .from(subscriptionPayments)
      .where(eq(subscriptionPayments.transactionId, fixture.transactionId))
      .limit(1);

    expect(payment?.status).toBe("refunded");
  });
});

afterAll(async () => {
  const db = await getDb();
  if (!db) return;

  if (createdSubscriptionIds.length > 0) {
    await db
      .delete(subscriptionPayments)
      .where(inArray(subscriptionPayments.subscriptionId, createdSubscriptionIds));

    await db
      .delete(userSubscriptions)
      .where(inArray(userSubscriptions.id, createdSubscriptionIds));
  }

  if (createdPlanIds.length > 0) {
    await db.delete(subscriptionPlans).where(inArray(subscriptionPlans.id, createdPlanIds));
  }

  if (createdUserIds.length > 0) {
    await db.delete(users).where(inArray(users.id, createdUserIds));
  }
});
