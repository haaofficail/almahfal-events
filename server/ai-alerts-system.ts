/**
 * نظام الذكاء الاصطناعي للتنبيهات والتوصيات - منصة محفل
 * يحلل البيانات ويقدم تنبيهات ذكية وتوصيات للمستخدمين والموردين
 */

import { getDb } from "./db";
import { 
  bookings, services, users, facilities, notifications, reviews,
  clientEvents, clientTasks
} from "../drizzle/schema";
import { eq, and, desc, sql, gte, lte, count, avg, sum } from "drizzle-orm";
import { invokeLLM } from "./_core/llm";

// أنواع التنبيهات الذكية
export type AlertType = 
  | "high_demand_period"      // فترة طلب عالي
  | "low_booking_rate"        // معدل حجوزات منخفض
  | "price_suggestion"        // اقتراح تعديل السعر
  | "review_trend"            // اتجاه التقييمات
  | "customer_churn_risk"     // خطر فقدان عميل
  | "task_bottleneck"         // اختناق في المهام
  | "revenue_opportunity"     // فرصة إيرادات
  | "seasonal_trend"          // اتجاه موسمي
  | "competitor_insight";     // معلومة عن المنافسين

// واجهة التنبيه الذكي
export interface SmartAlert {
  type: AlertType;
  title: string;
  message: string;
  priority: "low" | "medium" | "high" | "urgent";
  actionUrl?: string;
  data?: Record<string, any>;
  suggestions?: string[];
}

/**
 * تحليل أنماط الحجز للمورد
 */
export async function analyzeBookingPatterns(facilityId: number): Promise<{
  peakDays: string[];
  peakMonths: string[];
  averageLeadTime: number;
  popularServices: { serviceId: number; name: string; bookings: number }[];
  conversionRate: number;
}> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // الحصول على خدمات المنشأة
  const facilityServices = await db
    .select()
    .from(services)
    .where(eq(services.facilityId, facilityId));

  const serviceIds = facilityServices.map(s => s.id);
  if (serviceIds.length === 0) {
    return {
      peakDays: [],
      peakMonths: [],
      averageLeadTime: 0,
      popularServices: [],
      conversionRate: 0,
    };
  }

  // تحليل أيام الذروة
  const dayAnalysis = await db.execute(sql`
    SELECT 
      DAYNAME(FROM_UNIXTIME(startDate/1000)) as day_name,
      COUNT(*) as booking_count
    FROM bookings
    WHERE serviceId IN (${sql.join(serviceIds.map((id: number) => sql`${id}`), sql`, `)})
      AND status IN ('confirmed', 'completed')
    GROUP BY day_name
    ORDER BY booking_count DESC
    LIMIT 3
  `);

  // تحليل أشهر الذروة
  const monthAnalysis = await db.execute(sql`
    SELECT 
      MONTHNAME(FROM_UNIXTIME(startDate/1000)) as month_name,
      COUNT(*) as booking_count
    FROM bookings
    WHERE serviceId IN (${sql.join(serviceIds.map((id: number) => sql`${id}`), sql`, `)})
      AND status IN ('confirmed', 'completed')
    GROUP BY month_name
    ORDER BY booking_count DESC
    LIMIT 3
  `);

  // متوسط وقت الحجز المسبق
  const leadTimeResult = await db.execute(sql`
    SELECT AVG(startDate - UNIX_TIMESTAMP(createdAt) * 1000) / (1000 * 60 * 60 * 24) as avg_lead_days
    FROM bookings
    WHERE serviceId IN (${sql.join(serviceIds.map((id: number) => sql`${id}`), sql`, `)})
      AND status IN ('confirmed', 'completed')
  `);

  // الخدمات الأكثر شعبية
  const popularServicesResult = await db
    .select({
      serviceId: bookings.serviceId,
      name: services.title,
      bookings: count(),
    })
    .from(bookings)
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .where(
      and(
        sql`${bookings.serviceId} IN (${sql.join(serviceIds.map((id: number) => sql`${id}`), sql`, `)})`,
        sql`${bookings.status} IN ('confirmed', 'completed')`
      )
    )
    .groupBy(bookings.serviceId, services.title)
    .orderBy(desc(count()))
    .limit(5);

  // معدل التحويل
  const conversionResult = await db.execute(sql`
    SELECT 
      COUNT(CASE WHEN status IN ('confirmed', 'completed') THEN 1 END) * 100.0 / COUNT(*) as conversion_rate
    FROM bookings
    WHERE serviceId IN (${sql.join(serviceIds.map((id: number) => sql`${id}`), sql`, `)})
  `);

  const dayRows = (dayAnalysis as any)[0] as any[] || [];
  const monthRows = (monthAnalysis as any)[0] as any[] || [];
  const leadTimeRows = (leadTimeResult as any)[0] as any[] || [];
  const conversionRows = (conversionResult as any)[0] as any[] || [];

  return {
    peakDays: dayRows?.map((r: any) => r.day_name) || [],
    peakMonths: monthRows?.map((r: any) => r.month_name) || [],
    averageLeadTime: leadTimeRows?.[0]?.avg_lead_days || 0,
    popularServices: popularServicesResult.map(s => ({
      serviceId: s.serviceId,
      name: s.name,
      bookings: s.bookings,
    })),
    conversionRate: conversionRows?.[0]?.conversion_rate || 0,
  };
}

