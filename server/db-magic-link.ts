/**
 * Magic Link Database Operations
 * نظام روابط الدخول السحرية - مع إعدادات أمان متقدمة
 */

import { getDb } from "./db";
import { magicLinks, users } from "../drizzle/schema";
import { eq, and, lt, gt, sql } from "drizzle-orm";
import crypto from "crypto";

// ==================== إعدادات الأمان ====================

// مدة صلاحية الرابط (10 دقائق)
const MAGIC_LINK_EXPIRY_MINUTES = 10;

// Rate Limiting: 5 طلبات في الساعة لكل إيميل
const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_WINDOW_HOURS = 1;

// ==================== جدول تسجيل المحاولات ====================

// In-memory log for attempts (في الإنتاج يفضل استخدام جدول في قاعدة البيانات)
interface AttemptLog {
  email: string;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
  action: "send" | "verify";
  success: boolean;
  errorReason?: string;
}

const attemptLogs: AttemptLog[] = [];

function logAttempt(log: AttemptLog): void {
  attemptLogs.push(log);
  
  // Log to console for debugging
  console.log(`[Magic Link Attempt] ${log.action.toUpperCase()}`, {
    email: log.email,
    ip: log.ipAddress,
    success: log.success,
    error: log.errorReason,
    timestamp: log.timestamp.toISOString(),
  });
  
  // Keep only last 1000 logs in memory
  if (attemptLogs.length > 1000) {
    attemptLogs.splice(0, attemptLogs.length - 1000);
  }
}

/**
 * Get recent attempt logs (for admin monitoring)
 */
export function getRecentAttemptLogs(limit: number = 100): AttemptLog[] {
  return attemptLogs.slice(-limit).reverse();
}

// ==================== Rate Limiting ====================

/**
 * Check rate limit for email (5 requests per hour)
 */
export async function checkRateLimit(email: string): Promise<{
  allowed: boolean;
  remainingRequests: number;
  resetAt: Date;
}> {
  const db = await getDb();
  if (!db) {
    return { allowed: false, remainingRequests: 0, resetAt: new Date() };
  }
  
  const normalizedEmail = email.toLowerCase();
  const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_HOURS * 60 * 60 * 1000);
  
  // Count requests in the last hour
  const [result] = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(magicLinks)
    .where(
      and(
        eq(magicLinks.email, normalizedEmail),
        gt(magicLinks.createdAt, windowStart)
      )
    );
  
  const requestCount = result?.count || 0;
  const remainingRequests = Math.max(0, RATE_LIMIT_MAX_REQUESTS - requestCount);
  const resetAt = new Date(Date.now() + RATE_LIMIT_WINDOW_HOURS * 60 * 60 * 1000);
  
  return {
    allowed: requestCount < RATE_LIMIT_MAX_REQUESTS,
    remainingRequests,
    resetAt,
  };
}

// ==================== توليد التوكن ====================

/**
 * توليد توكن عشوائي آمن
 */
function generateToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Generate device fingerprint from IP and User Agent
 */
function generateDeviceFingerprint(ipAddress?: string, userAgent?: string): string {
  const data = `${ipAddress || "unknown"}-${userAgent || "unknown"}`;
  return crypto.createHash("sha256").update(data).digest("hex").substring(0, 32);
}

// ==================== إنشاء Magic Link ====================

/**
 * إنشاء Magic Link جديد مع التحقق من Rate Limit
 */
