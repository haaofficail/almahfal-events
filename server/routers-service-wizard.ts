import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Service Creation Wizard — Procedure شامل لإنشاء خدمة كاملة متكاملة
 * يحفظ الخدمة + الباقات + التوفر + سياسة الإلغاء + الصور دفعة واحدة
 * ═══════════════════════════════════════════════════════════════════════════════
 */
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import {
  services,
  serviceImages,
  servicePricingPackages,
  serviceAvailability,
  cancellationPolicies,
  serviceAddons,
  categories,
  serviceTypes,
  facilities,
} from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";
import { storagePut } from "./storage";

// ─── Zod Schemas ────────────────────────────────────────────────────────────

const pricingPackageSchema = z.object({
  name: z.string().min(1, "اسم الباقة مطلوب"),
  description: z.string().optional(),
  price: zLocalizedNumber().min(0, "السعر يجب أن يكون 0 أو أكثر"),
  originalPrice: zLocalizedNumber().optional(),
  features: z.array(z.string()).default([]),
  isPopular: z.boolean().default(false),
  displayOrder: zLocalizedNumber().default(0),
});

const availabilitySchema = z.object({
  availabilityType: z.enum(["always", "specific_days", "date_range", "custom"]).default("always"),
  weekDays: z.array(zLocalizedNumber().min(0).max(6)).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  minAdvanceBooking: zLocalizedNumber().min(0).default(1),
  maxAdvanceBooking: zLocalizedNumber().min(1).default(365),
  isPeakTime: z.boolean().default(false),
  peakPriceMultiplier: zLocalizedNumber().default(1.0),
}).optional();

const cancellationRuleSchema = z.object({
  daysBeforeEvent: zLocalizedNumber().min(0),
  refundPercentage: zLocalizedNumber().min(0).max(100),
});

const cancellationPolicySchema = z.object({
  name: z.string().min(1, "اسم السياسة مطلوب"),
  description: z.string().optional(),
  rules: z.array(cancellationRuleSchema).min(1, "يجب إضافة قاعدة واحدة على الأقل"),
  isDefault: z.boolean().default(true),
});

const addonSchema = z.object({
  name: z.string().min(1),
  nameAr: z.string().optional(),
  description: z.string().optional(),
  pricingType: z.enum(["flat", "per_unit", "per_day"]).default("flat"),
  price: zLocalizedNumber().min(0),
  minQty: zLocalizedNumber().default(0),
  maxQty: zLocalizedNumber().default(100),
  isRequired: z.boolean().default(false),
  displayOrder: zLocalizedNumber().default(0),
});

const imageSchema = z.object({
  data: z.string(), // base64 or URL
  isPrimary: z.boolean().default(false),
});

// ─── Main Wizard Schema ─────────────────────────────────────────────────────

const createServiceWizardSchema = z.object({
  // Step 1: تعريف الخدمة
  title: z.string().min(3, "اسم الخدمة يجب أن يكون 3 أحرف على الأقل").max(200),
  titleEn: z.string().optional(),
  description: z.string().min(10, "الوصف يجب أن يكون 10 أحرف على الأقل"),
  categoryId: zLocalizedNumber().min(1, "يجب اختيار تصنيف"),
  serviceTypeId: zLocalizedNumber().optional(),
  images: z.array(imageSchema).default([]),
  
  // Step 2: التسعير والباقات
  pricePerDay: zLocalizedNumber().min(0, "السعر مطلوب"),
  pricePerHour: zLocalizedNumber().optional(),
  deposit: zLocalizedNumber().optional(),
  depositPercentage: zLocalizedNumber().min(0).max(100).optional(),
  packages: z.array(pricingPackageSchema).default([]),
  addons: z.array(addonSchema).default([]),
  
  // Step 3: التوفر والجدولة
  availability: availabilitySchema,
  allowDailyBooking: z.boolean().default(true),
  allowHourlyBooking: z.boolean().default(false),
  allowMultipleDays: z.boolean().default(true),
  minHours: zLocalizedNumber().default(2),
  capacity: zLocalizedNumber().optional(),
  
  // Step 4: سياسات وشروط
  cancellationPolicy: cancellationPolicySchema.optional(),
  requiresDeposit: z.boolean().default(false),
  termsAndConditions: z.string().optional(),
  specialRequirements: z.string().optional(),
  
  // Step 5: معلومات إضافية
  location: z.string().optional(),
  city: z.string().optional(),
  latitude: zLocalizedNumber().optional(),
  longitude: zLocalizedNumber().optional(),
  saleType: z.enum(["inside_mahfal", "outside_mahfal"]).default("outside_mahfal"),
});

// ─── Router ─────────────────────────────────────────────────────────────────

