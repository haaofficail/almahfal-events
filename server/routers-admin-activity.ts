import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * نظام سجل النشاط والأمان والصلاحيات للأدمن
 * Activity Log, Security & Permissions System for Admin
 */

import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router } from "./_core/trpc";
import { adminProcedure } from "./_core/procedures";
import { getDb } from "./db";
import { sql } from "drizzle-orm";

export const adminActivityRouter = router({
  // ===================== سجل النشاط =====================

  /**
   * سجل نشاط الأدمن
   */
  getAdminActivityLog: adminProcedure
    .input(z.object({
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(50),
      adminId: zLocalizedNumber().optional(),
      activityType: z.string().optional(),
      activityCategory: z.string().optional(),
      entityType: z.string().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      search: z.string().optional(),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { page = 1, limit = 50, adminId, activityType, activityCategory, entityType, startDate, endDate, search } = input || {};
      const offset = (page - 1) * limit;
      
      let whereClause = sql`1=1`;
      if (adminId) {
        whereClause = sql`${whereClause} AND al.admin_id = ${adminId}`;
      }
      if (activityType) {
        whereClause = sql`${whereClause} AND al.activity_type = ${activityType}`;
      }
      if (activityCategory) {
        whereClause = sql`${whereClause} AND al.activity_category = ${activityCategory}`;
      }
      if (entityType) {
        whereClause = sql`${whereClause} AND al.entity_type = ${entityType}`;
      }
      if (startDate) {
        whereClause = sql`${whereClause} AND al.created_at >= ${startDate}`;
      }
      if (endDate) {
        whereClause = sql`${whereClause} AND al.created_at <= ${endDate}`;
      }
      if (search) {
        whereClause = sql`${whereClause} AND (al.description LIKE ${`%${search}%`} OR u.name LIKE ${`%${search}%`})`;
      }
      
      const logs = await db.execute(sql`
        SELECT al.*, u.name as admin_name, u.email as admin_email
        FROM admin_activity_log al
        LEFT JOIN users u ON al.admin_id = u.id
        WHERE ${whereClause}
        ORDER BY al.created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `);
      
      const [totalCount] = await db.execute(sql`
        SELECT COUNT(*) as count FROM admin_activity_log al
        LEFT JOIN users u ON al.admin_id = u.id
        WHERE ${whereClause}
      `);
      
      return {
        logs: (logs as any)[0] || [],
        pagination: {
          page,
          limit,
          total: (totalCount as any)[0]?.count || 0,
          totalPages: Math.ceil(((totalCount as any)[0]?.count || 0) / limit),
        }
      };
    }),

  /**
   * تفاصيل نشاط
   */
  getActivityById: adminProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [activity] = await db.execute(sql`
        SELECT al.*, u.name as admin_name, u.email as admin_email
        FROM admin_activity_log al
        LEFT JOIN users u ON al.admin_id = u.id
        WHERE al.id = ${input.id}
      `);
      
      if (!(activity as any)[0]) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'النشاط غير موجود' });
      }
      
      return (activity as any)[0];
    }),

  /**
   * أنواع النشاطات
   */
  getActivityTypes: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
    
    const types = await db.execute(sql`
      SELECT DISTINCT activity_type, activity_category, COUNT(*) as count
      FROM admin_activity_log
      GROUP BY activity_type, activity_category
      ORDER BY count DESC
    `);
    
    return (types as any)[0] || [];
  }),

  /**
   * إحصائيات النشاط
   */
  getActivityStats: adminProcedure
    .input(z.object({
      days: zLocalizedNumber().default(30),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { days = 30 } = input || {};
      
      // إجمالي النشاطات
      const [totalStats] = await db.execute(sql`
        SELECT 
          COUNT(*) as total,
          COUNT(DISTINCT admin_id) as active_admins
        FROM admin_activity_log
        WHERE created_at >= DATE_SUB(NOW(), INTERVAL ${days} DAY)
      `);
      
      // النشاط حسب الفئة
      const categoryStats = await db.execute(sql`
        SELECT activity_category, COUNT(*) as count
        FROM admin_activity_log
        WHERE created_at >= DATE_SUB(NOW(), INTERVAL ${days} DAY)
        GROUP BY activity_category
        ORDER BY count DESC
      `);
      
      // النشاط حسب اليوم
      const dailyStats = await db.execute(sql`
        SELECT DATE(created_at) as date, COUNT(*) as count
        FROM admin_activity_log
        WHERE created_at >= DATE_SUB(NOW(), INTERVAL ${days} DAY)
        GROUP BY DATE(created_at)
        ORDER BY date DESC
      `);
      
      // أكثر المسؤولين نشاطاً
      const topAdmins = await db.execute(sql`
        SELECT al.admin_id, u.name, COUNT(*) as activity_count
        FROM admin_activity_log al
        LEFT JOIN users u ON al.admin_id = u.id
        WHERE al.created_at >= DATE_SUB(NOW(), INTERVAL ${days} DAY)
        GROUP BY al.admin_id, u.name
        ORDER BY activity_count DESC
        LIMIT 10
      `);
      
      return {
        total: (totalStats as any)[0] || {},
        byCategory: (categoryStats as any)[0] || [],
        daily: (dailyStats as any)[0] || [],
        topAdmins: (topAdmins as any)[0] || [],
      };
    }),

  // ===================== سجل تسجيل الدخول =====================

  /**
   * سجل تسجيل الدخول
   */
  getLoginHistory: adminProcedure
    .input(z.object({
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(50),
      userId: zLocalizedNumber().optional(),
      status: z.enum(['all', 'success', 'failed']).default('all'),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { page = 1, limit = 50, userId, status = 'all', startDate, endDate } = input || {};
      const offset = (page - 1) * limit;
      
      let whereClause = sql`1=1`;
      if (userId) {
        whereClause = sql`${whereClause} AND lh.user_id = ${userId}`;
      }
      if (status !== 'all') {
        whereClause = sql`${whereClause} AND lh.status = ${status}`;
      }
      if (startDate) {
        whereClause = sql`${whereClause} AND lh.created_at >= ${startDate}`;
      }
      if (endDate) {
        whereClause = sql`${whereClause} AND lh.created_at <= ${endDate}`;
      }
      
      const logs = await db.execute(sql`
        SELECT lh.*, u.name as user_name, u.email as user_email, u.role as user_role
        FROM login_history lh
        LEFT JOIN users u ON lh.user_id = u.id
        WHERE ${whereClause}
        ORDER BY lh.created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `);
      
      const [totalCount] = await db.execute(sql`
        SELECT COUNT(*) as count FROM login_history lh WHERE ${whereClause}
      `);
      
      return {
        logs: (logs as any)[0] || [],
        pagination: {
          page,
          limit,
          total: (totalCount as any)[0]?.count || 0,
          totalPages: Math.ceil(((totalCount as any)[0]?.count || 0) / limit),
        }
      };
    }),

  /**
   * محاولات تسجيل الدخول الفاشلة
   */
  getFailedLogins: adminProcedure
    .input(z.object({
      hours: zLocalizedNumber().default(24),
      limit: zLocalizedNumber().default(100),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { hours = 24, limit = 100 } = input || {};
      
      const logs = await db.execute(sql`
        SELECT lh.*, u.name as user_name, u.email as user_email
        FROM login_history lh
        LEFT JOIN users u ON lh.user_id = u.id
        WHERE lh.status = 'failed' AND lh.created_at >= DATE_SUB(NOW(), INTERVAL ${hours} HOUR)
        ORDER BY lh.created_at DESC
        LIMIT ${limit}
      `);
      
      // تجميع حسب IP
      const byIp = await db.execute(sql`
        SELECT ip_address, COUNT(*) as attempt_count
        FROM login_history
        WHERE status = 'failed' AND created_at >= DATE_SUB(NOW(), INTERVAL ${hours} HOUR)
        GROUP BY ip_address
        HAVING attempt_count >= 3
        ORDER BY attempt_count DESC
      `);
      
      return {
        logs: (logs as any)[0] || [],
        suspiciousIps: (byIp as any)[0] || [],
      };
    }),

  // ===================== إدارة الصلاحيات =====================

  /**
   * قائمة الأدوار
   */
  listRoles: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
    
    const roles = await db.execute(sql`
      SELECT r.*, 
        (SELECT COUNT(*) FROM users WHERE role = r.name) as user_count
      FROM admin_roles r
      ORDER BY r.level DESC
    `);
    
    return (roles as any)[0] || [];
  }),

  /**
   * إنشاء دور جديد
   */
  createRole: adminProcedure
    .input(z.object({
      name: z.string(),
      nameAr: z.string(),
      description: z.string().optional(),
      permissions: z.array(z.string()),
      level: zLocalizedNumber().default(1),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [result] = await db.execute(sql`
        INSERT INTO admin_roles (name, name_ar, description, permissions, level, created_by)
        VALUES (${input.name}, ${input.nameAr}, ${input.description || null}, 
                ${JSON.stringify(input.permissions)}, ${input.level}, ${ctx.user.id})
      `);
      
      // تسجيل النشاط
      await db.execute(sql`
        INSERT INTO admin_activity_log 
        (admin_id, activity_type, activity_category, description, entity_type, entity_id, new_data)
        VALUES (${ctx.user.id}, 'role_created', 'security', ${`إنشاء دور جديد: ${input.nameAr}`}, 
                'admin_role', ${(result as any).insertId}, ${JSON.stringify(input)})
      `);
      
      return { success: true, id: (result as any).insertId };
    }),

  /**
   * تحديث دور
   */
  updateRole: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      nameAr: z.string().optional(),
      description: z.string().optional(),
      permissions: z.array(z.string()).optional(),
      level: zLocalizedNumber().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { id, ...updateData } = input;
      
      const setClauses: ReturnType<typeof sql>[] = [];
      if (updateData.nameAr !== undefined) setClauses.push(sql`name_ar = ${updateData.nameAr}`);
      if (updateData.description !== undefined) setClauses.push(sql`description = ${updateData.description}`);
      if (updateData.permissions !== undefined) setClauses.push(sql`permissions = ${JSON.stringify(updateData.permissions)}`);
      if (updateData.level !== undefined) setClauses.push(sql`level = ${updateData.level}`);
      if (updateData.isActive !== undefined) setClauses.push(sql`is_active = ${updateData.isActive}`);
      
      if (setClauses.length > 0) {
        await db.execute(sql`
          UPDATE admin_roles SET ${sql.join(setClauses, sql`, `)} WHERE id = ${id}
        `);
      }
      
      // تسجيل النشاط
      await db.execute(sql`
        INSERT INTO admin_activity_log 
        (admin_id, activity_type, activity_category, description, entity_type, entity_id, new_data)
        VALUES (${ctx.user.id}, 'role_updated', 'security', ${`تحديث الدور #${id}`}, 
                'admin_role', ${id}, ${JSON.stringify(updateData)})
      `);
      
      return { success: true };
    }),

  /**
   * قائمة الصلاحيات المتاحة
   */
  listPermissions: adminProcedure.query(async () => {
    // قائمة الصلاحيات الثابتة
    return {
      vendors: [
        { key: 'vendors.view', name: 'عرض الموردين', nameAr: 'عرض الموردين' },
        { key: 'vendors.create', name: 'إضافة مورد', nameAr: 'إضافة مورد' },
        { key: 'vendors.edit', name: 'تعديل مورد', nameAr: 'تعديل مورد' },
        { key: 'vendors.delete', name: 'حذف مورد', nameAr: 'حذف مورد' },
        { key: 'vendors.approve', name: 'الموافقة على الموردين', nameAr: 'الموافقة على الموردين' },
        { key: 'vendors.suspend', name: 'تعليق الموردين', nameAr: 'تعليق الموردين' },
      ],
      bookings: [
        { key: 'bookings.view', name: 'عرض الحجوزات', nameAr: 'عرض الحجوزات' },
        { key: 'bookings.edit', name: 'تعديل الحجوزات', nameAr: 'تعديل الحجوزات' },
        { key: 'bookings.cancel', name: 'إلغاء الحجوزات', nameAr: 'إلغاء الحجوزات' },
        { key: 'bookings.refund', name: 'استرداد الحجوزات', nameAr: 'استرداد الحجوزات' },
      ],
      finance: [
        { key: 'finance.view', name: 'عرض المالية', nameAr: 'عرض المالية' },
        { key: 'finance.withdrawals', name: 'إدارة طلبات السحب', nameAr: 'إدارة طلبات السحب' },
        { key: 'finance.refunds', name: 'إدارة الاستردادات', nameAr: 'إدارة الاستردادات' },
        { key: 'finance.commissions', name: 'تعديل العمولات', nameAr: 'تعديل العمولات' },
      ],
      subscriptions: [
        { key: 'subscriptions.view', name: 'عرض الاشتراكات', nameAr: 'عرض الاشتراكات' },
        { key: 'subscriptions.manage', name: 'إدارة الاشتراكات', nameAr: 'إدارة الاشتراكات' },
        { key: 'subscriptions.plans', name: 'إدارة الخطط', nameAr: 'إدارة الخطط' },
      ],
      reviews: [
        { key: 'reviews.view', name: 'عرض التقييمات', nameAr: 'عرض التقييمات' },
        { key: 'reviews.moderate', name: 'مراجعة التقييمات', nameAr: 'مراجعة التقييمات' },
        { key: 'reviews.delete', name: 'حذف التقييمات', nameAr: 'حذف التقييمات' },
      ],
      complaints: [
        { key: 'complaints.view', name: 'عرض الشكاوى', nameAr: 'عرض الشكاوى' },
        { key: 'complaints.respond', name: 'الرد على الشكاوى', nameAr: 'الرد على الشكاوى' },
        { key: 'complaints.resolve', name: 'حل الشكاوى', nameAr: 'حل الشكاوى' },
      ],
      reports: [
        { key: 'reports.view', name: 'عرض التقارير', nameAr: 'عرض التقارير' },
        { key: 'reports.export', name: 'تصدير التقارير', nameAr: 'تصدير التقارير' },
      ],
      settings: [
        { key: 'settings.view', name: 'عرض الإعدادات', nameAr: 'عرض الإعدادات' },
        { key: 'settings.edit', name: 'تعديل الإعدادات', nameAr: 'تعديل الإعدادات' },
      ],
      users: [
        { key: 'users.view', name: 'عرض المستخدمين', nameAr: 'عرض المستخدمين' },
        { key: 'users.edit', name: 'تعديل المستخدمين', nameAr: 'تعديل المستخدمين' },
        { key: 'users.roles', name: 'إدارة الأدوار', nameAr: 'إدارة الأدوار' },
      ],
      notifications: [
        { key: 'notifications.send', name: 'إرسال الإشعارات', nameAr: 'إرسال الإشعارات' },
        { key: 'notifications.templates', name: 'إدارة القوالب', nameAr: 'إدارة القوالب' },
      ],
    };
  }),

  // ===================== قائمة المسؤولين =====================

  /**
   * قائمة المسؤولين
   */
  listAdmins: adminProcedure
    .input(z.object({
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(20),
      search: z.string().optional(),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const { page = 1, limit = 20, search } = input || {};
      const offset = (page - 1) * limit;
      
      let whereClause = sql`role = 'admin'`;
      if (search) {
        whereClause = sql`${whereClause} AND (name LIKE ${`%${search}%`} OR email LIKE ${`%${search}%`})`;
      }
      
      const admins = await db.execute(sql`
        SELECT id, name, email, phone, avatar, created_at, last_signed_in
        FROM users
        WHERE ${whereClause}
        ORDER BY created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `);
      
      const [totalCount] = await db.execute(sql`
        SELECT COUNT(*) as count FROM users WHERE ${whereClause}
      `);
      
      return {
        admins: (admins as any)[0] || [],
        pagination: {
          page,
          limit,
          total: (totalCount as any)[0]?.count || 0,
          totalPages: Math.ceil(((totalCount as any)[0]?.count || 0) / limit),
        }
      };
    }),

  /**
   * ترقية مستخدم لأدمن
   */
  promoteToAdmin: adminProcedure
    .input(z.object({
      userId: zLocalizedNumber(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [user] = await db.execute(sql`SELECT * FROM users WHERE id = ${input.userId}`);
      
      if (!(user as any)[0]) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'المستخدم غير موجود' });
      }
      
      await db.execute(sql`UPDATE users SET role = 'admin' WHERE id = ${input.userId}`);
      
      // تسجيل النشاط
      await db.execute(sql`
        INSERT INTO admin_activity_log 
        (admin_id, activity_type, activity_category, description, entity_type, entity_id, old_data, new_data)
        VALUES (${ctx.user.id}, 'user_promoted', 'security', 
                ${`ترقية المستخدم ${(user as any)[0].name} إلى أدمن`}, 
                'user', ${input.userId}, 
                ${JSON.stringify({ role: (user as any)[0].role })}, 
                ${JSON.stringify({ role: 'admin' })})
      `);
      
      return { success: true };
    }),

  /**
   * إزالة صلاحيات الأدمن
   */
  demoteAdmin: adminProcedure
    .input(z.object({
      userId: zLocalizedNumber(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      // لا يمكن إزالة صلاحيات نفسك
      if (input.userId === ctx.user.id) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'لا يمكنك إزالة صلاحياتك' });
      }
      
      const [user] = await db.execute(sql`SELECT * FROM users WHERE id = ${input.userId} AND role = 'admin'`);
      
      if (!(user as any)[0]) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'المسؤول غير موجود' });
      }
      
      await db.execute(sql`UPDATE users SET role = 'user' WHERE id = ${input.userId}`);
      
      // تسجيل النشاط
      await db.execute(sql`
        INSERT INTO admin_activity_log 
        (admin_id, activity_type, activity_category, description, entity_type, entity_id, old_data, new_data)
        VALUES (${ctx.user.id}, 'admin_demoted', 'security', 
                ${`إزالة صلاحيات الأدمن من ${(user as any)[0].name}`}, 
                'user', ${input.userId}, 
                ${JSON.stringify({ role: 'admin' })}, 
                ${JSON.stringify({ role: 'user' })})
      `);
      
      return { success: true };
    }),

  // ===================== الأمان =====================

  /**
   * حظر IP
   */
  blockIp: adminProcedure
    .input(z.object({
      ipAddress: z.string(),
      reason: z.string(),
      expiresAt: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`
        INSERT INTO blocked_ips (ip_address, reason, blocked_by, expires_at)
        VALUES (${input.ipAddress}, ${input.reason}, ${ctx.user.id}, ${input.expiresAt || null})
      `);
      
      // تسجيل النشاط
      await db.execute(sql`
        INSERT INTO admin_activity_log 
        (admin_id, activity_type, activity_category, description, new_data)
        VALUES (${ctx.user.id}, 'ip_blocked', 'security', 
                ${`حظر IP: ${input.ipAddress} - السبب: ${input.reason}`}, 
                ${JSON.stringify(input)})
      `);
      
      return { success: true };
    }),

  /**
   * إلغاء حظر IP
   */
  unblockIp: adminProcedure
    .input(z.object({ ipAddress: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`DELETE FROM blocked_ips WHERE ip_address = ${input.ipAddress}`);
      
      // تسجيل النشاط
      await db.execute(sql`
        INSERT INTO admin_activity_log 
        (admin_id, activity_type, activity_category, description)
        VALUES (${ctx.user.id}, 'ip_unblocked', 'security', ${`إلغاء حظر IP: ${input.ipAddress}`})
      `);
      
      return { success: true };
    }),

  /**
   * قائمة IPs المحظورة
   */
  listBlockedIps: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
    
    const ips = await db.execute(sql`
      SELECT bi.*, u.name as blocked_by_name
      FROM blocked_ips bi
      LEFT JOIN users u ON bi.blocked_by = u.id
      WHERE bi.expires_at IS NULL OR bi.expires_at > NOW()
      ORDER BY bi.created_at DESC
    `);
    
    return (ips as any)[0] || [];
  }),

  /**
   * إحصائيات الأمان
   */
  getSecurityStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
    
    // محاولات تسجيل الدخول الفاشلة (24 ساعة)
    const [failedLogins] = await db.execute(sql`
      SELECT COUNT(*) as count FROM login_history
      WHERE status = 'failed' AND created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
    `);
    
    // IPs المحظورة
    const [blockedIps] = await db.execute(sql`
      SELECT COUNT(*) as count FROM blocked_ips
      WHERE expires_at IS NULL OR expires_at > NOW()
    `);
    
    // المستخدمين النشطين (آخر ساعة)
    const [activeUsers] = await db.execute(sql`
      SELECT COUNT(*) as count FROM users
      WHERE last_signed_in >= DATE_SUB(NOW(), INTERVAL 1 HOUR)
    `);
    
    // تغييرات الأمان الأخيرة
    const [securityChanges] = await db.execute(sql`
      SELECT COUNT(*) as count FROM admin_activity_log
      WHERE activity_category = 'security' AND created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
    `);
    
    return {
      failedLogins24h: (failedLogins as any)[0]?.count || 0,
      blockedIps: (blockedIps as any)[0]?.count || 0,
      activeUsersLastHour: (activeUsers as any)[0]?.count || 0,
      securityChanges24h: (securityChanges as any)[0]?.count || 0,
    };
  }),
});
