/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نظام OTP الكامل - Full OTP System
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * المميزات:
 * - تخزين آمن (hashed) للـ OTP
 * - صلاحية 90 ثانية فقط
 * - Rate Limiting: 3 إرسال/10 دقائق
 * - قفل بعد 5 محاولات خطأ لمدة 10 دقائق
 * - تكامل مع Taqnyat SMS
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import crypto from "crypto";
import { getDb } from "./db";
import { otpCodes } from "../drizzle/schema";
import { eq, and, gte, desc, sql } from "drizzle-orm";
import { sendOtpSms, formatPhoneNumber, isTaqnyatConfigured } from "./taqnyat-sms";

// ============================================
// الثوابت
// ============================================

const OTP_EXPIRY_SECONDS = 90; // 90 ثانية
const MAX_SEND_ATTEMPTS = 3; // 3 محاولات إرسال
const SEND_WINDOW_MINUTES = 10; // خلال 10 دقائق
const MAX_VERIFY_ATTEMPTS = 5; // 5 محاولات تحقق خطأ
const LOCKOUT_MINUTES = 10; // قفل 10 دقائق

// ============================================
// أنواع البيانات
// ============================================

interface OtpSendResult {
  success: boolean;
  message: string;
  expiresAt?: Date;
  remainingAttempts?: number;
  retryAfter?: number; // بالثواني
  isDemo?: boolean;
}

interface OtpVerifyResult {
  success: boolean;
  message: string;
  userId?: number;
  isNewUser?: boolean;
  remainingAttempts?: number;
  lockedUntil?: Date;
}

// ============================================
// دوال مساعدة
// ============================================

/**
 * توليد كود OTP عشوائي من 6 أرقام
 */
function generateOtpCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * تشفير OTP باستخدام SHA-256
 */
function hashOtp(otp: string, phone: string): string {
  return crypto
    .createHash("sha256")
    .update(otp + phone + "mahfal_otp_salt_2026")
    .digest("hex");
}

/**
 * التحقق من OTP
 */
function verifyOtpHash(otp: string, phone: string, hash: string): boolean {
  return hashOtp(otp, phone) === hash;
}

// ============================================
// Rate Limiting
// ============================================

/**
 * التحقق من عدد محاولات الإرسال
 */
async function checkSendRateLimit(phone: string): Promise<{
  allowed: boolean;
  remainingAttempts: number;
  retryAfter?: number;
}> {
  const db = await getDb();
  if (!db) {
    return { allowed: false, remainingAttempts: 0 };
  }

  const windowStart = new Date(Date.now() - SEND_WINDOW_MINUTES * 60 * 1000);
  const formattedPhone = formatPhoneNumber(phone);

  // عد محاولات الإرسال في النافذة الزمنية
  const [result] = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(otpCodes)
    .where(
      and(
        eq(otpCodes.phone, formattedPhone),
        gte(otpCodes.createdAt, windowStart)
      )
    );

  const sendCount = result?.count || 0;
  const remainingAttempts = Math.max(0, MAX_SEND_ATTEMPTS - sendCount);

  if (sendCount >= MAX_SEND_ATTEMPTS) {
    // حساب وقت الانتظار
    const [oldestInWindow] = await db
      .select({ createdAt: otpCodes.createdAt })
      .from(otpCodes)
      .where(
        and(
          eq(otpCodes.phone, formattedPhone),
          gte(otpCodes.createdAt, windowStart)
        )
      )
      .orderBy(otpCodes.createdAt)
      .limit(1);

    if (oldestInWindow) {
      const retryAfter = Math.ceil(
        (oldestInWindow.createdAt.getTime() + SEND_WINDOW_MINUTES * 60 * 1000 - Date.now()) / 1000
      );
      return { allowed: false, remainingAttempts: 0, retryAfter: Math.max(0, retryAfter) };
    }
  }

  return { allowed: true, remainingAttempts };
}

/**
 * التحقق من القفل بسبب محاولات خاطئة
 */
async function checkVerifyLockout(phone: string): Promise<{
  locked: boolean;
  lockedUntil?: Date;
  failedAttempts: number;
}> {
  const db = await getDb();
  if (!db) {
    return { locked: false, failedAttempts: 0 };
  }

  const formattedPhone = formatPhoneNumber(phone);
  const lockoutWindow = new Date(Date.now() - LOCKOUT_MINUTES * 60 * 1000);

  // جلب آخر OTP
  const [latestOtp] = await db
    .select()
    .from(otpCodes)
    .where(eq(otpCodes.phone, formattedPhone))
    .orderBy(desc(otpCodes.createdAt))
    .limit(1);

  if (!latestOtp) {
    return { locked: false, failedAttempts: 0 };
  }

  const failedAttempts = latestOtp.attempts || 0;

  // التحقق من القفل
  if (failedAttempts >= MAX_VERIFY_ATTEMPTS) {
    const lockedUntil = new Date(latestOtp.createdAt.getTime() + LOCKOUT_MINUTES * 60 * 1000);
    if (Date.now() < lockedUntil.getTime()) {
      return { locked: true, lockedUntil, failedAttempts };
    }
  }

  return { locked: false, failedAttempts };
}

// ============================================
// الدوال الرئيسية
// ============================================

/**
 * إرسال OTP
 */
