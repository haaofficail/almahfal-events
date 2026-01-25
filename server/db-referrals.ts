import { getDb } from "./db";
import { referrals, users } from "../drizzle/schema";
import { eq, and, sql } from "drizzle-orm";

/**
 * Generate a unique referral code
 */
export function generateReferralCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Exclude ambiguous characters
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

/**
 * Get user's referral code (generate if doesn't exist)
 */
export async function getUserReferralCode(userId: number): Promise<string> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  
  if (user.referralCode) {
    return user.referralCode;
  }
  
  // Generate new referral code
  let code = generateReferralCode();
  let attempts = 0;
  const maxAttempts = 10;
  
  // Ensure uniqueness
  while (attempts < maxAttempts) {
    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.referralCode, code))
      .limit(1);
    
    if (!existing) {
      break;
    }
    
    code = generateReferralCode();
    attempts++;
  }
  
  // Update user with referral code
  await db.update(users).set({ referralCode: code }).where(eq(users.id, userId));
  
  return code;
}

/**
 * Get user ID by referral code
 */
export async function getUserByReferralCode(code: string): Promise<number | null> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [user] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.referralCode, code))
    .limit(1);
  
  return user?.id || null;
}

/**
 * Create a referral record
 */
export async function createReferral(data: {
  referrerId: number;
  referredUserId: number;
}): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(referrals).values({
    referrerId: data.referrerId,
    referredUserId: data.referredUserId,
    status: "completed",
    rewardGiven: false,
  });
}

/**
 * Mark referral as rewarded
 */
export async function markReferralRewarded(referralId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(referrals)
    .set({
      status: "rewarded",
      rewardGiven: true,
      completedAt: new Date(),
    })
    .where(eq(referrals.id, referralId));
}

/**
 * Get user's referrals
 */
export async function getUserReferrals(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select({
      id: referrals.id,
      referredUserId: referrals.referredUserId,
      referredUserName: users.name,
      referredUserEmail: users.email,
      status: referrals.status,
      rewardGiven: referrals.rewardGiven,
      createdAt: referrals.createdAt,
      completedAt: referrals.completedAt,
    })
    .from(referrals)
    .leftJoin(users, eq(referrals.referredUserId, users.id))
    .where(eq(referrals.referrerId, userId))
    .orderBy(sql`${referrals.createdAt} DESC`);
  
  return result;
}

/**
 * Get referral statistics for a user
 */
export async function getReferralStats(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [stats] = await db
    .select({
      totalReferrals: sql<number>`COUNT(*)`,
      completedReferrals: sql<number>`SUM(CASE WHEN ${referrals.status} = 'completed' OR ${referrals.status} = 'rewarded' THEN 1 ELSE 0 END)`,
      rewardedReferrals: sql<number>`SUM(CASE WHEN ${referrals.rewardGiven} = true THEN 1 ELSE 0 END)`,
    })
    .from(referrals)
    .where(eq(referrals.referrerId, userId));
  
  return {
    totalReferrals: Number(stats?.totalReferrals || 0),
    completedReferrals: Number(stats?.completedReferrals || 0),
    rewardedReferrals: Number(stats?.rewardedReferrals || 0),
  };
}

/**
 * Get all referrals (admin)
 */
export async function getAllReferrals() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .select({
      id: referrals.id,
      referrerId: referrals.referrerId,
      referrerName: sql<string>`referrer.name`,
      referredUserId: referrals.referredUserId,
      referredUserName: sql<string>`referred.name`,
      status: referrals.status,
      rewardGiven: referrals.rewardGiven,
      createdAt: referrals.createdAt,
      completedAt: referrals.completedAt,
    })
    .from(referrals)
    .leftJoin(sql`${users} AS referrer`, eq(referrals.referrerId, sql`referrer.id`))
    .leftJoin(sql`${users} AS referred`, eq(referrals.referredUserId, sql`referred.id`))
    .orderBy(sql`${referrals.createdAt} DESC`);
  
  return result;
}

/**
 * Get referral statistics (admin)
 */
export async function getAdminReferralStats() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [stats] = await db
    .select({
      totalReferrals: sql<number>`COUNT(*)`,
      completedReferrals: sql<number>`SUM(CASE WHEN ${referrals.status} = 'completed' OR ${referrals.status} = 'rewarded' THEN 1 ELSE 0 END)`,
      pendingReferrals: sql<number>`SUM(CASE WHEN ${referrals.status} = 'pending' THEN 1 ELSE 0 END)`,
      rewardedReferrals: sql<number>`SUM(CASE WHEN ${referrals.rewardGiven} = true THEN 1 ELSE 0 END)`,
    })
    .from(referrals);
  
  return {
    totalReferrals: Number(stats?.totalReferrals || 0),
    completedReferrals: Number(stats?.completedReferrals || 0),
    pendingReferrals: Number(stats?.pendingReferrals || 0),
    rewardedReferrals: Number(stats?.rewardedReferrals || 0),
  };
}
