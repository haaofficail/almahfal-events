import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * إدارة الباقات والصلاحيات للأدمن
 * Admin Permissions & Plans Management Router
 */

import { z } from "zod";
import { router, adminProcedure, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { sql, eq, desc, and } from "drizzle-orm";
import { users, subscriptionPlans, userSubscriptions, facilities } from "../drizzle/schema";
import { PermissionsService } from "./permissions-service";
import { TRPCError } from "@trpc/server";

export const adminPermissionsRouter = router({
  // ===================== إدارة الباقات =====================

  /**
   * جلب جميع الباقات
   */
  getAllPlans: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

    const plans = await db.select().from(subscriptionPlans).orderBy(desc(subscriptionPlans.displayOrder));
    return plans;
  }),

  /**
   * جلب باقة واحدة
   */
  getPlan: adminProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [plan] = await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.id, input.id));
      return plan || null;
    }),

  /**
   * إنشاء باقة جديدة
   */
  createPlan: adminProcedure
    .input(z.object({
      name: z.string().min(1),
      nameAr: z.string().min(1),
      description: z.string().optional(),
      descriptionAr: z.string().optional(),
      targetRole: z.enum(["provider", "user", "all"]),
      price: z.string(),
      yearlyPrice: z.string().optional(),
      currency: z.string().default("SAR"),
      features: z.string().optional(), // JSON
      limits: z.string().optional(), // JSON
      isPopular: z.boolean().default(false),
      isActive: z.boolean().default(true),
      displayOrder: zLocalizedNumber().default(0),
      trialDays: zLocalizedNumber().default(0),
      marketplaceAccess: z.boolean().default(false),
      maxFacilities: zLocalizedNumber().nullable().default(1),
      maxServices: zLocalizedNumber().nullable().default(10),
      maxEmployees: zLocalizedNumber().nullable().default(5),
      maxOffersPerMonth: zLocalizedNumber().nullable().default(3),
      hasAdvancedReports: z.boolean().default(false),
      hasApiAccess: z.boolean().default(false),
      supportLevel: z.enum(["basic", "priority", "vip", "dedicated"]).default("basic"),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const result = await db.insert(subscriptionPlans).values({
        name: input.name,
        nameAr: input.nameAr,
        description: input.description,
        descriptionAr: input.descriptionAr,
        targetRole: input.targetRole,
        price: input.price,
        yearlyPrice: input.yearlyPrice,
        currency: input.currency,
        features: input.features,
        limits: input.limits,
        isPopular: input.isPopular,
        isActive: input.isActive,
        displayOrder: input.displayOrder,
        trialDays: input.trialDays,
        marketplaceAccess: input.marketplaceAccess,
        maxFacilities: input.maxFacilities,
        maxServices: input.maxServices,
        maxEmployees: input.maxEmployees,
        maxOffersPerMonth: input.maxOffersPerMonth,
        hasAdvancedReports: input.hasAdvancedReports,
        hasApiAccess: input.hasApiAccess,
        supportLevel: input.supportLevel,
      });

      return { success: true, id: result[0].insertId };
    }),

  /**
   * تحديث باقة
   */
  updatePlan: adminProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      name: z.string().min(1).optional(),
      nameAr: z.string().min(1).optional(),
      description: z.string().optional(),
      descriptionAr: z.string().optional(),
      targetRole: z.enum(["provider", "user", "all"]).optional(),
      price: z.string().optional(),
      yearlyPrice: z.string().optional(),
      currency: z.string().optional(),
      features: z.string().optional(),
      limits: z.string().optional(),
      isPopular: z.boolean().optional(),
      isActive: z.boolean().optional(),
      displayOrder: zLocalizedNumber().optional(),
      trialDays: zLocalizedNumber().optional(),
      marketplaceAccess: z.boolean().optional(),
      maxFacilities: zLocalizedNumber().nullable().optional(),
      maxServices: zLocalizedNumber().nullable().optional(),
      maxEmployees: zLocalizedNumber().nullable().optional(),
      maxOffersPerMonth: zLocalizedNumber().nullable().optional(),
      hasAdvancedReports: z.boolean().optional(),
      hasApiAccess: z.boolean().optional(),
      supportLevel: z.enum(["basic", "priority", "vip", "dedicated"]).optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const { id, ...updateData } = input;
      
      // بناء الاستعلام ديناميكياً
      const updates: string[] = [];
      const values: any[] = [];

      Object.entries(updateData).forEach(([key, value]) => {
        if (value !== undefined) {
          // تحويل camelCase إلى snake_case
          const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
          updates.push(`${snakeKey} = ?`);
          values.push(value);
        }
      });

      if (updates.length === 0) {
        return { success: true };
      }

      // استخدام استعلام SQL مباشر
      const setClause = updates.join(', ');
      await db.execute(sql`UPDATE subscription_plans SET ${sql.raw(setClause)}, updated_at = NOW() WHERE id = ${id}`);

      return { success: true };
    }),

  /**
   * حذف باقة (تعطيل فقط)
   */
  deletePlan: adminProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      await db.update(subscriptionPlans)
        .set({ isActive: false })
        .where(eq(subscriptionPlans.id, input.id));

      return { success: true };
    }),

  // ===================== إنشاء مورد جديد =====================

  /**
   * إنشاء مورد جديد مع كامل الصلاحيات
   */
  createVendor: adminProcedure
    .input(z.object({
      // بيانات المورد الأساسية
      name: z.string().min(2),
      phone: z.string().min(10),
      email: z.string().email().optional(),
      
      // الباقة والاشتراك
      planId: zLocalizedNumber().optional(), // إذا لم يُحدد، يستخدم أعلى باقة
      subscriptionMonths: zLocalizedNumber().default(12), // مدة الاشتراك بالأشهر
      
      // تخصيص الحدود (يتجاوز الباقة)
      customMaxFacilities: zLocalizedNumber().nullable().optional(), // null = غير محدود
      customMaxServices: zLocalizedNumber().nullable().optional(),
      customMaxEmployees: zLocalizedNumber().nullable().optional(),
      
      // الميزات المخصصة
      marketplaceAccess: z.boolean().optional(),
      hasAdvancedReports: z.boolean().optional(),
      hasApiAccess: z.boolean().optional(),
      supportLevel: z.enum(["basic", "priority", "vip", "dedicated"]).optional(),
      
      // ملاحظات الأدمن
      adminNotes: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      // التحقق من عدم وجود مستخدم بنفس الجوال
      const existingUser = await db.execute(sql`
        SELECT id FROM users WHERE phone = ${input.phone} LIMIT 1
      `);
      
      if ((existingUser as any)[0]?.length > 0) {
        throw new TRPCError({ 
          code: "CONFLICT", 
          message: "يوجد مستخدم مسجل بهذا الرقم بالفعل" 
        });
      }

      // جلب أعلى باقة إذا لم تُحدد
      let planId = input.planId;
      if (!planId) {
        const topPlan = await db.execute(sql`
          SELECT id FROM subscription_plans 
          WHERE target_role IN ('provider', 'all') AND is_active = TRUE
          ORDER BY price DESC LIMIT 1
        `);
        planId = (topPlan as any)[0]?.[0]?.id;
      }

      // إنشاء المستخدم كمورد
      const userResult = await db.execute(sql`
        INSERT INTO users (name, phone, email, role, isActive, isVerified, custom_max_facilities, custom_max_services, custom_max_employees, admin_notes, createdAt, updatedAt, lastSignedIn)
        VALUES (
          ${input.name},
          ${input.phone},
          ${input.email || null},
          'provider',
          TRUE,
          TRUE,
          ${input.customMaxFacilities ?? null},
          ${input.customMaxServices ?? null},
          ${input.customMaxEmployees ?? null},
          ${input.adminNotes || null},
          NOW(),
          NOW(),
          NOW()
        )
      `);

      const userId = (userResult as any)[0].insertId;

      // إنشاء اشتراك نشط للمورد
      if (planId) {
        const startDate = new Date();
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + input.subscriptionMonths);

        await db.execute(sql`
          INSERT INTO user_subscriptions (user_id, plan_id, status, start_date, end_date, auto_renew, billing_cycle, created_at, updated_at)
          VALUES (
            ${userId},
            ${planId},
            'active',
            ${startDate},
            ${endDate},
            FALSE,
            'yearly',
            NOW(),
            NOW()
          )
        `);
      }

      return { 
        success: true, 
        userId,
        message: `تم إنشاء المورد "${input.name}" بنجاح`
      };
    }),

  // ===================== تعديل صلاحيات مورد =====================

  /**
   * جلب صلاحيات مورد معين
   */
  getVendorPermissions: adminProcedure
    .input(z.object({ userId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const summary = await PermissionsService.getUserPermissionsSummary(input.userId);
      
      if (!summary) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المورد غير موجود" });
      }

      // جلب بيانات المستخدم الإضافية
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const userResult = await db.execute(sql`
        SELECT 
          u.*,
          sp.id as plan_id,
          sp.name as plan_name,
          sp.name_ar as plan_name_ar,
          us.status as subscription_status,
          us.end_date as subscription_end_date
        FROM users u
        LEFT JOIN user_subscriptions us ON u.id = us.user_id AND us.status IN ('active', 'trial')
        LEFT JOIN subscription_plans sp ON us.plan_id = sp.id
        WHERE u.id = ${input.userId}
        LIMIT 1
      `);

      const user = (userResult as any)[0]?.[0];

      return {
        ...summary,
        user: {
          id: user?.id,
          name: user?.name,
          phone: user?.phone,
          email: user?.email,
          role: user?.role,
          customMaxFacilities: user?.custom_max_facilities,
          customMaxServices: user?.custom_max_services,
          customMaxEmployees: user?.custom_max_employees,
          adminNotes: user?.admin_notes,
        },
        subscription: {
          planId: user?.plan_id,
          planName: user?.plan_name,
          planNameAr: user?.plan_name_ar,
          status: user?.subscription_status,
          endDate: user?.subscription_end_date,
        }
      };
    }),

  /**
   * تعديل صلاحيات مورد (تخصيص الأدمن)
   */
  updateVendorPermissions: adminProcedure
    .input(z.object({
      userId: zLocalizedNumber(),
      
      // تخصيص الحدود
      customMaxFacilities: zLocalizedNumber().nullable().optional(),
      customMaxServices: zLocalizedNumber().nullable().optional(),
      customMaxEmployees: zLocalizedNumber().nullable().optional(),
      
      // ملاحظات
      adminNotes: z.string().optional(),
      
      // تغيير الباقة
      newPlanId: zLocalizedNumber().optional(),
      extendSubscriptionMonths: zLocalizedNumber().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // تحديث الحدود المخصصة
      await db.execute(sql`
        UPDATE users SET
          custom_max_facilities = ${input.customMaxFacilities ?? null},
          custom_max_services = ${input.customMaxServices ?? null},
          custom_max_employees = ${input.customMaxEmployees ?? null},
          admin_notes = COALESCE(${input.adminNotes}, admin_notes),
          updatedAt = NOW()
        WHERE id = ${input.userId}
      `);

      // تغيير الباقة إذا طُلب
      if (input.newPlanId) {
        // إلغاء الاشتراك الحالي
        await db.execute(sql`
          UPDATE user_subscriptions SET status = 'cancelled', cancelled_at = NOW()
          WHERE user_id = ${input.userId} AND status IN ('active', 'trial')
        `);

        // إنشاء اشتراك جديد
        const startDate = new Date();
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + (input.extendSubscriptionMonths || 12));

        await db.execute(sql`
          INSERT INTO user_subscriptions (user_id, plan_id, status, start_date, end_date, auto_renew, billing_cycle, created_at, updated_at)
          VALUES (${input.userId}, ${input.newPlanId}, 'active', ${startDate}, ${endDate}, FALSE, 'yearly', NOW(), NOW())
        `);
      }
      // تمديد الاشتراك الحالي إذا طُلب
      else if (input.extendSubscriptionMonths) {
        await db.execute(sql`
          UPDATE user_subscriptions 
          SET end_date = DATE_ADD(end_date, INTERVAL ${input.extendSubscriptionMonths} MONTH),
              updated_at = NOW()
          WHERE user_id = ${input.userId} AND status IN ('active', 'trial')
        `);
      }

      return { success: true, message: "تم تحديث صلاحيات المورد بنجاح" };
    }),

  /**
   * إزالة التخصيص والعودة لحدود الباقة
   */
  resetVendorPermissions: adminProcedure
    .input(z.object({ userId: zLocalizedNumber() }))
    .mutation(async ({ input }) => {
      const success = await PermissionsService.removeUserCustomLimits(input.userId);
      
      if (!success) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل في إعادة تعيين الصلاحيات" });
      }

      return { success: true, message: "تم إعادة تعيين الصلاحيات لحدود الباقة" };
    }),

  // ===================== إنشاء مستخدم عادي =====================

  /**
   * إنشاء مستخدم عادي
   */
  createUser: adminProcedure
    .input(z.object({
      name: z.string().min(2),
      phone: z.string().min(10),
      email: z.string().email().optional(),
      role: z.enum(["user", "provider", "admin"]).default("user"),
      isActive: z.boolean().default(true),
      adminNotes: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      // التحقق من عدم وجود مستخدم بنفس الجوال
      const existingUser = await db.execute(sql`
        SELECT id FROM users WHERE phone = ${input.phone} LIMIT 1
      `);
      
      if ((existingUser as any)[0]?.length > 0) {
        throw new TRPCError({ 
          code: "CONFLICT", 
          message: "يوجد مستخدم مسجل بهذا الرقم بالفعل" 
        });
      }

      const result = await db.execute(sql`
        INSERT INTO users (name, phone, email, role, isActive, admin_notes, createdAt, updatedAt, lastSignedIn)
        VALUES (${input.name}, ${input.phone}, ${input.email || null}, ${input.role}, ${input.isActive}, ${input.adminNotes || null}, NOW(), NOW(), NOW())
      `);

      return { 
        success: true, 
        userId: (result as any)[0].insertId,
        message: `تم إنشاء المستخدم "${input.name}" بنجاح`
      };
    }),

  // ===================== إحصائيات =====================

  /**
   * إحصائيات الباقات والاشتراكات
   */
  getSubscriptionStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const stats = await db.execute(sql`
      SELECT 
        sp.id,
        sp.name,
        sp.name_ar,
        sp.price,
        COUNT(us.id) as subscribers_count,
        SUM(CASE WHEN us.status = 'active' THEN 1 ELSE 0 END) as active_count,
        SUM(CASE WHEN us.status = 'trial' THEN 1 ELSE 0 END) as trial_count
      FROM subscription_plans sp
      LEFT JOIN user_subscriptions us ON sp.id = us.plan_id
      WHERE sp.is_active = TRUE
      GROUP BY sp.id
      ORDER BY sp.display_order DESC
    `);

    return (stats as any)[0] || [];
  }),
});

export default adminPermissionsRouter;
