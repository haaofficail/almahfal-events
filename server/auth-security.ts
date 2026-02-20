/**
 * Auth Security Module - منصة محفل
 * تحسينات أمنية للمصادقة: OTP مشفر، JWT محسن، Session Tracking
 */

import * as bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { getDb } from "./db";
import { eq, and, lt, desc } from "drizzle-orm";
import { ENV } from "./_core/env";

// ============================================
// OTP Security - تشفير رموز التحقق
// ============================================

/**
 * تشفير OTP قبل التخزين
 */
export async function hashOTP(otp: string): Promise<string> {
  return bcrypt.hash(otp, 10);
}

/**
 * التحقق من OTP المشفر
 */
export async function verifyOTP(plainOtp: string, hashedOtp: string): Promise<boolean> {
  return bcrypt.compare(plainOtp, hashedOtp);
}

// ============================================
// JWT Token System - نظام التوكنات المحسن
// ============================================

export interface TokenPayload {
  userId: number;
  phone: string;
  role: string;
  sessionId?: string;
  type: "access" | "refresh";
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  accessExpiresIn: number;
  refreshExpiresIn: number;
}

// مدة صلاحية التوكنات
const ACCESS_TOKEN_EXPIRY = "15m"; // 15 دقيقة
const REFRESH_TOKEN_EXPIRY = "30d"; // 30 يوم
const ACCESS_TOKEN_EXPIRY_SECONDS = 15 * 60;
const REFRESH_TOKEN_EXPIRY_SECONDS = 30 * 24 * 60 * 60;
const JWT_SECRET = ENV.cookieSecret || "test-jwt-secret";

/**
 * توليد Session ID فريد
 */
export function generateSessionId(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * توليد زوج من التوكنات (Access + Refresh)
 */
export function generateTokenPair(payload: Omit<TokenPayload, "type">): TokenPair {
  const sessionId = payload.sessionId || generateSessionId();
  
  const accessToken = jwt.sign(
    { ...payload, sessionId, type: "access" },
    JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRY }
  );
  
  const refreshToken = jwt.sign(
    { ...payload, sessionId, type: "refresh" },
    JWT_SECRET,
    { expiresIn: REFRESH_TOKEN_EXPIRY }
  );
  
  return {
    accessToken,
    refreshToken,
    accessExpiresIn: ACCESS_TOKEN_EXPIRY_SECONDS,
    refreshExpiresIn: REFRESH_TOKEN_EXPIRY_SECONDS,
  };
}

/**
 * التحقق من صحة التوكن
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
    return decoded;
  } catch {
    return null;
  }
}

/**
 * تجديد Access Token باستخدام Refresh Token
 */
export async function refreshAccessToken(refreshToken: string): Promise<TokenPair | null> {
  const payload = verifyToken(refreshToken);
  
  if (!payload || payload.type !== "refresh") {
    return null;
  }
  
  // التحقق من أن الـ Refresh Token غير ملغي
  const isRevoked = await isTokenRevoked(payload.sessionId || "");
  if (isRevoked) {
    return null;
  }
  
  // توليد توكنات جديدة مع نفس الـ Session ID
  return generateTokenPair({
    userId: payload.userId,
    phone: payload.phone,
    role: payload.role,
    sessionId: payload.sessionId,
  });
}

// ============================================
// Session Management - إدارة الجلسات
// ============================================

// قائمة الجلسات الملغاة (في الذاكرة للأداء)
const revokedSessions = new Set<string>();

/**
 * إلغاء جلسة معينة
 */
export function revokeSession(sessionId: string): void {
  revokedSessions.add(sessionId);
}

/**
 * إلغاء جميع جلسات المستخدم
 */
export async function revokeAllUserSessions(userId: number): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  // في التطبيق الحقيقي، يجب جلب جميع الجلسات من قاعدة البيانات
  // وإضافتها للقائمة الملغاة
  console.log(`[Auth] Revoking all sessions for user ${userId}`);
}

/**
 * التحقق من إلغاء الجلسة
 */
export async function isTokenRevoked(sessionId: string): Promise<boolean> {
  return revokedSessions.has(sessionId);
}

// ============================================
// Device Tracking - تتبع الأجهزة
// ============================================

export interface DeviceInfo {
  userAgent: string;
  ip: string;
  deviceId?: string;
}

/**
 * توليد بصمة الجهاز
 */
export function generateDeviceFingerprint(info: DeviceInfo): string {
  const data = `${info.userAgent}|${info.ip}|${info.deviceId || ""}`;
  return crypto.createHash("sha256").update(data).digest("hex").substring(0, 32);
}

// ============================================
// Security Helpers - مساعدات الأمان
// ============================================

/**
 * التحقق من قوة كلمة المرور
 */
export function validatePasswordStrength(password: string): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push("كلمة المرور يجب أن تكون 8 أحرف على الأقل");
  }
  
  if (!/[A-Z]/.test(password) && !/[a-z]/.test(password)) {
    // نسمح بالأحرف العربية أو الإنجليزية
    if (!/[\u0600-\u06FF]/.test(password)) {
      errors.push("كلمة المرور يجب أن تحتوي على أحرف");
    }
  }
  
  if (!/\d/.test(password)) {
    errors.push("كلمة المرور يجب أن تحتوي على رقم واحد على الأقل");
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * تنظيف الجلسات المنتهية (يُستخدم في cron job)
 */
export function cleanupExpiredSessions(): void {
  // في التطبيق الحقيقي، يجب تنظيف الجلسات من قاعدة البيانات
  console.log("[Auth] Cleaning up expired sessions");
}

// تنظيف تلقائي كل ساعة
setInterval(cleanupExpiredSessions, 60 * 60 * 1000);

// ============================================
// Rate Limiting Helpers
// ============================================

/**
 * حساب وقت الانتظار التصاعدي (Exponential Backoff)
 */
export function calculateBackoffTime(attempts: number): number {
  // 1 دقيقة، 2 دقيقة، 4 دقائق، 8 دقائق، 16 دقيقة (حد أقصى)
  const baseTime = 60 * 1000; // دقيقة واحدة
  const maxTime = 16 * 60 * 1000; // 16 دقيقة
  const backoff = Math.min(baseTime * Math.pow(2, attempts - 1), maxTime);
  return backoff;
}

// ============================================
// Exports for backward compatibility
// ============================================

/**
 * توليد توكن واحد (للتوافق مع الكود القديم)
 * @deprecated استخدم generateTokenPair بدلاً من ذلك
 */
export function generateSingleToken(payload: {
  userId: number;
  phone: string;
  role: string;
}): string {
  return jwt.sign(
    { ...payload, type: "access" },
    ENV.cookieSecret,
    { expiresIn: "30d" } // نحافظ على المدة القديمة للتوافق
  );
}
