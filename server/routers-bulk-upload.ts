import { zLocalizedInt, zLocalizedNumber } from "./_core/localeNumbers";
/**
 * Bulk Upload Router - نظام رفع البيانات الجماعي للمورد
 * يسمح للمورد بتنزيل قالب، تعبئته، ورفعه للنظام
 */
import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { services, facilities } from "../drizzle/schema";
import { eq } from "drizzle-orm";

// ===== Types =====
interface ValidationError {
  row: number;
  field: string;
  value: any;
  error: string;
}

interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  validRows: any[];
}

// ===== Helper Functions =====

/**
 * توليد قالب CSV للخدمات
 */
function generateServicesTemplate(): string {
  const headers = [
    "اسم الخدمة*",
    "الوصف*",
    "السعر (ريال)*",
    "نوع السعر (fixed/hourly/daily)*",
    "الفئة*",
    "المدة (بالساعات)",
    "الحد الأقصى للضيوف",
    "متاح للحجز (yes/no)*"
  ];
  
  const exampleRow = [
    "قاعة أفراح فاخرة",
    "قاعة واسعة تتسع لـ 500 ضيف مع تجهيزات كاملة",
    "15000",
    "daily",
    "قاعات",
    "8",
    "500",
    "yes"
  ];
  
  return headers.join(",") + "\n" + exampleRow.join(",");
}

/**
 * التحقق من صحة بيانات الخدمات
 */
function validateServicesData(rows: any[]): ValidationResult {
  const errors: ValidationError[] = [];
  const validRows: any[] = [];
  
  const validPriceTypes = ["fixed", "hourly", "daily"];
  const validCategories = ["قاعات", "تصوير", "تنسيق", "كوش", "حلويات", "أخرى"];
  
  rows.forEach((row, index) => {
    const rowNumber = index + 2; // +2 لأن الصف الأول headers
    const rowErrors: ValidationError[] = [];
    
    // التحقق من الحقول المطلوبة
    if (!row["اسم الخدمة*"] || row["اسم الخدمة*"].trim() === "") {
      rowErrors.push({
        row: rowNumber,
        field: "اسم الخدمة",
        value: row["اسم الخدمة*"],
        error: "الحقل مطلوب ولا يمكن أن يكون فارغاً"
      });
    }
    
    if (!row["الوصف*"] || row["الوصف*"].trim() === "") {
      rowErrors.push({
        row: rowNumber,
        field: "الوصف",
        value: row["الوصف*"],
        error: "الحقل مطلوب ولا يمكن أن يكون فارغاً"
      });
    }
    
    // التحقق من السعر
    const price = parseFloat(row["السعر (ريال)*"]);
    if (isNaN(price) || price <= 0) {
      rowErrors.push({
        row: rowNumber,
        field: "السعر",
        value: row["السعر (ريال)*"],
        error: "يجب أن يكون رقماً موجباً"
      });
    }
    
    // التحقق من نوع السعر
    if (!validPriceTypes.includes(row["نوع السعر (fixed/hourly/daily)*"])) {
      rowErrors.push({
        row: rowNumber,
        field: "نوع السعر",
        value: row["نوع السعر (fixed/hourly/daily)*"],
        error: `يجب أن يكون أحد القيم التالية: ${validPriceTypes.join(", ")}`
      });
    }
    
    // التحقق من الفئة
    if (!validCategories.includes(row["الفئة*"])) {
      rowErrors.push({
        row: rowNumber,
        field: "الفئة",
        value: row["الفئة*"],
        error: `يجب أن تكون أحد القيم التالية: ${validCategories.join(", ")}`
      });
    }
    
    // التحقق من المدة (اختياري)
    if (row["المدة (بالساعات)"] && row["المدة (بالساعات)"] !== "") {
      const duration = parseFloat(row["المدة (بالساعات)"]);
      if (isNaN(duration) || duration <= 0) {
        rowErrors.push({
          row: rowNumber,
          field: "المدة",
          value: row["المدة (بالساعات)"],
          error: "يجب أن يكون رقماً موجباً"
        });
      }
    }
    
    // التحقق من الحد الأقصى للضيوف (اختياري)
    if (row["الحد الأقصى للضيوف"] && row["الحد الأقصى للضيوف"] !== "") {
      const maxGuests = parseInt(row["الحد الأقصى للضيوف"]);
      if (isNaN(maxGuests) || maxGuests <= 0) {
        rowErrors.push({
          row: rowNumber,
          field: "الحد الأقصى للضيوف",
          value: row["الحد الأقصى للضيوف"],
          error: "يجب أن يكون رقماً صحيحاً موجباً"
        });
      }
    }
    
    // التحقق من متاح للحجز
    const available = row["متاح للحجز (yes/no)*"]?.toLowerCase();
    if (!["yes", "no"].includes(available)) {
      rowErrors.push({
        row: rowNumber,
        field: "متاح للحجز",
        value: row["متاح للحجز (yes/no)*"],
        error: "يجب أن يكون yes أو no"
      });
    }
    
    if (rowErrors.length > 0) {
      errors.push(...rowErrors);
    } else {
      validRows.push({
        name: row["اسم الخدمة*"].trim(),
        description: row["الوصف*"].trim(),
        price: price,
        priceType: row["نوع السعر (fixed/hourly/daily)*"],
        category: row["الفئة*"],
        duration: row["المدة (بالساعات)"] ? parseFloat(row["المدة (بالساعات)"]) : null,
        maxGuests: row["الحد الأقصى للضيوف"] ? parseInt(row["الحد الأقصى للضيوف)"]) : null,
        available: available === "yes"
      });
    }
  });
  
  return {
    valid: errors.length === 0,
    errors,
    validRows
  };
}

