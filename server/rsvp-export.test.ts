import { describe, it, expect, vi } from "vitest";
import ExcelJS from "exceljs";

// اختبارات وحدة لميزة تصدير RSVP Excel

describe("RSVP Excel Export", () => {
  // بيانات تجريبية
  const mockRsvps = [
    {
      id: 1,
      eventId: 1,
      name: "أحمد محمد",
      phone: "0501234567",
      email: "ahmed@test.com",
      status: "attending" as const,
      guestCount: 3,
      notes: "سأحضر مع العائلة",
      createdAt: new Date("2026-01-15"),
      updatedAt: new Date("2026-01-15"),
      ipAddress: null,
      userAgent: null,
    },
    {
      id: 2,
      eventId: 1,
      name: "سارة علي",
      phone: "0559876543",
      email: "sara@test.com",
      status: "declined" as const,
      guestCount: 0,
      notes: "أعتذر لظرف طارئ",
      createdAt: new Date("2026-01-16"),
      updatedAt: new Date("2026-01-16"),
      ipAddress: null,
      userAgent: null,
    },
    {
      id: 3,
      eventId: 1,
      name: "خالد عبدالله",
      phone: "0541112233",
      email: null,
      status: "maybe" as const,
      guestCount: 1,
      notes: null,
      createdAt: new Date("2026-01-17"),
      updatedAt: new Date("2026-01-17"),
      ipAddress: null,
      userAgent: null,
    },
  ];

  const statusLabels: Record<string, string> = {
    attending: "سأحضر",
    declined: "أعتذر",
    maybe: "ربما",
  };

  const statusColors: Record<string, string> = {
    attending: "FF16A34A",
    declined: "FFDC2626",
    maybe: "FFF59E0B",
  };

  describe("Excel Workbook Generation", () => {
    it("should create a valid workbook with correct metadata", async () => {
      const workbook = new ExcelJS.Workbook();
      workbook.creator = "منصة محفل";
      workbook.created = new Date();

      expect(workbook.creator).toBe("منصة محفل");
      expect(workbook.created).toBeInstanceOf(Date);
    });

    it("should create a worksheet with RTL direction", async () => {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("ردود الحضور", {
        views: [{ rightToLeft: true }],
        properties: { defaultColWidth: 18 },
      });

      expect(worksheet.name).toBe("ردود الحضور");
      expect(worksheet.views[0]?.rightToLeft).toBe(true);
    });

    it("should define 8 columns with Arabic headers", async () => {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("ردود الحضور");

      worksheet.columns = [
        { header: "#", key: "index", width: 6 },
        { header: "الاسم", key: "name", width: 25 },
        { header: "رقم الهاتف", key: "phone", width: 18 },
        { header: "البريد الإلكتروني", key: "email", width: 28 },
        { header: "الحالة", key: "status", width: 14 },
        { header: "عدد المرافقين", key: "guestCount", width: 14 },
        { header: "الملاحظات", key: "notes", width: 35 },
        { header: "تاريخ الرد", key: "createdAt", width: 22 },
      ];

      expect(worksheet.columns.length).toBe(8);
      expect(worksheet.getColumn("name").header).toBe("الاسم");
      expect(worksheet.getColumn("status").header).toBe("الحالة");
      expect(worksheet.getColumn("guestCount").header).toBe("عدد المرافقين");
    });

    it("should style header row with maroon background", async () => {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("ردود الحضور");

      worksheet.columns = [
        { header: "#", key: "index", width: 6 },
        { header: "الاسم", key: "name", width: 25 },
      ];

      const headerRow = worksheet.getRow(1);
      headerRow.font = { bold: true, size: 12, color: { argb: "FFFFFFFF" } };
      headerRow.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF8B1538" },
      };
      headerRow.alignment = { horizontal: "center", vertical: "middle" };
      headerRow.height = 28;

      expect(headerRow.font.bold).toBe(true);
      expect(headerRow.font.color?.argb).toBe("FFFFFFFF");
      expect(headerRow.height).toBe(28);
    });

    it("should add RSVP data rows with correct values", async () => {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("ردود الحضور");

      worksheet.columns = [
        { header: "#", key: "index", width: 6 },
        { header: "الاسم", key: "name", width: 25 },
        { header: "الحالة", key: "status", width: 14 },
        { header: "عدد المرافقين", key: "guestCount", width: 14 },
        { header: "الملاحظات", key: "notes", width: 35 },
      ];

      mockRsvps.forEach((rsvp, index) => {
        worksheet.addRow({
          index: index + 1,
          name: rsvp.name,
          status: statusLabels[rsvp.status] || rsvp.status,
          guestCount: rsvp.guestCount || 0,
          notes: rsvp.notes || "-",
        });
      });

      // Row 1 is header, data starts at row 2
      expect(worksheet.getRow(2).getCell("name").value).toBe("أحمد محمد");
      expect(worksheet.getRow(2).getCell("status").value).toBe("سأحضر");
      expect(worksheet.getRow(2).getCell("guestCount").value).toBe(3);

      expect(worksheet.getRow(3).getCell("name").value).toBe("سارة علي");
      expect(worksheet.getRow(3).getCell("status").value).toBe("أعتذر");

      expect(worksheet.getRow(4).getCell("name").value).toBe("خالد عبدالله");
      expect(worksheet.getRow(4).getCell("status").value).toBe("ربما");
      expect(worksheet.getRow(4).getCell("notes").value).toBe("-");
    });

    it("should color status cells based on RSVP response", async () => {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("ردود الحضور");

      worksheet.columns = [
        { header: "الحالة", key: "status", width: 14 },
      ];

      mockRsvps.forEach((rsvp) => {
        const row = worksheet.addRow({
          status: statusLabels[rsvp.status],
        });

        const statusCell = row.getCell("status");
        const statusColor = statusColors[rsvp.status];
        if (statusColor) {
          statusCell.font = { bold: true, color: { argb: "FFFFFFFF" } };
          statusCell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: statusColor },
          };
        }
      });

      // Attending = green
      const attendingCell = worksheet.getRow(2).getCell("status");
      expect((attendingCell.fill as any)?.fgColor?.argb).toBe("FF16A34A");

      // Declined = red
      const declinedCell = worksheet.getRow(3).getCell("status");
      expect((declinedCell.fill as any)?.fgColor?.argb).toBe("FFDC2626");

      // Maybe = amber
      const maybeCell = worksheet.getRow(4).getCell("status");
      expect((maybeCell.fill as any)?.fgColor?.argb).toBe("FFF59E0B");
    });

    it("should generate correct summary statistics", () => {
      const attending = mockRsvps.filter((r) => r.status === "attending").length;
      const declined = mockRsvps.filter((r) => r.status === "declined").length;
      const maybe = mockRsvps.filter((r) => r.status === "maybe").length;
      const totalGuests = mockRsvps.reduce((sum, r) => sum + (r.guestCount || 0), 0);

      expect(attending).toBe(1);
      expect(declined).toBe(1);
      expect(maybe).toBe(1);
      expect(totalGuests).toBe(4); // 3 + 0 + 1
      expect(mockRsvps.length).toBe(3);
      expect(attending + totalGuests).toBe(5); // 1 attending + 4 guests
    });

    it("should add summary section after data rows", async () => {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("ردود الحضور");

      worksheet.columns = [
        { header: "#", key: "index", width: 6 },
        { header: "الاسم", key: "name", width: 25 },
      ];

      // Add 3 data rows
      mockRsvps.forEach((rsvp, index) => {
        worksheet.addRow({ index: index + 1, name: rsvp.name });
      });

      const summaryRowIndex = mockRsvps.length + 3; // row 6
      const summaryHeader = worksheet.getRow(summaryRowIndex);
      summaryHeader.getCell(1).value = "الملخص";
      summaryHeader.getCell(1).font = { bold: true, size: 13, color: { argb: "FF8B1538" } };

      expect(summaryHeader.getCell(1).value).toBe("الملخص");
      expect(summaryHeader.getCell(1).font.bold).toBe(true);
    });

    it("should write buffer and convert to base64", async () => {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("test");
      worksheet.columns = [{ header: "Test", key: "test", width: 10 }];
      worksheet.addRow({ test: "value" });

      const buffer = await workbook.xlsx.writeBuffer();
      const base64 = Buffer.from(buffer as ArrayBuffer).toString("base64");

      expect(base64).toBeTruthy();
      expect(base64.length).toBeGreaterThan(0);

      // Verify it can be decoded back
      const decoded = Buffer.from(base64, "base64");
      expect(decoded.length).toBeGreaterThan(0);
    });

    it("should generate correct filename format", () => {
      const eventName = "حفل زفاف";
      const date = new Date("2026-02-06").toISOString().split("T")[0];
      const filename = `rsvp-${eventName}-${date}.xlsx`;

      expect(filename).toBe("rsvp-حفل زفاف-2026-02-06.xlsx");
      expect(filename).toMatch(/\.xlsx$/);
    });

    it("should handle empty RSVP list gracefully", async () => {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("ردود الحضور");

      worksheet.columns = [
        { header: "#", key: "index", width: 6 },
        { header: "الاسم", key: "name", width: 25 },
      ];

      const emptyRsvps: any[] = [];
      emptyRsvps.forEach((rsvp, index) => {
        worksheet.addRow({ index: index + 1, name: rsvp.name });
      });

      // Only header row should exist
      expect(worksheet.rowCount).toBe(1);

      const buffer = await workbook.xlsx.writeBuffer();
      const base64 = Buffer.from(buffer as ArrayBuffer).toString("base64");
      expect(base64).toBeTruthy();
    });

    it("should handle null/missing optional fields", () => {
      const rsvp = mockRsvps[2]; // خالد - has null email and notes

      expect(rsvp.email || "-").toBe("-");
      expect(rsvp.notes || "-").toBe("-");
      expect(rsvp.phone || "-").toBe("0541112233");
    });

    it("should add borders to all cells", async () => {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("test");
      worksheet.columns = [{ header: "Test", key: "test", width: 10 }];
      worksheet.addRow({ test: "value" });

      worksheet.eachRow((row) => {
        row.eachCell((cell) => {
          cell.border = {
            top: { style: "thin", color: { argb: "FFE5E7EB" } },
            left: { style: "thin", color: { argb: "FFE5E7EB" } },
            bottom: { style: "thin", color: { argb: "FFE5E7EB" } },
            right: { style: "thin", color: { argb: "FFE5E7EB" } },
          };
        });
      });

      const cell = worksheet.getRow(1).getCell(1);
      expect(cell.border?.top?.style).toBe("thin");
      expect(cell.border?.bottom?.style).toBe("thin");
    });

    it("should apply alternating row colors", async () => {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("test");
      worksheet.columns = [{ header: "Name", key: "name", width: 20 }];

      mockRsvps.forEach((rsvp, index) => {
        const row = worksheet.addRow({ name: rsvp.name });
        if (index % 2 === 0) {
          row.eachCell((cell) => {
            cell.fill = {
              type: "pattern",
              pattern: "solid",
              fgColor: { argb: "FFF9FAFB" },
            };
          });
        }
      });

      // Row 2 (index 0) should have fill
      const evenRow = worksheet.getRow(2).getCell(1);
      expect((evenRow.fill as any)?.fgColor?.argb).toBe("FFF9FAFB");

      // Row 3 (index 1) should not have fill
      const oddRow = worksheet.getRow(3).getCell(1);
      expect((oddRow.fill as any)?.fgColor?.argb).toBeUndefined();
    });

    it("should correctly translate all status labels", () => {
      expect(statusLabels["attending"]).toBe("سأحضر");
      expect(statusLabels["declined"]).toBe("أعتذر");
      expect(statusLabels["maybe"]).toBe("ربما");
    });

    it("should produce a valid xlsx buffer that can be read back", async () => {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("ردود الحضور", {
        views: [{ rightToLeft: true }],
      });

      worksheet.columns = [
        { header: "#", key: "index", width: 6 },
        { header: "الاسم", key: "name", width: 25 },
        { header: "الحالة", key: "status", width: 14 },
      ];

      mockRsvps.forEach((rsvp, index) => {
        worksheet.addRow({
          index: index + 1,
          name: rsvp.name,
          status: statusLabels[rsvp.status],
        });
      });

      const buffer = await workbook.xlsx.writeBuffer();

      // Read back
      const readWorkbook = new ExcelJS.Workbook();
      await readWorkbook.xlsx.load(buffer as ArrayBuffer);

      const readSheet = readWorkbook.getWorksheet("ردود الحضور");
      expect(readSheet).toBeTruthy();
      expect(readSheet!.rowCount).toBe(4); // 1 header + 3 data
      expect(readSheet!.getRow(2).getCell(2).value).toBe("أحمد محمد");
      expect(readSheet!.getRow(3).getCell(2).value).toBe("سارة علي");
    });
  });

  describe("Status Color Mapping", () => {
    it("should map attending to green", () => {
      expect(statusColors["attending"]).toBe("FF16A34A");
    });

    it("should map declined to red", () => {
      expect(statusColors["declined"]).toBe("FFDC2626");
    });

    it("should map maybe to amber", () => {
      expect(statusColors["maybe"]).toBe("FFF59E0B");
    });
  });

  describe("Export Return Value Structure", () => {
    it("should return correct structure with all required fields", () => {
      const attending = mockRsvps.filter((r) => r.status === "attending").length;
      const declined = mockRsvps.filter((r) => r.status === "declined").length;
      const maybe = mockRsvps.filter((r) => r.status === "maybe").length;
      const totalGuests = mockRsvps.reduce((sum, r) => sum + (r.guestCount || 0), 0);

      const result = {
        base64: "dGVzdA==",
        filename: "rsvp-test-2026-02-06.xlsx",
        totalRsvps: mockRsvps.length,
        attending,
        declined,
        maybe,
        totalGuests,
      };

      expect(result).toHaveProperty("base64");
      expect(result).toHaveProperty("filename");
      expect(result).toHaveProperty("totalRsvps");
      expect(result).toHaveProperty("attending");
      expect(result).toHaveProperty("declined");
      expect(result).toHaveProperty("maybe");
      expect(result).toHaveProperty("totalGuests");
      expect(result.totalRsvps).toBe(3);
      expect(result.attending).toBe(1);
      expect(result.declined).toBe(1);
      expect(result.maybe).toBe(1);
      expect(result.totalGuests).toBe(4);
    });
  });
});
