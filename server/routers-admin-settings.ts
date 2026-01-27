/**
 * نظام إعدادات النظام والتكوين للأدمن
 * System Settings & Configuration for Admin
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

export const adminSettingsRouter = router({
  /**
   * جلب جميع الإعدادات
   */
  getAll: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
    
    const settings = await db.execute(sql`
      SELECT * FROM system_settings ORDER BY category, setting_key
    `);
    
    // تنظيم الإعدادات حسب الفئة
    const grouped: Record<string, any[]> = {};
    for (const setting of (settings as any)[0] || []) {
      const category = setting.category || 'general';
      if (!grouped[category]) grouped[category] = [];
      grouped[category].push(setting);
    }
    
    return grouped;
  }),

  /**
   * جلب إعداد محدد
   */
  get: adminProcedure
    .input(z.object({ key: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [setting] = await db.execute(sql`
        SELECT * FROM system_settings WHERE setting_key = ${input.key}
      `);
      
      return (setting as any)[0] || null;
    }),

  /**
   * تحديث إعداد
   */
  update: adminProcedure
    .input(z.object({
      key: z.string(),
      value: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      // جلب القيمة القديمة
      const [oldSetting] = await db.execute(sql`
        SELECT setting_value FROM system_settings WHERE setting_key = ${input.key}
      `);
      
      await db.execute(sql`
        INSERT INTO system_settings (setting_key, setting_value, updated_by)
        VALUES (${input.key}, ${input.value}, ${ctx.user.id})
        ON DUPLICATE KEY UPDATE setting_value = ${input.value}, updated_by = ${ctx.user.id}, updated_at = NOW()
      `);
      
      await logAdminActivity(
        ctx.user.id,
        'setting_updated',
        'settings',
        `تحديث الإعداد: ${input.key}`,
        'system_setting',
        undefined,
        { value: (oldSetting as any)[0]?.setting_value },
        { value: input.value }
      );
      
      return { success: true };
    }),

  /**
   * تحديث إعدادات متعددة
   */
  updateBatch: adminProcedure
    .input(z.object({
      settings: z.array(z.object({
        key: z.string(),
        value: z.string(),
      })),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      for (const setting of input.settings) {
        await db.execute(sql`
          INSERT INTO system_settings (setting_key, setting_value, updated_by)
          VALUES (${setting.key}, ${setting.value}, ${ctx.user.id})
          ON DUPLICATE KEY UPDATE setting_value = ${setting.value}, updated_by = ${ctx.user.id}, updated_at = NOW()
        `);
      }
      
      await logAdminActivity(
        ctx.user.id,
        'settings_batch_updated',
        'settings',
        `تحديث ${input.settings.length} إعداد`,
        'system_setting',
        undefined,
        undefined,
        { settings: input.settings }
      );
      
      return { success: true };
    }),

  /**
   * إعدادات المنصة العامة
   */
  getPlatformSettings: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
    
    const keys = [
      'platform_name',
      'platform_name_ar',
      'platform_description',
      'platform_description_ar',
      'platform_logo',
      'platform_favicon',
      'platform_email',
      'platform_phone',
      'platform_address',
      'platform_currency',
      'platform_timezone',
      'platform_language',
      'maintenance_mode',
      'maintenance_message',
    ];
    
    const settings = await db.execute(sql`
      SELECT setting_key, setting_value FROM system_settings 
      WHERE setting_key IN (${sql.raw(keys.map(k => `'${k}'`).join(','))})
    `);
    
    const result: Record<string, string> = {};
    for (const s of (settings as any)[0] || []) {
      result[s.setting_key] = s.setting_value;
    }
    
    return result;
  }),

  /**
   * تحديث إعدادات المنصة
   */
  updatePlatformSettings: adminProcedure
    .input(z.object({
      platformName: z.string().optional(),
      platformNameAr: z.string().optional(),
      platformDescription: z.string().optional(),
      platformDescriptionAr: z.string().optional(),
      platformLogo: z.string().optional(),
      platformFavicon: z.string().optional(),
      platformEmail: z.string().optional(),
      platformPhone: z.string().optional(),
      platformAddress: z.string().optional(),
      platformCurrency: z.string().optional(),
      platformTimezone: z.string().optional(),
      platformLanguage: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const mappings: Record<string, string | undefined> = {
        'platform_name': input.platformName,
        'platform_name_ar': input.platformNameAr,
        'platform_description': input.platformDescription,
        'platform_description_ar': input.platformDescriptionAr,
        'platform_logo': input.platformLogo,
        'platform_favicon': input.platformFavicon,
        'platform_email': input.platformEmail,
        'platform_phone': input.platformPhone,
        'platform_address': input.platformAddress,
        'platform_currency': input.platformCurrency,
        'platform_timezone': input.platformTimezone,
        'platform_language': input.platformLanguage,
      };
      
      for (const [key, value] of Object.entries(mappings)) {
        if (value !== undefined) {
          await db.execute(sql`
            INSERT INTO system_settings (setting_key, setting_value, category, updated_by)
            VALUES (${key}, ${value}, 'platform', ${ctx.user.id})
            ON DUPLICATE KEY UPDATE setting_value = ${value}, updated_by = ${ctx.user.id}, updated_at = NOW()
          `);
        }
      }
      
      await logAdminActivity(
        ctx.user.id,
        'platform_settings_updated',
        'settings',
        'تحديث إعدادات المنصة',
        'system_setting',
        undefined,
        undefined,
        input
      );
      
      return { success: true };
    }),

  /**
   * إعدادات الحجوزات
   */
  getBookingSettings: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
    
    const keys = [
      'booking_auto_confirm',
      'booking_cancellation_hours',
      'booking_modification_hours',
      'booking_reminder_hours',
      'booking_min_advance_hours',
      'booking_max_advance_days',
      'deposit_required',
      'deposit_percentage',
      'allow_partial_payment',
    ];
    
    const settings = await db.execute(sql`
      SELECT setting_key, setting_value FROM system_settings 
      WHERE setting_key IN (${sql.raw(keys.map(k => `'${k}'`).join(','))})
    `);
    
    const result: Record<string, string> = {};
    for (const s of (settings as any)[0] || []) {
      result[s.setting_key] = s.setting_value;
    }
    
    return result;
  }),

  /**
   * تحديث إعدادات الحجوزات
   */
  updateBookingSettings: adminProcedure
    .input(z.object({
      bookingAutoConfirm: z.boolean().optional(),
      bookingCancellationHours: z.number().optional(),
      bookingModificationHours: z.number().optional(),
      bookingReminderHours: z.number().optional(),
      bookingMinAdvanceHours: z.number().optional(),
      bookingMaxAdvanceDays: z.number().optional(),
      depositRequired: z.boolean().optional(),
      depositPercentage: z.number().optional(),
      allowPartialPayment: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const mappings: Record<string, any> = {
        'booking_auto_confirm': input.bookingAutoConfirm,
        'booking_cancellation_hours': input.bookingCancellationHours,
        'booking_modification_hours': input.bookingModificationHours,
        'booking_reminder_hours': input.bookingReminderHours,
        'booking_min_advance_hours': input.bookingMinAdvanceHours,
        'booking_max_advance_days': input.bookingMaxAdvanceDays,
        'deposit_required': input.depositRequired,
        'deposit_percentage': input.depositPercentage,
        'allow_partial_payment': input.allowPartialPayment,
      };
      
      for (const [key, value] of Object.entries(mappings)) {
        if (value !== undefined) {
          await db.execute(sql`
            INSERT INTO system_settings (setting_key, setting_value, category, updated_by)
            VALUES (${key}, ${String(value)}, 'booking', ${ctx.user.id})
            ON DUPLICATE KEY UPDATE setting_value = ${String(value)}, updated_by = ${ctx.user.id}, updated_at = NOW()
          `);
        }
      }
      
      await logAdminActivity(
        ctx.user.id,
        'booking_settings_updated',
        'settings',
        'تحديث إعدادات الحجوزات',
        'system_setting',
        undefined,
        undefined,
        input
      );
      
      return { success: true };
    }),

  /**
   * إعدادات الإشعارات
   */
  getNotificationSettings: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
    
    const keys = [
      'email_notifications_enabled',
      'sms_notifications_enabled',
      'push_notifications_enabled',
      'notification_booking_created',
      'notification_booking_confirmed',
      'notification_booking_cancelled',
      'notification_payment_received',
      'notification_review_received',
      'notification_withdrawal_processed',
    ];
    
    const settings = await db.execute(sql`
      SELECT setting_key, setting_value FROM system_settings 
      WHERE setting_key IN (${sql.raw(keys.map(k => `'${k}'`).join(','))})
    `);
    
    const result: Record<string, string> = {};
    for (const s of (settings as any)[0] || []) {
      result[s.setting_key] = s.setting_value;
    }
    
    return result;
  }),

  /**
   * تحديث إعدادات الإشعارات
   */
  updateNotificationSettings: adminProcedure
    .input(z.object({
      emailNotificationsEnabled: z.boolean().optional(),
      smsNotificationsEnabled: z.boolean().optional(),
      pushNotificationsEnabled: z.boolean().optional(),
      notificationBookingCreated: z.boolean().optional(),
      notificationBookingConfirmed: z.boolean().optional(),
      notificationBookingCancelled: z.boolean().optional(),
      notificationPaymentReceived: z.boolean().optional(),
      notificationReviewReceived: z.boolean().optional(),
      notificationWithdrawalProcessed: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const mappings: Record<string, any> = {
        'email_notifications_enabled': input.emailNotificationsEnabled,
        'sms_notifications_enabled': input.smsNotificationsEnabled,
        'push_notifications_enabled': input.pushNotificationsEnabled,
        'notification_booking_created': input.notificationBookingCreated,
        'notification_booking_confirmed': input.notificationBookingConfirmed,
        'notification_booking_cancelled': input.notificationBookingCancelled,
        'notification_payment_received': input.notificationPaymentReceived,
        'notification_review_received': input.notificationReviewReceived,
        'notification_withdrawal_processed': input.notificationWithdrawalProcessed,
      };
      
      for (const [key, value] of Object.entries(mappings)) {
        if (value !== undefined) {
          await db.execute(sql`
            INSERT INTO system_settings (setting_key, setting_value, category, updated_by)
            VALUES (${key}, ${String(value)}, 'notifications', ${ctx.user.id})
            ON DUPLICATE KEY UPDATE setting_value = ${String(value)}, updated_by = ${ctx.user.id}, updated_at = NOW()
          `);
        }
      }
      
      await logAdminActivity(
        ctx.user.id,
        'notification_settings_updated',
        'settings',
        'تحديث إعدادات الإشعارات',
        'system_setting',
        undefined,
        undefined,
        input
      );
      
      return { success: true };
    }),

  /**
   * تفعيل/تعطيل وضع الصيانة
   */
  toggleMaintenanceMode: adminProcedure
    .input(z.object({
      enabled: z.boolean(),
      message: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`
        INSERT INTO system_settings (setting_key, setting_value, category, updated_by)
        VALUES ('maintenance_mode', ${String(input.enabled)}, 'platform', ${ctx.user.id})
        ON DUPLICATE KEY UPDATE setting_value = ${String(input.enabled)}, updated_by = ${ctx.user.id}, updated_at = NOW()
      `);
      
      if (input.message) {
        await db.execute(sql`
          INSERT INTO system_settings (setting_key, setting_value, category, updated_by)
          VALUES ('maintenance_message', ${input.message}, 'platform', ${ctx.user.id})
          ON DUPLICATE KEY UPDATE setting_value = ${input.message}, updated_by = ${ctx.user.id}, updated_at = NOW()
        `);
      }
      
      await logAdminActivity(
        ctx.user.id,
        input.enabled ? 'maintenance_enabled' : 'maintenance_disabled',
        'settings',
        input.enabled ? 'تفعيل وضع الصيانة' : 'تعطيل وضع الصيانة',
        'system_setting',
        undefined,
        undefined,
        { enabled: input.enabled, message: input.message }
      );
      
      return { success: true };
    }),

  /**
   * إعدادات SEO
   */
  getSeoSettings: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
    
    const keys = [
      'seo_title',
      'seo_description',
      'seo_keywords',
      'seo_og_image',
      'google_analytics_id',
      'facebook_pixel_id',
    ];
    
    const settings = await db.execute(sql`
      SELECT setting_key, setting_value FROM system_settings 
      WHERE setting_key IN (${sql.raw(keys.map(k => `'${k}'`).join(','))})
    `);
    
    const result: Record<string, string> = {};
    for (const s of (settings as any)[0] || []) {
      result[s.setting_key] = s.setting_value;
    }
    
    return result;
  }),

  /**
   * تحديث إعدادات SEO
   */
  updateSeoSettings: adminProcedure
    .input(z.object({
      seoTitle: z.string().optional(),
      seoDescription: z.string().optional(),
      seoKeywords: z.string().optional(),
      seoOgImage: z.string().optional(),
      googleAnalyticsId: z.string().optional(),
      facebookPixelId: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const mappings: Record<string, string | undefined> = {
        'seo_title': input.seoTitle,
        'seo_description': input.seoDescription,
        'seo_keywords': input.seoKeywords,
        'seo_og_image': input.seoOgImage,
        'google_analytics_id': input.googleAnalyticsId,
        'facebook_pixel_id': input.facebookPixelId,
      };
      
      for (const [key, value] of Object.entries(mappings)) {
        if (value !== undefined) {
          await db.execute(sql`
            INSERT INTO system_settings (setting_key, setting_value, category, updated_by)
            VALUES (${key}, ${value}, 'seo', ${ctx.user.id})
            ON DUPLICATE KEY UPDATE setting_value = ${value}, updated_by = ${ctx.user.id}, updated_at = NOW()
          `);
        }
      }
      
      await logAdminActivity(
        ctx.user.id,
        'seo_settings_updated',
        'settings',
        'تحديث إعدادات SEO',
        'system_setting',
        undefined,
        undefined,
        input
      );
      
      return { success: true };
    }),

  /**
   * إعدادات الأمان
   */
  getSecuritySettings: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
    
    const keys = [
      'two_factor_required',
      'session_timeout_minutes',
      'max_login_attempts',
      'lockout_duration_minutes',
      'password_min_length',
      'password_require_uppercase',
      'password_require_numbers',
      'password_require_special',
    ];
    
    const settings = await db.execute(sql`
      SELECT setting_key, setting_value FROM system_settings 
      WHERE setting_key IN (${sql.raw(keys.map(k => `'${k}'`).join(','))})
    `);
    
    const result: Record<string, string> = {};
    for (const s of (settings as any)[0] || []) {
      result[s.setting_key] = s.setting_value;
    }
    
    return result;
  }),

  /**
   * تحديث إعدادات الأمان
   */
  updateSecuritySettings: adminProcedure
    .input(z.object({
      twoFactorRequired: z.boolean().optional(),
      sessionTimeoutMinutes: z.number().optional(),
      maxLoginAttempts: z.number().optional(),
      lockoutDurationMinutes: z.number().optional(),
      passwordMinLength: z.number().optional(),
      passwordRequireUppercase: z.boolean().optional(),
      passwordRequireNumbers: z.boolean().optional(),
      passwordRequireSpecial: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const mappings: Record<string, any> = {
        'two_factor_required': input.twoFactorRequired,
        'session_timeout_minutes': input.sessionTimeoutMinutes,
        'max_login_attempts': input.maxLoginAttempts,
        'lockout_duration_minutes': input.lockoutDurationMinutes,
        'password_min_length': input.passwordMinLength,
        'password_require_uppercase': input.passwordRequireUppercase,
        'password_require_numbers': input.passwordRequireNumbers,
        'password_require_special': input.passwordRequireSpecial,
      };
      
      for (const [key, value] of Object.entries(mappings)) {
        if (value !== undefined) {
          await db.execute(sql`
            INSERT INTO system_settings (setting_key, setting_value, category, updated_by)
            VALUES (${key}, ${String(value)}, 'security', ${ctx.user.id})
            ON DUPLICATE KEY UPDATE setting_value = ${String(value)}, updated_by = ${ctx.user.id}, updated_at = NOW()
          `);
        }
      }
      
      await logAdminActivity(
        ctx.user.id,
        'security_settings_updated',
        'settings',
        'تحديث إعدادات الأمان',
        'system_setting',
        undefined,
        undefined,
        input
      );
      
      return { success: true };
    }),
});
