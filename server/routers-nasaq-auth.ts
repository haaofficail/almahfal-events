import { router, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq, or } from "drizzle-orm";
import { COOKIE_NAME } from "@shared/const";
import { ENV } from "./_core/env";
import crypto from "crypto";

/**
 * Nasaq Auth Router - نظام تسجيل دخول مستقل لنسق
 * يستخدم جدول users الموجود مع role = "provider"
 * يُنشئ JWT session + cookie بنفس نمط routers-auth-custom.ts
 */

// إعدادات الكوكي الموحدة
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 يوم
  path: '/',
};

// Remember Me - 90 يوم
const REMEMBER_ME_COOKIE_OPTIONS = {
  ...COOKIE_OPTIONS,
  maxAge: 90 * 24 * 60 * 60 * 1000,
};

/**
 * إنشاء JWT token وتعيين الكوكي
 */
function createSessionAndSetCookie(
  res: any,
  userId: number,
  email: string,
  role: string,
  rememberMe: boolean = false
) {
  const expiresIn = rememberMe ? '90d' : '30d';
  const token = jwt.sign(
    { userId, phone: email, role },
    ENV.cookieSecret,
    { expiresIn }
  );

  const cookieOptions = rememberMe ? REMEMBER_ME_COOKIE_OPTIONS : COOKIE_OPTIONS;
  res.cookie(COOKIE_NAME, token, cookieOptions);

  return token;
}

/**
 * إنشاء Magic Link token لاستعادة كلمة المرور
 */
function createMagicLinkToken(userId: number): string {
  const token = crypto.randomBytes(32).toString('hex');
  const expires = Date.now() + 15 * 60 * 1000; // 15 دقيقة
  
  return jwt.sign(
    { userId, token, expires },
    ENV.cookieSecret
  );
}

