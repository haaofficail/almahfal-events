/**
 * نظام Audit Log - منصة محفل
 * تسجيل جميع التغييرات المهمة للتدقيق والمراجعة
 */

import { getDb } from "./db";
import { auditLogs } from "../drizzle/schema";
import { eq, and, desc, gte, lte, like, or } from "drizzle-orm";

// أنواع الإجراءات
export type AuditAction =
  | "create"
  | "update"
  | "delete"
  | "login"
  | "logout"
  | "login_failed"
  | "password_change"
  | "role_change"
  | "permission_grant"
  | "permission_revoke"
  | "api_key_create"
  | "api_key_revoke"
  | "payment_process"
  | "payment_refund"
  | "booking_confirm"
  | "booking_reject"
  | "booking_cancel"
  | "export_data"
  | "import_data";

// أنواع الموارد
export type AuditResource =
  | "user"
  | "booking"
  | "service"
  | "invoice"
  | "payment"
  | "task"
  | "notification"
  | "api_key"
  | "webhook"
  | "setting"
  | "role"
  | "permission";

// واجهة سجل التدقيق
export interface AuditLogEntry {
  id: number;
  userId: number | null;
  userRole: string | null;
  userIp: string | null;
  userAgent: string | null;
  action: AuditAction;
  resource: AuditResource;
  resourceId: number | null;
  previousValue: any;
  newValue: any;
  metadata: any;
  success: boolean;
  errorMessage: string | null;
  createdAt: Date;
}

/**
 * تسجيل إجراء في سجل التدقيق
 */
export async function logAudit(params: {
  userId?: number | null;
  userRole?: string;
  userIp?: string;
  userAgent?: string;
  action: AuditAction;
  resource: AuditResource;
  resourceId?: number;
  previousValue?: any;
  newValue?: any;
  metadata?: any;
  success?: boolean;
  errorMessage?: string;
}): Promise<number | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const [result] = await db.insert(auditLogs).values({
      userId: params.userId ?? null,
      userRole: params.userRole ?? null,
      userIp: params.userIp ?? null,
      userAgent: params.userAgent ?? null,
      action: params.action,
      resource: params.resource,
      resourceId: params.resourceId ?? null,
      previousValue: params.previousValue
        ? JSON.stringify(params.previousValue)
        : null,
      newValue: params.newValue ? JSON.stringify(params.newValue) : null,
      metadata: params.metadata ? JSON.stringify(params.metadata) : null,
      success: params.success ?? true,
      errorMessage: params.errorMessage ?? null,
    });

    return (result as any).insertId;
  } catch (error) {
    console.error("[AuditLog] Failed to log:", error);
    return null;
  }
}

/**
 * جلب سجلات التدقيق مع فلترة
 */
export async function getAuditLogs(params: {
  userId?: number;
  action?: AuditAction;
  resource?: AuditResource;
  resourceId?: number;
  startDate?: Date;
  endDate?: Date;
  success?: boolean;
  limit?: number;
  offset?: number;
}): Promise<{ logs: AuditLogEntry[]; total: number }> {
  const db = await getDb();
  if (!db) return { logs: [], total: 0 };

  const conditions: any[] = [];

  if (params.userId) {
    conditions.push(eq(auditLogs.userId, params.userId));
  }
  if (params.action) {
    conditions.push(eq(auditLogs.action, params.action));
  }
  if (params.resource) {
    conditions.push(eq(auditLogs.resource, params.resource));
  }
  if (params.resourceId) {
    conditions.push(eq(auditLogs.resourceId, params.resourceId));
  }
  if (params.startDate) {
    conditions.push(gte(auditLogs.createdAt, params.startDate));
  }
  if (params.endDate) {
    conditions.push(lte(auditLogs.createdAt, params.endDate));
  }
  if (params.success !== undefined) {
    conditions.push(eq(auditLogs.success, params.success));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const logs = await db
    .select()
    .from(auditLogs)
    .where(whereClause)
    .orderBy(desc(auditLogs.createdAt))
    .limit(params.limit || 50)
    .offset(params.offset || 0);

  // حساب الإجمالي
  const countResult = await db
    .select()
    .from(auditLogs)
    .where(whereClause);

  return {
    logs: logs.map((log) => ({
      ...log,
      action: log.action as AuditAction,
      resource: log.resource as AuditResource,
      previousValue: log.previousValue
        ? JSON.parse(log.previousValue)
        : null,
      newValue: log.newValue ? JSON.parse(log.newValue) : null,
      metadata: log.metadata ? JSON.parse(log.metadata) : null,
    })),
    total: countResult.length,
  };
}

/**
 * جلب سجل تدقيق مورد معين
 */
export async function getResourceAuditTrail(
  resource: AuditResource,
  resourceId: number,
  limit: number = 50
): Promise<AuditLogEntry[]> {
  const db = await getDb();
  if (!db) return [];

  const logs = await db
    .select()
    .from(auditLogs)
    .where(
      and(
        eq(auditLogs.resource, resource),
        eq(auditLogs.resourceId, resourceId)
      )
    )
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit);

  return logs.map((log) => ({
    ...log,
    action: log.action as AuditAction,
    resource: log.resource as AuditResource,
    previousValue: log.previousValue
      ? JSON.parse(log.previousValue)
      : null,
    newValue: log.newValue ? JSON.parse(log.newValue) : null,
    metadata: log.metadata ? JSON.parse(log.metadata) : null,
  }));
}

