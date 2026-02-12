import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * Cancellation Policies Router
 * 
 * مؤسسي - متكامل - عالمي - مرن - ذكي
 * 
 * إدارة سياسات الإلغاء والاسترجاع
 */

import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { providerProcedure } from "./_core/procedures";
import { getDb } from "./db";
import { cancellationPolicies } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { sql } from "drizzle-orm";

// ═══════════════════════════════════════════════════════════════════════════════
// Zod Schemas
// ═══════════════════════════════════════════════════════════════════════════════

const cancellationRuleSchema = z.object({
  daysBeforeEvent: zLocalizedInt().min(0),
  refundPercentage: zLocalizedInt().min(0).max(100),
});

const createPolicySchema = z.object({
  serviceId: zLocalizedInt().positive(),
  name: z.string().min(2).max(100),
  description: z.string().optional(),
  rules: z.array(cancellationRuleSchema).min(1, "يجب إضافة قاعدة واحدة على الأقل"),
  isDefault: z.boolean().default(false),
});

const updatePolicySchema = createPolicySchema.partial().extend({
  id: zLocalizedInt().positive(),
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

export const cancellationPoliciesRouter = router({
  /**
   * Get policies by service ID
   * Public
   */
  getByServiceId: publicProcedure
    .input(z.object({ serviceId: zLocalizedInt().positive() }))
    .query(async ({ input }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

          return await db
        .select()
        .from(cancellationPolicies)
        .where(eq(cancellationPolicies.serviceId, input.serviceId));
    }),

  /**
   * Get policy by ID
   * Public
   */
  getById: publicProcedure
    .input(z.object({ id: zLocalizedInt().positive() }))
    .query(async ({ input }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

          const [policy] = await db
        .select()
        .from(cancellationPolicies)
        .where(eq(cancellationPolicies.id, input.id))
        .limit(1);

      if (!policy) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "سياسة الإلغاء غير موجودة",
        });
      }

      return policy;
    }),

  /**
   * Get default policy by service ID
   * Public
   */
  getDefault: publicProcedure
    .input(z.object({ serviceId: zLocalizedInt().positive() }))
    .query(async ({ input }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

          const [policy] = await db
        .select()
        .from(cancellationPolicies)
        .where(
          and(
            eq(cancellationPolicies.serviceId, input.serviceId),
            eq(cancellationPolicies.isDefault, true)
          )
        )
        .limit(1);

      return policy || null;
    }),

  /**
   * Create policy
   * Provider or Admin
   */
  create: protectedProcedure
    .input(createPolicySchema)
    .mutation(async ({ input, ctx }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

          requireProviderOrAdmin(ctx.user.role);

      // If setting as default, unset other defaults for this service
      if (input.isDefault) {
        await db
          .update(cancellationPolicies)
          .set({ isDefault: false })
          .where(eq(cancellationPolicies.serviceId, input.serviceId));
      }

      const [newPolicy] = await db
        .insert(cancellationPolicies)
        .values({
          ...input,
          rules: JSON.stringify(input.rules),
        })
        .$returningId();

      return newPolicy;
    }),

  /**
   * Update policy
   * Provider or Admin
   */
  update: protectedProcedure
    .input(updatePolicySchema)
    .mutation(async ({ input, ctx }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

          requireProviderOrAdmin(ctx.user.role);

      const { id, ...updateData } = input;

      const [existing] = await db
        .select()
        .from(cancellationPolicies)
        .where(eq(cancellationPolicies.id, id))
        .limit(1);

      if (!existing) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "سياسة الإلغاء غير موجودة",
        });
      }

      // If setting as default, unset other defaults
      if (updateData.isDefault) {
        await db
          .update(cancellationPolicies)
          .set({ isDefault: false })
          .where(
            and(
              eq(cancellationPolicies.serviceId, existing.serviceId),
              sql`${cancellationPolicies.id} != ${id}`
            )
          );
      }

      await db
        .update(cancellationPolicies)
        .set({
          ...updateData,
          rules: updateData.rules ? JSON.stringify(updateData.rules) : undefined,
          updatedAt: new Date(),
        })
        .where(eq(cancellationPolicies.id, id));

      return { success: true };
    }),

  /**
   * Delete policy
   * Provider or Admin
   */
  delete: protectedProcedure
    .input(z.object({ id: zLocalizedInt().positive() }))
    .mutation(async ({ input, ctx }) => {

      const db = await getDb();

      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

          requireProviderOrAdmin(ctx.user.role);

      await db
        .delete(cancellationPolicies)
        .where(eq(cancellationPolicies.id, input.id));

      return { success: true };
    }),
});
