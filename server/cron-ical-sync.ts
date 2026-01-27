/**
 * نظام المزامنة التلقائية لتقويمات iCal
 * يعمل كل ساعة لمزامنة الحجوزات من Airbnb وقذرن
 */

import { getDb } from "./db";
import { icalFeeds, icalBlockedDates, services } from "../drizzle/schema";
import { eq, sql } from "drizzle-orm";

/**
 * Parse iCal date string to timestamp
 */
function parseIcalDate(dateStr: string): number {
  // Handle formats: YYYYMMDD, YYYYMMDDTHHmmssZ, YYYYMMDDTHHMMSS
  if (dateStr.length === 8) {
    // YYYYMMDD format
    const year = parseInt(dateStr.substring(0, 4));
    const month = parseInt(dateStr.substring(4, 6)) - 1;
    const day = parseInt(dateStr.substring(6, 8));
    return new Date(year, month, day).getTime();
  } else {
    // Full datetime format
    const cleaned = dateStr.replace(/[TZ]/g, "");
    const year = parseInt(cleaned.substring(0, 4));
    const month = parseInt(cleaned.substring(4, 6)) - 1;
    const day = parseInt(cleaned.substring(6, 8));
    const hour = cleaned.length >= 10 ? parseInt(cleaned.substring(8, 10)) : 0;
    const minute = cleaned.length >= 12 ? parseInt(cleaned.substring(10, 12)) : 0;
    return new Date(year, month, day, hour, minute).getTime();
  }
}

/**
 * Parse iCal file content and extract events
 */
function parseIcalContent(content: string): Array<{
  uid: string;
  summary: string;
  startDate: number;
  endDate: number;
}> {
  const events: Array<{
    uid: string;
    summary: string;
    startDate: number;
    endDate: number;
  }> = [];
  
  const lines = content.split(/\r?\n/);
  let currentEvent: any = null;
  
  for (const line of lines) {
    const trimmedLine = line.trim();
    
    if (trimmedLine === "BEGIN:VEVENT") {
      currentEvent = { uid: "", summary: "", startDate: 0, endDate: 0 };
    } else if (trimmedLine === "END:VEVENT" && currentEvent) {
      if (currentEvent.startDate && currentEvent.endDate) {
        events.push(currentEvent);
      }
      currentEvent = null;
    } else if (currentEvent) {
      if (trimmedLine.startsWith("UID:")) {
        currentEvent.uid = trimmedLine.substring(4);
      } else if (trimmedLine.startsWith("SUMMARY:")) {
        currentEvent.summary = trimmedLine.substring(8);
      } else if (trimmedLine.startsWith("DTSTART")) {
        const value = trimmedLine.split(":").pop() || "";
        currentEvent.startDate = parseIcalDate(value);
      } else if (trimmedLine.startsWith("DTEND")) {
        const value = trimmedLine.split(":").pop() || "";
        currentEvent.endDate = parseIcalDate(value);
      }
    }
  }
  
  return events;
}

/**
 * مزامنة تقويم واحد
 */
async function syncSingleFeed(feed: {
  id: number;
  userId: number;
  serviceId: number | null;
  feedUrl: string;
}): Promise<{ success: boolean; eventsCount: number; error?: string }> {
  const db = await getDb();
  if (!db) return { success: false, eventsCount: 0, error: "Database not available" };
  
  try {
    // Fetch iCal content
    const response = await fetch(feed.feedUrl, {
      headers: {
        "User-Agent": "Mahfal-Calendar-Sync/1.0"
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    const content = await response.text();
    const events = parseIcalContent(content);
    
    // Get service ID
    let serviceId = feed.serviceId;
    if (!serviceId) {
      const userServices = await db
        .select({ id: services.id })
        .from(services)
        .where(eq(services.userId, feed.userId))
        .limit(1);
      
      if (userServices.length > 0) {
        serviceId = userServices[0].id;
      }
    }
    
    if (!serviceId) {
      throw new Error("لا توجد خدمات لربطها");
    }
    
    // Clear old blocked dates from this feed
    await db
      .delete(icalBlockedDates)
      .where(eq(icalBlockedDates.feedId, feed.id));
    
    // Insert new blocked dates
    for (const event of events) {
      await db.insert(icalBlockedDates).values({
        feedId: feed.id,
        serviceId: serviceId,
        externalUid: event.uid,
        summary: event.summary,
        startDate: event.startDate,
        endDate: event.endDate,
        isActive: true,
      });
    }
    
    // Update feed status
    await db
      .update(icalFeeds)
      .set({
        lastSyncAt: new Date(),
        lastSyncStatus: "success",
        lastSyncError: null,
        syncCount: sql`${icalFeeds.syncCount} + 1`,
      })
      .where(eq(icalFeeds.id, feed.id));
    
    return { success: true, eventsCount: events.length };
  } catch (error: any) {
    // Update feed with error
    await db
      .update(icalFeeds)
      .set({
        lastSyncAt: new Date(),
        lastSyncStatus: "failed",
        lastSyncError: error.message,
      })
      .where(eq(icalFeeds.id, feed.id));
    
    return { success: false, eventsCount: 0, error: error.message };
  }
}

/**
 * مزامنة جميع التقويمات النشطة
 */
export async function syncAllFeeds(): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.log("[iCal Sync] Database not available");
    return;
  }
  
  try {
    // Get all active feeds
    const activeFeeds = await db
      .select({
        id: icalFeeds.id,
        userId: icalFeeds.userId,
        serviceId: icalFeeds.serviceId,
        feedUrl: icalFeeds.feedUrl,
        name: icalFeeds.name,
      })
      .from(icalFeeds)
      .where(eq(icalFeeds.isActive, true));
    
    if (activeFeeds.length === 0) {
      console.log("[iCal Sync] لا توجد تقويمات للمزامنة");
      return;
    }
    
    console.log(`[iCal Sync] بدء مزامنة ${activeFeeds.length} تقويم...`);
    
    let successCount = 0;
    let failCount = 0;
    let totalEvents = 0;
    
    for (const feed of activeFeeds) {
      const result = await syncSingleFeed(feed);
      if (result.success) {
        successCount++;
        totalEvents += result.eventsCount;
        console.log(`[iCal Sync] ✓ ${feed.name}: ${result.eventsCount} حدث`);
      } else {
        failCount++;
        console.log(`[iCal Sync] ✗ ${feed.name}: ${result.error}`);
      }
    }
    
    console.log(`[iCal Sync] اكتملت المزامنة: ${successCount} نجاح، ${failCount} فشل، ${totalEvents} حدث إجمالي`);
  } catch (error) {
    console.error("[iCal Sync] خطأ في المزامنة:", error);
  }
}

/**
 * بدء نظام المزامنة التلقائية (كل ساعة)
 */
export function startIcalSyncCron(): void {
  console.log("[iCal Sync] تم تفعيل المزامنة التلقائية (كل ساعة)");
  
  // تشغيل أول مزامنة بعد دقيقة من بدء السيرفر
  setTimeout(() => {
    syncAllFeeds();
  }, 60 * 1000);
  
  // مزامنة كل ساعة
  setInterval(() => {
    syncAllFeeds();
  }, 60 * 60 * 1000);
}
