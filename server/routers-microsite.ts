import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
import { vendorMicrosites, micrositeServices, externalBookings, distancePricingSettings, messageLogs, bookingSourceStats, facilities, services, users, reviews, marketplaceOffers } from "../drizzle/schema";
import { eq, and, desc, gte, lte, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

// ============================================
// Microsite Router - إدارة الصفحة الخارجية
// ============================================

export const micrositeRouter = router({
  // الحصول على إعدادات الموقع
  getSettings: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

    const [microsite] = await db
      .select()
      .from(vendorMicrosites)
      .where(eq(vendorMicrosites.userId, ctx.user.id))
      .limit(1);
    
    return microsite || null;
  }),

  // إنشاء أو تحديث إعدادات الموقع
  upsertSettings: protectedProcedure
    .input(z.object({
      slug: z.string().min(3).max(50).regex(/^[a-z0-9-]+$/, "يجب أن يحتوي على أحرف إنجليزية صغيرة وأرقام وشرطات فقط"),
      displayName: z.string().max(200).optional(),
      description: z.string().optional(),
      shortDescription: z.string().max(300).optional(),
      logoUrl: z.string().optional(),
      coverUrl: z.string().optional(),
      galleryUrls: z.array(z.string()).optional(),
      whatsappNumber: z.string().max(20).optional(),
      phoneNumber: z.string().max(20).optional(),
      email: z.string().email().optional(),
      coveredCities: z.array(z.string()).optional(),
      cancellationPolicy: z.string().optional(),
      depositPercentage: zLocalizedNumber().min(0).max(100).optional(),
      preparationTime: zLocalizedNumber().min(0).optional(),
      reminderSettings: z.array(z.object({
        value: zLocalizedNumber(),
        unit: z.enum(["minutes", "hours", "days"]),
        channel: z.enum(["sms", "whatsapp", "email"])
      })).optional(),
      autoAcceptBookings: z.boolean().optional(),
      maxDailyBookings: zLocalizedNumber().min(1).optional(),
      workingHours: z.record(z.string(), z.object({
        start: z.string(),
        end: z.string(),
        isOpen: z.boolean()
      })).optional(),
      holidays: z.array(z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      // التحقق من أن المستخدم مورد
      if (ctx.user.role !== "provider" && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "هذه الميزة متاحة لمقدمي الخدمات فقط" });
      }

      // الحصول على المنشأة
      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.ownerId, ctx.user.id))
        .limit(1);

      if (!facility) {
        throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على منشأة" });
      }

      // التحقق من أن الـ slug غير مستخدم
      const [existingSlug] = await db
        .select()
        .from(vendorMicrosites)
        .where(and(
          eq(vendorMicrosites.slug, input.slug),
          sql`${vendorMicrosites.userId} != ${ctx.user.id}`
        ))
        .limit(1);

      if (existingSlug) {
        throw new TRPCError({ code: "CONFLICT", message: "هذا الرابط مستخدم بالفعل، اختر رابطاً آخر" });
      }

      // التحقق من وجود إعدادات سابقة
      const [existing] = await db
        .select()
        .from(vendorMicrosites)
        .where(eq(vendorMicrosites.userId, ctx.user.id))
        .limit(1);

      if (existing) {
        // تحديث
        await db
          .update(vendorMicrosites)
          .set({
            ...input,
            updatedAt: new Date()
          })
          .where(eq(vendorMicrosites.userId, ctx.user.id));
        
        return { success: true, id: existing.id };
      } else {
        // إنشاء جديد
        const [result] = await db
          .insert(vendorMicrosites)
          .values({
            userId: ctx.user.id,
            facilityId: facility.id,
            ...input
          });
        
        return { success: true, id: result.insertId };
      }
    }),

  // تغيير حالة النشر
  updateStatus: protectedProcedure
    .input(z.object({
      status: z.enum(["draft", "published", "paused"])
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const [microsite] = await db
        .select()
        .from(vendorMicrosites)
        .where(eq(vendorMicrosites.userId, ctx.user.id))
        .limit(1);

      if (!microsite) {
        throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على إعدادات الموقع" });
      }

      await db
        .update(vendorMicrosites)
        .set({
          status: input.status,
          publishedAt: input.status === "published" ? new Date() : microsite.publishedAt
        })
        .where(eq(vendorMicrosites.userId, ctx.user.id));

      return { success: true };
    }),

  // الحصول على الصفحة العامة (بدون تسجيل دخول)
  getPublicPage: publicProcedure
    .input(z.object({
      slug: z.string()
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      // الحصول على بيانات الموقع
      const [microsite] = await db
        .select()
        .from(vendorMicrosites)
        .where(and(
          eq(vendorMicrosites.slug, input.slug),
          eq(vendorMicrosites.status, "published")
        ))
        .limit(1);

      if (!microsite) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الصفحة غير موجودة" });
      }

      // زيادة عدد المشاهدات
      await db
        .update(vendorMicrosites)
        .set({ totalViews: sql`${vendorMicrosites.totalViews} + 1` })
        .where(eq(vendorMicrosites.id, microsite.id));

      // الحصول على المنشأة
      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.id, microsite.facilityId))
        .limit(1);

      // الحصول على الخدمات
      const vendorServices = await db
        .select({
          id: services.id,
          title: services.title,
          description: services.description,
          pricePerDay: services.pricePerDay,
          pricePerHour: services.pricePerHour,
          categoryId: services.categoryId,
        })
        .from(services)
        .where(and(
          eq(services.facilityId, microsite.facilityId),
          eq(services.isAvailable, true)
        ));

      // الحصول على التقييمات الموافق عليها
      const approvedReviews = await db
        .select({
          id: reviews.id,
          rating: reviews.rating,
          comment: reviews.comment,
          customerName: users.name,
          createdAt: reviews.createdAt,
          response: reviews.response,
          isVerifiedPurchase: reviews.isVerifiedPurchase,
        })
        .from(reviews)
        .leftJoin(users, eq(reviews.userId, users.id))
        .where(and(
          eq(reviews.facilityId, microsite.facilityId),
          eq(reviews.status, "approved")
        ))
        .orderBy(desc(reviews.createdAt))
        .limit(20);

      // الحصول على العروض النشطة
      const activeOffers = await db
        .select({
          id: marketplaceOffers.id,
          title: marketplaceOffers.title,
          description: marketplaceOffers.description,
          originalPrice: marketplaceOffers.originalPrice,
          discountedPrice: marketplaceOffers.discountedPrice,
          discountPercent: marketplaceOffers.discountPercent,
          imageUrl: marketplaceOffers.imageUrl,
          validUntil: marketplaceOffers.validUntil,
          terms: marketplaceOffers.terms,
        })
        .from(marketplaceOffers)
        .where(and(
          eq(marketplaceOffers.facilityId, microsite.facilityId),
          eq(marketplaceOffers.isActive, true),
          eq(marketplaceOffers.status, "approved"),
          gte(marketplaceOffers.validUntil, new Date())
        ))
        .orderBy(desc(marketplaceOffers.createdAt))
        .limit(10);

      return {
        microsite: {
          ...microsite,
          isVerified: facility?.isVerified ?? false
        },
        facility,
        services: vendorServices,
        reviews: approvedReviews,
        offers: activeOffers
      };
    }),

  // إدارة الخدمات المعروضة
  updateServiceVisibility: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      isVisible: z.boolean(),
      sortOrder: zLocalizedNumber().optional()
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const [microsite] = await db
        .select()
        .from(vendorMicrosites)
        .where(eq(vendorMicrosites.userId, ctx.user.id))
        .limit(1);

      if (!microsite) {
        throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على إعدادات الموقع" });
      }

      // التحقق من وجود سجل
      const [existing] = await db
        .select()
        .from(micrositeServices)
        .where(and(
          eq(micrositeServices.micrositeId, microsite.id),
          eq(micrositeServices.serviceId, input.serviceId)
        ))
        .limit(1);

      if (existing) {
        await db
          .update(micrositeServices)
          .set({
            isVisible: input.isVisible,
            sortOrder: input.sortOrder ?? existing.sortOrder
          })
          .where(eq(micrositeServices.id, existing.id));
      } else {
        await db
          .insert(micrositeServices)
          .values({
            micrositeId: microsite.id,
            serviceId: input.serviceId,
            isVisible: input.isVisible,
            sortOrder: input.sortOrder ?? 0
          });
      }

      return { success: true };
    }),
});

