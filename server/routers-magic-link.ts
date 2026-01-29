/**
 * Magic Link Router
 * APIs لنظام تسجيل الدخول عبر Magic Link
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
} from "./db-magic-link";
import { getDb } from "./db";
import { users, userSessions } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";
import jwt from "jsonwebtoken";
import { ENV } from "./_core/env";
import crypto from "crypto";

// إعدادات Rate Limiting
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // دقيقة واحدة
const RATE_LIMIT_MAX = 3; // 3 محاولات في الدقيقة

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
    return true;
  }
  
  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }
  
  entry.count++;
  return true;
}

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
      
      // Rate limiting
      const rateLimitKey = `magic_link:${email.toLowerCase()}`;
      if (!checkRateLimit(rateLimitKey)) {
        throw new TRPCError({
          code: "TOO_MANY_REQUESTS",
          message: "تم إرسال الكثير من الطلبات. يرجى الانتظار دقيقة واحدة.",
        });
      }
      
      // إنشاء Magic Link
      const { token, expiresAt } = await createMagicLink({
        email,
        ipAddress: ctx.req?.ip,
        userAgent: ctx.req?.headers?.["user-agent"],
      });
      
      // بناء رابط الدخول
      const baseUrl = ctx.req?.headers?.origin || process.env.VITE_APP_URL || "";
      const magicUrl = `${baseUrl}/auth/magic?token=${token}`;
      
      // إرسال الإيميل (سنستخدم نظام الإشعارات الموجود)
      console.log(`[Magic Link] تم إنشاء رابط لـ ${email}: ${magicUrl}`);
      
      // TODO: إرسال الإيميل الفعلي
      
      return {
        success: true,
        message: "تم إرسال رابط الدخول إلى بريدك الإلكتروني",
        expiresAt,
        // للتطوير فقط - يجب إزالته في الإنتاج
        ...(process.env.NODE_ENV !== "production" && { debugUrl: magicUrl }),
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
      
      // التحقق من الرابط
      const result = await verifyAndUseMagicLink({
        token,
        ipAddress: ctx.req?.ip,
        userAgent: ctx.req?.headers?.["user-agent"],
      });
      
      if (!result.success) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: result.error || "رابط غير صالح",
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
});
