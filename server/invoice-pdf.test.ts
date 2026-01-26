/**
 * اختبارات نظام تصدير الفاتورة PDF - منصة محفل
 */

import { describe, it, expect } from "vitest";
import { generateInvoiceHTML, InvoiceData } from "./invoice-pdf";

describe("نظام تصدير الفاتورة PDF", () => {
  // بيانات فاتورة تجريبية
  const sampleInvoiceData: InvoiceData = {
    invoiceNumber: "INV-2026-00001",
    issueDate: new Date("2026-01-26"),
    dueDate: new Date("2026-02-26"),
    
    customerName: "أحمد محمد",
    customerPhone: "0501234567",
    customerEmail: "ahmed@example.com",
    
    vendorName: "قاعة الفرح",
    vendorPhone: "0509876543",
    vendorEmail: "info@alfarah.com",
    vendorAddress: "الرياض، حي النخيل",
    vendorLogo: null,
    
    serviceName: "قاعة أفراح فاخرة",
    serviceDescription: "قاعة مجهزة بالكامل تتسع لـ 500 شخص",
    eventDate: Date.now() + 7 * 24 * 60 * 60 * 1000,
    
    subtotal: 10000,
    taxRate: 15,
    taxAmount: 1500,
    discount: 500,
    total: 11000,
    paidAmount: 5000,
    remainingAmount: 6000,
    
    paymentStatus: "partial",
    
    qrData: JSON.stringify({ invoiceNumber: "INV-2026-00001", total: 11000 }),
  };

  describe("generateInvoiceHTML", () => {
    it("يجب أن يولد HTML صالح", () => {
      const html = generateInvoiceHTML(sampleInvoiceData);
      
      expect(html).toBeDefined();
      expect(html).toContain("<!DOCTYPE html>");
      expect(html).toContain("</html>");
    });

    it("يجب أن يتضمن رقم الفاتورة", () => {
      const html = generateInvoiceHTML(sampleInvoiceData);
      
      expect(html).toContain("INV-2026-00001");
    });

    it("يجب أن يتضمن اسم العميل", () => {
      const html = generateInvoiceHTML(sampleInvoiceData);
      
      expect(html).toContain("أحمد محمد");
    });

    it("يجب أن يتضمن اسم المورد", () => {
      const html = generateInvoiceHTML(sampleInvoiceData);
      
      expect(html).toContain("قاعة الفرح");
    });

    it("يجب أن يتضمن اسم الخدمة", () => {
      const html = generateInvoiceHTML(sampleInvoiceData);
      
      expect(html).toContain("قاعة أفراح فاخرة");
    });

    it("يجب أن يتضمن المبالغ المالية", () => {
      const html = generateInvoiceHTML(sampleInvoiceData);
      
      // التحقق من وجود المبالغ (بالتنسيق العربي)
      expect(html).toContain("ر.س");
    });

    it("يجب أن يتضمن حالة الدفع", () => {
      const html = generateInvoiceHTML(sampleInvoiceData);
      
      expect(html).toContain("مدفوعة جزئياً");
    });

    it("يجب أن يتضمن معلومات الاتصال", () => {
      const html = generateInvoiceHTML(sampleInvoiceData);
      
      expect(html).toContain("0501234567");
      expect(html).toContain("ahmed@example.com");
    });

    it("يجب أن يتضمن عنوان المورد", () => {
      const html = generateInvoiceHTML(sampleInvoiceData);
      
      expect(html).toContain("الرياض، حي النخيل");
    });

    it("يجب أن يتضمن الخصم إذا وجد", () => {
      const html = generateInvoiceHTML(sampleInvoiceData);
      
      expect(html).toContain("الخصم");
    });

    it("يجب أن يتضمن المتبقي إذا كان الدفع جزئي", () => {
      const html = generateInvoiceHTML(sampleInvoiceData);
      
      expect(html).toContain("المتبقي");
    });

    it("يجب أن يكون HTML متوافق مع RTL", () => {
      const html = generateInvoiceHTML(sampleInvoiceData);
      
      expect(html).toContain('dir="rtl"');
      expect(html).toContain('lang="ar"');
    });

    it("يجب أن يتضمن أنماط CSS للطباعة", () => {
      const html = generateInvoiceHTML(sampleInvoiceData);
      
      expect(html).toContain("@media print");
    });
  });

  describe("حالات الدفع المختلفة", () => {
    it("يجب أن يعرض 'بانتظار الدفع' للفواتير المعلقة", () => {
      const pendingInvoice = { ...sampleInvoiceData, paymentStatus: "pending" };
      const html = generateInvoiceHTML(pendingInvoice);
      
      expect(html).toContain("بانتظار الدفع");
    });

    it("يجب أن يعرض 'مدفوعة' للفواتير المدفوعة", () => {
      const paidInvoice = { ...sampleInvoiceData, paymentStatus: "paid" };
      const html = generateInvoiceHTML(paidInvoice);
      
      expect(html).toContain("مدفوعة");
    });

    it("يجب أن يعرض 'ملغاة' للفواتير الملغاة", () => {
      const cancelledInvoice = { ...sampleInvoiceData, paymentStatus: "cancelled" };
      const html = generateInvoiceHTML(cancelledInvoice);
      
      expect(html).toContain("ملغاة");
    });
  });

  describe("حالات بدون بيانات اختيارية", () => {
    it("يجب أن يعمل بدون بريد إلكتروني للعميل", () => {
      const noEmailInvoice = { ...sampleInvoiceData, customerEmail: null };
      const html = generateInvoiceHTML(noEmailInvoice);
      
      expect(html).toBeDefined();
      expect(html).toContain("أحمد محمد");
    });

    it("يجب أن يعمل بدون عنوان المورد", () => {
      const noAddressInvoice = { ...sampleInvoiceData, vendorAddress: null };
      const html = generateInvoiceHTML(noAddressInvoice);
      
      expect(html).toBeDefined();
      expect(html).toContain("قاعة الفرح");
    });

    it("يجب أن يعمل بدون خصم", () => {
      const noDiscountInvoice = { ...sampleInvoiceData, discount: 0 };
      const html = generateInvoiceHTML(noDiscountInvoice);
      
      expect(html).toBeDefined();
      // لا يجب أن يظهر قسم الخصم
      expect(html).not.toContain("- 0");
    });
  });
});
