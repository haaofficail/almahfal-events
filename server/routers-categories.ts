import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as dbCategories from "./db-categories";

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
    .input(z.object({ id: z.number() }))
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
  create: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        nameAr: z.string(),
        slug: z.string(),
        description: z.string().optional(),
        icon: z.string().optional(),
        image: z.string().optional(),
        displayOrder: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("Unauthorized");
      }
      return await dbCategories.createCategory(input);
    }),

  /**
   * Update category (Admin only)
   */
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        nameAr: z.string().optional(),
        slug: z.string().optional(),
        description: z.string().optional(),
        icon: z.string().optional(),
        image: z.string().optional(),
        displayOrder: z.number().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("Unauthorized");
      }
      const { id, ...data } = input;
      await dbCategories.updateCategory(id, data);
      return { success: true };
    }),

  /**
   * Delete category (Admin only)
   */
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("Unauthorized");
      }
      await dbCategories.deleteCategory(input.id);
      return { success: true };
    }),

  /**
   * Get categories for a service
   */
  getServiceCategories: publicProcedure
    .input(z.object({ serviceId: z.number() }))
    .query(async ({ input }) => {
      return await dbCategories.getServiceCategories(input.serviceId);
    }),

  /**
   * Set service categories (Admin only)
   */
  setServiceCategories: protectedProcedure
    .input(
      z.object({
        serviceId: z.number(),
        categoryIds: z.array(z.number()),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("Unauthorized");
      }
      await dbCategories.setServiceCategories(input.serviceId, input.categoryIds);
      return { success: true };
    }),

  /**
   * Get services by category
   */
  getServicesByCategory: publicProcedure
    .input(z.object({ categoryId: z.number() }))
    .query(async ({ input }) => {
      return await dbCategories.getServicesByCategory(input.categoryId);
    }),

  /**
   * Get category statistics
   */
  getStats: publicProcedure
    .input(z.object({ categoryId: z.number() }))
    .query(async ({ input }) => {
      return await dbCategories.getCategoryStats(input.categoryId);
    }),
});
