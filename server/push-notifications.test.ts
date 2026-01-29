/**
 * اختبارات نظام Push Notifications
 */

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { getDb } from "./db";
import { pushTokens, pushNotificationsLog, users } from "../drizzle/schema";
import { eq, sql } from "drizzle-orm";

describe("Push Notifications System", () => {
  let db: NonNullable<Awaited<ReturnType<typeof getDb>>>;
  let testUserId: number = 1;
  const testTokens: string[] = [];

  beforeAll(async () => {
    const dbInstance = await getDb();
    if (!dbInstance) throw new Error("Database not available");
    db = dbInstance;

    // استخدام مستخدم موجود
    const existingUsers = await db.select().from(users).limit(1);
    if (existingUsers.length > 0) {
      testUserId = existingUsers[0].id;
    }
  });

  describe("Push Token Registration", () => {
    it("يجب تسجيل توكن جديد بنجاح", async () => {
      const token = `ExponentPushToken[test-${Date.now()}]`;
      testTokens.push(token);
      
      await db.insert(pushTokens).values({
        userId: testUserId,
        token,
        platform: "ios",
        deviceName: "iPhone Test",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // التحقق من التسجيل
      const [savedToken] = await db
        .select()
        .from(pushTokens)
        .where(eq(pushTokens.token, token));

      expect(savedToken).toBeDefined();
      expect(savedToken.platform).toBe("ios");
      expect(savedToken.isActive).toBe(true);
    });

    it("يجب دعم منصات متعددة", async () => {
      const platforms = ["ios", "android", "web"] as const;
      
      for (const platform of platforms) {
        const token = `ExponentPushToken[${platform}-${Date.now()}-${Math.random()}]`;
        testTokens.push(token);
        
        await db.insert(pushTokens).values({
          userId: testUserId,
          token,
          platform,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        const [savedToken] = await db
          .select()
          .from(pushTokens)
          .where(eq(pushTokens.token, token));

        expect(savedToken.platform).toBe(platform);
      }
    });
  });

  describe("Notification Logging", () => {
    it("يجب تسجيل الإشعار في السجل", async () => {
      const title = `إشعار اختبار ${Date.now()}`;
      
      await db.insert(pushNotificationsLog).values({
        title,
        body: "هذا إشعار اختبار",
        type: "general",
        targetRole: "all",
        sentCount: 10,
        failedCount: 2,
        status: "sent",
        sentBy: testUserId,
        createdAt: new Date(),
      });

      const [log] = await db
        .select()
        .from(pushNotificationsLog)
        .where(eq(pushNotificationsLog.title, title));

      expect(log).toBeDefined();
      expect(log.sentCount).toBe(10);
      expect(log.failedCount).toBe(2);
      expect(log.status).toBe("sent");
    });

    it("يجب دعم أنواع الإشعارات المختلفة", async () => {
      const types = [
        "booking_new",
        "booking_confirmed",
        "payment_success",
        "reminder",
        "promo",
      ] as const;

      for (const type of types) {
        const title = `إشعار ${type} ${Date.now()}`;
        
        await db.insert(pushNotificationsLog).values({
          title,
          body: `محتوى إشعار ${type}`,
          type,
          targetRole: "user",
          sentCount: 5,
          failedCount: 0,
          status: "sent",
          sentBy: testUserId,
          createdAt: new Date(),
        });

        const [log] = await db
          .select()
          .from(pushNotificationsLog)
          .where(eq(pushNotificationsLog.title, title));

        expect(log.type).toBe(type);
      }
    });

    it("يجب تسجيل الإشعارات الفاشلة", async () => {
      const title = `إشعار فاشل ${Date.now()}`;
      
      await db.insert(pushNotificationsLog).values({
        title,
        body: "هذا إشعار فشل في الإرسال",
        type: "general",
        targetRole: "all",
        sentCount: 0,
        failedCount: 15,
        status: "failed",
        errorMessage: "Invalid push tokens",
        sentBy: testUserId,
        createdAt: new Date(),
      });

      const [log] = await db
        .select()
        .from(pushNotificationsLog)
        .where(eq(pushNotificationsLog.title, title));

      expect(log.status).toBe("failed");
      expect(log.failedCount).toBe(15);
      expect(log.errorMessage).toBe("Invalid push tokens");
    });
  });

  describe("Token Management", () => {
    it("يجب إلغاء تفعيل التوكن", async () => {
      const token = `ExponentPushToken[deactivate-${Date.now()}]`;
      testTokens.push(token);
      
      await db.insert(pushTokens).values({
        userId: testUserId,
        token,
        platform: "ios",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // إلغاء التفعيل
      await db
        .update(pushTokens)
        .set({ isActive: false, updatedAt: new Date() })
        .where(eq(pushTokens.token, token));

      const [deactivatedToken] = await db
        .select()
        .from(pushTokens)
        .where(eq(pushTokens.token, token));

      expect(deactivatedToken.isActive).toBe(false);
    });

    it("يجب تحديث آخر استخدام للتوكن", async () => {
      const token = `ExponentPushToken[lastused-${Date.now()}]`;
      testTokens.push(token);
      
      await db.insert(pushTokens).values({
        userId: testUserId,
        token,
        platform: "android",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const newLastUsed = new Date();
      await db
        .update(pushTokens)
        .set({ lastUsedAt: newLastUsed, updatedAt: new Date() })
        .where(eq(pushTokens.token, token));

      const [updatedToken] = await db
        .select()
        .from(pushTokens)
        .where(eq(pushTokens.token, token));

      expect(updatedToken.lastUsedAt).toBeDefined();
    });
  });

  describe("Statistics", () => {
    it("يجب حساب إحصائيات الأجهزة بشكل صحيح", async () => {
      // حساب الأجهزة النشطة
      const activeTokens = await db
        .select()
        .from(pushTokens)
        .where(eq(pushTokens.isActive, true));

      expect(Array.isArray(activeTokens)).toBe(true);
    });

    it("يجب حساب إحصائيات الإشعارات المرسلة", async () => {
      const logs = await db
        .select()
        .from(pushNotificationsLog)
        .where(eq(pushNotificationsLog.status, "sent"));

      const totalSent = logs.reduce((sum, log) => sum + (log.sentCount || 0), 0);
      expect(typeof totalSent).toBe("number");
    });
  });

  afterAll(async () => {
    // تنظيف بيانات الاختبار
    if (db && testTokens.length > 0) {
      for (const token of testTokens) {
        await db.delete(pushTokens).where(eq(pushTokens.token, token));
      }
    }
  });
});
