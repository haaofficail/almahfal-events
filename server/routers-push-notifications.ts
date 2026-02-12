import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * Push Notifications Router
 * إدارة إشعارات التطبيق للأدمن والمستخدمين
 */

import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import {
  registerPushToken,
  unregisterPushToken,
  sendPushNotification,
  sendBroadcastNotification,
  sendPromoNotification,
} from "./pushNotifications";
import { getDb } from "./db";
import { pushTokens, pushNotificationsLog } from "../drizzle/schema";
import { eq, desc, and, sql } from "drizzle-orm";

export const pushNotificationsRouter = router({
  /**
   * تسجيل توكن الإشعارات للمستخدم
   */
  registerPushToken: protectedProcedure
    .input(
      z.object({
        token: z.string(),
        platform: z.enum(["ios", "android", "web"]),
        deviceName: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const success = await registerPushToken(
        ctx.user.id,
        input.token,
        input.platform,
        input.deviceName
      );

      if (!success) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "فشل في تسجيل توكن الإشعارات",
        });
      }

      return { success: true };
    }),

  /**
   * إلغاء تسجيل توكن الإشعارات
   */
  unregisterPushToken: protectedProcedure
    .input(z.object({ token: z.string() }))
    .mutation(async ({ input }) => {
      const success = await unregisterPushToken(input.token);
      return { success };
    }),

  /**
   * الحصول على حالة الإشعارات للمستخدم الحالي
   */
  getMyNotificationStatus: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return { enabled: false, devices: [] };

    const tokens = await db
      .select()
      .from(pushTokens)
      .where(and(eq(pushTokens.userId, ctx.user.id), eq(pushTokens.isActive, true)));

    return {
      enabled: tokens.length > 0,
      devices: tokens.map((t) => ({
        platform: t.platform,
        deviceName: t.deviceName,
        lastUsed: t.lastUsedAt,
      })),
    };
  }),

  // ========== إجراءات الأدمن ==========

  /**
   * إرسال إشعار لمستخدم محدد (أدمن فقط)
   */
  sendToUser: protectedProcedure
    .input(
      z.object({
        userId: zLocalizedNumber(),
        title: z.string().min(1).max(255),
        body: z.string().min(1),
        type: z.enum([
          "booking_new",
          "booking_confirmed",
          "booking_cancelled",
          "payment_success",
          "payment_failed",
          "reminder",
          "subscription_expiring",
          "subscription_expired",
          "general",
          "promo",
        ]),
        data: z.record(z.string(), z.unknown()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // التحقق من صلاحيات الأدمن
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "هذا الإجراء متاح للأدمن فقط",
        });
      }

      const result = await sendPushNotification({
        userId: input.userId,
        title: input.title,
        body: input.body,
        type: input.type,
        data: input.data as Record<string, unknown> | undefined,
        sentBy: ctx.user.id,
      });

      return result;
    }),

  /**
   * إرسال إشعار جماعي (أدمن فقط)
   */
  sendBroadcast: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1).max(255),
        body: z.string().min(1),
        targetRole: z.enum(["all", "user", "provider", "admin"]).default("all"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // التحقق من صلاحيات الأدمن
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "هذا الإجراء متاح للأدمن فقط",
        });
      }

      const result = await sendBroadcastNotification(
        input.title,
        input.body,
        input.targetRole,
        ctx.user.id
      );

      return result;
    }),

  /**
   * إرسال إشعار عرض خاص (أدمن فقط)
   */
  sendPromo: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1).max(255),
        body: z.string().min(1),
        targetRole: z.enum(["all", "user", "provider"]).default("all"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // التحقق من صلاحيات الأدمن
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "هذا الإجراء متاح للأدمن فقط",
        });
      }

      const result = await sendPromoNotification(
        input.title,
        input.body,
        input.targetRole,
        ctx.user.id
      );

      return result;
    }),

  /**
   * الحصول على سجل الإشعارات (أدمن فقط)
   */
  getNotificationsLog: protectedProcedure
    .input(
      z.object({
        page: zLocalizedNumber().default(1),
        limit: zLocalizedNumber().default(20),
        type: z
          .enum([
            "booking_new",
            "booking_confirmed",
            "booking_cancelled",
            "payment_success",
            "payment_failed",
            "reminder",
            "subscription_expiring",
            "subscription_expired",
            "general",
            "promo",
          ])
          .optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      // التحقق من صلاحيات الأدمن
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "هذا الإجراء متاح للأدمن فقط",
        });
      }

      const db = await getDb();
      if (!db) return { notifications: [], total: 0 };

      const offset = (input.page - 1) * input.limit;

      // بناء الشروط
      const conditions = input.type
        ? eq(pushNotificationsLog.type, input.type)
        : undefined;

      const notifications = await db
        .select()
        .from(pushNotificationsLog)
        .where(conditions)
        .orderBy(desc(pushNotificationsLog.createdAt))
        .limit(input.limit)
        .offset(offset);

      // الحصول على العدد الإجمالي
      const countResult = await db
        .select({ count: sql<number>`count(*)` })
        .from(pushNotificationsLog)
        .where(conditions);

      return {
        notifications,
        total: countResult[0]?.count || 0,
      };
    }),

  /**
   * الحصول على إحصائيات الإشعارات (أدمن فقط)
   */
  getNotificationsStats: protectedProcedure.query(async ({ ctx }) => {
    // التحقق من صلاحيات الأدمن
    if (ctx.user.role !== "admin") {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "هذا الإجراء متاح للأدمن فقط",
      });
    }

    const db = await getDb();
    if (!db) {
      return {
        totalTokens: 0,
        activeTokens: 0,
        totalNotifications: 0,
        sentToday: 0,
        platformBreakdown: { ios: 0, android: 0, web: 0 },
      };
    }

    // عدد التوكنات
    const tokensCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(pushTokens);

    const activeTokensCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(pushTokens)
      .where(eq(pushTokens.isActive, true));

    // عدد الإشعارات
    const notificationsCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(pushNotificationsLog);

    // إشعارات اليوم
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const sentTodayCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(pushNotificationsLog)
      .where(sql`${pushNotificationsLog.createdAt} >= ${today}`);

    // توزيع المنصات
    const platformStats = await db
      .select({
        platform: pushTokens.platform,
        count: sql<number>`count(*)`,
      })
      .from(pushTokens)
      .where(eq(pushTokens.isActive, true))
      .groupBy(pushTokens.platform);

    const platformBreakdown = {
      ios: 0,
      android: 0,
      web: 0,
    };

    for (const stat of platformStats) {
      if (stat.platform in platformBreakdown) {
        platformBreakdown[stat.platform as keyof typeof platformBreakdown] = stat.count;
      }
    }

    return {
      totalTokens: tokensCount[0]?.count || 0,
      activeTokens: activeTokensCount[0]?.count || 0,
      totalNotifications: notificationsCount[0]?.count || 0,
      sentToday: sentTodayCount[0]?.count || 0,
      platformBreakdown,
    };
  }),

  /**
   * الحصول على قائمة الأجهزة المسجلة (أدمن فقط)
   */
  getRegisteredDevices: protectedProcedure
    .input(
      z.object({
        page: zLocalizedNumber().default(1),
        limit: zLocalizedNumber().default(50),
        platform: z.enum(["ios", "android", "web"]).optional(),
        activeOnly: z.boolean().default(true),
      })
    )
    .query(async ({ ctx, input }) => {
      // التحقق من صلاحيات الأدمن
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "هذا الإجراء متاح للأدمن فقط",
        });
      }

      const db = await getDb();
      if (!db) return { devices: [], total: 0 };

      const offset = (input.page - 1) * input.limit;

      // بناء الشروط
      const conditions = [];
      if (input.activeOnly) {
        conditions.push(eq(pushTokens.isActive, true));
      }
      if (input.platform) {
        conditions.push(eq(pushTokens.platform, input.platform));
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

      const devices = await db
        .select()
        .from(pushTokens)
        .where(whereClause)
        .orderBy(desc(pushTokens.createdAt))
        .limit(input.limit)
        .offset(offset);

      // الحصول على العدد الإجمالي
      const countResult = await db
        .select({ count: sql<number>`count(*)` })
        .from(pushTokens)
        .where(whereClause);

      return {
        devices,
        total: countResult[0]?.count || 0,
      };
    }),
});
