/**
 * نظام الإشعارات والتواصل الجماعي للأدمن
 * Notifications & Mass Communication System for Admin
 */

import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { sql } from "drizzle-orm";

// Admin procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'يجب أن تكون مسؤولاً للوصول إلى هذه الميزة' });
  }
  return next({ ctx });
});

// دالة تسجيل نشاط الأدمن
async function logAdminActivity(
  adminId: number,
  activityType: string,
  activityCategory: string,
  description: string,
  entityType?: string,
  entityId?: number,
  oldData?: any,
  newData?: any
) {
  const db = await getDb();
  if (!db) return;
  
  await db.execute(sql`
    INSERT INTO admin_activity_log 
    (admin_id, activity_type, activity_category, description, entity_type, entity_id, old_data, new_data)
    VALUES (${adminId}, ${activityType}, ${activityCategory}, ${description}, ${entityType || null}, ${entityId || null}, 
            ${oldData ? JSON.stringify(oldData) : null}, ${newData ? JSON.stringify(newData) : null})
  `);
}

export const adminNotificationsRouter = router({
  // ===================== قوالب الإشعارات =====================

  /**
   * قائمة قوالب الإشعارات
   */
  listTemplates: adminProcedure
    .input(z.object({
      type: z.enum(['all', 'email', 'sms', 'push', 'in_app']).default('all'),
      category: z.string().optional(),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { type = 'all', category } = input || {};
      
      let whereClause = sql`1=1`;
      if (type !== 'all') {
        whereClause = sql`${whereClause} AND type = ${type}`;
      }
      if (category) {
        whereClause = sql`${whereClause} AND category = ${category}`;
      }
      
      const templates = await db.execute(sql`
        SELECT * FROM admin_notification_templates
        WHERE ${whereClause}
        ORDER BY category, name
      `);
      
      return (templates as any)[0] || [];
    }),

  /**
   * إنشاء قالب إشعار
   */
  createTemplate: adminProcedure
    .input(z.object({
      name: z.string(),
      nameAr: z.string(),
      type: z.enum(['email', 'sms', 'push', 'in_app']),
      category: z.string(),
      subject: z.string().optional(),
      subjectAr: z.string().optional(),
      body: z.string(),
      bodyAr: z.string(),
      variables: z.array(z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [result] = await db.execute(sql`
        INSERT INTO admin_notification_templates 
        (name, name_ar, type, category, subject, subject_ar, body, body_ar, variables, created_by)
        VALUES (${input.name}, ${input.nameAr}, ${input.type}, ${input.category}, 
                ${input.subject || null}, ${input.subjectAr || null}, ${input.body}, ${input.bodyAr},
                ${JSON.stringify(input.variables || [])}, ${ctx.user.id})
      `);
      
      await logAdminActivity(
        ctx.user.id,
        'template_created',
        'notifications',
        `إنشاء قالب إشعار: ${input.nameAr}`,
        'notification_template',
        (result as any).insertId,
        null,
        input
      );
      
      return { success: true, id: (result as any).insertId };
    }),

  /**
   * تحديث قالب إشعار
   */
  updateTemplate: adminProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().optional(),
      nameAr: z.string().optional(),
      subject: z.string().optional(),
      subjectAr: z.string().optional(),
      body: z.string().optional(),
      bodyAr: z.string().optional(),
      variables: z.array(z.string()).optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { id, ...updateData } = input;
      
      const setClause: string[] = [];
      const values: any[] = [];
      
      if (updateData.name !== undefined) { setClause.push('name = ?'); values.push(updateData.name); }
      if (updateData.nameAr !== undefined) { setClause.push('name_ar = ?'); values.push(updateData.nameAr); }
      if (updateData.subject !== undefined) { setClause.push('subject = ?'); values.push(updateData.subject); }
      if (updateData.subjectAr !== undefined) { setClause.push('subject_ar = ?'); values.push(updateData.subjectAr); }
      if (updateData.body !== undefined) { setClause.push('body = ?'); values.push(updateData.body); }
      if (updateData.bodyAr !== undefined) { setClause.push('body_ar = ?'); values.push(updateData.bodyAr); }
      if (updateData.variables !== undefined) { setClause.push('variables = ?'); values.push(JSON.stringify(updateData.variables)); }
      if (updateData.isActive !== undefined) { setClause.push('is_active = ?'); values.push(updateData.isActive); }
      
      if (setClause.length > 0) {
        await db.execute(sql`
          UPDATE admin_notification_templates 
          SET ${sql.raw(setClause.join(', '))}
          WHERE id = ${id}
        `);
      }
      
      await logAdminActivity(
        ctx.user.id,
        'template_updated',
        'notifications',
        `تحديث قالب إشعار #${id}`,
        'notification_template',
        id,
        undefined,
        updateData
      );
      
      return { success: true };
    }),

  /**
   * حذف قالب إشعار
   */
  deleteTemplate: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`DELETE FROM admin_notification_templates WHERE id = ${input.id}`);
      
      await logAdminActivity(
        ctx.user.id,
        'template_deleted',
        'notifications',
        `حذف قالب إشعار #${input.id}`,
        'notification_template',
        input.id
      );
      
      return { success: true };
    }),

  // ===================== الإشعارات الجماعية =====================

  /**
   * إرسال إشعار جماعي
   */
  sendBulkNotification: adminProcedure
    .input(z.object({
      title: z.string(),
      titleAr: z.string(),
      message: z.string(),
      messageAr: z.string(),
      type: z.enum(['email', 'sms', 'push', 'in_app']),
      targetAudience: z.enum(['all', 'customers', 'vendors', 'subscribers', 'custom']),
      customUserIds: z.array(z.number()).optional(),
      filters: z.object({
        city: z.string().optional(),
        registeredAfter: z.string().optional(),
        registeredBefore: z.string().optional(),
        hasBookings: z.boolean().optional(),
        subscriptionPlanId: z.number().optional(),
      }).optional(),
      scheduledAt: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      // جلب المستخدمين المستهدفين
      let userQuery = sql`SELECT id, email, phone FROM users WHERE 1=1`;
      
      switch (input.targetAudience) {
        case 'customers':
          userQuery = sql`${userQuery} AND role = 'user'`;
          break;
        case 'vendors':
          userQuery = sql`${userQuery} AND role = 'provider'`;
          break;
        case 'subscribers':
          userQuery = sql`
            SELECT u.id, u.email, u.phone 
            FROM users u
            INNER JOIN user_subscriptions us ON u.id = us.user_id
            WHERE us.status = 'active'
          `;
          break;
        case 'custom':
          if (input.customUserIds && input.customUserIds.length > 0) {
            userQuery = sql`SELECT id, email, phone FROM users WHERE id IN (${sql.raw(input.customUserIds.join(','))})`;
          }
          break;
      }
      
      const users = await db.execute(userQuery);
      const targetUsers = (users as any)[0] || [];
      
      // إنشاء سجل الإشعار الجماعي
      const [bulkResult] = await db.execute(sql`
        INSERT INTO bulk_notifications 
        (title, title_ar, message, message_ar, type, target_audience, target_count, sent_by, scheduled_at, status)
        VALUES (${input.title}, ${input.titleAr}, ${input.message}, ${input.messageAr}, ${input.type}, 
                ${input.targetAudience}, ${targetUsers.length}, ${ctx.user.id}, 
                ${input.scheduledAt || null}, ${input.scheduledAt ? 'scheduled' : 'sending'})
      `);
      
      const bulkId = (bulkResult as any).insertId;
      
      // إذا لم يكن مجدولاً، إرسال الإشعارات فوراً
      if (!input.scheduledAt) {
        let sentCount = 0;
        let failedCount = 0;
        
        for (const user of targetUsers) {
          try {
            // إنشاء إشعار لكل مستخدم
            await db.execute(sql`
              INSERT INTO notifications (user_id, title, message, type, bulk_notification_id)
              VALUES (${user.id}, ${input.titleAr}, ${input.messageAr}, ${input.type}, ${bulkId})
            `);
            sentCount++;
          } catch (error) {
            failedCount++;
          }
        }
        
        // تحديث حالة الإشعار الجماعي
        await db.execute(sql`
          UPDATE bulk_notifications 
          SET status = 'completed', sent_count = ${sentCount}, failed_count = ${failedCount}, completed_at = NOW()
          WHERE id = ${bulkId}
        `);
      }
      
      await logAdminActivity(
        ctx.user.id,
        'bulk_notification_sent',
        'notifications',
        `إرسال إشعار جماعي: ${input.titleAr} - ${targetUsers.length} مستلم`,
        'bulk_notification',
        bulkId,
        null,
        { ...input, targetCount: targetUsers.length }
      );
      
      return { 
        success: true, 
        id: bulkId, 
        targetCount: targetUsers.length,
        status: input.scheduledAt ? 'scheduled' : 'completed'
      };
    }),

  /**
   * قائمة الإشعارات الجماعية
   */
  listBulkNotifications: adminProcedure
    .input(z.object({
      page: z.number().default(1),
      limit: z.number().default(20),
      status: z.enum(['all', 'scheduled', 'sending', 'completed', 'failed', 'cancelled']).default('all'),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { page = 1, limit = 20, status = 'all' } = input || {};
      const offset = (page - 1) * limit;
      
      let whereClause = sql`1=1`;
      if (status !== 'all') {
        whereClause = sql`${whereClause} AND bn.status = ${status}`;
      }
      
      const notifications = await db.execute(sql`
        SELECT bn.*, u.name as sent_by_name
        FROM bulk_notifications bn
        LEFT JOIN users u ON bn.sent_by = u.id
        WHERE ${whereClause}
        ORDER BY bn.created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `);
      
      const [totalCount] = await db.execute(sql`
        SELECT COUNT(*) as count FROM bulk_notifications bn WHERE ${whereClause}
      `);
      
      return {
        notifications: (notifications as any)[0] || [],
        pagination: {
          page,
          limit,
          total: (totalCount as any)[0]?.count || 0,
          totalPages: Math.ceil(((totalCount as any)[0]?.count || 0) / limit),
        }
      };
    }),

  /**
   * إلغاء إشعار مجدول
   */
  cancelScheduledNotification: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [notification] = await db.execute(sql`
        SELECT * FROM bulk_notifications WHERE id = ${input.id} AND status = 'scheduled'
      `);
      
      if (!(notification as any)[0]) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'الإشعار غير موجود أو لا يمكن إلغاؤه' });
      }
      
      await db.execute(sql`
        UPDATE bulk_notifications SET status = 'cancelled', cancelled_at = NOW(), cancelled_by = ${ctx.user.id}
        WHERE id = ${input.id}
      `);
      
      await logAdminActivity(
        ctx.user.id,
        'bulk_notification_cancelled',
        'notifications',
        `إلغاء إشعار مجدول #${input.id}`,
        'bulk_notification',
        input.id
      );
      
      return { success: true };
    }),

  // ===================== إشعارات النظام =====================

  /**
   * إرسال إشعار لمستخدم محدد
   */
  sendToUser: adminProcedure
    .input(z.object({
      userId: z.number(),
      title: z.string(),
      message: z.string(),
      type: z.enum(['info', 'warning', 'success', 'error']).default('info'),
      actionUrl: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [result] = await db.execute(sql`
        INSERT INTO notifications (user_id, title, message, type, action_url, sent_by)
        VALUES (${input.userId}, ${input.title}, ${input.message}, ${input.type}, ${input.actionUrl || null}, ${ctx.user.id})
      `);
      
      return { success: true, id: (result as any).insertId };
    }),

  /**
   * إشعارات المستخدم
   */
  getUserNotifications: adminProcedure
    .input(z.object({
      userId: z.number(),
      page: z.number().default(1),
      limit: z.number().default(20),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const offset = (input.page - 1) * input.limit;
      
      const notifications = await db.execute(sql`
        SELECT * FROM notifications
        WHERE user_id = ${input.userId}
        ORDER BY created_at DESC
        LIMIT ${input.limit} OFFSET ${offset}
      `);
      
      const [totalCount] = await db.execute(sql`
        SELECT COUNT(*) as count FROM notifications WHERE user_id = ${input.userId}
      `);
      
      return {
        notifications: (notifications as any)[0] || [],
        pagination: {
          page: input.page,
          limit: input.limit,
          total: (totalCount as any)[0]?.count || 0,
          totalPages: Math.ceil(((totalCount as any)[0]?.count || 0) / input.limit),
        }
      };
    }),

  // ===================== الرسائل الداخلية =====================

  /**
   * إرسال رسالة داخلية
   */
  sendInternalMessage: adminProcedure
    .input(z.object({
      recipientId: z.number(),
      subject: z.string(),
      message: z.string(),
      priority: z.enum(['low', 'normal', 'high']).default('normal'),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [result] = await db.execute(sql`
        INSERT INTO internal_messages (sender_id, recipient_id, subject, message, priority)
        VALUES (${ctx.user.id}, ${input.recipientId}, ${input.subject}, ${input.message}, ${input.priority})
      `);
      
      return { success: true, id: (result as any).insertId };
    }),

  /**
   * صندوق الرسائل الداخلية
   */
  getInternalMessages: adminProcedure
    .input(z.object({
      type: z.enum(['inbox', 'sent']).default('inbox'),
      page: z.number().default(1),
      limit: z.number().default(20),
    }).optional())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { type = 'inbox', page = 1, limit = 20 } = input || {};
      const offset = (page - 1) * limit;
      
      let messages;
      let totalCount;
      
      if (type === 'inbox') {
        messages = await db.execute(sql`
          SELECT im.*, u.name as sender_name
          FROM internal_messages im
          LEFT JOIN users u ON im.sender_id = u.id
          WHERE im.recipient_id = ${ctx.user.id}
          ORDER BY im.created_at DESC
          LIMIT ${limit} OFFSET ${offset}
        `);
        
        [totalCount] = await db.execute(sql`
          SELECT COUNT(*) as count FROM internal_messages WHERE recipient_id = ${ctx.user.id}
        `);
      } else {
        messages = await db.execute(sql`
          SELECT im.*, u.name as recipient_name
          FROM internal_messages im
          LEFT JOIN users u ON im.recipient_id = u.id
          WHERE im.sender_id = ${ctx.user.id}
          ORDER BY im.created_at DESC
          LIMIT ${limit} OFFSET ${offset}
        `);
        
        [totalCount] = await db.execute(sql`
          SELECT COUNT(*) as count FROM internal_messages WHERE sender_id = ${ctx.user.id}
        `);
      }
      
      return {
        messages: (messages as any)[0] || [],
        pagination: {
          page,
          limit,
          total: (totalCount as any)[0]?.count || 0,
          totalPages: Math.ceil(((totalCount as any)[0]?.count || 0) / limit),
        }
      };
    }),

  /**
   * تحديد رسالة كمقروءة
   */
  markMessageAsRead: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`
        UPDATE internal_messages SET is_read = true, read_at = NOW()
        WHERE id = ${input.id} AND recipient_id = ${ctx.user.id}
      `);
      
      return { success: true };
    }),

  // ===================== الإحصائيات =====================

  /**
   * إحصائيات الإشعارات
   */
  getStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
    
    // إحصائيات الإشعارات الجماعية
    const bulkStats = await db.execute(sql`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status = 'scheduled' THEN 1 ELSE 0 END) as scheduled,
        SUM(sent_count) as total_sent,
        SUM(failed_count) as total_failed
      FROM bulk_notifications
    `);
    
    // إحصائيات الإشعارات الفردية
    const notificationStats = await db.execute(sql`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN is_read = true THEN 1 ELSE 0 END) as read_count,
        SUM(CASE WHEN is_read = false THEN 1 ELSE 0 END) as unread_count
      FROM notifications
    `);
    
    // إحصائيات القوالب
    const templateStats = await db.execute(sql`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN is_active = true THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN type = 'email' THEN 1 ELSE 0 END) as email_templates,
        SUM(CASE WHEN type = 'sms' THEN 1 ELSE 0 END) as sms_templates,
        SUM(CASE WHEN type = 'push' THEN 1 ELSE 0 END) as push_templates
      FROM admin_notification_templates
    `);
    
    return {
      bulk: (bulkStats as any)[0]?.[0] || {},
      notifications: (notificationStats as any)[0]?.[0] || {},
      templates: (templateStats as any)[0]?.[0] || {},
    };
  }),
});