// ============================================
// External Bookings Router - الحجوزات الخارجية
// ============================================

export const externalBookingsRouter = router({
  // إنشاء حجز خارجي (يدوي)
  create: protectedProcedure
    .input(z.object({
      source: z.enum(["qr", "bio", "link", "manual", "whatsapp", "phone", "instagram", "previous_client", "other_platform"]),
      customerName: z.string().min(2).max(200),
      customerPhone: z.string().min(10).max(20),
      customerEmail: z.string().email().optional(),
      serviceId: zLocalizedNumber().optional(),
      serviceName: z.string().max(200).optional(),
      bookingDate: z.string(), // ISO date string
      startTime: z.string().optional(),
      endTime: z.string().optional(),
      totalPrice: zLocalizedNumber().min(0),
      depositAmount: zLocalizedNumber().min(0).optional(),
      notes: z.string().optional(),
      internalNotes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      // التحقق من أن المستخدم مورد
      if (ctx.user.role !== "provider" && ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "هذه الميزة متاحة لمقدمي الخدمات فقط" });
      }

      // الحصول على المنشأة
      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.ownerId, ctx.user.id))
        .limit(1);

      if (!facility) {
        throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على منشأة" });
      }

      // التحقق من عدم وجود تعارض
      const bookingDate = new Date(input.bookingDate);
      const existingBookings = await db
        .select()
        .from(externalBookings)
        .where(and(
          eq(externalBookings.facilityId, facility.id),
          eq(externalBookings.bookingDate, bookingDate),
          sql`${externalBookings.status} NOT IN ('cancelled', 'no_show')`
        ));

      // التحقق من الحد اليومي
      const [microsite] = await db
        .select()
        .from(vendorMicrosites)
        .where(eq(vendorMicrosites.userId, ctx.user.id))
        .limit(1);

      const maxDaily = microsite?.maxDailyBookings ?? 10;
      if (existingBookings.length >= maxDaily) {
        throw new TRPCError({ code: "CONFLICT", message: `تم الوصول للحد الأقصى من الحجوزات اليومية (${maxDaily})` });
      }

      // حساب رسوم المسافة إذا كانت مفعلة
      const distanceFee = 0;
      const distanceKm = null;

      // إنشاء الحجز
      const [result] = await db
        .insert(externalBookings)
        .values({
          vendorId: ctx.user.id,
          facilityId: facility.id,
          source: input.source,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          customerEmail: input.customerEmail,
          serviceId: input.serviceId,
          serviceName: input.serviceName,
          bookingDate: bookingDate,
          startTime: input.startTime,
          endTime: input.endTime,
          totalPrice: String(input.totalPrice),
          depositAmount: String(input.depositAmount ?? 0),
          distanceFee: String(distanceFee),
          distanceKm: distanceKm ? String(distanceKm) : null,
          notes: input.notes,
          internalNotes: input.internalNotes,
          status: microsite?.autoAcceptBookings ? "confirmed" : "pending"
        });

      // تحديث إحصائيات الموقع
      if (microsite) {
        await db
          .update(vendorMicrosites)
          .set({ totalBookings: sql`${vendorMicrosites.totalBookings} + 1` })
          .where(eq(vendorMicrosites.id, microsite.id));
      }

      return { success: true, id: result.insertId };
    }),

  // قائمة الحجوزات الخارجية
  list: protectedProcedure
    .input(z.object({
      status: z.enum(["pending", "confirmed", "in_progress", "completed", "cancelled", "no_show", "all"]).optional(),
      source: z.enum(["qr", "bio", "link", "manual", "whatsapp", "phone", "instagram", "previous_client", "other_platform", "all"]).optional(),
      fromDate: z.string().optional(),
      toDate: z.string().optional(),
      page: zLocalizedNumber().min(1).default(1),
      limit: zLocalizedNumber().min(1).max(100).default(20),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const conditions = [eq(externalBookings.vendorId, ctx.user.id)];

      if (input.status && input.status !== "all") {
        conditions.push(eq(externalBookings.status, input.status));
      }

      if (input.source && input.source !== "all") {
        conditions.push(eq(externalBookings.source, input.source));
      }

      if (input.fromDate) {
        conditions.push(gte(externalBookings.bookingDate, new Date(input.fromDate)));
      }

      if (input.toDate) {
        conditions.push(lte(externalBookings.bookingDate, new Date(input.toDate)));
      }

      const offset = (input.page - 1) * input.limit;

      const bookings = await db
        .select()
        .from(externalBookings)
        .where(and(...conditions))
        .orderBy(desc(externalBookings.bookingDate))
        .limit(input.limit)
        .offset(offset);

      // الحصول على العدد الإجمالي
      const [countResult] = await db
        .select({ count: sql<number>`COUNT(*)` })
        .from(externalBookings)
        .where(and(...conditions));

      return {
        bookings,
        total: countResult.count,
        page: input.page,
        totalPages: Math.ceil(countResult.count / input.limit)
      };
    }),

  // تحديث حالة الحجز
  updateStatus: protectedProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      status: z.enum(["pending", "confirmed", "in_progress", "completed", "cancelled", "no_show"])
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const [booking] = await db
        .select()
        .from(externalBookings)
        .where(and(
          eq(externalBookings.id, input.id),
          eq(externalBookings.vendorId, ctx.user.id)
        ))
        .limit(1);

      if (!booking) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الحجز غير موجود" });
      }

      await db
        .update(externalBookings)
        .set({ status: input.status })
        .where(eq(externalBookings.id, input.id));

      return { success: true };
    }),

  // تحديث بيانات الحجز
  update: protectedProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      customerName: z.string().min(2).max(200).optional(),
      customerPhone: z.string().min(10).max(20).optional(),
      customerEmail: z.string().email().optional(),
      bookingDate: z.string().optional(),
      startTime: z.string().optional(),
      endTime: z.string().optional(),
      totalPrice: zLocalizedNumber().min(0).optional(),
      depositAmount: zLocalizedNumber().min(0).optional(),
      depositPaid: z.boolean().optional(),
      notes: z.string().optional(),
      internalNotes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const [booking] = await db
        .select()
        .from(externalBookings)
        .where(and(
          eq(externalBookings.id, input.id),
          eq(externalBookings.vendorId, ctx.user.id)
        ))
        .limit(1);

      if (!booking) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الحجز غير موجود" });
      }

      const updateData: Record<string, unknown> = {};
      
      if (input.customerName) updateData.customerName = input.customerName;
      if (input.customerPhone) updateData.customerPhone = input.customerPhone;
      if (input.customerEmail !== undefined) updateData.customerEmail = input.customerEmail;
      if (input.bookingDate) updateData.bookingDate = new Date(input.bookingDate);
      if (input.startTime !== undefined) updateData.startTime = input.startTime;
      if (input.endTime !== undefined) updateData.endTime = input.endTime;
      if (input.totalPrice !== undefined) updateData.totalPrice = String(input.totalPrice);
      if (input.depositAmount !== undefined) updateData.depositAmount = String(input.depositAmount);
      if (input.depositPaid !== undefined) {
        updateData.depositPaid = input.depositPaid;
        if (input.depositPaid) updateData.depositPaidAt = new Date();
      }
      if (input.notes !== undefined) updateData.notes = input.notes;
      if (input.internalNotes !== undefined) updateData.internalNotes = input.internalNotes;

      await db
        .update(externalBookings)
        .set(updateData)
        .where(eq(externalBookings.id, input.id));

      return { success: true };
    }),

  // حذف حجز
  delete: protectedProcedure
    .input(z.object({
      id: zLocalizedNumber()
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const [booking] = await db
        .select()
        .from(externalBookings)
        .where(and(
          eq(externalBookings.id, input.id),
          eq(externalBookings.vendorId, ctx.user.id)
        ))
        .limit(1);

      if (!booking) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الحجز غير موجود" });
      }

      await db
        .delete(externalBookings)
        .where(eq(externalBookings.id, input.id));

      return { success: true };
    }),

  // الحصول على إحصائيات المصادر
  getSourceStats: protectedProcedure
    .input(z.object({
      fromDate: z.string().optional(),
      toDate: z.string().optional(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const conditions = [eq(externalBookings.vendorId, ctx.user.id)];

      if (input.fromDate) {
        conditions.push(gte(externalBookings.bookingDate, new Date(input.fromDate)));
      }

      if (input.toDate) {
        conditions.push(lte(externalBookings.bookingDate, new Date(input.toDate)));
      }

      const stats = await db
        .select({
          source: externalBookings.source,
          count: sql<number>`COUNT(*)`,
          totalRevenue: sql<string>`SUM(CAST(${externalBookings.totalPrice} AS DECIMAL(12,2)))`
        })
        .from(externalBookings)
        .where(and(...conditions))
        .groupBy(externalBookings.source);

      return stats;
    }),
});

