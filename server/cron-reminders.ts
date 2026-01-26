/**
 * نظام التذكيرات المجدولة - منصة محفل
 * يعمل تلقائياً كل ساعة لإرسال التذكيرات
 */

import { processUpcomingReminders } from "./reminder-system";

// متغير لتتبع حالة التشغيل
let isRunning = false;
let lastRunTime: Date | null = null;
let intervalId: NodeJS.Timeout | null = null;

/**
 * تشغيل التذكيرات
 */
async function runReminders() {
  if (isRunning) {
    console.log("[Cron] التذكيرات قيد التشغيل بالفعل، تخطي...");
    return;
  }

  isRunning = true;
  console.log(`[Cron] بدء تشغيل التذكيرات - ${new Date().toISOString()}`);

  try {
    const result = await processUpcomingReminders();
    lastRunTime = new Date();
    
    console.log(`[Cron] تم معالجة ${result.processed} حجز، إرسال ${result.sent} تذكير`);
    
    if (result.errors.length > 0) {
      console.error("[Cron] أخطاء:", result.errors);
    }
  } catch (error) {
    console.error("[Cron] خطأ في تشغيل التذكيرات:", error);
  } finally {
    isRunning = false;
  }
}

/**
 * بدء نظام التذكيرات المجدولة
 * يعمل كل ساعة
 */
export function startReminderCron() {
  if (intervalId) {
    console.log("[Cron] نظام التذكيرات يعمل بالفعل");
    return;
  }

  console.log("[Cron] بدء نظام التذكيرات المجدولة (كل ساعة)");
  
  // تشغيل فوري عند البدء
  runReminders();
  
  // تشغيل كل ساعة (3600000 مللي ثانية)
  intervalId = setInterval(runReminders, 60 * 60 * 1000);
}

/**
 * إيقاف نظام التذكيرات
 */
export function stopReminderCron() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
    console.log("[Cron] تم إيقاف نظام التذكيرات");
  }
}

/**
 * الحصول على حالة النظام
 */
export function getReminderCronStatus() {
  return {
    isActive: intervalId !== null,
    isRunning,
    lastRunTime,
    nextRunTime: lastRunTime 
      ? new Date(lastRunTime.getTime() + 60 * 60 * 1000) 
      : null,
  };
}

/**
 * تشغيل التذكيرات يدوياً
 */
export async function triggerRemindersManually() {
  return await runReminders();
}
