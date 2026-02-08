import { z } from "zod";
import { router, publicProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { users, otpCodes } from "../drizzle/schema";
import { eq, and, gt } from "drizzle-orm";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ENV } from "./_core/env";
import { COOKIE_NAME } from "@shared/const";

// أرقام الديمو للاختبار (رمز OTP ثابت: 123456)
const DEMO_PHONES = [
  "966500000000", // رقم ديمو عام
  "966555555555", // رقم ديمو أدمن
  "966500000001", // رقم ديمو مورد
];
const DEMO_OTP = "123456";

// التحقق من رقم ديمو
function isDemoPhone(phone: string): boolean {
  return DEMO_PHONES.includes(phone);
}

// توليد رمز OTP عشوائي من 6 أرقام
function generateOTP(phone: string): string {
  // إذا كان رقم ديمو، استخدم رمز ثابت
  if (isDemoPhone(phone)) {
    console.log(`[OTP] رقم ديمو - الرمز: ${DEMO_OTP}`);
    return DEMO_OTP;
  }
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// إرسال SMS (محاكاة - يمكن استبدالها بخدمة SMS حقيقية)
async function sendSMS(phone: string, message: string): Promise<boolean> {
  // في الإنتاج، استخدم خدمة SMS مثل Twilio أو Unifonic
  console.log(`[SMS] إرسال إلى ${phone}: ${message}`);
  
  // لأرقام الديمو، لا نرسل SMS فعلي
  if (isDemoPhone(phone)) {
    console.log(`[SMS] رقم ديمو - لا يتم الإرسال الفعلي`);
    return true;
  }
  
  // محاكاة نجاح الإرسال
  return true;
}

// تنسيق رقم الهاتف السعودي
function formatSaudiPhone(phone: string): string {
  // إزالة المسافات والرموز
  let cleaned = phone.replace(/[\s\-\(\)]/g, '');
  
  // إذا بدأ بـ 05، أضف 966
  if (cleaned.startsWith('05')) {
    cleaned = '966' + cleaned.substring(1);
  }
  // إذا بدأ بـ 5، أضف 966
  else if (cleaned.startsWith('5') && cleaned.length === 9) {
    cleaned = '966' + cleaned;
  }
  // إذا بدأ بـ +966، أزل +
  else if (cleaned.startsWith('+966')) {
    cleaned = cleaned.substring(1);
  }
  // إذا بدأ بـ 00966، أزل 00
  else if (cleaned.startsWith('00966')) {
    cleaned = cleaned.substring(2);
  }
  
  return cleaned;
}

export const customAuthRouter = router({
  // إرسال رمز OTP للتسجيل
  sendRegisterOTP: publicProcedure
    .input(z.object({
      phone: z.string().min(9),
      name: z.string().min(2),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const formattedPhone = formatSaudiPhone(input.phone);

      // التحقق من عدم وجود المستخدم
      const existingUser = await db.select().from(users).where(eq(users.phone, formattedPhone)).limit(1);
      if (existingUser.length > 0) {
        throw new TRPCError({ code: 'CONFLICT', message: 'رقم الهاتف مسجل مسبقاً' });
      }

      // توليد رمز OTP
      const otp = generateOTP(formattedPhone);
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 دقائق

      // حذف الرموز القديمة
      await db.delete(otpCodes).where(
        and(
          eq(otpCodes.phone, formattedPhone),
          eq(otpCodes.type, 'register')
        )
      );

      // حفظ الرمز الجديد
      await db.insert(otpCodes).values({
        phone: formattedPhone,
        code: otp,
        type: 'register',
        expiresAt,
      });

      // إرسال SMS
      await sendSMS(formattedPhone, `رمز التحقق الخاص بك في محفل: ${otp}`);

      return { success: true, message: 'تم إرسال رمز التحقق' };
    }),

  // التحقق من OTP وإنشاء الحساب
  verifyRegisterOTP: publicProcedure
    .input(z.object({
      phone: z.string().min(9),
      name: z.string().min(2),
      code: z.string().length(6),
      password: z.string().min(6),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const formattedPhone = formatSaudiPhone(input.phone);

      // التحقق من الرمز
      const otpRecord = await db.select().from(otpCodes).where(
        and(
          eq(otpCodes.phone, formattedPhone),
          eq(otpCodes.type, 'register'),
          eq(otpCodes.isUsed, false),
          gt(otpCodes.expiresAt, new Date())
        )
      ).limit(1);

      if (otpRecord.length === 0) {
        console.log(`[OTP] فشل التحقق - لا يوجد رمز صالح للرقم: ${formattedPhone}`);
        throw new TRPCError({ 
          code: 'BAD_REQUEST', 
          message: 'رمز التحقق غير صحيح أو منتهي الصلاحية. الرجاء طلب رمز جديد.' 
        });
      }

      console.log(`[OTP] مقارنة الرمز - المدخل: ${input.code}, المحفوظ: ${otpRecord[0].code}`);

      if (otpRecord[0].code !== input.code) {
        // زيادة عدد المحاولات
        await db.update(otpCodes)
          .set({ attempts: (otpRecord[0].attempts || 0) + 1 })
          .where(eq(otpCodes.id, otpRecord[0].id));

        if ((otpRecord[0].attempts || 0) >= 3) {
          await db.update(otpCodes)
            .set({ isUsed: true })
            .where(eq(otpCodes.id, otpRecord[0].id));
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'تم تجاوز عدد المحاولات المسموح. أعد طلب رمز جديد.' });
        }

        throw new TRPCError({ code: 'BAD_REQUEST', message: 'رمز التحقق غير صحيح' });
      }

      // تشفير كلمة المرور
      const hashedPassword = await bcrypt.hash(input.password, 10);

      // إنشاء المستخدم
      const result = await db.insert(users).values({
        phone: formattedPhone,
        name: input.name,
        password: hashedPassword,
        isPhoneVerified: true,
        loginMethod: 'phone',
        openId: `phone_${formattedPhone}_${Date.now()}`,
      });

      // تحديث الرمز كمستخدم
      await db.update(otpCodes)
        .set({ isUsed: true })
        .where(eq(otpCodes.id, otpRecord[0].id));

      // جلب المستخدم الجديد
      const newUser = await db.select().from(users).where(eq(users.phone, formattedPhone)).limit(1);

      // إنشاء JWT token
      const token = jwt.sign(
        { userId: newUser[0].id, phone: formattedPhone },
        ENV.cookieSecret,
        { expiresIn: '30d' }
      );

      // تعيين الكوكي - استخدام نفس اسم الكوكي الرئيسي
      ctx.res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 يوم
        path: '/',
      });

      return { success: true, user: newUser[0] };
    }),

  // تسجيل مباشر بدون OTP (سياسة مؤقتة)
  registerDirect: publicProcedure
    .input(z.object({
      phone: z.string().min(9),
      name: z.string().min(2),
      password: z.string().min(6),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const formattedPhone = formatSaudiPhone(input.phone);

      // التحقق من عدم وجود المستخدم
      const existingUser = await db.select().from(users).where(eq(users.phone, formattedPhone)).limit(1);
      if (existingUser.length > 0) {
        throw new TRPCError({ code: 'CONFLICT', message: 'رقم الهاتف مسجل مسبقاً' });
      }

      // تشفير كلمة المرور
      const hashedPassword = await bcrypt.hash(input.password, 10);

      // إنشاء المستخدم
      await db.insert(users).values({
        phone: formattedPhone,
        name: input.name,
        password: hashedPassword,
        isPhoneVerified: true,
        loginMethod: 'phone',
        openId: `phone_${formattedPhone}_${Date.now()}`,
        role: 'provider',
      });

      // جلب المستخدم الجديد
      const newUser = await db.select().from(users).where(eq(users.phone, formattedPhone)).limit(1);

      // إنشاء JWT token
      const token = jwt.sign(
        { userId: newUser[0].id, phone: formattedPhone },
        ENV.cookieSecret,
        { expiresIn: '30d' }
      );

      // تعيين الكوكي
      ctx.res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000,
        path: '/',
      });

      return { success: true, user: newUser[0] };
    }),

  // إرسال رمز OTP لتسجيل الدخول
  sendLoginOTP: publicProcedure
    .input(z.object({
      phone: z.string().min(9),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const formattedPhone = formatSaudiPhone(input.phone);

      // التحقق من وجود المستخدم
      const existingUser = await db.select().from(users).where(eq(users.phone, formattedPhone)).limit(1);
      if (existingUser.length === 0) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'رقم الهاتف غير مسجل' });
      }

      // توليد رمز OTP
      const otp = generateOTP(formattedPhone);
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 دقائق

      // حذف الرموز القديمة
      await db.delete(otpCodes).where(
        and(
          eq(otpCodes.phone, formattedPhone),
          eq(otpCodes.type, 'login')
        )
      );

      // حفظ الرمز الجديد
      await db.insert(otpCodes).values({
        phone: formattedPhone,
        code: otp,
        type: 'login',
        expiresAt,
      });

      // إرسال SMS
      await sendSMS(formattedPhone, `رمز الدخول الخاص بك في محفل: ${otp}`);

      return { success: true, message: 'تم إرسال رمز التحقق' };
    }),

  // التحقق من OTP وتسجيل الدخول
  verifyLoginOTP: publicProcedure
    .input(z.object({
      phone: z.string().min(9),
      code: z.string().length(6),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const formattedPhone = formatSaudiPhone(input.phone);

      // التحقق من الرمز
      const otpRecord = await db.select().from(otpCodes).where(
        and(
          eq(otpCodes.phone, formattedPhone),
          eq(otpCodes.type, 'login'),
          eq(otpCodes.isUsed, false),
          gt(otpCodes.expiresAt, new Date())
        )
      ).limit(1);

      if (otpRecord.length === 0) {
        console.log(`[OTP] فشل التحقق - لا يوجد رمز صالح للرقم: ${formattedPhone}`);
        throw new TRPCError({ 
          code: 'BAD_REQUEST', 
          message: 'رمز التحقق غير صحيح أو منتهي الصلاحية. الرجاء طلب رمز جديد.' 
        });
      }

      console.log(`[OTP] مقارنة الرمز - المدخل: ${input.code}, المحفوظ: ${otpRecord[0].code}`);

      if (otpRecord[0].code !== input.code) {
        // زيادة عدد المحاولات
        await db.update(otpCodes)
          .set({ attempts: (otpRecord[0].attempts || 0) + 1 })
          .where(eq(otpCodes.id, otpRecord[0].id));

        if ((otpRecord[0].attempts || 0) >= 3) {
          await db.update(otpCodes)
            .set({ isUsed: true })
            .where(eq(otpCodes.id, otpRecord[0].id));
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'تم تجاوز عدد المحاولات المسموح. أعد طلب رمز جديد.' });
        }

        throw new TRPCError({ code: 'BAD_REQUEST', message: 'رمز التحقق غير صحيح' });
      }

      // جلب المستخدم
      const user = await db.select().from(users).where(eq(users.phone, formattedPhone)).limit(1);
      
      if (user.length === 0) {
        console.log(`[OTP] فشل - المستخدم غير موجود: ${formattedPhone}`);
        throw new TRPCError({ code: 'NOT_FOUND', message: 'المستخدم غير موجود' });
      }

      console.log(`[OTP] نجاح التحقق - المستخدم: ${user[0].name}, الدور: ${user[0].role}`);

      // تحديث الرمز كمستخدم
      await db.update(otpCodes)
        .set({ isUsed: true })
        .where(eq(otpCodes.id, otpRecord[0].id));

      // تحديث آخر تسجيل دخول
      await db.update(users)
        .set({ lastSignedIn: new Date() })
        .where(eq(users.id, user[0].id));

      // إنشاء JWT token
      const token = jwt.sign(
        { userId: user[0].id, phone: formattedPhone },
        ENV.cookieSecret,
        { expiresIn: '30d' }
      );

      // تعيين الكوكي - استخدام نفس اسم الكوكي الرئيسي
      ctx.res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 يوم
        path: '/',
      });

      return { success: true, user: user[0] };
    }),

  // تسجيل الدخول بكلمة المرور (بديل)
  loginWithPassword: publicProcedure
    .input(z.object({
      phone: z.string().min(9),
      password: z.string().min(6),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const formattedPhone = formatSaudiPhone(input.phone);

      // جلب المستخدم
      const user = await db.select().from(users).where(eq(users.phone, formattedPhone)).limit(1);
      if (user.length === 0) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'رقم الهاتف غير مسجل' });
      }

      if (!user[0].password) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'لم يتم تعيين كلمة مرور. استخدم تسجيل الدخول بالرمز.' });
      }

      // التحقق من كلمة المرور
      const isValid = await bcrypt.compare(input.password, user[0].password);
      if (!isValid) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'كلمة المرور غير صحيحة' });
      }

      // تحديث آخر تسجيل دخول
      await db.update(users)
        .set({ lastSignedIn: new Date() })
        .where(eq(users.id, user[0].id));

      // إنشاء JWT token
      const token = jwt.sign(
        { userId: user[0].id, phone: formattedPhone },
        ENV.cookieSecret,
        { expiresIn: '30d' }
      );

      // تعيين الكوكي - استخدام نفس اسم الكوكي الرئيسي
      ctx.res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 يوم
        path: '/',
      });

      return { success: true, user: user[0] };
    }),

  // تسجيل الدخول بالإيميل وكلمة المرور (للأدمن)
  loginWithEmailPassword: publicProcedure
    .input(z.object({
      email: z.string().email(),
      password: z.string().min(6),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      // جلب المستخدم بالإيميل
      const user = await db.select().from(users).where(eq(users.email, input.email.toLowerCase())).limit(1);
      if (user.length === 0) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'البريد الإلكتروني غير مسجل' });
      }

      if (!user[0].password) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'لم يتم تعيين كلمة مرور' });
      }

      // التحقق من كلمة المرور
      const isValid = await bcrypt.compare(input.password, user[0].password);
      if (!isValid) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'كلمة المرور غير صحيحة' });
      }

      // تحديث آخر تسجيل دخول
      await db.update(users)
        .set({ lastSignedIn: new Date() })
        .where(eq(users.id, user[0].id));

      // إنشاء JWT token
      const token = jwt.sign(
        { userId: user[0].id, email: input.email },
        ENV.cookieSecret,
        { expiresIn: '30d' }
      );

      // تعيين الكوكي مباشرة في Response Headers
      const cookieValue = `${COOKIE_NAME}=${token}; Max-Age=${30 * 24 * 60 * 60}; Path=/; HttpOnly; SameSite=Lax${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;
      console.log('[loginWithEmailPassword] Setting cookie:', COOKIE_NAME);
      console.log('[loginWithEmailPassword] Token:', token.substring(0, 20) + '...');
      console.log('[loginWithEmailPassword] Cookie value:', cookieValue);
      
      // استخدام setHeader مباشرة لضمان إرسال الكوكي
      ctx.res.setHeader('Set-Cookie', cookieValue);
      console.log('[loginWithEmailPassword] Cookie set successfully');
      console.log('[loginWithEmailPassword] Response headers:', ctx.res.getHeaders());

      return { success: true, user: user[0] };
    }),
});
