/**
 * نظام API Keys - منصة محفل
 * إدارة مفاتيح التكامل مع صلاحيات Scopes
 */

import { getDb } from "./db";
import { apiKeys } from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";
import crypto from "crypto";

// الصلاحيات المتاحة
export type ApiScope = 
  | "read:bookings"
  | "write:bookings"
  | "read:services"
  | "read:invoices"
  | "read:tasks"
  | "write:tasks"
  | "read:notifications"
  | "webhooks:manage"
  | "admin:all";

// واجهة مفتاح API
export interface ApiKeyInfo {
  id: number;
  name: string;
  keyPrefix: string;
  scopes: ApiScope[];
  lastUsedAt: Date | null;
  expiresAt: Date | null;
  isActive: boolean;
  createdAt: Date;
}

/**
 * توليد مفتاح API آمن
 */
function generateApiKey(): { key: string; hash: string; prefix: string } {
  // توليد مفتاح عشوائي 32 بايت
  const keyBytes = crypto.randomBytes(32);
  const key = `mahfal_${keyBytes.toString("base64url")}`;
  
  // حساب hash للتخزين
  const hash = crypto.createHash("sha256").update(key).digest("hex");
  
  // أول 8 أحرف للعرض
  const prefix = key.substring(0, 12);
  
  return { key, hash, prefix };
}

/**
 * التحقق من صحة مفتاح API
 */
export async function validateApiKey(key: string): Promise<{
  valid: boolean;
  userId?: number;
  scopes?: ApiScope[];
  error?: string;
}> {
  const db = await getDb();
  if (!db) return { valid: false, error: "Database connection failed" };

  // حساب hash المفتاح
  const keyHash = crypto.createHash("sha256").update(key).digest("hex");

  // البحث عن المفتاح
  const [apiKey] = await db
    .select()
    .from(apiKeys)
    .where(
      and(
        eq(apiKeys.keyHash, keyHash),
        eq(apiKeys.isActive, true)
      )
    )
    .limit(1);

  if (!apiKey) {
    return { valid: false, error: "Invalid API key" };
  }

  // التحقق من انتهاء الصلاحية
  if (apiKey.expiresAt && new Date(apiKey.expiresAt) < new Date()) {
    return { valid: false, error: "API key expired" };
  }

  // تحديث آخر استخدام
  await db
    .update(apiKeys)
    .set({ lastUsedAt: new Date() })
    .where(eq(apiKeys.id, apiKey.id));

  const scopes = JSON.parse(apiKey.scopes || "[]") as ApiScope[];

  return {
    valid: true,
    userId: apiKey.userId,
    scopes,
  };
}

/**
 * التحقق من صلاحية معينة
 */
export function hasScope(userScopes: ApiScope[], requiredScope: ApiScope): boolean {
  // admin:all يملك كل الصلاحيات
  if (userScopes.includes("admin:all")) return true;
  return userScopes.includes(requiredScope);
}

/**
 * إنشاء مفتاح API جديد
 */
export async function createApiKey(params: {
  userId: number;
  name: string;
  scopes: ApiScope[];
  expiresInDays?: number;
}): Promise<{ id: number; key: string } | null> {
  const db = await getDb();
  if (!db) return null;

  const { key, hash, prefix } = generateApiKey();

  const expiresAt = params.expiresInDays
    ? new Date(Date.now() + params.expiresInDays * 24 * 60 * 60 * 1000)
    : null;

  const [result] = await db.insert(apiKeys).values({
    userId: params.userId,
    name: params.name,
    keyHash: hash,
    keyPrefix: prefix,
    scopes: JSON.stringify(params.scopes),
    expiresAt,
    isActive: true,
  });

  return { id: (result as any).insertId, key };
}

/**
 * جلب مفاتيح API للمستخدم
 */
export async function getUserApiKeys(userId: number): Promise<ApiKeyInfo[]> {
  const db = await getDb();
  if (!db) return [];

  const keys = await db
    .select()
    .from(apiKeys)
    .where(eq(apiKeys.userId, userId))
    .orderBy(desc(apiKeys.createdAt));

  return keys.map(k => ({
    id: k.id,
    name: k.name,
    keyPrefix: k.keyPrefix,
    scopes: JSON.parse(k.scopes || "[]") as ApiScope[],
    lastUsedAt: k.lastUsedAt,
    expiresAt: k.expiresAt,
    isActive: k.isActive,
    createdAt: k.createdAt,
  }));
}

/**
 * إلغاء مفتاح API
 */
export async function revokeApiKey(keyId: number, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  await db
    .update(apiKeys)
    .set({ isActive: false })
    .where(
      and(
        eq(apiKeys.id, keyId),
        eq(apiKeys.userId, userId)
      )
    );

  return true;
}

/**
 * تجديد مفتاح API
 */
export async function regenerateApiKey(keyId: number, userId: number): Promise<{ key: string } | null> {
  const db = await getDb();
  if (!db) return null;

  // التحقق من ملكية المفتاح
  const [existingKey] = await db
    .select()
    .from(apiKeys)
    .where(
      and(
        eq(apiKeys.id, keyId),
        eq(apiKeys.userId, userId)
      )
    )
    .limit(1);

  if (!existingKey) return null;

  // توليد مفتاح جديد
  const { key, hash, prefix } = generateApiKey();

  await db
    .update(apiKeys)
    .set({
      keyHash: hash,
      keyPrefix: prefix,
    })
    .where(eq(apiKeys.id, keyId));

  return { key };
}

/**
 * Middleware للتحقق من API Key
 */
export function apiKeyMiddleware(requiredScopes: ApiScope[] = []) {
  return async (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "Missing or invalid Authorization header",
        code: "UNAUTHORIZED",
      });
    }

    const apiKey = authHeader.substring(7);
    const validation = await validateApiKey(apiKey);

    if (!validation.valid) {
      return res.status(401).json({
        error: validation.error,
        code: "INVALID_API_KEY",
      });
    }

    // التحقق من الصلاحيات
    for (const scope of requiredScopes) {
      if (!hasScope(validation.scopes!, scope)) {
        return res.status(403).json({
          error: `Missing required scope: ${scope}`,
          code: "FORBIDDEN",
        });
      }
    }

    // إضافة معلومات المستخدم للطلب
    req.apiKeyUserId = validation.userId;
    req.apiKeyScopes = validation.scopes;

    next();
  };
}

// قائمة الصلاحيات المتاحة مع الوصف
export const AVAILABLE_SCOPES: { scope: ApiScope; description: string }[] = [
  { scope: "read:bookings", description: "قراءة الحجوزات" },
  { scope: "write:bookings", description: "إنشاء وتعديل الحجوزات" },
  { scope: "read:services", description: "قراءة الخدمات" },
  { scope: "read:invoices", description: "قراءة الفواتير" },
  { scope: "read:tasks", description: "قراءة المهام" },
  { scope: "write:tasks", description: "تعديل المهام" },
  { scope: "read:notifications", description: "قراءة الإشعارات" },
  { scope: "webhooks:manage", description: "إدارة Webhooks" },
  { scope: "admin:all", description: "جميع الصلاحيات (للمسؤولين)" },
];
