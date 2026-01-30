/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * OTP Router - إجراءات OTP
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * Endpoints:
 * - POST /api/otp/send - إرسال OTP
 * - POST /api/otp/verify - التحقق من OTP
 * - GET /api/otp/status - حالة نظام OTP
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { z } from "zod";
import { router, publicProcedure } from "./_core/trpc";
import { sendOtp, verifyOtp, getOtpSystemStatus } from "./otp-system";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { formatPhoneNumber } from "./taqnyat-sms";
import { TRPCError } from "@trpc/server";

// ============================================
// Schema للتحقق من المدخلات
// ============================================

const phoneSchema = z.string()
  .min(9, "رقم الجوال قصير جداً")
  .max(15, "رقم الجوال طويل جداً")
  .refine((val) => {
    // تحويل الأرقام العربية للإنجليزية
    const arabicNumerals = "٠١٢٣٤٥٦٧٨٩";
    let cleaned = val;
    for (let i = 0; i < 10; i++) {
      cleaned = cleaned.replace(new RegExp(arabicNumerals[i], "g"), i.toString());
    }
    cleaned = cleaned.replace(/[\s\-\(\)\+]/g, "");
    return /^(05|5|966|9665)\d{8}$/.test(cleaned);
  }, "رقم جوال سعودي غير صالح");

const otpCodeSchema = z.string()
  .length(6, "رمز التحقق يجب أن يكون 6 أرقام")
  .regex(/^\d{6}$/, "رمز التحقق يجب أن يكون أرقام فقط");

// ============================================
// OTP Router
// ============================================

export const otpRouter = router({
  /**
   * إرسال OTP
   */
  send: publicProcedure
    .input(z.object({
      phone: phoneSchema,
    }))
    .mutation(async ({ input }) => {
      const result = await sendOtp(input.phone);
      return result;
    }),

  /**
   * التحقق من OTP وإنشاء جلسة
   */
  verify: publicProcedure
    .input(z.object({
      phone: phoneSchema,
      code: otpCodeSchema,
    }))
    .mutation(async ({ input, ctx }) => {
      const result = await verifyOtp(input.phone, input.code);
      
      if (!result.success) {
        return result;
      }

      // البحث عن المستخدم أو إنشاء حساب جديد
      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "خطأ في الاتصال بقاعدة البيانات",
        });
      }

      const formattedPhone = formatPhoneNumber(input.phone);
      
      // البحث عن المستخدم
      const [existingUser] = await db
        .select()
        .from(users)
        .where(eq(users.phone, formattedPhone))
        .limit(1);

      let userId: number;
      let isNewUser = false;

      if (existingUser) {
        userId = existingUser.id;
        // تحديث آخر تسجيل دخول
        await db
          .update(users)
          .set({ 
            lastSignedIn: new Date(),
            isPhoneVerified: true,
          })
          .where(eq(users.id, userId));
      } else {
        // إنشاء مستخدم جديد
        const [newUser] = await db.insert(users).values({
          phone: formattedPhone,
          name: `مستخدم ${formattedPhone.slice(-4)}`,
          role: "user",
          isPhoneVerified: true,
          isActive: true,
          loginMethod: "phone",
        });
        userId = newUser.insertId;
        isNewUser = true;
      }

      // إنشاء جلسة (سيتم التعامل معها في الـ context)
      // هنا نرجع معلومات المستخدم للـ frontend
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      return {
        success: true,
        message: isNewUser ? "تم إنشاء حسابك بنجاح" : "تم تسجيل الدخول بنجاح",
        user: {
          id: user.id,
          phone: user.phone,
          name: user.name,
          role: user.role,
          isNewUser,
        },
      };
    }),

  /**
   * حالة نظام OTP
   */
  status: publicProcedure.query(() => {
    return getOtpSystemStatus();
  }),
});

export type OtpRouter = typeof otpRouter;
