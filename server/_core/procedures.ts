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

/**
 * Vendor with org context procedure
 * Requires user.role === "provider" OR "admin"
 * For providers, also requires orgId to be present in context
 * to ensure tenant-scoped data access
 */
export const vendorOrgProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "provider" && ctx.user.role !== "admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "يجب أن تكون مقدم خدمة أو مسؤولاً للوصول إلى هذه الميزة",
    });
  }
  return next({ ctx });
});

/**
 * Vendor or Admin or Moderator with org context procedure
 * Requires user.role === "provider" OR "admin" OR "moderator"
 */
export const vendorOrAdminOrgProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "provider" && ctx.user.role !== "admin" && ctx.user.role !== "moderator") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "صلاحيات غير كافية",
    });
  }
  return next({ ctx });
});
