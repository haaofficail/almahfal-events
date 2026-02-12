import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
import { icalFeeds, icalBlockedDates, icalExportTokens, bookings, services } from "../drizzle/schema";
import { eq, and, sql, gte, lte, or } from "drizzle-orm";
import crypto from "crypto";

// ============================================
// Helper Functions
// ============================================

/**
 * Generate unique token for iCal export
 */
function generateToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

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
 * Generate iCal content from bookings
 */
function generateIcalContent(
  bookingsList: Array<{
    id: number;
    serviceTitle: string;
    startDate: number;
    endDate: number;
    status: string;
    customerName?: string;
  }>,
  calendarName: string
): string {
  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hour = String(date.getHours()).padStart(2, "0");
    const minute = String(date.getMinutes()).padStart(2, "0");
    const second = String(date.getSeconds()).padStart(2, "0");
    return `${year}${month}${day}T${hour}${minute}${second}`;
  };

  const now = formatDate(Date.now());
  
  let ical = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Mahfal Events//Booking Calendar//AR
CALSCALE:GREGORIAN
METHOD:PUBLISH
X-WR-CALNAME:${calendarName}
X-WR-TIMEZONE:Asia/Riyadh
`;

  for (const booking of bookingsList) {
    const uid = `booking-${booking.id}@mahfal.events`;
    const summary = booking.customerName 
      ? `${booking.serviceTitle} - ${booking.customerName}`
      : `${booking.serviceTitle} (محجوز)`;
    
    ical += `BEGIN:VEVENT