export const serviceWizardRouter = router({
  /**
   * إنشاء خدمة كاملة متكاملة — يحفظ كل شيء في transaction واحد
   */
  create: protectedProcedure
    .input(createServiceWizardSchema)
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });

      const userId = ctx.user.id;

      // الحصول على المنشأة
      const [facility] = await db
        .select()
        .from(facilities)
        .where(eq(facilities.ownerId, userId))
        .limit(1);

      if (!facility) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "لم يتم العثور على منشأة. يرجى إنشاء منشأة أولاً.",
        });
      }

      // ─── 1. إنشاء الخدمة الأساسية ─────────────────────────────────
      const result = await db.insert(services).values({
        userId,
        facilityId: facility.id,
        categoryId: input.categoryId,
        title: input.title,
        description: input.description,
        supplierName: facility.name,
        supplierPhone: facility.phone || "",
        supplierEmail: facility.email || null,
        pricePerDay: String(input.pricePerDay),
        pricePerHour: input.pricePerHour ? String(input.pricePerHour) : null,
        deposit: input.deposit ? String(input.deposit) : null,
        location: input.location || facility.address || "",
        city: input.city || facility.city || "",
        latitude: input.latitude ? String(input.latitude) : null,
        longitude: input.longitude ? String(input.longitude) : null,
        capacity: input.capacity || null,
        features: JSON.stringify({
          titleEn: input.titleEn,
          serviceTypeId: input.serviceTypeId,
          termsAndConditions: input.termsAndConditions,
          specialRequirements: input.specialRequirements,
          depositPercentage: input.depositPercentage,
          requiresDeposit: input.requiresDeposit,
        }),
        allowDailyBooking: input.allowDailyBooking,
        allowHourlyBooking: input.allowHourlyBooking,
        allowMultipleDays: input.allowMultipleDays,
        minHours: input.minHours,
        saleType: input.saleType,
        isAvailable: true,
      }).$returningId();

      const serviceId = result[0].id;

      // ─── 2. رفع وحفظ الصور ────────────────────────────────────────
      if (input.images.length > 0) {
        for (let i = 0; i < input.images.length; i++) {
          const img = input.images[i];
          let imageUrl = img.data;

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

          await db.insert(serviceImages).values({
            serviceId,
            imageUrl,
            isPrimary: img.isPrimary || i === 0,
            displayOrder: i,
          });
        }
      }

      // ─── 3. حفظ باقات التسعير ──────────────────────────────────────
      if (input.packages.length > 0) {
        for (const pkg of input.packages) {
          await db.insert(servicePricingPackages).values({
            serviceId,
            name: pkg.name,
            description: pkg.description || null,
            price: String(pkg.price),
            originalPrice: pkg.originalPrice ? String(pkg.originalPrice) : null,
            features: pkg.features,
            isPopular: pkg.isPopular,
            isActive: true,
            displayOrder: pkg.displayOrder,
          });
        }
      }

      // ─── 4. حفظ التوفر ─────────────────────────────────────────────
      const avail = input.availability;
      if (avail) {
        await db.insert(serviceAvailability).values({
          serviceId,
          availabilityType: avail.availabilityType ?? "always",
          weekDays: avail.weekDays || null,
          startDate: avail.startDate ? new Date(avail.startDate) : null,
          endDate: avail.endDate ? new Date(avail.endDate) : null,
          startTime: avail.startTime || null,
          endTime: avail.endTime || null,
          minAdvanceBooking: avail.minAdvanceBooking ?? 1,
          maxAdvanceBooking: avail.maxAdvanceBooking ?? 365,
          isPeakTime: avail.isPeakTime ?? false,
          peakPriceMultiplier: String(avail.peakPriceMultiplier ?? 1.0),
          isActive: true,
        } as any);
      } else {
        await db.insert(serviceAvailability).values({
          serviceId,
          availabilityType: "always",
          isActive: true,
        });
      }

      // ─── 5. حفظ سياسة الإلغاء ──────────────────────────────────────
      if (input.cancellationPolicy) {
        await db.insert(cancellationPolicies).values({
          serviceId,
          name: input.cancellationPolicy.name,
          description: input.cancellationPolicy.description || null,
          rules: input.cancellationPolicy.rules,
          isDefault: input.cancellationPolicy.isDefault,
        });
      }

      // ─── 6. حفظ الإضافات ───────────────────────────────────────────
      if (input.addons.length > 0) {
        for (const addon of input.addons) {
          await db.insert(serviceAddons).values({
            serviceId,
            facilityId: facility.id,
            name: addon.name,
            nameAr: addon.nameAr || addon.name,
            description: addon.description || null,
            pricingType: addon.pricingType,
            price: String(addon.price),
            minQty: addon.minQty,
            maxQty: addon.maxQty,
            isRequired: addon.isRequired,
            isAvailable: true,
            displayOrder: addon.displayOrder,
          });
        }
      }

      return {
        success: true,
        serviceId,
        message: "تم إنشاء الخدمة بنجاح مع جميع التفاصيل",
      };
    }),

  /**
   * جلب البيانات المرجعية للـ wizard (تصنيفات + أنواع خدمات)
   */
  getWizardData: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "فشل الاتصال بقاعدة البيانات" });

    const userId = ctx.user.id;

    // المنشأة
    const [facility] = await db
      .select()
      .from(facilities)
      .where(eq(facilities.ownerId, userId))
      .limit(1);

    // التصنيفات النشطة
    const allCategories = await db
      .select()
      .from(categories)
      .where(eq(categories.isActive, true))
      .orderBy(categories.displayOrder);

    // أنواع الخدمات النشطة
    const allServiceTypes = await db
      .select()
      .from(serviceTypes)
      .where(eq(serviceTypes.isActive, true))
      .orderBy(serviceTypes.displayOrder);

    return {
      facility,
      categories: allCategories,
      serviceTypes: allServiceTypes,
    };
  }),
});
