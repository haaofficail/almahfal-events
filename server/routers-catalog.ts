import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
import { services, facilities, categories, serviceImages, bookings } from "../drizzle/schema";
import { eq, and, desc, count, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

// أنواع العناصر في الكتالوج
const catalogItemTypeEnum = z.enum(["service", "product", "rental", "venue"]);

// مخطط إنشاء عنصر كتالوج
const createCatalogItemSchema = z.object({
  type: catalogItemTypeEnum,
  title: z.string().min(3),
  description: z.string().optional(),
  categoryId: zLocalizedNumber(),
  pricePerDay: zLocalizedNumber().min(0),
  pricePerHour: zLocalizedNumber().optional(),
  deposit: zLocalizedNumber().optional(),
  location: z.string(),
  city: z.string(),
  capacity: zLocalizedNumber().optional(),
  features: z.array(z.string()).optional(),
  images: z.array(z.string()).optional(),
  isAvailable: z.boolean().default(true),
  supplierName: z.string(),
  supplierPhone: z.string(),
  supplierEmail: z.string().optional(),
});

export const catalogRouter = router({
  // جلب جميع عناصر الكتالوج للمورد
  getMyItems: protectedProcedure
    .input(z.object({
      type: catalogItemTypeEnum.optional(),
      status: z.enum(["active", "inactive", "all"]).default("all"),
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(20),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;
      
      // الحصول على المنشأة
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, userId)).limit(1);
      
      if (!facility) {
        return { items: [], total: 0, page: input.page, limit: input.limit };
      }

      // جلب الخدمات
      const allItems = await db.select({
        id: services.id,
        title: services.title,
        description: services.description,
        pricePerDay: services.pricePerDay,
        pricePerHour: services.pricePerHour,
        deposit: services.deposit,
        location: services.location,
        city: services.city,
        capacity: services.capacity,
        features: services.features,
        categoryId: services.categoryId,
        isAvailable: services.isAvailable,
        rating: services.rating,
        totalReviews: services.totalReviews,
        totalBookings: services.totalBookings,
        createdAt: services.createdAt,
        updatedAt: services.updatedAt,
      }).from(services)
        .where(eq(services.facilityId, facility.id))
        .orderBy(desc(services.createdAt));
      
      // تصفية حسب الحالة
      let filteredItems = allItems;
      if (input.status === "active") {
        filteredItems = allItems.filter(item => item.isAvailable);
      } else if (input.status === "inactive") {
        filteredItems = allItems.filter(item => !item.isAvailable);
      }

      // تحويل إلى صيغة الكتالوج الموحد
      const catalogItems = filteredItems.map(item => ({
        ...item,
        type: "service" as const,
        priceType: "daily" as const,
        currency: "SAR",
        images: [] as string[],
      }));

      const offset = (input.page - 1) * input.limit;
      const paginatedItems = catalogItems.slice(offset, offset + input.limit);

      return {
        items: paginatedItems,
        total: catalogItems.length,
        page: input.page,
        limit: input.limit,
      };
    }),

  // جلب عنصر واحد
  getItem: publicProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      type: catalogItemTypeEnum.optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const [service] = await db.select().from(services).where(eq(services.id, input.id)).limit(1);
      
      if (!service) {
        throw new TRPCError({ code: "NOT_FOUND", message: "العنصر غير موجود" });
      }

      // جلب الصور
      const images = await db.select().from(serviceImages).where(eq(serviceImages.serviceId, service.id));

      return {
        ...service,
        type: "service" as const,
        priceType: "daily" as const,
        currency: "SAR",
        images: images.map(img => img.imageUrl),
      };
    }),

  // إنشاء عنصر جديد
  create: protectedProcedure
    .input(createCatalogItemSchema)
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;
      
      // الحصول على المنشأة
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, userId)).limit(1);
      
      if (!facility) {
        throw new TRPCError({ code: "FORBIDDEN", message: "يجب إنشاء منشأة أولاً" });
      }

      // إنشاء الخدمة
      const result = await db.insert(services).values({
        facilityId: facility.id,
        userId: userId,
        categoryId: input.categoryId,
        title: input.title,
        description: input.description || "",
        supplierName: input.supplierName,
        supplierPhone: input.supplierPhone,
        supplierEmail: input.supplierEmail || null,
        pricePerDay: input.pricePerDay.toString(),
        pricePerHour: input.pricePerHour?.toString() || null,
        deposit: input.deposit?.toString() || null,
        location: input.location,
        city: input.city,
        capacity: input.capacity || null,
        features: input.features ? JSON.stringify(input.features) : null,
        isAvailable: input.isAvailable,
        createdAt: new Date(),
        updatedAt: new Date(),
      }).$returningId();
      
      const newServiceId = result[0].id;
      const [newService] = await db.select().from(services).where(eq(services.id, newServiceId)).limit(1);

      // إضافة الصور
      if (input.images && input.images.length > 0) {
        await db.insert(serviceImages).values(
          input.images.map((url, index) => ({
            serviceId: newService.id,
            imageUrl: url,
            isPrimary: index === 0,
            displayOrder: index,
            createdAt: new Date(),
          }))
        );
      }

      return {
        ...newService,
        type: input.type,
      };
    }),

  // تحديث عنصر
  update: protectedProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      title: z.string().optional(),
      description: z.string().optional(),
      categoryId: zLocalizedNumber().optional(),
      pricePerDay: zLocalizedNumber().optional(),
      pricePerHour: zLocalizedNumber().optional(),
      deposit: zLocalizedNumber().optional(),
      location: z.string().optional(),
      city: z.string().optional(),
      capacity: zLocalizedNumber().optional(),
      features: z.array(z.string()).optional(),
      isAvailable: z.boolean().optional(),
      supplierName: z.string().optional(),
      supplierPhone: z.string().optional(),
      supplierEmail: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;
      
      // التحقق من الملكية
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, userId)).limit(1);
      
      if (!facility) {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح" });
      }

      const [service] = await db.select().from(services)
        .where(and(eq(services.id, input.id), eq(services.facilityId, facility.id)))
        .limit(1);

      if (!service) {
        throw new TRPCError({ code: "NOT_FOUND", message: "العنصر غير موجود" });
      }

      // تحديث الخدمة
      const updateData: any = { updatedAt: new Date() };
      if (input.title) updateData.title = input.title;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.categoryId !== undefined) updateData.categoryId = input.categoryId;
      if (input.pricePerDay !== undefined) updateData.pricePerDay = input.pricePerDay.toString();
      if (input.pricePerHour !== undefined) updateData.pricePerHour = input.pricePerHour.toString();
      if (input.deposit !== undefined) updateData.deposit = input.deposit.toString();
      if (input.location !== undefined) updateData.location = input.location;
      if (input.city !== undefined) updateData.city = input.city;
      if (input.capacity !== undefined) updateData.capacity = input.capacity;
      if (input.features !== undefined) updateData.features = JSON.stringify(input.features);
      if (input.isAvailable !== undefined) updateData.isAvailable = input.isAvailable;
      if (input.supplierName !== undefined) updateData.supplierName = input.supplierName;
      if (input.supplierPhone !== undefined) updateData.supplierPhone = input.supplierPhone;
      if (input.supplierEmail !== undefined) updateData.supplierEmail = input.supplierEmail;

      await db.update(services)
        .set(updateData)
        .where(eq(services.id, input.id));

      const [updated] = await db.select().from(services).where(eq(services.id, input.id)).limit(1);
      return updated;
    }),

  // حذف عنصر
  delete: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;
      
      // التحقق من الملكية
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, userId)).limit(1);
      
      if (!facility) {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح" });
      }

      const [service] = await db.select().from(services)
        .where(and(eq(services.id, input.id), eq(services.facilityId, facility.id)))
        .limit(1);

      if (!service) {
        throw new TRPCError({ code: "NOT_FOUND", message: "العنصر غير موجود" });
      }

      // التحقق من عدم وجود حجوزات نشطة
      const activeBookings = await db.select({ count: count() }).from(bookings)
        .where(and(
          eq(bookings.serviceId, input.id),
          inArray(bookings.status, ["pending", "confirmed"])
        ));

      if (activeBookings[0].count > 0) {
        throw new TRPCError({ code: "CONFLICT", message: "لا يمكن حذف عنصر له حجوزات نشطة" });
      }

      // حذف الصور أولاً
      await db.delete(serviceImages).where(eq(serviceImages.serviceId, input.id));
      
      // حذف الخدمة
      await db.delete(services).where(eq(services.id, input.id));

      return { success: true };
    }),

  // تبديل حالة النشاط
  toggleActive: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      const userId = ctx.user.id;
      
      // التحقق من الملكية
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, userId)).limit(1);
      
      if (!facility) {
        throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح" });
      }

      const [service] = await db.select().from(services)
        .where(and(eq(services.id, input.id), eq(services.facilityId, facility.id)))
        .limit(1);

      if (!service) {
        throw new TRPCError({ code: "NOT_FOUND", message: "العنصر غير موجود" });
      }

      await db.update(services)
        .set({ isAvailable: !service.isAvailable, updatedAt: new Date() })
        .where(eq(services.id, input.id));

      const [updated] = await db.select().from(services).where(eq(services.id, input.id)).limit(1);
      return updated;
    }),

  // البحث في الكتالوج (للعملاء)
  search: publicProcedure
    .input(z.object({
      query: z.string().optional(),
      type: catalogItemTypeEnum.optional(),
      categoryId: zLocalizedNumber().optional(),
      minPrice: zLocalizedNumber().optional(),
      maxPrice: zLocalizedNumber().optional(),
      city: z.string().optional(),
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(20),
      sortBy: z.enum(["price_asc", "price_desc", "rating", "newest"]).default("newest"),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

      // جلب الخدمات النشطة
      let conditions = [eq(services.isAvailable, true)];

      if (input.categoryId) {
        conditions.push(eq(services.categoryId, input.categoryId));
      }

      if (input.city) {
        conditions.push(eq(services.city, input.city));
      }

      const allServices = await db.select({
        id: services.id,
        title: services.title,
        description: services.description,
        pricePerDay: services.pricePerDay,
        pricePerHour: services.pricePerHour,
        location: services.location,
        city: services.city,
        capacity: services.capacity,
        categoryId: services.categoryId,
        facilityId: services.facilityId,
        rating: services.rating,
        totalReviews: services.totalReviews,
        createdAt: services.createdAt,
      }).from(services)
        .where(and(...conditions))
        .orderBy(desc(services.createdAt));

      // تصفية بالبحث النصي
      let filteredServices = allServices;
      if (input.query) {
        const searchQuery = input.query.toLowerCase();
        filteredServices = allServices.filter(s => 
          s.title.toLowerCase().includes(searchQuery) ||
          (s.description && s.description.toLowerCase().includes(searchQuery))
        );
      }

      // تصفية بالسعر
      if (input.minPrice !== undefined) {
        filteredServices = filteredServices.filter(s => parseFloat(s.pricePerDay) >= input.minPrice!);
      }
      if (input.maxPrice !== undefined) {
        filteredServices = filteredServices.filter(s => parseFloat(s.pricePerDay) <= input.maxPrice!);
      }

      // الترتيب
      switch (input.sortBy) {
        case "price_asc":
          filteredServices.sort((a, b) => parseFloat(a.pricePerDay) - parseFloat(b.pricePerDay));
          break;
        case "price_desc":
          filteredServices.sort((a, b) => parseFloat(b.pricePerDay) - parseFloat(a.pricePerDay));
          break;
        case "rating":
          filteredServices.sort((a, b) => parseFloat(b.rating || "0") - parseFloat(a.rating || "0"));
          break;
        case "newest":
        default:
          filteredServices.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }

      // التصفح
      const offset = (input.page - 1) * input.limit;
      const paginatedServices = filteredServices.slice(offset, offset + input.limit);

      // تحويل إلى صيغة الكتالوج
      const catalogItems = paginatedServices.map(item => ({
        ...item,
        type: "service" as const,
        priceType: "daily" as const,
        currency: "SAR",
        images: [] as string[],
      }));

      return {
        items: catalogItems,
        total: filteredServices.length,
        page: input.page,
        limit: input.limit,
      };
    }),

  // إحصائيات الكتالوج
  getStats: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });

    const userId = ctx.user.id;
    
    // الحصول على المنشأة
    const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, userId)).limit(1);
    
    if (!facility) {
      return {
        totalItems: 0,
        activeItems: 0,
        inactiveItems: 0,
        byType: { service: 0, product: 0, rental: 0, venue: 0 },
      };
    }

    const allServices = await db.select({
      isAvailable: services.isAvailable,
    }).from(services).where(eq(services.facilityId, facility.id));

    const activeCount = allServices.filter(s => s.isAvailable).length;
    const inactiveCount = allServices.filter(s => !s.isAvailable).length;

    return {
      totalItems: allServices.length,
      activeItems: activeCount,
      inactiveItems: inactiveCount,
      byType: {
        service: allServices.length,
        product: 0,
        rental: 0,
        venue: 0,
      },
    };
  }),
});