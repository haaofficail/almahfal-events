import { z } from "zod";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { eventShareSettings, clientEvents, eventRsvp } from "../drizzle/schema";
import { eq, desc } from "drizzle-orm";
import { saudiRegions, saudiCities, getAllCities } from "../shared/saudiLocations";
import ExcelJS from "exceljs";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";

// دالة لتوليد slug عشوائي
function generateSlug(length = 8): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export const locationsRouter = router({
  // الحصول على جميع المناطق
  getRegions: publicProcedure.query(async () => {
    return saudiRegions.map((r, index) => ({
      id: index + 1,
      code: r.code,
      name: r.name,
      nameEn: r.nameEn,
    }));
  }),

  // الحصول على مدن منطقة معينة
  getCitiesByRegion: publicProcedure
    .input(z.object({ regionCode: z.string() }))
    .query(async ({ input }) => {
      const citiesList = saudiCities[input.regionCode] || [];
      return citiesList.map((c, index) => ({
        id: index + 1,
        name: c.name,
        nameEn: c.nameEn,
        latitude: c.lat,
        longitude: c.lng,
      }));
    }),

  // الحصول على جميع المدن
  getAllCities: publicProcedure.query(async () => {
    return getAllCities();
  }),

  // البحث في المدن
  searchCities: publicProcedure
    .input(z.object({ query: z.string() }))
    .query(async ({ input }) => {
      const allCities = getAllCities();
      const query = input.query.toLowerCase();
      return allCities.filter(
        c => c.name.includes(query) || c.nameEn.toLowerCase().includes(query)
      ).slice(0, 10);
    }),
});

