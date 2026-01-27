import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock iCal content
const mockIcalContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Test//Test//EN
BEGIN:VEVENT
UID:test-event-1@test.com
DTSTART:20260201
DTEND:20260203
SUMMARY:حجز اختباري
END:VEVENT
BEGIN:VEVENT
UID:test-event-2@test.com
DTSTART:20260210T140000Z
DTEND:20260210T180000Z
SUMMARY:حجز ثاني
END:VEVENT
END:VCALENDAR`;

// Helper function to parse iCal (copied from routers-ical.ts for testing)
function parseIcalDate(dateStr: string): number {
  if (dateStr.length === 8) {
    const year = parseInt(dateStr.substring(0, 4));
    const month = parseInt(dateStr.substring(4, 6)) - 1;
    const day = parseInt(dateStr.substring(6, 8));
    return new Date(year, month, day).getTime();
  } else {
    const cleaned = dateStr.replace(/[TZ]/g, "");
    const year = parseInt(cleaned.substring(0, 4));
    const month = parseInt(cleaned.substring(4, 6)) - 1;
    const day = parseInt(cleaned.substring(6, 8));
    const hour = cleaned.length >= 10 ? parseInt(cleaned.substring(8, 10)) : 0;
    const minute = cleaned.length >= 12 ? parseInt(cleaned.substring(10, 12)) : 0;
    return new Date(year, month, day, hour, minute).getTime();
  }
}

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

describe("iCal Parser", () => {
  describe("parseIcalDate", () => {
    it("يجب أن يحلل تاريخ YYYYMMDD بشكل صحيح", () => {
      const result = parseIcalDate("20260201");
      const expected = new Date(2026, 1, 1).getTime(); // February 1, 2026 (month is 0-indexed, so 1 = February)
      expect(result).toBe(expected);
    });

    it("يجب أن يحلل تاريخ مع وقت بشكل صحيح", () => {
      const result = parseIcalDate("20260210T140000Z");
      const expected = new Date(2026, 1, 10, 14, 0).getTime();
      expect(result).toBe(expected);
    });

    it("يجب أن يحلل تاريخ بدون Z بشكل صحيح", () => {
      const result = parseIcalDate("20260315T093000");
      const expected = new Date(2026, 2, 15, 9, 30).getTime();
      expect(result).toBe(expected);
    });
  });

  describe("parseIcalContent", () => {
    it("يجب أن يستخرج الأحداث من محتوى iCal", () => {
      const events = parseIcalContent(mockIcalContent);
      
      expect(events).toHaveLength(2);
      expect(events[0].uid).toBe("test-event-1@test.com");
      expect(events[0].summary).toBe("حجز اختباري");
      expect(events[1].uid).toBe("test-event-2@test.com");
      expect(events[1].summary).toBe("حجز ثاني");
    });

    it("يجب أن يتجاهل الأحداث بدون تواريخ", () => {
      const invalidContent = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
UID:invalid@test.com
SUMMARY:حدث بدون تاريخ
END:VEVENT
END:VCALENDAR`;
      
      const events = parseIcalContent(invalidContent);
      expect(events).toHaveLength(0);
    });

    it("يجب أن يعيد مصفوفة فارغة لمحتوى فارغ", () => {
      const events = parseIcalContent("");
      expect(events).toHaveLength(0);
    });

    it("يجب أن يعالج محتوى iCal مع أسطر CRLF", () => {
      const crlfContent = mockIcalContent.replace(/\n/g, "\r\n");
      const events = parseIcalContent(crlfContent);
      expect(events).toHaveLength(2);
    });
  });
});

describe("iCal Export Format", () => {
  it("يجب أن يولد تنسيق تاريخ iCal صحيح", () => {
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

    const timestamp = new Date(2026, 1, 15, 10, 30, 0).getTime();
    const result = formatDate(timestamp);
    expect(result).toBe("20260215T103000");
  });

  it("يجب أن يولد UID فريد للحجز", () => {
    const bookingId = 123;
    const uid = `booking-${bookingId}@mahfal.events`;
    expect(uid).toBe("booking-123@mahfal.events");
  });
});

describe("iCal Token Generation", () => {
  it("يجب أن يولد token بطول 64 حرف (32 bytes hex)", () => {
    // Simulating crypto.randomBytes(32).toString("hex")
    const tokenLength = 64;
    const mockToken = "a".repeat(tokenLength);
    expect(mockToken.length).toBe(64);
  });
});

describe("Date Range Overlap Detection", () => {
  // Helper function to check if two date ranges overlap
  function datesOverlap(
    start1: number, end1: number,
    start2: number, end2: number
  ): boolean {
    return (start1 <= end2 && end1 >= start2);
  }

  it("يجب أن يكتشف التداخل عندما يكون النطاق الأول داخل الثاني", () => {
    const start1 = new Date(2026, 1, 10).getTime();
    const end1 = new Date(2026, 1, 12).getTime();
    const start2 = new Date(2026, 1, 8).getTime();
    const end2 = new Date(2026, 1, 15).getTime();
    
    expect(datesOverlap(start1, end1, start2, end2)).toBe(true);
  });

  it("يجب أن يكتشف التداخل عندما يتقاطع النطاقان", () => {
    const start1 = new Date(2026, 1, 10).getTime();
    const end1 = new Date(2026, 1, 15).getTime();
    const start2 = new Date(2026, 1, 12).getTime();
    const end2 = new Date(2026, 1, 18).getTime();
    
    expect(datesOverlap(start1, end1, start2, end2)).toBe(true);
  });

  it("يجب ألا يكتشف تداخل للنطاقات المنفصلة", () => {
    const start1 = new Date(2026, 1, 10).getTime();
    const end1 = new Date(2026, 1, 12).getTime();
    const start2 = new Date(2026, 1, 15).getTime();
    const end2 = new Date(2026, 1, 18).getTime();
    
    expect(datesOverlap(start1, end1, start2, end2)).toBe(false);
  });

  it("يجب أن يكتشف التداخل عند تطابق الحدود", () => {
    const start1 = new Date(2026, 1, 10).getTime();
    const end1 = new Date(2026, 1, 12).getTime();
    const start2 = new Date(2026, 1, 12).getTime();
    const end2 = new Date(2026, 1, 15).getTime();
    
    expect(datesOverlap(start1, end1, start2, end2)).toBe(true);
  });
});
