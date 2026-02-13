/**
 * نظام التذكيرات التلقائية - منصة محفل
 * يرسل تذكيرات للعملاء قبل موعد مناسباتهم
 */

import { getDb } from "./db";
import { bookings, users, services, notifications } from "../drizzle/schema";
import { eq, and, gte, lte, sql } from "drizzle-orm";

// فترات التذكير (7 أيام، 3 أيام، يوم واحد)
export const REMINDER_INTERVALS = [
  { days: 7, type: "week_before", title: "اقترب موعد مناسبتك! 🎉", message: "باقي أسبوع على مناسبتك" },
  { days: 3, type: "three_days", title: "تذكير: مناسبتك بعد 3 أيام", message: "مناسبتك ستكون بعد 3 أيام" },
  { days: 1, type: "day_before", title: "غداً مناسبتك! 🌟", message: "غداً موعد مناسبتك" },
  { days: 0, type: "same_day", title: "اليوم مناسبتك! 🎊", message: "اليوم هو يوم مناسبتك" },
];

// قوالب الرسائل
export const REMINDER_TEMPLATES = {
  week_before: {
    title: "اقترب موعد مناسبتك! 🎉",
    body: "باقي أسبوع على مناسبتك «{eventName}». تأكد من جاهزية جميع الخدمات المحجوزة.",
  },
  three_days: {
    title: "تذكير: مناسبتك بعد 3 أيام",
    body: "مناسبتك «{eventName}» ستكون بعد 3 أيام. راجع قائمة المهام المتبقية.",
  },
  day_before: {
    title: "غداً مناسبتك! 🌟",
    body: "غداً موعد مناسبتك «{eventName}». نتمنى لك يوماً سعيداً!",
  },
  same_day: {
    title: "اليوم مناسبتك! 🎊",
    body: "اليوم هو يوم مناسبتك «{eventName}». استمتع بيومك الخاص!",
  },
  task_due: {
    title: "مهمة مستحقة اليوم",
    body: "المهمة «{taskName}» مستحقة اليوم. لا تنسَ إكمالها.",
  },
  task_overdue: {
    title: "⚠️ مهمة متأخرة",
    body: "المهمة «{taskName}» متأخرة عن موعدها. يرجى المتابعة فوراً.",
  },
  vendor_pending: {
    title: "حجز بانتظار التأكيد",
    body: "لديك حجز جديد من «{customerName}» بانتظار تأكيدك. الخدمة: {serviceName}",
  },
  payment_reminder: {
    title: "تذكير بالدفع",
    body: "لم يتم استلام الدفعة لحجز «{serviceName}». يرجى إكمال الدفع لتأكيد الحجز.",
  },
  review_request: {
    title: "شاركنا رأيك! ⭐",
    body: "نأمل أن تكون مناسبتك «{eventName}» قد كانت رائعة! شاركنا تقييمك للخدمات.",
  },
};

/**
 * فحص وإرسال التذكيرات للحجوزات القادمة
 */
