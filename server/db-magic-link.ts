/**
 * Magic Link Database Operations
 * نظام روابط الدخول السحرية
 */

import { getDb } from "./db";
import { magicLinks, users } from "../drizzle/schema";
import { eq, and, lt } from "drizzle-orm";
import crypto from "crypto";

// مدة صلاحية الرابط (15 دقيقة)
const MAGIC_LINK_EXPIRY_MINUTES = 15;

/**
 * توليد توكن عشوائي آمن
 */
function generateToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * إنشاء Magic Link جديد
 */
export async function createMagicLink(params: {
  email: string;
  ipAddress?: string;
  userAgent?: string;
}): Promise<{ token: string; expiresAt: Date }> {
  const { email, ipAddress, userAgent } = params;
  const db = await getDb();
  if (!db) throw new Error("فشل الاتصال بقاعدة البيانات");
  
  // البحث عن المستخدم بالإيميل
  const existingUser = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email.toLowerCase()))
    .limit(1);
  
  const userId = existingUser[0]?.id || null;
  
  // توليد توكن جديد
  const token = generateToken();
  
  // حساب وقت الانتهاء
  const expiresAt = new Date(Date.now() + MAGIC_LINK_EXPIRY_MINUTES * 60 * 1000);
  
  // إلغاء الروابط السابقة غير المستخدمة لنفس الإيميل
  await db
    .update(magicLinks)
    .set({ isUsed: true, usedAt: new Date() })
    .where(
      and(
        eq(magicLinks.email, email.toLowerCase()),
        eq(magicLinks.isUsed, false)
      )
    );
  
  // إنشاء الرابط الجديد
  await db.insert(magicLinks).values({
    token,
    email: email.toLowerCase(),
    userId,
    isUsed: false,
    expiresAt,
    ipAddress,
    userAgent,
  });
  
  return { token, expiresAt };
}

/**
 * التحقق من Magic Link واستخدامه
 */
export async function verifyAndUseMagicLink(params: {
  token: string;
  ipAddress?: string;
  userAgent?: string;
}): Promise<{
  success: boolean;
  email?: string;
  userId?: number | null;
  error?: string;
}> {
  const { token, ipAddress, userAgent } = params;
  const db = await getDb();
  if (!db) return { success: false, error: "فشل الاتصال بقاعدة البيانات" };
  
  // البحث عن الرابط
  const [link] = await db
    .select()
    .from(magicLinks)
    .where(eq(magicLinks.token, token))
    .limit(1);
  
  if (!link) {
    return { success: false, error: "رابط غير صالح" };
  }
  
  // التحقق من الاستخدام
  if (link.isUsed) {
    return { success: false, error: "تم استخدام هذا الرابط مسبقاً" };
  }
  
  // التحقق من الصلاحية
  if (new Date() > link.expiresAt) {
    return { success: false, error: "انتهت صلاحية الرابط" };
  }
  
  // تحديث الرابط كمستخدم
  await db
    .update(magicLinks)
    .set({
      isUsed: true,
      usedAt: new Date(),
      usedIpAddress: ipAddress,
      usedUserAgent: userAgent,
    })
    .where(eq(magicLinks.id, link.id));
  
  return {
    success: true,
    email: link.email,
    userId: link.userId,
  };
}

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
