/**
 * نظام Monitoring + Error Tracking - منصة محفل
 * مراقبة صحة النظام وتتبع الأخطاء
 */
import { getDb } from "./db";

// مستويات السجل
export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";

// واجهة سجل
export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: string;
  data?: any;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
  requestId?: string;
  userId?: number;
  duration?: number;
}

// ذاكرة مؤقتة للسجلات الأخيرة
const recentLogs: LogEntry[] = [];
const MAX_RECENT_LOGS = 1000;

// عدادات الأخطاء
const errorCounts: Record<string, { count: number; lastOccurred: Date }> = {};

// مقاييس الأداء
const performanceMetrics: {
  requests: { count: number; totalDuration: number };
  errors: { count: number; byType: Record<string, number> };
  database: { queries: number; totalDuration: number };
} = {
  requests: { count: 0, totalDuration: 0 },
  errors: { count: 0, byType: {} },
  database: { queries: 0, totalDuration: 0 },
};

/**
 * تسجيل رسالة
 */
export function log(
  level: LogLevel,
  message: string,
  options?: {
    context?: string;
    data?: any;
    error?: Error;
    requestId?: string;
    userId?: number;
    duration?: number;
  }
): void {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    context: options?.context,
    data: options?.data,
    requestId: options?.requestId,
    userId: options?.userId,
    duration: options?.duration,
  };

  if (options?.error) {
    entry.error = {
      name: options.error.name,
      message: options.error.message,
      stack: options.error.stack,
    };

    // تحديث عداد الأخطاء
    const errorKey = `${options.error.name}:${options.error.message.substring(0, 50)}`;
    if (!errorCounts[errorKey]) {
      errorCounts[errorKey] = { count: 0, lastOccurred: new Date() };
    }
    errorCounts[errorKey].count++;
    errorCounts[errorKey].lastOccurred = new Date();

    // تحديث مقاييس الأخطاء
    performanceMetrics.errors.count++;
    performanceMetrics.errors.byType[options.error.name] =
      (performanceMetrics.errors.byType[options.error.name] || 0) + 1;
  }

  // إضافة للذاكرة المؤقتة
  recentLogs.push(entry);
  if (recentLogs.length > MAX_RECENT_LOGS) {
    recentLogs.shift();
  }

  // طباعة للـ console
  const prefix = `[${entry.timestamp}] [${level.toUpperCase()}]`;
  const contextStr = entry.context ? ` [${entry.context}]` : "";

  switch (level) {
    case "debug":
      console.debug(`${prefix}${contextStr} ${message}`, entry.data || "");
      break;
    case "info":
      console.info(`${prefix}${contextStr} ${message}`, entry.data || "");
      break;
    case "warn":
      console.warn(`${prefix}${contextStr} ${message}`, entry.data || "");
      break;
    case "error":
    case "fatal":
      console.error(`${prefix}${contextStr} ${message}`, entry.error || entry.data || "");
      break;
  }
}

// Helper functions
export const logger = {
  debug: (message: string, options?: Parameters<typeof log>[2]) =>
    log("debug", message, options),
  info: (message: string, options?: Parameters<typeof log>[2]) =>
    log("info", message, options),
  warn: (message: string, options?: Parameters<typeof log>[2]) =>
    log("warn", message, options),
  error: (message: string, options?: Parameters<typeof log>[2]) =>
    log("error", message, options),
  fatal: (message: string, options?: Parameters<typeof log>[2]) =>
    log("fatal", message, options),
};

/**
 * تسجيل طلب HTTP
 */
export function logRequest(params: {
  method: string;
  path: string;
  statusCode: number;
  duration: number;
  userId?: number;
  requestId?: string;
  error?: Error;
}): void {
  performanceMetrics.requests.count++;
  performanceMetrics.requests.totalDuration += params.duration;

  const level: LogLevel =
    params.statusCode >= 500
      ? "error"
      : params.statusCode >= 400
      ? "warn"
      : "info";

  log(level, `${params.method} ${params.path} ${params.statusCode}`, {
    context: "HTTP",
    duration: params.duration,
    userId: params.userId,
    requestId: params.requestId,
    error: params.error,
    data: {
      method: params.method,
      path: params.path,
      statusCode: params.statusCode,
    },
  });
}

/**
 * تسجيل استعلام قاعدة البيانات
 */
export function logDatabaseQuery(params: {
  query: string;
  duration: number;
  success: boolean;
  error?: Error;
}): void {
  performanceMetrics.database.queries++;
  performanceMetrics.database.totalDuration += params.duration;

  if (!params.success) {
    log("error", `Database query failed: ${params.query.substring(0, 100)}`, {
      context: "Database",
      duration: params.duration,
      error: params.error,
    });
  } else if (params.duration > 1000) {
    // تحذير للاستعلامات البطيئة
    log("warn", `Slow query (${params.duration}ms): ${params.query.substring(0, 100)}`, {
      context: "Database",
      duration: params.duration,
    });
  }
}

/**
 * جلب السجلات الأخيرة
 */
export function getRecentLogs(params?: {
  level?: LogLevel;
  context?: string;
  limit?: number;
}): LogEntry[] {
  let logs = [...recentLogs];

  if (params?.level) {
    const levels: LogLevel[] = ["debug", "info", "warn", "error", "fatal"];
    const minIndex = levels.indexOf(params.level);
    logs = logs.filter((l) => levels.indexOf(l.level) >= minIndex);
  }

  if (params?.context) {
    logs = logs.filter((l) => l.context === params.context);
  }

  return logs.slice(-(params?.limit || 100)).reverse();
}