UID:${uid}
DTSTAMP:${now}
DTSTART:${formatDate(booking.startDate)}
DTEND:${formatDate(booking.endDate)}
SUMMARY:${summary}
STATUS:${booking.status === "confirmed" ? "CONFIRMED" : "TENTATIVE"}
END:VEVENT
`;
  }

  ical += "END:VCALENDAR";
  return ical;
}

// ============================================
// iCal Router
// ============================================

export const icalRouter = router({
  // ============================================
  // Export Functions
  // ============================================
  
  /**
   * Get or create export token for vendor
   */
  getExportToken: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      // Check if token already exists
      const existingToken = await db
        .select()
        .from(icalExportTokens)
        .where(
          and(
            eq(icalExportTokens.userId, ctx.user.id),
            input.serviceId 
              ? eq(icalExportTokens.serviceId, input.serviceId)
              : sql`${icalExportTokens.serviceId} IS NULL`
          )
        )
        .limit(1);
      
      if (existingToken.length > 0 && existingToken[0].isActive) {
        return { token: existingToken[0].token };
      }
      
      // Create new token
      const token = generateToken();
      await db.insert(icalExportTokens).values({
        userId: ctx.user.id,
        serviceId: input.serviceId || null,
        token,
        isActive: true,
      });
      
      return { token };
    }),
  
  /**
   * Regenerate export token
   */
  regenerateExportToken: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      // Deactivate old tokens
      await db
        .update(icalExportTokens)
        .set({ isActive: false })
        .where(
          and(
            eq(icalExportTokens.userId, ctx.user.id),
            input.serviceId 
              ? eq(icalExportTokens.serviceId, input.serviceId)
              : sql`${icalExportTokens.serviceId} IS NULL`
          )
        );
      
      // Create new token
      const token = generateToken();
      await db.insert(icalExportTokens).values({
        userId: ctx.user.id,
        serviceId: input.serviceId || null,
        token,
        isActive: true,
      });
      
      return { token };
    }),

  // ============================================
  // Import Functions
  // ============================================
  
  /**
   * Add iCal feed for import
   */
  addFeed: protectedProcedure
    .input(z.object({
      name: z.string().min(1).max(100),
      feedUrl: z.string().url(),
      serviceId: zLocalizedNumber().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      // Verify service belongs to user if specified
      if (input.serviceId) {
        const service = await db
          .select()
          .from(services)
          .where(eq(services.id, input.serviceId))
          .limit(1);
        
        if (service.length === 0 || service[0].userId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "لا يمكنك إضافة رابط لخدمة لا تملكها",
          });
        }
      }
      
      await db.insert(icalFeeds).values({
        userId: ctx.user.id,
        serviceId: input.serviceId || null,
        name: input.name,
        feedUrl: input.feedUrl,
        isActive: true,
      });
      
      return { success: true };
    }),
  
  /**
   * List vendor's iCal feeds
   */
  listFeeds: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    
    const feeds = await db
      .select({
        id: icalFeeds.id,
        name: icalFeeds.name,
        feedUrl: icalFeeds.feedUrl,
        serviceId: icalFeeds.serviceId,
        isActive: icalFeeds.isActive,
        lastSyncAt: icalFeeds.lastSyncAt,
        lastSyncStatus: icalFeeds.lastSyncStatus,
        lastSyncError: icalFeeds.lastSyncError,
        syncCount: icalFeeds.syncCount,
        createdAt: icalFeeds.createdAt,
      })
      .from(icalFeeds)
      .where(eq(icalFeeds.userId, ctx.user.id))
      .orderBy(sql`${icalFeeds.createdAt} DESC`);
    
    return feeds;
  }),
  
  /**
   * Delete iCal feed
   */
  deleteFeed: protectedProcedure
    .input(z.object({
      feedId: zLocalizedNumber(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      // Verify feed belongs to user
      const feed = await db
        .select()
        .from(icalFeeds)
        .where(eq(icalFeeds.id, input.feedId))
        .limit(1);
      
      if (feed.length === 0 || feed[0].userId !== ctx.user.id) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "لا يمكنك حذف هذا الرابط",
        });
      }
      
      // Delete blocked dates from this feed
      await db
        .delete(icalBlockedDates)
        .where(eq(icalBlockedDates.feedId, input.feedId));
      
      // Delete feed
      await db
        .delete(icalFeeds)
        .where(eq(icalFeeds.id, input.feedId));
      
      return { success: true };
    }),
  
  /**
   * Sync single feed manually
   */
  syncFeed: protectedProcedure
    .input(z.object({
      feedId: zLocalizedNumber(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      // Get feed
      const feed = await db
        .select()
        .from(icalFeeds)
        .where(eq(icalFeeds.id, input.feedId))
        .limit(1);
      
      if (feed.length === 0 || feed[0].userId !== ctx.user.id) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "لا يمكنك مزامنة هذا الرابط",
        });
      }
      
      try {
        // Fetch iCal content
        const response = await fetch(feed[0].feedUrl);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        
        const content = await response.text();
        const events = parseIcalContent(content);
        
        // Get service ID (use feed's serviceId or get first service of user)
        let serviceId = feed[0].serviceId;
        if (!serviceId) {
          const userServices = await db
            .select({ id: services.id })
            .from(services)
            .where(eq(services.userId, ctx.user.id))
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
          .where(eq(icalBlockedDates.feedId, input.feedId));
        
        // Insert new blocked dates
        for (const event of events) {
          await db.insert(icalBlockedDates).values({
            feedId: input.feedId,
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
          .where(eq(icalFeeds.id, input.feedId));
        
        return { 
          success: true, 
          eventsCount: events.length,
          message: `تم مزامنة ${events.length} حجز`,
        };
      } catch (error: any) {
        // Update feed with error
        await db
          .update(icalFeeds)
          .set({
            lastSyncAt: new Date(),
            lastSyncStatus: "failed",
            lastSyncError: error.message,
          })
          .where(eq(icalFeeds.id, input.feedId));
        
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `فشل المزامنة: ${error.message}`,
        });
      }
    }),
  
  /**
   * Get blocked dates for a service
   */
  getBlockedDates: protectedProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      startDate: zLocalizedNumber().optional(),
      endDate: zLocalizedNumber().optional(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      
      let query = db
        .select({
          id: icalBlockedDates.id,
          feedId: icalBlockedDates.feedId,
          summary: icalBlockedDates.summary,
          startDate: icalBlockedDates.startDate,
          endDate: icalBlockedDates.endDate,
        })
        .from(icalBlockedDates)
        .where(
          and(
            eq(icalBlockedDates.serviceId, input.serviceId),
            eq(icalBlockedDates.isActive, true)
          )
        );
      
      const blockedDates = await query;
      return blockedDates;
    }),
  
  /**
   * Check if date range is available (considering external bookings)
   */
  checkAvailability: publicProcedure
    .input(z.object({
      serviceId: zLocalizedNumber(),
      startDate: zLocalizedNumber(),
      endDate: zLocalizedNumber(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return { available: true };
      
      // Check local bookings
      const localBookings = await db
        .select({ id: bookings.id })
        .from(bookings)
        .where(
          and(
            eq(bookings.serviceId, input.serviceId),
            eq(bookings.status, "confirmed"),
            or(
              and(
                lte(bookings.startDate, input.startDate),
                gte(bookings.endDate, input.startDate)
              ),
              and(
                lte(bookings.startDate, input.endDate),
                gte(bookings.endDate, input.endDate)
              ),
              and(
                gte(bookings.startDate, input.startDate),
                lte(bookings.endDate, input.endDate)
              )
            )
          )
        )
        .limit(1);
      
      if (localBookings.length > 0) {
        return { available: false, reason: "محجوز محلياً" };
      }
      
      // Check external blocked dates
      const externalBlocked = await db
        .select({ id: icalBlockedDates.id })
        .from(icalBlockedDates)
        .where(
          and(
            eq(icalBlockedDates.serviceId, input.serviceId),
            eq(icalBlockedDates.isActive, true),
            or(
              and(
                lte(icalBlockedDates.startDate, input.startDate),
                gte(icalBlockedDates.endDate, input.startDate)
              ),
              and(
                lte(icalBlockedDates.startDate, input.endDate),
                gte(icalBlockedDates.endDate, input.endDate)
              ),
              and(
                gte(icalBlockedDates.startDate, input.startDate),
                lte(icalBlockedDates.endDate, input.endDate)
              )
            )
          )
        )
        .limit(1);
      
      if (externalBlocked.length > 0) {
        return { available: false, reason: "محجوز من منصة خارجية" };
      }
      
      return { available: true };
    }),
});

// ============================================
// Public iCal Export Endpoint (for external access)
// ============================================

export async function handleIcalExport(token: string): Promise<string | null> {
  const db = await getDb();
  if (!db) return null;
  
  // Get token info
  const tokenInfo = await db
    .select()
    .from(icalExportTokens)
    .where(
      and(
        eq(icalExportTokens.token, token),
        eq(icalExportTokens.isActive, true)
      )
    )
    .limit(1);
  
  if (tokenInfo.length === 0) {
    return null;
  }
  
  const { userId, serviceId } = tokenInfo[0];
  
  // Update access stats
  await db
    .update(icalExportTokens)
    .set({
      accessCount: sql`${icalExportTokens.accessCount} + 1`,
      lastAccessAt: new Date(),
    })
    .where(eq(icalExportTokens.token, token));
  
  // Get bookings
  let bookingsQuery = db
    .select({
      id: bookings.id,
      serviceTitle: services.title,
      startDate: bookings.startDate,
      endDate: bookings.endDate,
      status: bookings.status,
    })
    .from(bookings)
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .where(
      and(
        eq(services.userId, userId),
        eq(bookings.status, "confirmed"),
        serviceId ? eq(bookings.serviceId, serviceId) : sql`1=1`
      )
    );
  
  const bookingsList = await bookingsQuery;
  
  // Get vendor name for calendar
  const calendarName = serviceId 
    ? `محفل - حجوزات الخدمة`
    : `محفل - جميع الحجوزات`;
  
  return generateIcalContent(bookingsList, calendarName);
}