export async function processUpcomingReminders(): Promise<{
  processed: number;
  sent: number;
  errors: string[];
}> {
  const db = await getDb();
  if (!db) return { processed: 0, sent: 0, errors: ["Database not available"] };
  const now = Date.now();
  const errors: string[] = [];
  let sent = 0;

  // الحصول على الحجوزات القادمة (خلال الأسبوع القادم)
  const weekFromNow = now + 7 * 24 * 60 * 60 * 1000;
  
  const upcomingBookings = await db
    .select({
      booking: bookings,
      user: users,
      service: services,
    })
    .from(bookings)
    .innerJoin(users, eq(bookings.userId, users.id))
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .where(
      and(
        eq(bookings.status, "confirmed"),
        sql`${bookings.startDate} >= ${now}`,
        sql`${bookings.startDate} <= ${weekFromNow}`
      )
    );

  for (const { booking, user, service } of upcomingBookings) {
    const startDate = booking.startDate;
    const daysUntil = Math.ceil((startDate - now) / (1000 * 60 * 60 * 24));

    let templateKey: keyof typeof REMINDER_TEMPLATES | null = null;

    // تحديد نوع التذكير بناءً على الوقت المتبقي
    if (daysUntil === 7) {
      templateKey = "week_before";
    } else if (daysUntil === 3) {
      templateKey = "three_days";
    } else if (daysUntil === 1) {
      templateKey = "day_before";
    } else if (daysUntil === 0) {
      templateKey = "same_day";
    }

    if (templateKey) {
      // التحقق من عدم إرسال نفس التذكير مسبقاً
      const existingReminder = await db
        .select()
        .from(notifications)
        .where(
          and(
            eq(notifications.userId, user.id),
            eq(notifications.type, "booking_reminder"),
            sql`JSON_EXTRACT(${notifications.metadata}, '$.bookingId') = ${booking.id}`,
            sql.raw(`JSON_EXTRACT(metadata, '$.reminderKey') = '${templateKey}'`)
          )
        )
        .limit(1);

      if (existingReminder.length === 0) {
        try {
          const template = REMINDER_TEMPLATES[templateKey];
          const title = template.title;
          const body = template.body
            .replace("{eventName}", service.title)
            .replace("{serviceName}", service.title);

          await db.insert(notifications).values({
            userId: user.id,
            title,
            message: body,
            type: "booking_reminder",
            priority: daysUntil <= 1 ? "high" : "medium",
            relatedId: booking.id,
            metadata: JSON.stringify({
              bookingId: booking.id,
              serviceId: service.id,
              reminderKey: templateKey,
            }),
            actionUrl: `/booking/${booking.id}`,
            isRead: false,
          });

          sent++;
        } catch (error) {
          errors.push(`خطأ في إرسال تذكير للحجز ${booking.id}: ${error}`);
        }
      }
    }
  }

  return {
    processed: upcomingBookings.length,
    sent,
    errors,
  };
}

/**
 * فحص المهام المتأخرة وإرسال تنبيهات
 */
export async function processOverdueTasks(): Promise<{
  processed: number;
  sent: number;
  errors: string[];
}> {
  const db = await getDb();
  if (!db) return { processed: 0, sent: 0, errors: ["Database not available"] };
  const now = Date.now();
  const errors: string[] = [];
  let sent = 0;

  // الحصول على المهام المتأخرة
  const overdueTasks = await db
    .select()
    .from(sql`tasks`)
    .where(
      and(
        sql`status NOT IN ('completed', 'cancelled')`,
        sql`due_date < ${now}`
      )
    );

  for (const task of (overdueTasks as unknown as any[])) {
    // التحقق من عدم إرسال تنبيه مسبقاً لنفس المهمة اليوم
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const existingNotification = await db
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, task.user_id),
          eq(notifications.type, "system"),
          sql`JSON_EXTRACT(${notifications.metadata}, '$.taskId') = ${task.id}`,
          sql`JSON_EXTRACT(${notifications.metadata}, '$.type') = 'task_overdue'`,
          gte(notifications.createdAt, today)
        )
      )
      .limit(1);

    if (existingNotification.length === 0) {
      try {
        const template = REMINDER_TEMPLATES.task_overdue;
        const title = template.title;
        const body = template.body.replace("{taskName}", task.title);

        await db.insert(notifications).values({
          userId: task.user_id,
          title,
          message: body,
          type: "system",
          priority: "high",
          metadata: JSON.stringify({
            taskId: task.id,
            eventId: task.event_id,
            type: "task_overdue",
          }),
          actionUrl: `/task/${task.id}`,
          isRead: false,
        });

        sent++;
      } catch (error) {
        errors.push(`خطأ في إرسال تنبيه للمهمة ${task.id}: ${error}`);
      }
    }
  }

  return {
    processed: overdueTasks.length,
    sent,
    errors,
  };
}

