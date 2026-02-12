import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { adminProcedure } from "./_core/procedures";
import { TRPCError } from "@trpc/server";
import * as dbLoyalty from "./db-loyalty";
import * as db from "./db";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";

export const loyaltyRouter = router({
  /**
   * Get user's loyalty points and tier
   */
  getMyPoints: adminProcedure.query(async ({ ctx }) => {
    const points = await dbLoyalty.getUserLoyaltyPoints(ctx.user.id);
    
    // Determine tier based on lifetime points
    let tier: "bronze" | "silver" | "gold" | "platinum" = "bronze";
    if (points.lifetimePoints >= 10000) tier = "platinum";
    else if (points.lifetimePoints >= 5000) tier = "gold";
    else if (points.lifetimePoints >= 2000) tier = "silver";
    
    return {
      ...points,
      tier,
    };
  }),

  /**
   * Get user's loyalty transactions
   */
  getMyTransactions: adminProcedure
    .input(z.object({ limit: zLocalizedNumber().optional() }).optional())
    .query(async ({ ctx, input }) => {
      return await dbLoyalty.getUserLoyaltyTransactions(
        ctx.user.id,
        input?.limit || 50
      );
    }),

  /**
   * Get all active rewards
   */
  getActiveRewards: publicProcedure.query(async () => {
    return await dbLoyalty.getActiveRewards();
  }),

  /**
   * Get user's redeemed rewards
   */
  getMyRewards: adminProcedure.query(async ({ ctx }) => {
    return await dbLoyalty.getUserRewards(ctx.user.id);
  }),

  /**
   * Redeem a reward
   */
  redeemReward: adminProcedure
    .input(z.object({ rewardId: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      try {
        const result = await dbLoyalty.redeemReward({
          userId: ctx.user.id,
          rewardId: input.rewardId,
        });

        // Send notification
        await db.createNotification({
          userId: ctx.user.id,
          title: "تم استبدال المكافأة",
          message: `تم استبدال ${result.reward.titleAr} بنجاح. رمز الاستخدام: ${result.code}`,
          type: "system",
        });

        return result;
      } catch (error: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: error.message || "Failed to redeem reward",
        });
      }
    }),

  /**
   * Use a reward code
   */
  useReward: adminProcedure
    .input(z.object({ code: z.string() }))
    .mutation(async ({ input }) => {
      try {
        return await dbLoyalty.useReward(input.code);
      } catch (error: any) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: error.message || "Failed to use reward",
        });
      }
    }),

  /**
   * Admin: Get all rewards
   */
  getAllRewards: adminProcedure.query(async () => {
    const db = await import("./db").then((m) => m.getDb());
    if (!db) throw new Error("Database not available");
    
    const { rewards } = await import("../drizzle/schema");
    return await db.select().from(rewards);
  }),

  /**
   * Admin: Create reward
   */
  createReward: adminProcedure
    .input(
      z.object({
        title: z.string(),
        titleAr: z.string(),
        description: z.string().optional(),
        pointsCost: zLocalizedNumber(),
        rewardType: z.enum(["discount_percentage", "discount_fixed", "free_service", "upgrade"]),
        rewardValue: z.string(),
        minTierLevel: z.enum(["bronze", "silver", "gold", "platinum"]).optional(),
        expiryDays: zLocalizedNumber().optional(),
        usageLimit: zLocalizedNumber().optional(),
      })
    )
    .mutation(async ({ input }) => {
      await dbLoyalty.createReward(input);
      return { success: true };
    }),

  /**
   * Admin: Update reward
   */
  updateReward: adminProcedure
    .input(
      z.object({
        id: zLocalizedNumber(),
        title: z.string().optional(),
        titleAr: z.string().optional(),
        description: z.string().optional(),
        pointsCost: zLocalizedNumber().optional(),
        rewardType: z.enum(["discount_percentage", "discount_fixed", "free_service", "upgrade"]).optional(),
        rewardValue: z.string().optional(),
        minTierLevel: z.enum(["bronze", "silver", "gold", "platinum"]).optional(),
        isActive: z.boolean().optional(),
        expiryDays: zLocalizedNumber().optional(),
        usageLimit: zLocalizedNumber().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await dbLoyalty.updateReward(id, data);
      return { success: true };
    }),

  /**
   * Admin: Delete reward
   */
  deleteReward: adminProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ input }) => {
      await dbLoyalty.deleteReward(input.id);
      return { success: true };
    }),

  /**
   * Admin: Get loyalty statistics
   */
  getStatistics: adminProcedure.query(async () => {
    return await dbLoyalty.getLoyaltyStatistics();
  }),

  /**
   * Admin: Get all users with their loyalty points
   */
  getAllUsersWithPoints: adminProcedure.query(async () => {
    const database = await import("./db").then((m) => m.getDb());
    if (!database) throw new Error("Database not available");
    
    const { loyaltyPoints, users } = await import("../drizzle/schema");
    const { eq } = await import("drizzle-orm");
    
    const usersWithPoints = await database
      .select({
        userId: loyaltyPoints.userId,
        points: loyaltyPoints.points,
        lifetimePoints: loyaltyPoints.lifetimePoints,
        userName: users.name,
        userEmail: users.email,
      })
      .from(loyaltyPoints)
      .leftJoin(users, eq(loyaltyPoints.userId, users.id))
      .orderBy(loyaltyPoints.lifetimePoints);
    
    // Add tier to each user
    return usersWithPoints.map((u) => {
      let tier: "bronze" | "silver" | "gold" | "platinum" = "bronze";
      if (u.lifetimePoints >= 10000) tier = "platinum";
      else if (u.lifetimePoints >= 5000) tier = "gold";
      else if (u.lifetimePoints >= 2000) tier = "silver";
      
      return { ...u, tier };
    });
  }),

  /**
   * Admin: Manually add points to user
   */
  addPointsToUser: adminProcedure
    .input(
      z.object({
        userId: zLocalizedNumber(),
        points: zLocalizedNumber(),
        description: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      await dbLoyalty.addLoyaltyPoints({
        userId: input.userId,
        points: input.points,
        source: "admin",
        description: input.description,
      });

      // Send notification
      await db.createNotification({
        userId: input.userId,
        title: "تم إضافة نقاط",
        message: `تم إضافة ${input.points} نقطة إلى حسابك`,
        type: "system",
      });

      return { success: true };
    }),
});
