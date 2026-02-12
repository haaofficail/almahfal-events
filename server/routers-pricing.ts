import { z } from "zod";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
import { seasonalPricing, weekdayPricing, peakPricing, services, facilities, facilityServices } from "../drizzle/schema";
import { eq, and, lte, gte, sql } from "drizzle-orm";

// أسماء أيام الأسبوع بالعربية
const weekdayNames = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

export const pricingRouter = router({
  // ===== الأسعار الموسمية =====
  
  // الحصول على الأسعار الموسمية لمنشأة أو خدمة
  getSeasonalPricing: publicProcedure
    .input(z.object({
      facilityId: zLocalizedNumber().optional(),
      serviceId: zLocalizedNumber().optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      const conditions = [];
      if (input.facilityId) conditions.push(eq(seasonalPricing.facilityId, input.facilityId));
      if (input.serviceId) conditions.push(eq(seasonalPricing.serviceId, input.serviceId));

      const results = await db
        .select()
        .from(seasonalPricing)
        .where(conditions.length > 0 ? and(...conditions) : undefined);

      return results;
    }),

  // إضافة سعر موسمي
  createSeasonalPricing: protectedProcedure
    .input(z.object({
      facilityId: zLocalizedNumber().optional(),
      serviceId: zLocalizedNumber().optional(),
      name: z.string(),
      startDate: z.date(),
      endDate: z.date(),
      priceMultiplier: zLocalizedNumber().optional(),
      fixedPrice: zLocalizedNumber().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const [result] = await db.insert(seasonalPricing).values({
        facilityId: input.facilityId,
        serviceId: input.serviceId,
        name: input.name,
        startDate: input.startDate,
        endDate: input.endDate,
        priceMultiplier: input.priceMultiplier?.toString() || "1.00",
        fixedPrice: input.fixedPrice?.toString(),
        isActive: true,
      }).$returningId();

      return { id: result.id, success: true };
    }),

  // تحديث سعر موسمي
  updateSeasonalPricing: protectedProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      name: z.string().optional(),
      startDate: z.date().optional(),
      endDate: z.date().optional(),
      priceMultiplier: zLocalizedNumber().optional(),
      fixedPrice: zLocalizedNumber().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const updateData: any = {};
      if (input.name) updateData.name = input.name;
      if (input.startDate) updateData.startDate = input.startDate;
      if (input.endDate) updateData.endDate = input.endDate;
      if (input.priceMultiplier !== undefined) updateData.priceMultiplier = input.priceMultiplier.toString();
      if (input.fixedPrice !== undefined) updateData.fixedPrice = input.fixedPrice.toString();
      if (input.isActive !== undefined) updateData.isActive = input.isActive;

      await db.update(seasonalPricing).set(updateData).where(eq(seasonalPricing.id, input.id));

      return { success: true };
    }),

  // حذف سعر موسمي
  deleteSeasonalPricing: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      await db.delete(seasonalPricing).where(eq(seasonalPricing.id, input.id));

      return { success: true };
    }),

  // ===== أسعار أيام الأسبوع =====

  // الحصول على أسعار أيام الأسبوع
  getWeekdayPricing: publicProcedure
    .input(z.object({
      facilityId: zLocalizedNumber().optional(),
      serviceId: zLocalizedNumber().optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      const conditions = [];
      if (input.facilityId) conditions.push(eq(weekdayPricing.facilityId, input.facilityId));
      if (input.serviceId) conditions.push(eq(weekdayPricing.serviceId, input.serviceId));

      const results = await db
        .select()
        .from(weekdayPricing)
        .where(conditions.length > 0 ? and(...conditions) : undefined);

      return results.map(r => ({
        ...r,
        dayName: weekdayNames[r.dayOfWeek],
      }));
    }),

  // تحديث أسعار أيام الأسبوع (batch)
  updateWeekdayPricing: protectedProcedure
    .input(z.object({
      facilityId: zLocalizedNumber().optional(),
      serviceId: zLocalizedNumber().optional(),
      days: z.array(z.object({
        dayOfWeek: zLocalizedNumber().min(0).max(6),
        priceMultiplier: zLocalizedNumber().optional(),
        fixedPrice: zLocalizedNumber().optional(),
        isActive: z.boolean(),
      })),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      // حذف الأسعار القديمة
      const deleteConditions = [];
      if (input.facilityId) deleteConditions.push(eq(weekdayPricing.facilityId, input.facilityId));
      if (input.serviceId) deleteConditions.push(eq(weekdayPricing.serviceId, input.serviceId));
      
      if (deleteConditions.length > 0) {
        await db.delete(weekdayPricing).where(and(...deleteConditions));
      }

      // إضافة الأسعار الجديدة
      for (const day of input.days) {
        if (day.isActive) {
          await db.insert(weekdayPricing).values({
            facilityId: input.facilityId,
            serviceId: input.serviceId,
            dayOfWeek: day.dayOfWeek,
            priceMultiplier: day.priceMultiplier?.toString() || "1.00",
            fixedPrice: day.fixedPrice?.toString(),
            isActive: true,
          });
        }
      }

      return { success: true };
    }),

  // ===== أسعار وقت الذروة =====

  // الحصول على أسعار وقت الذروة
  getPeakPricing: publicProcedure
    .input(z.object({
      facilityId: zLocalizedNumber().optional(),
      serviceId: zLocalizedNumber().optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      const conditions = [];
      if (input.facilityId) conditions.push(eq(peakPricing.facilityId, input.facilityId));
      if (input.serviceId) conditions.push(eq(peakPricing.serviceId, input.serviceId));

      return await db
        .select()
        .from(peakPricing)
        .where(conditions.length > 0 ? and(...conditions) : undefined);
    }),

  // إضافة سعر وقت الذروة
  createPeakPricing: protectedProcedure
    .input(z.object({
      facilityId: zLocalizedNumber().optional(),
      serviceId: zLocalizedNumber().optional(),
      startTime: z.string(),
      endTime: z.string(),
      priceMultiplier: zLocalizedNumber().optional(),
      fixedPrice: zLocalizedNumber().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const [result] = await db.insert(peakPricing).values({
        facilityId: input.facilityId,
        serviceId: input.serviceId,
        startTime: input.startTime,
        endTime: input.endTime,
        priceMultiplier: input.priceMultiplier?.toString() || "1.00",
        fixedPrice: input.fixedPrice?.toString(),
        isActive: true,
      }).$returningId();

      return { id: result.id, success: true };
    }),

  // حذف سعر وقت الذروة
  deletePeakPricing: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      await db.delete(peakPricing).where(eq(peakPricing.id, input.id));

      return { success: true };
    }),

  // ===== حساب السعر النهائي =====

  // حساب السعر مع جميع المضاعفات
  calculatePrice: publicProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      facilityId: zLocalizedNumber().optional(),
      date: z.date(),
      startTime: z.string().optional(),
      endTime: z.string().optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      // الحصول على السعر الأساسي
      const [service] = await db
        .select()
        .from(services)
        .where(eq(services.id, input.serviceId))
        .limit(1);

      if (!service) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'الخدمة غير موجودة' });
      }

      let basePrice = Number(service.pricePerDay);
      let finalPrice = basePrice;
      const appliedRules: Array<{ type: string; name: string; multiplier: number }> = [];

      // 1. التحقق من الأسعار الموسمية
      const seasonalRules = await db
        .select()
        .from(seasonalPricing)
        .where(and(
          eq(seasonalPricing.serviceId, input.serviceId),
          eq(seasonalPricing.isActive, true),
          lte(seasonalPricing.startDate, input.date),
          gte(seasonalPricing.endDate, input.date)
        ));

      for (const rule of seasonalRules) {
        if (rule.fixedPrice) {
          finalPrice = Number(rule.fixedPrice);
          appliedRules.push({ type: 'seasonal', name: rule.name, multiplier: 0 });
        } else if (rule.priceMultiplier) {
          finalPrice *= Number(rule.priceMultiplier);
          appliedRules.push({ type: 'seasonal', name: rule.name, multiplier: Number(rule.priceMultiplier) });
        }
      }

      // 2. التحقق من أسعار أيام الأسبوع
      const dayOfWeek = input.date.getDay();
      const weekdayRules = await db
        .select()
        .from(weekdayPricing)
        .where(and(
          eq(weekdayPricing.serviceId, input.serviceId),
          eq(weekdayPricing.dayOfWeek, dayOfWeek),
          eq(weekdayPricing.isActive, true)
        ));

      for (const rule of weekdayRules) {
        if (rule.fixedPrice) {
          finalPrice = Number(rule.fixedPrice);
          appliedRules.push({ type: 'weekday', name: weekdayNames[dayOfWeek], multiplier: 0 });
        } else if (rule.priceMultiplier) {
          finalPrice *= Number(rule.priceMultiplier);
          appliedRules.push({ type: 'weekday', name: weekdayNames[dayOfWeek], multiplier: Number(rule.priceMultiplier) });
        }
      }

      // 3. التحقق من أسعار وقت الذروة (إذا تم تحديد الوقت)
      if (input.startTime) {
        const peakRules = await db
          .select()
          .from(peakPricing)
          .where(and(
            eq(peakPricing.serviceId, input.serviceId),
            eq(peakPricing.isActive, true)
          ));

        for (const rule of peakRules) {
          // التحقق من تداخل الوقت
          if (input.startTime >= rule.startTime && input.startTime < rule.endTime) {
            if (rule.fixedPrice) {
              finalPrice = Number(rule.fixedPrice);
              appliedRules.push({ type: 'peak', name: `${rule.startTime}-${rule.endTime}`, multiplier: 0 });
            } else if (rule.priceMultiplier) {
              finalPrice *= Number(rule.priceMultiplier);
              appliedRules.push({ type: 'peak', name: `${rule.startTime}-${rule.endTime}`, multiplier: Number(rule.priceMultiplier) });
            }
          }
        }
      }

      return {
        basePrice,
        finalPrice: Math.round(finalPrice * 100) / 100,
        appliedRules,
        currency: 'SAR',
      };
    }),
});