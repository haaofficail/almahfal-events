/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * AppError — نظام الأخطاء المؤسسي الموحد
 *
 * جميع الأخطاء في النظام يجب أن تُحوّل إلى AppError موحد.
 * يحتوي على معلومات كافية للعرض المؤسسي والتشخيص والربط بـ Feature Registry.
 * ═══════════════════════════════════════════════════════════════════════════════
 */

export type ErrorCategory = 
  | "system"      // أخطاء نظام (chunk load, network)
  | "feature"     // أخطاء features (غير جاهز، غير مفعّل)
  | "api"         // أخطاء API/tRPC
  | "data"        // أخطاء بيانات (validation, format)
  | "permission"  // أخطاء صلاحيات
  | "ui";         // أخطاء UI (component crash)

export type ErrorSeverity = 
  | "info"     // معلومة فقط
  | "warn"     // تحذير
  | "error"    // خطأ
  | "critical"; // خطأ حرج (يمنع استخدام النظام)

export type PortalId = "admin" | "nasaq" | "souq" | "mahfal" | "shared";

export interface AppErrorData {
  /** كود الخطأ الفريد (مثل: ERR_FEATURE_NOT_READY) */
  errorCode: string;
  
  /** فئة الخطأ */
  category: ErrorCategory;
  
  /** مستوى الخطورة */
  severity: ErrorSeverity;
  
  /** البوابة التي حدث فيها الخطأ */
  portal?: PortalId;
  
  /** المسار الذي حدث فيه الخطأ */
  route?: string;
  
  /** Feature key من Feature Registry (إن أمكن) */
  featureKey?: string;
  
  /** معرف الطلب الفريد (للتتبع) */
  requestId: string;
  
  /** رسالة للمستخدم (عربي، واضحة، مفهومة) */
  userMessage: string;
  
  /** تلميح تقني للأدمن (مختصر، يساعد في التشخيص) */
  adminHint?: string;
  
  /** السبب الأصلي (Error object - محجوب عن المستخدم) */
  cause?: Error;
  
  /** بيانات إضافية للتشخيص */
  metadata?: Record<string, unknown>;
}

/**
 * AppError — الخطأ المؤسسي الموحد
 */
export class AppError extends Error {
  public readonly errorCode: string;
  public readonly category: ErrorCategory;
  public readonly severity: ErrorSeverity;
  public readonly portal?: PortalId;
  public readonly route?: string;
  public readonly featureKey?: string;
  public readonly requestId: string;
  public readonly userMessage: string;
  public readonly adminHint?: string;
  public readonly cause?: Error;
  public readonly metadata?: Record<string, unknown>;
  public readonly timestamp: number;

  constructor(data: AppErrorData) {
    super(data.userMessage);
    this.name = "AppError";
    
    this.errorCode = data.errorCode;
    this.category = data.category;
    this.severity = data.severity;
    this.portal = data.portal;
    this.route = data.route;
    this.featureKey = data.featureKey;
    this.requestId = data.requestId;
    this.userMessage = data.userMessage;
    this.adminHint = data.adminHint;
    this.cause = data.cause;
    this.metadata = data.metadata;
    this.timestamp = Date.now();

    // Maintain proper stack trace
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError);
    }
  }

  /**
   * تحويل AppError إلى JSON (للتسجيل والتصدير)
   */
  toJSON() {
    return {
      name: this.name,
      errorCode: this.errorCode,
      category: this.category,
      severity: this.severity,
      portal: this.portal,
      route: this.route,
      featureKey: this.featureKey,
      requestId: this.requestId,
      userMessage: this.userMessage,
      adminHint: this.adminHint,
      timestamp: this.timestamp,
      metadata: this.metadata,
      // لا نُرسل cause.stack في JSON (حساس)
      causeMessage: this.cause?.message,
    };
  }

  /**
   * تحويل AppError إلى نص مقروء (للتسجيل)
   */
  toString() {
    return `[${this.errorCode}] ${this.userMessage} (requestId: ${this.requestId})`;
  }
}

/**
 * توليد requestId فريد
 */
export function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * تحويل Error عادي إلى AppError
 */
export function toAppError(
  error: unknown,
  context?: {
    portal?: PortalId;
    route?: string;
    featureKey?: string;
  }
): AppError {
  // إذا كان بالفعل AppError، أرجعه كما هو
  if (error instanceof AppError) {
    return error;
  }

  // إذا كان Error عادي
  if (error instanceof Error) {
    // تحديد النوع بناءً على الرسالة
    let category: ErrorCategory = "system";
    let errorCode = "ERR_UNKNOWN";
    let userMessage = "حدث خطأ غير متوقع";

    // ChunkLoadError
    if (error.message.includes("Loading chunk") || error.message.includes("Failed to fetch")) {
      category = "system";
      errorCode = "ERR_CHUNK_LOAD_FAILED";
      userMessage = "فشل تحميل جزء من التطبيق. يرجى تحديث الصفحة.";
    }
    // Network errors
    else if (error.message.includes("Network") || error.message.includes("fetch")) {
      category = "system";
      errorCode = "ERR_NETWORK";
      userMessage = "فشل الاتصال بالخادم. تحقق من اتصال الإنترنت.";
    }
    // tRPC errors
    else if (error.message.includes("TRPC") || error.message.includes("TRPCClientError")) {
      category = "api";
      errorCode = "ERR_API_CALL_FAILED";
      userMessage = "فشل الاتصال بالخادم. يرجى المحاولة مرة أخرى.";
    }

    return new AppError({
      errorCode,
      category,
      severity: "error",
      portal: context?.portal,
      route: context?.route,
      featureKey: context?.featureKey,
      requestId: generateRequestId(),
      userMessage,
      adminHint: error.message,
      cause: error,
    });
  }

  // إذا كان شيء آخر (string, object, etc.)
  return new AppError({
    errorCode: "ERR_UNKNOWN",
    category: "system",
    severity: "error",
    portal: context?.portal,
    route: context?.route,
    featureKey: context?.featureKey,
    requestId: generateRequestId(),
    userMessage: "حدث خطأ غير متوقع",
    adminHint: String(error),
  });
}
