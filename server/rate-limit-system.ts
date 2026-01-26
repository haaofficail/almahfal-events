/**
 * نظام Rate Limiting - منصة محفل
 * تحديد معدل الطلبات لمنع الإساءة
 */

import { getDb } from "./db";
import { rateLimitLogs } from "../drizzle/schema";
import { eq, and, gte, lte } from "drizzle-orm";

// إعدادات Rate Limiting لكل نوع
export interface RateLimitConfig {
  windowMs: number; // مدة النافذة بالميلي ثانية
  maxRequests: number; // الحد الأقصى للطلبات
  message: string; // رسالة الخطأ
}

// الإعدادات الافتراضية
export const RATE_LIMITS: Record<string, RateLimitConfig> = {
  // OTP - صارم جداً
  otp_send: {
    windowMs: 60 * 1000, // دقيقة واحدة
    maxRequests: 3,
    message: "تم تجاوز الحد الأقصى لإرسال رمز التحقق. حاول بعد دقيقة.",
  },
  otp_verify: {
    windowMs: 60 * 1000,
    maxRequests: 5,
    message: "تم تجاوز الحد الأقصى لمحاولات التحقق. حاول بعد دقيقة.",
  },

  // تسجيل الدخول
  login: {
    windowMs: 15 * 60 * 1000, // 15 دقيقة
    maxRequests: 10,
    message: "تم تجاوز الحد الأقصى لمحاولات تسجيل الدخول. حاول بعد 15 دقيقة.",
  },

  // API العام
  api_general: {
    windowMs: 60 * 1000, // دقيقة واحدة
    maxRequests: 100,
    message: "تم تجاوز الحد الأقصى للطلبات. حاول بعد دقيقة.",
  },

  // API الكتابة
  api_write: {
    windowMs: 60 * 1000,
    maxRequests: 30,
    message: "تم تجاوز الحد الأقصى لعمليات الكتابة. حاول بعد دقيقة.",
  },

  // إنشاء الحجوزات
  booking_create: {
    windowMs: 60 * 60 * 1000, // ساعة واحدة
    maxRequests: 10,
    message: "تم تجاوز الحد الأقصى لإنشاء الحجوزات. حاول بعد ساعة.",
  },

  // Webhooks
  webhook_create: {
    windowMs: 60 * 60 * 1000,
    maxRequests: 5,
    message: "تم تجاوز الحد الأقصى لإنشاء Webhooks. حاول بعد ساعة.",
  },
};

// ذاكرة مؤقتة للطلبات (للأداء)
const memoryStore = new Map<string, { count: number; windowStart: number }>();

/**
 * التحقق من Rate Limit
 */
export async function checkRateLimit(params: {
  identifier: string; // IP أو userId
  endpoint: string;
  config?: RateLimitConfig;
}): Promise<{
  allowed: boolean;
  remaining: number;
  resetAt: Date;
  retryAfter?: number;
}> {
  const config = params.config || RATE_LIMITS[params.endpoint] || RATE_LIMITS.api_general;
  const key = `${params.identifier}:${params.endpoint}`;
  const now = Date.now();

  // التحقق من الذاكرة المؤقتة أولاً
  let record = memoryStore.get(key);

  if (record) {
    // التحقق من انتهاء النافذة
    if (now - record.windowStart > config.windowMs) {
      // نافذة جديدة
      record = { count: 1, windowStart: now };
      memoryStore.set(key, record);
    } else {
      // زيادة العداد
      record.count++;
    }
  } else {
    // سجل جديد
    record = { count: 1, windowStart: now };
    memoryStore.set(key, record);
  }

  const resetAt = new Date(record.windowStart + config.windowMs);
  const remaining = Math.max(0, config.maxRequests - record.count);
  const allowed = record.count <= config.maxRequests;

  // تسجيل في قاعدة البيانات إذا تم الحظر
  if (!allowed) {
    await logRateLimitViolation(params.identifier, params.endpoint, record.count);
  }

  return {
    allowed,
    remaining,
    resetAt,
    retryAfter: allowed ? undefined : Math.ceil((resetAt.getTime() - now) / 1000),
  };
}

/**
 * تسجيل انتهاك Rate Limit
 */
