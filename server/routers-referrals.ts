import { router, protectedProcedure, adminProcedure } from "./_core/trpc";
import { z } from "zod";
import * as dbReferrals from "./db-referrals";
import * as dbLoyalty from "./db-loyalty";
import * as db from "./db";

export const referralsRouter = router({
  /**
   * Get my referral code
   */
  getMyReferralCode: protectedProcedure.query(async ({ ctx }) => {
    const code = await dbReferrals.getUserReferralCode(ctx.user.id);
    const stats = await dbReferrals.getReferralStats(ctx.user.id);
    
    return {
      code,
      referralUrl: `${ctx.req.headers.origin}/?ref=${code}`,
      ...stats,
    };
  }),

  /**
   * Get my referrals
   */
  getMyReferrals: protectedProcedure.query(async ({ ctx }) => {
    return await dbReferrals.getUserReferrals(ctx.user.id);
  }),

  /**
   * Get referral statistics
   */
  getMyReferralStats: protectedProcedure.query(async ({ ctx }) => {
    return await dbReferrals.getReferralStats(ctx.user.id);
  }),

  /**
   * Validate referral code
   */
  validateReferralCode: protectedProcedure
    .input(z.object({ code: z.string() }))
    .query(async ({ input }) => {
      const referrerId = await dbReferrals.getUserByReferralCode(input.code);
      return { valid: referrerId !== null, referrerId };
    }),

  /**
   * Admin: Get all referrals
   */
  getAllReferrals: adminProcedure.query(async () => {
    return await dbReferrals.getAllReferrals();
  }),

  /**
   * Admin: Get referral statistics
   */
  getAdminStats: adminProcedure.query(async () => {
    return await dbReferrals.getAdminReferralStats();
  }),
});
