import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { users, otpCodes, facilities } from "../drizzle/schema";
import { eq, and, desc, gte } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import * as bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ENV } from "./_core/env";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";

// ⚠️ وضع التطوير: تعطيل OTP مؤقتاً لتجربة النظام
const DEV_MODE = true; // تغيير إلى false لتفعيل OTP

// أرقام الديمو التي تستخدم OTP ثابت (1234)
const DEMO_PHONES = [
  "966500000001", // أدمن
  "966500000002", // مقدم خدمة 1
  "966500000003", // مقدم خدمة 2
  "966500000004", // مقدم خدمة 3
  "966500000005", // عميل 1
  "966500000006", // عميل 2
];
const DEMO_OTP = "123456"; // OTP ثابت للديمو

// توليد رمز OTP عشوائي من 6 أرقام
function generateOTP(phone: string): string {
  // إذا كان رقم ديمو، استخدم OTP ثابت
  if (DEMO_PHONES.includes(phone)) {
    return DEMO_OTP;
  }
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// توليد رمز إحالة عشوائي
function generateReferralCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// تنسيق رقم الهاتف السعودي
function formatSaudiPhone(phone: string): string {
  let cleaned = phone.replace(/[\s\-\(\)]/g, "");
  if (cleaned.startsWith("05")) {
    cleaned = "966" + cleaned.substring(1);
  } else if (cleaned.startsWith("5") && cleaned.length === 9) {
    cleaned = "966" + cleaned;
  } else if (cleaned.startsWith("+966")) {
    cleaned = cleaned.substring(1);
  } else if (cleaned.startsWith("00966")) {
    cleaned = cleaned.substring(2);
  }
  return cleaned;
}

// التحقق من صحة رقم الهاتف السعودي
function isValidSaudiPhone(phone: string): boolean {
  const formatted = formatSaudiPhone(phone);
  return /^9665\d{8}$/.test(formatted);
}

export const mahfalAuthRouter = router({
  // إرسال رمز OTP
  sendOTP: publicProcedure
    .input(z.object({
      phone: z.string().min(9, "رقم الهاتف مطلوب"),
      type: z.enum(["register", "login", "reset"]),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      const formattedPhone = formatSaudiPhone(input.phone);
      
      if (!isValidSaudiPhone(input.phone)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "رقم الهاتف غير صحيح" });
      }
      
      const [existingUser] = await db.select().from(users).where(eq(users.phone, formattedPhone)).limit(1);
      
      if (input.type === "register" && existingUser) {
        throw new TRPCError({ code: "CONFLICT", message: "رقم الهاتف مسجل مسبقاً" });
      }
      
      if ((input.type === "login" || input.type === "reset") && !existingUser) {
        throw new TRPCError({ code: "NOT_FOUND", message: "رقم الهاتف غير مسجل" });
      }
      
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const recentAttempts = await db.select().from(otpCodes).where(and(eq(otpCodes.phone, formattedPhone), gte(otpCodes.createdAt, oneHourAgo)));
      
      if (recentAttempts.length >= 5) {
        throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "تم تجاوز الحد المسموح. حاول بعد ساعة." });
      }
      
      const otp = generateOTP(formattedPhone);
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
      
      await db.insert(otpCodes).values({
        phone: formattedPhone,
        code: otp,
        type: input.type,
        expiresAt: expiresAt,
        isUsed: false,
        attempts: 0,
      });
      
      console.log(`[OTP] رمز التحقق لـ ${formattedPhone}: ${otp}`);
      
      return { success: true, message: "تم إرسال رمز التحقق", devOtp: otp };
    }),

  // التحقق من رمز OTP
  verifyOTP: publicProcedure
    .input(z.object({
      phone: z.string(),
      code: z.string().length(6, "رمز التحقق يجب أن يكون 6 أرقام"),
      type: z.enum(["register", "login", "reset"]),
    }))
    .mutation(async ({ input }) => {
      // ⚠️ وضع التطوير: تخطي OTP مؤقتاً
      if (DEV_MODE) {
        console.log(`[DEV MODE] تخطي التحقق من OTP لـ ${input.phone}`);
        return { success: true, message: "تم التحقق بنجاح (وضع التطوير)", verified: true };
      }
      
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      const formattedPhone = formatSaudiPhone(input.phone);
      
      const [otpRecord] = await db.select().from(otpCodes).where(and(eq(otpCodes.phone, formattedPhone), eq(otpCodes.type, input.type), eq(otpCodes.isUsed, false))).orderBy(desc(otpCodes.createdAt)).limit(1);
      
      if (!otpRecord) {
        throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على رمز تحقق" });
      }
      
      if (new Date() > otpRecord.expiresAt) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "انتهت صلاحية رمز التحقق" });
      }
      
      if ((otpRecord.attempts || 0) >= 3) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "تم تجاوز عدد المحاولات المسموح" });
      }
      
      if (otpRecord.code !== input.code) {
        await db.update(otpCodes).set({ attempts: (otpRecord.attempts || 0) + 1 }).where(eq(otpCodes.id, otpRecord.id));
        throw new TRPCError({ code: "BAD_REQUEST", message: "رمز التحقق غير صحيح" });
      }
      
      await db.update(otpCodes).set({ isUsed: true }).where(eq(otpCodes.id, otpRecord.id));
      
      return { success: true, message: "تم التحقق بنجاح", verified: true };
    }),

  // تسجيل حساب جديد
  register: publicProcedure
    .input(z.object({
      phone: z.string(),
      name: z.string().min(2, "الاسم مطلوب"),
      password: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
      role: z.enum(["user", "provider"]).default("user"),
      referralCode: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      const formattedPhone = formatSaudiPhone(input.phone);
      
      const [existingUser] = await db.select().from(users).where(eq(users.phone, formattedPhone)).limit(1);
      
      if (existingUser) {
        throw new TRPCError({ code: "CONFLICT", message: "رقم الهاتف مسجل مسبقاً" });
      }
      
      let referredById: number | null = null;
      if (input.referralCode) {
        const [referrer] = await db.select().from(users).where(eq(users.referralCode, input.referralCode)).limit(1);
        if (referrer) referredById = referrer.id;
      }
      
      const hashedPassword = await bcrypt.hash(input.password, 10);
      const newReferralCode = generateReferralCode();
      
      const [newUser] = await db.insert(users).values({
        phone: formattedPhone,
        name: input.name,
        password: hashedPassword,
        role: input.role,
        isPhoneVerified: true,
        loginMethod: "phone",
        referralCode: newReferralCode,
        referredBy: referredById,
      });
      
      const userId = (newUser as any).insertId;
      
      const token = jwt.sign({ userId: userId, phone: formattedPhone, role: input.role }, ENV.cookieSecret, { expiresIn: "30d" });
      
      return { success: true, message: "تم إنشاء الحساب بنجاح", token: token, user: { id: userId, name: input.name, phone: formattedPhone, role: input.role } };
    }),

  // تسجيل الدخول بكلمة المرور
  loginWithPassword: publicProcedure
    .input(z.object({ phone: z.string(), password: z.string() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      const formattedPhone = formatSaudiPhone(input.phone);
      const [user] = await db.select().from(users).where(eq(users.phone, formattedPhone)).limit(1);
      
      if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "رقم الهاتف غير مسجل" });
      if (!user.password) throw new TRPCError({ code: "BAD_REQUEST", message: "يرجى تسجيل الدخول برمز التحقق" });
      
      const isValidPassword = await bcrypt.compare(input.password, user.password);
      if (!isValidPassword) throw new TRPCError({ code: "UNAUTHORIZED", message: "كلمة المرور غير صحيحة" });
      
      await db.update(users).set({ lastSignedIn: new Date() }).where(eq(users.id, user.id));
      
      const token = jwt.sign({ userId: user.id, phone: formattedPhone, role: user.role }, ENV.cookieSecret, { expiresIn: "30d" });
      
      return { success: true, message: "تم تسجيل الدخول بنجاح", token: token, user: { id: user.id, name: user.name, phone: user.phone, role: user.role, avatar: user.avatar } };
    }),

  // تسجيل الدخول برمز OTP
  loginWithOTP: publicProcedure
    .input(z.object({ phone: z.string() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      const formattedPhone = formatSaudiPhone(input.phone);
      const [user] = await db.select().from(users).where(eq(users.phone, formattedPhone)).limit(1);
      
      if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "رقم الهاتف غير مسجل" });
      
      await db.update(users).set({ lastSignedIn: new Date() }).where(eq(users.id, user.id));
      
      const token = jwt.sign({ userId: user.id, phone: formattedPhone, role: user.role }, ENV.cookieSecret, { expiresIn: "30d" });
      
      return { success: true, message: "تم تسجيل الدخول بنجاح", token: token, user: { id: user.id, name: user.name, phone: user.phone, role: user.role, avatar: user.avatar } };
    }),

  // استعادة كلمة المرور
  resetPassword: publicProcedure
    .input(z.object({ phone: z.string(), newPassword: z.string().min(6) }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      const formattedPhone = formatSaudiPhone(input.phone);
      const [user] = await db.select().from(users).where(eq(users.phone, formattedPhone)).limit(1);
      
      if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "رقم الهاتف غير مسجل" });
      
      const hashedPassword = await bcrypt.hash(input.newPassword, 10);
      await db.update(users).set({ password: hashedPassword }).where(eq(users.id, user.id));
      
      return { success: true, message: "تم تغيير كلمة المرور بنجاح" };
    }),

  // الحصول على بيانات المستخدم الحالي
  me: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
    
    const [user] = await db.select({ id: users.id, name: users.name, phone: users.phone, email: users.email, avatar: users.avatar, role: users.role, referralCode: users.referralCode, createdAt: users.createdAt }).from(users).where(eq(users.id, ctx.user.id)).limit(1);
    
    if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "المستخدم غير موجود" });
    
    let facility = null;
    if (user.role === "provider") {
      const [facilityData] = await db.select().from(facilities).where(eq(facilities.ownerId, user.id)).limit(1);
      facility = facilityData;
    }
    
    return { ...user, facility };
  }),

  // تسجيل الخروج
  logout: protectedProcedure.mutation(async () => {
    return { success: true, message: "تم تسجيل الخروج" };
  }),

  // الحصول على جميع المستخدمين (للأدمن)
  getAllUsers: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
    
    // التحقق من صلاحية الأدمن
    const [currentUser] = await db.select().from(users).where(eq(users.id, ctx.user.id)).limit(1);
    if (!currentUser || currentUser.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بهذا الإجراء" });
    }
    
    const allUsers = await db.select({
      id: users.id,
      name: users.name,
      phone: users.phone,
      email: users.email,
      role: users.role,
      avatar: users.avatar,
      createdAt: users.createdAt,
    }).from(users).orderBy(desc(users.createdAt));
    
    return allUsers;
  }),

  // تحديث دور المستخدم (للأدمن)
  updateUserRole: protectedProcedure
    .input(z.object({
      userId: zLocalizedNumber(),
      role: z.enum(["user", "provider", "admin"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      
      // التحقق من صلاحية الأدمن
      const [currentUser] = await db.select().from(users).where(eq(users.id, ctx.user.id)).limit(1);
      if (!currentUser || currentUser.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بهذا الإجراء" });
      }
      
      await db.update(users).set({ role: input.role }).where(eq(users.id, input.userId));
      
      return { success: true, message: "تم تحديث دور المستخدم بنجاح" };
    }),
});
