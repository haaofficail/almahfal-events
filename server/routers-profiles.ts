import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * routers-profiles.ts
 * إجراءات البروفايلات الاحترافية للمورد والعميل
 */

import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { 
  vendorProfiles, 
  vendorTaxSettings, 
  vendorBankAccounts, 
  vendorDocuments,
  vendorIntegrations,
  customerProfiles,
  customerAddresses,
  customerPreferences,
  users
} from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

// ============================================
// بروفايل المورد
// ============================================

export const vendorProfileRouter = router({
  // جلب بروفايل المورد
  getProfile: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      const [profile] = await db
        .select()
        .from(vendorProfiles)
        .where(eq(vendorProfiles.userId, ctx.user.id))
        .limit(1);
      
      return profile || null;
    }),

  // إنشاء أو تحديث بروفايل المورد
  upsertProfile: protectedProcedure
    .input(z.object({
      businessNameAr: z.string().min(2, "اسم المنشأة مطلوب"),
      businessNameEn: z.string().optional(),
      businessType: z.enum(["individual", "establishment", "company", "nonprofit"]),
      commercialRegNumber: z.string().optional(),
      commercialRegExpiry: zLocalizedNumber().optional(), // Unix timestamp
      commercialRegFile: z.string().optional(),
      municipalLicenseNumber: z.string().optional(),
      municipalLicenseExpiry: zLocalizedNumber().optional(),
      municipalLicenseFile: z.string().optional(),
      businessPhone: z.string().optional(),
      businessEmail: z.string().email().optional().or(z.literal("")),
      businessWebsite: z.string().optional(),
      businessAddress: z.string().optional(),
      businessCity: z.string().optional(),
      businessDistrict: z.string().optional(),
      businessPostalCode: z.string().optional(),
      latitude: zLocalizedNumber().optional(),
      longitude: zLocalizedNumber().optional(),
      workingHours: z.record(z.string(), z.object({
        open: z.string(),
        close: z.string(),
        closed: z.boolean().optional(),
      })).optional(),
      socialMedia: z.object({
        instagram: z.string().optional(),
        twitter: z.string().optional(),
        snapchat: z.string().optional(),
        tiktok: z.string().optional(),
        facebook: z.string().optional(),
        linkedin: z.string().optional(),
        youtube: z.string().optional(),
      }).optional(),
      logo: z.string().optional(),
      coverImage: z.string().optional(),
      brandColors: z.object({
        primary: z.string().optional(),
        secondary: z.string().optional(),
      }).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      // حساب نسبة الاكتمال
      const completionPercentage = calculateVendorProfileCompletion(input);
      
      const [existing] = await db
        .select()
        .from(vendorProfiles)
        .where(eq(vendorProfiles.userId, ctx.user.id))
        .limit(1);

      if (existing) {
        // تحديث
        await db
          .update(vendorProfiles)
          .set({
            businessNameAr: input.businessNameAr,
            businessNameEn: input.businessNameEn,
            businessType: input.businessType,
            commercialRegNumber: input.commercialRegNumber,
            commercialRegExpiry: input.commercialRegExpiry ? new Date(input.commercialRegExpiry) : null,
            commercialRegFile: input.commercialRegFile,
            municipalLicenseNumber: input.municipalLicenseNumber,
            municipalLicenseExpiry: input.municipalLicenseExpiry ? new Date(input.municipalLicenseExpiry) : null,
            municipalLicenseFile: input.municipalLicenseFile,
            businessPhone: input.businessPhone,
            businessEmail: input.businessEmail,
            businessWebsite: input.businessWebsite,
            businessAddress: input.businessAddress,
            businessCity: input.businessCity,
            businessDistrict: input.businessDistrict,
            businessPostalCode: input.businessPostalCode,
            latitude: input.latitude?.toString(),
            longitude: input.longitude?.toString(),
            workingHours: input.workingHours,
            socialMedia: input.socialMedia,
            logo: input.logo,
            coverImage: input.coverImage,
            brandColors: input.brandColors,
            completionPercentage,
          })
          .where(eq(vendorProfiles.userId, ctx.user.id));
      } else {
        // إنشاء
        await db.insert(vendorProfiles).values({
          userId: ctx.user.id,
          businessNameAr: input.businessNameAr,
          businessNameEn: input.businessNameEn,
          businessType: input.businessType,
          commercialRegNumber: input.commercialRegNumber,
          commercialRegExpiry: input.commercialRegExpiry ? new Date(input.commercialRegExpiry) : null,
          commercialRegFile: input.commercialRegFile,
          municipalLicenseNumber: input.municipalLicenseNumber,
          municipalLicenseExpiry: input.municipalLicenseExpiry ? new Date(input.municipalLicenseExpiry) : null,
          municipalLicenseFile: input.municipalLicenseFile,
          businessPhone: input.businessPhone,
          businessEmail: input.businessEmail,
          businessWebsite: input.businessWebsite,
          businessAddress: input.businessAddress,
          businessCity: input.businessCity,
          businessDistrict: input.businessDistrict,
          businessPostalCode: input.businessPostalCode,
          latitude: input.latitude?.toString(),
          longitude: input.longitude?.toString(),
          workingHours: input.workingHours,
          socialMedia: input.socialMedia,
          logo: input.logo,
          coverImage: input.coverImage,
          brandColors: input.brandColors,
          completionPercentage,
        });
      }

      return { success: true, completionPercentage };
    }),

  // جلب إعدادات الضريبة
  getTaxSettings: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      const [settings] = await db
        .select()
        .from(vendorTaxSettings)
        .where(eq(vendorTaxSettings.userId, ctx.user.id))
        .limit(1);
      
      return settings || null;
    }),

  // تحديث إعدادات الضريبة
  updateTaxSettings: protectedProcedure
    .input(z.object({
      isVatRegistered: z.boolean(),
      vatNumber: z.string().length(15, "الرقم الضريبي يجب أن يكون 15 رقم").optional().or(z.literal("")),
      vatCertificateFile: z.string().optional(),
      vatCertificateExpiry: zLocalizedNumber().optional(),
      vatRate: zLocalizedNumber().min(0).max(100).default(15),
      pricesIncludeVat: z.boolean().default(true),
      invoicePrefix: z.string().max(10).default("INV"),
      invoiceNotes: z.string().optional(),
      invoiceTerms: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      const [existing] = await db
        .select()
        .from(vendorTaxSettings)
        .where(eq(vendorTaxSettings.userId, ctx.user.id))
        .limit(1);

      const data = {
        isVatRegistered: input.isVatRegistered,
        vatNumber: input.vatNumber || null,
        vatCertificateFile: input.vatCertificateFile,
        vatCertificateExpiry: input.vatCertificateExpiry ? new Date(input.vatCertificateExpiry) : null,
        vatRate: input.vatRate.toString(),
        pricesIncludeVat: input.pricesIncludeVat,
        invoicePrefix: input.invoicePrefix,
        invoiceNotes: input.invoiceNotes,
        invoiceTerms: input.invoiceTerms,
      };

      if (existing) {
        await db
          .update(vendorTaxSettings)
          .set(data)
          .where(eq(vendorTaxSettings.userId, ctx.user.id));
      } else {
        await db.insert(vendorTaxSettings).values({
          userId: ctx.user.id,
          ...data,
        });
      }

      return { success: true };
    }),

  // جلب الحسابات البنكية
  getBankAccounts: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      return db
        .select()
        .from(vendorBankAccounts)
        .where(eq(vendorBankAccounts.userId, ctx.user.id))
        .orderBy(desc(vendorBankAccounts.isPrimary));
    }),

  // إضافة حساب بنكي
  addBankAccount: protectedProcedure
    .input(z.object({
      bankName: z.string().min(2, "اسم البنك مطلوب"),
      bankNameEn: z.string().optional(),
      bankCode: z.string().optional(),
      accountHolderName: z.string().min(2, "اسم صاحب الحساب مطلوب"),
      accountNumber: z.string().optional(),
      iban: z.string().regex(/^SA\d{22}$/, "صيغة IBAN غير صحيحة"),
      isPrimary: z.boolean().default(false),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      // إذا كان الحساب الأساسي، نلغي الأساسي السابق
      if (input.isPrimary) {
        await db
          .update(vendorBankAccounts)
          .set({ isPrimary: false })
          .where(eq(vendorBankAccounts.userId, ctx.user.id));
      }

      await db.insert(vendorBankAccounts).values({
        userId: ctx.user.id,
        bankName: input.bankName,
        bankNameEn: input.bankNameEn,
        bankCode: input.bankCode,
        accountHolderName: input.accountHolderName,
        accountNumber: input.accountNumber,
        iban: input.iban,
        isPrimary: input.isPrimary,
      });

      return { success: true };
    }),

  // حذف حساب بنكي
  deleteBankAccount: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      await db
        .delete(vendorBankAccounts)
        .where(and(
          eq(vendorBankAccounts.id, input.id),
          eq(vendorBankAccounts.userId, ctx.user.id)
        ));
      
      return { success: true };
    }),

  // جلب الوثائق
  getDocuments: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      return db
        .select()
        .from(vendorDocuments)
        .where(eq(vendorDocuments.userId, ctx.user.id))
        .orderBy(desc(vendorDocuments.createdAt));
    }),

  // رفع وثيقة
  uploadDocument: protectedProcedure
    .input(z.object({
      documentType: z.enum([
        "commercial_register",
        "municipal_license",
        "vat_certificate",
        "national_id",
        "freelance_certificate",
        "insurance_certificate",
        "health_certificate",
        "civil_defense_certificate",
        "other"
      ]),
      documentName: z.string().min(2),
      documentNumber: z.string().optional(),
      issueDate: zLocalizedNumber().optional(),
      expiryDate: zLocalizedNumber().optional(),
      issuingAuthority: z.string().optional(),
      fileUrl: z.string().url(),
      fileType: z.string().optional(),
      fileSize: zLocalizedNumber().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      await db.insert(vendorDocuments).values({
        userId: ctx.user.id,
        documentType: input.documentType,
        documentName: input.documentName,
        documentNumber: input.documentNumber,
        issueDate: input.issueDate ? new Date(input.issueDate) : null,
        expiryDate: input.expiryDate ? new Date(input.expiryDate) : null,
        issuingAuthority: input.issuingAuthority,
        fileUrl: input.fileUrl,
        fileType: input.fileType,
        fileSize: input.fileSize,
        status: "pending",
      });

      return { success: true };
    }),

  // حذف وثيقة
  deleteDocument: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      await db
        .delete(vendorDocuments)
        .where(and(
          eq(vendorDocuments.id, input.id),
          eq(vendorDocuments.userId, ctx.user.id)
        ));
      
      return { success: true };
    }),

  // جلب التكاملات
  getIntegrations: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      return db
        .select()
        .from(vendorIntegrations)
        .where(eq(vendorIntegrations.userId, ctx.user.id));
    }),

  // إضافة/تحديث تكامل
  upsertIntegration: protectedProcedure
    .input(z.object({
      id: zLocalizedNumber().optional(),
      integrationType: z.enum([
        "accounting_qoyod",
        "accounting_daftra",
        "accounting_wafeq",
        "payment_moyasar",
        "payment_tap",
        "payment_hyperpay",
        "sms_unifonic",
        "whatsapp_business",
        "google_calendar",
        "zapier",
        "other"
      ]),
      integrationName: z.string().min(2),
      credentials: z.string().optional(), // سيتم تشفيره
      settings: z.record(z.string(), z.any()).optional(),
      isActive: z.boolean().default(true),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      if (input.id) {
        // تحديث
        await db
          .update(vendorIntegrations)
          .set({
            integrationName: input.integrationName,
            credentials: input.credentials,
            settings: input.settings,
            isActive: input.isActive,
          })
          .where(and(
            eq(vendorIntegrations.id, input.id),
            eq(vendorIntegrations.userId, ctx.user.id)
          ));
      } else {
        // إنشاء
        await db.insert(vendorIntegrations).values({
          userId: ctx.user.id,
          integrationType: input.integrationType,
          integrationName: input.integrationName,
          credentials: input.credentials,
          settings: input.settings,
          isActive: input.isActive,
        });
      }

      return { success: true };
    }),

  // حذف تكامل
  deleteIntegration: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      await db
        .delete(vendorIntegrations)
        .where(and(
          eq(vendorIntegrations.id, input.id),
          eq(vendorIntegrations.userId, ctx.user.id)
        ));
      
      return { success: true };
    }),
});

