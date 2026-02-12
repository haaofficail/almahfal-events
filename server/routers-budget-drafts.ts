import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * Budget Drafts Router - إدارة مسودات الميزانية
 */

import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { budgetDrafts, BudgetDraft } from "../drizzle/schema";
import { eq, desc, and } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const budgetDraftsRouter = router({
  // إنشاء مسودة جديدة
  create: protectedProcedure
    .input(z.object({
      eventName: z.string().optional(),
      eventDate: z.string().optional(),
      guestCount: zLocalizedNumber().default(50),
      templateId: z.string().optional(),
      templateName: z.string().optional(),
      budgetMode: z.enum(["with_budget", "without_budget"]).default("without_budget"),
      budgetLevel: z.enum(["economic", "balanced", "premium"]).optional(),
      totalBudget: zLocalizedNumber().optional(),
      selectedTasks: z.array(z.object({
        id: z.string(),
        name: z.string(),
        category: z.string(),
        estimatedCost: zLocalizedNumber(),
        isRequired: z.boolean().optional(),
        linkedOfferId: zLocalizedNumber().optional(),
        linkedOfferName: z.string().optional(),
      })).optional(),
      linkedOffers: z.array(z.object({
        taskId: z.string(),
        offerId: zLocalizedNumber(),
        offerName: z.string(),
        price: zLocalizedNumber(),
      })).optional(),
      estimatedTotal: zLocalizedNumber().optional(),
      costPerGuest: zLocalizedNumber().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      const [draft] = await db.insert(budgetDrafts).values({
        userId: ctx.user.id,
        eventName: input.eventName,
        eventDate: input.eventDate ? new Date(input.eventDate) : null,
        guestCount: input.guestCount,
        templateId: input.templateId,
        templateName: input.templateName,
        budgetMode: input.budgetMode,
        budgetLevel: input.budgetLevel,
        totalBudget: input.totalBudget?.toString(),
        selectedTasks: input.selectedTasks ? JSON.stringify(input.selectedTasks) : null,
        linkedOffers: input.linkedOffers ? JSON.stringify(input.linkedOffers) : null,
        estimatedTotal: input.estimatedTotal?.toString(),
        costPerGuest: input.costPerGuest?.toString(),
        notes: input.notes,
        status: "draft",
      }).$returningId();

      return { id: draft.id, success: true };
    }),

  // تحديث مسودة موجودة
  update: protectedProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      eventName: z.string().optional(),
      eventDate: z.string().optional(),
      guestCount: zLocalizedNumber().optional(),
      templateId: z.string().optional(),
      templateName: z.string().optional(),
      budgetMode: z.enum(["with_budget", "without_budget"]).optional(),
      budgetLevel: z.enum(["economic", "balanced", "premium"]).optional(),
      totalBudget: zLocalizedNumber().optional(),
      selectedTasks: z.array(z.object({
        id: z.string(),
        name: z.string(),
        category: z.string(),
        estimatedCost: zLocalizedNumber(),
        isRequired: z.boolean().optional(),
        linkedOfferId: zLocalizedNumber().optional(),
        linkedOfferName: z.string().optional(),
      })).optional(),
      linkedOffers: z.array(z.object({
        taskId: z.string(),
        offerId: zLocalizedNumber(),
        offerName: z.string(),
        price: zLocalizedNumber(),
      })).optional(),
      estimatedTotal: zLocalizedNumber().optional(),
      costPerGuest: zLocalizedNumber().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      // التحقق من ملكية المسودة
      const [existing] = await db.select()
        .from(budgetDrafts)
        .where(and(
          eq(budgetDrafts.id, input.id),
          eq(budgetDrafts.userId, ctx.user.id)
        ));

      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المسودة غير موجودة" });
      }

      if (existing.status !== "draft") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "لا يمكن تعديل مسودة محولة أو مؤرشفة" });
      }

      const updateData: any = {
        updatedAt: new Date(),
      };

      if (input.eventName !== undefined) updateData.eventName = input.eventName;
      if (input.eventDate !== undefined) updateData.eventDate = new Date(input.eventDate);
      if (input.guestCount !== undefined) updateData.guestCount = input.guestCount;
      if (input.templateId !== undefined) updateData.templateId = input.templateId;
      if (input.templateName !== undefined) updateData.templateName = input.templateName;
      if (input.budgetMode !== undefined) updateData.budgetMode = input.budgetMode;
      if (input.budgetLevel !== undefined) updateData.budgetLevel = input.budgetLevel;
      if (input.totalBudget !== undefined) updateData.totalBudget = input.totalBudget.toString();
      if (input.selectedTasks !== undefined) updateData.selectedTasks = JSON.stringify(input.selectedTasks);
      if (input.linkedOffers !== undefined) updateData.linkedOffers = JSON.stringify(input.linkedOffers);
      if (input.estimatedTotal !== undefined) updateData.estimatedTotal = input.estimatedTotal.toString();
      if (input.costPerGuest !== undefined) updateData.costPerGuest = input.costPerGuest.toString();
      if (input.notes !== undefined) updateData.notes = input.notes;

      await db.update(budgetDrafts)
        .set(updateData)
        .where(eq(budgetDrafts.id, input.id));

      return { success: true };
    }),

  // جلب مسودات المستخدم
  getMyDrafts: protectedProcedure
    .input(z.object({
      status: z.enum(["draft", "converted", "archived"]).optional(),
      limit: zLocalizedNumber().default(20),
      offset: zLocalizedNumber().default(0),
    }).optional())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      const conditions = [eq(budgetDrafts.userId, ctx.user.id)];
      
      if (input?.status) {
        conditions.push(eq(budgetDrafts.status, input.status));
      }

      const drafts = await db.select()
        .from(budgetDrafts)
        .where(and(...conditions))
        .orderBy(desc(budgetDrafts.updatedAt))
        .limit(input?.limit || 20)
        .offset(input?.offset || 0);

      return drafts.map((draft: BudgetDraft) => ({
        ...draft,
        selectedTasks: draft.selectedTasks ? JSON.parse(draft.selectedTasks) : [],
        linkedOffers: draft.linkedOffers ? JSON.parse(draft.linkedOffers) : [],
        totalBudget: draft.totalBudget ? parseFloat(draft.totalBudget) : null,
        estimatedTotal: draft.estimatedTotal ? parseFloat(draft.estimatedTotal) : null,
        costPerGuest: draft.costPerGuest ? parseFloat(draft.costPerGuest) : null,
      }));
    }),

  // جلب مسودة واحدة
  getById: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      const [draft] = await db.select()
        .from(budgetDrafts)
        .where(and(
          eq(budgetDrafts.id, input.id),
          eq(budgetDrafts.userId, ctx.user.id)
        ));

      if (!draft) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المسودة غير موجودة" });
      }

      return {
        ...draft,
        selectedTasks: draft.selectedTasks ? JSON.parse(draft.selectedTasks) : [],
        linkedOffers: draft.linkedOffers ? JSON.parse(draft.linkedOffers) : [],
        totalBudget: draft.totalBudget ? parseFloat(draft.totalBudget) : null,
        estimatedTotal: draft.estimatedTotal ? parseFloat(draft.estimatedTotal) : null,
        costPerGuest: draft.costPerGuest ? parseFloat(draft.costPerGuest) : null,
      };
    }),

  // حذف مسودة
  delete: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      const [existing] = await db.select()
        .from(budgetDrafts)
        .where(and(
          eq(budgetDrafts.id, input.id),
          eq(budgetDrafts.userId, ctx.user.id)
        ));

      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المسودة غير موجودة" });
      }

      await db.delete(budgetDrafts)
        .where(eq(budgetDrafts.id, input.id));

      return { success: true };
    }),

  // أرشفة مسودة
  archive: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      const [existing] = await db.select()
        .from(budgetDrafts)
        .where(and(
          eq(budgetDrafts.id, input.id),
          eq(budgetDrafts.userId, ctx.user.id)
        ));

      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المسودة غير موجودة" });
      }

      await db.update(budgetDrafts)
        .set({ status: "archived", updatedAt: new Date() })
        .where(eq(budgetDrafts.id, input.id));

      return { success: true };
    }),

  // تحويل مسودة إلى مناسبة
  convertToEvent: protectedProcedure
    .input(z.object({ 
      id: zLocalizedNumber(),
      eventId: zLocalizedNumber() // معرف المناسبة المنشأة
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      const [existing] = await db.select()
        .from(budgetDrafts)
        .where(and(
          eq(budgetDrafts.id, input.id),
          eq(budgetDrafts.userId, ctx.user.id)
        ));

      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المسودة غير موجودة" });
      }

      await db.update(budgetDrafts)
        .set({ 
          status: "converted", 
          convertedEventId: input.eventId,
          updatedAt: new Date() 
        })
        .where(eq(budgetDrafts.id, input.id));

      return { success: true };
    }),
});