async function logRateLimitViolation(
  identifier: string,
  endpoint: string,
  requestCount: number
): Promise<void> {
  const db = await getDb();
  if (!db) return;

  const now = new Date();
  const config = RATE_LIMITS[endpoint] || RATE_LIMITS.api_general;

  try {
    await db.insert(rateLimitLogs).values({
      identifier,
      endpoint,
      requestCount,
      windowStart: new Date(now.getTime() - config.windowMs),
      windowEnd: now,
      blocked: true,
    });
  } catch (error) {
    console.error("[RateLimit] Failed to log violation:", error);
  }
}

/**
 * إعادة تعيين Rate Limit لمستخدم/IP
 */
export function resetRateLimit(identifier: string, endpoint?: string): void {
  if (endpoint) {
    memoryStore.delete(`${identifier}:${endpoint}`);
  } else {
    // حذف جميع السجلات للمعرف
    Array.from(memoryStore.keys()).forEach(key => {
      if (key.startsWith(`${identifier}:`)) {
        memoryStore.delete(key);
      }
    });
  }
}

/**
 * جلب إحصائيات Rate Limiting
 */
export async function getRateLimitStats(params: {
  identifier?: string;
  endpoint?: string;
  startDate?: Date;
  endDate?: Date;
}): Promise<{
  totalViolations: number;
  byEndpoint: Record<string, number>;
  topOffenders: { identifier: string; count: number }[];
}> {
  const db = await getDb();
  if (!db) return { totalViolations: 0, byEndpoint: {}, topOffenders: [] };

  const conditions: any[] = [eq(rateLimitLogs.blocked, true)];

  if (params.identifier) {
    conditions.push(eq(rateLimitLogs.identifier, params.identifier));
  }
  if (params.endpoint) {
    conditions.push(eq(rateLimitLogs.endpoint, params.endpoint));
  }
  if (params.startDate) {
    conditions.push(gte(rateLimitLogs.createdAt, params.startDate));
  }
  if (params.endDate) {
    conditions.push(lte(rateLimitLogs.createdAt, params.endDate));
  }

  const logs = await db
    .select()
    .from(rateLimitLogs)
    .where(and(...conditions));

  // تجميع الإحصائيات
  const byEndpoint: Record<string, number> = {};
  const byIdentifier: Record<string, number> = {};

  for (const log of logs) {
    byEndpoint[log.endpoint] = (byEndpoint[log.endpoint] || 0) + 1;
    byIdentifier[log.identifier] = (byIdentifier[log.identifier] || 0) + 1;
  }

  // أكثر المخالفين
  const topOffenders = Object.entries(byIdentifier)
    .map(([identifier, count]) => ({ identifier, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  return {
    totalViolations: logs.length,
    byEndpoint,
    topOffenders,
  };
}

/**
 * Middleware للتحقق من Rate Limit
 */
export function rateLimitMiddleware(endpoint: string, config?: RateLimitConfig) {
  return async (req: any, res: any, next: any) => {
    // تحديد المعرف (userId أو IP)
    const identifier =
      req.user?.id?.toString() ||
      req.apiKeyUserId?.toString() ||
      req.ip ||
      req.headers["x-forwarded-for"] ||
      req.connection?.remoteAddress ||
      "unknown";

    const result = await checkRateLimit({
      identifier,
      endpoint,
      config,
    });

    // إضافة headers للاستجابة
    res.setHeader("X-RateLimit-Limit", config?.maxRequests || RATE_LIMITS[endpoint]?.maxRequests || 100);
    res.setHeader("X-RateLimit-Remaining", result.remaining);
    res.setHeader("X-RateLimit-Reset", result.resetAt.toISOString());

    if (!result.allowed) {
      res.setHeader("Retry-After", result.retryAfter);
      return res.status(429).json({
        error: config?.message || RATE_LIMITS[endpoint]?.message || "Too many requests",
        code: "RATE_LIMIT_EXCEEDED",
        retryAfter: result.retryAfter,
        resetAt: result.resetAt.toISOString(),
      });
    }

    next();
  };
}

/**
 * تنظيف الذاكرة المؤقتة (يُستخدم في cron job)
 */
export function cleanupMemoryStore(): number {
  const now = Date.now();
  let cleaned = 0;

  Array.from(memoryStore.entries()).forEach(([key, record]) => {
    // حذف السجلات القديمة (أكثر من ساعة)
    if (now - record.windowStart > 60 * 60 * 1000) {
      memoryStore.delete(key);
      cleaned++;
    }
  });

  return cleaned;
}

// تنظيف تلقائي كل 10 دقائق
setInterval(cleanupMemoryStore, 10 * 60 * 1000);
