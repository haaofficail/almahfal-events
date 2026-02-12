import { adminProcedure } from "./_core/procedures";
import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { subscriptionPlans, users } from "../drizzle/schema";
import { eq, desc } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";

// Admin procedure - يتحقق من أن المستخدم مسؤول
const adminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
  
  const [user] = await db.select().from(users).where(eq(users.id, ctx.user.id)).limit(1);
  if (!user || user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "يجب أن تكون مسؤولاً للوصول إلى هذه الميزة" });
  }
  return next({ ctx });
});

export const plansRouter = router({
  // ===== إدارة الباقات (Admin CRUD) =====
  
  // الحصول على جميع الباقات (للأدمن)
  getAllPlans: adminProcedure
    .input(z.object({
      includeInactive: z.boolean().default(false),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      let plans;
      if (input?.includeInactive) {
        plans = await db.select().from(subscriptionPlans).orderBy(subscriptionPlans.displayOrder);
      } else {
        plans = await db.select().from(subscriptionPlans)
          .where(eq(subscriptionPlans.isActive, true))
          .orderBy(subscriptionPlans.displayOrder);
      }
      
      return plans.map(plan => ({
        ...plan,
        features: plan.features ? JSON.parse(plan.features) : [],
        limits: plan.limits ? JSON.parse(plan.limits) : {},
      }));
    }),

  // الحصول على باقة واحدة (للأدمن)
  getPlanById: adminProcedure
    .input(z.object({
      planId: zLocalizedNumber(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      const [plan] = await db.select()
        .from(subscriptionPlans)
        .where(eq(subscriptionPlans.id, input.planId))
        .limit(1);
      
      if (!plan) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الباقة غير موجودة" });
      }
      
      return {
        ...plan,
        features: plan.features ? JSON.parse(plan.features) : [],
        limits: plan.limits ? JSON.parse(plan.limits) : {},
      };
    }),

  // إنشاء باقة جديدة (للأدمن)
  createPlan: adminProcedure
    .input(z.object({
      nameAr: z.string().min(1, "الاسم بالعربية مطلوب"),
      nameEn: z.string().min(1, "الاسم بالإنجليزية مطلوب"),
      descriptionAr: z.string().optional(),
      descriptionEn: z.string().optional(),
      price: z.string().min(1, "السعر مطلوب"),
      yearlyPrice: z.string().optional(),
      currency: z.string().default("SAR"),
      trialDays: zLocalizedNumber().default(0),
      features: z.array(z.string()).default([]),
      limits: z.record(z.string(), z.any()).default({}),
      targetRole: z.enum(["provider", "user", "all"]).default("provider"),
      isActive: z.boolean().default(true),
      displayOrder: zLocalizedNumber().default(0),
      maxFacilities: zLocalizedNumber().default(1),
      maxServices: zLocalizedNumber().default(10),
      maxEmployees: zLocalizedNumber().default(5),
      maxOffersPerMonth: zLocalizedNumber().default(3),
      marketplaceAccess: z.boolean().default(false),
      hasAdvancedReports: z.boolean().default(false),
      hasApiAccess: z.boolean().default(false),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      const [plan] = await db.insert(subscriptionPlans).values({
        name: input.nameEn,
        nameAr: input.nameAr,
        description: input.descriptionEn || null,
        descriptionAr: input.descriptionAr || null,
        price: input.price,
        yearlyPrice: input.yearlyPrice || null,
        currency: input.currency,
        trialDays: input.trialDays,
        features: JSON.stringify(input.features),
        limits: JSON.stringify(input.limits),
        targetRole: input.targetRole,
        isActive: input.isActive,
        displayOrder: input.displayOrder,
        maxFacilities: input.maxFacilities,
        maxServices: input.maxServices,
        maxEmployees: input.maxEmployees,
        maxOffersPerMonth: input.maxOffersPerMonth,
        marketplaceAccess: input.marketplaceAccess,
        hasAdvancedReports: input.hasAdvancedReports,
        hasApiAccess: input.hasApiAccess,
      });
      
      return { 
        success: true, 
        planId: (plan as any).insertId,
        message: "تم إنشاء الباقة بنجاح"
      };
    }),

  // تحديث باقة (للأدمن)
  updatePlan: adminProcedure
    .input(z.object({
      planId: zLocalizedNumber(),
      nameAr: z.string().min(1).optional(),
      nameEn: z.string().min(1).optional(),
      descriptionAr: z.string().optional(),
      descriptionEn: z.string().optional(),
      price: z.string().optional(),
      yearlyPrice: z.string().optional(),
      currency: z.string().optional(),

      trialDays: zLocalizedNumber().optional(),
      features: z.array(z.string()).optional(),
      limits: z.record(z.string(), z.any()).optional(),
      targetRole: z.enum(["provider", "user", "all"]).optional(),
      isActive: z.boolean().optional(),
      displayOrder: zLocalizedNumber().optional(),
      badge: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      const { planId, ...updates } = input;
      
      // التحقق من وجود الباقة
      const [existingPlan] = await db.select()
        .from(subscriptionPlans)
        .where(eq(subscriptionPlans.id, planId))
        .limit(1);
      
      if (!existingPlan) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الباقة غير موجودة" });
      }
      
      // تحويل features و limits إلى JSON
      const updateData: any = {};
      if (updates.nameAr !== undefined) updateData.nameAr = updates.nameAr;
      if (updates.nameEn !== undefined) updateData.name = updates.nameEn;
      if (updates.descriptionAr !== undefined) updateData.descriptionAr = updates.descriptionAr;
      if (updates.descriptionEn !== undefined) updateData.description = updates.descriptionEn;
      if (updates.price !== undefined) updateData.price = updates.price;
      if (updates.yearlyPrice !== undefined) updateData.yearlyPrice = updates.yearlyPrice;
      if (updates.currency !== undefined) updateData.currency = updates.currency;

      if (updates.trialDays !== undefined) updateData.trialDays = updates.trialDays;
      if (updates.features !== undefined) updateData.features = JSON.stringify(updates.features);
      if (updates.limits !== undefined) updateData.limits = JSON.stringify(updates.limits);
      if (updates.targetRole !== undefined) updateData.targetRole = updates.targetRole;
      if (updates.isActive !== undefined) updateData.isActive = updates.isActive;
      if (updates.displayOrder !== undefined) updateData.displayOrder = updates.displayOrder;
      if (updates.badge !== undefined) updateData.badge = updates.badge;
      
      await db.update(subscriptionPlans)
        .set(updateData)
        .where(eq(subscriptionPlans.id, planId));
      
      return { success: true, message: "تم تحديث الباقة بنجاح" };
    }),

  // تفعيل/إلغاء تفعيل باقة (للأدمن)
  togglePlanStatus: adminProcedure
    .input(z.object({
      planId: zLocalizedNumber(),
      isActive: z.boolean(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      await db.update(subscriptionPlans)
        .set({ isActive: input.isActive })
        .where(eq(subscriptionPlans.id, input.planId));
      
      return { 
        success: true, 
        message: input.isActive ? "تم تفعيل الباقة" : "تم إلغاء تفعيل الباقة"
      };
    }),

  // حذف باقة (للأدمن) - حذف ناعم
  deletePlan: adminProcedure
    .input(z.object({
      planId: zLocalizedNumber(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      // حذف ناعم - تعطيل الباقة بدلاً من حذفها
      await db.update(subscriptionPlans)
        .set({ isActive: false, updatedAt: new Date() })
        .where(eq(subscriptionPlans.id, input.planId));
      
      return { success: true, message: "تم حذف الباقة بنجاح" };
    }),

  // إحصائيات الباقات (للأدمن)
  getPlansStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
    
    const allPlans = await db.select().from(subscriptionPlans);
    
    const totalPlans = allPlans.length;
    const activePlans = allPlans.filter(p => p.isActive).length;
    const inactivePlans = allPlans.filter(p => !p.isActive).length;
    
    return {
      totalPlans,
      activePlans,
      inactivePlans,
    };
  }),
});
