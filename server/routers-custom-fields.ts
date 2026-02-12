import { z } from "zod";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { vendorOrAdminOrgProcedure } from "./_core/procedures";
import { hasPermission } from "./_core/rbac";
import { assertServiceInOrg } from "./_core/orgGuards";
import { TRPCError } from "@trpc/server";
import * as dbCustomFields from "./db-custom-fields";
import { getDb } from "./db";
import { facilities } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";

// Helper function to get facility by ID
async function getFacilityById(facilityId: number) {
  const db = await getDb();
  if (!db) return null;
  const [facility] = await db.select().from(facilities).where(eq(facilities.id, facilityId)).limit(1);
  return facility;
}


export const customFieldsRouter = router({
  /**
   * Get custom fields for a service (public - for booking form)
   */
  getByService: publicProcedure
    .input(z.object({ 
      serviceId: zLocalizedNumber(),
      scope: z.enum(['booking', 'event', 'service']).default('booking'),
    }))
    .query(async ({ input }) => {
      return await dbCustomFields.getServiceCustomFields(input.serviceId);
    }),

  /**
   * Get all custom fields for a facility (provider)
   */
  getByFacility: vendorOrAdminOrgProcedure
    .input(z.object({ facilityId: zLocalizedNumber() }))
    .query(async ({ input, ctx }) => {
      // التحقق من ملكية المنشأة
      const facility = await getFacilityById(input.facilityId);
      if (!facility || (facility.orgId !== ctx.orgId && !hasPermission(ctx.user, 'core.admin'))) {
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
      serviceId: zLocalizedNumber().optional(),
      facilityId: zLocalizedNumber().optional(),
    }))
    .query(async ({ input }) => {
      return await dbCustomFields.getCustomFieldsByScope(input.scope, input.serviceId, input.facilityId);
    }),

  /**
   * Get a single custom field
   */
  getById: publicProcedure
    .input(z.object({ id: zLocalizedNumber() }))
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
  create: vendorOrAdminOrgProcedure
    .input(
      z.object({
        serviceId: zLocalizedNumber().optional(),
        facilityId: zLocalizedNumber(),
        label: z.string(),
        labelEn: z.string().optional(),
        fieldType: z.enum(['text', 'number', 'date', 'dropdown', 'multi_select', 'location', 'image', 'file']),
        scope: z.enum(['booking', 'event', 'service']).default('booking'),
        placeholder: z.string().optional(),
        helperText: z.string().optional(),
        options: z.array(z.string()).optional(), // للقوائم
        allowedTypes: z.string().optional(), // للملفات
        maxFileSize: zLocalizedNumber().optional(), // للملفات
        isPriced: z.boolean().default(false),
        pricingType: z.enum(['flat', 'per_unit']).optional(),
        price: z.string().optional(),
        isRequired: z.boolean().default(false),
        isEnabled: z.boolean().default(true),
        displayOrder: zLocalizedNumber().default(0),
        minValue: z.string().optional(),
        maxValue: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      // التحقق من ملكية المنشأة
      const facility = await getFacilityById(input.facilityId);
      if (!facility || (facility.orgId !== ctx.orgId && !hasPermission(ctx.user, 'core.admin'))) {
        throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك إضافة أسئلة لهذه المنشأة" });
      }
      
      // إذا السؤال مربوط بخدمة، تأكد أن الخدمة ضمن نفس المنشأة (Org)
      if (input.serviceId) {
        await assertServiceInOrg({ db, ctx, serviceId: input.serviceId });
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
  update: vendorOrAdminOrgProcedure
    .input(
      z.object({
        id: zLocalizedNumber(),
        label: z.string().optional(),
        labelEn: z.string().optional(),
        fieldType: z.enum(['text', 'number', 'date', 'dropdown', 'multi_select', 'location', 'image', 'file']).optional(),
        scope: z.enum(['booking', 'event', 'service']).optional(),
        placeholder: z.string().optional(),
        helperText: z.string().optional(),
        options: z.array(z.string()).optional(),
        allowedTypes: z.string().optional(),
        maxFileSize: zLocalizedNumber().optional(),
        isPriced: z.boolean().optional(),
        pricingType: z.enum(['flat', 'per_unit']).optional(),
        price: z.string().optional(),
        isRequired: z.boolean().optional(),
        isEnabled: z.boolean().optional(),
        displayOrder: zLocalizedNumber().optional(),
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
        if (!facility || (facility.orgId !== ctx.orgId && !hasPermission(ctx.user, 'core.admin'))) {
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
  delete: vendorOrAdminOrgProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ input, ctx }) => {
      const field = await dbCustomFields.getCustomFieldById(input.id);
      if (!field) {
        throw new TRPCError({ code: "NOT_FOUND", message: "السؤال غير موجود" });
      }
      
      // التحقق من ملكية المنشأة
      if (field.facilityId) {
        const facility = await getFacilityById(field.facilityId);
        if (!facility || (facility.orgId !== ctx.orgId && !hasPermission(ctx.user, 'core.admin'))) {
          throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك حذف هذا السؤال" });
        }
      }
      
      await dbCustomFields.deleteCustomField(input.id);
      return { success: true, message: "تم حذف السؤال بنجاح" };
    }),

  /**
   * Reorder custom fields (provider)
   */
  reorder: vendorOrAdminOrgProcedure
    .input(
      z.object({
        facilityId: zLocalizedNumber(),
        orders: z.array(
          z.object({
            id: zLocalizedNumber(),
            displayOrder: zLocalizedNumber(),
          })
        ),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      // التحقق من ملكية المنشأة
      const facility = await getFacilityById(input.facilityId);
      if (!facility || (facility.orgId !== ctx.orgId && !hasPermission(ctx.user, 'core.admin'))) {
        throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكنك تعديل ترتيب أسئلة هذه المنشأة" });
      }
      
      await dbCustomFields.reorderCustomFields(input.orders);
      return { success: true, message: "تم تحديث الترتيب بنجاح" };
    }),

  /**
   * Get answers for a booking
   */
  getBookingAnswers: protectedProcedure
    .input(z.object({ bookingId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      return await dbCustomFields.getBookingFieldAnswers(input.bookingId);
    }),

  /**
   * Save answers for a booking
   */
  saveBookingAnswers: protectedProcedure
    .input(
      z.object({
        bookingId: zLocalizedNumber(),
        answers: z.array(
          z.object({
            fieldId: zLocalizedNumber(),
            textValue: z.string().optional(),
            numberValue: zLocalizedNumber().optional(),
            dateValue: z.string().optional(), // ISO date string
            selectedOptions: z.array(z.string()).optional(),
            locationValue: z.object({
              lat: zLocalizedNumber(),
              lng: zLocalizedNumber(),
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
            fieldId: zLocalizedNumber(),
            numberValue: zLocalizedNumber().optional(),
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
        serviceId: zLocalizedNumber(),
        facilityId: zLocalizedNumber(),
        scope: z.enum(['booking', 'event', 'service']),
        answers: z.array(
          z.object({
            fieldId: zLocalizedNumber(),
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
