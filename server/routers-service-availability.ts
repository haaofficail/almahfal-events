/**
 * Service Availability Router
 * 
 * مؤسسي - متكامل - عالمي - مرن - ذكي
 * 
 * إدارة توفر الخدمات (الأيام والأوقات المتاحة)
 */

import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { serviceAvailability } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

// ═══════════════════════════════════════════════════════════════════════════════
// Zod Schemas
// ═══════════════════════════════════════════════════════════════════════════════

const createAvailabilitySchema = z.object({
  serviceId: z.number().int().positive(),
  availabilityType: z.enum(["always", "specific_days", "date_range", "custom"]).default("always"),
  weekDays: z.array(z.number().int().min(0).max(6)).optional(), // 0 = Sunday
  startDate: z.string().optional(), // YYYY-MM-DD
  endDate: z.string().optional(),
  startTime: z.string().regex(/^\d{2}:\d{2}:\d{2}$/).optional(), // HH:MM:SS
  endTime: z.string().regex(/^\d{2}:\d{2}:\d{2}$/).optional(),
  minAdvanceBooking: z.number().int().min(0).default(1),
  maxAdvanceBooking: z.number().int().min(1).default(365),
  isPeakTime: z.boolean().default(false),
  peakPriceMultiplier: z.number().min(1).max(10).default(1),
  isActive: z.boolean().default(true),
});

const updateAvailabilitySchema = createAvailabilitySchema.partial().extend({
  id: z.number().int().positive(),
});

// ═══════════════════════════════════════════════════════════════════════════════
// Helper Functions
// ═══════════════════════════════════════════════════════════════════════════════

function requireProviderOrAdmin(userRole?: string) {
  if (userRole !== "provider" && userRole !== "admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "يجب أن تكون مورداً أو مسؤولاً للقيام بهذا الإجراء",
    });
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Router
// ═══════════════════════════════════════════════════════════════════════════════

export const serviceAvailabilityRouter = router({
  /**
   * Get availability by service ID
   * Public
   */
  getByServiceId: publicProcedure
    .input(z.object({ serviceId: z.number().int().positive() }))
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
    .input(z.object({ id: z.number().int().positive() }))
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
  create: protectedProcedure
    .input(createAvailabilitySchema)
    .mutation(async ({ input, ctx }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

          requireProviderOrAdmin(ctx.user.role);

      const [newAvailability] = await db
        .insert(serviceAvailability)
        // @ts-expect-error auto-fix
        .values({
          ...input,
          weekDays: input.weekDays ? JSON.stringify(input.weekDays) : null,
        })
        .$returningId();

      return newAvailability;
    }),

  /**
   * Update availability
   * Provider or Admin
   */
  update: protectedProcedure
    .input(updateAvailabilitySchema)
    .mutation(async ({ input, ctx }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

          requireProviderOrAdmin(ctx.user.role);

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

      await db
        .update(serviceAvailability)
        // @ts-expect-error auto-fix
        .set({
          ...updateData,
          weekDays: updateData.weekDays ? JSON.stringify(updateData.weekDays) : undefined,
          updatedAt: new Date(),
        })
        .where(eq(serviceAvailability.id, id));

      return { success: true };
    }),

  /**
   * Delete availability
   * Provider or Admin
   */
  delete: protectedProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ input, ctx }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

          requireProviderOrAdmin(ctx.user.role);

      await db
        .delete(serviceAvailability)
        .where(eq(serviceAvailability.id, input.id));

      return { success: true };
    }),
});
