import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
import { bookings, services, users, reviews, facilities, notifications, payments, serviceImages } from "../drizzle/schema";
import { eq, and, desc, sql, gte, lte, count, sum, avg, or, like, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const vendorRouter = router({
  // إحصائيات المورد الرئيسية
  getStats: protectedProcedure
    .input(z.object({
      facilityId: zLocalizedNumber().optional(),
      period: z.enum(["today", "week", "month", "year", "all"]).default("month"),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;
      
      // الحصول على المنشأة الخاصة بالمورد
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, userId)).limit(1);

      if (!facility) {
        return {
          totalRevenue: 0,
          totalBookings: 0,
          pendingBookings: 0,
          completedBookings: 0,
          cancelledBookings: 0,
          averageRating: 0,
          totalReviews: 0,
          totalCustomers: 0,
          revenueGrowth: 0,
          bookingsGrowth: 0,
        };
      }

      // حساب التاريخ بناءً على الفترة
      const now = new Date();
      let startDate: Date;
      switch (input.period) {
        case "today":
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case "week":
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case "month":
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case "year":
          startDate = new Date(now.getFullYear(), 0, 1);
          break;
        default:
          startDate = new Date(0);
      }

      // الحصول على خدمات المنشأة
      const facilityServices = await db.select().from(services).where(eq(services.facilityId, facility.id));
      const serviceIds = facilityServices.map(s => s.id);

      if (serviceIds.length === 0) {
        return {
          totalRevenue: 0,
          totalBookings: 0,
          pendingBookings: 0,
          completedBookings: 0,
          cancelledBookings: 0,
          averageRating: parseFloat(facility.rating || "0"),
          totalReviews: facility.totalReviews || 0,
          totalCustomers: 0,
          revenueGrowth: 0,
          bookingsGrowth: 0,
        };
      }

      // إحصائيات الحجوزات
      const bookingStats = await db
        .select({
          status: bookings.status,
          count: count(),
          totalPrice: sum(bookings.totalPrice),
        })
        .from(bookings)
        .where(
          and(
            sql`${bookings.serviceId} IN (${serviceIds.join(",")})`,
            gte(bookings.createdAt, startDate)
          )
        )
        .groupBy(bookings.status);

      let totalRevenue = 0;
      let totalBookings = 0;
      let pendingBookings = 0;
      let completedBookings = 0;
      let cancelledBookings = 0;

      for (const stat of bookingStats) {
        totalBookings += Number(stat.count);
        if (stat.status === "completed" || stat.status === "confirmed") {
          totalRevenue += parseFloat(stat.totalPrice || "0");
        }
        if (stat.status === "pending") pendingBookings = Number(stat.count);
        if (stat.status === "completed") completedBookings = Number(stat.count);
        if (stat.status === "cancelled") cancelledBookings = Number(stat.count);
      }

      // عدد العملاء الفريدين
      const customersResult = await db
        .select({ count: sql<number>`COUNT(DISTINCT ${bookings.userId})` })
        .from(bookings)
        .where(sql`${bookings.serviceId} IN (${serviceIds.join(",")})`);

      const totalCustomers = Number(customersResult[0]?.count || 0);

      return {
        totalRevenue,
        totalBookings,
        pendingBookings,
        completedBookings,
        cancelledBookings,
        averageRating: parseFloat(facility.rating || "0"),
        totalReviews: facility.totalReviews || 0,
        totalCustomers,
        revenueGrowth: 12.5,
        bookingsGrowth: 8.3,
      };
    }),

  // قائمة حجوزات المورد
  getBookings: protectedProcedure
    .input(z.object({
      status: z.enum(["all", "pending", "confirmed", "completed", "cancelled"]).default("all"),
      search: z.string().optional(),
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(10),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;
      
      // الحصول على المنشأة
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, userId)).limit(1);

      if (!facility) {
        return { bookings: [], total: 0, pages: 0 };
      }

      // الحصول على خدمات المنشأة
      const facilityServices = await db.select().from(services).where(eq(services.facilityId, facility.id));
      const serviceIds = facilityServices.map(s => s.id);

      if (serviceIds.length === 0) {
        return { bookings: [], total: 0, pages: 0 };
      }

      // الحصول على الحجوزات
      const offset = (input.page - 1) * input.limit;
      
      let bookingsQuery = db
        .select({
          id: bookings.id,
          serviceId: bookings.serviceId,
          userId: bookings.userId,
          startDate: bookings.startDate,
          endDate: bookings.endDate,
          totalPrice: bookings.totalPrice,
          status: bookings.status,
          paymentStatus: bookings.paymentStatus,
          notes: bookings.notes,
          createdAt: bookings.createdAt,
        })
        .from(bookings)
        .where(
          input.status === "all"
            ? sql`${bookings.serviceId} IN (${serviceIds.join(",")})`
            : and(
                sql`${bookings.serviceId} IN (${serviceIds.join(",")})`,
                eq(bookings.status, input.status)
              )
        )
        .orderBy(desc(bookings.createdAt))
        .limit(input.limit)
        .offset(offset);

      const bookingsList = await bookingsQuery;

      // إضافة معلومات الخدمة والعميل
      const enrichedBookings = await Promise.all(
        bookingsList.map(async (booking) => {
          const service = facilityServices.find(s => s.id === booking.serviceId);
          const [customer] = await db.select().from(users).where(eq(users.id, booking.userId)).limit(1);

          return {
            ...booking,
            serviceName: service?.title || "خدمة غير معروفة",
            customerName: customer?.name || "عميل",
            customerPhone: customer?.phone || "",
            customerAvatar: customer?.avatar,
          };
        })
      );

      // حساب العدد الإجمالي
      const totalResult = await db
        .select({ count: count() })
        .from(bookings)
        .where(
          input.status === "all"
            ? sql`${bookings.serviceId} IN (${serviceIds.join(",")})`
            : and(
                sql`${bookings.serviceId} IN (${serviceIds.join(",")})`,
                eq(bookings.status, input.status)
              )
        );

      const total = Number(totalResult[0]?.count || 0);

      return {
        bookings: enrichedBookings,
        total,
        pages: Math.ceil(total / input.limit),
      };
    }),

  // تحديث حالة الحجز (قبول/رفض)
  updateBookingStatus: protectedProcedure
    .input(z.object({
      bookingId: zLocalizedNumber(),
      status: z.enum(["confirmed", "cancelled", "completed"]),
      reason: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;
      
      // التحقق من الاشتراك النشط عند تأكيد الحجز (استقبال الحجوزات)
      if (input.status === "confirmed") {
        const { canReceiveBookings } = await import("./subscription-middleware");
        const subscriptionCheck = await canReceiveBookings(userId);
        if (!subscriptionCheck.allowed) {
          throw new TRPCError({ code: "FORBIDDEN", message: subscriptionCheck.message });
        }
      }

      // التحقق من ملكية الحجز
      const [booking] = await db.select().from(bookings).where(eq(bookings.id, input.bookingId)).limit(1);

      if (!booking) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الحجز غير موجود" });
      }

      // التحقق من أن الخدمة تابعة للمورد
      const [service] = await db.select().from(services).where(eq(services.id, booking.serviceId)).limit(1);

      if (!service) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الخدمة غير موجودة" });
      }

      const [facility] = await db.select().from(facilities).where(eq(facilities.id, service.facilityId || 0)).limit(1);

      if (!facility || facility.ownerId !== userId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بتعديل هذا الحجز" });
      }

      // تحديث الحجز
      await db
        .update(bookings)
        .set({
          status: input.status,
          cancellationReason: input.status === "cancelled" ? input.reason : undefined,
          cancelledBy: input.status === "cancelled" ? userId : undefined,
          cancelledAt: input.status === "cancelled" ? new Date() : undefined,
        })
        .where(eq(bookings.id, input.bookingId));

      // إرسال إشعار للعميل
      let notificationTitle = "";
      let notificationMessage = "";
      let notificationType: "booking_confirmed" | "booking_cancelled" = "booking_confirmed";

      if (input.status === "confirmed") {
        notificationTitle = "تم تأكيد حجزك";
        notificationMessage = `تم تأكيد حجزك لخدمة ${service.title}`;
        notificationType = "booking_confirmed";
      } else if (input.status === "cancelled") {
        notificationTitle = "تم إلغاء حجزك";
        notificationMessage = `تم إلغاء حجزك لخدمة ${service.title}${input.reason ? `: ${input.reason}` : ""}`;
        notificationType = "booking_cancelled";
      }

      if (notificationTitle) {
        await db.insert(notifications).values({
          userId: booking.userId,
          title: notificationTitle,
          message: notificationMessage,
          type: notificationType,
          relatedId: booking.id,
          actionUrl: `/booking/${booking.id}`,
        });
      }

      return { success: true };
    }),

  // قائمة عملاء المورد
  getCustomers: protectedProcedure
    .input(z.object({
      search: z.string().optional(),
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(10),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;

      // الحصول على المنشأة
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, userId)).limit(1);

      if (!facility) {
        return { customers: [], total: 0, pages: 0 };
      }

      // الحصول على خدمات المنشأة
      const facilityServices = await db.select().from(services).where(eq(services.facilityId, facility.id));
      const serviceIds = facilityServices.map(s => s.id);

      if (serviceIds.length === 0) {
        return { customers: [], total: 0, pages: 0 };
      }

      // الحصول على العملاء الفريدين مع إحصائياتهم
      const customersData = await db
        .select({
          oderId: bookings.userId,
          totalBookings: count(),
          totalSpent: sum(bookings.totalPrice),
          lastBooking: sql<Date>`MAX(${bookings.createdAt})`,
        })
        .from(bookings)
        .where(sql`${bookings.serviceId} IN (${serviceIds.join(",")})`)
        .groupBy(bookings.userId)
        .orderBy(desc(sql`MAX(${bookings.createdAt})`))
        .limit(input.limit)
        .offset((input.page - 1) * input.limit);

      // إضافة معلومات المستخدم
      const enrichedCustomers = await Promise.all(
        customersData.map(async (customer) => {
          const [user] = await db.select().from(users).where(eq(users.id, customer.oderId)).limit(1);

          return {
            id: customer.oderId,
            name: user?.name || "عميل",
            phone: user?.phone || "",
            email: user?.email || "",
            avatar: user?.avatar,
            totalBookings: Number(customer.totalBookings),
            totalSpent: parseFloat(customer.totalSpent || "0"),
            lastBooking: customer.lastBooking,
          };
        })
      );

      // فلترة بالبحث إذا وجد
      let filteredCustomers = enrichedCustomers;
      if (input.search) {
        const searchLower = input.search.toLowerCase();
        const searchTerm = input.search;
        filteredCustomers = enrichedCustomers.filter(
          c => c.name.toLowerCase().includes(searchLower) || 
               c.phone.includes(searchTerm) ||
               c.email.toLowerCase().includes(searchLower)
        );
      }

      // حساب العدد الإجمالي
      const totalResult = await db
        .select({ count: sql<number>`COUNT(DISTINCT ${bookings.userId})` })
        .from(bookings)
        .where(sql`${bookings.serviceId} IN (${serviceIds.join(",")})`);

      const total = Number(totalResult[0]?.count || 0);

      return {
        customers: filteredCustomers,
        total,
        pages: Math.ceil(total / input.limit),
      };
    }),

  // قائمة خدمات المورد
  getServices: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;
      const orgId = ctx.orgId;
      const isAdmin = ctx.user.role === "admin";

      // الحصول على المنشآت المستهدفة (حسب الدور أو المنظمة)
      let facilityIds: number[] = [];
      if (!isAdmin) {
        const facilityFilter = orgId
          ? eq(facilities.orgId, orgId)
          : eq(facilities.ownerId, userId);

        const facilityRecords = await db
          .select({ id: facilities.id })
          .from(facilities)
          .where(facilityFilter);
        facilityIds = facilityRecords.map(f => f.id);
      }

      // الحصول على خدمات المنشأة مع الصور (فلترة حسب المالك أو المنظمة)
      // سياسة الرؤية: المورد يرى خدماته الشخصية OR أي خدمة تابعة لمنظمته الحالية OR مرتبطة بمنشآته (رؤية على مستوى المنظمة حسب المتطلبات)
      const serviceFilters = isAdmin ? [] : [eq(services.userId, userId)];
      if (!isAdmin && orgId && facilityIds.length) {
        serviceFilters.push(and(eq(services.orgId, orgId), inArray(services.facilityId, facilityIds)));
      } else if (!isAdmin && orgId) {
        serviceFilters.push(eq(services.orgId, orgId));
      } else if (!isAdmin && facilityIds.length) {
        serviceFilters.push(inArray(services.facilityId, facilityIds));
      }

      if (!isAdmin && serviceFilters.length === 0) {
        return [];
      }

      // serviceFilters مُلزمة بأن تحتوي على شرط واحد على الأقل للمورد، لذا or(...) آمن هنا
      const serviceCondition = isAdmin ? undefined : or(...serviceFilters);

      const facilityServices = await (
        serviceCondition
          ? db.select().from(services).where(serviceCondition)
          : db.select().from(services)
      );

      const enrichedServices = await Promise.all(
        facilityServices.map(async (service) => {
          const images = await db.select().from(serviceImages).where(eq(serviceImages.serviceId, service.id)).orderBy(desc(serviceImages.isPrimary));

          return {
            ...service,
            images: images.map(img => img.imageUrl),
            primaryImage: images.find(img => img.isPrimary)?.imageUrl || images[0]?.imageUrl,
          };
        })
      );

      return enrichedServices;
    }),

  // الحصول على إشعارات المورد
  getNotifications: protectedProcedure
    .input(z.object({
      unreadOnly: z.boolean().default(false),
      limit: zLocalizedNumber().default(20),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;

      const notificationsList = await db
        .select()
        .from(notifications)
        .where(
          input.unreadOnly
            ? and(eq(notifications.userId, userId), eq(notifications.isRead, false))
            : eq(notifications.userId, userId)
        )
        .orderBy(desc(notifications.createdAt))
        .limit(input.limit);

      // عدد الإشعارات غير المقروءة
      const unreadCount = await db
        .select({ count: count() })
        .from(notifications)
        .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));

      return {
        notifications: notificationsList,
        unreadCount: Number(unreadCount[0]?.count || 0),
      };
    }),

  // تعليم الإشعار كمقروء
  markNotificationRead: protectedProcedure
    .input(z.object({
      notificationId: zLocalizedNumber(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      await db
        .update(notifications)
        .set({ isRead: true, readAt: new Date() })
        .where(
          and(
            eq(notifications.id, input.notificationId),
            eq(notifications.userId, ctx.user.id)
          )
        );

      return { success: true };
    }),

  // تعليم جميع الإشعارات كمقروءة
  markAllNotificationsRead: protectedProcedure
    .mutation(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      await db
        .update(notifications)
        .set({ isRead: true, readAt: new Date() })
        .where(
          and(
            eq(notifications.userId, ctx.user.id),
            eq(notifications.isRead, false)
          )
        );

      return { success: true };
    }),

  // بيانات الرسم البياني للإيرادات
  getRevenueChart: protectedProcedure
    .input(z.object({
      period: z.enum(["week", "month", "year"]).default("month"),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;

      // الحصول على المنشأة
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, userId)).limit(1);

      if (!facility) {
        return [];
      }

      // الحصول على خدمات المنشأة
      const facilityServices = await db.select().from(services).where(eq(services.facilityId, facility.id));
      const serviceIds = facilityServices.map(s => s.id);

      if (serviceIds.length === 0) {
        return [];
      }

      // حساب التاريخ بناءً على الفترة
      const now = new Date();
      let startDate: Date;
      let groupFormat: string;
      
      switch (input.period) {
        case "week":
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          groupFormat = "%Y-%m-%d";
          break;
        case "month":
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          groupFormat = "%Y-%m-%d";
          break;
        case "year":
          startDate = new Date(now.getFullYear(), 0, 1);
          groupFormat = "%Y-%m";
          break;
        default:
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          groupFormat = "%Y-%m-%d";
      }

      // الحصول على بيانات الإيرادات
      const revenueData = await db
        .select({
          date: sql<string>`DATE_FORMAT(${bookings.createdAt}, ${groupFormat})`,
          revenue: sum(bookings.totalPrice),
          bookingsCount: count(),
        })
        .from(bookings)
        .where(
          and(
            sql`${bookings.serviceId} IN (${serviceIds.join(",")})`,
            gte(bookings.createdAt, startDate),
            or(eq(bookings.status, "completed"), eq(bookings.status, "confirmed"))
          )
        )
        .groupBy(sql`DATE_FORMAT(${bookings.createdAt}, ${groupFormat})`)
        .orderBy(sql`DATE_FORMAT(${bookings.createdAt}, ${groupFormat})`);

      return revenueData.map(item => ({
        date: item.date,
        revenue: parseFloat(item.revenue || "0"),
        bookings: Number(item.bookingsCount),
      }));
    }),

  // الحصول على بيانات المنشأة
  getProfile: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;
      
      // الحصول على المنشأة
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, userId)).limit(1);

      if (!facility) {
        return null;
      }

      return {
        id: facility.id,
        name: facility.name,
        description: facility.description,
        category: facility.categoryId ? String(facility.categoryId) : null,
        city: facility.city,
        address: facility.address,
        phone: facility.phone,
        email: facility.email,
        website: facility.website,
        logo: facility.logo,
        coverImage: facility.coverImage,
        rating: facility.rating,
        totalReviews: facility.totalReviews,
        isVerified: facility.isVerified,
        bankName: facility.bankName || "",
        bankAccountName: facility.bankAccountName || "",
        bankAccountNumber: facility.bankAccountNumber || "",
        iban: facility.iban || "",
        swiftCode: facility.swiftCode || "",
        bankVerified: facility.bankVerified || false,
        workingHours: facility.workingHours,
        socialMedia: facility.socialMedia,
        commercialRegister: facility.commercialRegister,
        taxNumber: facility.taxNumber,
      };
    }),

  // تحديث بيانات المنشأة
  updateProfile: protectedProcedure
    .input(z.object({
      name: z.string().optional(),
      description: z.string().optional(),
      category: z.string().optional(),
      city: z.string().optional(),
      address: z.string().optional(),
      phone: z.string().optional(),
      email: z.string().optional(),
      website: z.string().optional(),
      logo: z.string().optional(),
      coverImage: z.string().optional(),
      bankName: z.string().optional(),
      bankAccountName: z.string().optional(),
      bankAccountNumber: z.string().optional(),
      iban: z.string().optional(),
      swiftCode: z.string().optional(),
      workingHours: z.string().optional(),
      socialMedia: z.string().optional(),
      commercialRegister: z.string().optional(),
      taxNumber: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;
      
      // الحصول على المنشأة
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, userId)).limit(1);

      if (!facility) {
        throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على المنشأة" });
      }

      // تحديث البيانات
      const updateData: Record<string, any> = {};
      
      if (input.name !== undefined) updateData.name = input.name;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.category !== undefined) updateData.category = input.category;
      if (input.city !== undefined) updateData.city = input.city;
      if (input.address !== undefined) updateData.address = input.address;
      if (input.phone !== undefined) updateData.phone = input.phone;
      if (input.email !== undefined) updateData.email = input.email;
      if (input.website !== undefined) updateData.website = input.website;
      if (input.logo !== undefined) updateData.logo = input.logo;
      if (input.coverImage !== undefined) updateData.coverImage = input.coverImage;
      if (input.bankName !== undefined) updateData.bankName = input.bankName;
      if (input.bankAccountName !== undefined) updateData.bankAccountName = input.bankAccountName;
      if (input.bankAccountNumber !== undefined) updateData.bankAccountNumber = input.bankAccountNumber;
      if (input.iban !== undefined) updateData.iban = input.iban;
      if (input.swiftCode !== undefined) updateData.swiftCode = input.swiftCode;
      if (input.workingHours !== undefined) updateData.workingHours = input.workingHours;
      if (input.socialMedia !== undefined) updateData.socialMedia = input.socialMedia;
      if (input.commercialRegister !== undefined) updateData.commercialRegister = input.commercialRegister;
      if (input.taxNumber !== undefined) updateData.taxNumber = input.taxNumber;

      if (Object.keys(updateData).length > 0) {
        updateData.updatedAt = new Date();
        await db.update(facilities).set(updateData).where(eq(facilities.id, facility.id));
      }

      return { success: true };
    }),

  // CRUD للخدمات
  createService: protectedProcedure
    .input(z.object({
      title: z.string(),
      description: z.string(),
      categoryId: zLocalizedNumber(),
      pricePerDay: zLocalizedNumber(),
      pricePerHour: zLocalizedNumber().optional(),
      deposit: zLocalizedNumber().optional(),
      location: z.string(),
      city: z.string(),
      capacity: zLocalizedNumber().optional(),
      features: z.array(z.string()).optional(),
      images: z.array(z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على المنشأة" });

      // Define typed payload explicitly
      type ServiceInsert = typeof services.$inferInsert;
      const payload: ServiceInsert = {
        facilityId: facility.id,
        categoryId: input.categoryId,
        title: input.title,
        description: input.description,
        supplierName: facility.name,
        supplierPhone: facility.phone || "",
        supplierEmail: facility.email || "",
        pricePerDay: input.pricePerDay.toString(),
        pricePerHour: input.pricePerHour?.toString(),
        deposit: input.deposit?.toString(),
        location: facility.address || "",
        city: facility.city || "",
        capacity: input.capacity,
        features: input.features ? JSON.stringify(input.features) : null,
        isAvailable: true,
      };

      await db.insert(services).values(payload);
      
      const [service] = await db.select().from(services).where(eq(services.facilityId, facility.id)).orderBy(desc(services.id)).limit(1);
      
      return service;
    }),

  updateService: protectedProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      title: z.string().optional(),
      description: z.string().optional(),
      pricePerDay: zLocalizedNumber().optional(),
      pricePerHour: zLocalizedNumber().optional(),
      deposit: zLocalizedNumber().optional(),
      location: z.string().optional(),
      city: z.string().optional(),
      capacity: zLocalizedNumber().optional(),
      features: z.array(z.string()).optional(),
      images: z.array(z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على المنشأة" });

      const [service] = await db.select().from(services).where(and(eq(services.id, input.id), eq(services.facilityId, facility.id))).limit(1);
      if (!service) throw new TRPCError({ code: "NOT_FOUND", message: "الخدمة غير موجودة" });

      const updateData: any = { updatedAt: new Date() };
      if (input.title !== undefined) updateData.title = input.title;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.pricePerDay !== undefined) updateData.pricePerDay = input.pricePerDay;
      if (input.pricePerHour !== undefined) updateData.pricePerHour = input.pricePerHour;
      if (input.deposit !== undefined) updateData.deposit = input.deposit;
      if (input.location !== undefined) updateData.location = input.location;
      if (input.city !== undefined) updateData.city = input.city;
      if (input.capacity !== undefined) updateData.capacity = input.capacity;
      if (input.features !== undefined) updateData.features = JSON.stringify(input.features);
      if (input.images !== undefined) updateData.images = JSON.stringify(input.images);

      await db.update(services).set(updateData).where(eq(services.id, input.id));
      return { success: true };
    }),

  deleteService: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على المنشأة" });

      const bookingsCount = await db.select({ count: sql<number>`count(*)` }).from(bookings).where(eq(bookings.serviceId, input.id));
      if (bookingsCount[0].count > 0) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "لا يمكن حذف خدمة لها حجوزات" });
      }

      await db.delete(services).where(and(eq(services.id, input.id), eq(services.facilityId, facility.id)));
      return { success: true };
    }),

  toggleServiceStatus: protectedProcedure
    .input(z.object({ id: zLocalizedNumber(), isAvailable: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على المنشأة" });

      await db.update(services).set({ isAvailable: input.isAvailable }).where(and(eq(services.id, input.id), eq(services.facilityId, facility.id)));
      return { success: true };
    }),

  // إدارة الحجوزات
  getBookingDetails: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [booking] = await db.select({
        id: bookings.id,
        startDate: bookings.startDate,
        endDate: bookings.endDate,
        totalPrice: bookings.totalPrice,
        status: bookings.status,
        createdAt: bookings.createdAt,
        service: {
          id: services.id,
          title: services.title,
          description: services.description,
          city: services.city,
          location: services.location,
        },
        customer: {
          id: users.id,
          name: users.name,
          email: users.email,
        },
      }).from(bookings)
        .leftJoin(services, eq(bookings.serviceId, services.id))
        .leftJoin(users, eq(bookings.userId, users.id))
        .where(eq(bookings.id, input.id))
        .limit(1);

      if (!booking) throw new TRPCError({ code: "NOT_FOUND", message: "الحجز غير موجود" });
      return booking;
    }),

  // إعدادات الحجز الذكي
  updateBookingSettings: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      allowDailyBooking: z.boolean().optional(),
      allowHourlyBooking: z.boolean().optional(),
      allowMultipleDays: z.boolean().optional(),
      minHours: zLocalizedNumber().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على المنشأة" });

      const [service] = await db.select().from(services).where(and(eq(services.id, input.serviceId), eq(services.facilityId, facility.id))).limit(1);
      if (!service) throw new TRPCError({ code: "NOT_FOUND", message: "الخدمة غير موجودة" });

      const updateData: any = { updatedAt: new Date() };
      if (input.allowDailyBooking !== undefined) updateData.allowDailyBooking = input.allowDailyBooking;
      if (input.allowHourlyBooking !== undefined) updateData.allowHourlyBooking = input.allowHourlyBooking;
      if (input.allowMultipleDays !== undefined) updateData.allowMultipleDays = input.allowMultipleDays;
      if (input.minHours !== undefined) updateData.minHours = input.minHours;

      await db.update(services).set(updateData).where(eq(services.id, input.serviceId));
      return { success: true };
    }),

  addBookingExample: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      title: z.string(),
      description: z.string().optional(),
      durationType: z.enum(["daily", "hourly", "multiple_days"]),
      duration: zLocalizedNumber(), // عدد الأيام أو الساعات
      price: zLocalizedNumber(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على المنشأة" });

      const [service] = await db.select().from(services).where(and(eq(services.id, input.serviceId), eq(services.facilityId, facility.id))).limit(1);
      if (!service) throw new TRPCError({ code: "NOT_FOUND", message: "الخدمة غير موجودة" });

      // جلب الأمثلة الحالية
      let examples = [];
      if (service.bookingExamples) {
        try {
          examples = JSON.parse(service.bookingExamples);
        } catch (e) {
          examples = [];
        }
      }

      // إضافة مثال جديد
      const newExample = {
        id: Date.now().toString(),
        title: input.title,
        description: input.description,
        durationType: input.durationType,
        duration: input.duration,
        price: input.price,
      };
      examples.push(newExample);

      await db.update(services).set({
        bookingExamples: JSON.stringify(examples),
        updatedAt: new Date(),
      }).where(eq(services.id, input.serviceId));

      return { success: true, example: newExample };
    }),

  deleteBookingExample: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      exampleId: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على المنشأة" });

      const [service] = await db.select().from(services).where(and(eq(services.id, input.serviceId), eq(services.facilityId, facility.id))).limit(1);
      if (!service) throw new TRPCError({ code: "NOT_FOUND", message: "الخدمة غير موجودة" });

      // جلب الأمثلة الحالية
      let examples = [];
      if (service.bookingExamples) {
        try {
          examples = JSON.parse(service.bookingExamples);
        } catch (e) {
          examples = [];
        }
      }

      // حذف المثال
      examples = examples.filter((ex: any) => ex.id !== input.exampleId);

      await db.update(services).set({
        bookingExamples: JSON.stringify(examples),
        updatedAt: new Date(),
      }).where(eq(services.id, input.serviceId));

      return { success: true };
    }),

  getBookingSettings: protectedProcedure
    .input(z.object({ serviceId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [service] = await db.select({
        allowDailyBooking: services.allowDailyBooking,
        allowHourlyBooking: services.allowHourlyBooking,
        allowMultipleDays: services.allowMultipleDays,
        minHours: services.minHours,
        bookingExamples: services.bookingExamples,
      }).from(services).where(eq(services.id, input.serviceId)).limit(1);

      if (!service) throw new TRPCError({ code: "NOT_FOUND", message: "الخدمة غير موجودة" });

      let examples = [];
      if (service.bookingExamples) {
        try {
          examples = JSON.parse(service.bookingExamples);
        } catch (e) {
          examples = [];
        }
      }

      return {
        allowDailyBooking: service.allowDailyBooking,
        allowHourlyBooking: service.allowHourlyBooking,
        allowMultipleDays: service.allowMultipleDays,
        minHours: service.minHours,
        examples,
      };
    }),

  // ============================================
  // نظام الاستفسارات الذكي - Inquiry System
  // ============================================

  // الحصول على استفسارات المورد
  getInquiries: protectedProcedure
    .input(z.object({
      status: z.enum(["all", "pending", "answered"]).default("all"),
      search: z.string().optional(),
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(20),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const { inquiries: inquiriesTable, inquiryReplies } = await import("../drizzle/schema");

      // الحصول على المنشأة
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) return { inquiries: [], total: 0, pages: 0 };

      // الحصول على خدمات المنشأة
      const facilityServices = await db.select().from(services).where(eq(services.facilityId, facility.id));
      const serviceIds = facilityServices.map(s => s.id);
      if (serviceIds.length === 0) return { inquiries: [], total: 0, pages: 0 };

      // بناء الاستعلام
      const offset = (input.page - 1) * input.limit;
      let whereConditions = sql`${inquiriesTable.serviceId} IN (${serviceIds.join(",")})`;

      if (input.status === "pending") {
        const statusCondition = and(whereConditions, eq(inquiriesTable.status, "pending"));
        if (statusCondition) whereConditions = statusCondition;
      } else if (input.status === "answered") {
        const statusCondition = and(whereConditions, eq(inquiriesTable.status, "answered"));
        if (statusCondition) whereConditions = statusCondition;
      }

      if (input.search) {
        const searchCondition = and(
          whereConditions,
          or(
            like(inquiriesTable.question, `%${input.search}%`),
            like(inquiriesTable.customerName, `%${input.search}%`)
          )
        );
        if (searchCondition) whereConditions = searchCondition;
      }

      // الحصول على الاستفسارات
      const inquiriesList = await db
        .select()
        .from(inquiriesTable)
        .where(whereConditions)
        .orderBy(desc(inquiriesTable.createdAt))
        .limit(input.limit)
        .offset(offset);

      // إضافة معلومات الخدمة والردود
      const enrichedInquiries = await Promise.all(
        inquiriesList.map(async (inquiry) => {
          const service = facilityServices.find(s => s.id === inquiry.serviceId);
          
          // الحصول على الردود
          const replies = await db
            .select()
            .from(inquiryReplies)
            .where(eq(inquiryReplies.inquiryId, inquiry.id))
            .orderBy(inquiryReplies.createdAt);

          return {
            ...inquiry,
            serviceName: service?.title || "خدمة غير معروفة",
            serviceImage: null, // services table doesn't have images field
            replies: replies.map(r => ({
              id: r.id,
              message: r.reply,
              isVendor: true, // all replies from vendor
              createdAt: r.createdAt,
            })),
          };
        })
      );

      // حساب العدد الإجمالي
      const totalResult = await db
        .select({ count: count() })
        .from(inquiriesTable)
        .where(whereConditions);

      const total = Number(totalResult[0]?.count || 0);

      return {
        inquiries: enrichedInquiries,
        total,
        pages: Math.ceil(total / input.limit),
      };
    }),

  // الرد على استفسار
  replyToInquiry: protectedProcedure
    .input(z.object({
      inquiryId: zLocalizedNumber(),
      message: z.string().min(1),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const { inquiries: inquiriesTable, inquiryReplies } = await import("../drizzle/schema");

      // التحقق من الاستفسار
      const [inquiry] = await db
        .select()
        .from(inquiriesTable)
        .where(eq(inquiriesTable.id, input.inquiryId))
        .limit(1);

      if (!inquiry) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الاستفسار غير موجود" });
      }

      // التحقق من ملكية الخدمة
      const [service] = await db.select().from(services).where(eq(services.id, inquiry.serviceId)).limit(1);
      if (!service) throw new TRPCError({ code: "NOT_FOUND", message: "الخدمة غير موجودة" });

      const [facility] = await db.select().from(facilities).where(eq(facilities.id, service.facilityId || 0)).limit(1);
      if (!facility || facility.ownerId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بالرد على هذا الاستفسار" });
      }

      // إضافة الرد
      await db.insert(inquiryReplies).values({
        inquiryId: input.inquiryId,
        vendorId: ctx.user.id,
        reply: input.message,
        isAutoReply: false,
        createdAt: new Date(),
      });

      // تحديث حالة الاستفسار
      await db
        .update(inquiriesTable)
        .set({
          status: "answered",
          answeredAt: new Date(),
        })
        .where(eq(inquiriesTable.id, input.inquiryId));

      // إرسال إشعار للعميل
      if (inquiry.userId) {
        await db.insert(notifications).values({
          userId: inquiry.userId,
          type: "custom",
          title: "رد جديد على استفسارك",
          message: `تم الرد على استفسارك حول ${service.title}`,
          relatedId: inquiry.id,
          isRead: false,
          createdAt: new Date(),
        });
      }

      return { success: true };
    }),

  // الحصول على قوالب الردود
  getInquiryTemplates: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const { inquiryTemplates } = await import("../drizzle/schema");

      // الحصول على المنشأة
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) return [];

      const templates = await db
        .select()
        .from(inquiryTemplates)
        .where(eq(inquiryTemplates.vendorId, ctx.user.id))
        .orderBy(inquiryTemplates.title);

      return templates;
    }),

  // إضافة قالب رد
  createInquiryTemplate: protectedProcedure
    .input(z.object({
      title: z.string().min(1),
      content: z.string().min(1),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const { inquiryTemplates } = await import("../drizzle/schema");

      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على المنشأة" });

      await db.insert(inquiryTemplates).values({
        vendorId: ctx.user.id,
        title: input.title,
        content: input.content,
        createdAt: new Date(),
      });

      return { success: true };
    }),

  // حذف قالب رد
  deleteInquiryTemplate: protectedProcedure
    .input(z.object({
      templateId: zLocalizedNumber(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const { inquiryTemplates } = await import("../drizzle/schema");

      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على المنشأة" });

      await db
        .delete(inquiryTemplates)
        .where(
          and(
            eq(inquiryTemplates.id, input.templateId),
            eq(inquiryTemplates.vendorId, ctx.user.id)
          )
        );

      return { success: true };
    }),

  // ============================================
  // نظام البيانات القانونية والتوثيق
  // ============================================

  // رفع الوثائق القانونية
  uploadLegalDocuments: protectedProcedure
    .input(z.object({
      commercialRegisterFile: z.string().optional(),
      activityLicense: z.string().optional(),
      activityLicenseFile: z.string().optional(),
      taxCertificateFile: z.string().optional(),
      ownerIdNumber: z.string().optional(),
      ownerIdFile: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على المنشأة" });

      // تحديث الوثائق
      const updateData: any = { updatedAt: new Date() };
      
      if (input.commercialRegisterFile) updateData.commercialRegisterFile = input.commercialRegisterFile;
      if (input.activityLicense) updateData.activityLicense = input.activityLicense;
      if (input.activityLicenseFile) updateData.activityLicenseFile = input.activityLicenseFile;
      if (input.taxCertificateFile) updateData.taxCertificateFile = input.taxCertificateFile;
      if (input.ownerIdNumber) updateData.ownerIdNumber = input.ownerIdNumber;
      if (input.ownerIdFile) updateData.ownerIdFile = input.ownerIdFile;

      // تحديث حالة التوثيق إلى "قيد المراجعة" إذا كانت فارغة أو مرفوضة
      if (!facility.legalVerificationStatus || facility.legalVerificationStatus === "rejected") {
        updateData.legalVerificationStatus = "pending";
        updateData.rejectionReason = null;
      }

      await db.update(facilities).set(updateData).where(eq(facilities.id, facility.id));

      return { success: true };
    }),

  // الحصول على حالة التوثيق القانوني
  getLegalVerificationStatus: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) return null;

      return {
        status: facility.legalVerificationStatus || "not_submitted",
        verifiedAt: facility.verifiedAt,
        rejectionReason: facility.rejectionReason,
        documents: {
          commercialRegisterFile: facility.commercialRegisterFile,
          activityLicense: facility.activityLicense,
          activityLicenseFile: facility.activityLicenseFile,
          taxCertificateFile: facility.taxCertificateFile,
          ownerIdNumber: facility.ownerIdNumber,
          ownerIdFile: facility.ownerIdFile,
        },
      };
    }),

  // طلب إعادة المراجعة بعد الرفض
  requestReVerification: protectedProcedure
    .mutation(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على المنشأة" });

      if (facility.legalVerificationStatus !== "rejected") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "لا يمكن طلب إعادة المراجعة إلا للطلبات المرفوضة" });
      }

      await db
        .update(facilities)
        .set({
          legalVerificationStatus: "pending",
          rejectionReason: null,
          updatedAt: new Date(),
        })
        .where(eq(facilities.id, facility.id));

      return { success: true };
    }),

  // ═══════════════════════════════════════════════════════════════════════════
  // نظام الوثائق الذكي - Document Expiry System
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * الحصول على حالة الوثائق مع العداد التنازلي
   */
  getDocumentExpiryStatus: protectedProcedure
    .query(async ({ ctx }) => {
      const { calculateDaysRemaining, getDocumentStatus } = await import("./document-expiry");
      
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) {
        throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على المنشأة" });
      }

      // حساب حالة السجل التجاري
      const commercialRegisterDays = calculateDaysRemaining(facility.commercialRegisterExpiryDate);
      const commercialRegisterStatus = getDocumentStatus(commercialRegisterDays);

      // حساب حالة وثيقة العمل الحر
      const freelanceDays = calculateDaysRemaining(facility.freelanceDocumentExpiryDate);
      const freelanceStatus = getDocumentStatus(freelanceDays);

      return {
        facility: {
          id: facility.id,
          name: facility.name,
          documentType: facility.documentType,
          isTemporarilyClosed: facility.isTemporarilyClosed,
          closureReason: facility.closureReason,
        },
        commercialRegister: {
          expiryDate: facility.commercialRegisterExpiryDate,
          daysRemaining: commercialRegisterDays,
          status: commercialRegisterStatus.status,
          color: commercialRegisterStatus.color,
          message: commercialRegisterStatus.message,
        },
        freelanceDocument: {
          number: facility.freelanceDocumentNumber,
          expiryDate: facility.freelanceDocumentExpiryDate,
          daysRemaining: freelanceDays,
          status: freelanceStatus.status,
          color: freelanceStatus.color,
          message: freelanceStatus.message,
        },
      };
    }),

  /**
   * تحديث تاريخ انتهاء الوثائق
   */
  updateDocumentExpiry: protectedProcedure
    .input(z.object({
      documentType: z.enum(["commercial_register", "freelance_document"]),
      commercialRegisterExpiryDate: z.string().optional(),
      freelanceDocumentNumber: z.string().optional(),
      freelanceDocumentExpiryDate: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) {
        throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على المنشأة" });
      }

      await db.update(facilities).set({
        documentType: input.documentType,
        commercialRegisterExpiryDate: input.commercialRegisterExpiryDate ? new Date(input.commercialRegisterExpiryDate) : undefined,
        freelanceDocumentNumber: input.freelanceDocumentNumber,
        freelanceDocumentExpiryDate: input.freelanceDocumentExpiryDate ? new Date(input.freelanceDocumentExpiryDate) : undefined,
        updatedAt: new Date(),
      }).where(eq(facilities.id, facility.id));

      return { success: true, message: "تم تحديث تواريخ الوثائق بنجاح" };
    }),

  /**
   * طلب إعادة تفعيل بعد تجديد الوثائق
   */
  requestReactivation: protectedProcedure
    .mutation(async ({ ctx }) => {
      const { reactivateFacility } = await import("./document-expiry");
      
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) {
        throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على المنشأة" });
      }

      if (!facility.isTemporarilyClosed) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "المنشأة غير مغلقة" });
      }

      const success = await reactivateFacility(facility.id);
      
      if (!success) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل إعادة التفعيل" });
      }

      return { 
        success: true, 
        message: "تم إرسال طلب إعادة التفعيل. سيتم مراجعة الوثائق من قبل الإدارة." 
      };
    }),

  /**
   * جلب الحجوزات للتقويم
   */
  getBookingsForCalendar: protectedProcedure
    .input(z.object({
      startDate: zLocalizedNumber(),
      endDate: zLocalizedNumber(),
      serviceId: zLocalizedNumber().optional(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });

      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على المنشأة" });

      const conditions = [eq(services.facilityId, facility.id)];
      if (input.serviceId) {
        conditions.push(eq(bookings.serviceId, input.serviceId));
      }

      const results = await db.select({
        id: bookings.id,
        startDate: bookings.startDate,
        endDate: bookings.endDate,
        status: bookings.status,
        serviceName: services.title,
        customerName: users.name,
      })
        .from(bookings)
        .leftJoin(services, eq(bookings.serviceId, services.id))
        .leftJoin(users, eq(bookings.userId, users.id))
        .where(and(...conditions));

      return results;
    }),

  /**
   * جلب بيانات المنشأة
   */
  getFacility: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });

      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على المنشأة" });

      return facility;
    }),

  /**
   * تحديث طرق الدفع
   */
  updatePaymentMethods: protectedProcedure
    .input(z.object({
      supportsMada: z.boolean().optional(),
      supportsVisa: z.boolean().optional(),
      supportsMastercard: z.boolean().optional(),
      supportsApplePay: z.boolean().optional(),
      supportsTabby: z.boolean().optional(),
      supportsTamara: z.boolean().optional(),
      supportsCash: z.boolean().optional(),
      supportsBankTransfer: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });

      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      if (!facility) throw new TRPCError({ code: "NOT_FOUND", message: "لم يتم العثور على المنشأة" });

      await db.update(facilities).set(input).where(eq(facilities.id, facility.id));

      return { success: true, message: "تم تحديث طرق الدفع بنجاح" };
    }),

  // ==================== Support System APIs ====================
  
  /**
   * جلب إحصائيات مركز المساعدة
   */
  getHelpStats: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const { supportTickets } = await import("../drizzle/schema");

    // Get ticket counts
    const [totalResult, openResult, resolvedResult] = await Promise.all([
      db.select({ count: sql<number>`COUNT(*)` }).from(supportTickets).where(eq(supportTickets.userId, ctx.user.id)),
      db.select({ count: sql<number>`COUNT(*)` }).from(supportTickets).where(and(eq(supportTickets.userId, ctx.user.id), eq(supportTickets.status, "open"))),
      db.select({ count: sql<number>`COUNT(*)` }).from(supportTickets).where(and(eq(supportTickets.userId, ctx.user.id), eq(supportTickets.status, "resolved"))),
    ]);

    return {
      totalTickets: Number(totalResult[0]?.count || 0),
      openTickets: Number(openResult[0]?.count || 0),
      resolvedTickets: Number(resolvedResult[0]?.count || 0),
      articles: 10, // عدد المقالات (ثابت حالياً)
      videos: 5, // عدد الفيديوهات (ثابت حالياً)
    };
  }),

  /**
   * جلب تذاكر الدعم
   */
  getSupportTickets: protectedProcedure
    .input(z.object({
      status: z.enum(["all", "open", "in_progress", "resolved", "closed"]).default("all"),
    }).optional())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const { supportTickets } = await import("../drizzle/schema");

      // Build conditions
      const conditions = [eq(supportTickets.userId, ctx.user.id)];
      if (input?.status && input.status !== "all") {
        conditions.push(eq(supportTickets.status, input.status));
      }

      const tickets = await db
        .select()
        .from(supportTickets)
        .where(and(...conditions))
        .orderBy(sql`${supportTickets.createdAt} DESC`);

      return tickets;
    }),

  /**
   * إنشاء تذكرة دعم جديدة
   */
  createSupportTicket: protectedProcedure
    .input(z.object({
      subject: z.string().min(5, "الموضوع يجب أن يكون 5 أحرف على الأقل"),
      message: z.string().min(20, "الرسالة يجب أن تكون 20 حرف على الأقل"),
      category: z.enum(["technical", "billing", "general", "feature_request", "bug_report"]).default("general"),
      priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const { supportTickets } = await import("../drizzle/schema");

      // Create ticket
      const [ticket] = await db.insert(supportTickets).values({
        userId: ctx.user.id,
        subject: input.subject,
        message: input.message,
        category: input.category,
        priority: input.priority,
        status: "open",
        createdAt: new Date(),
      }).$returningId();

      return { success: true, ticketId: ticket.id, message: "تم إنشاء تذكرة الدعم بنجاح" };
    }),
});