export async function sendOtp(phone: string): Promise<OtpSendResult> {
  const db = await getDb();
  if (!db) {
    return { success: false, message: "خطأ في الاتصال بقاعدة البيانات" };
  }

  const formattedPhone = formatPhoneNumber(phone);

  // التحقق من Rate Limit
  const rateLimit = await checkSendRateLimit(formattedPhone);
  if (!rateLimit.allowed) {
    return {
      success: false,
      message: `تم تجاوز الحد الأقصى للإرسال. حاول بعد ${Math.ceil((rateLimit.retryAfter || 0) / 60)} دقيقة`,
      remainingAttempts: 0,
      retryAfter: rateLimit.retryAfter,
    };
  }

  // التحقق من القفل
  const lockout = await checkVerifyLockout(formattedPhone);
  if (lockout.locked) {
    return {
      success: false,
      message: `الحساب مقفل مؤقتاً. حاول بعد ${Math.ceil((lockout.lockedUntil!.getTime() - Date.now()) / 60000)} دقيقة`,
      lockedUntil: lockout.lockedUntil,
    } as any;
  }

  // توليد OTP جديد
  const otpCode = generateOtpCode();
  const hashedOtp = hashOtp(otpCode, formattedPhone);
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_SECONDS * 1000);

  // حفظ في قاعدة البيانات
  await db.insert(otpCodes).values({
    phone: formattedPhone,
    code: hashedOtp,
    type: "login",
    expiresAt,
    attempts: 0,
    isUsed: false,
  });

  // إرسال SMS
  const isConfigured = isTaqnyatConfigured();
  
  if (isConfigured) {
    const smsResult = await sendOtpSms(formattedPhone, otpCode);
    if (!smsResult.success) {
      return {
        success: false,
        message: smsResult.error || "فشل إرسال الرسالة",
      };
    }
  } else {
    // وضع الديمو - طباعة الكود في الـ console
    console.log(`\n========================================`);
    console.log(`[DEMO OTP] الرقم: ${formattedPhone}`);
    console.log(`[DEMO OTP] الكود: ${otpCode}`);
    console.log(`[DEMO OTP] صالح حتى: ${expiresAt.toLocaleTimeString("ar-SA")}`);
    console.log(`========================================\n`);
  }

  return {
    success: true,
    message: isConfigured 
      ? "تم إرسال رمز التحقق إلى جوالك" 
      : `[ديمو] رمز التحقق: ${otpCode}`,
    expiresAt,
    remainingAttempts: rateLimit.remainingAttempts - 1,
    isDemo: !isConfigured,
  };
}

/**
 * التحقق من OTP
 */
export async function verifyOtp(phone: string, code: string): Promise<OtpVerifyResult> {
  const db = await getDb();
  if (!db) {
    return { success: false, message: "خطأ في الاتصال بقاعدة البيانات" };
  }

  const formattedPhone = formatPhoneNumber(phone);

  // التحقق من القفل
  const lockout = await checkVerifyLockout(formattedPhone);
  if (lockout.locked) {
    return {
      success: false,
      message: `الحساب مقفل مؤقتاً بسبب محاولات خاطئة متكررة. حاول بعد ${Math.ceil((lockout.lockedUntil!.getTime() - Date.now()) / 60000)} دقيقة`,
      lockedUntil: lockout.lockedUntil,
    };
  }

  // جلب آخر OTP صالح
  const [latestOtp] = await db
    .select()
    .from(otpCodes)
    .where(
      and(
        eq(otpCodes.phone, formattedPhone),
        eq(otpCodes.isUsed, false),
        gte(otpCodes.expiresAt, new Date())
      )
    )
    .orderBy(desc(otpCodes.createdAt))
    .limit(1);

  if (!latestOtp) {
    return {
      success: false,
      message: "رمز التحقق منتهي الصلاحية أو غير موجود. أعد الإرسال",
    };
  }

  // التحقق من الكود
  const isValid = verifyOtpHash(code, formattedPhone, latestOtp.code);

  if (!isValid) {
    // زيادة عدد المحاولات الخاطئة
    const newAttempts = (latestOtp.attempts || 0) + 1;
    await db
      .update(otpCodes)
      .set({ attempts: newAttempts })
      .where(eq(otpCodes.id, latestOtp.id));

    const remainingAttempts = MAX_VERIFY_ATTEMPTS - newAttempts;

    if (remainingAttempts <= 0) {
      return {
        success: false,
        message: `تم قفل الحساب مؤقتاً بسبب ${MAX_VERIFY_ATTEMPTS} محاولات خاطئة. حاول بعد ${LOCKOUT_MINUTES} دقائق`,
        remainingAttempts: 0,
      };
    }

    return {
      success: false,
      message: `رمز التحقق غير صحيح. متبقي ${remainingAttempts} محاولات`,
      remainingAttempts,
    };
  }

  // تحديث OTP كمستخدم
  await db
    .update(otpCodes)
    .set({ isUsed: true })
    .where(eq(otpCodes.id, latestOtp.id));

  return {
    success: true,
    message: "تم التحقق بنجاح",
  };
}

/**
 * الحصول على حالة Taqnyat
 */
export function getOtpSystemStatus(): {
  smsConfigured: boolean;
  otpExpiry: number;
  maxSendAttempts: number;
  sendWindowMinutes: number;
  maxVerifyAttempts: number;
  lockoutMinutes: number;
} {
  return {
    smsConfigured: isTaqnyatConfigured(),
    otpExpiry: OTP_EXPIRY_SECONDS,
    maxSendAttempts: MAX_SEND_ATTEMPTS,
    sendWindowMinutes: SEND_WINDOW_MINUTES,
    maxVerifyAttempts: MAX_VERIFY_ATTEMPTS,
    lockoutMinutes: LOCKOUT_MINUTES,
  };
}
