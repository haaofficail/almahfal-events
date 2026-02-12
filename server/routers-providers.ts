import { z } from "zod";
import { router, protectedProcedure, publicProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { sql } from "drizzle-orm";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";

// أيام الأسبوع بالعربية
const DAYS_AR = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

export const providersRouter = router({
  // جلب جميع مقدمي الخدمة للمورد
  list: protectedProcedure
    .input(z.object({
      vendorId: zLocalizedNumber().optional(),
    }).optional())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      
      const vendorId = input?.vendorId || ctx.user.id;
      
      const providers = await db.execute(sql`
        SELECT * FROM service_providers 
        WHERE vendor_id = ${vendorId}
        ORDER BY sort_order ASC, created_at DESC
      `);
      
      return (providers as any)[0] || [];
    }),

  // جلب مقدم خدمة واحد مع جدول العمل
  getById: protectedProcedure
    .input(z.object({
      id: zLocalizedNumber(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      
      const [providerRows] = await db.execute(sql`
        SELECT * FROM service_providers WHERE id = ${input.id}
      `) as any;
      
      const provider = providerRows?.[0];
      
      if (!provider) {
        throw new Error('مقدم الخدمة غير موجود');
      }
      
      const [schedules] = await db.execute(sql`
        SELECT * FROM provider_schedules 
        WHERE provider_id = ${input.id}
        ORDER BY day_of_week ASC
      `) as any;
      
      return {
        ...provider,
        schedules: schedules || [],
      };
    }),

  // إنشاء مقدم خدمة جديد
  create: protectedProcedure
    .input(z.object({
      name: z.string().min(1, 'اسم مقدم الخدمة مطلوب'),
      nameEn: z.string().optional(),
      description: z.string().optional(),
      imageUrl: z.string().optional(),
      phone: z.string().optional(),
      email: z.string().email().optional().or(z.literal('')),
      color: z.string().default("var(--souq-primary-light)"),
      isActive: z.boolean().default(true),
      schedules: z.array(z.object({
        dayOfWeek: zLocalizedNumber().min(0).max(6),
        isWorking: z.boolean(),
        startTime: z.string().optional(),
        endTime: z.string().optional(),
        breakStart: z.string().optional(),
        breakEnd: z.string().optional(),
      })).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      
      const vendorId = ctx.user.id;
      
      // إنشاء مقدم الخدمة
      const [result] = await db.execute(sql`
        INSERT INTO service_providers (vendor_id, name, name_en, description, image_url, phone, email, color, is_active)
        VALUES (${vendorId}, ${input.name}, ${input.nameEn || null}, ${input.description || null}, 
                ${input.imageUrl || null}, ${input.phone || null}, ${input.email || null}, 
                ${input.color}, ${input.isActive})
      `) as any;
      
      const providerId = result.insertId;
      
      // إنشاء جدول العمل الافتراضي أو المخصص
      const schedules = input.schedules || [
        { dayOfWeek: 0, isWorking: false }, // الأحد
        { dayOfWeek: 1, isWorking: true, startTime: '09:00', endTime: '17:00' },
        { dayOfWeek: 2, isWorking: true, startTime: '09:00', endTime: '17:00' },
        { dayOfWeek: 3, isWorking: true, startTime: '09:00', endTime: '17:00' },
        { dayOfWeek: 4, isWorking: true, startTime: '09:00', endTime: '17:00' },
        { dayOfWeek: 5, isWorking: true, startTime: '09:00', endTime: '17:00' },
        { dayOfWeek: 6, isWorking: false }, // السبت
      ];
      
      for (const schedule of schedules) {
        await db.execute(sql`
          INSERT INTO provider_schedules (provider_id, day_of_week, is_working, start_time, end_time, break_start, break_end)
          VALUES (${providerId}, ${schedule.dayOfWeek}, ${schedule.isWorking}, 
                  ${schedule.startTime || null}, ${schedule.endTime || null},
                  ${schedule.breakStart || null}, ${schedule.breakEnd || null})
        `);
      }
      
      return { id: providerId, success: true };
    }),

  // تحديث مقدم خدمة
  update: protectedProcedure
    .input(z.object({
      id: zLocalizedNumber(),
      name: z.string().min(1).optional(),
      nameEn: z.string().optional(),
      description: z.string().optional(),
      imageUrl: z.string().optional(),
      phone: z.string().optional(),
      email: z.string().email().optional().or(z.literal('')),
      color: z.string().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      
      const { id, ...updates } = input;
      
      // بناء الاستعلام ديناميكياً
      await db.execute(sql`
        UPDATE service_providers 
        SET 
          name = COALESCE(${updates.name}, name),
          name_en = COALESCE(${updates.nameEn}, name_en),
          description = COALESCE(${updates.description}, description),
          image_url = COALESCE(${updates.imageUrl}, image_url),
          phone = COALESCE(${updates.phone}, phone),
          email = COALESCE(${updates.email}, email),
          color = COALESCE(${updates.color}, color),
          is_active = COALESCE(${updates.isActive}, is_active)
        WHERE id = ${id}
      `);
      
      return { success: true };
    }),

  // حذف مقدم خدمة
  delete: protectedProcedure
    .input(z.object({
      id: zLocalizedNumber(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      
      // حذف جداول العمل أولاً
      await db.execute(sql`DELETE FROM provider_schedules WHERE provider_id = ${input.id}`);
      // حذف ربط الخدمات
      await db.execute(sql`DELETE FROM service_provider_assignments WHERE provider_id = ${input.id}`);
      // حذف مقدم الخدمة
      await db.execute(sql`DELETE FROM service_providers WHERE id = ${input.id}`);
      
      return { success: true };
    }),

  // تحديث جدول العمل
  updateSchedule: protectedProcedure
    .input(z.object({
      providerId: zLocalizedNumber(),
      schedules: z.array(z.object({
        dayOfWeek: zLocalizedNumber().min(0).max(6),
        isWorking: z.boolean(),
        startTime: z.string().optional(),
        endTime: z.string().optional(),
        breakStart: z.string().optional(),
        breakEnd: z.string().optional(),
      })),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      
      // حذف الجداول القديمة
      await db.execute(sql`DELETE FROM provider_schedules WHERE provider_id = ${input.providerId}`);
      
      // إضافة الجداول الجديدة
      for (const schedule of input.schedules) {
        await db.execute(sql`
          INSERT INTO provider_schedules (provider_id, day_of_week, is_working, start_time, end_time, break_start, break_end)
          VALUES (${input.providerId}, ${schedule.dayOfWeek}, ${schedule.isWorking}, 
                  ${schedule.startTime || null}, ${schedule.endTime || null},
                  ${schedule.breakStart || null}, ${schedule.breakEnd || null})
        `);
      }
      
      return { success: true };
    }),

  // ربط خدمة بمقدمي خدمة
  assignToService: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      providerIds: z.array(zLocalizedNumber()),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      
      // حذف الربط القديم
      await db.execute(sql`DELETE FROM service_provider_assignments WHERE service_id = ${input.serviceId}`);
      
      // إضافة الربط الجديد
      for (const providerId of input.providerIds) {
        await db.execute(sql`
          INSERT INTO service_provider_assignments (service_id, provider_id)
          VALUES (${input.serviceId}, ${providerId})
        `);
      }
      
      return { success: true };
    }),

  // جلب مقدمي الخدمة لخدمة معينة
  getByService: publicProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      
      const [providers] = await db.execute(sql`
        SELECT sp.*, spa.custom_price, spa.custom_duration,
               ps.start_time, ps.end_time, ps.day_of_week, ps.is_working
        FROM service_providers sp
        INNER JOIN service_provider_assignments spa ON sp.id = spa.provider_id
        LEFT JOIN provider_schedules ps ON sp.id = ps.provider_id
        WHERE spa.service_id = ${input.serviceId} AND sp.is_active = true
        ORDER BY sp.sort_order ASC
      `) as any;
      
      // تجميع الجداول لكل مقدم خدمة
      const providersMap = new Map();
      for (const row of providers || []) {
        if (!providersMap.has(row.id)) {
          providersMap.set(row.id, {
            id: row.id,
            name: row.name,
            nameEn: row.name_en,
            description: row.description,
            imageUrl: row.image_url,
            phone: row.phone,
            email: row.email,
            color: row.color,
            customPrice: row.custom_price,
            customDuration: row.custom_duration,
            schedules: [],
          });
        }
        if (row.day_of_week !== null) {
          providersMap.get(row.id).schedules.push({
            dayOfWeek: row.day_of_week,
            isWorking: row.is_working,
            startTime: row.start_time,
            endTime: row.end_time,
          });
        }
      }
      
      return Array.from(providersMap.values());
    }),

  // التحقق من توافر مقدم خدمة في تاريخ معين
  checkAvailability: publicProcedure
    .input(z.object({
      providerId: zLocalizedNumber(),
      date: z.string(), // YYYY-MM-DD
      serviceId: zLocalizedNumber().optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      
      const dateObj = new Date(input.date);
      const dayOfWeek = dateObj.getDay();
      
      // جلب جدول العمل لهذا اليوم
      const [scheduleRows] = await db.execute(sql`
        SELECT * FROM provider_schedules 
        WHERE provider_id = ${input.providerId} AND day_of_week = ${dayOfWeek}
      `) as any;
      
      const schedule = scheduleRows?.[0];
      
      if (!schedule || !schedule.is_working) {
        return {
          available: false,
          reason: `مقدم الخدمة لا يعمل يوم ${DAYS_AR[dayOfWeek]}`,
          schedule: null,
        };
      }
      
      // التحقق من الحجوزات الموجودة
      const [existingBookings] = await db.execute(sql`
        SELECT * FROM bookings 
        WHERE provider_id = ${input.providerId} 
        AND DATE(start_date) = ${input.date}
        AND status NOT IN ('cancelled', 'rejected')
      `) as any;
      
      return {
        available: true,
        schedule: {
          startTime: schedule.start_time,
          endTime: schedule.end_time,
          breakStart: schedule.break_start,
          breakEnd: schedule.break_end,
        },
        existingBookings: existingBookings || [],
      };
    }),

  // جلب مقدمي الخدمة المتاحين لتاريخ معين
  getAvailableForDate: publicProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      date: z.string(), // YYYY-MM-DD
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      
      const dateObj = new Date(input.date);
      const dayOfWeek = dateObj.getDay();
      
      // جلب مقدمي الخدمة المرتبطين بالخدمة والذين يعملون في هذا اليوم
      const [providers] = await db.execute(sql`
        SELECT sp.*, ps.start_time, ps.end_time, ps.break_start, ps.break_end
        FROM service_providers sp
        INNER JOIN service_provider_assignments spa ON sp.id = spa.provider_id
        INNER JOIN provider_schedules ps ON sp.id = ps.provider_id
        WHERE spa.service_id = ${input.serviceId} 
        AND sp.is_active = true
        AND ps.day_of_week = ${dayOfWeek}
        AND ps.is_working = true
        ORDER BY sp.sort_order ASC
      `) as any;
      
      const availableProviders = [];
      
      for (const provider of (providers || []) as any[]) {
        // التحقق من عدم وجود حجز في هذا التاريخ
        const [existingBooking] = await db.execute(sql`
          SELECT COUNT(*) as count FROM bookings 
          WHERE provider_id = ${provider.id} 
          AND DATE(start_date) = ${input.date}
          AND status NOT IN ('cancelled', 'rejected')
        `) as any;
        
        const bookingCount = existingBooking?.[0]?.count || 0;
        
        availableProviders.push({
          id: provider.id,
          name: provider.name,
          nameEn: provider.name_en,
          description: provider.description,
          imageUrl: provider.image_url,
          color: provider.color,
          startTime: provider.start_time,
          endTime: provider.end_time,
          isBooked: bookingCount > 0,
          bookingCount,
        });
      }
      
      return availableProviders;
    }),
});
