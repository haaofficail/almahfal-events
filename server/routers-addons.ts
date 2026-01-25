import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import * as dbAddons from "./db-addons";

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
    .input(z.object({ serviceId: z.number() }))
    .query(async ({ input }) => {
      return await dbAddons.getAvailableAddons(input.serviceId);
    }),

  /**
   * Get all add-ons for a service including unavailable (admin)
   */
  getAllByService: adminProcedure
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
   * Create a new add-on (admin)
   */
  create: adminProcedure
    .input(
      z.object({
        serviceId: z.number(),
        name: z.string(),
        nameAr: z.string(),
        description: z.string().optional(),
        price: z.string(),
        isAvailable: z.boolean().optional(),
        displayOrder: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      await dbAddons.createAddon(input);
      return { success: true };
    }),

  /**
   * Update an add-on (admin)
   */
  update: adminProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        nameAr: z.string().optional(),
        description: z.string().optional(),
        price: z.string().optional(),
        isAvailable: z.boolean().optional(),
        displayOrder: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await dbAddons.updateAddon(id, data);
      return { success: true };
    }),

  /**
   * Delete an add-on (admin)
   */
  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      await dbAddons.deleteAddon(input.id);
      return { success: true };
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
      })
    )
    .query(async ({ input }) => {
      const total = await dbAddons.calculateAddonsTotal(input.addons);
      return { total };
    }),
});
