import { eq, desc, and, sql } from "drizzle-orm";
import { getDb } from "./db";
import {
  loyaltyPoints,
  loyaltyTransactions,
  rewards,
  userRewards,
  InsertLoyaltyTransaction,
  InsertReward,
  InsertUserReward,
} from "../drizzle/schema";

/**
 * Get or create user's loyalty points record
 */
export async function getUserLoyaltyPoints(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  let [userPoints] = await db
    .select()
    .from(loyaltyPoints)
    .where(eq(loyaltyPoints.userId, userId))
    .limit(1);

  // Create if doesn't exist
  if (!userPoints) {
    await db.insert(loyaltyPoints).values({
      userId,
      points: 0,
      lifetimePoints: 0,
    });

    [userPoints] = await db
      .select()
      .from(loyaltyPoints)
      .where(eq(loyaltyPoints.userId, userId))
      .limit(1);
  }

  return userPoints;
}

/**
 * Add points to user account
 */
export async function addLoyaltyPoints(params: {
  userId: number;
  points: number;
  source: string;
  referenceId?: number;
  description?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Get or create user points
  const userPoints = await getUserLoyaltyPoints(params.userId);

  // Update points
  await db
    .update(loyaltyPoints)
    .set({
      points: userPoints.points + params.points,
      lifetimePoints: userPoints.lifetimePoints + params.points,
      updatedAt: new Date(),
    })
    .where(eq(loyaltyPoints.userId, params.userId));

  // Record transaction
  await db.insert(loyaltyTransactions).values({
    userId: params.userId,
    points: params.points,
    type: "earn",
    source: params.source,
    referenceId: params.referenceId,
    description: params.description,
  });

  return params.points;
}

/**
 * Deduct points from user account
 */
export async function deductLoyaltyPoints(params: {
  userId: number;
  points: number;
  source: string;
  referenceId?: number;
  description?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const userPoints = await getUserLoyaltyPoints(params.userId);

  if (userPoints.points < params.points) {
    throw new Error("Insufficient points");
  }

  // Update points
  await db
    .update(loyaltyPoints)
    .set({
      points: userPoints.points - params.points,
      updatedAt: new Date(),
    })
    .where(eq(loyaltyPoints.userId, params.userId));

  // Record transaction
  await db.insert(loyaltyTransactions).values({
    userId: params.userId,
    points: -params.points,
    type: "redeem",
    source: params.source,
    referenceId: params.referenceId,
    description: params.description,
  });

  return params.points;
}

/**
 * Get user's loyalty transactions
 */
export async function getUserLoyaltyTransactions(userId: number, limit = 50) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(loyaltyTransactions)
    .where(eq(loyaltyTransactions.userId, userId))
    .orderBy(desc(loyaltyTransactions.createdAt))
    .limit(limit);
}

/**
 * Calculate points for a booking
 */
export function calculateBookingPoints(amount: number): number {
  // 1 point per 10 SAR spent
  return Math.floor(amount / 10);
}

/**
 * Get all active rewards
 */
export async function getActiveRewards() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(rewards)
    .where(eq(rewards.isActive, true))
    .orderBy(rewards.pointsCost);
}

/**
 * Get reward by ID
 */
export async function getRewardById(rewardId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const [reward] = await db
    .select()
    .from(rewards)
    .where(eq(rewards.id, rewardId))
    .limit(1);

  return reward;
}

/**
 * Create a new reward
 */
export async function createReward(data: InsertReward) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(rewards).values(data);
}

/**
 * Update a reward
 */
export async function updateReward(rewardId: number, data: Partial<InsertReward>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .update(rewards)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(rewards.id, rewardId));
}

/**
 * Delete a reward
 */
export async function deleteReward(rewardId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.delete(rewards).where(eq(rewards.id, rewardId));
}

/**
 * Redeem a reward
 */
export async function redeemReward(params: {
  userId: number;
  rewardId: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Get reward
  const reward = await getRewardById(params.rewardId);
  if (!reward) {
    throw new Error("Reward not found");
  }

  if (!reward.isActive) {
    throw new Error("Reward is not active");
  }

  // Check user points
  const userPoints = await getUserLoyaltyPoints(params.userId);
  if (userPoints.points < reward.pointsCost) {
    throw new Error("Insufficient points");
  }

  // Generate unique code
  const code = `RWD-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

  // Calculate expiry
  const expiresAt = reward.expiryDays
    ? new Date(Date.now() + reward.expiryDays * 24 * 60 * 60 * 1000)
    : null;

  // Deduct points
  await deductLoyaltyPoints({
    userId: params.userId,
    points: reward.pointsCost,
    source: "reward",
    referenceId: params.rewardId,
    description: `استبدال مكافأة: ${reward.titleAr}`,
  });

  // Create user reward
  await db.insert(userRewards).values({
    userId: params.userId,
    rewardId: params.rewardId,
    code,
    status: "active",
    expiresAt,
  });

  return { code, reward };
}

/**
 * Get user's redeemed rewards
 */
export async function getUserRewards(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select({
      id: userRewards.id,
      code: userRewards.code,
      status: userRewards.status,
      usedAt: userRewards.usedAt,
      expiresAt: userRewards.expiresAt,
      createdAt: userRewards.createdAt,
      rewardTitle: rewards.titleAr,
      rewardType: rewards.rewardType,
      rewardValue: rewards.rewardValue,
    })
    .from(userRewards)
    .innerJoin(rewards, eq(userRewards.rewardId, rewards.id))
    .where(eq(userRewards.userId, userId))
    .orderBy(desc(userRewards.createdAt));

  return result;
}

/**
 * Use a reward
 */
export async function useReward(code: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const [userReward] = await db
    .select()
    .from(userRewards)
    .where(eq(userRewards.code, code))
    .limit(1);

  if (!userReward) {
    throw new Error("Reward not found");
  }

  if (userReward.status !== "active") {
    throw new Error("Reward is not active");
  }

  if (userReward.expiresAt && userReward.expiresAt < new Date()) {
    throw new Error("Reward has expired");
  }

  // Mark as used
  await db
    .update(userRewards)
    .set({
      status: "used",
      usedAt: new Date(),
    })
    .where(eq(userRewards.id, userReward.id));

  return userReward;
}

/**
 * Get loyalty statistics
 */
export async function getLoyaltyStatistics() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const [stats] = await db
    .select({
      totalUsers: sql<number>`COUNT(DISTINCT ${loyaltyPoints.userId})`,
      totalPointsIssued: sql<number>`SUM(${loyaltyPoints.lifetimePoints})`,
      totalPointsActive: sql<number>`SUM(${loyaltyPoints.points})`,
    })
    .from(loyaltyPoints);

  return stats;
}