/**
 * توليد تنبيهات ذكية للمورد
 */
export async function generateVendorAlerts(facilityId: number): Promise<SmartAlert[]> {
  const db = await getDb();
  if (!db) return [];

  const alerts: SmartAlert[] = [];
  const now = Date.now();
  const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
  const monthAgo = now - 30 * 24 * 60 * 60 * 1000;

  // الحصول على خدمات المنشأة
  const facilityServices = await db
    .select()
    .from(services)
    .where(eq(services.facilityId, facilityId));

  const serviceIds = facilityServices.map(s => s.id);
  if (serviceIds.length === 0) return alerts;

  // 1. تحليل الحجوزات المعلقة
  const pendingBookings = await db
    .select({ count: count() })
    .from(bookings)
    .where(
      and(
        sql`${bookings.serviceId} IN (${sql.join(serviceIds.map((id: number) => sql`${id}`), sql`, `)})`,
        eq(bookings.status, "pending"),
        lte(bookings.createdAt, new Date(now - 24 * 60 * 60 * 1000))
      )
    );

  if (pendingBookings[0]?.count > 0) {
    alerts.push({
      type: "task_bottleneck",
      title: "حجوزات بانتظار التأكيد",
      message: `لديك ${pendingBookings[0].count} حجز بانتظار تأكيدك منذ أكثر من 24 ساعة`,
      priority: "urgent",
      actionUrl: "/vendor/bookings?status=pending",
      data: { count: pendingBookings[0].count },
      suggestions: [
        "قم بمراجعة الحجوزات المعلقة فوراً",
        "تأكيد الحجوزات يزيد من ثقة العملاء",
        "التأخير في التأكيد قد يؤدي لإلغاء الحجز"
      ],
    });
  }

  // 2. تحليل اتجاه التقييمات
  const recentReviews = await db
    .select({
      avgRating: avg(reviews.rating),
      count: count(),
    })
    .from(reviews)
    .where(
      and(
        sql`${reviews.serviceId} IN (${sql.join(serviceIds.map((id: number) => sql`${id}`), sql`, `)})`,
        gte(reviews.createdAt, new Date(weekAgo))
      )
    );

  const olderReviews = await db
    .select({
      avgRating: avg(reviews.rating),
    })
    .from(reviews)
    .where(
      and(
        sql`${reviews.serviceId} IN (${sql.join(serviceIds.map((id: number) => sql`${id}`), sql`, `)})`,
        lte(reviews.createdAt, new Date(weekAgo)),
        gte(reviews.createdAt, new Date(monthAgo))
      )
    );

  const recentAvg = Number(recentReviews[0]?.avgRating) || 0;
  const olderAvg = Number(olderReviews[0]?.avgRating) || 0;

  if (recentAvg > 0 && olderAvg > 0) {
    const ratingChange = recentAvg - olderAvg;
    if (ratingChange < -0.5) {
      alerts.push({
        type: "review_trend",
        title: "انخفاض في التقييمات",
        message: `انخفض متوسط تقييماتك بمقدار ${Math.abs(ratingChange).toFixed(1)} نجمة هذا الأسبوع`,
        priority: "high",
        actionUrl: "/vendor/reviews",
        data: { recentAvg, olderAvg, change: ratingChange },
        suggestions: [
          "راجع التقييمات السلبية الأخيرة",
          "تواصل مع العملاء غير الراضين",
          "حسّن جودة الخدمة المقدمة"
        ],
      });
    } else if (ratingChange > 0.3) {
      alerts.push({
        type: "review_trend",
        title: "تحسن في التقييمات! 🌟",
        message: `ارتفع متوسط تقييماتك بمقدار ${ratingChange.toFixed(1)} نجمة هذا الأسبوع`,
        priority: "low",
        data: { recentAvg, olderAvg, change: ratingChange },
        suggestions: [
          "استمر في تقديم خدمة ممتازة",
          "شارك التقييمات الإيجابية على وسائل التواصل"
        ],
      });
    }
  }

  // 3. تحليل فرص الإيرادات
  const thisWeekBookings = await db
    .select({ count: count(), revenue: sum(bookings.totalPrice) })
    .from(bookings)
    .where(
      and(
        sql`${bookings.serviceId} IN (${sql.join(serviceIds.map((id: number) => sql`${id}`), sql`, `)})`,
        eq(bookings.status, "confirmed"),
        gte(bookings.createdAt, new Date(weekAgo))
      )
    );

  const lastWeekBookings = await db
    .select({ count: count(), revenue: sum(bookings.totalPrice) })
    .from(bookings)
    .where(
      and(
        sql`${bookings.serviceId} IN (${sql.join(serviceIds.map((id: number) => sql`${id}`), sql`, `)})`,
        eq(bookings.status, "confirmed"),
        lte(bookings.createdAt, new Date(weekAgo)),
        gte(bookings.createdAt, new Date(now - 14 * 24 * 60 * 60 * 1000))
      )
    );

  const thisWeekCount = thisWeekBookings[0]?.count || 0;
  const lastWeekCount = lastWeekBookings[0]?.count || 0;

  if (lastWeekCount > 0 && thisWeekCount < lastWeekCount * 0.7) {
    alerts.push({
      type: "low_booking_rate",
      title: "انخفاض في الحجوزات",
      message: `انخفضت حجوزاتك بنسبة ${Math.round((1 - thisWeekCount / lastWeekCount) * 100)}% مقارنة بالأسبوع الماضي`,
      priority: "medium",
      actionUrl: "/vendor/reports",
      data: { thisWeek: thisWeekCount, lastWeek: lastWeekCount },
      suggestions: [
        "فكر في إضافة عروض ترويجية",
        "حدّث صور خدماتك",
        "راجع أسعارك مقارنة بالمنافسين"
      ],
    });
  }

  // 4. تحليل فترات الذروة القادمة
  const upcomingWeekend = new Date();
  upcomingWeekend.setDate(upcomingWeekend.getDate() + (6 - upcomingWeekend.getDay()));
  
  const weekendBookings = await db
    .select({ count: count() })
    .from(bookings)
    .where(
      and(
        sql`${bookings.serviceId} IN (${sql.join(serviceIds.map((id: number) => sql`${id}`), sql`, `)})`,
        eq(bookings.status, "confirmed"),
        sql`${bookings.startDate} >= ${upcomingWeekend.getTime()}`,
        sql`${bookings.startDate} <= ${upcomingWeekend.getTime() + 2 * 24 * 60 * 60 * 1000}`
      )
    );

  if (weekendBookings[0]?.count >= 3) {
    alerts.push({
      type: "high_demand_period",
      title: "نهاية أسبوع مزدحمة قادمة",
      message: `لديك ${weekendBookings[0].count} حجوزات في نهاية الأسبوع القادمة`,
      priority: "medium",
      actionUrl: "/vendor/bookings",
      data: { count: weekendBookings[0].count },
      suggestions: [
        "تأكد من جاهزية فريقك",
        "راجع تفاصيل كل حجز",
        "جهز المواد والمستلزمات مسبقاً"
      ],
    });
  }

  return alerts;
}

