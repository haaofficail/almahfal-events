import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { inquiries as inquiriesTable, services, facilities, notifications } from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";

/**
 * Inquiries Router - للعملاء
 * يتيح للعملاء إرسال استفسارات للموردين وعرض الأسئلة الشائعة
 */
export const inquiriesRouter = router({
  /**
   * إنشاء استفسار جديد من العميل
   */
  createInquiry: publicProcedure
    .input(
      z.object({
        serviceId: zLocalizedNumber(),
        question: z.string().min(10, "السؤال يجب أن يكون 10 أحرف على الأقل"),
        customerName: z.string().min(2, "الاسم مطلوب"),
        customerEmail: z.string().email("البريد الإلكتروني غير صحيح"),
        customerPhone: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      // التحقق من وجود الخدمة
      const [service] = await db.select().from(services).where(eq(services.id, input.serviceId)).limit(1);
      if (!service) throw new TRPCError({ code: "NOT_FOUND", message: "الخدمة غير موجودة" });

      // الحصول على المنشأة لمعرفة vendorId
      let vendorId = 0;
      if (service.facilityId) {
        const [facility] = await db.select().from(facilities).where(eq(facilities.id, service.facilityId)).limit(1);
        if (facility) vendorId = facility.ownerId;
      }

      // إنشاء الاستفسار
      await db.insert(inquiriesTable).values({
        serviceId: input.serviceId,
        userId: ctx.user?.id || 0, // إذا كان مسجل دخول
        vendorId: vendorId,
        question: input.question,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        customerPhone: input.customerPhone || null,
        status: "pending",
        createdAt: new Date(),
      });

      // الحصول على المنشأة لإرسال إشعار للمورد
      if (service.facilityId) {
        const [facility] = await db.select().from(facilities).where(eq(facilities.id, service.facilityId)).limit(1);
        
        if (facility && facility.ownerId) {
          // إرسال إشعار للمورد
          await db.insert(notifications).values({
            userId: facility.ownerId,
            type: "custom",
            title: "استفسار جديد",
            message: `استفسار جديد من ${input.customerName} حول ${service.title}`,
            relatedId: service.id,
            isRead: false,
            createdAt: new Date(),
          });
        }
      }

      return { success: true, message: "تم إرسال استفسارك بنجاح. سيتم الرد عليك قريباً." };
    }),

  /**
   * الحصول على استفسارات خدمة معينة (للعرض العام - Q&A)
   * يعرض فقط الأسئلة التي تم الرد عليها
   */
  getServiceInquiries: publicProcedure
    .input(
      z.object({
        serviceId: zLocalizedNumber(),
        limit: zLocalizedNumber().default(10),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      // الحصول على الأسئلة المجابة فقط
      const inquiriesList = await db
        .select()
        .from(inquiriesTable)
        .where(and(eq(inquiriesTable.serviceId, input.serviceId), eq(inquiriesTable.status, "answered")))
        .orderBy(desc(inquiriesTable.createdAt))
        .limit(input.limit);

      return inquiriesList;
    }),

  /**
   * الحصول على استفسارات العميل الخاصة (إذا كان مسجل دخول)
   */
  getMyInquiries: protectedProcedure
    .input(
      z.object({
        page: zLocalizedNumber().default(1),
        limit: zLocalizedNumber().default(20),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const offset = (input.page - 1) * input.limit;

      // الحصول على استفسارات العميل
      const inquiriesList = await db
        .select()
        .from(inquiriesTable)
        .where(eq(inquiriesTable.userId, ctx.user.id))
        .orderBy(desc(inquiriesTable.createdAt))
        .limit(input.limit)
        .offset(offset);

      // إثراء البيانات بمعلومات الخدمة
      const enrichedInquiries = await Promise.all(
        inquiriesList.map(async (inquiry) => {
          const [service] = await db.select().from(services).where(eq(services.id, inquiry.serviceId)).limit(1);
          
          return {
            ...inquiry,
            serviceName: service?.title || "خدمة غير معروفة",
          };
        })
      );

      // حساب العدد الإجمالي
      const [{ count }] = await db
        .select({ count: inquiriesTable.id })
        .from(inquiriesTable)
        .where(eq(inquiriesTable.userId, ctx.user.id));

      return {
        inquiries: enrichedInquiries,
        total: count || 0,
        pages: Math.ceil((count || 0) / input.limit),
      };
    }),
});
