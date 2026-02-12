import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * Task Offers Router - نظام ربط المهام بالعروض
 * يتضمن: اختيار العرض، ربطه بالمهمة، إنشاء حجز مباشر
 */

import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { 
  taskOfferLinks, 
  clientTasks, 
  clientEvents, 
  marketplaceOffers, 
  facilities,
  bookings,
  services,
  users
} from "../drizzle/schema";
import { eq, and, desc, sql } from "drizzle-orm";

export const taskOffersRouter = router({
  /**
   * ربط عرض بمهمة معينة
   */
  linkOfferToTask: protectedProcedure
    .input(z.object({
      taskId: zLocalizedNumber(),
      offerId: zLocalizedNumber(),
      eventId: zLocalizedNumber(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });

      // التحقق من ملكية المناسبة
      const [event] = await db
        .select()
        .from(clientEvents)
        .where(and(
          eq(clientEvents.id, input.eventId),
          eq(clientEvents.userId, ctx.user.id)
        ))
        .limit(1);

      if (!event) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المناسبة غير موجودة أو لا تملك صلاحية الوصول" });
      }

      // التحقق من وجود المهمة وأنها تابعة للمناسبة
      const [task] = await db
        .select()
        .from(clientTasks)
        .where(and(
          eq(clientTasks.id, input.taskId),
          eq(clientTasks.eventId, input.eventId)
        ))
        .limit(1);

      if (!task) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المهمة غير موجودة" });
      }

      // الحصول على تفاصيل العرض
      const [offer] = await db
        .select({
          id: marketplaceOffers.id,
          title: marketplaceOffers.title,
          discountedPrice: marketplaceOffers.discountedPrice,
          originalPrice: marketplaceOffers.originalPrice,
          discountPercent: marketplaceOffers.discountPercent,
          facilityId: marketplaceOffers.facilityId,
          facilityName: facilities.name,
          isActive: marketplaceOffers.isActive,
          validUntil: marketplaceOffers.validUntil,
        })
        .from(marketplaceOffers)
        .leftJoin(facilities, eq(marketplaceOffers.facilityId, facilities.id))
        .where(eq(marketplaceOffers.id, input.offerId))
        .limit(1);

      if (!offer) {
        throw new TRPCError({ code: "NOT_FOUND", message: "العرض غير موجود" });
      }

      if (!offer.isActive) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "العرض غير نشط" });
      }

      if (offer.validUntil && new Date(offer.validUntil) < new Date()) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "العرض منتهي الصلاحية" });
      }

      // التحقق من عدم وجود ربط سابق
      const [existingLink] = await db
        .select()
        .from(taskOfferLinks)
        .where(and(
          eq(taskOfferLinks.taskId, input.taskId),
          eq(taskOfferLinks.eventId, input.eventId),
          eq(taskOfferLinks.status, "selected")
        ))
        .limit(1);

      if (existingLink) {
        // تحديث الربط الموجود
        await db
          .update(taskOfferLinks)
          .set({
            offerId: input.offerId,
            offerTitle: offer.title,
            offerPrice: offer.discountedPrice,
            originalPrice: offer.originalPrice,
            discountPercent: offer.discountPercent,
            facilityId: offer.facilityId,
            facilityName: offer.facilityName,
            notes: input.notes,
            updatedAt: new Date(),
          })
          .where(eq(taskOfferLinks.id, existingLink.id));

        return { 
          success: true, 
          linkId: existingLink.id, 
          message: "تم تحديث العرض المرتبط بالمهمة" 
        };
      }

      // إنشاء ربط جديد
      const [result] = await db
        .insert(taskOfferLinks)
        .values({
          taskId: input.taskId,
          offerId: input.offerId,
          eventId: input.eventId,
          userId: ctx.user.id,
          offerTitle: offer.title,
          offerPrice: offer.discountedPrice,
          originalPrice: offer.originalPrice,
          discountPercent: offer.discountPercent,
          facilityId: offer.facilityId,
          facilityName: offer.facilityName,
          status: "selected",
          notes: input.notes,
        });

      // تحديث تكلفة المهمة
      await db
        .update(clientTasks)
        .set({
          estimatedCost: offer.discountedPrice,
          updatedAt: new Date(),
        })
        .where(eq(clientTasks.id, input.taskId));

      return { 
        success: true, 
        linkId: result.insertId, 
        message: "تم ربط العرض بالمهمة بنجاح" 
      };
    }),

  /**
   * إلغاء ربط عرض من مهمة
   */
  unlinkOfferFromTask: protectedProcedure
    .input(z.object({
      taskId: zLocalizedNumber(),
      eventId: zLocalizedNumber(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });

      // التحقق من ملكية المناسبة
      const [event] = await db
        .select()
        .from(clientEvents)
        .where(and(
          eq(clientEvents.id, input.eventId),
          eq(clientEvents.userId, ctx.user.id)
        ))
        .limit(1);

      if (!event) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المناسبة غير موجودة" });
      }

      // تحديث حالة الربط
      await db
        .update(taskOfferLinks)
        .set({
          status: "cancelled",
          updatedAt: new Date(),
        })
        .where(and(
          eq(taskOfferLinks.taskId, input.taskId),
          eq(taskOfferLinks.eventId, input.eventId),
          eq(taskOfferLinks.userId, ctx.user.id),
          eq(taskOfferLinks.status, "selected")
        ));

      return { success: true, message: "تم إلغاء ربط العرض" };
    }),

  /**
   * الحصول على العروض المرتبطة بمناسبة
   */
  getLinkedOffers: protectedProcedure
    .input(z.object({
      eventId: zLocalizedNumber(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });

      const links = await db
        .select({
          id: taskOfferLinks.id,
          taskId: taskOfferLinks.taskId,
          offerId: taskOfferLinks.offerId,
          offerTitle: taskOfferLinks.offerTitle,
          offerPrice: taskOfferLinks.offerPrice,
          originalPrice: taskOfferLinks.originalPrice,
          discountPercent: taskOfferLinks.discountPercent,
          facilityId: taskOfferLinks.facilityId,
          facilityName: taskOfferLinks.facilityName,
          status: taskOfferLinks.status,
          bookingId: taskOfferLinks.bookingId,
          taskName: clientTasks.name,
          taskCategory: clientTasks.category,
        })
        .from(taskOfferLinks)
        .leftJoin(clientTasks, eq(taskOfferLinks.taskId, clientTasks.id))
        .where(and(
          eq(taskOfferLinks.eventId, input.eventId),
          eq(taskOfferLinks.userId, ctx.user.id)
        ))
        .orderBy(desc(taskOfferLinks.createdAt));

      return links;
    }),

  /**
   * إنشاء حجز مباشر من عرض مرتبط بمهمة
   */
  bookLinkedOffer: protectedProcedure
    .input(z.object({
      linkId: zLocalizedNumber(),
      startDate: zLocalizedNumber(), // Unix timestamp
      endDate: zLocalizedNumber(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });

      // الحصول على تفاصيل الربط
      const [link] = await db
        .select()
        .from(taskOfferLinks)
        .where(and(
          eq(taskOfferLinks.id, input.linkId),
          eq(taskOfferLinks.userId, ctx.user.id),
          eq(taskOfferLinks.status, "selected")
        ))
        .limit(1);

      if (!link) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الربط غير موجود أو تم حجزه مسبقاً" });
      }

      // الحصول على تفاصيل العرض
      const [offer] = await db
        .select({
          id: marketplaceOffers.id,
          serviceId: marketplaceOffers.serviceId,
          facilityId: marketplaceOffers.facilityId,
          discountedPrice: marketplaceOffers.discountedPrice,
        })
        .from(marketplaceOffers)
        .where(eq(marketplaceOffers.id, link.offerId))
        .limit(1);

      if (!offer) {
        throw new TRPCError({ code: "NOT_FOUND", message: "العرض غير موجود" });
      }

      // البحث عن خدمة مرتبطة بالعرض أو المنشأة
      let serviceId = offer.serviceId;
      
      if (!serviceId && offer.facilityId) {
        const [service] = await db
          .select({ id: services.id })
          .from(services)
          .where(eq(services.facilityId, offer.facilityId))
          .limit(1);
        
        serviceId = service?.id;
      }

      if (!serviceId) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "لا يمكن إنشاء حجز - لا توجد خدمة مرتبطة بالعرض" });
      }

      // حساب عدد الأيام
      const days = Math.ceil((input.endDate - input.startDate) / (1000 * 60 * 60 * 24)) + 1;
      const totalPrice = parseFloat(offer.discountedPrice || "0") * days;

      // إنشاء الحجز
      const [bookingResult] = await db
        .insert(bookings)
        .values({
          userId: ctx.user.id,
          serviceId: serviceId,
          startDate: input.startDate,
          endDate: input.endDate,
          totalPrice: totalPrice.toString(),
          status: "pending",
          notes: input.notes || `حجز من عرض: ${link.offerTitle}`,
        });

      // تحديث حالة الربط
      await db
        .update(taskOfferLinks)
        .set({
          status: "booked",
          bookingId: bookingResult.insertId,
          updatedAt: new Date(),
        })
        .where(eq(taskOfferLinks.id, input.linkId));

      return { 
        success: true, 
        bookingId: bookingResult.insertId,
        message: "تم إنشاء الحجز بنجاح" 
      };
    }),

  /**
   * الحصول على ملخص العروض والحجوزات لمناسبة
   */
  getEventOffersSummary: protectedProcedure
    .input(z.object({
      eventId: zLocalizedNumber(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });

      const links = await db
        .select({
          status: taskOfferLinks.status,
          offerPrice: taskOfferLinks.offerPrice,
        })
        .from(taskOfferLinks)
        .where(and(
          eq(taskOfferLinks.eventId, input.eventId),
          eq(taskOfferLinks.userId, ctx.user.id)
        ));

      const summary = {
        totalOffers: links.length,
        selectedOffers: links.filter(l => l.status === "selected").length,
        bookedOffers: links.filter(l => l.status === "booked").length,
        cancelledOffers: links.filter(l => l.status === "cancelled").length,
        totalEstimatedCost: links
          .filter(l => l.status !== "cancelled")
          .reduce((sum, l) => sum + parseFloat(l.offerPrice || "0"), 0),
        totalBookedCost: links
          .filter(l => l.status === "booked")
          .reduce((sum, l) => sum + parseFloat(l.offerPrice || "0"), 0),
      };

      return summary;
    }),
});
