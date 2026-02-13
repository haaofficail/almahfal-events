import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * Service Availability Router
 * 
 * مؤسسي - متكامل - عالمي - مرن - ذكي
 * 
 * إدارة توفر الخدمات (الأيام والأوقات المتاحة)
 */

import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { publicProcedure, router } from "./_core/trpc";
import { vendorOrAdminOrgProcedure } from "./_core/procedures";
import { assertServiceInOrg } from "./_core/orgGuards";
import { getDb } from "./db";
import { serviceAvailability } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

// ═══════════════════════════════════════════════════════════════════════════════
// Zod Schemas
// ═══════════════════════════════════════════════════════════════════════════════

const createAvailabilitySchema = z.object({
  serviceId: zLocalizedInt().positive(),
  availabilityType: z.enum(["always", "specific_days", "date_range", "custom"]).default("always"),
  weekDays: z.array(zLocalizedInt().min(0).max(6)).optional(), // 0 = Sunday
  startDate: z.string().optional(), // YYYY-MM-DD
  endDate: z.string().optional(),
  startTime: z.string().regex(/^\d{2}:\d{2}:\d{2}$/).optional(), // HH:MM:SS
  endTime: z.string().regex(/^\d{2}:\d{2}:\d{2}$/).optional(),
  minAdvanceBooking: zLocalizedInt().min(0).default(1),
  maxAdvanceBooking: zLocalizedInt().min(1).default(365),
  isPeakTime: z.boolean().default(false),
  peakPriceMultiplier: zLocalizedNumber().min(1).max(10).default(1),
  isActive: z.boolean().default(true),
});

const updateAvailabilitySchema = createAvailabilitySchema.partial().extend({
  id: zLocalizedInt().positive(),
});

// ═══════════════════════════════════════════════════════════════════════════════
// Helper Functions
// ═══════════════════════════════════════════════════════════════════════════════


// ═══════════════════════════════════════════════════════════════════════════════
// Router
// ═══════════════════════════════════════════════════════════════════════════════

export const serviceAvailabilityRouter = router({
  /**
   * Get availability by service ID
   * Public
   */
  getByServiceId: publicProcedure
    .input(z.object({ serviceId: zLocalizedInt().positive() }))
    .query(async ({ input }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

          return await db
        .select()
        .from(serviceAvailability)
        .where(
          and(
            eq(serviceAvailability.serviceId, input.serviceId),
            eq(serviceAvailability.isActive, true)
          )
        );
    }),

  /**
   * Get availability by ID
   * Public
   */
  getById: publicProcedure
    .input(z.object({ id: zLocalizedInt().positive() }))
    .query(async ({ input }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

          const [availability] = await db
        .select()
        .from(serviceAvailability)
        .where(eq(serviceAvailability.id, input.id))
        .limit(1);

      if (!availability) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "إعدادات التوفر غير موجودة",
        });
      }

      return availability;
    }),

  /**
   * Create availability
   * Provider or Admin
   */
  create: vendorOrAdminOrgProcedure
    .input(createAvailabilitySchema)
    .mutation(async ({ input, ctx }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      await assertServiceInOrg({ db, ctx, serviceId: input.serviceId });


      const [newAvailability] = await db
        .insert(serviceAvailability)
        .values({
          ...input,
          startDate: input.startDate ? new Date(input.startDate) : undefined,
          endDate: input.endDate ? new Date(input.endDate) : undefined,
          weekDays: input.weekDays ? JSON.stringify(input.weekDays) : null,
        } as any)
        .$returningId();

      return newAvailability;
    }),

  /**
   * Update availability
   * Provider or Admin
   */
  update: vendorOrAdminOrgProcedure
    .input(updateAvailabilitySchema)
    .mutation(async ({ input, ctx }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });


      const { id, ...updateData } = input;

      const [existing] = await db
        .select()
        .from(serviceAvailability)
        .where(eq(serviceAvailability.id, id))
        .limit(1);

      if (!existing) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "إعدادات التوفر غير موجودة",
        });
      }

      await assertServiceInOrg({ db, ctx, serviceId: existing.serviceId });

      await db
        .update(serviceAvailability)
        .set({
          ...updateData,
          startDate: updateData.startDate ? new Date(updateData.startDate) : undefined,
          endDate: updateData.endDate ? new Date(updateData.endDate) : undefined,
          weekDays: updateData.weekDays ? JSON.stringify(updateData.weekDays) : undefined,
          updatedAt: new Date(),
        } as any)
        .where(eq(serviceAvailability.id, id));

      return { success: true };
    }),

  /**
   * Delete availability
   * Provider or Admin
   */
  delete: vendorOrAdminOrgProcedure
    .input(z.object({ id: zLocalizedInt().positive() }))
    .mutation(async ({ input, ctx }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });


      const [existing] = await db
        .select()
        .from(serviceAvailability)
        .where(eq(serviceAvailability.id, input.id))
        .limit(1);

      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND", message: "إعدادات التوفر غير موجودة" });
      }

      await assertServiceInOrg({ db, ctx, serviceId: existing.serviceId });

      await db
        .delete(serviceAvailability)
        .where(eq(serviceAvailability.id, input.id));

      return { success: true };
    }),
});