export async function createMagicLink(params: {
  email: string;
  ipAddress?: string;
  userAgent?: string;
}): Promise<{ 
  token: string; 
  expiresAt: Date;
  remainingRequests: number;
} | {
  error: string;
  rateLimited: boolean;
  resetAt?: Date;
}> {
  const { email, ipAddress, userAgent } = params;
  const normalizedEmail = email.toLowerCase();
  
  // Check rate limit first
  const rateLimit = await checkRateLimit(normalizedEmail);
  
  if (!rateLimit.allowed) {
    logAttempt({
      email: normalizedEmail,
      ipAddress,
      userAgent,
      timestamp: new Date(),
      action: "send",
      success: false,
      errorReason: "Rate limit exceeded",
    });
    
    return {
      error: `تم تجاوز الحد المسموح. يمكنك إرسال ${RATE_LIMIT_MAX_REQUESTS} طلبات في الساعة فقط.`,
      rateLimited: true,
      resetAt: rateLimit.resetAt,
    };
  }
  
  const db = await getDb();
  if (!db) {
    logAttempt({
      email: normalizedEmail,
      ipAddress,
      userAgent,
      timestamp: new Date(),
      action: "send",
      success: false,
      errorReason: "Database connection failed",
    });
    throw new Error("فشل الاتصال بقاعدة البيانات");
  }
  
  // البحث عن المستخدم بالإيميل
  const existingUser = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);
  
  const userId = existingUser[0]?.id || null;
  
  // توليد توكن جديد
  const token = generateToken();
  
  // Generate device fingerprint for binding
  const deviceFingerprint = generateDeviceFingerprint(ipAddress, userAgent);
  
  // حساب وقت الانتهاء (10 دقائق)
  const expiresAt = new Date(Date.now() + MAGIC_LINK_EXPIRY_MINUTES * 60 * 1000);
  
  // إلغاء الروابط السابقة غير المستخدمة لنفس الإيميل
  await db
    .update(magicLinks)
    .set({ isUsed: true, usedAt: new Date() })
    .where(
      and(
        eq(magicLinks.email, normalizedEmail),
        eq(magicLinks.isUsed, false)
      )
    );
  
  // إنشاء الرابط الجديد مع Device Fingerprint
  await db.insert(magicLinks).values({
    token,
    email: normalizedEmail,
    userId,
    isUsed: false,
    expiresAt,
    ipAddress,
    userAgent,
    deviceFingerprint,
  });
  
  // Log successful attempt
  logAttempt({
    email: normalizedEmail,
    ipAddress,
    userAgent,
    timestamp: new Date(),
    action: "send",
    success: true,
  });
  
  return { 
    token, 
    expiresAt,
    remainingRequests: rateLimit.remainingRequests - 1,
  };
}

// ==================== التحقق من Magic Link ====================

/**
 * التحقق من Magic Link واستخدامه مع التحقق من IP/Device
 */
export async function verifyAndUseMagicLink(params: {
  token: string;
  ipAddress?: string;
  userAgent?: string;
  strictDeviceCheck?: boolean; // إذا true، يتحقق من تطابق الجهاز
}): Promise<{
  success: boolean;
  email?: string;
  userId?: number | null;
  error?: string;
  errorCode?: "INVALID" | "USED" | "EXPIRED" | "DEVICE_MISMATCH";
}> {
  const { token, ipAddress, userAgent, strictDeviceCheck = false } = params;
  const db = await getDb();
  
  if (!db) {
    logAttempt({
      email: "unknown",
      ipAddress,
      userAgent,
      timestamp: new Date(),
      action: "verify",
      success: false,
      errorReason: "Database connection failed",
    });
    return { success: false, error: "فشل الاتصال بقاعدة البيانات", errorCode: "INVALID" };
  }
  
  // البحث عن الرابط
  const [link] = await db
    .select()
    .from(magicLinks)
    .where(eq(magicLinks.token, token))
    .limit(1);
  
  if (!link) {
    logAttempt({
      email: "unknown",
      ipAddress,
      userAgent,
      timestamp: new Date(),
      action: "verify",
      success: false,
      errorReason: "Invalid token",
    });
    return { success: false, error: "رابط غير صالح", errorCode: "INVALID" };
  }
  
  // التحقق من الاستخدام (one-time use)
  if (link.isUsed) {
    logAttempt({
      email: link.email,
      ipAddress,
      userAgent,
      timestamp: new Date(),
      action: "verify",
      success: false,
      errorReason: "Token already used",
    });
    return { success: false, error: "تم استخدام هذا الرابط مسبقاً. يرجى طلب رابط جديد.", errorCode: "USED" };
  }
  
  // التحقق من الصلاحية (10 دقائق)
  if (new Date() > link.expiresAt) {
    logAttempt({
      email: link.email,
      ipAddress,
      userAgent,
      timestamp: new Date(),
      action: "verify",
      success: false,
      errorReason: "Token expired",
    });
    return { success: false, error: "انتهت صلاحية الرابط. يرجى طلب رابط جديد.", errorCode: "EXPIRED" };
  }
  
  // التحقق من تطابق الجهاز (اختياري - للأمان الإضافي)
  if (strictDeviceCheck && link.deviceFingerprint) {
    const currentFingerprint = generateDeviceFingerprint(ipAddress, userAgent);
    if (currentFingerprint !== link.deviceFingerprint) {
      logAttempt({
        email: link.email,
        ipAddress,
        userAgent,
        timestamp: new Date(),
        action: "verify",
        success: false,
        errorReason: "Device fingerprint mismatch",
      });
      return { 
        success: false, 
        error: "يجب فتح الرابط من نفس الجهاز الذي طلبته منه.", 
        errorCode: "DEVICE_MISMATCH" 
      };
    }
  }
  
  // تحديث الرابط كمستخدم (one-time use)
  await db
    .update(magicLinks)
    .set({
      isUsed: true,
      usedAt: new Date(),
      usedIpAddress: ipAddress,
      usedUserAgent: userAgent,
    })
    .where(eq(magicLinks.id, link.id));
  
  // Log successful verification
  logAttempt({
    email: link.email,
    ipAddress,
    userAgent,
    timestamp: new Date(),
    action: "verify",
    success: true,
  });
  
  return {
    success: true,
    email: link.email,
    userId: link.userId,
  };
}

