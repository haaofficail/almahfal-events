import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { eventTemplates, clientEvents } from "../drizzle/schema";
import { eq, and, desc, sql, like } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";

// أنواع القوالب
const templateCategoryEnum = z.enum([
  "wedding", "engagement", "birthday", "graduation", "corporate",
  "conference", "exhibition", "workshop", "seminar", "meeting",
  "party", "ceremony", "festival", "charity", "sports", "other"
]);

// مخطط إنشاء قالب
const createTemplateSchema = z.object({
  name: z.string().min(3, "اسم القالب مطلوب"),
  category: templateCategoryEnum,
  description: z.string().optional(),
  defaultBudget: zLocalizedNumber().min(0).optional(),
  defaultGuestCount: zLocalizedNumber().min(1).optional(),
  defaultDuration: zLocalizedNumber().min(1).optional(), // بالأيام
  tasks: z.array(z.object({
    title: z.string(),
    description: z.string().optional(),
    daysBeforeEvent: zLocalizedNumber(),
    priority: z.enum(["low", "medium", "high"]).default("medium"),
    category: z.string().optional(),
  })).optional(),
  checklist: z.array(z.object({
    item: z.string(),
    category: z.string().optional(),
    isRequired: z.boolean().default(false),
  })).optional(),
  suggestedServices: z.array(z.object({
    category: z.string(),
    description: z.string().optional(),
    estimatedBudgetPercentage: zLocalizedNumber().optional(),
  })).optional(),
  isPublic: z.boolean().default(false),
});

