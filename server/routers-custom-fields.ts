import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import * as dbCustomFields from "./db-custom-fields";
import { getDb } from "./db";
import { facilities } from "../drizzle/schema";
import { eq } from "drizzle-orm";

// Helper function to get facility by ID
async function getFacilityById(facilityId: number) {
  const db = await getDb();
  if (!db) return null;
  const [facility] = await db.select().from(facilities).where(eq(facilities.id, facilityId)).limit(1);
  return facility;
}

// Provider procedure - للموردين
const providerProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "provider" && ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "يجب أن تكون مورداً للوصول إلى هذه الميزة" });
  }
  return next({ ctx });
});

export const customFieldsRouter = router({
  /**
   * Get custom fields for a service (public - for booking form)
   */
  getByService: publicProcedure
    .input(z.object({ 
      serviceId: z.number(),
      scope: z.enum(['booking', 'event', 'service']).default('booking'),
    }))
    .query(async ({ input }) => {
      return await dbCustomFields.getServiceCustomFields(input.serviceId);
    }),

  /**
   * Get all custom fields for a facility (provider)
   */
  getByFacility: providerProcedure
    .input(z.object({ facilityId: z.number() }))
    .query(async ({ input, ctx }) => {
      // التحقق من ملكية المنشأة
      const facility = await getFacilityById(input.facilityId);
      if (!facility || (facility.ownerId !== ctx.user.id && ctx.user.role !== 'admin')) {
        throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك الوصول إلى هذه المنشأة" });
      }
      return await dbCustomFields.getFacilityCustomFields(input.facilityId);
    }),

  /**
   * Get custom fields by scope
   */
  getByScope: publicProcedure
    .input(z.object({
      scope: z.enum(['booking', 'event', 'service']),
      serviceId: z.number().optional(),
      facilityId: z.number().optional(),
    }))
    .query(async ({ input }) => {
      return await dbCustomFields.getCustomFieldsByScope(input.scope, input.serviceId, input.facilityId);
    }),

  /**
   * Get a single custom field
   */
  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const field = await dbCustomFields.getCustomFieldById(input.id);
      if (!field) {
        throw new TRPCError({ code: "NOT_FOUND", message: "السؤال غير موجود" });
      }
      return field;
    }),

  /**
   * Create a new custom field (provider)
   */
  create: providerProcedure
    .input(
      z.object({
        serviceId: z.number().optional(),
        facilityId: z.number(),
        label: z.string(),
        labelEn: z.string().optional(),
        fieldType: z.enum(['text', 'number', 'date', 'dropdown', 'multi_select', 'location', 'image', 'file']),
        scope: z.enum(['booking', 'event', 'service']).default('booking'),
        placeholder: z.string().optional(),
        helperText: z.string().optional(),
        options: z.array(z.string()).optional(), // للقوائم
        allowedTypes: z.string().optional(), // للملفات
        maxFileSize: z.number().optional(), // للملفات
        isPriced: z.boolean().default(false),
        pricingType: z.enum(['flat', 'per_unit']).optional(),
        price: z.string().optional(),
        isRequired: z.boolean().default(false),
        isEnabled: z.boolean().default(true),
        displayOrder: z.number().default(0),
        minValue: z.string().optional(),
        maxValue: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // التحقق من ملكية المنشأة
      const facility = await getFacilityById(input.facilityId);
      if (!facility || (facility.ownerId !== ctx.user.id && ctx.user.role !== 'admin')) {
        throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك إضافة أسئلة لهذه المنشأة" });
      }
      
      // تحويل الخيارات إلى JSON
      const data = {
        ...input,
        options: input.options ? JSON.stringify(input.options) : null,
      };
      
      await dbCustomFields.createCustomField(data);
      return { success: true, message: "تم إنشاء السؤال بنجاح" };
    }),

  /**
   * Update a custom field (provider)
   */
  update: providerProcedure
    .input(
      z.object({
        id: z.number(),
        label: z.string().optional(),
        labelEn: z.string().optional(),
        fieldType: z.enum(['text', 'number', 'date', 'dropdown', 'multi_select', 'location', 'image', 'file']).optional(),
        scope: z.enum(['booking', 'event', 'service']).optional(),
        placeholder: z.string().optional(),
        helperText: z.string().optional(),
        options: z.array(z.string()).optional(),
        allowedTypes: z.string().optional(),
        maxFileSize: z.number().optional(),
        isPriced: z.boolean().optional(),
        pricingType: z.enum(['flat', 'per_unit']).optional(),
        price: z.string().optional(),
        isRequired: z.boolean().optional(),
        isEnabled: z.boolean().optional(),
        displayOrder: z.number().optional(),
        minValue: z.string().optional(),
        maxValue: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const field = await dbCustomFields.getCustomFieldById(input.id);
      if (!field) {
        throw new TRPCError({ code: "NOT_FOUND", message: "السؤال غير موجود" });
      }
      
      // التحقق من ملكية المنشأة
      if (field.facilityId) {
        const facility = await getFacilityById(field.facilityId);
        if (!facility || (facility.ownerId !== ctx.user.id && ctx.user.role !== 'admin')) {
          throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك تعديل هذا السؤال" });
        }
      }
      
      const { id, options, ...rest } = input;
      const data = {
        ...rest,
        options: options ? JSON.stringify(options) : undefined,
      };
      
      await dbCustomFields.updateCustomField(id, data);
      return { success: true, message: "تم تحديث السؤال بنجاح" };
    }),

  /**
   * Delete a custom field (provider)
   */
  delete: providerProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const field = await dbCustomFields.getCustomFieldById(input.id);
      if (!field) {
        throw new TRPCError({ code: "NOT_FOUND", message: "السؤال غير موجود" });
      }
      
      // التحقق من ملكية المنشأة
      if (field.facilityId) {
        const facility = await getFacilityById(field.facilityId);
        if (!facility || (facility.ownerId !== ctx.user.id && ctx.user.role !== 'admin')) {
          throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك حذف هذا السؤال" });
        }
      }
      
      await dbCustomFields.deleteCustomField(input.id);
      return { success: true, message: "تم حذف السؤال بنجاح" };
    }),

  /**
   * Reorder custom fields (provider)
   */
  reorder: providerProcedure
    .input(
      z.object({
        facilityId: z.number(),
        orders: z.array(
          z.object({
            id: z.number(),
            displayOrder: z.number(),
          })
        ),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // التحقق من ملكية المنشأة
      const facility = await getFacilityById(input.facilityId);
      if (!facility || (facility.ownerId !== ctx.user.id && ctx.user.role !== 'admin')) {
        throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك تعديل ترتيب أسئلة هذه المنشأة" });
      }
      
      await dbCustomFields.reorderCustomFields(input.orders);
      return { success: true, message: "تم تحديث الترتيب بنجاح" };
    }),

  /**
   * Get answers for a booking
   */
  getBookingAnswers: protectedProcedure
    .input(z.object({ bookingId: z.number() }))
    .query(async ({ input }) => {
      return await dbCustomFields.getBookingFieldAnswers(input.bookingId);
    }),

  /**
   * Save answers for a booking
   */
  saveBookingAnswers: protectedProcedure
    .input(
      z.object({
        bookingId: z.number(),
        answers: z.array(
          z.object({
            fieldId: z.number(),
            textValue: z.string().optional(),
            numberValue: z.number().optional(),
            dateValue: z.string().optional(), // ISO date string
            selectedOptions: z.array(z.string()).optional(),
            locationValue: z.object({
              lat: z.number(),
              lng: z.number(),
              address: z.string(),
            }).optional(),
            fileUrl: z.string().optional(),
            fileName: z.string().optional(),
          })
        ),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const answers = input.answers.map(a => ({
        ...a,
        dateValue: a.dateValue ? new Date(a.dateValue) : undefined,
      }));
      
      await dbCustomFields.saveBookingFieldAnswers(input.bookingId, ctx.user.id, answers);
      return { success: true, message: "تم حفظ الإجابات بنجاح" };
    }),

  /**
   * Calculate total for priced custom fields
   */
  calculateTotal: publicProcedure
    .input(
      z.object({
        answers: z.array(
          z.object({
            fieldId: z.number(),
            numberValue: z.number().optional(),
          })
        ),
      })
    )
    .query(async ({ input }) => {
      const total = await dbCustomFields.calculateCustomFieldsTotal(input.answers);
      return { total };
    }),

  /**
   * Validate required fields
   */
  validateRequired: publicProcedure
    .input(
      z.object({
        serviceId: z.number(),
        facilityId: z.number(),
        scope: z.enum(['booking', 'event', 'service']),
        answers: z.array(
          z.object({
            fieldId: z.number(),
            value: z.any(),
          })
        ),
      })
    )
    .query(async ({ input }) => {
      return await dbCustomFields.validateRequiredFields(
        input.serviceId,
        input.facilityId,
        input.scope,
        input.answers
      );
    }),
});
