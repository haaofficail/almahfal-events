import { router, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as bcrypt from "bcryptjs";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";

/**
 * Nasaq Auth Router - نظام تسجيل دخول مستقل لنسق بدون تحقق
 * يستخدم جدول users الموجود مع role = "provider"
 */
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
    .mutation(async ({ input }) => {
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
      const [newUser] = await db.insert(users).values({
        name: input.businessName,
        email: input.email,
        phone: input.phone,
        password: hashedPassword,
        role: "provider", // مورد نسق
        isActive: true,
        isVerified: true, // بدون تحقق - مباشرة موثق
        isPhoneVerified: true, // بدون تحقق - مباشرة موثق
        loginMethod: "email",
      });

      return {
        success: true,
        businessName: input.businessName,
        email: input.email,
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

      // TODO: إنشاء session وإرجاع token
      // حالياً سنرجع معلومات المستخدم فقط
      return {
        success: true,
        businessName: user.name || "",
        email: user.email || "",
        userId: user.id,
      };
    }),
});
