import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { adminProcedure } from "./_core/procedures";
import * as dbCategories from "./db-categories";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
import { extractIpFromRequest, logCriticalAudit } from "./security-audit";

export const categoriesRouter = router({
  /**
   * Get all active categories
   */
  getAll: publicProcedure.query(async () => {
    return await dbCategories.getAllCategories();
  }),

  /**
   * Get category by ID
   */
  getById: publicProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .query(async ({ input }) => {
      return await dbCategories.getCategoryById(input.id);
    }),

  /**
   * Get category by slug
   */
  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      return await dbCategories.getCategoryBySlug(input.slug);
    }),

  /**
   * Create new category (Admin only)
   */
  create: adminProcedure
    .input(
      z.object({
        name: z.string(),
        nameAr: z.string(),
        slug: z.string(),
        description: z.string().optional(),
        icon: z.string().optional(),
        image: z.string().optional(),
        displayOrder: zLocalizedNumber().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {      return await dbCategories.createCategory(input);
    }),

  /**
   * Update category (Admin only)
   */
  update: adminProcedure
    .input(
      z.object({
        id: zLocalizedNumber(),
        name: z.string().optional(),
        nameAr: z.string().optional(),
        slug: z.string().optional(),
        description: z.string().optional(),
        icon: z.string().optional(),
        image: z.string().optional(),
        displayOrder: zLocalizedNumber().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {      const { id, ...data } = input;
      await dbCategories.updateCategory(id, data);
      return { success: true };
    }),

  /**
   * Delete category (Admin only)
   */
  delete: adminProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ input, ctx }) => {      await dbCategories.deleteCategory(input.id);
      await logCriticalAudit({
        actorId: ctx.user.id,
        action: "dangerous_delete",
        entityType: "category",
        entityId: input.id,
        ipAddress: extractIpFromRequest(ctx.req),
      });
      return { success: true };
    }),

  /**
   * Get categories for a service
   */
  getServiceCategories: publicProcedure
    .input(z.object({ serviceId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      return await dbCategories.getServiceCategories(input.serviceId);
    }),

  /**
   * Set service categories (Admin only)
   */
  setServiceCategories: adminProcedure
    .input(
      z.object({
        serviceId: zLocalizedNumber(),
        categoryIds: z.array(zLocalizedNumber()),
      })
    )
    .mutation(async ({ input, ctx }) => {      await dbCategories.setServiceCategories(input.serviceId, input.categoryIds);
      return { success: true };
    }),

  /**
   * Get services by category
   */
  getServicesByCategory: publicProcedure
    .input(z.object({ categoryId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      return await dbCategories.getServicesByCategory(input.categoryId);
    }),

  /**
   * Get category statistics
   */
  getStats: publicProcedure
    .input(z.object({ categoryId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      return await dbCategories.getCategoryStats(input.categoryId);
    }),
});