export const eventShareRouter = router({
  // الحصول على إعدادات المشاركة لمناسبة
  getSettings: protectedProcedure
    .input(z.object({ eventId: zLocalizedNumber() }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      
      const [settings] = await db
        .select()
        .from(eventShareSettings)
        .where(eq(eventShareSettings.eventId, input.eventId))
        .limit(1);
      
      return settings || null;
    }),

  // إنشاء أو تحديث إعدادات المشاركة
  upsertSettings: protectedProcedure
    .input(z.object({
      eventId: zLocalizedNumber(),
      coverImage: z.string().optional(),
      themeColor: z.string().optional(),
      isPublic: z.boolean().optional(),
      showCountdown: z.boolean().optional(),
      showLocation: z.boolean().optional(),
      showTasks: z.boolean().optional(),
      customMessage: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      // التحقق من ملكية المناسبة
      const [event] = await db
        .select()
        .from(clientEvents)
        .where(eq(clientEvents.id, input.eventId))
        .limit(1);
      
      if (!event || event.userId !== ctx.user.id) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'لا تملك صلاحية تعديل هذه المناسبة' });
      }

      // التحقق من وجود إعدادات سابقة
      const [existing] = await db
        .select()
        .from(eventShareSettings)
        .where(eq(eventShareSettings.eventId, input.eventId))
        .limit(1);

      if (existing) {
        // تحديث
        await db
          .update(eventShareSettings)
          .set({
            coverImage: input.coverImage ?? existing.coverImage,
            themeColor: input.themeColor ?? existing.themeColor,
            isPublic: input.isPublic ?? existing.isPublic,
            showCountdown: input.showCountdown ?? existing.showCountdown,
            showLocation: input.showLocation ?? existing.showLocation,
            showTasks: input.showTasks ?? existing.showTasks,
            customMessage: input.customMessage ?? existing.customMessage,
          })
          .where(eq(eventShareSettings.eventId, input.eventId));
        
        return { ...existing, ...input };
      } else {
        // إنشاء جديد
        const shareSlug = generateSlug(8);
        const [newSettings] = await db
          .insert(eventShareSettings)
          .values({
            eventId: input.eventId,
            shareSlug,
            coverImage: input.coverImage,
            themeColor: input.themeColor || "var(--mahfal-primary)",
            isPublic: input.isPublic ?? false,
            showCountdown: input.showCountdown ?? true,
            showLocation: input.showLocation ?? true,
            showTasks: input.showTasks ?? false,
            customMessage: input.customMessage,
          })
          .$returningId();
        
        return { id: newSettings.id, shareSlug, ...input };
      }
    }),

  // الحصول على مناسبة عامة بواسطة الرابط
  getPublicEvent: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const [settings] = await db
        .select()
        .from(eventShareSettings)
        .where(eq(eventShareSettings.shareSlug, input.slug))
        .limit(1);
      
      if (!settings) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'المناسبة غير موجودة' });
      }

      if (!settings.isPublic) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'هذه المناسبة خاصة' });
      }

      // زيادة عداد المشاهدات
      await db
        .update(eventShareSettings)
        .set({ viewCount: (settings.viewCount || 0) + 1 })
        .where(eq(eventShareSettings.id, settings.id));

      // الحصول على بيانات المناسبة
      const [event] = await db
        .select()
        .from(clientEvents)
        .where(eq(clientEvents.id, settings.eventId))
        .limit(1);

      if (!event) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'المناسبة غير موجودة' });
      }

      return {
        event: {
          name: event.name,
          description: event.description,
          eventDate: event.eventDate,
          location: settings.showLocation ? event.location : null,
        },
        settings: {
          coverImage: settings.coverImage,
          themeColor: settings.themeColor,
          showCountdown: settings.showCountdown,
          customMessage: settings.customMessage,
          viewCount: settings.viewCount,
        },
      };
    }),

  // تفعيل/إلغاء تفعيل المشاركة
  togglePublic: protectedProcedure
    .input(z.object({ eventId: zLocalizedNumber() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const [settings] = await db
        .select()
        .from(eventShareSettings)
        .where(eq(eventShareSettings.eventId, input.eventId))
        .limit(1);

      if (!settings) {
        // إنشاء إعدادات جديدة مع تفعيل المشاركة
        const shareSlug = generateSlug(8);
        await db.insert(eventShareSettings).values({
          eventId: input.eventId,
          shareSlug,
          isPublic: true,
        });
        return { isPublic: true, shareSlug };
      }

      const newStatus = !settings.isPublic;
      await db
        .update(eventShareSettings)
        .set({ isPublic: newStatus })
        .where(eq(eventShareSettings.id, settings.id));

      return { isPublic: newStatus, shareSlug: settings.shareSlug };
    }),

  // تسجيل الحضور (RSVP)
  submitRsvp: publicProcedure
    .input(z.object({
      slug: z.string(),
      name: z.string().min(2, 'الاسم يجب أن يكون حرفين على الأقل'),
      phone: z.string().optional(),
      email: z.string().email('البريد الإلكتروني غير صحيح').optional(),
      status: z.enum(['attending', 'declined', 'maybe']),
      guestCount: zLocalizedNumber().min(0).default(0),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      // الحصول على المناسبة من الـ slug
      const [settings] = await db
        .select()
        .from(eventShareSettings)
        .where(eq(eventShareSettings.shareSlug, input.slug))
        .limit(1);
      
      if (!settings || !settings.isPublic) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'المناسبة غير موجودة أو غير عامة' });
      }

      // إضافة RSVP
      await db.insert(eventRsvp).values({
        eventId: settings.eventId,
        name: input.name,
        phone: input.phone,
        email: input.email,
        status: input.status,
        guestCount: input.guestCount,
        notes: input.notes,
        ipAddress: ctx.req.ip,
        userAgent: ctx.req.headers['user-agent'],
      });

      return { success: true };
    }),

  // الحصول على إحصائيات RSVP
  getRsvpStats: protectedProcedure
    .input(z.object({ eventId: zLocalizedNumber() }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      // التحقق من ملكية المناسبة
      const [event] = await db
        .select()
        .from(clientEvents)
        .where(eq(clientEvents.id, input.eventId))
        .limit(1);
      
      if (!event || event.userId !== ctx.user.id) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'لا تملك صلاحية عرض هذه الإحصائيات' });
      }

      // حساب الإحصائيات
      const rsvps = await db
        .select()
        .from(eventRsvp)
        .where(eq(eventRsvp.eventId, input.eventId));

      const stats = {
        total: rsvps.length,
        attending: rsvps.filter(r => r.status === 'attending').length,
        declined: rsvps.filter(r => r.status === 'declined').length,
        maybe: rsvps.filter(r => r.status === 'maybe').length,
        totalGuests: rsvps.reduce((sum, r) => sum + (r.guestCount || 0), 0),
      };

      return stats;
    }),

  // الحصول على قائمة RSVP
  getRsvpList: protectedProcedure
    .input(z.object({ eventId: zLocalizedNumber() }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      // التحقق من ملكية المناسبة
      const [event] = await db
        .select()
        .from(clientEvents)
        .where(eq(clientEvents.id, input.eventId))
        .limit(1);
      
      if (!event || event.userId !== ctx.user.id) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'لا تملك صلاحية عرض هذه القائمة' });
      }

      // الحصول على القائمة
      const rsvps = await db
        .select()
        .from(eventRsvp)
        .where(eq(eventRsvp.eventId, input.eventId))
        .orderBy(desc(eventRsvp.createdAt));      return rsvps;
    }),

  // تصدير قائمة RSVP كملف Excel
  exportRsvpExcel: protectedProcedure
    .input(z.object({ eventId: zLocalizedNumber() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const [event] = await db
        .select()
        .from(clientEvents)
        .where(eq(clientEvents.id, input.eventId))
        .limit(1);
      
      if (!event || event.userId !== ctx.user.id) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'لا تملك صلاحية تصدير هذه القائمة' });
      }

      const rsvps = await db
        .select()
        .from(eventRsvp)
        .where(eq(eventRsvp.eventId, input.eventId))
        .orderBy(desc(eventRsvp.createdAt));

      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'منصة محفل';
      workbook.created = new Date();

      const worksheet = workbook.addWorksheet('ردود الحضور', {
        views: [{ rightToLeft: true }],
        properties: { defaultColWidth: 18 },
      });

      worksheet.columns = [
        { header: '#', key: 'index', width: 6 },
        { header: 'الاسم', key: 'name', width: 25 },
        { header: 'رقم الهاتف', key: 'phone', width: 18 },
        { header: 'البريد الإلكتروني', key: 'email', width: 28 },
        { header: 'الحالة', key: 'status', width: 14 },
        { header: 'عدد المرافقين', key: 'guestCount', width: 14 },
        { header: 'الملاحظات', key: 'notes', width: 35 },
        { header: 'تاريخ الرد', key: 'createdAt', width: 22 },
      ];

      const headerRow = worksheet.getRow(1);
      headerRow.font = { bold: true, size: 12, color: { argb: 'FFFFFFFF' } };
      headerRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF8B1538' },
      };
      headerRow.alignment = { horizontal: 'center', vertical: 'middle' };
      headerRow.height = 28;

      const statusLabels: Record<string, string> = {
        attending: 'سأحضر',
        declined: 'أعتذر',
        maybe: 'ربما',
      };

      const statusColors: Record<string, string> = {
        attending: 'FF16A34A',
        declined: 'FFDC2626',
        maybe: 'FFF59E0B',
      };

      rsvps.forEach((rsvp, index) => {
        const row = worksheet.addRow({
          index: index + 1,
          name: rsvp.name,
          phone: rsvp.phone || '-',
          email: rsvp.email || '-',
          status: statusLabels[rsvp.status] || rsvp.status,
          guestCount: rsvp.guestCount || 0,
          notes: rsvp.notes || '-',
          createdAt: rsvp.createdAt ? new Date(rsvp.createdAt).toLocaleString('ar-SA', {
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit',
          }) : '-',
        });

        row.alignment = { horizontal: 'center', vertical: 'middle' };
        row.height = 22;

        const statusCell = row.getCell('status');
        const statusColor = statusColors[rsvp.status];
        if (statusColor) {
          statusCell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
          statusCell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: statusColor },
          };
        }

        if (index % 2 === 0) {
          row.eachCell((cell, colNumber) => {
            if (colNumber !== 5) {
              cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFF9FAFB' },
              };
            }
          });
        }
      });

      worksheet.eachRow((row) => {
        row.eachCell((cell) => {
          cell.border = {
            top: { style: 'thin', color: { argb: 'FFE5E7EB' } },
            left: { style: 'thin', color: { argb: 'FFE5E7EB' } },
            bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
            right: { style: 'thin', color: { argb: 'FFE5E7EB' } },
          };
        });
      });

      const summaryRowIndex = rsvps.length + 3;
      const attending = rsvps.filter(r => r.status === 'attending').length;
      const declined = rsvps.filter(r => r.status === 'declined').length;
      const maybe = rsvps.filter(r => r.status === 'maybe').length;
      const totalGuests = rsvps.reduce((sum, r) => sum + (r.guestCount || 0), 0);

      const summaryHeader = worksheet.getRow(summaryRowIndex);
      summaryHeader.getCell(1).value = 'الملخص';
      summaryHeader.getCell(1).font = { bold: true, size: 13, color: { argb: 'FF8B1538' } };

      const summaryData = [
        ['', 'إجمالي الردود', '', '', '', rsvps.length],
        ['', 'سيحضرون', '', '', '', attending],
        ['', 'يعتذرون', '', '', '', declined],
        ['', 'ربما', '', '', '', maybe],
        ['', 'إجمالي المرافقين', '', '', '', totalGuests],
        ['', 'إجمالي الحضور المتوقع', '', '', '', attending + totalGuests],
      ];

      summaryData.forEach((data, i) => {
        const row = worksheet.getRow(summaryRowIndex + 1 + i);
        row.values = data;
        row.getCell(2).font = { bold: true };
        row.getCell(6).font = { bold: true, color: { argb: 'FF8B1538' } };
        row.getCell(6).alignment = { horizontal: 'center' };
      });

      const buffer = await workbook.xlsx.writeBuffer();
      const base64 = Buffer.from(buffer as ArrayBuffer).toString('base64');

      return {
        base64,
        filename: `rsvp-${event.name || 'event'}-${new Date().toISOString().split('T')[0]}.xlsx`,
        totalRsvps: rsvps.length,
        attending,
        declined,
        maybe,
        totalGuests,
      };
    }),

});