/**
 * جلب الأخطاء المتكررة
 */
export function getFrequentErrors(limit: number = 10): {
  error: string;
  count: number;
  lastOccurred: Date;
}[] {
  return Object.entries(errorCounts)
    .map(([error, data]) => ({
      error,
      count: data.count,
      lastOccurred: data.lastOccurred,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

/**
 * جلب مقاييس الأداء
 */
export function getPerformanceMetrics(): {
  requests: {
    total: number;
    avgDuration: number;
  };
  errors: {
    total: number;
    rate: number;
    byType: Record<string, number>;
  };
  database: {
    totalQueries: number;
    avgDuration: number;
  };
  uptime: number;
} {
  const startTime = Date.now() - process.uptime() * 1000;

  return {
    requests: {
      total: performanceMetrics.requests.count,
      avgDuration:
        performanceMetrics.requests.count > 0
          ? Math.round(
              performanceMetrics.requests.totalDuration /
                performanceMetrics.requests.count
            )
          : 0,
    },
    errors: {
      total: performanceMetrics.errors.count,
      rate:
        performanceMetrics.requests.count > 0
          ? Math.round(
              (performanceMetrics.errors.count /
                performanceMetrics.requests.count) *
                100 *
                100
            ) / 100
          : 0,
      byType: performanceMetrics.errors.byType,
    },
    database: {
      totalQueries: performanceMetrics.database.queries,
      avgDuration:
        performanceMetrics.database.queries > 0
          ? Math.round(
              performanceMetrics.database.totalDuration /
                performanceMetrics.database.queries
            )
          : 0,
    },
    uptime: Math.round(process.uptime()),
  };
}

/**
 * فحص صحة النظام
 */
export async function healthCheck(): Promise<{
  status: "healthy" | "degraded" | "unhealthy";
  checks: {
    name: string;
    status: "pass" | "fail";
    message?: string;
    duration?: number;
  }[];
  timestamp: string;
}> {
  const checks: {
    name: string;
    status: "pass" | "fail";
    message?: string;
    duration?: number;
  }[] = [];

  // فحص الذاكرة
  const memUsage = process.memoryUsage();
  const memUsedMB = Math.round(memUsage.heapUsed / 1024 / 1024);
  checks.push({
    name: "memory",
    status: memUsedMB < 500 ? "pass" : "fail",
    message: `${memUsedMB}MB used`,
  });

  // فحص معدل الأخطاء
  const errorRate =
    performanceMetrics.requests.count > 0
      ? performanceMetrics.errors.count / performanceMetrics.requests.count
      : 0;
  checks.push({
    name: "error_rate",
    status: errorRate < 0.05 ? "pass" : "fail",
    message: `${(errorRate * 100).toFixed(2)}%`,
  });

  // فحص وقت الاستجابة
  const avgResponseTime =
    performanceMetrics.requests.count > 0
      ? performanceMetrics.requests.totalDuration /
        performanceMetrics.requests.count
      : 0;
  checks.push({
    name: "response_time",
    status: avgResponseTime < 1000 ? "pass" : "fail",
    message: `${Math.round(avgResponseTime)}ms avg`,
  });

  // فحص قاعدة البيانات الفعلي
  const dbStart = Date.now();
  try {
    const db = await getDb();
    if (!db) {
      checks.push({
        name: "database",
        status: "fail",
        message: "connection unavailable",
        duration: Date.now() - dbStart,
      });
    } else {
      await db.execute("SELECT 1");
      checks.push({
        name: "database",
        status: "pass",
        message: "query ok",
        duration: Date.now() - dbStart,
      });
    }
  } catch (error: any) {
    checks.push({
      name: "database",
      status: "fail",
      message: error?.message || "query failed",
      duration: Date.now() - dbStart,
    });
  }

  // تحديد الحالة العامة
  const failedChecks = checks.filter((c) => c.status === "fail").length;
  const status: "healthy" | "degraded" | "unhealthy" =
    failedChecks === 0 ? "healthy" : failedChecks < 2 ? "degraded" : "unhealthy";

  return {
    status,
    checks,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Middleware لتتبع الطلبات
 */
export function requestTrackingMiddleware() {
  return (req: any, res: any, next: any) => {
    const startTime = Date.now();
    const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    req.requestId = requestId;

    // تسجيل عند اكتمال الطلب
    res.on("finish", () => {
      const duration = Date.now() - startTime;
      logRequest({
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        duration,
        userId: req.user?.id,
        requestId,
      });
    });

    next();
  };
}

/**
 * معالج الأخطاء العام
 */
export function errorHandler() {
  return (err: Error, req: any, res: any, next: any) => {
    log("error", `Unhandled error: ${err.message}`, {
      context: "ErrorHandler",
      error: err,
      requestId: req.requestId,
      userId: req.user?.id,
      data: {
        method: req.method,
        path: req.path,
        body: req.body,
      },
    });

    // إرسال استجابة خطأ
    if (!res.headersSent) {
      res.status(500).json({
        error: "Internal server error",
        code: "INTERNAL_ERROR",
        requestId: req.requestId,
      });
    }
  };
}

// تسجيل بدء التشغيل
logger.info("Monitoring system initialized", { context: "System" });
