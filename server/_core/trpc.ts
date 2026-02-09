import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from '@shared/const';
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    // منع تسريب أخطاء SQL/DB للمستخدم
    const isDbError = error.cause?.message?.includes('ER_') ||
      error.cause?.message?.includes('ECONNREFUSED') ||
      error.cause?.message?.includes('no available peers') ||
      error.cause?.message?.includes('PROTOCOL_') ||
      error.cause?.message?.includes('ETIMEDOUT') ||
      error.cause?.message?.includes('deadlock');
    
    if (isDbError) {
      console.error('[DB Error]', error.cause?.message);
      return {
        ...shape,
        message: 'حدث خطأ مؤقت في النظام. يرجى المحاولة لاحقاً.',
        data: {
          ...shape.data,
          code: 'INTERNAL_SERVER_ERROR',
          errorCode: 'DB_TEMPORARY_ERROR',
          referenceId: `ref_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        },
      };
    }
    
    return shape;
  },
});

export const router = t.router;

// Middleware لالتقاط أخطاء DB تلقائياً وتحويلها إلى رسائل آمنة
const dbErrorHandler = t.middleware(async ({ next }) => {
  try {
    return await next();
  } catch (error: any) {
    const msg = error?.message || error?.cause?.message || '';
    const isDbError = msg.includes('ER_') ||
      msg.includes('ECONNREFUSED') ||
      msg.includes('no available peers') ||
      msg.includes('PROTOCOL_') ||
      msg.includes('ETIMEDOUT') ||
      msg.includes('deadlock') ||
      msg.includes('DrizzleQueryError') ||
      msg.includes('Connection lost');
    
    if (isDbError) {
      const refId = `ref_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      console.error(`[DB Error] [${refId}]`, msg.slice(0, 200));
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'حدث خطأ مؤقت في النظام. يرجى المحاولة لاحقاً.',
        cause: { errorCode: 'DB_TEMPORARY_ERROR', referenceId: refId },
      });
    }
    throw error; // إعادة رمي الأخطاء غير DB
  }
});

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