// ==================== إدارة المستخدمين ====================

/**
 * إنشاء أو الحصول على المستخدم بالإيميل
 */
export async function getOrCreateUserByEmail(email: string): Promise<{
  user: typeof users.$inferSelect;
  isNew: boolean;
}> {
  const normalizedEmail = email.toLowerCase();
  const db = await getDb();
  if (!db) throw new Error("فشل الاتصال بقاعدة البيانات");
  
  // البحث عن المستخدم
  const [existingUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);
  
  if (existingUser) {
    // تحديث آخر تسجيل دخول
    await db
      .update(users)
      .set({ lastSignedIn: new Date() })
      .where(eq(users.id, existingUser.id));
    
    return { user: existingUser, isNew: false };
  }
  
  // إنشاء مستخدم جديد
  const [result] = await db.insert(users).values({
    email: normalizedEmail,
    loginMethod: "magic_link",
    role: "user",
    isActive: true,
    isVerified: false,
    isPhoneVerified: false,
  });
  
  const [newUser] = await db
    .select()
    .from(users)
    .where(eq(users.id, result.insertId))
    .limit(1);
  
  return { user: newUser, isNew: true };
}

/**
 * تحديث رقم الجوال للمستخدم
 */
export async function updateUserPhone(
  userId: number,
  phone: string
): Promise<{ success: boolean; error?: string }> {
  const db = await getDb();
  if (!db) return { success: false, error: "فشل الاتصال بقاعدة البيانات" };
  
  // التحقق من أن الرقم غير مستخدم من مستخدم آخر
  const [phoneInUse] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.phone, phone))
    .limit(1);
  
  if (phoneInUse && phoneInUse.id !== userId) {
    return { success: false, error: "رقم الجوال مستخدم من حساب آخر" };
  }
  
  // تحديث الرقم
  await db
    .update(users)
    .set({ phone })
    .where(eq(users.id, userId));
  
  return { success: true };
}

/**
 * التحقق من أن المستخدم لديه رقم جوال
 */
export async function checkUserHasPhone(userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  const [user] = await db
    .select({ phone: users.phone })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  
  return !!user?.phone;
}

// ==================== التنظيف ====================

/**
 * تنظيف الروابط المنتهية الصلاحية
 */
export async function cleanupExpiredMagicLinks(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  const result = await db
    .delete(magicLinks)
    .where(
      and(
        lt(magicLinks.expiresAt, new Date()),
        eq(magicLinks.isUsed, false)
      )
    );
  
  return (result as any)[0]?.affectedRows || 0;
}

/**
 * Get Magic Link statistics (for admin dashboard)
 */
export async function getMagicLinkStats(): Promise<{
  totalSent: number;
  totalUsed: number;
  totalExpired: number;
  last24Hours: number;
}> {
  const db = await getDb();
  if (!db) return { totalSent: 0, totalUsed: 0, totalExpired: 0, last24Hours: 0 };
  
  const now = new Date();
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  
  const [totalSentResult] = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(magicLinks);
  
  const [totalUsedResult] = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(magicLinks)
    .where(eq(magicLinks.isUsed, true));
  
  const [totalExpiredResult] = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(magicLinks)
    .where(
      and(
        eq(magicLinks.isUsed, false),
        lt(magicLinks.expiresAt, now)
      )
    );
  
  const [last24HoursResult] = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(magicLinks)
    .where(gt(magicLinks.createdAt, yesterday));
  
  return {
    totalSent: totalSentResult?.count || 0,
    totalUsed: totalUsedResult?.count || 0,
    totalExpired: totalExpiredResult?.count || 0,
    last24Hours: last24HoursResult?.count || 0,
  };
}
