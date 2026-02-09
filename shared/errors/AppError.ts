/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Unified Error Engine — محرك الأخطاء الموحد
 * 
 * كلاس واحد لجميع الأخطاء في النظام.
 * يمنع تسريب SQL و stack trace للمستخدم.
 * يوفر requestId لكل خطأ لتسهيل التتبع.
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { getError, type ErrorEntry, type ErrorSeverity } from "./errorCatalog";

// ============================================================================
// AppError Class
// ============================================================================

export class AppError extends Error {
  public readonly errorCode: string;
  public readonly httpStatus: number;
  public readonly severity: ErrorSeverity;
  public readonly requestId: string;
  public readonly timestamp: number;
  public readonly catalogEntry: ErrorEntry | undefined;
  public readonly context: Record<string, unknown>;
  public readonly isOperational: boolean;

  constructor(
    errorCode: string,
    options?: {
      context?: Record<string, unknown>;
      cause?: Error;
      overrideMessage?: string;
      isOperational?: boolean;
    }
  ) {
    const entry = getError(errorCode);
    const message = options?.overrideMessage || entry?.title_ar || `خطأ غير معروف: ${errorCode}`;

    super(message);
    this.name = "AppError";
    this.errorCode = errorCode;
    this.httpStatus = entry?.httpStatus || 500;
    this.severity = entry?.severity || "P1";
    this.requestId = generateRequestId();
    this.timestamp = Date.now();
    this.catalogEntry = entry;
    this.context = options?.context || {};
    this.isOperational = options?.isOperational ?? true;

    if (options?.cause) {
      this.cause = options.cause;
    }

    // Capture stack trace
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError);
    }
  }

  /**
   * Safe response for the user — no SQL, no stack trace
   */
  toUserResponse() {
    return {
      success: false,
      error: {
        code: this.errorCode,
        message: this.catalogEntry?.title_ar || this.message,
        description: this.catalogEntry?.description_ar || "",
        howToFix: this.catalogEntry?.how_to_fix_ar || "",
        requestId: this.requestId,
        timestamp: this.timestamp,
      },
    };
  }

  /**
   * Full diagnostic info — for dev/admin only
   */
  toDiagnostic() {
    return {
      ...this.toUserResponse(),
      diagnostic: {
        severity: this.severity,
        category: this.catalogEntry?.category || "SYSTEM",
        portal: this.catalogEntry?.portal || "SYS",
        whyItHappens: this.catalogEntry?.why_it_happens_ar || "",
        relatedFiles: this.catalogEntry?.relatedFiles || [],
        relatedDocs: this.catalogEntry?.relatedDocs || [],
        context: this.context,
        stack: this.stack,
        cause: this.cause instanceof Error ? this.cause.message : undefined,
      },
    };
  }

  /**
   * Log-safe representation
   */
  toLog() {
    return {
      errorCode: this.errorCode,
      message: this.message,
      httpStatus: this.httpStatus,
      severity: this.severity,
      requestId: this.requestId,
      timestamp: new Date(this.timestamp).toISOString(),
      context: this.context,
      isOperational: this.isOperational,
    };
  }
}

// ============================================================================
// Factory Functions
// ============================================================================

/** Create AppError from error code */
export function createAppError(
  errorCode: string,
  context?: Record<string, unknown>,
  cause?: Error
): AppError {
  return new AppError(errorCode, { context, cause });
}

/** Wrap unknown error into AppError */
export function wrapError(error: unknown, fallbackCode = "SYS-SYS-500-001"): AppError {
  if (error instanceof AppError) return error;

  if (error instanceof Error) {
    // Detect common error types
    const msg = error.message.toLowerCase();

    if (msg.includes("jwt") || msg.includes("token")) {
      return new AppError("SYS-AUTH-401-002", { cause: error });
    }
    if (msg.includes("econnrefused") || msg.includes("database")) {
      return new AppError("SYS-DB-500-001", { cause: error });
    }
    if (msg.includes("duplicate") || msg.includes("unique")) {
      return new AppError("SYS-DB-409-001", { cause: error });
    }
    if (msg.includes("foreign key")) {
      return new AppError("SYS-DB-500-014", { cause: error });
    }
    if (msg.includes("not null")) {
      return new AppError("SYS-DB-500-005", { cause: error });
    }
    if (msg.includes("timeout")) {
      return new AppError("SYS-DB-408-001", { cause: error });
    }
    if (msg.includes("cors")) {
      return new AppError("SYS-SYS-500-011", { cause: error });
    }

    return new AppError(fallbackCode, {
      cause: error,
      context: { originalMessage: error.message },
    });
  }

  return new AppError(fallbackCode, {
    context: { originalError: String(error) },
  });
}

/** Check if error is operational (expected) vs programmer error */
export function isOperationalError(error: unknown): boolean {
  if (error instanceof AppError) return error.isOperational;
  return false;
}

// ============================================================================
// Request ID Generator
// ============================================================================

function generateRequestId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `req_${timestamp}_${random}`;
}

// ============================================================================
// Error Sanitizer — prevents SQL/stack leaks
// ============================================================================

const SENSITIVE_PATTERNS = [
  /SELECT\s+/i,
  /INSERT\s+INTO/i,
  /UPDATE\s+.*SET/i,
  /DELETE\s+FROM/i,
  /DROP\s+TABLE/i,
  /ALTER\s+TABLE/i,
  /CREATE\s+TABLE/i,
  /at\s+\S+\s+\(\S+:\d+:\d+\)/,
  /node_modules/,
  /\/home\/ubuntu/,
  /DATABASE_URL/i,
  /JWT_SECRET/i,
  /password/i,
  /secret/i,
  /api_key/i,
];

/** Sanitize error message for user display */
export function sanitizeErrorMessage(message: string): string {
  for (const pattern of SENSITIVE_PATTERNS) {
    if (pattern.test(message)) {
      return "حدث خطأ في النظام. يرجى المحاولة لاحقاً.";
    }
  }
  return message;
}
