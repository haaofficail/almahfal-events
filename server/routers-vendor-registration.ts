import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { vendorRegistrations, users, facilities } from "../drizzle/schema";
import { eq, desc, and, or, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { notifyOwner } from "./_core/notification";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";

// Schema للتحقق من بيانات التسجيل
const registrationSchema = z.object({
  businessName: z.string().min(3, "اسم المنشأة يجب أن يكون 3 أحرف على الأقل").max(200),
  businessType: z.enum(["halls", "catering", "photography", "decoration", "entertainment", "other"]),
  city: z.string().min(2, "يرجى اختيار المدينة"),
  ownerName: z.string().min(3, "اسم المسؤول يجب أن يكون 3 أحرف على الأقل").max(200),
  phone: z.string().regex(/^05\d{8}$/, "رقم الجوال يجب أن يبدأ بـ 05 ويتكون من 10 أرقام"),
  email: z.string().email("البريد الإلكتروني غير صحيح"),
  selectedPlan: z.enum(["basic", "professional", "premium"]).default("basic"),
  notes: z.string().optional(),
});

// ترجمة نوع النشاط
const businessTypeLabels: Record<string, string> = {
  halls: "قاعات ومناسبات",
  catering: "ضيافة وتموين",
  photography: "تصوير وفيديو",
  decoration: "ديكور وتنسيق",
  entertainment: "ترفيه وفعاليات",
  other: "أخرى",
};

// ترجمة الباقة
const planLabels: Record<string, string> = {
  basic: "الباقة الأساسية (مجانية)",
  professional: "الباقة الاحترافية (199 ر.س/شهر)",
  premium: "الباقة المميزة (499 ر.س/شهر)",
};

// ترجمة الحالة
const statusLabels: Record<string, string> = {
  pending: "قيد المراجعة",
  approved: "تمت الموافقة",
  rejected: "مرفوض",
  converted: "تم تحويله لحساب",
};

export const vendorRegistrationRouter = router({
  // تسجيل مورد جديد (عام - لا يحتاج تسجيل دخول)
  register: publicProcedure
    .input(registrationSchema)
    .mutation(async ({ input, ctx }) => {
      // التحقق من عدم وجود طلب سابق بنفس رقم الجوال أو البريد
      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "خطأ في الاتصال بقاعدة البيانات",
        });
      }

      const existingRegistration = await db
        .select()
        .from(vendorRegistrations)
        .where(
          and(
            or(
              eq(vendorRegistrations.phone, input.phone),
              eq(vendorRegistrations.email, input.email)
            ),
            or(
              eq(vendorRegistrations.status, "pending"),
              eq(vendorRegistrations.status, "approved")
            )
          )
        )
        .limit(1);

      if (existingRegistration.length > 0) {
        const existing = existingRegistration[0];
        if (existing.phone === input.phone) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "يوجد طلب تسجيل سابق بنفس رقم الجوال. يرجى التواصل مع الدعم الفني.",
          });
        }
        if (existing.email === input.email) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "يوجد طلب تسجيل سابق بنفس البريد الإلكتروني. يرجى التواصل مع الدعم الفني.",
          });
        }
      }

      // التحقق من عدم وجود مستخدم بنفس رقم الجوال أو البريد
      const existingUser = await db!
        .select()
        .from(users)
        .where(
          or(
            eq(users.phone, input.phone),
            eq(users.email, input.email)
          )
        )
        .limit(1);

      if (existingUser.length > 0) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "يوجد حساب مسجل بالفعل بنفس رقم الجوال أو البريد الإلكتروني. يرجى تسجيل الدخول.",
        });
      }

      // الحصول على معلومات الطلب
      const ipAddress = ctx.req?.headers?.["x-forwarded-for"]?.toString().split(",")[0] || 
                        ctx.req?.socket?.remoteAddress || null;
      const userAgent = ctx.req?.headers?.["user-agent"] || null;

      // إنشاء طلب التسجيل
      const result = await db!.insert(vendorRegistrations).values({
        businessName: input.businessName,
        businessType: input.businessType,
        city: input.city,
        ownerName: input.ownerName,
        phone: input.phone,
        email: input.email,
        selectedPlan: input.selectedPlan,
        notes: input.notes || null,
        source: "landing_page",
        ipAddress,
        userAgent,
      });

      const registrationId = Number(result[0].insertId);

      // إرسال إشعار للمالك
      try {
        await notifyOwner({
          title: "🎉 طلب تسجيل مورد جديد",
          content: `
تم استلام طلب تسجيل مورد جديد:

📋 **معلومات المنشأة:**
- الاسم: ${input.businessName}
- النوع: ${businessTypeLabels[input.businessType]}
- المدينة: ${input.city}

👤 **معلومات المسؤول:**
- الاسم: ${input.ownerName}
- الجوال: ${input.phone}
- البريد: ${input.email}

💼 **الباقة المختارة:** ${planLabels[input.selectedPlan]}

📝 **رقم الطلب:** #${registrationId}

يرجى مراجعة الطلب من لوحة التحكم.
          `.trim(),
        });
      } catch (error) {
        console.error("[VendorRegistration] Failed to notify owner:", error);
      }

      return {
        success: true,
        registrationId,
        message: "تم استلام طلبك بنجاح! سنتواصل معك قريباً.",
      };
    }),

  // الحصول على طلبات التسجيل (للأدمن فقط)
  list: protectedProcedure
    .input(z.object({
      status: z.enum(["all", "pending", "approved", "rejected", "converted"]).default("all"),
      page: zLocalizedNumber().min(1).default(1),
      limit: zLocalizedNumber().min(1).max(100).default(20),
    }))
    .query(async ({ input, ctx }) => {
      // التحقق من صلاحيات الأدمن
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "ليس لديك صلاحية للوصول لهذه الصفحة",
        });
      }

      const offset = (input.page - 1) * input.limit;

      // بناء شرط الفلترة
      const whereCondition = input.status !== "all" 
        ? eq(vendorRegistrations.status, input.status)
        : undefined;

      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "خطأ في الاتصال بقاعدة البيانات",
        });
      }

      // جلب الطلبات
      const registrations = await db
        .select()
        .from(vendorRegistrations)
        .where(whereCondition)
        .orderBy(desc(vendorRegistrations.createdAt))
        .limit(input.limit)
        .offset(offset);

      // جلب العدد الإجمالي
      const countResult = await db!
        .select({ count: sql<number>`count(*)` })
        .from(vendorRegistrations)
        .where(whereCondition);

      const total = countResult[0]?.count || 0;

      return {
        registrations: registrations.map((reg: typeof vendorRegistrations.$inferSelect) => ({
          ...reg,
          businessTypeLabel: businessTypeLabels[reg.businessType],
          planLabel: planLabels[reg.selectedPlan],
          statusLabel: statusLabels[reg.status],
        })),
        pagination: {
          page: input.page,
          limit: input.limit,
          total,
          totalPages: Math.ceil(total / input.limit),
        },
      };
    }),

  // الحصول على تفاصيل طلب (للأدمن فقط)
  getById: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .query(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "ليس لديك صلاحية للوصول لهذه الصفحة",
        });
      }

      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "خطأ في الاتصال بقاعدة البيانات",
        });
      }

      const registration = await db
        .select()
        .from(vendorRegistrations)
        .where(eq(vendorRegistrations.id, input.id))
        .limit(1);

      if (registration.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "الطلب غير موجود",
        });
      }

      return {
        ...registration[0],
        businessTypeLabel: businessTypeLabels[registration[0].businessType],
        planLabel: planLabels[registration[0].selectedPlan],
        statusLabel: statusLabels[registration[0].status],
      };
    }),

  // الموافقة على طلب (للأدمن فقط)
  approve: protectedProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      adminNotes: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "ليس لديك صلاحية لهذا الإجراء",
        });
      }

      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "خطأ في الاتصال بقاعدة البيانات",
        });
      }

      // جلب الطلب
      const registration = await db
        .select()
        .from(vendorRegistrations)
        .where(eq(vendorRegistrations.id, input.id))
        .limit(1);

      if (registration.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "الطلب غير موجود",
        });
      }

      const reg = registration[0];

      if (reg.status !== "pending") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "لا يمكن الموافقة على هذا الطلب - الحالة الحالية: " + statusLabels[reg.status],
        });
      }

      // إنشاء حساب المستخدم
      const userResult = await db.insert(users).values({
        name: reg.ownerName,
        phone: reg.phone,
        email: reg.email,
        role: "provider",
        isPhoneVerified: false,
        isActive: true,
        isVerified: false,
        loginMethod: "phone",
      });

      const userId = Number(userResult[0].insertId);

      // إنشاء المنشأة
      const facilityResult = await db.insert(facilities).values({
        ownerId: userId,
        name: reg.businessName,
        city: reg.city,
        phone: reg.phone,
        email: reg.email,
        isVerified: false,
        isActive: true,
      });

      const facilityId = Number(facilityResult[0].insertId);

      // تحديث حالة الطلب
      await db
        .update(vendorRegistrations)
        .set({
          status: "approved",
          reviewedBy: ctx.user.id,
          reviewedAt: new Date(),
          adminNotes: input.adminNotes || null,
          createdUserId: userId,
          createdFacilityId: facilityId,
        })
        .where(eq(vendorRegistrations.id, input.id));

      return {
        success: true,
        userId,
        facilityId,
        message: "تمت الموافقة على الطلب وإنشاء الحساب بنجاح",
      };
    }),

  // رفض طلب (للأدمن فقط)
  reject: protectedProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      rejectionReason: z.string().min(10, "يرجى كتابة سبب الرفض (10 أحرف على الأقل)"),
    }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "ليس لديك صلاحية لهذا الإجراء",
        });
      }

      const db = await getDb();
      if (!db) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "خطأ في الاتصال بقاعدة البيانات",
        });
      }

      // جلب الطلب
      const registration = await db
        .select()
        .from(vendorRegistrations)
        .where(eq(vendorRegistrations.id, input.id))
        .limit(1);

      if (registration.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "الطلب غير موجود",
        });
      }

      if (registration[0].status !== "pending") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "لا يمكن رفض هذا الطلب - الحالة الحالية: " + statusLabels[registration[0].status],
        });
      }

      // تحديث حالة الطلب
      await db
        .update(vendorRegistrations)
        .set({
          status: "rejected",
          reviewedBy: ctx.user.id,
          reviewedAt: new Date(),
          rejectionReason: input.rejectionReason,
        })
        .where(eq(vendorRegistrations.id, input.id));

      return {
        success: true,
        message: "تم رفض الطلب",
      };
    }),

  // إحصائيات طلبات التسجيل (للأدمن)
  stats: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== "admin") {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "ليس لديك صلاحية للوصول لهذه الصفحة",
      });
    }

    const db = await getDb();
    if (!db) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "خطأ في الاتصال بقاعدة البيانات",
      });
    }

    const stats = await db
      .select({
        status: vendorRegistrations.status,
        count: sql<number>`count(*)`,
      })
      .from(vendorRegistrations)
      .groupBy(vendorRegistrations.status);

    const result = {
      pending: 0,
      approved: 0,
      rejected: 0,
      converted: 0,
      total: 0,
    };

    stats.forEach((stat: { status: string; count: number }) => {
      result[stat.status as keyof typeof result] = stat.count;
      result.total += stat.count;
    });

    return result;
  }),
});
