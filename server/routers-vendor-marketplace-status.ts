/**
 * API لجلب حالة ظهور المورد في السوق
 * هذا للعرض فقط - المورد لا يتحكم بالسوق
 */

import { router, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { facilities, userSubscriptions, subscriptionPlans } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const vendorMarketplaceStatusRouter = router({
  // جلب حالة ظهور المنشأة في السوق
  getMarketplaceStatus: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database connection failed" });
    
    // جلب منشأة المورد
    const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
    
    if (!facility) {
      return {
        hasFacility: false,
        marketplaceEnabled: false,
        planAllowsMarketplace: false,
        hasActiveSubscription: false,
        message: "لم يتم إنشاء منشأة بعد",
        messageType: "info" as const,
      };
    }
    
    // جلب الاشتراك النشط
    const [activeSubscription] = await db.select()
      .from(userSubscriptions)
      .where(and(
        eq(userSubscriptions.userId, ctx.user.id),
        eq(userSubscriptions.status, "active")
      ))
      .limit(1);
    
    // جلب خطة الاشتراك
    let planAllowsMarketplace = false;
    let planName = "";
    if (activeSubscription?.planId) {
      const [plan] = await db.select()
        .from(subscriptionPlans)
        .where(eq(subscriptionPlans.id, activeSubscription.planId))
        .limit(1);
      planAllowsMarketplace = plan?.marketplaceAccess ?? false;
      planName = plan?.name ?? "";
    }
    
    // تحديد الرسالة المناسبة
    let message = "";
    let messageType: "success" | "warning" | "info" | "error" = "info";
    
    if (!activeSubscription) {
      message = "لا يوجد اشتراك نشط. يرجى تجديد الاشتراك للاستفادة من ميزة العرض في السوق.";
      messageType = "warning";
    } else if (!planAllowsMarketplace) {
      message = "خطة اشتراكك الحالية لا تدعم العرض في السوق. يمكنك الترقية للاستفادة من هذه الميزة.";
      messageType = "info";
    } else if (!facility.marketplaceEnabled) {
      message = "منشأتك مؤهلة للعرض في السوق. سيتم تفعيل العرض من قبل إدارة المنصة قريباً.";
      messageType = "info";
    } else {
      message = "منشأتك معروضة في السوق ويمكن للعملاء العثور عليك والحجز مباشرة.";
      messageType = "success";
    }
    
    return {
      hasFacility: true,
      facilityName: facility.name,
      marketplaceEnabled: facility.marketplaceEnabled ?? false,
      planAllowsMarketplace,
      hasActiveSubscription: !!activeSubscription,
      subscriptionPlanName: planName || null,
      message,
      messageType,
    };
  }),
});