/**
 * جلب محاولات تسجيل الدخول الفاشلة
 */
export async function getFailedLoginAttempts(
  userId?: number,
  ip?: string,
  since?: Date
): Promise<number> {
  const db = await getDb();
  if (!db) return 0;

  const conditions: any[] = [eq(auditLogs.action, "login_failed")];

  if (userId) {
    conditions.push(eq(auditLogs.userId, userId));
  }
  if (ip) {
    conditions.push(eq(auditLogs.userIp, ip));
  }
  if (since) {
    conditions.push(gte(auditLogs.createdAt, since));
  }

  const result = await db
    .select()
    .from(auditLogs)
    .where(and(...conditions));

  return result.length;
}

// ===== Helper functions للاستخدام المباشر =====

/**
 * تسجيل إنشاء مورد
 */
export async function logCreate(
  resource: AuditResource,
  resourceId: number,
  newValue: any,
  context: { userId?: number; userRole?: string; userIp?: string; userAgent?: string }
): Promise<void> {
  await logAudit({
    ...context,
    action: "create",
    resource,
    resourceId,
    newValue,
  });
}

/**
 * تسجيل تحديث مورد
 */
export async function logUpdate(
  resource: AuditResource,
  resourceId: number,
  previousValue: any,
  newValue: any,
  context: { userId?: number; userRole?: string; userIp?: string; userAgent?: string }
): Promise<void> {
  await logAudit({
    ...context,
    action: "update",
    resource,
    resourceId,
    previousValue,
    newValue,
  });
}

/**
 * تسجيل حذف مورد
 */
export async function logDelete(
  resource: AuditResource,
  resourceId: number,
  previousValue: any,
  context: { userId?: number; userRole?: string; userIp?: string; userAgent?: string }
): Promise<void> {
  await logAudit({
    ...context,
    action: "delete",
    resource,
    resourceId,
    previousValue,
  });
}

/**
 * تسجيل تسجيل دخول ناجح
 */
export async function logLogin(
  userId: number,
  context: { userIp?: string; userAgent?: string }
): Promise<void> {
  await logAudit({
    userId,
    action: "login",
    resource: "user",
    resourceId: userId,
    ...context,
  });
}

/**
 * تسجيل محاولة تسجيل دخول فاشلة
 */
export async function logLoginFailed(
  identifier: string,
  reason: string,
  context: { userIp?: string; userAgent?: string }
): Promise<void> {
  await logAudit({
    action: "login_failed",
    resource: "user",
    metadata: { identifier, reason },
    success: false,
    errorMessage: reason,
    ...context,
  });
}

/**
 * تسجيل تغيير صلاحية
 */
export async function logRoleChange(
  userId: number,
  previousRole: string,
  newRole: string,
  context: { userId?: number; userRole?: string; userIp?: string; userAgent?: string }
): Promise<void> {
  await logAudit({
    ...context,
    action: "role_change",
    resource: "user",
    resourceId: userId,
    previousValue: { role: previousRole },
    newValue: { role: newRole },
  });
}

/**
 * تسجيل عملية دفع
 */
export async function logPayment(
  bookingId: number,
  amount: number,
  status: string,
  context: { userId?: number; userRole?: string; userIp?: string; userAgent?: string }
): Promise<void> {
  await logAudit({
    ...context,
    action: "payment_process",
    resource: "payment",
    resourceId: bookingId,
    newValue: { amount, status },
  });
}

/**
 * Middleware لتسجيل الطلبات تلقائياً
 */
export function auditMiddleware() {
  return async (req: any, res: any, next: any) => {
    // تخزين معلومات الطلب
    req.auditContext = {
      userId: req.user?.id,
      userRole: req.user?.role,
      userIp: req.ip || req.headers["x-forwarded-for"] || req.connection?.remoteAddress,
      userAgent: req.headers["user-agent"],
    };

    next();
  };
}

// وصف الإجراءات بالعربية
export const ACTION_DESCRIPTIONS: Record<AuditAction, string> = {
  create: "إنشاء",
  update: "تحديث",
  delete: "حذف",
  login: "تسجيل دخول",
  logout: "تسجيل خروج",
  login_failed: "فشل تسجيل الدخول",
  password_change: "تغيير كلمة المرور",
  role_change: "تغيير الصلاحية",
  permission_grant: "منح صلاحية",
  permission_revoke: "سحب صلاحية",
  api_key_create: "إنشاء مفتاح API",
  api_key_revoke: "إلغاء مفتاح API",
  payment_process: "معالجة دفع",
  payment_refund: "استرداد مبلغ",
  booking_confirm: "تأكيد حجز",
  booking_reject: "رفض حجز",
  booking_cancel: "إلغاء حجز",
  export_data: "تصدير بيانات",
  import_data: "استيراد بيانات",
};

// وصف الموارد بالعربية
export const RESOURCE_DESCRIPTIONS: Record<AuditResource, string> = {
  user: "مستخدم",
  booking: "حجز",
  service: "خدمة",
  invoice: "فاتورة",
  payment: "دفعة",
  task: "مهمة",
  notification: "إشعار",
  api_key: "مفتاح API",
  webhook: "Webhook",
  setting: "إعداد",
  role: "صلاحية",
  permission: "إذن",
};