/**
 * فحص الحجوزات بانتظار تأكيد المورد (أكثر من 24 ساعة)
 */
export async function processPendingVendorConfirmations(): Promise<{
  processed: number;
  sent: number;
  errors: string[];
}> {
  const db = await getDb();
  if (!db) return { processed: 0, sent: 0, errors: ["Database not available"] };
  const now = new Date();
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const errors: string[] = [];
  let sent = 0;

  // الحجوزات المعلقة لأكثر من 24 ساعة
  const pendingBookings = await db
    .select({
      booking: bookings,
      customer: users,
      service: services,
    })
    .from(bookings)
    .innerJoin(users, eq(bookings.userId, users.id))
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .where(
      and(
        eq(bookings.status, "pending"),
        lte(bookings.createdAt, yesterday)
      )
    );

  for (const { booking, customer, service } of pendingBookings) {
    // إرسال تنبيه للمورد
    if (service.userId) {
      const vendor = await db
        .select()
        .from(users)
        .where(eq(users.id, service.userId))
        .limit(1);

      if (vendor.length > 0) {
        const existingNotification = await db
          .select()
          .from(notifications)
          .where(
            and(
              eq(notifications.userId, vendor[0].id),
              eq(notifications.type, "system"),
              sql`JSON_EXTRACT(${notifications.metadata}, '$.bookingId') = ${booking.id}`,
              sql`JSON_EXTRACT(${notifications.metadata}, '$.type') = 'vendor_pending'`
            )
          )
          .limit(1);

        if (existingNotification.length === 0) {
          try {
            const template = REMINDER_TEMPLATES.vendor_pending;
            const title = template.title;
            const body = template.body
              .replace("{customerName}", customer.name || "عميل")
              .replace("{serviceName}", service.title);

            await db.insert(notifications).values({
              userId: vendor[0].id,
              title,
              message: body,
              type: "system",
              priority: "urgent",
              relatedId: booking.id,
              metadata: JSON.stringify({
                bookingId: booking.id,
                customerId: customer.id,
                type: "vendor_pending",
              }),
              actionUrl: `/vendor/bookings/${booking.id}`,
              isRead: false,
            });

            sent++;
          } catch (error) {
            errors.push(`خطأ في إرسال تنبيه للمورد ${vendor[0].id}: ${error}`);
          }
        }
      }
    }
  }

  return {
    processed: pendingBookings.length,
    sent,
    errors,
  };
}

/**
 * طلب تقييم بعد انتهاء المناسبة
 */
export async function processReviewRequests(): Promise<{
  processed: number;
  sent: number;
  errors: string[];
}> {
  const db = await getDb();
  if (!db) return { processed: 0, sent: 0, errors: ["Database not available"] };
  const now = Date.now();
  const twoDaysAgo = now - 2 * 24 * 60 * 60 * 1000;
  const errors: string[] = [];
  let sent = 0;

  // الحجوزات المكتملة قبل يومين
  const completedBookings = await db
    .select({
      booking: bookings,
      user: users,
      service: services,
    })
    .from(bookings)
    .innerJoin(users, eq(bookings.userId, users.id))
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .where(
      and(
        eq(bookings.status, "completed"),
        sql`${bookings.endDate} <= ${twoDaysAgo}`
      )
    );

  for (const { booking, user, service } of completedBookings) {
    // التحقق من عدم إرسال طلب تقييم مسبقاً
    const existingRequest = await db
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, user.id),
          eq(notifications.type, "review_request"),
          sql`JSON_EXTRACT(${notifications.metadata}, '$.bookingId') = ${booking.id}`
        )
      )
      .limit(1);

    if (existingRequest.length === 0) {
      try {
        const template = REMINDER_TEMPLATES.review_request;
        const title = template.title;
        const body = template.body.replace("{eventName}", service.title);

        await db.insert(notifications).values({
          userId: user.id,
          title,
          message: body,
          type: "review_request",
          priority: "low",
          relatedId: booking.id,
          metadata: JSON.stringify({
            bookingId: booking.id,
            serviceId: service.id,
          }),
          actionUrl: `/service/${service.id}#reviews`,
          isRead: false,
        });

        sent++;
      } catch (error) {
        errors.push(`خطأ في إرسال طلب تقييم للحجز ${booking.id}: ${error}`);
      }
    }
  }

  return {
    processed: completedBookings.length,
    sent,
    errors,
  };
}

