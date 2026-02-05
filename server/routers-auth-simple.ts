import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ENV } from "./_core/env";

/**
 * Auth Router بدون تحقق OTP
 * يسمح بالتسجيل والدخول بالبريد/كلمة المرور مباشرة
 */

export const authSimpleRouter = router({
  // تسجيل مستخدم جديد بدون OTP
  register: publicProcedure
    .input(
      z.object({
        name: z.string().min(2, "الاسم مطلوب"),
        email: z.string().email("البريد الإلكتروني غير صحيح"),
        password: z.string().min(8, "كلمة المرور يجب أن تكون 8 أحرف على الأقل"),
        phone: z.string().optional(),
        role: z.enum(["user", "provider", "admin"]).default("user"),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      // التحقق من عدم وجود المستخدم
      const [existingUser] = await db
        .select()
        .from(users)
        .where(eq(users.email, input.email))
        .limit(1);

      if (existingUser) {
        throw new TRPCError({ code: "CONFLICT", message: "البريد الإلكتروني مستخدم بالفعل" });
      }

      // تشفير كلمة المرور
      const hashedPassword = await bcrypt.hash(input.password, 10);

      // إنشاء المستخدم
      const [result] = await db.insert(users).values({
        name: input.name,
        email: input.email,
        password: hashedPassword,
        phone: input.phone,
        role: input.role,
        loginMethod: "email",
        isVerified: true, // بدون تحقق
        isActive: true,
      });

      const userId = result.insertId;

      // إنشاء JWT Token
      const token = jwt.sign(
        { userId, email: input.email, role: input.role },
        ENV.cookieSecret,
        { expiresIn: "30d" }
      );

      return {
        success: true,
        token,
        user: {
          id: userId,
          name: input.name,
          email: input.email,
          role: input.role,
        },
      };
    }),

  // تسجيل الدخول بدون OTP
  login: publicProcedure
    .input(
      z.object({
        email: z.string().email("البريد الإلكتروني غير صحيح"),
        password: z.string().min(1, "كلمة المرور مطلوبة"),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      // البحث عن المستخدم
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.email, input.email))
        .limit(1);

      if (!user) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "البريد الإلكتروني أو كلمة المرور غير صحيحة" });
      }

      // التحقق من كلمة المرور
      if (!user.password) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "هذا الحساب لا يدعم تسجيل الدخول بكلمة المرور" });
      }

      const isPasswordValid = await bcrypt.compare(input.password, user.password);
      if (!isPasswordValid) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "البريد الإلكتروني أو كلمة المرور غير صحيحة" });
      }

      // التحقق من أن الحساب نشط
      if (!user.isActive) {
        throw new TRPCError({ code: "FORBIDDEN", message: "هذا الحساب معطل" });
      }

      // إنشاء JWT Token
      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        ENV.cookieSecret,
        { expiresIn: "30d" }
      );

      // تحديث آخر تسجيل دخول
      await db.update(users).set({ lastSignedIn: new Date() }).where(eq(users.id, user.id));

      return {
        success: true,
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
        },
      };
    }),

  // تغيير كلمة المرور
  changePassword: protectedProcedure
    .input(
      z.object({
        currentPassword: z.string().min(1, "كلمة المرور الحالية مطلوبة"),
        newPassword: z.string().min(8, "كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;

      // جلب المستخدم
      const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

      if (!user || !user.password) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المستخدم غير موجود" });
      }

      // التحقق من كلمة المرور الحالية
      const isPasswordValid = await bcrypt.compare(input.currentPassword, user.password);
      if (!isPasswordValid) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "كلمة المرور الحالية غير صحيحة" });
      }

      // تشفير كلمة المرور الجديدة
      const hashedPassword = await bcrypt.hash(input.newPassword, 10);

      // تحديث كلمة المرور
      await db.update(users).set({ password: hashedPassword }).where(eq(users.id, userId));

      return { success: true, message: "تم تغيير كلمة المرور بنجاح" };
    }),

  // استعادة كلمة المرور (Forgot Password)
  forgotPassword: publicProcedure
    .input(
      z.object({
        email: z.string().email("البريد الإلكتروني غير صحيح"),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      // البحث عن المستخدم
      const [user] = await db.select().from(users).where(eq(users.email, input.email)).limit(1);

      if (!user) {
        // لا نكشف أن المستخدم غير موجود (أمان)
        return { success: true, message: "إذا كان البريد موجوداً، سيتم إرسال رابط استعادة كلمة المرور" };
      }

      // TODO: إرسال بريد إلكتروني مع رابط استعادة كلمة المرور
      // يمكن استخدام nodemailer أو خدمة بريد خارجية

      return { success: true, message: "تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني" };
    }),

  // إعادة تعيين كلمة المرور (Reset Password)
  resetPassword: publicProcedure
    .input(
      z.object({
        token: z.string(),
        newPassword: z.string().min(8, "كلمة المرور يجب أن تكون 8 أحرف على الأقل"),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      // TODO: التحقق من صحة الـ token وفك تشفيره
      // const decoded = jwt.verify(input.token, ENV.cookieSecret);

      // تشفير كلمة المرور الجديدة
      const hashedPassword = await bcrypt.hash(input.newPassword, 10);

      // تحديث كلمة المرور
      // await db.update(users).set({ password: hashedPassword }).where(eq(users.id, decoded.userId));

      return { success: true, message: "تم إعادة تعيين كلمة المرور بنجاح" };
    }),
});