/**
 * توليد توصيات ذكية للعميل
 */
export async function generateCustomerRecommendations(userId: number): Promise<{
  recommendedServices: { id: number; title: string; reason: string }[];
  upcomingTasks: { id: number; name: string; dueDate: number; priority: string }[];
  budgetInsights: { spent: number; planned: number; suggestion: string };
}> {
  const db = await getDb();
  if (!db) return {
    recommendedServices: [],
    upcomingTasks: [],
    budgetInsights: { spent: 0, planned: 0, suggestion: "" },
  };

  // الحصول على مناسبات المستخدم
  const userEvents = await db
    .select()
    .from(clientEvents)
    .where(eq(clientEvents.userId, userId))
    .orderBy(desc(clientEvents.createdAt))
    .limit(5);

  // الحصول على حجوزات المستخدم السابقة
  const userBookings = await db
    .select({
      categoryId: services.categoryId,
      count: count(),
    })
    .from(bookings)
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .where(eq(bookings.userId, userId))
    .groupBy(services.categoryId);

  // توصية خدمات بناءً على التفضيلات
  const preferredCategories = userBookings
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)
    .map(b => b.categoryId);

  let recommendedServices: { id: number; title: string; reason: string }[] = [];
  
  if (preferredCategories.length > 0) {
    const recommended = await db
      .select({
        id: services.id,
        title: services.title,
        categoryId: services.categoryId,
        rating: services.rating,
      })
      .from(services)
      .where(
        and(
          sql`${services.categoryId} IN (${sql.join(preferredCategories.map((id: number) => sql`${id}`), sql`, `)})`,
          eq(services.isAvailable, true),
          sql`${services.rating} >= 4`
        )
      )
      .orderBy(desc(services.rating))
      .limit(5);

    recommendedServices = recommended.map(s => ({
      id: s.id,
      title: s.title,
      reason: "بناءً على حجوزاتك السابقة",
    }));
  }

  // المهام القادمة
  const upcomingTasks = await db
    .select()
    .from(clientTasks)
    .where(
      and(
        eq(clientTasks.userId, userId),
        sql`${clientTasks.status} NOT IN ('completed', 'cancelled')`,
        sql`${clientTasks.dueDate} IS NOT NULL`,
        sql`${clientTasks.dueDate} >= NOW()`
      )
    )
    .orderBy(clientTasks.dueDate)
    .limit(5);

  // تحليل الميزانية
  const totalSpent = await db
    .select({ total: sum(bookings.totalPrice) })
    .from(bookings)
    .where(
      and(
        eq(bookings.userId, userId),
        sql`${bookings.status} IN ('confirmed', 'completed')`
      )
    );

  const plannedBudget = await db
    .select({ total: sum(clientTasks.estimatedCost) })
    .from(clientTasks)
    .where(
      and(
        eq(clientTasks.userId, userId),
        sql`${clientTasks.status} NOT IN ('completed', 'cancelled')`
      )
    );

  const spent = Number(totalSpent[0]?.total) || 0;
  const planned = Number(plannedBudget[0]?.total) || 0;

  let budgetSuggestion = "";
  if (planned > spent * 1.5) {
    budgetSuggestion = "لديك مهام مخططة بتكلفة عالية. فكر في توزيع المصاريف على فترات.";
  } else if (spent > 0 && planned < spent * 0.3) {
    budgetSuggestion = "أحسنت في إدارة ميزانيتك! استمر في التخطيط المسبق.";
  }

  return {
    recommendedServices,
    upcomingTasks: upcomingTasks.map(t => ({
      id: t.id,
      name: t.name,
      dueDate: t.dueDate?.getTime() || 0,
      priority: t.priority || "medium",
    })),
    budgetInsights: {
      spent,
      planned,
      suggestion: budgetSuggestion,
    },
  };
}