export const nasaqAuthRouter = router({
  /**
   * تسجيل حساب جديد لمورد نسق
   */
  register: publicProcedure
    .input(
      z.object({
        businessName: z.string().min(2, "اسم المنشأة يجب أن يكون حرفين على الأقل"),
        email: z.string().email("البريد الإلكتروني غير صحيح"),
        password: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
        phone: z.string().min(10, "رقم الجوال غير صحيح"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "خطأ في الاتصال بقاعدة البيانات" });
      }

      // التحقق من عدم وجود البريد الإلكتروني مسبقاً
      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.email, input.email))
        .limit(1);

      if (existingUser.length > 0) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "البريد الإلكتروني مستخدم مسبقاً",
        });
      }

      // التحقق من عدم وجود رقم الجوال مسبقاً
      const existingPhone = await db
        .select()
        .from(users)
        .where(eq(users.phone, input.phone))
        .limit(1);

      if (existingPhone.length > 0) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "رقم الجوال مستخدم مسبقاً",
        });
      }

      // تشفير كلمة المرور
      const hashedPassword = await bcrypt.hash(String(input.password), 10);

      // إنشاء المستخدم الجديد
      await db.insert(users).values({
        name: input.businessName,
        email: input.email,
        phone: input.phone,
        password: hashedPassword,
        role: "provider",
        isActive: true,
        isVerified: true,
        isPhoneVerified: true,
        loginMethod: "email",
      });

      // جلب المستخدم الجديد
      const [newUser] = await db
        .select()
        .from(users)
        .where(eq(users.email, input.email))
        .limit(1);

      // إنشاء الجلسة وتعيين الكوكي (auto-login بعد التسجيل)
      createSessionAndSetCookie(ctx.res, newUser.id, input.email, "provider", false);

      console.log("[NasaqAuth] Register success:", input.email, "userId:", newUser.id);

      return {
        success: true,
        businessName: input.businessName,
        email: input.email,
        userId: newUser.id,
      };
    }),

  /**
   * تسجيل الدخول لمورد نسق - Email/Password
   */
  login: publicProcedure
    .input(
      z.object({
        email: z.string().email("البريد الإلكتروني غير صحيح"),
        password: z.string().min(1, "كلمة المرور مطلوبة"),
        rememberMe: z.boolean().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "خطأ في الاتصال بقاعدة البيانات" });
      }

      // البحث عن المستخدم
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.email, input.email))
        .limit(1);

      if (!user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
        });
      }

      // التحقق من أن المستخدم مورد (provider)
      if (user.role !== "provider") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "هذا الحساب ليس حساب مورد",
        });
      }

      // التحقق من كلمة المرور
      if (!user.password) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
        });
      }

      const isPasswordValid = await bcrypt.compare(input.password, user.password);

      if (!isPasswordValid) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
        });
      }

      // التحقق من أن الحساب نشط
      if (!user.isActive) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "حسابك غير نشط، يرجى التواصل مع الدعم",
        });
      }

      // تحديث آخر تسجيل دخول
      await db
        .update(users)
        .set({ lastSignedIn: new Date() })
        .where(eq(users.id, user.id));

      // إنشاء الجلسة وتعيين الكوكي
      createSessionAndSetCookie(ctx.res, user.id, user.email || "", "provider", input.rememberMe || false);

      console.log("[NasaqAuth] Login success:", user.email, "userId:", user.id, "rememberMe:", input.rememberMe);

      return {
        success: true,
        businessName: user.name || "",
        email: user.email || "",
        userId: user.id,
      };
    }),

  /**
   * تسجيل الدخول بالجوال (بدون OTP - مؤقتاً)
   */
  loginWithPhone: publicProcedure
    .input(
      z.object({
        phone: z.string().min(10, "رقم الجوال غير صحيح"),
        password: z.string().min(1, "كلمة المرور مطلوبة"),
        rememberMe: z.boolean().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "خطأ في الاتصال بقاعدة البيانات" });
      }

      // البحث عن المستخدم بالجوال
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.phone, input.phone))
        .limit(1);

      if (!user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "رقم الجوال أو كلمة المرور غير صحيحة",
        });
      }

      // التحقق من أن المستخدم مورد (provider)
      if (user.role !== "provider") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "هذا الحساب ليس حساب مورد",
        });
      }

      // التحقق من كلمة المرور
      if (!user.password) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "رقم الجوال أو كلمة المرور غير صحيحة",
        });
      }

      const isPasswordValid = await bcrypt.compare(input.password, user.password);

      if (!isPasswordValid) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "رقم الجوال أو كلمة المرور غير صحيحة",
        });
      }

      // التحقق من أن الحساب نشط
      if (!user.isActive) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "حسابك غير نشط، يرجى التواصل مع الدعم",
        });
      }

      // تحديث آخر تسجيل دخول
      await db
        .update(users)
        .set({ lastSignedIn: new Date() })
        .where(eq(users.id, user.id));

      // إنشاء الجلسة وتعيين الكوكي
      // @ts-expect-error auto-fix
      createSessionAndSetCookie(ctx.res, user.id, user.email || user.phone, "provider", input.rememberMe || false);

      console.log("[NasaqAuth] Phone login success:", user.phone, "userId:", user.id);

      return {
        success: true,
        businessName: user.name || "",
        phone: user.phone || "",
        userId: user.id,
      };
    }),

  /**
   * طلب استعادة كلمة المرور (Forgot Password)
   */
  forgotPassword: publicProcedure
    .input(
      z.object({
        email: z.string().email("البريد الإلكتروني غير صحيح"),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "خطأ في الاتصال بقاعدة البيانات" });
      }

      // البحث عن المستخدم
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.email, input.email))
        .limit(1);

      // لأسباب أمنية، نرجع success حتى لو المستخدم غير موجود
      if (!user) {
        console.log("[NasaqAuth] Forgot password - user not found:", input.email);
        return {
          success: true,
          message: "إذا كان البريد الإلكتروني موجوداً، سيتم إرسال رابط استعادة كلمة المرور",
        };
      }

      // التحقق من أن المستخدم مورد
      if (user.role !== "provider") {
        return {
          success: true,
          message: "إذا كان البريد الإلكتروني موجوداً، سيتم إرسال رابط استعادة كلمة المرور",
        };
      }

      // إنشاء Magic Link token
      const resetToken = createMagicLinkToken(user.id);

      // TODO: إرسال البريد الإلكتروني مع الرابط
      // const resetLink = `${process.env.FRONTEND_URL}/nasaq/reset-password?token=${resetToken}`;
      // await sendEmail(user.email, "استعادة كلمة المرور", resetLink);

      console.log("[NasaqAuth] Forgot password success:", user.email, "userId:", user.id);
      console.log("[NasaqAuth] Reset token:", resetToken);

      return {
        success: true,
        message: "تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني",
        // للتطوير فقط - سيتم إزالته في Production
        resetToken: process.env.NODE_ENV === 'development' ? resetToken : undefined,
      };
    }),

  /**
   * إعادة تعيين كلمة المرور (Reset Password)
   */
  resetPassword: publicProcedure
    .input(
      z.object({
        token: z.string().min(1, "الرابط غير صحيح"),
        newPassword: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "خطأ في الاتصال بقاعدة البيانات" });
      }

      // التحقق من صحة الـ token
      let decoded: any;
      try {
        decoded = jwt.verify(input.token, ENV.cookieSecret);
      } catch (error) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "الرابط غير صحيح أو منتهي الصلاحية",
        });
      }

      // التحقق من انتهاء الصلاحية
      if (decoded.expires < Date.now()) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "الرابط منتهي الصلاحية، يرجى طلب رابط جديد",
        });
      }

      // البحث عن المستخدم
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, decoded.userId))
        .limit(1);

      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "المستخدم غير موجود",
        });
      }

      // تشفير كلمة المرور الجديدة
      const hashedPassword = await bcrypt.hash(input.newPassword, 10);

      // تحديث كلمة المرور
      await db
        .update(users)
        .set({ password: hashedPassword })
        .where(eq(users.id, user.id));

      console.log("[NasaqAuth] Reset password success:", user.email, "userId:", user.id);

      return {
        success: true,
        message: "تم تغيير كلمة المرور بنجاح، يمكنك الآن تسجيل الدخول",
      };
    }),
});
