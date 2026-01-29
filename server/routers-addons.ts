import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import * as dbAddons from "./db-addons";
import { getDb } from "./db";
import { facilities } from "../drizzle/schema";
import { eq } from "drizzle-orm";

// Helper function to get facility by ID
async function getFacilityById(facilityId: number) {
  const db = await getDb();
  if (!db) return null;
  const [facility] = await db.select().from(facilities).where(eq(facilities.id, facilityId)).limit(1);
  return facility;
}

// Provider procedure - للموردين
const providerProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "provider" && ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "يجب أن تكون مورداً للوصول إلى هذه الميزة" });
  }
  return next({ ctx });
});

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const addonsRouter = router({
  /**
   * Get all add-ons for a service (public)
   */
  getByService: publicProcedure
    .input(z.object({ 
      serviceId: z.number(),
      facilityId: z.number().optional(),
      categoryId: z.number().optional(),
    }))
    .query(async ({ input }) => {
      return await dbAddons.getAvailableAddons(input.serviceId, input.facilityId, input.categoryId);
    }),

  /**
   * Get all add-ons for a facility (provider)
   */
  getByFacility: providerProcedure
    .input(z.object({ facilityId: z.number() }))
    .query(async ({ input, ctx }) => {
      // التحقق من ملكية المنشأة
      const facility = await getFacilityById(input.facilityId);
      if (!facility || (facility.ownerId !== ctx.user.id && ctx.user.role !== 'admin')) {
        throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك الوصول إلى هذه المنشأة" });
      }
      return await dbAddons.getFacilityAddons(input.facilityId);
    }),

  /**
   * Get all add-ons for a service including unavailable (admin/provider)
   */
  getAllByService: providerProcedure
    .input(z.object({ serviceId: z.number() }))
    .query(async ({ input }) => {
      return await dbAddons.getServiceAddons(input.serviceId);
    }),

  /**
   * Get add-ons for a booking
   */
  getByBooking: protectedProcedure
    .input(z.object({ bookingId: z.number() }))
    .query(async ({ input }) => {
      return await dbAddons.getBookingAddons(input.bookingId);
    }),

  /**
   * Create a new add-on (provider/admin)
   */
  create: providerProcedure
    .input(
      z.object({
        serviceId: z.number().optional(),
        categoryId: z.number().optional(),
        facilityId: z.number(),
        name: z.string(),
        nameAr: z.string().optional(),
        description: z.string().optional(),
        image: z.string().optional(),
        pricingType: z.enum(['flat', 'per_unit', 'per_day']).default('flat'),
        price: z.string(),
        minQty: z.number().default(0),
        maxQty: z.number().default(100),
        defaultQty: z.number().default(0),
        isRequired: z.boolean().default(false),
        isAvailable: z.boolean().default(true),
        displayOrder: z.number().default(0),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // التحقق من ملكية المنشأة
      const facility = await getFacilityById(input.facilityId);
      if (!facility || (facility.ownerId !== ctx.user.id && ctx.user.role !== 'admin')) {
        throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك إضافة إضافات لهذه المنشأة" });
      }
      
      await dbAddons.createAddon(input);
      return { success: true, message: "تم إنشاء الإضافة بنجاح" };
    }),

  /**
   * Update an add-on (provider/admin)
   */
  update: providerProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        nameAr: z.string().optional(),
        description: z.string().optional(),
        image: z.string().optional(),
        pricingType: z.enum(['flat', 'per_unit', 'per_day']).optional(),
        price: z.string().optional(),
        minQty: z.number().optional(),
        maxQty: z.number().optional(),
        defaultQty: z.number().optional(),
        isRequired: z.boolean().optional(),
        isAvailable: z.boolean().optional(),
        displayOrder: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const addon = await dbAddons.getAddonById(input.id);
      if (!addon) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الإضافة غير موجودة" });
      }
      
      // التحقق من ملكية المنشأة
      if (addon.facilityId) {
        const facility = await getFacilityById(addon.facilityId);
        if (!facility || (facility.ownerId !== ctx.user.id && ctx.user.role !== 'admin')) {
          throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك تعديل هذه الإضافة" });
        }
      }
      
      const { id, ...data } = input;
      await dbAddons.updateAddon(id, data);
      return { success: true, message: "تم تحديث الإضافة بنجاح" };
    }),

  /**
   * Delete an add-on (provider/admin)
   */
  delete: providerProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const addon = await dbAddons.getAddonById(input.id);
      if (!addon) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الإضافة غير موجودة" });
      }
      
      // التحقق من ملكية المنشأة
      if (addon.facilityId) {
        const facility = await getFacilityById(addon.facilityId);
        if (!facility || (facility.ownerId !== ctx.user.id && ctx.user.role !== 'admin')) {
          throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك حذف هذه الإضافة" });
        }
      }
      
      await dbAddons.deleteAddon(input.id);
      return { success: true, message: "تم حذف الإضافة بنجاح" };
    }),

  /**
   * Calculate total for selected add-ons
   */
  calculateTotal: publicProcedure
    .input(
      z.object({
        addons: z.array(
          z.object({
            addonId: z.number(),
            quantity: z.number(),
          })
        ),
        bookingDays: z.number().default(1),
      })
    )
    .query(async ({ input }) => {
      const total = await dbAddons.calculateAddonsTotal(input.addons, input.bookingDays);
      return { total };
    }),

  /**
   * Validate addon quantity
   */
  validateQuantity: publicProcedure
    .input(
      z.object({
        addonId: z.number(),
        quantity: z.number(),
      })
    )
    .query(async ({ input }) => {
      return await dbAddons.validateAddonQuantity(input.addonId, input.quantity);
    }),

  /**
   * Get pricing breakdown for an addon
   */
  getPricingBreakdown: publicProcedure
    .input(
      z.object({
        addonId: z.number(),
        quantity: z.number(),
        bookingDays: z.number().default(1),
      })
    )
    .query(async ({ input }) => {
      return await dbAddons.getAddonPricingBreakdown(input.addonId, input.quantity, input.bookingDays);
    }),

  /**
   * Reorder addons (provider/admin)
   */
  reorder: providerProcedure
    .input(
      z.object({
        facilityId: z.number(),
        orders: z.array(
          z.object({
            id: z.number(),
            displayOrder: z.number(),
          })
        ),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // التحقق من ملكية المنشأة
      const facility = await getFacilityById(input.facilityId);
      if (!facility || (facility.ownerId !== ctx.user.id && ctx.user.role !== 'admin')) {
        throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك تعديل ترتيب إضافات هذه المنشأة" });
      }
      
      for (const order of input.orders) {
        await dbAddons.updateAddon(order.id, { displayOrder: order.displayOrder });
      }
      
      return { success: true, message: "تم تحديث الترتيب بنجاح" };
    }),
});
