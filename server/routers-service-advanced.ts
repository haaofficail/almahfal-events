import { z } from "zod";
import { router, protectedProcedure, publicProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { sql, eq, and, desc } from "drizzle-orm";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";

// =====================================================
// Router للإعدادات المتقدمة للخدمات
// يشمل: الأسئلة المخصصة، الخصومات، العربون، الإضافات، معرض الصور
// =====================================================

export const serviceAdvancedRouter = router({
  // =====================================================
  // الأسئلة المخصصة للخدمات
  // =====================================================
  
  // جلب أسئلة خدمة معينة
  getQuestions: publicProcedure
    .input(z.object({ serviceId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const questions = await db.execute(sql`
        SELECT * FROM service_questions 
        WHERE service_id = ${input.serviceId} AND is_active = TRUE
        ORDER BY sort_order ASC, id ASC
      `);
      
      return (questions as any)[0] || [];
    }),
  
  // إضافة سؤال جديد
  addQuestion: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      questionType: z.enum(['text', 'number', 'date', 'select', 'multiselect', 'location', 'image', 'file']),
      questionText: z.string().min(1),
      questionTextEn: z.string().optional(),
      isRequired: z.boolean().default(false),
      options: z.array(z.string()).optional(),
      placeholder: z.string().optional(),
      sortOrder: zLocalizedNumber().default(0),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const optionsJson = input.options ? JSON.stringify(input.options) : null;
      
      await db.execute(sql`
        INSERT INTO service_questions 
        (service_id, question_type, question_text, question_text_en, is_required, options, placeholder, sort_order)
        VALUES (${input.serviceId}, ${input.questionType}, ${input.questionText}, 
                ${input.questionTextEn || null}, ${input.isRequired}, ${optionsJson}, 
                ${input.placeholder || null}, ${input.sortOrder})
      `);
      
      return { success: true };
    }),
  
  // تحديث سؤال
  updateQuestion: protectedProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      questionType: z.enum(['text', 'number', 'date', 'select', 'multiselect', 'location', 'image', 'file']).optional(),
      questionText: z.string().min(1).optional(),
      questionTextEn: z.string().optional(),
      isRequired: z.boolean().optional(),
      options: z.array(z.string()).optional(),
      placeholder: z.string().optional(),
      sortOrder: zLocalizedNumber().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const setClauses: ReturnType<typeof sql>[] = [];
      if (input.questionType !== undefined) setClauses.push(sql`question_type = ${input.questionType}`);
      if (input.questionText !== undefined) setClauses.push(sql`question_text = ${input.questionText}`);
      if (input.questionTextEn !== undefined) setClauses.push(sql`question_text_en = ${input.questionTextEn}`);
      if (input.isRequired !== undefined) setClauses.push(sql`is_required = ${input.isRequired}`);
      if (input.options !== undefined) setClauses.push(sql`options = ${JSON.stringify(input.options)}`);
      if (input.placeholder !== undefined) setClauses.push(sql`placeholder = ${input.placeholder}`);
      if (input.sortOrder !== undefined) setClauses.push(sql`sort_order = ${input.sortOrder}`);
      if (input.isActive !== undefined) setClauses.push(sql`is_active = ${input.isActive}`);
      
      if (setClauses.length > 0) {
        await db.execute(sql`UPDATE service_questions SET ${sql.join(setClauses, sql`, `)} WHERE id = ${input.id}`);
      }
      
      return { success: true };
    }),
  
  // حذف سؤال
  deleteQuestion: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`DELETE FROM service_questions WHERE id = ${input.id}`);
      return { success: true };
    }),
  
  // حفظ إجابات الأسئلة للحجز
  saveAnswers: protectedProcedure
    .input(z.object({
      bookingId: zLocalizedNumber(),
      answers: z.array(z.object({
        questionId: zLocalizedNumber(),
        answerText: z.string().optional(),
        answerFile: z.string().optional(),
      })),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      for (const answer of input.answers) {
        await db.execute(sql`
          INSERT INTO booking_answers (booking_id, question_id, answer_text, answer_file)
          VALUES (${input.bookingId}, ${answer.questionId}, ${answer.answerText || null}, ${answer.answerFile || null})
          ON DUPLICATE KEY UPDATE answer_text = ${answer.answerText || null}, answer_file = ${answer.answerFile || null}
        `);
      }
      
      return { success: true };
    }),
  
  // جلب إجابات حجز معين
  getAnswers: protectedProcedure
    .input(z.object({ bookingId: zLocalizedNumber() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const answers = await db.execute(sql`
        SELECT ba.*, sq.question_text, sq.question_type
        FROM booking_answers ba
        JOIN service_questions sq ON ba.question_id = sq.id
        WHERE ba.booking_id = ${input.bookingId}
      `);
      
      return (answers as any)[0] || [];
    }),
  
  // =====================================================
  // الخصومات
  // =====================================================
  
  // جلب خصومات خدمة
  getDiscounts: publicProcedure
    .input(z.object({ serviceId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const discounts = await db.execute(sql`
        SELECT * FROM service_discounts 
        WHERE service_id = ${input.serviceId} 
          AND is_active = TRUE
          AND (start_date IS NULL OR start_date <= NOW())
          AND (end_date IS NULL OR end_date >= NOW())
        ORDER BY created_at DESC
      `);
      
      return (discounts as any)[0] || [];
    }),
  
  // إضافة خصم
  addDiscount: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      discountType: z.enum(['percentage', 'fixed']),
      discountValue: zLocalizedNumber().positive(),
      discountName: z.string().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      minBookingDays: zLocalizedNumber().optional(),
      maxUsage: zLocalizedNumber().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`
        INSERT INTO service_discounts 
        (service_id, discount_type, discount_value, discount_name, start_date, end_date, min_booking_days, max_usage)
        VALUES (${input.serviceId}, ${input.discountType}, ${input.discountValue}, 
                ${input.discountName || null}, ${input.startDate || null}, ${input.endDate || null},
                ${input.minBookingDays || null}, ${input.maxUsage || null})
      `);
      
      return { success: true };
    }),
  
  // تحديث خصم
  updateDiscount: protectedProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      discountType: z.enum(['percentage', 'fixed']).optional(),
      discountValue: zLocalizedNumber().positive().optional(),
      discountName: z.string().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      minBookingDays: zLocalizedNumber().optional(),
      maxUsage: zLocalizedNumber().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const setClauses: ReturnType<typeof sql>[] = [];
      if (input.discountType !== undefined) setClauses.push(sql`discount_type = ${input.discountType}`);
      if (input.discountValue !== undefined) setClauses.push(sql`discount_value = ${input.discountValue}`);
      if (input.discountName !== undefined) setClauses.push(sql`discount_name = ${input.discountName}`);
      if (input.startDate !== undefined) setClauses.push(sql`start_date = ${input.startDate}`);
      if (input.endDate !== undefined) setClauses.push(sql`end_date = ${input.endDate}`);
      if (input.minBookingDays !== undefined) setClauses.push(sql`min_booking_days = ${input.minBookingDays}`);
      if (input.maxUsage !== undefined) setClauses.push(sql`max_usage = ${input.maxUsage}`);
      if (input.isActive !== undefined) setClauses.push(sql`is_active = ${input.isActive}`);
      
      if (setClauses.length > 0) {
        await db.execute(sql`UPDATE service_discounts SET ${sql.join(setClauses, sql`, `)} WHERE id = ${input.id}`);
      }
      
      return { success: true };
    }),
  
  // حذف خصم
  deleteDiscount: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`DELETE FROM service_discounts WHERE id = ${input.id}`);
      return { success: true };
    }),
  
  // =====================================================
  // إعدادات العربون
  // =====================================================
  
  // جلب إعدادات العربون
  getDepositSettings: publicProcedure
    .input(z.object({ serviceId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [settings] = await db.execute(sql`
        SELECT * FROM service_deposit_settings WHERE service_id = ${input.serviceId}
      `);
      
      return (settings as any)[0]?.[0] || null;
    }),
  
  // حفظ إعدادات العربون
  saveDepositSettings: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      depositEnabled: z.boolean(),
      depositType: z.enum(['percentage', 'fixed']).optional(),
      depositValue: zLocalizedNumber().optional(),
      depositDescription: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`
        INSERT INTO service_deposit_settings 
        (service_id, deposit_enabled, deposit_type, deposit_value, deposit_description)
        VALUES (${input.serviceId}, ${input.depositEnabled}, ${input.depositType || 'percentage'}, 
                ${input.depositValue || 0}, ${input.depositDescription || null})
        ON DUPLICATE KEY UPDATE 
          deposit_enabled = ${input.depositEnabled},
          deposit_type = ${input.depositType || 'percentage'},
          deposit_value = ${input.depositValue || 0},
          deposit_description = ${input.depositDescription || null}
      `);
      
      return { success: true };
    }),
  
  // =====================================================
  // إعدادات الظهور
  // =====================================================
  
  // جلب إعدادات الظهور
  getVisibilitySettings: publicProcedure
    .input(z.object({ serviceId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [settings] = await db.execute(sql`
        SELECT * FROM service_visibility_settings WHERE service_id = ${input.serviceId}
      `);
      
      return (settings as any)[0]?.[0] || null;
    }),
  
  // حفظ إعدادات الظهور
  saveVisibilitySettings: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      visibility: z.enum(['private', 'marketplace', 'all']),
      showPrice: z.boolean().default(true),
      showAvailability: z.boolean().default(true),
      showReviews: z.boolean().default(true),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`
        INSERT INTO service_visibility_settings 
        (service_id, visibility, show_price, show_availability, show_reviews)
        VALUES (${input.serviceId}, ${input.visibility}, ${input.showPrice}, 
                ${input.showAvailability}, ${input.showReviews})
        ON DUPLICATE KEY UPDATE 
          visibility = ${input.visibility},
          show_price = ${input.showPrice},
          show_availability = ${input.showAvailability},
          show_reviews = ${input.showReviews}
      `);
      
      return { success: true };
    }),
  
  // =====================================================
  // معرض الصور
  // =====================================================
  
  // جلب صور الخدمة
  getGallery: publicProcedure
    .input(z.object({ serviceId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const images = await db.execute(sql`
        SELECT * FROM service_gallery 
        WHERE service_id = ${input.serviceId}
        ORDER BY sort_order ASC, id ASC
      `);
      
      return (images as any)[0] || [];
    }),
  
  // إضافة صورة للمعرض
  addGalleryImage: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      imageUrl: z.string().url(),
      caption: z.string().optional(),
      sortOrder: zLocalizedNumber().default(0),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`
        INSERT INTO service_gallery (service_id, image_url, caption, sort_order)
        VALUES (${input.serviceId}, ${input.imageUrl}, ${input.caption || null}, ${input.sortOrder})
      `);
      
      return { success: true };
    }),
  
  // حذف صورة من المعرض
  deleteGalleryImage: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`DELETE FROM service_gallery WHERE id = ${input.id}`);
      return { success: true };
    }),
  
  // تحديث ترتيب الصور
  updateGalleryOrder: protectedProcedure
    .input(z.object({
      images: z.array(z.object({
        id: zLocalizedNumber(),
        sortOrder: zLocalizedNumber(),
      })),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      for (const image of input.images) {
        await db.execute(sql`
          UPDATE service_gallery SET sort_order = ${image.sortOrder} WHERE id = ${image.id}
        `);
      }
      
      return { success: true };
    }),
  
  // =====================================================
  // البيانات الوصفية (SKU وغيرها)
  // =====================================================
  
  // جلب البيانات الوصفية
  getMetadata: publicProcedure
    .input(z.object({ serviceId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [metadata] = await db.execute(sql`
        SELECT * FROM service_metadata WHERE service_id = ${input.serviceId}
      `);
      
      return (metadata as any)[0]?.[0] || null;
    }),
  
  // حفظ البيانات الوصفية
  saveMetadata: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      sku: z.string().optional(),
      barcode: z.string().optional(),
      pricingTerms: z.string().optional(),
      customFields: z.record(z.string(), z.any()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const customFieldsJson = input.customFields ? JSON.stringify(input.customFields) : null;
      
      await db.execute(sql`
        INSERT INTO service_metadata 
        (service_id, sku, barcode, pricing_terms, custom_fields)
        VALUES (${input.serviceId}, ${input.sku || null}, ${input.barcode || null}, 
                ${input.pricingTerms || null}, ${customFieldsJson})
        ON DUPLICATE KEY UPDATE 
          sku = ${input.sku || null},
          barcode = ${input.barcode || null},
          pricing_terms = ${input.pricingTerms || null},
          custom_fields = ${customFieldsJson}
      `);
      
      return { success: true };
    }),
  
  // =====================================================
  // الإضافات الاختيارية (Service Addons)
  // =====================================================
  
  // جلب إضافات الخدمة
  getAddons: publicProcedure
    .input(z.object({ serviceId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const addons = await db.execute(sql`
        SELECT * FROM service_addons 
        WHERE service_id = ${input.serviceId} AND is_active = TRUE
        ORDER BY sort_order ASC, id ASC
      `);
      
      return (addons as any)[0] || [];
    }),
  
  // إضافة addon جديد
  addAddon: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      name: z.string().min(1),
      description: z.string().optional(),
      price: zLocalizedNumber().min(0),
      isFree: z.boolean().default(false),
      sortOrder: zLocalizedNumber().default(0),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`
        INSERT INTO service_addons (service_id, name, description, price, is_free, sort_order, is_active)
        VALUES (${input.serviceId}, ${input.name}, ${input.description || null}, 
                ${input.isFree ? 0 : input.price}, ${input.isFree}, ${input.sortOrder}, TRUE)
      `);
      
      return { success: true };
    }),
  
  // تحديث addon
  updateAddon: protectedProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      name: z.string().min(1).optional(),
      description: z.string().optional(),
      price: zLocalizedNumber().min(0).optional(),
      isFree: z.boolean().optional(),
      sortOrder: zLocalizedNumber().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const setClauses: ReturnType<typeof sql>[] = [];
      if (input.name !== undefined) setClauses.push(sql`name = ${input.name}`);
      if (input.description !== undefined) setClauses.push(sql`description = ${input.description}`);
      if (input.price !== undefined) setClauses.push(sql`price = ${input.price}`);
      if (input.isFree !== undefined) setClauses.push(sql`is_free = ${input.isFree}`);
      if (input.sortOrder !== undefined) setClauses.push(sql`sort_order = ${input.sortOrder}`);
      if (input.isActive !== undefined) setClauses.push(sql`is_active = ${input.isActive}`);
      
      if (setClauses.length > 0) {
        await db.execute(sql`UPDATE service_addons SET ${sql.join(setClauses, sql`, `)} WHERE id = ${input.id}`);
      }
      
      return { success: true };
    }),
  
  // حذف addon
  deleteAddon: protectedProcedure
    .input(z.object({ id: zLocalizedNumber() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      await db.execute(sql`DELETE FROM service_addons WHERE id = ${input.id}`);
      return { success: true };
    }),
  
  // =====================================================
  // حفظ جميع الإعدادات المتقدمة دفعة واحدة
  // =====================================================
  
  saveAllAdvancedSettings: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      // العربون
      deposit: z.object({
        enabled: z.boolean(),
        type: z.enum(['percentage', 'fixed']).optional(),
        value: zLocalizedNumber().optional(),
        description: z.string().optional(),
      }).optional(),
      // الظهور
      visibility: z.object({
        visibility: z.enum(['private', 'marketplace', 'all']),
        showPrice: z.boolean().default(true),
        showAvailability: z.boolean().default(true),
        showReviews: z.boolean().default(true),
      }).optional(),
      // البيانات الوصفية
      metadata: z.object({
        sku: z.string().optional(),
        barcode: z.string().optional(),
        pricingTerms: z.string().optional(),
      }).optional(),
      // الخصومات
      discounts: z.array(z.object({
        discountType: z.enum(['percentage', 'fixed']),
        discountValue: zLocalizedNumber().positive(),
        discountName: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      })).optional(),
      // الأسئلة
      questions: z.array(z.object({
        questionType: z.enum(['text', 'number', 'date', 'select', 'multiselect', 'location', 'image', 'file']),
        questionText: z.string().min(1),
        isRequired: z.boolean().default(false),
        options: z.array(z.string()).optional(),
        placeholder: z.string().optional(),
      })).optional(),
      // الإضافات
      addons: z.array(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        price: zLocalizedNumber().min(0),
        isFree: z.boolean().default(false),
      })).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      // حفظ العربون
      if (input.deposit) {
        await db.execute(sql`
          INSERT INTO service_deposit_settings 
          (service_id, deposit_enabled, deposit_type, deposit_value, deposit_description)
          VALUES (${input.serviceId}, ${input.deposit.enabled}, ${input.deposit.type || 'percentage'}, 
                  ${input.deposit.value || 0}, ${input.deposit.description || null})
          ON DUPLICATE KEY UPDATE 
            deposit_enabled = ${input.deposit.enabled},
            deposit_type = ${input.deposit.type || 'percentage'},
            deposit_value = ${input.deposit.value || 0},
            deposit_description = ${input.deposit.description || null}
        `);
      }
      
      // حفظ الظهور
      if (input.visibility) {
        await db.execute(sql`
          INSERT INTO service_visibility_settings 
          (service_id, visibility, show_price, show_availability, show_reviews)
          VALUES (${input.serviceId}, ${input.visibility.visibility}, ${input.visibility.showPrice}, 
                  ${input.visibility.showAvailability}, ${input.visibility.showReviews})
          ON DUPLICATE KEY UPDATE 
            visibility = ${input.visibility.visibility},
            show_price = ${input.visibility.showPrice},
            show_availability = ${input.visibility.showAvailability},
            show_reviews = ${input.visibility.showReviews}
        `);
      }
      
      // حفظ البيانات الوصفية
      if (input.metadata) {
        await db.execute(sql`
          INSERT INTO service_metadata 
          (service_id, sku, barcode, pricing_terms)
          VALUES (${input.serviceId}, ${input.metadata.sku || null}, ${input.metadata.barcode || null}, 
                  ${input.metadata.pricingTerms || null})
          ON DUPLICATE KEY UPDATE 
            sku = ${input.metadata.sku || null},
            barcode = ${input.metadata.barcode || null},
            pricing_terms = ${input.metadata.pricingTerms || null}
        `);
      }
      
      // حفظ الخصومات (حذف القديمة وإضافة الجديدة)
      if (input.discounts && input.discounts.length > 0) {
        await db.execute(sql`DELETE FROM service_discounts WHERE service_id = ${input.serviceId}`);
        
        for (const discount of input.discounts) {
          await db.execute(sql`
            INSERT INTO service_discounts 
            (service_id, discount_type, discount_value, discount_name, start_date, end_date)
            VALUES (${input.serviceId}, ${discount.discountType}, ${discount.discountValue}, 
                    ${discount.discountName || null}, ${discount.startDate || null}, ${discount.endDate || null})
          `);
        }
      }
      
      // حفظ الأسئلة (حذف القديمة وإضافة الجديدة)
      if (input.questions && input.questions.length > 0) {
        await db.execute(sql`DELETE FROM service_questions WHERE service_id = ${input.serviceId}`);
        
        for (let i = 0; i < input.questions.length; i++) {
          const q = input.questions[i];
          const optionsJson = q.options ? JSON.stringify(q.options) : null;
          
          await db.execute(sql`
            INSERT INTO service_questions 
            (service_id, question_type, question_text, is_required, options, placeholder, sort_order)
            VALUES (${input.serviceId}, ${q.questionType}, ${q.questionText}, 
                    ${q.isRequired}, ${optionsJson}, ${q.placeholder || null}, ${i})
          `);
        }
      }
      
      // حفظ الإضافات (حذف القديمة وإضافة الجديدة)
      if (input.addons && input.addons.length > 0) {
        await db.execute(sql`DELETE FROM service_addons WHERE service_id = ${input.serviceId}`);
        
        for (let i = 0; i < input.addons.length; i++) {
          const addon = input.addons[i];
          
          await db.execute(sql`
            INSERT INTO service_addons 
            (service_id, name, description, price, is_free, sort_order, is_active)
            VALUES (${input.serviceId}, ${addon.name}, ${addon.description || null}, 
                    ${addon.isFree ? 0 : addon.price}, ${addon.isFree}, ${i}, TRUE)
          `);
        }
      }
      
      return { success: true };
    }),
  
  // =====================================================
  // جلب جميع الإعدادات المتقدمة دفعة واحدة
  // =====================================================
  
  getAllAdvancedSettings: publicProcedure
    .input(z.object({ serviceId: zLocalizedNumber() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      // جلب العربون
      const depositResult = await db.execute(sql`
        SELECT * FROM service_deposit_settings WHERE service_id = ${input.serviceId}
      `);
      const deposit = (depositResult as any)[0]?.[0] || null;
      
      // جلب الظهور
      const [visibilityResult] = await db.execute(sql`
        SELECT * FROM service_visibility_settings WHERE service_id = ${input.serviceId}
      `);
      const visibility = (visibilityResult as any)[0] || null;
      
      // جلب البيانات الوصفية
      const [metadataResult] = await db.execute(sql`
        SELECT * FROM service_metadata WHERE service_id = ${input.serviceId}
      `);
      const metadata = (metadataResult as any)[0] || null;
      
      // جلب الخصومات
      const discountsResult = await db.execute(sql`
        SELECT * FROM service_discounts WHERE service_id = ${input.serviceId} AND is_active = TRUE
      `);
      const discounts = (discountsResult as any)[0] || [];
      
      // جلب الأسئلة
      const questionsResult = await db.execute(sql`
        SELECT * FROM service_questions WHERE service_id = ${input.serviceId} AND is_active = TRUE ORDER BY sort_order
      `);
      const questions = (questionsResult as any)[0] || [];
      
      // جلب الإضافات
      const addonsResult = await db.execute(sql`
        SELECT * FROM service_addons WHERE service_id = ${input.serviceId} AND is_active = TRUE ORDER BY sort_order
      `);
      const addons = (addonsResult as any)[0] || [];
      
      // جلب معرض الصور
      const galleryResult = await db.execute(sql`
        SELECT * FROM service_gallery WHERE service_id = ${input.serviceId} ORDER BY sort_order
      `);
      const gallery = (galleryResult as any)[0] || [];
      
      return {
        deposit,
        visibility,
        metadata,
        discounts,
        questions,
        addons,
        gallery,
      };
    }),

  // =====================================================
  // إنشاء اشتراك جديد
  // =====================================================
  createSubscription: protectedProcedure
    .input(z.object({
      name: z.string().min(1),
      description: z.string().optional(),
      price: zLocalizedNumber().positive(),
      billingCycle: z.enum(['weekly', 'monthly', 'quarterly', 'yearly']),
      features: z.array(z.string()).optional(),
      trialDays: zLocalizedNumber().optional(),
      autoRenew: z.boolean().default(true),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const featuresJson = input.features ? JSON.stringify(input.features) : null;
      
      await db.execute(sql`
        INSERT INTO subscription_products 
        (vendor_id, name, description, price, billing_cycle, features, trial_days, auto_renew, is_active)
        VALUES (${ctx.user.id}, ${input.name}, ${input.description || null}, ${input.price}, 
                ${input.billingCycle}, ${featuresJson}, ${input.trialDays || 0}, ${input.autoRenew}, TRUE)
      `);
      
      return { success: true };
    }),

  // =====================================================
  // إنشاء قسيمة هدية
  // =====================================================
  createGiftCard: protectedProcedure
    .input(z.object({
      name: z.string().min(1),
      description: z.string().optional(),
      amounts: z.array(zLocalizedNumber()).min(1),
      customAmount: z.boolean().default(false),
      minAmount: zLocalizedNumber().optional(),
      maxAmount: zLocalizedNumber().optional(),
      expiryDays: zLocalizedNumber().default(365),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const amountsJson = JSON.stringify(input.amounts);
      
      await db.execute(sql`
        INSERT INTO gift_cards 
        (vendor_id, name, description, amounts, custom_amount, min_amount, max_amount, expiry_days, is_active)
        VALUES (${ctx.user.id}, ${input.name}, ${input.description || null}, ${amountsJson}, 
                ${input.customAmount}, ${input.minAmount || null}, ${input.maxAmount || null}, 
                ${input.expiryDays}, TRUE)
      `);
      
      return { success: true };
    }),

  // =====================================================
  // إنشاء باقة جديدة
  // =====================================================
  createPackage: protectedProcedure
    .input(z.object({
      name: z.string().min(1),
      description: z.string().optional(),
      price: zLocalizedNumber().positive(),
      validityDays: zLocalizedNumber().default(30),
      services: z.array(z.object({
        serviceId: zLocalizedNumber(),
        quantity: zLocalizedNumber().min(1),
      })).min(1),
      transferable: z.boolean().default(false),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      // إنشاء الباقة
      const [result] = await db.execute(sql`
        INSERT INTO service_packages 
        (vendor_id, name, description, price, validity_days, transferable, is_active)
        VALUES (${ctx.user.id}, ${input.name}, ${input.description || null}, ${input.price}, 
                ${input.validityDays}, ${input.transferable}, TRUE)
      `);
      
      const packageId = (result as any).insertId;
      
      // إضافة خدمات الباقة
      for (const service of input.services) {
        await db.execute(sql`
          INSERT INTO package_services (package_id, service_id, quantity)
          VALUES (${packageId}, ${service.serviceId}, ${service.quantity})
        `);
      }
      
      return { success: true, packageId };
    }),

  // =====================================================
  // إنشاء منتج جديد
  // =====================================================
  createProduct: protectedProcedure
    .input(z.object({
      name: z.string().min(1),
      description: z.string().optional(),
      price: zLocalizedNumber().positive(),
      comparePrice: zLocalizedNumber().optional(),
      sku: z.string().optional(),
      barcode: z.string().optional(),
      stockQuantity: zLocalizedNumber().optional(),
      trackStock: z.boolean().default(false),
      category: z.string().optional(),
      images: z.array(z.string()).optional(),
      variants: z.array(z.object({
        name: z.string(),
        options: z.array(z.string()),
      })).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const imagesJson = input.images ? JSON.stringify(input.images) : null;
      const variantsJson = input.variants ? JSON.stringify(input.variants) : null;
      
      // إنشاء المنتج كخدمة من نوع product
      await db.execute(sql`
        INSERT INTO services 
        (vendor_id, title, description, price_per_day, category, is_available, features)
        VALUES (${ctx.user.id}, ${input.name}, ${input.description || null}, ${input.price}, 
                ${input.category || 'منتجات'}, TRUE, 
                ${JSON.stringify({
                  type: 'product',
                  comparePrice: input.comparePrice,
                  sku: input.sku,
                  barcode: input.barcode,
                  stockQuantity: input.stockQuantity,
                  trackStock: input.trackStock,
                  images: input.images,
                  variants: input.variants,
                })})
      `);
      
      return { success: true };
    }),
});