// ============================================
// Distance Pricing Router - تسعير المسافة
// ============================================

export const distancePricingRouter = router({
  // الحصول على الإعدادات
  getSettings: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

    const [settings] = await db
      .select()
      .from(distancePricingSettings)
      .where(eq(distancePricingSettings.vendorId, ctx.user.id))
      .limit(1);

    return settings || null;
  }),

  // تحديث الإعدادات
  updateSettings: protectedProcedure
    .input(z.object({
      isEnabled: z.boolean(),
      originAddress: z.string().optional(),
      originLat: zLocalizedNumber().optional(),
      originLng: zLocalizedNumber().optional(),
      originCity: z.string().optional(),
      freeDistanceKm: zLocalizedNumber().min(0).optional(),
      pricingTiers: z.array(z.object({
        fromKm: zLocalizedNumber(),
        toKm: zLocalizedNumber(),
        pricePerKm: zLocalizedNumber(),
        fixedPrice: zLocalizedNumber().optional()
      })).optional(),
      maxDistanceKm: zLocalizedNumber().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const [existing] = await db
        .select()
        .from(distancePricingSettings)
        .where(eq(distancePricingSettings.vendorId, ctx.user.id))
        .limit(1);

      if (existing) {
        await db
          .update(distancePricingSettings)
          .set({
            ...input,
            originLat: input.originLat ? String(input.originLat) : null,
            originLng: input.originLng ? String(input.originLng) : null,
            freeDistanceKm: input.freeDistanceKm ? String(input.freeDistanceKm) : "0.00",
            maxDistanceKm: input.maxDistanceKm ? String(input.maxDistanceKm) : null,
          })
          .where(eq(distancePricingSettings.vendorId, ctx.user.id));
      } else {
        await db
          .insert(distancePricingSettings)
          .values({
            vendorId: ctx.user.id,
            ...input,
            originLat: input.originLat ? String(input.originLat) : null,
            originLng: input.originLng ? String(input.originLng) : null,
            freeDistanceKm: input.freeDistanceKm ? String(input.freeDistanceKm) : "0.00",
            maxDistanceKm: input.maxDistanceKm ? String(input.maxDistanceKm) : null,
          });
      }

      return { success: true };
    }),

  // حساب رسوم المسافة
  calculateFee: publicProcedure
    .input(z.object({
      vendorId: zLocalizedNumber(),
      destinationLat: zLocalizedNumber(),
      destinationLng: zLocalizedNumber(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const [settings] = await db
        .select()
        .from(distancePricingSettings)
        .where(and(
          eq(distancePricingSettings.vendorId, input.vendorId),
          eq(distancePricingSettings.isEnabled, true)
        ))
        .limit(1);

      if (!settings || !settings.originLat || !settings.originLng) {
        return { fee: 0, distanceKm: 0, enabled: false };
      }

      // حساب المسافة (Haversine formula)
      const R = 6371; // نصف قطر الأرض بالكيلومتر
      const dLat = (input.destinationLat - Number(settings.originLat)) * Math.PI / 180;
      const dLon = (input.destinationLng - Number(settings.originLng)) * Math.PI / 180;
      const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(Number(settings.originLat) * Math.PI / 180) * Math.cos(input.destinationLat * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      const distanceKm = R * c;

      // التحقق من الحد الأقصى
      if (settings.maxDistanceKm && distanceKm > Number(settings.maxDistanceKm)) {
        return { fee: -1, distanceKm, enabled: true, message: "خارج نطاق التغطية" };
      }

      // حساب الرسوم
      const freeDistance = Number(settings.freeDistanceKm) || 0;
      const chargeableDistance = Math.max(0, distanceKm - freeDistance);

      let fee = 0;
      const tiers = settings.pricingTiers as Array<{
        fromKm: number;
        toKm: number;
        pricePerKm: number;
        fixedPrice?: number;
      }> || [];

      for (const tier of tiers) {
        if (chargeableDistance >= tier.fromKm && chargeableDistance <= tier.toKm) {
          if (tier.fixedPrice !== undefined) {
            fee = tier.fixedPrice;
          } else {
            fee = (chargeableDistance - tier.fromKm) * tier.pricePerKm;
          }
          break;
        }
      }

      return { fee: Math.round(fee * 100) / 100, distanceKm: Math.round(distanceKm * 100) / 100, enabled: true };
    }),
});

// ============================================
// Public Booking Router - الحجز العام (من الصفحة الخارجية)
// ============================================

export const publicBookingRouter = router({
  // التحقق من التوفر
  checkAvailability: publicProcedure
    .input(z.object({
      slug: z.string(),
      date: z.string(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const [microsite] = await db
        .select()
        .from(vendorMicrosites)
        .where(and(
          eq(vendorMicrosites.slug, input.slug),
          eq(vendorMicrosites.status, "published")
        ))
        .limit(1);

      if (!microsite) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الصفحة غير موجودة" });
      }

      const bookingDate = new Date(input.date);
      
      // التحقق من أيام الإجازة
      const holidays = microsite.holidays as string[] || [];
      const dateStr = bookingDate.toISOString().split('T')[0];
      if (holidays.includes(dateStr)) {
        return { available: false, reason: "يوم إجازة" };
      }

      // التحقق من ساعات العمل
      const workingHours = microsite.workingHours as Record<string, { start: string; end: string; isOpen: boolean }> || {};
      const dayName = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][bookingDate.getDay()];
      const dayHours = workingHours[dayName];
      if (dayHours && !dayHours.isOpen) {
        return { available: false, reason: "يوم مغلق" };
      }

      // التحقق من عدد الحجوزات
      const existingBookings = await db
        .select()
        .from(externalBookings)
        .where(and(
          eq(externalBookings.facilityId, microsite.facilityId),
          eq(externalBookings.bookingDate, bookingDate),
          sql`${externalBookings.status} NOT IN ('cancelled', 'no_show')`
        ));

      const maxDaily = microsite.maxDailyBookings ?? 10;
      if (existingBookings.length >= maxDaily) {
        return { available: false, reason: "لا توجد مواعيد متاحة" };
      }

      return { 
        available: true, 
        remainingSlots: maxDaily - existingBookings.length,
        workingHours: dayHours
      };
    }),

  // إنشاء حجز من الصفحة الخارجية
  createBooking: publicProcedure
    .input(z.object({
      slug: z.string(),
      source: z.enum(["qr", "bio", "link"]),
      customerName: z.string().min(2).max(200),
      customerPhone: z.string().min(10).max(20),
      customerEmail: z.string().email().optional(),
      serviceId: zLocalizedNumber().optional(),
      bookingDate: z.string(),
      startTime: z.string().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      const [microsite] = await db
        .select()
        .from(vendorMicrosites)
        .where(and(
          eq(vendorMicrosites.slug, input.slug),
          eq(vendorMicrosites.status, "published")
        ))
        .limit(1);

      if (!microsite) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الصفحة غير موجودة" });
      }

      // الحصول على سعر الخدمة
      let totalPrice = 0;
      let serviceName = "";
      if (input.serviceId) {
        const [service] = await db
          .select()
          .from(services)
          .where(eq(services.id, input.serviceId))
          .limit(1);
        
        if (service) {
          totalPrice = Number(service.pricePerDay) || 0;
          serviceName = service.title || "";
        }
      }

      // حساب العربون
      const depositPercentage = microsite.depositPercentage ?? 50;
      const depositAmount = (totalPrice * depositPercentage) / 100;

      // إنشاء الحجز
      const [result] = await db
        .insert(externalBookings)
        .values({
          vendorId: microsite.userId,
          facilityId: microsite.facilityId,
          source: input.source,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          customerEmail: input.customerEmail,
          serviceId: input.serviceId,
          serviceName: serviceName,
          bookingDate: new Date(input.bookingDate),
          startTime: input.startTime,
          totalPrice: String(totalPrice),
          depositAmount: String(depositAmount),
          notes: input.notes,
          status: microsite.autoAcceptBookings ? "confirmed" : "pending"
        });

      // تحديث إحصائيات الموقع
      await db
        .update(vendorMicrosites)
        .set({ totalBookings: sql`${vendorMicrosites.totalBookings} + 1` })
        .where(eq(vendorMicrosites.id, microsite.id));

      return { 
        success: true, 
        id: result.insertId,
        status: microsite.autoAcceptBookings ? "confirmed" : "pending",
        depositAmount,
        totalPrice,
        whatsappNumber: microsite.whatsappNumber
      };
    }),
});