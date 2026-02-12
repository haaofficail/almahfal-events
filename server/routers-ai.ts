import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * إجراءات tRPC للذكاء الاصطناعي - منصة محفل
 */

import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { 
  generateVendorAlerts,
  generateCustomerRecommendations,
  analyzeBookingPatterns,
  generateAISummary,
  analyzeReviewSentiment,
} from "./ai-alerts-system";
import { getDb } from "./db";
import { facilities } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

// التحقق من أن المستخدم مورد
const vendorProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== 'provider' && ctx.user.role !== 'admin') {
    throw new TRPCError({ 
      code: 'FORBIDDEN', 
      message: 'هذه الميزة متاحة لمقدمي الخدمات فقط' 
    });
  }
  return next({ ctx });
});

export const aiRouter = router({
  /**
   * الحصول على التنبيهات الذكية للمورد
   */
  getVendorAlerts: vendorProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    // الحصول على منشأة المورد
    const [facility] = await db
      .select()
      .from(facilities)
      .where(eq(facilities.ownerId, ctx.user.id))
      .limit(1);

    if (!facility) {
      return [];
    }

    return await generateVendorAlerts(facility.id);
  }),

  /**
   * تحليل أنماط الحجز للمورد
   */
  getBookingPatterns: vendorProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const [facility] = await db
      .select()
      .from(facilities)
      .where(eq(facilities.ownerId, ctx.user.id))
      .limit(1);

    if (!facility) {
      return {
        peakDays: [],
        peakMonths: [],
        averageLeadTime: 0,
        popularServices: [],
        conversionRate: 0,
      };
    }

    return await analyzeBookingPatterns(facility.id);
  }),

  /**
   * الحصول على توصيات ذكية للعميل
   */
  getCustomerRecommendations: protectedProcedure.query(async ({ ctx }) => {
    return await generateCustomerRecommendations(ctx.user.id);
  }),

  /**
   * توليد ملخص ذكي
   */
  generateSummary: protectedProcedure
    .input(z.object({
      context: z.string(),
      type: z.enum(["vendor_weekly", "customer_event", "booking_confirmation"]),
    }))
    .mutation(async ({ input }) => {
      const summary = await generateAISummary(input.context, input.type);
      return { summary };
    }),

  /**
   * تحليل مشاعر تقييم
   */
  analyzeReview: protectedProcedure
    .input(z.object({
      reviewText: z.string(),
    }))
    .mutation(async ({ input }) => {
      return await analyzeReviewSentiment(input.reviewText);
    }),

  /**
   * الحصول على نصائح ذكية للمناسبة
   */
  getEventTips: protectedProcedure
    .input(z.object({
      eventType: z.string(),
      budget: zLocalizedNumber().optional(),
      guestCount: zLocalizedNumber().optional(),
      date: z.string().optional(),
    }))
    .query(async ({ input }) => {
      const context = `
        نوع المناسبة: ${input.eventType}
        الميزانية: ${input.budget ? `${input.budget} ريال` : "غير محددة"}
        عدد الضيوف: ${input.guestCount || "غير محدد"}
        التاريخ: ${input.date || "غير محدد"}
      `;

      const tips = await generateAISummary(context, "customer_event");
      return { tips };
    }),

  /**
   * اقتراح خدمات بناءً على المناسبة
   */
  suggestServices: protectedProcedure
    .input(z.object({
      eventType: z.string(),
      city: z.string().optional(),
      budget: zLocalizedNumber().optional(),
    }))
    .query(async ({ ctx, input }) => {
      // هذا يمكن تطويره لاحقاً باستخدام ML
      // حالياً نعيد توصيات بسيطة
      const recommendations = await generateCustomerRecommendations(ctx.user.id);
      return recommendations.recommendedServices;
    }),
});
