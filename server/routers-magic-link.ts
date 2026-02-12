import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * Magic Link Router
 * APIs لنظام تسجيل الدخول عبر Magic Link مع Resend
 */

import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import {
  createMagicLink,
  verifyAndUseMagicLink,
  getOrCreateUserByEmail,
  updateUserPhone,
  checkUserHasPhone,
  checkRateLimit,
  getMagicLinkStats,
  getRecentAttemptLogs,
} from "./db-magic-link";
import { sendMagicLinkEmail, isEmailServiceConfigured, testEmailService, sendTestEmail } from "./email-service";
import { getDb } from "./db";
import { users, userSessions } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";
import jwt from "jsonwebtoken";
import { ENV } from "./_core/env";
import crypto from "crypto";

/**
 * اكتشاف نوع الجهاز من User Agent
 */
function detectDeviceType(userAgent?: string): string {
  if (!userAgent) return "unknown";
  
  const ua = userAgent.toLowerCase();
  
  if (ua.includes("mobile") || ua.includes("android") || ua.includes("iphone")) {
    return "mobile";
  }
  if (ua.includes("tablet") || ua.includes("ipad")) {
    return "tablet";
  }
  return "desktop";
}

export const magicLinkRouter = router({
  /**
   * إرسال Magic Link للإيميل
   */
  sendMagicLink: publicProcedure
    .input(
      z.object({
        email: z.string().email("البريد الإلكتروني غير صالح"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { email } = input;
      const normalizedEmail = email.toLowerCase();
      
      // إنشاء Magic Link (يتضمن Rate Limiting داخلياً)
      const result = await createMagicLink({
        email: normalizedEmail,
        ipAddress: ctx.req?.ip,
        userAgent: ctx.req?.headers?.["user-agent"],
      });
      
      // التحقق من Rate Limit
      if ("rateLimited" in result) {
        throw new TRPCError({
          code: "TOO_MANY_REQUESTS",
          message: result.error,
        });
      }
      
      const { token, expiresAt, remainingRequests } = result;
      
      // بناء رابط الدخول
      const baseUrl = ctx.req?.headers?.origin || process.env.VITE_APP_URL || "";
      const magicUrl = `${baseUrl}/auth/magic?token=${token}`;
      
      // إرسال الإيميل عبر Resend
      let emailSent = false;
      let emailError: string | undefined;
      
      if (isEmailServiceConfigured()) {
        const emailResult = await sendMagicLinkEmail({
          to: normalizedEmail,
          magicLink: magicUrl,
          expiresInMinutes: 10,
        });
        
        emailSent = emailResult.success;
        emailError = emailResult.error;
        
        if (!emailSent) {
          console.error(`[Magic Link] Failed to send email to ${normalizedEmail}:`, emailError);
        }
      } else {
        console.warn("[Magic Link] Email service not configured, logging link to console");
        console.log(`[Magic Link] تم إنشاء رابط لـ ${normalizedEmail}: ${magicUrl}`);
      }
      
      return {
        success: true,
        message: emailSent 
          ? "تم إرسال رابط الدخول إلى بريدك الإلكتروني. يرجى التحقق من صندوق الوارد."
          : "تم إنشاء رابط الدخول. يرجى التحقق من إعدادات البريد الإلكتروني.",
        emailSent,
        expiresAt,
        remainingRequests,
        // للتطوير فقط - يجب إزالته في الإنتاج
        ...(process.env.NODE_ENV !== "production" && !emailSent && { debugUrl: magicUrl }),
      };
    }),

  /**
   * التحقق من Magic Link وتسجيل الدخول
   */
  verifyMagicLink: publicProcedure
    .input(
      z.object({
        token: z.string().min(1, "التوكن مطلوب"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { token } = input;
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      // التحقق من الرابط (مع التحقق من IP/Device اختيارياً)
      const result = await verifyAndUseMagicLink({
        token,
        ipAddress: ctx.req?.ip,
        userAgent: ctx.req?.headers?.["user-agent"],
        strictDeviceCheck: false, // يمكن تفعيله للأمان الإضافي
      });
      
      if (!result.success) {
        // رسائل خطأ مخصصة حسب نوع الخطأ
        let message = result.error || "رابط غير صالح";
        let code: "BAD_REQUEST" | "FORBIDDEN" = "BAD_REQUEST";
        
        if (result.errorCode === "USED") {
          message = "تم استخدام هذا الرابط مسبقاً. يرجى طلب رابط جديد.";
        } else if (result.errorCode === "EXPIRED") {
          message = "انتهت صلاحية الرابط (10 دقائق). يرجى طلب رابط جديد.";
        } else if (result.errorCode === "DEVICE_MISMATCH") {
          message = "يجب فتح الرابط من نفس الجهاز الذي طلبته منه.";
          code = "FORBIDDEN";
        }
        
        throw new TRPCError({
          code,
          message,
        });
      }
      
      // الحصول على أو إنشاء المستخدم
      const { user, isNew } = await getOrCreateUserByEmail(result.email!);
      
      // إنشاء جلسة جديدة
      const sessionId = crypto.randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 يوم
      
      await db.insert(userSessions).values({
        userId: user.id,
        sessionId,
        deviceType: detectDeviceType(ctx.req?.headers?.["user-agent"]),
        userAgent: ctx.req?.headers?.["user-agent"],
        ipAddress: ctx.req?.ip,
        isActive: true,
        lastSeenAt: new Date(),
        expiresAt,
      });
      
      // إنشاء JWT
      const jwtToken = jwt.sign(
        {
          userId: user.id,
          sessionId,
          role: user.role,
          email: user.email,
        },
        ENV.cookieSecret,
        { expiresIn: "30d" }
      );
      
      // تعيين الكوكي
      ctx.res?.cookie("auth_token", jwtToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 يوم
        path: "/",
      });
      
      // التحقق من وجود رقم الجوال
      const hasPhone = !!user.phone;
      
      return {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          phone: user.phone,
          role: user.role,
          avatar: user.avatar,
        },
        isNew,
        requiresPhone: !hasPhone,
        token: jwtToken,
      };
    }),

  /**
   * حفظ رقم الجوال (إلزامي للمستخدمين الجدد)
   */
  savePhone: protectedProcedure
    .input(
      z.object({
        phone: z
          .string()
          .min(10, "رقم الجوال يجب أن يكون 10 أرقام على الأقل")
          .regex(/^[0-9+]+$/, "رقم الجوال غير صالح"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { phone } = input;
      const userId = ctx.user.id;
      
      const result = await updateUserPhone(userId, phone);
      
      if (!result.success) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: result.error || "فشل في حفظ رقم الجوال",
        });
      }
      
      return {
        success: true,
        message: "تم حفظ رقم الجوال بنجاح",
      };
    }),

  /**
   * التحقق من حالة رقم الجوال
   */
  checkPhoneStatus: protectedProcedure.query(async ({ ctx }) => {
    const hasPhone = await checkUserHasPhone(ctx.user.id);
    return { hasPhone };
  }),

  /**
   * تسجيل الخروج من الجهاز الحالي
   */
  logout: protectedProcedure.mutation(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
    
    // استخراج sessionId من التوكن
    const authToken = ctx.req?.cookies?.auth_token;
    let sessionId: string | undefined;
    if (authToken) {
      try {
        const decoded = jwt.verify(authToken, ENV.cookieSecret) as { sessionId?: string };
        sessionId = decoded.sessionId;
      } catch (e) {
        // تجاهل الخطأ
      }
    }
    
    if (sessionId) {
      // إلغاء الجلسة الحالية فقط
      await db
        .update(userSessions)
        .set({
          isActive: false,
          revokedAt: new Date(),
        })
        .where(eq(userSessions.sessionId, sessionId));
    }
    
    // حذف الكوكي
    ctx.res?.clearCookie("auth_token", { path: "/" });
    
    return {
      success: true,
      message: "تم تسجيل الخروج بنجاح",
    };
  }),

  /**
   * تسجيل الخروج من جميع الأجهزة
   */
  logoutAll: protectedProcedure.mutation(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
    
    const userId = ctx.user.id;
    
    // إلغاء جميع الجلسات
    await db
      .update(userSessions)
      .set({
        isActive: false,
        revokedAt: new Date(),
      })
      .where(eq(userSessions.userId, userId));
    
    // حذف الكوكي
    ctx.res?.clearCookie("auth_token", { path: "/" });
    
    return {
      success: true,
      message: "تم تسجيل الخروج من جميع الأجهزة",
    };
  }),

  /**
   * الحصول على الجلسات النشطة
   */
  getActiveSessions: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
    
    const userId = ctx.user.id;
    
    // استخراج sessionId من التوكن
    const authToken = ctx.req?.cookies?.auth_token;
    let currentSessionId: string | undefined;
    if (authToken) {
      try {
        const decoded = jwt.verify(authToken, ENV.cookieSecret) as { sessionId?: string };
        currentSessionId = decoded.sessionId;
      } catch (e) {
        // تجاهل الخطأ
      }
    }
    
    const sessions = await db
      .select({
        id: userSessions.id,
        sessionId: userSessions.sessionId,
        deviceType: userSessions.deviceType,
        userAgent: userSessions.userAgent,
        ipAddress: userSessions.ipAddress,
        lastSeenAt: userSessions.lastSeenAt,
        createdAt: userSessions.createdAt,
      })
      .from(userSessions)
      .where(
        and(
          eq(userSessions.userId, userId),
          eq(userSessions.isActive, true)
        )
      )
      .orderBy(userSessions.lastSeenAt);
    
    return sessions.map((session) => ({
      ...session,
      isCurrent: session.sessionId === currentSessionId,
    }));
  }),

  /**
   * إلغاء جلسة محددة
   */
  revokeSession: protectedProcedure
    .input(
      z.object({
        sessionId: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      const { sessionId } = input;
      const userId = ctx.user.id;
      
      // التحقق من أن الجلسة تخص المستخدم
      const [session] = await db
        .select()
        .from(userSessions)
        .where(
          and(
            eq(userSessions.sessionId, sessionId),
            eq(userSessions.userId, userId)
          )
        )
        .limit(1);
      
      if (!session) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "الجلسة غير موجودة",
        });
      }
      
      // إلغاء الجلسة
      await db
        .update(userSessions)
        .set({
          isActive: false,
          revokedAt: new Date(),
        })
        .where(eq(userSessions.sessionId, sessionId));
      
      return {
        success: true,
        message: "تم إلغاء الجلسة بنجاح",
      };
    }),

  // ==================== APIs للإدارة ====================

  /**
   * التحقق من حالة خدمة الإيميل
   */
  checkEmailServiceStatus: publicProcedure.query(async () => {
    const configured = isEmailServiceConfigured();
    
    if (!configured) {
      return {
        configured: false,
        working: false,
        message: "خدمة البريد الإلكتروني غير مُعدة. يرجى إضافة RESEND_API_KEY.",
      };
    }
    
    const testResult = await testEmailService();
    
    return {
      configured: true,
      working: testResult.working,
      message: testResult.working 
        ? "خدمة البريد الإلكتروني تعمل بشكل صحيح."
        : `خطأ في خدمة البريد الإلكتروني: ${testResult.error}`,
    };
  }),

  /**
   * إرسال إيميل اختباري (للأدمن فقط)
   */
  sendTestEmail: protectedProcedure
    .input(
      z.object({
        email: z.string().email("البريد الإلكتروني غير صالح"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // التحقق من صلاحيات الأدمن
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "هذه الميزة متاحة للمشرفين فقط",
        });
      }
      
      const result = await sendTestEmail(input.email);
      
      if (!result.success) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: result.error || "فشل في إرسال الإيميل الاختباري",
        });
      }
      
      return {
        success: true,
        message: "تم إرسال الإيميل الاختباري بنجاح",
        messageId: result.messageId,
      };
    }),

  /**
   * الحصول على إحصائيات Magic Link (للأدمن فقط)
   */
  getMagicLinkStats: protectedProcedure.query(async ({ ctx }) => {
    // التحقق من صلاحيات الأدمن
    if (ctx.user.role !== "admin") {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "هذه الميزة متاحة للمشرفين فقط",
      });
    }
    
    const stats = await getMagicLinkStats();
    const emailConfigured = isEmailServiceConfigured();
    
    return {
      ...stats,
      emailServiceConfigured: emailConfigured,
    };
  }),

  /**
   * الحصول على سجل المحاولات الأخيرة (للأدمن فقط)
   */
  getRecentAttempts: protectedProcedure
    .input(
      z.object({
        limit: zLocalizedNumber().min(1).max(500).default(100),
      }).optional()
    )
    .query(async ({ input, ctx }) => {
      // التحقق من صلاحيات الأدمن
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "هذه الميزة متاحة للمشرفين فقط",
        });
      }
      
      const limit = input?.limit || 100;
      const logs = getRecentAttemptLogs(limit);
      
      return logs;
    }),

  /**
   * التحقق من Rate Limit لإيميل معين (للأدمن فقط)
   */
  checkEmailRateLimit: protectedProcedure
    .input(
      z.object({
        email: z.string().email("البريد الإلكتروني غير صالح"),
      })
    )
    .query(async ({ input, ctx }) => {
      // التحقق من صلاحيات الأدمن
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "هذه الميزة متاحة للمشرفين فقط",
        });
      }
      
      const rateLimit = await checkRateLimit(input.email);
      
      return {
        email: input.email,
        ...rateLimit,
      };
    }),
});