/**
 * تحويل CSV إلى مصفوفة من الكائنات
 */
function parseCSV(csvContent: string): any[] {
  const lines = csvContent.split("\n").filter(line => line.trim() !== "");
  if (lines.length < 2) return [];
  
  const headers = lines[0].split(",").map(h => h.trim());
  const rows: any[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(",").map(v => v.trim());
    const row: any = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || "";
    });
    rows.push(row);
  }
  
  return rows;
}

// ===== Router =====
export const bulkUploadRouter = router({
  /**
   * تنزيل قالب CSV للخدمات
   */
  downloadServicesTemplate: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      // التحقق من أن المستخدم مورد
      const [facility] = await db.select().from(facilities).where(eq(facilities.ownerId, ctx.user.id)).limit(1);
      
      if (!facility) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "يجب أن تكون مورداً لتنزيل القالب"
        });
      }
      
      const template = generateServicesTemplate();
      
      return {
        content: template,
        filename: `services_template_${facility.id}.csv`,
        facilityId: facility.id
      };
    }),
  
  /**
   * رفع ملف CSV والتحقق من البيانات
   */
  validateServicesUpload: protectedProcedure
    .input(z.object({
      csvContent: z.string(),
      facilityId: zLocalizedNumber()
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      // التحقق من ملكية المنشأة
      const [facility] = await db.select().from(facilities).where(eq(facilities.id, input.facilityId)).limit(1);
      
      if (!facility || facility.ownerId !== ctx.user.id) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "ليس لديك صلاحية لرفع بيانات لهذه المنشأة"
        });
      }
      
      // تحليل CSV
      const rows = parseCSV(input.csvContent);
      
      if (rows.length === 0) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "الملف فارغ أو لا يحتوي على بيانات صحيحة"
        });
      }
      
      // التحقق من البيانات
      const validationResult = validateServicesData(rows);
      
      return {
        valid: validationResult.valid,
        errors: validationResult.errors,
        totalRows: rows.length,
        validRows: validationResult.validRows.length,
        errorRows: validationResult.errors.length > 0 
          ? Array.from(new Set(validationResult.errors.map(e => e.row)))
          : []
      };
    }),
  
  /**
   * إدخال البيانات المعتمدة
   */
  importServices: protectedProcedure
    .input(z.object({
      csvContent: z.string(),
      facilityId: zLocalizedNumber()
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      
      // التحقق من ملكية المنشأة
      const [facility] = await db.select().from(facilities).where(eq(facilities.id, input.facilityId)).limit(1);
      
      if (!facility || facility.ownerId !== ctx.user.id) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "ليس لديك صلاحية لإدخال بيانات لهذه المنشأة"
        });
      }
      
      // تحليل والتحقق
      const rows = parseCSV(input.csvContent);
      const validationResult = validateServicesData(rows);
      
      // إذا كانت هناك أخطاء، لا نُدخل أي شيء
      if (!validationResult.valid) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "البيانات تحتوي على أخطاء. يرجى التحقق وإعادة الرفع.",
          cause: validationResult.errors
        });
      }
      
      // إدخال البيانات
      let insertedCount = 0;
      for (const row of validationResult.validRows) {
        await db.insert(services).values({
          facilityId: input.facilityId,
          userId: ctx.user.id,
          categoryId: 1, // سيتم تحديثه لاحقاً بناءً على category name
          title: row.name,
          description: row.description,
          supplierName: facility.name,
          supplierPhone: facility.phone || "",
          supplierEmail: facility.email || "",
          pricePerDay: row.price.toString(),
          location: facility.address || "",
          city: facility.city || "",
          capacity: row.maxGuests,
          isAvailable: row.available
        });
        insertedCount++;
      }
      
      return {
        success: true,
        insertedCount
      };
    })
});
