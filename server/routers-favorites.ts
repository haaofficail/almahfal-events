import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نظام المفضلة والتقويم للعملاء
 * Favorites & Calendar System for Customers
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { favorites, userCalendarEvents, services, serviceImages } from "../drizzle/schema";
import { eq, and, desc, gte, lte } from "drizzle-orm";

export const favoritesRouter = router({
  // إضافة خدمة للمفضلة
  add: protectedProcedure
    .input(z.object({ serviceId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      // التحقق من عدم وجود الخدمة مسبقاً
      const existing = await db.select()
        .from(favorites)
        .where(and(
          eq(favorites.userId, ctx.user.id),
          eq(favorites.serviceId, input.serviceId)
        ))
        .limit(1);

      if (existing.length > 0) {
        throw new TRPCError({ code: 'CONFLICT', message: 'الخدمة موجودة في المفضلة مسبقاً' });
      }

      await db.insert(favorites).values({
        userId: ctx.user.id,
        serviceId: input.serviceId,
      });

      return { success: true, message: 'تمت الإضافة للمفضلة' };
    }),

  // إزالة خدمة من المفضلة
  remove: protectedProcedure
    .input(z.object({ serviceId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      await db.delete(favorites).where(and(
        eq(favorites.userId, ctx.user.id),
        eq(favorites.serviceId, input.serviceId)
      ));

      return { success: true, message: 'تمت الإزالة من المفضلة' };
    }),

  // تبديل حالة المفضلة
  toggle: protectedProcedure
    .input(z.object({ serviceId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const existing = await db.select()
        .from(favorites)
        .where(and(
          eq(favorites.userId, ctx.user.id),
          eq(favorites.serviceId, input.serviceId)
        ))
        .limit(1);

      if (existing.length > 0) {
        await db.delete(favorites).where(eq(favorites.id, existing[0].id));
        return { success: true, isFavorite: false, message: 'تمت الإزالة من المفضلة' };
      } else {
        await db.insert(favorites).values({
          userId: ctx.user.id,
          serviceId: input.serviceId,
        });
        return { success: true, isFavorite: true, message: 'تمت الإضافة للمفضلة' };
      }
    }),

  // التحقق من حالة المفضلة
  check: protectedProcedure
    .input(z.object({ serviceId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return { isFavorite: false };

      const existing = await db.select()
        .from(favorites)
        .where(and(
          eq(favorites.userId, ctx.user.id),
          eq(favorites.serviceId, input.serviceId)
        ))
        .limit(1);

      return { isFavorite: existing.length > 0 };
    }),

  // قائمة المفضلة
  list: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    const userFavorites = await db.select({
      id: favorites.id,
      serviceId: favorites.serviceId,
      createdAt: favorites.createdAt,
      serviceName: services.title,
      serviceDescription: services.description,
      servicePrice: services.pricePerDay,
      serviceCity: services.city,
    })
      .from(favorites)
      .leftJoin(services, eq(favorites.serviceId, services.id))
      .where(eq(favorites.userId, ctx.user.id))
      .orderBy(desc(favorites.createdAt));

    // جلب صور الخدمات
    const serviceIds = userFavorites.map(f => f.serviceId);
    const images = serviceIds.length > 0 
      ? await db.select()
          .from(serviceImages)
          .where(eq(serviceImages.isPrimary, true))
      : [];

    const imageMap = new Map(images.map(img => [img.serviceId, img.imageUrl]));

    return userFavorites.map(fav => ({
      ...fav,
      serviceImage: imageMap.get(fav.serviceId) || null,
    }));
  }),
});

export const calendarRouter = router({
  // إضافة حدث للتقويم
  addEvent: protectedProcedure
    .input(z.object({
      title: z.string().min(1),
      description: z.string().optional(),
      eventDate: z.string(), // ISO date string
      endDate: z.string().optional(),
      eventType: z.enum(['booking', 'reminder', 'personal']).default('personal'),
      referenceId: zLocalizedNumber().optional(),
      color: z.string().optional(),
      isAllDay: z.boolean().default(false),
      reminderBefore: zLocalizedNumber().optional(), // minutes
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const result = await db.insert(userCalendarEvents).values({
        userId: ctx.user.id,
        title: input.title,
        description: input.description,
        eventDate: new Date(input.eventDate),
        endDate: input.endDate ? new Date(input.endDate) : null,
        eventType: input.eventType,
        referenceId: input.referenceId,
        color: input.color || "var(--mahfal-primary)",
        isAllDay: input.isAllDay,
        reminderBefore: input.reminderBefore,
      });

      return { success: true, eventId: result[0].insertId };
    }),

  // تحديث حدث
  updateEvent: protectedProcedure
    .input(z.object({
      eventId: zLocalizedNumber(),
      title: z.string().min(1).optional(),
      description: z.string().optional(),
      eventDate: z.string().optional(),
      endDate: z.string().optional(),
      color: z.string().optional(),
      isAllDay: z.boolean().optional(),
      reminderBefore: zLocalizedNumber().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      // التحقق من ملكية الحدث
      const event = await db.select()
        .from(userCalendarEvents)
        .where(and(
          eq(userCalendarEvents.id, input.eventId),
          eq(userCalendarEvents.userId, ctx.user.id)
        ))
        .limit(1);

      if (event.length === 0) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'الحدث غير موجود' });
      }

      const updateData: Record<string, unknown> = {};
      if (input.title) updateData.title = input.title;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.eventDate) updateData.eventDate = new Date(input.eventDate);
      if (input.endDate) updateData.endDate = new Date(input.endDate);
      if (input.color) updateData.color = input.color;
      if (input.isAllDay !== undefined) updateData.isAllDay = input.isAllDay;
      if (input.reminderBefore !== undefined) updateData.reminderBefore = input.reminderBefore;

      await db.update(userCalendarEvents)
        .set(updateData)
        .where(eq(userCalendarEvents.id, input.eventId));

      return { success: true };
    }),

  // حذف حدث
  deleteEvent: protectedProcedure
    .input(z.object({ eventId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      await db.delete(userCalendarEvents).where(and(
        eq(userCalendarEvents.id, input.eventId),
        eq(userCalendarEvents.userId, ctx.user.id)
      ));

      return { success: true };
    }),

  // جلب أحداث شهر معين
  getMonthEvents: protectedProcedure
    .input(z.object({
      year: zLocalizedNumber(),
      month: zLocalizedNumber(), // 1-12
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return [];

      const startDate = new Date(input.year, input.month - 1, 1);
      const endDate = new Date(input.year, input.month, 0, 23, 59, 59);

      const events = await db.select()
        .from(userCalendarEvents)
        .where(and(
          eq(userCalendarEvents.userId, ctx.user.id),
          gte(userCalendarEvents.eventDate, startDate),
          lte(userCalendarEvents.eventDate, endDate)
        ))
        .orderBy(userCalendarEvents.eventDate);

      return events;
    }),

  // جلب الأحداث القادمة
  getUpcoming: protectedProcedure
    .input(z.object({ limit: zLocalizedNumber().default(10) }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return [];

      const now = new Date();

      const events = await db.select()
        .from(userCalendarEvents)
        .where(and(
          eq(userCalendarEvents.userId, ctx.user.id),
          gte(userCalendarEvents.eventDate, now)
        ))
        .orderBy(userCalendarEvents.eventDate)
        .limit(input.limit);

      return events;
    }),
});
