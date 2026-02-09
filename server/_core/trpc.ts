import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from '@shared/const';
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context";

// ============================================
// نظام تصنيف الأخطاء المركزي
// ============================================

interface DbErrorClassification {
  errorCode: string;
  userMessage: string;
  severity: 'critical' | 'warning' | 'transient';
  retryable: boolean;
}

/**
 * تصنيف أخطاء قاعدة البيانات حسب النوع
 * يمنع تسريب تفاصيل SQL/DB للمستخدم النهائي
 */
function classifyDbError(errorMsg: string): DbErrorClassification | null {
  const msg = (errorMsg || '').toLowerCase();

  // أخطاء اتصال مؤقتة (قابلة لإعادة المحاولة)
  if (msg.includes('econnrefused') || msg.includes('etimedout') || msg.includes('econnreset') ||
      msg.includes('no available peers') || msg.includes('connection lost') ||
      msg.includes('protocol_') || msg.includes('enotfound') ||
      msg.includes('too many connections') || msg.includes('connection pool')) {
    return {
      errorCode: 'DB_CONNECTION_ERROR',
      userMessage: 'حدث خطأ مؤقت في الاتصال. يرجى المحاولة بعد لحظات.',
      severity: 'transient',
      retryable: true,
    };
  }

  // أخطاء deadlock (قابلة لإعادة المحاولة)
  if (msg.includes('deadlock') || msg.includes('lock wait timeout')) {
    return {
      errorCode: 'DB_DEADLOCK',
      userMessage: 'النظام مشغول حالياً. يرجى المحاولة مرة أخرى.',
      severity: 'warning',
      retryable: true,
    };
  }

  // أخطاء بنية البيانات (غير قابلة لإعادة المحاولة)
  if (msg.includes('er_dup_entry') || msg.includes('duplicate entry')) {
    return {
      errorCode: 'DB_DUPLICATE_ENTRY',
      userMessage: 'هذا السجل موجود مسبقاً.',
      severity: 'warning',
      retryable: false,
    };
  }

  // أخطاء FK constraint
  if (msg.includes('er_no_referenced_row') || msg.includes('foreign key constraint') ||
      msg.includes('er_row_is_referenced')) {
    return {
      errorCode: 'DB_REFERENCE_ERROR',
      userMessage: 'لا يمكن تنفيذ العملية بسبب ارتباطات بيانات أخرى.',
      severity: 'warning',
      retryable: false,
    };
  }

  // أخطاء Drizzle عامة
  if (msg.includes('drizzlequeryerror') || msg.includes('failed query')) {
    return {
      errorCode: 'DB_QUERY_ERROR',
      userMessage: 'حدث خطأ في معالجة الطلب. يرجى المحاولة لاحقاً.',
      severity: 'critical',
      retryable: false,
    };
  }

  // أخطاء MySQL عامة (er_*)
  if (msg.includes('er_') && (msg.includes('error') || msg.includes('errno'))) {
    return {
      errorCode: 'DB_GENERAL_ERROR',
      userMessage: 'حدث خطأ في النظام. يرجى المحاولة لاحقاً.',
      severity: 'critical',
      retryable: false,
    };
  }

  // أخطاء أعمدة/جداول غير موجودة
  if (msg.includes('er_bad_field_error') || msg.includes('unknown column') ||
      msg.includes('er_no_such_table') || msg.includes("doesn't exist")) {
    return {
      errorCode: 'DB_SCHEMA_ERROR',
      userMessage: 'حدث خطأ في النظام. فريق الدعم تم إخطاره.',
      severity: 'critical',
      retryable: false,
    };
  }

  return null; // ليس خطأ DB
}

/**
 * توليد referenceId فريد لتتبع الأخطاء
 */
function generateReferenceId(): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `ERR-${ts}-${rand}`.toUpperCase();
}

// ============================================
// tRPC Initialization
// ============================================

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    // التقاط أي خطأ DB تسرب من middleware
    const errorMsg = error.cause?.message || error.message || '';
    const classification = classifyDbError(errorMsg);

    if (classification) {
      const refId = generateReferenceId();
      console.error(`[DB Error Formatter] [${refId}] [${classification.errorCode}] [${classification.severity}]`, errorMsg.slice(0, 300));
      return {
        ...shape,
        message: classification.userMessage,
        data: {
          ...shape.data,
          code: 'INTERNAL_SERVER_ERROR' as const,
          errorCode: classification.errorCode,
          referenceId: refId,
          retryable: classification.retryable,
        },
      };
    }

    return shape;
  },
});

export const router = t.router;

// ============================================
// Middleware: dbErrorHandler
// يلتقط أخطاء DB قبل وصولها للمستخدم
// ============================================

const dbErrorHandler = t.middleware(async ({ next }) => {
  try {
    return await next();
  } catch (error: any) {
    // لا نعيد تصنيف أخطاء tRPC المعروفة (UNAUTHORIZED, FORBIDDEN, etc.)
    if (error instanceof TRPCError && error.code !== 'INTERNAL_SERVER_ERROR') {
      throw error;
    }

    const errorMsg = error?.message || error?.cause?.message || '';
    const classification = classifyDbError(errorMsg);

    if (classification) {
      const refId = generateReferenceId();
      // تسجيل مفصل في الـ logs (للأدمن فقط)
      console.error(JSON.stringify({
        type: 'DB_ERROR',
        refId,
        errorCode: classification.errorCode,
        severity: classification.severity,
        retryable: classification.retryable,
        message: errorMsg.slice(0, 500),
        stack: error?.stack?.split('\n').slice(0, 5).join(' | '),
        timestamp: new Date().toISOString(),
      }));

      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: classification.userMessage,
        cause: {
          errorCode: classification.errorCode,
          referenceId: refId,
          retryable: classification.retryable,
        },
      });
    }

    throw error; // إعادة رمي الأخطاء غير DB
  }
});

// ============================================
// Procedures
// ============================================

export const publicProcedure = t.procedure.use(dbErrorHandler);

const requireUser = t.middleware(async opts => {
  const { ctx, next } = opts;

  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

export const protectedProcedure = t.procedure.use(dbErrorHandler).use(requireUser);

export const adminProcedure = t.procedure.use(dbErrorHandler).use(
  t.middleware(async opts => {
    const { ctx, next } = opts;

    if (!ctx.user || ctx.user.role !== 'admin') {
      throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }

    return next({
      ctx: {
        ...ctx,
        user: ctx.user,
      },
    });
  }),
);
