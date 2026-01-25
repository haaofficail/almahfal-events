import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { getDb } from "./db";
import { 
  notifications, 
  notificationPreferences, 
  notificationTemplates,
  notificationLogs,
  pushSubscriptions 
} from "../drizzle/schema";
import { eq, desc, and } from "drizzle-orm";

// Admin procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const notificationsRouter = router({
  /**
   * Get user's notifications
   */
  getMyNotifications: protectedProcedure
    .input(z.object({ 
      limit: z.number().optional(),
      unreadOnly: z.boolean().optional() 
    }).optional())
    .query(async ({ ctx, input }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const conditions = [eq(notifications.userId, ctx.user.id)];
      if (input?.unreadOnly) {
        conditions.push(eq(notifications.isRead, false));
      }

      return await database
        .select()
        .from(notifications)
        .where(and(...conditions))
        .orderBy(desc(notifications.createdAt))
        .limit(input?.limit || 50);
    }),

  /**
   * Get unread count
   */
  getUnreadCount: protectedProcedure.query(async ({ ctx }) => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    const result = await database
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, ctx.user.id),
          eq(notifications.isRead, false)
        )
      );

    return { count: result.length };
  }),

  /**
   * Mark notification as read
   */
  markAsRead: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      await database
        .update(notifications)
        .set({ isRead: true, readAt: new Date() })
        .where(
          and(
            eq(notifications.id, input.id),
            eq(notifications.userId, ctx.user.id)
          )
        );

      return { success: true };
    }),

  /**
   * Mark all as read
   */
  markAllAsRead: protectedProcedure.mutation(async ({ ctx }) => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    await database
      .update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(
        and(
          eq(notifications.userId, ctx.user.id),
          eq(notifications.isRead, false)
        )
      );

    return { success: true };
  }),

  /**
   * Delete notification
   */
  deleteNotification: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      await database
        .delete(notifications)
        .where(
          and(
            eq(notifications.id, input.id),
            eq(notifications.userId, ctx.user.id)
          )
        );

      return { success: true };
    }),

  /**
   * Get user preferences
   */
  getMyPreferences: protectedProcedure.query(async ({ ctx }) => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    const result = await database
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, ctx.user.id))
      .limit(1);

    if (result.length === 0) {
      // Create default preferences
      await database.insert(notificationPreferences).values({
        userId: ctx.user.id,
      });

      const newResult = await database
        .select()
        .from(notificationPreferences)
        .where(eq(notificationPreferences.userId, ctx.user.id))
        .limit(1);

      return newResult[0];
    }

    return result[0];
  }),

  /**
   * Update user preferences
   */
  updateMyPreferences: protectedProcedure
    .input(
      z.object({
        inAppEnabled: z.boolean().optional(),
        inAppSound: z.boolean().optional(),
        emailEnabled: z.boolean().optional(),
        emailBookings: z.boolean().optional(),
        emailPayments: z.boolean().optional(),
        emailPromotions: z.boolean().optional(),
        emailReminders: z.boolean().optional(),
        whatsappEnabled: z.boolean().optional(),
        whatsappBookings: z.boolean().optional(),
        whatsappReminders: z.boolean().optional(),
        pushEnabled: z.boolean().optional(),
        pushBookings: z.boolean().optional(),
        pushPromotions: z.boolean().optional(),
        smsEnabled: z.boolean().optional(),
        smsBookings: z.boolean().optional(),
        smsReminders: z.boolean().optional(),
        quietHoursEnabled: z.boolean().optional(),
        quietHoursStart: z.string().optional(),
        quietHoursEnd: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      await database
        .update(notificationPreferences)
        .set(input)
        .where(eq(notificationPreferences.userId, ctx.user.id));

      return { success: true };
    }),

  /**
   * Admin: Get all templates
   */
  getAllTemplates: adminProcedure.query(async () => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    return await database
      .select()
      .from(notificationTemplates)
      .orderBy(desc(notificationTemplates.createdAt));
  }),

  /**
   * Admin: Create template
   */
  createTemplate: adminProcedure
    .input(
      z.object({
        name: z.string(),
        type: z.string(),
        titleAr: z.string(),
        titleEn: z.string().optional(),
        bodyAr: z.string(),
        bodyEn: z.string().optional(),
        emailSubject: z.string().optional(),
        emailHtml: z.string().optional(),
        whatsappTemplate: z.string().optional(),
        smsTemplate: z.string().optional(),
        variables: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      await database.insert(notificationTemplates).values(input);

      return { success: true };
    }),

  /**
   * Admin: Update template
   */
  updateTemplate: adminProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        type: z.string().optional(),
        titleAr: z.string().optional(),
        titleEn: z.string().optional(),
        bodyAr: z.string().optional(),
        bodyEn: z.string().optional(),
        emailSubject: z.string().optional(),
        emailHtml: z.string().optional(),
        whatsappTemplate: z.string().optional(),
        smsTemplate: z.string().optional(),
        variables: z.string().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const { id, ...data } = input;
      await database
        .update(notificationTemplates)
        .set(data)
        .where(eq(notificationTemplates.id, id));

      return { success: true };
    }),

  /**
   * Admin: Delete template
   */
  deleteTemplate: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      await database
        .delete(notificationTemplates)
        .where(eq(notificationTemplates.id, input.id));

      return { success: true };
    }),

  /**
   * Admin: Send custom notification
   */
  sendCustomNotification: adminProcedure
    .input(
      z.object({
        userIds: z.array(z.number()).optional(), // If empty, send to all
        title: z.string(),
        message: z.string(),
        type: z.enum([
          "booking_created", "booking_confirmed", "booking_cancelled", "booking_reminder",
          "payment_success", "payment_failed", "payment_refund",
          "review_request", "review_reply",
          "promotion", "announcement", "system", "custom"
        ]),
        priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
        channels: z.array(z.enum(["in_app", "email", "whatsapp", "push", "sms"])).optional(),
        actionUrl: z.string().optional(),
        imageUrl: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      let targetUserIds = input.userIds;

      // If no specific users, send to all
      if (!targetUserIds || targetUserIds.length === 0) {
        const { users } = await import("../drizzle/schema");
        const allUsers = await database.select({ id: users.id }).from(users);
        targetUserIds = allUsers.map((u) => u.id);
      }

      // Create notifications for all target users
      const notificationValues = targetUserIds.map((userId) => ({
        userId,
        title: input.title,
        message: input.message,
        type: input.type,
        priority: input.priority || "medium",
        channels: input.channels ? JSON.stringify(input.channels) : null,
        actionUrl: input.actionUrl || null,
        imageUrl: input.imageUrl || null,
      }));

      await database.insert(notifications).values(notificationValues);

      return { 
        success: true, 
        sentTo: targetUserIds.length 
      };
    }),

  /**
   * Admin: Get notification logs
   */
  getNotificationLogs: adminProcedure
    .input(z.object({ 
      limit: z.number().optional(),
      channel: z.enum(["in_app", "email", "whatsapp", "push", "sms"]).optional()
    }).optional())
    .query(async ({ input }) => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");

      const conditions = [];
      if (input?.channel) {
        conditions.push(eq(notificationLogs.channel, input.channel));
      }

      const query = database
        .select()
        .from(notificationLogs)
        .orderBy(desc(notificationLogs.createdAt))
        .limit(input?.limit || 100);

      if (conditions.length > 0) {
        return await query.where(and(...conditions));
      }

      return await query;
    }),

  /**
   * Admin: Get notification statistics
   */
  getStatistics: adminProcedure.query(async () => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    const allNotifications = await database.select().from(notifications);
    const allLogs = await database.select().from(notificationLogs);

    const total = allNotifications.length;
    const unread = allNotifications.filter((n) => !n.isRead).length;
    const read = total - unread;

    const byType = allNotifications.reduce((acc: any, n) => {
      acc[n.type] = (acc[n.type] || 0) + 1;
      return acc;
    }, {});

    const byChannel = allLogs.reduce((acc: any, log) => {
      acc[log.channel] = (acc[log.channel] || 0) + 1;
      return acc;
    }, {});

    const byStatus = allLogs.reduce((acc: any, log) => {
      acc[log.status] = (acc[log.status] || 0) + 1;
      return acc;
    }, {});

    return {
      total,
      read,
      unread,
      byType,
      byChannel,
      byStatus,
    };
  }),
});
