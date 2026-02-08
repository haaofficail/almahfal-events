import { router, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { COOKIE_NAME } from "@shared/const";
import { ENV } from "./_core/env";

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

/**
 * إنشاء JWT token وتعيين الكوكي
 */
function createSessionAndSetCookie(
  res: any,
  userId: number,
  email: string,
  role: string
) {
  const token = jwt.sign(
    { userId, phone: email, role },
    ENV.cookieSecret,
    { expiresIn: '30d' }
  );

  res.cookie(COOKIE_NAME, token, COOKIE_OPTIONS);

  return token;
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
      const hashedPassword = await bcrypt.hash(input.password, 10);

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

      // إنشاء الجلسة وتعيين الكوكي
      createSessionAndSetCookie(ctx.res, newUser.id, input.email, "provider");

      console.log("[NasaqAuth] Register success:", input.email, "userId:", newUser.id);

      return {
        success: true,
        businessName: input.businessName,
        email: input.email,
        userId: newUser.id,
      };
    }),

  /**
   * تسجيل الدخول لمورد نسق
   */
  login: publicProcedure
    .input(
      z.object({
        email: z.string().email("البريد الإلكتروني غير صحيح"),
        password: z.string().min(1, "كلمة المرور مطلوبة"),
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
      createSessionAndSetCookie(ctx.res, user.id, user.email || "", "provider");

      console.log("[NasaqAuth] Login success:", user.email, "userId:", user.id);

      return {
        success: true,
        businessName: user.name || "",
        email: user.email || "",
        userId: user.id,
      };
    }),
});
