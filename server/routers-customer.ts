import { z } from "zod";
import { router } from "./_core/trpc";
import { adminProcedure } from "./_core/procedures";
import { TRPCError } from "@trpc/server";
import * as dbCustomer from "./db-customer-profile";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";

export const customerRouter = router({
  /**
   * Get customer profile (admin only)
   */
  getProfile: adminProcedure
    .input(z.object({ userId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      return await dbCustomer.getCustomerProfile(input.userId);
    }),

  /**
   * Get customer activity timeline (admin only)
   */
  getTimeline: adminProcedure
    .input(
      z.object({
        userId: zLocalizedNumber(),
        limit: zLocalizedNumber().optional(),
      })
    )
    .query(async ({ input }) => {
      return await dbCustomer.getCustomerTimeline(input.userId, input.limit);
    }),

  /**
   * Get customer insights (admin only)
   */
  getInsights: adminProcedure
    .input(z.object({ userId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      return await dbCustomer.getCustomerInsights(input.userId);
    }),

  /**
   * Get own profile (user)
   */
  getMyProfile: adminProcedure.query(async ({ ctx }) => {
    return await dbCustomer.getCustomerProfile(ctx.user.id);
  }),

  /**
   * Get own timeline (user)
   */
  getMyTimeline: adminProcedure
    .input(z.object({ limit: zLocalizedNumber().optional() }))
    .query(async ({ ctx, input }) => {
      return await dbCustomer.getCustomerTimeline(ctx.user.id, input.limit);
    }),
});
