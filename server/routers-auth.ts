import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ENV } from "./_core/env";
import { COOKIE_NAME } from "@shared/const";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 يوم
  path: "/",
};

/**
 * نظام دخول موحد بسيط
 * Email + Password بدون تحقق
 */
export const authRouter = router({
  // تسجيل حساب جديد
  register: publicProcedure
    .input(
      z.object({
        name: z.string().min(2, "الاسم يجب أن يكون حرفين على الأقل"),
        email: z.string().email("البريد الإلكتروني غير صحيح"),
        password: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
        phone: z.string().optional(),
        role: z.enum(["user", "vendor", "admin"]).default("user"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "فشل الاتصال بقاعدة البيانات",
        });
      }

      // التحقق من عدم وجود المستخدم
      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.email, input.email))
        .limit(1);

      if (existingUser.length > 0) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "البريد الإلكتروني مسجل مسبقاً",
        });
      }

      // تشفير كلمة المرور
      const hashedPassword = await bcrypt.hash(input.password, 10);

      // إنشاء المستخدم
      const result = await db.insert(users).values({
        name: input.name,
        email: input.email,
        password: hashedPassword,
        phone: input.phone || null,
        role: input.role,
        loginMethod: "email",
        isVerified: true,
        isActive: true,
        createdAt: new Date(),
      });

      const userId = result[0].insertId;

      // إنشاء JWT Token
      const token = jwt.sign(
        { userId, email: input.email, role: input.role },
        ENV.cookieSecret,
        { expiresIn: "30d" }
      );

      // تعيين الكوكي
      ctx.res.cookie(COOKIE_NAME, token, COOKIE_OPTIONS);

      return {
        success: true,
        user: {
          id: userId,
          name: input.name,
          email: input.email,
          role: input.role,
        },
      };
    }),

  // تسجيل الدخول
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
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "فشل الاتصال بقاعدة البيانات",
        });
      }

      // البحث عن المستخدم
      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.email, input.email))
        .limit(1);

      if (existingUser.length === 0) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
        });
      }

      const user = existingUser[0];

      // التحقق من كلمة المرور
      if (!user.password) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "هذا الحساب لا يدعم تسجيل الدخول بكلمة المرور",
        });
      }

      const isPasswordValid = await bcrypt.compare(
        input.password,
        user.password
      );

      if (!isPasswordValid) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
        });
      }

      // إنشاء JWT Token
      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        ENV.cookieSecret,
        { expiresIn: "30d" }
      );

      // تعيين الكوكي
      ctx.res.cookie(COOKIE_NAME, token, COOKIE_OPTIONS);

      return {
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      };
    }),

  // الحصول على بيانات المستخدم الحالي
  me: publicProcedure.query(({ ctx }) => {
    return ctx.user || null;
  }),

  // تسجيل الخروج
  logout: publicProcedure.mutation(({ ctx }) => {
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      maxAge: -1,
      path: "/",
    };
    ctx.res.clearCookie(COOKIE_NAME, cookieOptions);
    return { success: true };
  }),

  // تحديث بيانات المستخدم
  updateProfile: protectedProcedure
    .input(
      z.object({
        name: z.string().min(2).optional(),
        phone: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "يجب تسجيل الدخول أولاً",
        });
      }

      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "فشل الاتصال بقاعدة البيانات",
        });
      }

      const updateData: any = {};
      if (input.name) updateData.name = input.name;
      if (input.phone) updateData.phone = input.phone;

      await db.update(users).set(updateData).where(eq(users.id, ctx.user.id));

      return {
        success: true,
        message: "تم تحديث البيانات بنجاح",
      };
    }),

  // تغيير كلمة المرور
  changePassword: protectedProcedure
    .input(
      z.object({
        oldPassword: z.string().min(1, "كلمة المرور الحالية مطلوبة"),
        newPassword: z.string().min(6, "كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "يجب تسجيل الدخول أولاً",
        });
      }

      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "فشل الاتصال بقاعدة البيانات",
        });
      }

      const user = await db
        .select()
        .from(users)
        .where(eq(users.id, ctx.user.id))
        .limit(1);

      if (user.length === 0 || !user[0].password) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "خطأ في التحقق",
        });
      }

      // التحقق من كلمة المرور القديمة
      const isPasswordValid = await bcrypt.compare(
        input.oldPassword,
        user[0].password
      );

      if (!isPasswordValid) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "كلمة المرور الحالية غير صحيحة",
        });
      }

      // تشفير كلمة المرور الجديدة
      const hashedPassword = await bcrypt.hash(input.newPassword, 10);

      await db
        .update(users)
        .set({ password: hashedPassword })
        .where(eq(users.id, ctx.user.id));

      return {
        success: true,
        message: "تم تغيير كلمة المرور بنجاح",
      };
    }),
});