// ============================================
// بروفايل العميل
// ============================================

export const customerProfileRouter = router({
  // جلب بروفايل العميل
  getProfile: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      const [profile] = await db
        .select()
        .from(customerProfiles)
        .where(eq(customerProfiles.userId, ctx.user.id))
        .limit(1);
      
      // جلب بيانات المستخدم الأساسية
      const [user] = await db
        .select({
          name: users.name,
          email: users.email,
          phone: users.phone,
          avatar: users.avatar,
        })
        .from(users)
        .where(eq(users.id, ctx.user.id))
        .limit(1);
      
      return { profile, user };
    }),

  // تحديث بروفايل العميل
  updateProfile: protectedProcedure
    .input(z.object({
      fullNameAr: z.string().optional(),
      fullNameEn: z.string().optional(),
      gender: z.enum(["male", "female"]).optional(),
      dateOfBirth: zLocalizedNumber().optional(),
      nationalId: z.string().length(10).optional().or(z.literal("")),
      secondaryPhone: z.string().optional(),
      whatsappNumber: z.string().optional(),
      preferredLanguage: z.enum(["ar", "en"]).default("ar"),
      preferredContactMethod: z.enum(["phone", "whatsapp", "email", "sms"]).default("whatsapp"),
      notificationSettings: z.object({
        bookingConfirmation: z.boolean().optional(),
        bookingReminders: z.boolean().optional(),
        promotions: z.boolean().optional(),
        newsletter: z.boolean().optional(),
      }).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      const completionPercentage = calculateCustomerProfileCompletion(input);
      
      const [existing] = await db
        .select()
        .from(customerProfiles)
        .where(eq(customerProfiles.userId, ctx.user.id))
        .limit(1);

      const data = {
        fullNameAr: input.fullNameAr,
        fullNameEn: input.fullNameEn,
        gender: input.gender,
        dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : null,
        nationalId: input.nationalId || null,
        secondaryPhone: input.secondaryPhone,
        whatsappNumber: input.whatsappNumber,
        preferredLanguage: input.preferredLanguage,
        preferredContactMethod: input.preferredContactMethod,
        notificationSettings: input.notificationSettings,
        completionPercentage,
      };

      if (existing) {
        await db
          .update(customerProfiles)
          .set(data)
          .where(eq(customerProfiles.userId, ctx.user.id));
      } else {
        await db.insert(customerProfiles).values({
          userId: ctx.user.id,
          ...data,
        });
      }

      return { success: true, completionPercentage };
    }),

  // جلب العناوين
  getAddresses: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      return db
        .select()
        .from(customerAddresses)
        .where(and(
          eq(customerAddresses.userId, ctx.user.id),
          eq(customerAddresses.isActive, true)
        ))
        .orderBy(desc(customerAddresses.isPrimary));
    }),

  // إضافة عنوان
  addAddress: protectedProcedure
    .input(z.object({
      addressType: z.enum(["home", "work", "event", "other"]).default("home"),
      addressLabel: z.string().optional(),
      addressLine1: z.string().min(5, "العنوان مطلوب"),
      addressLine2: z.string().optional(),
      city: z.string().min(2, "المدينة مطلوبة"),
      district: z.string().optional(),
      postalCode: z.string().optional(),
      latitude: zLocalizedNumber().optional(),
      longitude: zLocalizedNumber().optional(),
      deliveryInstructions: z.string().optional(),
      isPrimary: z.boolean().default(false),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      // إذا كان العنوان الأساسي، نلغي الأساسي السابق
      if (input.isPrimary) {
        await db
          .update(customerAddresses)
          .set({ isPrimary: false })
          .where(eq(customerAddresses.userId, ctx.user.id));
      }

      await db.insert(customerAddresses).values({
        userId: ctx.user.id,
        addressType: input.addressType,
        addressLabel: input.addressLabel,
        addressLine1: input.addressLine1,
        addressLine2: input.addressLine2,
        city: input.city,
        district: input.district,
        postalCode: input.postalCode,
        latitude: input.latitude?.toString(),
        longitude: input.longitude?.toString(),
        deliveryInstructions: input.deliveryInstructions,
        isPrimary: input.isPrimary,
      });

      return { success: true };
    }),

  // تحديث عنوان
  updateAddress: protectedProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      addressType: z.enum(["home", "work", "event", "other"]).optional(),
      addressLabel: z.string().optional(),
      addressLine1: z.string().optional(),
      addressLine2: z.string().optional(),
      city: z.string().optional(),
      district: z.string().optional(),
      postalCode: z.string().optional(),
      latitude: zLocalizedNumber().optional(),
      longitude: zLocalizedNumber().optional(),
      deliveryInstructions: z.string().optional(),
      isPrimary: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      const { id, ...data } = input;
      
      if (data.isPrimary) {
        await db
          .update(customerAddresses)
          .set({ isPrimary: false })
          .where(eq(customerAddresses.userId, ctx.user.id));
      }

      await db
        .update(customerAddresses)
        .set({
          ...data,
          latitude: data.latitude?.toString(),
          longitude: data.longitude?.toString(),
        })
        .where(and(
          eq(customerAddresses.id, id),
          eq(customerAddresses.userId, ctx.user.id)
        ));

      return { success: true };
    }),

  // حذف عنوان (soft delete)
  deleteAddress: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      await db
        .update(customerAddresses)
        .set({ isActive: false })
        .where(and(
          eq(customerAddresses.id, input.id),
          eq(customerAddresses.userId, ctx.user.id)
        ));
      
      return { success: true };
    }),

  // جلب التفضيلات
  getPreferences: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      const [prefs] = await db
        .select()
        .from(customerPreferences)
        .where(eq(customerPreferences.userId, ctx.user.id))
        .limit(1);
      
      return prefs || null;
    }),

  // تحديث التفضيلات
  updatePreferences: protectedProcedure
    .input(z.object({
      preferredEventTypes: z.array(z.string()).optional(),
      preferredVendors: z.array(zLocalizedNumber()).optional(),
      preferredCities: z.array(z.string()).optional(),
      budgetRangeMin: zLocalizedNumber().optional(),
      budgetRangeMax: zLocalizedNumber().optional(),
      stylePreferences: z.object({
        colors: z.array(z.string()).optional(),
        themes: z.array(z.string()).optional(),
        atmosphere: z.string().optional(),
      }).optional(),
      dietaryRestrictions: z.array(z.string()).optional(),
      specialRequirements: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      const [existing] = await db
        .select()
        .from(customerPreferences)
        .where(eq(customerPreferences.userId, ctx.user.id))
        .limit(1);

      const data = {
        preferredEventTypes: input.preferredEventTypes,
        preferredVendors: input.preferredVendors,
        preferredCities: input.preferredCities,
        budgetRangeMin: input.budgetRangeMin?.toString(),
        budgetRangeMax: input.budgetRangeMax?.toString(),
        stylePreferences: input.stylePreferences,
        dietaryRestrictions: input.dietaryRestrictions,
        specialRequirements: input.specialRequirements,
      };

      if (existing) {
        await db
          .update(customerPreferences)
          .set(data)
          .where(eq(customerPreferences.userId, ctx.user.id));
      } else {
        await db.insert(customerPreferences).values({
          userId: ctx.user.id,
          ...data,
        });
      }

      return { success: true };
    }),

  // جلب إحصائيات العميل
  getStats: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      // إحصائيات افتراضية - يمكن تحسينها لاحقاً
      return {
        totalBookings: 0,
        totalEvents: 0,
        loyaltyPoints: 0,
        savedAmount: 0,
        memberSince: new Date().toISOString(),
      };
    }),

  // جلب طرق الدفع
  getPaymentMethods: protectedProcedure
    .query(async ({ ctx }) => {
      // طرق الدفع تُخزن في Stripe - هذا placeholder
      return [];
    }),
});

// ============================================
// دوال مساعدة
// ============================================

function calculateVendorProfileCompletion(profile: any): number {
  const fields = [
    profile.businessNameAr,
    profile.businessType,
    profile.businessPhone,
    profile.businessEmail,
    profile.businessAddress,
    profile.businessCity,
    profile.commercialRegNumber,
    profile.logo,
    profile.workingHours,
  ];
  
  const filled = fields.filter(f => f && f !== "").length;
  return Math.round((filled / fields.length) * 100);
}

function calculateCustomerProfileCompletion(profile: any): number {
  const fields = [
    profile.fullNameAr,
    profile.gender,
    profile.dateOfBirth,
    profile.secondaryPhone || profile.whatsappNumber,
    profile.preferredContactMethod,
  ];
  
  const filled = fields.filter(f => f && f !== "").length;
  return Math.round((filled / fields.length) * 100);
}

export { vendorProfileRouter as vendorProfile, customerProfileRouter as customerProfile };
