import { adminProcedure } from "./_core/procedures";
import { router, protectedProcedure, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { themeSettings } from "../drizzle/schema";
import { eq, and, sql } from "drizzle-orm";
import { storagePut } from "./storage";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";

const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN", message: "Admin only" });
  return next({ ctx });
});

const portalEnum = z.enum(["mahfal", "souq", "nasaq"]);

export const themeRouter = router({
  // جلب ثيم بوابة (عام)
  getPortalTheme: publicProcedure
    .input(z.object({ portal: portalEnum }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const settings = await db.select().from(themeSettings)
        .where(and(eq(themeSettings.portal, input.portal), eq(themeSettings.isActive, true)))
        .orderBy(themeSettings.category, themeSettings.sortOrder);
      const grouped: Record<string, Array<{ id: number; key: string; value: string; type: string; labelAr: string | null; labelEn: string | null; defaultValue: string | null; order: number }>> = {};
      for (const s of settings) {
        if (!grouped[s.category]) grouped[s.category] = [];
        grouped[s.category].push({ id: s.id, key: s.settingKey, value: s.settingValue, type: s.valueType, labelAr: s.labelAr, labelEn: s.labelEn, defaultValue: s.defaultValue, order: s.sortOrder });
      }
      return grouped;
    }),

  // جلب كل الثيمات (أدمن)
  getAllThemes: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    const settings = await db.select().from(themeSettings).orderBy(themeSettings.portal, themeSettings.category, themeSettings.sortOrder);
    const result: Record<string, Record<string, typeof settings>> = {};
    for (const s of settings) {
      if (!result[s.portal]) result[s.portal] = {};
      if (!result[s.portal][s.category]) result[s.portal][s.category] = [];
      result[s.portal][s.category].push(s);
    }
    return result;
  }),

  // تحديث إعداد واحد
  updateSetting: adminProcedure
    .input(z.object({ id: zLocalizedNumber(), value: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      await db.update(themeSettings).set({ settingValue: input.value, updatedBy: ctx.user.id }).where(eq(themeSettings.id, input.id));
      return { success: true };
    }),

  // تحديث دفعة
  updateBatch: adminProcedure
    .input(z.object({ updates: z.array(z.object({ id: zLocalizedNumber(), value: z.string() })) }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      for (const u of input.updates) {
        await db.update(themeSettings).set({ settingValue: u.value, updatedBy: ctx.user.id }).where(eq(themeSettings.id, u.id));
      }
      return { success: true, count: input.updates.length };
    }),

  // إعادة تعيين بوابة
  resetPortal: adminProcedure
    .input(z.object({ portal: portalEnum }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const settings = await db.select().from(themeSettings).where(eq(themeSettings.portal, input.portal));
      let count = 0;
      for (const s of settings) {
        if (s.defaultValue && s.settingValue !== s.defaultValue) {
          await db.update(themeSettings).set({ settingValue: s.defaultValue, updatedBy: ctx.user.id }).where(eq(themeSettings.id, s.id));
          count++;
        }
      }
      return { success: true, resetCount: count };
    }),

  // إعادة تعيين مجموعة
  resetCategory: adminProcedure
    .input(z.object({ portal: portalEnum, category: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const settings = await db.select().from(themeSettings).where(and(eq(themeSettings.portal, input.portal), eq(themeSettings.category, input.category)));
      let count = 0;
      for (const s of settings) {
        if (s.defaultValue && s.settingValue !== s.defaultValue) {
          await db.update(themeSettings).set({ settingValue: s.defaultValue, updatedBy: ctx.user.id }).where(eq(themeSettings.id, s.id));
          count++;
        }
      }
      return { success: true, resetCount: count };
    }),

  // رفع صورة (شعار / بنر)
  uploadImage: adminProcedure
    .input(z.object({ portal: portalEnum, settingId: zLocalizedNumber(), fileName: z.string(), base64Data: z.string(), mimeType: z.string().default("image/png") }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const buffer = Buffer.from(input.base64Data, "base64");
      const ext = input.mimeType.split("/")[1] || "png";
      const key = `theme/${input.portal}/${Date.now()}-${input.fileName}.${ext}`;
      const { url } = await storagePut(key, buffer, input.mimeType);
      await db.update(themeSettings).set({ settingValue: url, updatedBy: ctx.user.id }).where(eq(themeSettings.id, input.settingId));
      return { success: true, url };
    }),

  // جلب CSS variables لبوابة
  getThemeCSS: publicProcedure
    .input(z.object({ portal: portalEnum }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const settings = await db.select({ key: themeSettings.settingKey, value: themeSettings.settingValue, category: themeSettings.category })
        .from(themeSettings).where(and(eq(themeSettings.portal, input.portal), eq(themeSettings.isActive, true)));
      const cssVars: Record<string, string> = {};
      for (const s of settings) {
        cssVars[`--${input.portal}-${s.key.replace(/_/g, "-")}`] = s.value;
      }
      return cssVars;
    }),

  // جلب كل الثيمات العامة (للـ DynamicThemeProvider)
  getPublicTheme: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    return await db.select({
      portal: themeSettings.portal,
      settingKey: themeSettings.settingKey,
      settingValue: themeSettings.settingValue,
      category: themeSettings.category,
    }).from(themeSettings).where(eq(themeSettings.isActive, true));
  }),

  // إحصائيات
  getStats: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    return await db.select({
      portal: themeSettings.portal, category: themeSettings.category,
      count: sql<number>`COUNT(*)`,
      customized: sql<number>`SUM(CASE WHEN setting_value != default_value THEN 1 ELSE 0 END)`,
    }).from(themeSettings).groupBy(themeSettings.portal, themeSettings.category);
  }),
});
