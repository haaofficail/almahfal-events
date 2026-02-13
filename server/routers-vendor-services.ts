import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { vendorOrgProcedure } from "./_core/procedures";
import { getDb } from "./db";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
import { bookings, services, users, reviews, facilities, notifications, payments, serviceImages, categories } from "../drizzle/schema";
import { eq, and, desc, sql, gte, lte, count, sum, avg, or, like, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { storagePut } from "./storage";

// نوع السؤال المخصص
const customQuestionSchema = z.object({
  id: z.string(),
  type: z.enum(["text", "number", "date", "select", "multiselect", "image", "file", "location"]),
  label: z.string(),
  required: z.boolean().default(false),
  options: z.array(z.string()).optional(), // للقوائم المنسدلة
});

// نوع الإضافة الاختيارية
const serviceAddonSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  price: zLocalizedNumber(),
  isFree: z.boolean().default(false),
});

// نوع مقدم الخدمة
const serviceProviderSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string().optional(),
  workingHours: z.string().optional(),
  workingDays: z.array(z.string()).optional(),
});

export const vendorServicesRouter = router({
  // جلب خدمات المورد
  listMyServices: vendorOrgProcedure
    .input(z.object({
      page: zLocalizedNumber().default(1),
      limit: zLocalizedNumber().default(20),
      search: z.string().optional(),
      isAvailable: z.boolean().optional(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
      
      const userId = ctx.user.id;
      const orgId = ctx.orgId;
      const { page, limit, search, isAvailable } = input;
      const offset = (page - 1) * limit;
      
      // جلب facilities المملوكة للمورد (بالمنظمة أو بمعرف المالك)
      let myFacilities;
      if (orgId) {
        myFacilities = await db
          .select({ id: facilities.id })
          .from(facilities)
          .where(eq(facilities.orgId, orgId));
      } else {
        myFacilities = await db
          .select({ id: facilities.id })
          .from(facilities)
          .where(eq(facilities.ownerId, userId));
      }
      
      if (myFacilities.length === 0) {
        return {
          services: [],
          pagination: {
            page,
            limit,
            total: 0,
            totalPages: 0,
          },
        };
      }
      
      const facilityIds = myFacilities.map(f => f.id);
      
      // بناء الشروط
      const conditions = [inArray(services.facilityId, facilityIds)];
      if (search) {
        conditions.push(
          or(
            like(services.title, `%${search}%`),
            like(services.description, `%${search}%`)
          )!
        );
      }
      if (isAvailable !== undefined) {
        conditions.push(eq(services.isAvailable, isAvailable));
      }
      
      // جلب الخدمات
      const myServices = await db
        .select({
          id: services.id,
          title: services.title,
          description: services.description,
          categoryId: services.categoryId,
          pricePerDay: services.pricePerDay,
          pricePerHour: services.pricePerHour,
          deposit: services.deposit,
          isAvailable: services.isAvailable,
          rating: services.rating,
          totalReviews: services.totalReviews,
          city: services.city,
          location: services.location,
          features: services.features,
          createdAt: services.createdAt,
        })
        .from(services)
        .where(and(...conditions))
        .orderBy(desc(services.createdAt))
        .limit(limit)
        .offset(offset);
      
      // جلب الصور الرئيسية للخدمات
      const serviceIds = myServices.map(s => s.id);
      let imageMap: Record<number, string> = {};
      if (serviceIds.length > 0) {
        const images = await db
          .select({
            serviceId: serviceImages.serviceId,
            imageUrl: serviceImages.imageUrl,
          })
          .from(serviceImages)
          .where(and(
            inArray(serviceImages.serviceId, serviceIds),
            eq(serviceImages.isPrimary, true)
          ));
        
        for (const img of images) {
          imageMap[img.serviceId] = img.imageUrl;
        }
      }
      
      // إضافة الصورة الرئيسية لكل خدمة
      const servicesWithImages = myServices.map(s => ({
        ...s,
        primaryImage: imageMap[s.id] || null,
      }));
      
      // عد الإجمالي
      const [totalResult] = await db
        .select({ count: count() })
        .from(services)
        .where(and(...conditions));
      
      const total = Number(totalResult?.count || 0);
      const totalPages = Math.ceil(total / limit);
      
      return {
        services: servicesWithImages,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      };
    }),

  // الحصول على التصنيفات
  getCategories: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
    
    const categoriesList = await db
      .select()
      .from(categories)
      .where(eq(categories.isActive, true))
      .orderBy(categories.displayOrder);
    
    return categoriesList;
  }),

  // إنشاء خدمة جديدة
  createService: vendorOrgProcedure
    .input(z.object({
      // الخطوة 1: معلومات الخدمة الأساسية
      title: z.string().min(3, "اسم الخدمة مطلوب"),
      titleEn: z.string().optional(),
      description: z.string().min(10, "وصف الخدمة مطلوب"),
      categoryId: zLocalizedNumber(),
      pricePerDay: zLocalizedNumber().min(0),
      pricePerHour: zLocalizedNumber().optional(),
      duration: zLocalizedNumber().default(1), // المدة بالأيام
      durationUnit: z.enum(["hour", "day"]).default("day"),
      deposit: zLocalizedNumber().optional(),
      
      // الخصم
      discount: z.object({
        type: z.enum(["percentage", "fixed"]),
        value: zLocalizedNumber(),
      }).optional(),
      
      // الخطوة 2: مقدمي الخدمة والإعدادات
      providers: z.array(serviceProviderSchema).optional(),
      settings: z.object({
        allowProviderSelection: z.boolean().default(false),
        restPeriodMinutes: zLocalizedNumber().optional(),
        maxConcurrentBookings: zLocalizedNumber().optional(),
        maxPersonsPerBooking: zLocalizedNumber().optional(),
      }).optional(),
      
      // الإضافات الاختيارية
      addons: z.array(serviceAddonSchema).optional(),
      
      // الخطوة 3: الأسئلة المخصصة
      customQuestions: z.array(customQuestionSchema).optional(),
      
      // الصور (base64 أو URLs)
      images: z.array(z.object({
        data: z.string(), // base64 أو URL
        isPrimary: z.boolean().default(false),
      })).optional(),
      
      // معلومات الموقع
      location: z.string().optional(),
      city: z.string().optional(),
      latitude: zLocalizedNumber().optional(),
      longitude: zLocalizedNumber().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
      
      const userId = ctx.user.id;
      const orgId = ctx.orgId;
      
      // الحصول على منشأة المورد (بالمنظمة أو بمعرف المالك)
      let facilityQuery;
      if (orgId) {
        facilityQuery = await db
          .select()
          .from(facilities)
          .where(eq(facilities.orgId, orgId))
          .limit(1);
      } else {
        facilityQuery = await db
          .select()
          .from(facilities)
          .where(eq(facilities.ownerId, userId))
          .limit(1);
      }
      const [facility] = facilityQuery;
      
      if (!facility) {
        throw new TRPCError({ 
          code: "NOT_FOUND", 
          message: "لم يتم العثور على منشأة. يرجى إنشاء منشأة أولاً." 
        });
      }
      
      // حساب السعر بعد الخصم
      let finalPrice = input.pricePerDay;
      if (input.discount) {
        if (input.discount.type === "percentage") {
          finalPrice = input.pricePerDay * (1 - input.discount.value / 100);
        } else {
          finalPrice = input.pricePerDay - input.discount.value;
        }
      }
      
      // إنشاء الخدمة
      const [newService] = await db.insert(services).values({
        orgId: orgId ?? facility.orgId,
        userId: userId,
        facilityId: facility.id,
        categoryId: input.categoryId,
        title: input.title,
        description: input.description,
        supplierName: facility.name,
        supplierPhone: facility.phone || "",
        supplierEmail: facility.email,
        pricePerDay: String(input.pricePerDay),
        pricePerHour: input.pricePerHour ? String(input.pricePerHour) : null,
        deposit: input.deposit ? String(input.deposit) : null,
        location: input.location || facility.address || "",
        city: input.city || facility.city || "",
        latitude: input.latitude ? String(input.latitude) : null,
        longitude: input.longitude ? String(input.longitude) : null,
        features: JSON.stringify({
          titleEn: input.titleEn,
          duration: input.duration,
          durationUnit: input.durationUnit,
          discount: input.discount,
          providers: input.providers,
          settings: input.settings,
          addons: input.addons,
          customQuestions: input.customQuestions,
        }),
        isAvailable: true,
      });
      
      const serviceId = (newService as any).insertId;
      
      // رفع الصور إذا وجدت
      if (input.images && input.images.length > 0) {
        for (let i = 0; i < input.images.length; i++) {
          const img = input.images[i];
          let imageUrl = img.data;
          
          // إذا كانت الصورة base64، نرفعها إلى S3
          if (img.data.startsWith("data:")) {
            const matches = img.data.match(/^data:([^;]+);base64,(.+)$/);
            if (matches) {
              const contentType = matches[1];
              const base64Data = matches[2];
              const buffer = Buffer.from(base64Data, "base64");
              const ext = contentType.split("/")[1] || "jpg";
              const fileName = `services/${serviceId}/${Date.now()}-${i}.${ext}`;
              
              try {
                const { url } = await storagePut(fileName, buffer, contentType);
                imageUrl = url;
              } catch (error) {
                console.error("Failed to upload image:", error);
                continue;
              }
            }
          }
          
          // حفظ الصورة في قاعدة البيانات
          await db.insert(serviceImages).values({
            serviceId: serviceId,
            imageUrl: imageUrl,
            isPrimary: img.isPrimary || i === 0,
            displayOrder: i,
          });
        }
      }
      
      return { 
        success: true, 
        serviceId: serviceId,
        message: "تم إنشاء الخدمة بنجاح" 
      };
    }),

  // تحديث خدمة
  updateService: vendorOrgProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      title: z.string().min(3).optional(),
      description: z.string().min(10).optional(),
      categoryId: zLocalizedNumber().optional(),
      pricePerDay: zLocalizedNumber().min(0).optional(),
      pricePerHour: zLocalizedNumber().optional(),
      deposit: zLocalizedNumber().optional(),
      isAvailable: z.boolean().optional(),
      discount: z.object({
        type: z.enum(["percentage", "fixed"]),
        value: zLocalizedNumber(),
      }).optional(),
      providers: z.array(serviceProviderSchema).optional(),
      settings: z.object({
        allowProviderSelection: z.boolean().default(false),
        restPeriodMinutes: zLocalizedNumber().optional(),
        maxConcurrentBookings: zLocalizedNumber().optional(),
        maxPersonsPerBooking: zLocalizedNumber().optional(),
      }).optional(),
      addons: z.array(serviceAddonSchema).optional(),
      customQuestions: z.array(customQuestionSchema).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
      
      const userId = ctx.user.id;
      const orgId = ctx.orgId;
      
      // التحقق من ملكية الخدمة
      const [service] = await db
        .select()
        .from(services)
        .where(eq(services.id, input.serviceId))
        .limit(1);
      
      if (!service) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الخدمة غير موجودة" });
      }
      
      // التحقق من أن المورد يملك المنشأة (بالمنظمة أو بمعرف المالك)
      let facilityQuery;
      if (orgId) {
        facilityQuery = await db
          .select()
          .from(facilities)
          .where(and(
            eq(facilities.id, service.facilityId!),
            eq(facilities.orgId, orgId)
          ))
          .limit(1);
      } else {
        facilityQuery = await db
          .select()
          .from(facilities)
          .where(and(
            eq(facilities.id, service.facilityId!),
            eq(facilities.ownerId, userId)
          ))
          .limit(1);
      }
      const [facility] = facilityQuery;
      
      if (!facility) {
        throw new TRPCError({ code: "FORBIDDEN", message: "ليس لديك صلاحية تعديل هذه الخدمة" });
      }
      
      // تحديث الخدمة
      const updateData: any = {};
      if (input.title) updateData.title = input.title;
      if (input.description) updateData.description = input.description;
      if (input.categoryId) updateData.categoryId = input.categoryId;
      if (input.pricePerDay !== undefined) updateData.pricePerDay = String(input.pricePerDay);
      if (input.pricePerHour !== undefined) updateData.pricePerHour = String(input.pricePerHour);
      if (input.deposit !== undefined) updateData.deposit = String(input.deposit);
      if (input.isAvailable !== undefined) updateData.isAvailable = input.isAvailable;
      
      // تحديث الميزات
      const currentFeatures = service.features ? JSON.parse(service.features) : {};
      if (input.discount !== undefined) currentFeatures.discount = input.discount;
      if (input.providers !== undefined) currentFeatures.providers = input.providers;
      if (input.settings !== undefined) currentFeatures.settings = input.settings;
      if (input.addons !== undefined) currentFeatures.addons = input.addons;
      if (input.customQuestions !== undefined) currentFeatures.customQuestions = input.customQuestions;
      updateData.features = JSON.stringify(currentFeatures);
      
      await db.update(services).set(updateData).where(eq(services.id, input.serviceId));
      
      return { success: true, message: "تم تحديث الخدمة بنجاح" };
    }),

  // حذف خدمة
  deleteService: vendorOrgProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
      
      const userId = ctx.user.id;
      const orgId = ctx.orgId;
      
      // التحقق من ملكية الخدمة
      const [service] = await db
        .select()
        .from(services)
        .where(eq(services.id, input.serviceId))
        .limit(1);
      
      if (!service) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الخدمة غير موجودة" });
      }
      
      // التحقق من أن المورد يملك المنشأة (بالمنظمة أو بمعرف المالك)
      let facilityQuery;
      if (orgId) {
        facilityQuery = await db
          .select()
          .from(facilities)
          .where(and(
            eq(facilities.id, service.facilityId!),
            eq(facilities.orgId, orgId)
          ))
          .limit(1);
      } else {
        facilityQuery = await db
          .select()
          .from(facilities)
          .where(and(
            eq(facilities.id, service.facilityId!),
            eq(facilities.ownerId, userId)
          ))
          .limit(1);
      }
      const [facility] = facilityQuery;
      
      if (!facility) {
        throw new TRPCError({ code: "FORBIDDEN", message: "ليس لديك صلاحية حذف هذه الخدمة" });
      }
      
      // التحقق من عدم وجود حجوزات نشطة
      const activeBookings = await db
        .select({ count: count() })
        .from(bookings)
        .where(and(
          eq(bookings.serviceId, input.serviceId),
          or(eq(bookings.status, "pending"), eq(bookings.status, "confirmed"))
        ));
      
      if (Number(activeBookings[0]?.count) > 0) {
        throw new TRPCError({ 
          code: "BAD_REQUEST", 
          message: "لا يمكن حذف الخدمة لوجود حجوزات نشطة" 
        });
      }
      
      // حذف صور الخدمة
      await db.delete(serviceImages).where(eq(serviceImages.serviceId, input.serviceId));
      
      // حذف الخدمة
      await db.delete(services).where(eq(services.id, input.serviceId));
      
      return { success: true, message: "تم حذف الخدمة بنجاح" };
    }),

  // رفع صورة للخدمة
  uploadServiceImage: vendorOrgProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      imageData: z.string(), // base64
      isPrimary: z.boolean().default(false),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
      
      const userId = ctx.user.id;
      const orgId = ctx.orgId;
      
      // التحقق من ملكية الخدمة
      const [service] = await db
        .select()
        .from(services)
        .where(eq(services.id, input.serviceId))
        .limit(1);
      
      if (!service) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الخدمة غير موجودة" });
      }
      
      // التحقق من أن المورد يملك المنشأة (بالمنظمة أو بمعرف المالك)
      let facilityQuery;
      if (orgId) {
        facilityQuery = await db
          .select()
          .from(facilities)
          .where(and(
            eq(facilities.id, service.facilityId!),
            eq(facilities.orgId, orgId)
          ))
          .limit(1);
      } else {
        facilityQuery = await db
          .select()
          .from(facilities)
          .where(and(
            eq(facilities.id, service.facilityId!),
            eq(facilities.ownerId, userId)
          ))
          .limit(1);
      }
      const [facility] = facilityQuery;
      
      if (!facility) {
        throw new TRPCError({ code: "FORBIDDEN", message: "ليس لديك صلاحية تعديل هذه الخدمة" });
      }
      
      // رفع الصورة
      const matches = input.imageData.match(/^data:([^;]+);base64,(.+)$/);
      if (!matches) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "صيغة الصورة غير صحيحة" });
      }
      
      const contentType = matches[1];
      const base64Data = matches[2];
      const buffer = Buffer.from(base64Data, "base64");
      const ext = contentType.split("/")[1] || "jpg";
      const fileName = `services/${input.serviceId}/${Date.now()}.${ext}`;
      
      const { url } = await storagePut(fileName, buffer, contentType);
      
      // إذا كانت الصورة الرئيسية، نلغي الصور الرئيسية الأخرى
      if (input.isPrimary) {
        await db
          .update(serviceImages)
          .set({ isPrimary: false })
          .where(eq(serviceImages.serviceId, input.serviceId));
      }
      
      // حفظ الصورة في قاعدة البيانات
      const [newImage] = await db.insert(serviceImages).values({
        serviceId: input.serviceId,
        imageUrl: url,
        isPrimary: input.isPrimary,
        displayOrder: 0,
      });
      
      return { 
        success: true, 
        imageUrl: url,
        imageId: (newImage as any).insertId 
      };
    }),

  // حذف صورة من الخدمة
  deleteServiceImage: vendorOrgProcedure
    .input(z.object({
      imageId: zLocalizedNumber(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
      
      const userId = ctx.user.id;
      const orgId = ctx.orgId;
      
      // الحصول على الصورة
      const [image] = await db
        .select()
        .from(serviceImages)
        .where(eq(serviceImages.id, input.imageId))
        .limit(1);
      
      if (!image) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الصورة غير موجودة" });
      }
      
      // التحقق من ملكية الخدمة
      const [service] = await db
        .select()
        .from(services)
        .where(eq(services.id, image.serviceId))
        .limit(1);
      
      if (!service) {
        throw new TRPCError({ code: "NOT_FOUND", message: "الخدمة غير موجودة" });
      }
      
      // التحقق من أن المورد يملك المنشأة (بالمنظمة أو بمعرف المالك)
      let facilityQuery;
      if (orgId) {
        facilityQuery = await db
          .select()
          .from(facilities)
          .where(and(
            eq(facilities.id, service.facilityId!),
            eq(facilities.orgId, orgId)
          ))
          .limit(1);
      } else {
        facilityQuery = await db
          .select()
          .from(facilities)
          .where(and(
            eq(facilities.id, service.facilityId!),
            eq(facilities.ownerId, userId)
          ))
          .limit(1);
      }
      const [facility] = facilityQuery;
      
      if (!facility) {
        throw new TRPCError({ code: "FORBIDDEN", message: "ليس لديك صلاحية حذف هذه الصورة" });
      }
      
      // حذف الصورة
      await db.delete(serviceImages).where(eq(serviceImages.id, input.imageId));
      
      return { success: true, message: "تم حذف الصورة بنجاح" };
    }),
});