/**
 * تشغيل جميع عمليات التذكير
 */
export async function runAllReminders(): Promise<{
  upcomingReminders: { processed: number; sent: number; errors: string[] };
  overdueTasks: { processed: number; sent: number; errors: string[] };
  pendingVendor: { processed: number; sent: number; errors: string[] };
  reviewRequests: { processed: number; sent: number; errors: string[] };
  totalSent: number;
  totalErrors: number;
}> {
  const upcomingReminders = await processUpcomingReminders();
  const overdueTasks = await processOverdueTasks();
  const pendingVendor = await processPendingVendorConfirmations();
  const reviewRequests = await processReviewRequests();

  return {
    upcomingReminders,
    overdueTasks,
    pendingVendor,
    reviewRequests,
    totalSent: 
      upcomingReminders.sent + 
      overdueTasks.sent + 
      pendingVendor.sent + 
      reviewRequests.sent,
    totalErrors:
      upcomingReminders.errors.length +
      overdueTasks.errors.length +
      pendingVendor.errors.length +
      reviewRequests.errors.length,
  };
}

/**
 * حساب الوقت المتبقي للمناسبة
 */
export function getTimeUntilEvent(eventDate: Date | number): {
  days: number;
  hours: number;
  minutes: number;
  isOverdue: boolean;
  displayText: string;
} {
  const now = Date.now();
  const eventTime = typeof eventDate === "number" ? eventDate : eventDate.getTime();
  const diff = eventTime - now;
  const isOverdue = diff < 0;
  const absDiff = Math.abs(diff);

  const days = Math.floor(absDiff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((absDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((absDiff % (1000 * 60 * 60)) / (1000 * 60));

  let displayText = "";
  if (isOverdue) {
    if (days > 0) displayText = `متأخر ${days} يوم`;
    else if (hours > 0) displayText = `متأخر ${hours} ساعة`;
    else displayText = `متأخر ${minutes} دقيقة`;
  } else {
    if (days > 0) displayText = `باقي ${days} يوم`;
    else if (hours > 0) displayText = `باقي ${hours} ساعة`;
    else displayText = `باقي ${minutes} دقيقة`;
  }

  return { days, hours, minutes, isOverdue, displayText };
}

/**
 * إحصائيات التذكيرات
 */
export async function getReminderStats(): Promise<{
  totalSentToday: number;
  totalSentThisWeek: number;
  pendingReminders: number;
}> {
  const db = await getDb();
  if (!db) return { totalSentToday: 0, totalSentThisWeek: 0, pendingReminders: 0 };
  const now = Date.now();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

  const todayCount = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(notifications)
    .where(
      and(
        eq(notifications.type, "booking_reminder"),
        gte(notifications.createdAt, today)
      )
    );

  const weekCount = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(notifications)
    .where(
      and(
        eq(notifications.type, "booking_reminder"),
        gte(notifications.createdAt, weekAgo)
      )
    );

  // الحجوزات القادمة التي تحتاج تذكيرات
  const weekFromNow = now + 7 * 24 * 60 * 60 * 1000;
  const pendingCount = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(bookings)
    .where(
      and(
        eq(bookings.status, "confirmed"),
        sql`${bookings.startDate} >= ${now}`,
        sql`${bookings.startDate} <= ${weekFromNow}`
      )
    );

  return {
    totalSentToday: todayCount[0]?.count || 0,
    totalSentThisWeek: weekCount[0]?.count || 0,
    pendingReminders: pendingCount[0]?.count || 0,
  };
}
