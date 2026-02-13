import { z } from "zod";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { vendorOrgProcedure, adminProcedure, providerProcedure } from "./_core/procedures";
import { hasPermission } from "./_core/rbac";
import { TRPCError } from "@trpc/server";
import * as dbAddons from "./db-addons";
import { getDb } from "./db";
import { facilities, type InsertServiceAddon } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { normalizeNumerals, zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";

// Helper function to get facility by ID
async function getFacilityById(facilityId: number) {
  const db = await getDb();
  if (!db) return null;
  const [facility] = await db.select().from(facilities).where(eq(facilities.id, facilityId)).limit(1);
  return facility;
}


export const addonsRouter = router({
  /**
   * Get all add-ons for a service (public)
   */
  getByService: publicProcedure
    .input(z.object({ 
      serviceId: zLocalizedInt(),
      facilityId: zLocalizedInt().optional(),
      categoryId: zLocalizedInt().optional(),
    }))
    .query(async ({ input }) => {
      return await dbAddons.getAvailableAddons(input.serviceId, input.facilityId, input.categoryId);
    }),

  /**
   * Get all add-ons for a facility (provider)
   */
  getByFacility: vendorOrgProcedure
    .input(z.object({ facilityId: zLocalizedInt() }))
    .query(async ({ input, ctx }) => {
      // التحقق من ملكية المنشأة
      const facility = await getFacilityById(input.facilityId);
      const isAdmin = await hasPermission(ctx.user, "core.admin");
      if (!facility || ((facility.orgId ?? -1) !== ctx.orgId && facility.ownerId !== ctx.user.id && !isAdmin)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "\u0644\u0627 \u064a\u0645\u0643\u0646\u0643 \u0627\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0647\u0630\u0647 \u0627\u0644\u0645\u0646\u0634\u0623\u0629" });
      }
      return await dbAddons.getFacilityAddons(input.facilityId);
    }),

  /**
   * Get all add-ons for a service including unavailable (admin/provider)
   */
  getAllByService: vendorOrgProcedure
    .input(z.object({ serviceId: zLocalizedInt() }))
    .query(async ({ input }) => {
      return await dbAddons.getServiceAddons(input.serviceId);
    }),

  /**
   * Get add-ons for a booking
   */
  getByBooking: protectedProcedure
    .input(z.object({ bookingId: zLocalizedInt() }))
    .query(async ({ input }) => {
      return await dbAddons.getBookingAddons(input.bookingId);
    }),

  /**
   * Create a new add-on (provider/admin)
   */
  create: vendorOrgProcedure
    .input(
      z.object({
        serviceId: zLocalizedInt().optional(),
        categoryId: zLocalizedInt().optional(),
        facilityId: zLocalizedInt(),
        name: z.string(),
        nameAr: z.string().optional(),
        description: z.string().optional(),
        image: z.string().optional(),
        pricingType: z.enum(['flat', 'per_unit', 'per_day']).default('flat'),
        price: z.preprocess((v) => (typeof v === "string" ? normalizeNumerals(v) : v), z.string()),
        minQty: zLocalizedInt().default(0),
        maxQty: zLocalizedInt().default(100),
        defaultQty: zLocalizedInt().default(0),
        isRequired: z.boolean().default(false),
        isAvailable: z.boolean().default(true),
        displayOrder: zLocalizedInt().default(0),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // التحقق من ملكية المنشأة
      const facility = await getFacilityById(input.facilityId);
      const isAdmin = await hasPermission(ctx.user, "core.admin");
      if (!facility || ((facility.orgId ?? -1) !== ctx.orgId && facility.ownerId !== ctx.user.id && !isAdmin)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "\u0644\u0627 \u064a\u0645\u0643\u0646\u0643 \u0625\u0636\u0627\u0641\u0629 \u0625\u0636\u0627\u0641\u0627\u062a \u0644\u0647\u0630\u0647 \u0627\u0644\u0645\u0646\u0634\u0623\u0629" });
      }
      
      await dbAddons.createAddon(input as InsertServiceAddon);
      return { success: true, message: "تم إنشاء الإضافة بنجاح" };
    }),

  /**
   * Update an add-on (provider/admin)
   */
  update: vendorOrgProcedure
    .input(
      z.object({
        id: zLocalizedInt(),
        name: z.string().optional(),
        nameAr: z.string().optional(),
        description: z.string().optional(),
        image: z.string().optional(),
        pricingType: z.enum(['flat', 'per_unit', 'per_day']).optional(),
        price: z.preprocess((v) => (typeof v === "string" ? normalizeNumerals(v) : v), z.string()).optional(),
        minQty: zLocalizedInt().optional(),
        maxQty: zLocalizedInt().optional(),
        defaultQty: zLocalizedInt().optional(),
        isRequired: z.boolean().optional(),
        isAvailable: z.boolean().optional(),
        displayOrder: zLocalizedInt().optional(),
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
        const isAdmin = await hasPermission(ctx.user, "core.admin");
      if (!facility || ((facility.orgId ?? -1) !== ctx.orgId && facility.ownerId !== ctx.user.id && !isAdmin)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "\u0644\u0627 \u064a\u0645\u0643\u0646\u0643 \u062a\u0639\u062f\u064a\u0644 \u0647\u0630\u0647 \u0627\u0644\u0625\u0636\u0627\u0641\u0629" });
      }
      }
      
      const { id, ...data } = input;
      await dbAddons.updateAddon(id, data);
      return { success: true, message: "تم تحديث الإضافة بنجاح" };
    }),

  /**
   * Delete an add-on (provider/admin)
   */
  delete: vendorOrgProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ input, ctx }) => {
      const addon = await dbAddons.getAddonById(input.id);
      if (!addon) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الإضافة غير موجودة" });
      }
      
      // التحقق من ملكية المنشأة
      if (addon.facilityId) {
        const facility = await getFacilityById(addon.facilityId);
        const isAdmin = await hasPermission(ctx.user, "core.admin");
      if (!facility || ((facility.orgId ?? -1) !== ctx.orgId && facility.ownerId !== ctx.user.id && !isAdmin)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "\u0644\u0627 \u064a\u0645\u0643\u0646\u0643 \u062d\u0630\u0641 \u0647\u0630\u0647 \u0627\u0644\u0625\u0636\u0627\u0641\u0629" });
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
            addonId: zLocalizedNumber(),
            quantity: zLocalizedNumber(),
          })
        ),
        bookingDays: zLocalizedNumber().default(1),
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
        addonId: zLocalizedNumber(),
        quantity: zLocalizedNumber(),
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
        addonId: zLocalizedNumber(),
        quantity: zLocalizedNumber(),
        bookingDays: zLocalizedNumber().default(1),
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
        facilityId: zLocalizedNumber(),
        orders: z.array(
          z.object({
            id: zLocalizedNumber(),
            displayOrder: zLocalizedNumber(),
          })
        ),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // التحقق من ملكية المنشأة
      const facility = await getFacilityById(input.facilityId);
      const isAdmin = await hasPermission(ctx.user, "core.admin");
      if (!facility || ((facility.orgId ?? -1) !== ctx.orgId && facility.ownerId !== ctx.user.id && !isAdmin)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "\u0644\u0627 \u064a\u0645\u0643\u0646\u0643 \u062a\u0639\u062f\u064a\u0644 \u062a\u0631\u062a\u064a\u0628 \u0625\u0636\u0627\u0641\u0627\u062a \u0647\u0630\u0647 \u0627\u0644\u0645\u0646\u0634\u0623\u0629" });
      }
      
      for (const order of input.orders) {
        await dbAddons.updateAddon(order.id, { displayOrder: order.displayOrder });
      }
      
      return { success: true, message: "تم تحديث الترتيب بنجاح" };
    }),
});
