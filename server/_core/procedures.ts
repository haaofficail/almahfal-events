/**
 * Centralized procedure middlewares for role-based access control
 */

import { TRPCError } from "@trpc/server";
import { protectedProcedure } from "./trpc";

/**
 * Admin-only procedure
 * Requires user.role === "admin"
 */
export const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "يجب أن تكون مسؤولاً للوصول إلى هذه الميزة",
    });
  }
  return next({ ctx });
});

/**
 * Moderator procedure
 * Requires user.role === "moderator" OR "admin"
 * Moderators have limited admin capabilities
 */
export const moderatorProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "moderator" && ctx.user.role !== "admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "يجب أن تكون مشرفاً أو مسؤولاً للوصول إلى هذه الميزة",
    });
  }
  return next({ ctx });
});

/**
 * Provider-only procedure
 * Requires user.role === "provider"
 */
export const providerProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "provider") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "يجب أن تكون مقدم خدمة للوصول إلى هذه الميزة",
    });
  }
  return next({ ctx });
});