/**
 * توليد ملخص ذكي باستخدام LLM
 */
export async function generateAISummary(
  context: string,
  type: "vendor_weekly" | "customer_event" | "booking_confirmation"
): Promise<string> {
  try {
    const prompts: Record<string, string> = {
      vendor_weekly: `أنت مساعد ذكي لمنصة محفل لتنظيم المناسبات. قم بتحليل البيانات التالية وإنشاء ملخص أسبوعي موجز ومفيد للمورد باللغة العربية. ركز على النقاط المهمة والتوصيات العملية.

البيانات: ${context}

قدم الملخص في 3-4 نقاط رئيسية مع توصية واحدة قابلة للتنفيذ.`,

      customer_event: `أنت مساعد ذكي لمنصة محفل لتنظيم المناسبات. قم بتحليل بيانات المناسبة التالية وتقديم نصائح مفيدة للعميل باللغة العربية.

البيانات: ${context}

قدم 3 نصائح عملية لضمان نجاح المناسبة.`,

      booking_confirmation: `أنت مساعد ذكي لمنصة محفل. قم بصياغة رسالة تأكيد حجز احترافية وودية باللغة العربية.

تفاصيل الحجز: ${context}

اجعل الرسالة موجزة ومهنية مع ذكر أهم التفاصيل.`,
    };

    const response = await invokeLLM({
      messages: [
        { role: "system", content: "أنت مساعد ذكي متخصص في تنظيم المناسبات والفعاليات." },
        { role: "user", content: prompts[type] },
      ],
    });

    const content = response.choices[0]?.message?.content;
    return typeof content === 'string' ? content : "";
  } catch (error) {
    console.error("Error generating AI summary:", error);
    return "";
  }
}

/**
 * تحليل مشاعر التقييمات
 */
export async function analyzeReviewSentiment(reviewText: string): Promise<{
  sentiment: "positive" | "neutral" | "negative";
  score: number;
  keywords: string[];
}> {
  try {
    const response = await invokeLLM({
      messages: [
        { 
          role: "system", 
          content: "أنت محلل مشاعر متخصص. قم بتحليل النص وإرجاع JSON فقط." 
        },
        { 
          role: "user", 
          content: `حلل المشاعر في هذا التقييم وأرجع JSON بالشكل التالي:
{"sentiment": "positive|neutral|negative", "score": 0-100, "keywords": ["كلمة1", "كلمة2"]}

التقييم: ${reviewText}` 
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "sentiment_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              sentiment: { type: "string", enum: ["positive", "neutral", "negative"] },
              score: { type: "number" },
              keywords: { type: "array", items: { type: "string" } },
            },
            required: ["sentiment", "score", "keywords"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0]?.message?.content;
    if (content && typeof content === 'string') {
      return JSON.parse(content);
    }
  } catch (error) {
    console.error("Error analyzing sentiment:", error);
  }

  return { sentiment: "neutral", score: 50, keywords: [] };
}
