/**
 * نظام Idempotency Keys - منصة محفل
 * منع تكرار العمليات الحساسة (الحجز، الدفع)
 */

import { getDb } from "./db";
import { idempotencyKeys } from "../drizzle/schema";
import { eq, and, lt } from "drizzle-orm";
import crypto from "crypto";

// مدة صلاحية المفتاح (24 ساعة)
const KEY_EXPIRY_HOURS = 24;

/**
 * واجهة نتيجة التحقق
 */
export interface IdempotencyResult {
  isNew: boolean;
  cachedResponse?: {
    status: number;
    body: any;
  };
}

/**
 * حساب hash للطلب
 */
function hashRequest(body: any): string {
  const normalized = JSON.stringify(body, Object.keys(body).sort());
  return crypto.createHash("sha256").update(normalized).digest("hex");
}

/**
 * التحقق من مفتاح Idempotency
 * يُستخدم قبل تنفيذ العمليات الحساسة
 */
export async function checkIdempotencyKey(params: {
  key: string;
  userId: number;
  endpoint: string;
  requestBody: any;
}): Promise<IdempotencyResult> {
  const db = await getDb();
  if (!db) return { isNew: true };

  const requestHash = hashRequest(params.requestBody);

  // البحث عن مفتاح موجود
  const [existing] = await db
    .select()
    .from(idempotencyKeys)
    .where(
      and(
        eq(idempotencyKeys.key, params.key),
        eq(idempotencyKeys.userId, params.userId)
      )
    )
    .limit(1);

  if (existing) {
    // التحقق من انتهاء الصلاحية
    if (new Date(existing.expiresAt) < new Date()) {
      // المفتاح منتهي، حذفه والسماح بطلب جديد
      await db
        .delete(idempotencyKeys)
        .where(eq(idempotencyKeys.id, existing.id));
      return { isNew: true };
    }

    // التحقق من تطابق الطلب
    if (existing.requestHash !== requestHash) {
      throw new Error(
        "Idempotency key already used with different request body"
      );
    }

    // إرجاع النتيجة المخزنة إذا وجدت
    if (existing.responseStatus && existing.responseBody) {
      return {
        isNew: false,
        cachedResponse: {
          status: existing.responseStatus,
          body: JSON.parse(existing.responseBody),
        },
      };
    }

    // الطلب قيد التنفيذ (لم يكتمل بعد)
    return { isNew: false };
  }

  // إنشاء مفتاح جديد
  const expiresAt = new Date(Date.now() + KEY_EXPIRY_HOURS * 60 * 60 * 1000);

  await db.insert(idempotencyKeys).values({
    key: params.key,
    userId: params.userId,
    endpoint: params.endpoint,
    requestHash,
    expiresAt,
  });

  return { isNew: true };
}

/**
 * تخزين نتيجة العملية
 * يُستخدم بعد اكتمال العملية بنجاح أو فشل
 */
export async function storeIdempotencyResult(params: {
  key: string;
  userId: number;
  status: number;
  body: any;
}): Promise<void> {
  const db = await getDb();
  if (!db) return;

  await db
    .update(idempotencyKeys)
    .set({
      responseStatus: params.status,
      responseBody: JSON.stringify(params.body),
    })
    .where(
      and(
        eq(idempotencyKeys.key, params.key),
        eq(idempotencyKeys.userId, params.userId)
      )
    );
}

/**
 * تنظيف المفاتيح المنتهية
 * يُستخدم في cron job يومي
 */
export async function cleanupExpiredKeys(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;

  const result = await db
    .delete(idempotencyKeys)
    .where(lt(idempotencyKeys.expiresAt, new Date()));

  return (result as any).affectedRows || 0;
}

/**
 * Middleware للتحقق من Idempotency
 */
export function idempotencyMiddleware(endpoint: string) {
  return async (req: any, res: any, next: any) => {
    const idempotencyKey = req.headers["idempotency-key"];

    // إذا لم يوجد مفتاح، السماح بالطلب
    if (!idempotencyKey) {
      return next();
    }

    const userId = req.user?.id || req.apiKeyUserId;
    if (!userId) {
      return res.status(401).json({
        error: "Authentication required for idempotent requests",
        code: "UNAUTHORIZED",
      });
    }

    try {
      const result = await checkIdempotencyKey({
        key: idempotencyKey,
        userId,
        endpoint,
        requestBody: req.body,
      });

      if (!result.isNew && result.cachedResponse) {
        // إرجاع النتيجة المخزنة
        return res
          .status(result.cachedResponse.status)
          .json(result.cachedResponse.body);
      }

      if (!result.isNew) {
        // الطلب قيد التنفيذ
        return res.status(409).json({
          error: "Request is still being processed",
          code: "CONFLICT",
        });
      }

      // تخزين معلومات المفتاح للاستخدام لاحقاً
      req.idempotencyKey = idempotencyKey;
      req.idempotencyUserId = userId;

      // تعديل res.json لتخزين النتيجة
      const originalJson = res.json.bind(res);
      res.json = async (body: any) => {
        await storeIdempotencyResult({
          key: idempotencyKey,
          userId,
          status: res.statusCode,
          body,
        });
        return originalJson(body);
      };

      next();
    } catch (error: any) {
      return res.status(422).json({
        error: error.message,
        code: "IDEMPOTENCY_ERROR",
      });
    }
  };
}

/**
 * Helper لإنشاء مفتاح Idempotency فريد
 */
export function generateIdempotencyKey(): string {
  return `idem_${Date.now()}_${crypto.randomBytes(16).toString("hex")}`;
}

/**
 * Wrapper للعمليات الحساسة مع Idempotency
 */
export async function withIdempotency<T>(params: {
  key: string;
  userId: number;
  endpoint: string;
  requestBody: any;
  operation: () => Promise<T>;
}): Promise<{ result: T; fromCache: boolean }> {
  const check = await checkIdempotencyKey({
    key: params.key,
    userId: params.userId,
    endpoint: params.endpoint,
    requestBody: params.requestBody,
  });

  if (!check.isNew && check.cachedResponse) {
    return {
      result: check.cachedResponse.body as T,
      fromCache: true,
    };
  }

  if (!check.isNew) {
    throw new Error("Operation is still being processed");
  }

  try {
    const result = await params.operation();

    await storeIdempotencyResult({
      key: params.key,
      userId: params.userId,
      status: 200,
      body: result,
    });

    return { result, fromCache: false };
  } catch (error: any) {
    await storeIdempotencyResult({
      key: params.key,
      userId: params.userId,
      status: 500,
      body: { error: error.message },
    });
    throw error;
  }
}
