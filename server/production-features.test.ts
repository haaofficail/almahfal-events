/**
 * اختبارات ميزات الإنتاج - منصة محفل
 */

import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

describe("Environment System", () => {
  const originalEnv = process.env;
  
  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });
  
  afterEach(() => {
    process.env = originalEnv;
  });
  
  it("should detect demo mode in development", async () => {
    process.env.NODE_ENV = "development";
    const { isProduction, isDemo, getEnvConfig } = await import("./environment");
    expect(isProduction()).toBe(false);
    expect(isDemo()).toBe(true);
    expect(getEnvConfig().useFixedOTP).toBe(true);
  });
  
  it("should detect production mode", async () => {
    process.env.NODE_ENV = "production";
    process.env.MAHFAL_ENV = "production";
    const { isProduction, isDemo, getEnvConfig } = await import("./environment");
    expect(isProduction()).toBe(true);
    expect(isDemo()).toBe(false);
    expect(getEnvConfig().useFixedOTP).toBe(false);
  });
  
  it("should return fixed OTP for demo phones in demo mode", async () => {
    process.env.NODE_ENV = "development";
    const { getFixedOTP, isDemoPhoneNumber } = await import("./environment");
    expect(isDemoPhoneNumber("966500000001")).toBe(true);
    expect(getFixedOTP("966500000001")).toBe("123456");
    expect(getFixedOTP("966599999999")).toBe(null);
  });
  
  it("should not return fixed OTP in production", async () => {
    process.env.NODE_ENV = "production";
    process.env.MAHFAL_ENV = "production";
    const { getFixedOTP } = await import("./environment");
    expect(getFixedOTP("966500000001")).toBe(null);
  });
  
  it("should allow manual subscription activation in demo mode", async () => {
    process.env.NODE_ENV = "development";
    const { canManuallyActivateSubscription } = await import("./environment");
    expect(canManuallyActivateSubscription()).toBe(true);
  });
  
  it("should not allow manual subscription activation in production", async () => {
    process.env.NODE_ENV = "production";
    process.env.MAHFAL_ENV = "production";
    const { canManuallyActivateSubscription } = await import("./environment");
    expect(canManuallyActivateSubscription()).toBe(false);
  });
});

describe("Stripe Webhook", () => {
  it("should verify valid Stripe signature in demo mode", async () => {
    const { verifyStripeSignature } = await import("./stripe-webhook");
    expect(verifyStripeSignature("payload", "any_signature", "secret")).toBe(true);
  });
  
  it("should handle checkout.session.completed event", async () => {
    const { handleStripeWebhook } = await import("./stripe-webhook");
    const event = {
      id: "evt_test_123",
      type: "checkout.session.completed",
      data: { object: { id: "cs_test_123", metadata: { subscription_id: "1" } } },
      created: Date.now() / 1000,
    };
    const result = await handleStripeWebhook(event);
    expect(result).toBeDefined();
    expect(typeof result.success).toBe("boolean");
  });
  
  it("should prevent duplicate event processing (idempotency)", async () => {
    const { handleStripeWebhook } = await import("./stripe-webhook");
    const event = {
      id: "evt_idempotency_test_" + Date.now(),
      type: "checkout.session.completed",
      data: { object: { id: "cs_test_456", metadata: {} } },
      created: Date.now() / 1000,
    };
    await handleStripeWebhook(event);
    const result2 = await handleStripeWebhook(event);
    expect(result2.success).toBe(true);
    expect(result2.message).toContain("already processed");
  });
});

describe("Queue System", () => {
  it("should add job to queue", async () => {
    const { queue, queueSms } = await import("./queue");
    const jobId = await queueSms("966500000001", "Test message");
    expect(jobId).toBeGreaterThan(0);
    const job = queue.getJobStatus(jobId);
    expect(job).toBeDefined();
    expect(job?.type).toBe("sms");
  });
  
  it("should return queue stats", async () => {
    const { queue } = await import("./queue");
    const stats = queue.getStats();
    expect(stats).toBeDefined();
    expect(typeof stats.pending).toBe("number");
    expect(typeof stats.total).toBe("number");
  });
  
  it("should cancel pending job", async () => {
    const { queue } = await import("./queue");
    const jobId = await queue.addJob({
      type: "sms",
      payload: { phone: "966500000001", message: "Test" },
      scheduledAt: new Date(Date.now() + 60000),
    });
    const cancelled = queue.cancelJob(jobId);
    expect(cancelled).toBe(true);
    const job = queue.getJobStatus(jobId);
    expect(job?.status).toBe("cancelled");
  });
  
  it("should add notification job", async () => {
    const { queueNotification, queue } = await import("./queue");
    const jobId = await queueNotification(1, "عنوان", "رسالة", "info");
    expect(jobId).toBeGreaterThan(0);
    const job = queue.getJobStatus(jobId);
    expect(job?.type).toBe("notification");
  });
  
  it("should add report job with low priority", async () => {
    const { queueReport, queue } = await import("./queue");
    const jobId = await queueReport("monthly_summary", 1);
    const job = queue.getJobStatus(jobId);
    expect(job?.priority).toBe(0);
  });
  
  it("should cleanup old completed jobs", async () => {
    const { queue } = await import("./queue");
    const removed = queue.cleanup(0);
    expect(typeof removed).toBe("number");
  });
});

describe("Security Tests", () => {
  it("should not expose sensitive environment variables", async () => {
    const { ENVIRONMENT } = await import("./environment");
    expect(ENVIRONMENT).not.toHaveProperty("STRIPE_SECRET_KEY");
    expect(ENVIRONMENT).not.toHaveProperty("DATABASE_URL");
    expect(ENVIRONMENT).not.toHaveProperty("JWT_SECRET");
  });
});