export const templatesRouter = router({
  // جلب القوالب العامة
  getPublic: publicProcedure
    .input(z.object({
      category: templateCategoryEnum.optional(),
      limit: zLocalizedNumber().default(20),
      offset: zLocalizedNumber().default(0),
    }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const { category, limit = 20, offset = 0 } = input || {};

      let query = db.select().from(eventTemplates)
        .where(eq(eventTemplates.isPublic, true))
        .orderBy(desc(eventTemplates.usageCount))
        .limit(limit)
        .offset(offset);

      const templates = await query;

      return templates;
    }),

  // جلب قوالبي الخاصة
  getMyTemplates: protectedProcedure
    .input(z.object({
      limit: zLocalizedNumber().default(20),
      offset: zLocalizedNumber().default(0),
    }).optional())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;
      const { limit = 20, offset = 0 } = input || {};

      const templates = await db.select().from(eventTemplates)
        .where(eq(eventTemplates.createdBy, userId))
        .orderBy(desc(eventTemplates.createdAt))
        .limit(limit)
        .offset(offset);

      return templates;
    }),

  // جلب قالب بالتفصيل
  getById: publicProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [template] = await db.select().from(eventTemplates)
        .where(eq(eventTemplates.id, input.id))
        .limit(1);

      if (!template) {
        throw new TRPCError({ code: "NOT_FOUND", message: "القالب غير موجود" });
      }

      // التحقق من الصلاحية (عام أو مالك)
      if (!template.isPublic && ctx.user?.id !== template.createdBy) {
        throw new TRPCError({ code: "FORBIDDEN", message: "لا تملك صلاحية الوصول لهذا القالب" });
      }

      return template;
    }),

  // إنشاء قالب جديد
  create: protectedProcedure
    .input(createTemplateSchema)
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;

      const result = await db.insert(eventTemplates).values({
        name: input.name,
        category: input.category,
        description: input.description || "",
        defaultBudget: input.defaultBudget?.toString() || "0",
        defaultGuestCount: input.defaultGuestCount || 0,
        defaultDuration: input.defaultDuration || 1,
        tasks: JSON.stringify(input.tasks || []),
        checklist: JSON.stringify(input.checklist || []),
        suggestedServices: JSON.stringify(input.suggestedServices || []),
        isPublic: input.isPublic,
        createdBy: userId,
        usageCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      }).$returningId();

      const templateId = result[0].id;
      const [newTemplate] = await db.select().from(eventTemplates).where(eq(eventTemplates.id, templateId)).limit(1);

      return {
        success: true,
        template: newTemplate,
        message: "تم إنشاء القالب بنجاح",
      };
    }),

  // تحديث قالب
  update: protectedProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      name: z.string().optional(),
      category: templateCategoryEnum.optional(),
      description: z.string().optional(),
      defaultBudget: zLocalizedNumber().optional(),
      defaultGuestCount: zLocalizedNumber().optional(),
      defaultDuration: zLocalizedNumber().optional(),
      tasks: z.array(z.object({
        title: z.string(),
        description: z.string().optional(),
        daysBeforeEvent: zLocalizedNumber(),
        priority: z.enum(["low", "medium", "high"]).default("medium"),
        category: z.string().optional(),
      })).optional(),
      checklist: z.array(z.object({
        item: z.string(),
        category: z.string().optional(),
        isRequired: z.boolean().default(false),
      })).optional(),
      suggestedServices: z.array(z.object({
        category: z.string(),
        description: z.string().optional(),
        estimatedBudgetPercentage: zLocalizedNumber().optional(),
      })).optional(),
      isPublic: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;

      // التحقق من الملكية
      const [existing] = await db.select().from(eventTemplates)
        .where(and(
          eq(eventTemplates.id, input.id),
          eq(eventTemplates.createdBy, userId)
        ))
        .limit(1);

      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND", message: "القالب غير موجود أو لا تملك صلاحية تعديله" });
      }

      const updateData: Record<string, unknown> = { updatedAt: new Date() };
      if (input.name) updateData.name = input.name;
      if (input.category) updateData.category = input.category;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.defaultBudget !== undefined) updateData.defaultBudget = input.defaultBudget.toString();
      if (input.defaultGuestCount !== undefined) updateData.defaultGuestCount = input.defaultGuestCount;
      if (input.defaultDuration !== undefined) updateData.defaultDuration = input.defaultDuration;
      if (input.tasks) updateData.tasks = JSON.stringify(input.tasks);
      if (input.checklist) updateData.checklist = JSON.stringify(input.checklist);
      if (input.suggestedServices) updateData.suggestedServices = JSON.stringify(input.suggestedServices);
      if (input.isPublic !== undefined) updateData.isPublic = input.isPublic;

      await db.update(eventTemplates)
        .set(updateData)
        .where(eq(eventTemplates.id, input.id));

      const [updated] = await db.select().from(eventTemplates).where(eq(eventTemplates.id, input.id)).limit(1);

      return {
        success: true,
        template: updated,
        message: "تم تحديث القالب بنجاح",
      };
    }),

  // حذف قالب
  delete: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;

      // التحقق من الملكية
      const [existing] = await db.select().from(eventTemplates)
        .where(and(
          eq(eventTemplates.id, input.id),
          eq(eventTemplates.createdBy, userId)
        ))
        .limit(1);

      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND", message: "القالب غير موجود أو لا تملك صلاحية حذفه" });
      }

      await db.delete(eventTemplates).where(eq(eventTemplates.id, input.id));

      return {
        success: true,
        message: "تم حذف القالب بنجاح",
      };
    }),

  // استخدام قالب لإنشاء حدث
  useTemplate: protectedProcedure
    .input(z.object({
      templateId: zLocalizedNumber(),
      eventName: z.string(),
      eventDate: zLocalizedNumber(), // Unix timestamp
      location: z.string().optional(),
      customBudget: zLocalizedNumber().optional(),
      customGuestCount: zLocalizedNumber().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;

      // جلب القالب
      const [template] = await db.select().from(eventTemplates)
        .where(eq(eventTemplates.id, input.templateId))
        .limit(1);

      if (!template) {
        throw new TRPCError({ code: "NOT_FOUND", message: "القالب غير موجود" });
      }

      // التحقق من الصلاحية
      if (!template.isPublic && template.createdBy !== userId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "لا تملك صلاحية استخدام هذا القالب" });
      }

      // إنشاء الحدث من القالب
      const result = await db.insert(clientEvents).values({
        userId,
        templateId: template.id,
        name: input.eventName,
        description: template.description,
        eventDate: new Date(input.eventDate),
        location: input.location || "",
        budget: (input.customBudget || parseFloat(template.defaultBudget || "0")).toString(),
        notes: `تم إنشاء هذا الحدث من قالب: ${template.name}`,
        status: "planning",
        createdAt: new Date(),
        updatedAt: new Date(),
      }).$returningId();

      const eventId = result[0].id;

      // زيادة عداد استخدام القالب
      await db.update(eventTemplates)
        .set({ usageCount: (template.usageCount || 0) + 1 })
        .where(eq(eventTemplates.id, template.id));

      const [newEvent] = await db.select().from(clientEvents).where(eq(clientEvents.id, eventId)).limit(1);

      return {
        success: true,
        event: newEvent,
        template: {
          tasks: template.tasks ? JSON.parse(template.tasks as string) : [],
          checklist: template.checklist ? JSON.parse(template.checklist as string) : [],
          suggestedServices: template.suggestedServices ? JSON.parse(template.suggestedServices as string) : [],
        },
        message: "تم إنشاء الحدث من القالب بنجاح",
      };
    }),

  // البحث في القوالب
  search: publicProcedure
    .input(z.object({
      query: z.string(),
      category: templateCategoryEnum.optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const templates = await db.select().from(eventTemplates)
        .where(and(
          eq(eventTemplates.isPublic, true),
          sql`${eventTemplates.name} LIKE ${'%' + input.query + '%'}`
        ))
        .orderBy(desc(eventTemplates.usageCount))
        .limit(20);

      return templates;
    }),

  // القوالب الأكثر استخداماً
  getPopular: publicProcedure
    .input(z.object({ limit: zLocalizedNumber().default(10) }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const templates = await db.select().from(eventTemplates)
        .where(eq(eventTemplates.isPublic, true))
        .orderBy(desc(eventTemplates.usageCount))
        .limit(input?.limit || 10);

      return templates;
    }),

  // القوالب المقترحة حسب الفئة
  getSuggested: publicProcedure
    .input(z.object({ category: templateCategoryEnum }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const templates = await db.select().from(eventTemplates)
        .where(and(
          eq(eventTemplates.isPublic, true),
          eq(eventTemplates.category, input.category)
        ))
        .orderBy(desc(eventTemplates.usageCount))
        .limit(5);

      return templates;
    }),

  // نسخ قالب
  duplicate: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;

      // جلب القالب الأصلي
      const [original] = await db.select().from(eventTemplates)
        .where(eq(eventTemplates.id, input.id))
        .limit(1);

      if (!original) {
        throw new TRPCError({ code: "NOT_FOUND", message: "القالب غير موجود" });
      }

      // التحقق من الصلاحية
      if (!original.isPublic && original.createdBy !== userId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "لا تملك صلاحية نسخ هذا القالب" });
      }

      // إنشاء نسخة
      const result = await db.insert(eventTemplates).values({
        name: `${original.name} (نسخة)`,
        category: original.category,
        description: original.description,
        defaultBudget: original.defaultBudget,
        defaultGuestCount: original.defaultGuestCount,
        defaultDuration: original.defaultDuration,
        tasks: original.tasks,
        checklist: original.checklist,
        suggestedServices: original.suggestedServices,
        isPublic: false, // النسخة تكون خاصة
        createdBy: userId,
        usageCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      }).$returningId();

      const templateId = result[0].id;
      const [newTemplate] = await db.select().from(eventTemplates).where(eq(eventTemplates.id, templateId)).limit(1);

      return {
        success: true,
        template: newTemplate,
        message: "تم نسخ القالب بنجاح",
      };
    }),
});
