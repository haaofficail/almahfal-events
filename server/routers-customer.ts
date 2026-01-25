import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import * as dbCustomer from "./db-customer-profile";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const customerRouter = router({
  /**
   * Get customer profile (admin only)
   */
  getProfile: adminProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ input }) => {
      return await dbCustomer.getCustomerProfile(input.userId);
    }),

  /**
   * Get customer activity timeline (admin only)
   */
  getTimeline: adminProcedure
    .input(
      z.object({
        userId: z.number(),
        limit: z.number().optional(),
      })
    )
    .query(async ({ input }) => {
      return await dbCustomer.getCustomerTimeline(input.userId, input.limit);
    }),

  /**
   * Get customer insights (admin only)
   */
  getInsights: adminProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ input }) => {
      return await dbCustomer.getCustomerInsights(input.userId);
    }),

  /**
   * Get own profile (user)
   */
  getMyProfile: protectedProcedure.query(async ({ ctx }) => {
    return await dbCustomer.getCustomerProfile(ctx.user.id);
  }),

  /**
   * Get own timeline (user)
   */
  getMyTimeline: protectedProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ ctx, input }) => {
      return await dbCustomer.getCustomerTimeline(ctx.user.id, input.limit);
    }),
});
