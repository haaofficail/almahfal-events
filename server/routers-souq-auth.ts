import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

export const souqAuthRouter = router({
  // تسجيل حساب جديد للسوق
  register: publicProcedure
    .input(
      z.object({
        name: z.string().min(2, "الاسم يجب أن يكون حرفين على الأقل"),
        email: z.string().email("البريد الإلكتروني غير صحيح"),
        password: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
        phone: z.string().min(10, "رقم الجوال غير صحيح"),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      // التحقق من وجود البريد الإلكتروني
      const existingUser = await db.select().from(users).where(eq(users.email, input.email)).limit(1);
      if (existingUser.length > 0) {
        throw new TRPCError({ code: "CONFLICT", message: "البريد الإلكتروني مسجل مسبقاً" });
      }

      // تشفير كلمة المرور
      const hashedPassword = await bcrypt.hash(input.password, 10);

      // إنشاء المستخدم
      const [newUser] = await db.insert(users).values({
        name: input.name,
        email: input.email,
        password: hashedPassword,
        phone: input.phone,
        role: "user", // دور المستخدم للسوق
        openId: `souq_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        createdAt: new Date(),
      });

      return {
        id: newUser.insertId,
        name: input.name,
        email: input.email,
      };
    }),

  // تسجيل الدخول للسوق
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
      const [user] = await db.select().from(users).where(eq(users.email, input.email)).limit(1);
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

      // TODO: إنشاء session token هنا
      // يمكن استخدام JWT أو session cookies

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      };
    }),
});
