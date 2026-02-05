/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Contract Generator - مولد العقود الرقمية
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * يوفر وظائف توليد عقود PDF احترافية لاتفاقيات الدفع
 * - قالب عقد احترافي بتصميم عربي
 * - شروط وأحكام واضحة
 * - توقيعات رقمية للطرفين
 * - رمز QR للتحقق من العقد
 * - ختم زمني وتشفير
 */

import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import crypto from "crypto";
import { Readable } from "stream";

/**
 * بيانات العقد
 */
export interface ContractData {
  // معلومات الاتفاقية
  agreementId: number;
  bookingId: number;
  createdAt: Date;
  
  // معلومات العميل
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerNationalId?: string;
  
  // معلومات مقدم الخدمة
  vendorName: string;
  vendorPhone: string;
  vendorEmail?: string;
  vendorCommercialRegister?: string;
  facilityName: string;
  facilityAddress?: string;
  
  // تفاصيل الدفع
  totalAmount: string;
  paidAmount: string;
  remainingAmount: string;
  paymentMethod: "cash" | "bank_transfer" | "installments" | "check" | "deferred" | "mixed";
  
  // الأقساط (إذا وجدت)
  installments?: Array<{
    number: number;
    amount: string;
    dueDate: Date;
  }>;
  
  // الشروط والملاحظات
  terms?: string;
  notes?: string;
  
  // التوقيعات الرقمية
  customerSignature?: string; // base64 image
  vendorSignature?: string; // base64 image
  customerSignedAt?: Date;
  vendorSignedAt?: Date;
}

/**
 * توليد رمز QR للتحقق من العقد
 */
async function generateQRCode(agreementId: number, hash: string): Promise<string> {
  const verificationUrl = `https://almahfal.manus.space/verify-contract/${agreementId}?hash=${hash}`;
  const qrCodeDataUrl = await QRCode.toDataURL(verificationUrl, {
    width: 200,
    margin: 1,
  });
  return qrCodeDataUrl;
}

/**
 * حساب hash للعقد للتحقق من صحته
 */
function generateContractHash(data: ContractData): string {
  const hashData = `${data.agreementId}-${data.bookingId}-${data.totalAmount}-${data.createdAt.getTime()}`;
  return crypto.createHash('sha256').update(hashData).digest('hex');
}

/**
 * تحويل طريقة الدفع للعربية
 */
function getPaymentMethodLabel(method: string): string {
  const labels: Record<string, string> = {
    cash: "نقدي",
    bank_transfer: "تحويل بنكي",
    installments: "أقساط",
    check: "شيك",
    deferred: "آجل",
    mixed: "مختلط",
  };
  return labels[method] || method;
}

/**
 * توليد عقد PDF
 */
export async function generateContract(data: ContractData): Promise<Buffer> {
  return new Promise(async (resolve, reject) => {
    try {
      // إنشاء مستند PDF
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 50, bottom: 50, left: 50, right: 50 },
        info: {
          Title: `عقد اتفاقية دفع #${data.agreementId}`,
          Author: "منصة محفل",
          Subject: "اتفاقية دفع",
          Keywords: "عقد، اتفاقية، دفع",
          CreationDate: new Date(),
        },
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      // حساب hash للعقد
      const contractHash = generateContractHash(data);
      
      // توليد رمز QR
      const qrCodeDataUrl = await generateQRCode(data.agreementId, contractHash);

      // ═══════════════════════════════════════════════════════════════════════════
      // Header - الترويسة
      // ═══════════════════════════════════════════════════════════════════════════
      
      doc.fontSize(24)
        .font("Helvetica-Bold")
        .text("عقد اتفاقية دفع", { align: "center" });
      
      doc.fontSize(12)
        .font("Helvetica")
        .text(`رقم الاتفاقية: ${data.agreementId}`, { align: "center" })
        .text(`رقم الحجز: ${data.bookingId}`, { align: "center" })
        .text(`تاريخ الإنشاء: ${data.createdAt.toLocaleDateString('ar-SA')}`, { align: "center" });
      
      doc.moveDown(2);

      // ═══════════════════════════════════════════════════════════════════════════
      // الأطراف المتعاقدة
      // ═══════════════════════════════════════════════════════════════════════════
      
      doc.fontSize(16)
        .font("Helvetica-Bold")
        .text("الأطراف المتعاقدة", { underline: true });
      
      doc.moveDown(0.5);
      
      // الطرف الأول - العميل
      doc.fontSize(14)
        .font("Helvetica-Bold")
        .text("الطرف الأول (العميل):");
      
      doc.fontSize(12)
        .font("Helvetica")
        .text(`الاسم: ${data.customerName}`)
        .text(`رقم الجوال: ${data.customerPhone}`);
      
      if (data.customerEmail) {
        doc.text(`البريد الإلكتروني: ${data.customerEmail}`);
      }
      
      if (data.customerNationalId) {
        doc.text(`رقم الهوية: ${data.customerNationalId}`);
      }
      
      doc.moveDown(1);
      
      // الطرف الثاني - مقدم الخدمة
      doc.fontSize(14)
        .font("Helvetica-Bold")
        .text("الطرف الثاني (مقدم الخدمة):");
      
      doc.fontSize(12)
        .font("Helvetica")
        .text(`الاسم: ${data.vendorName}`)
        .text(`المنشأة: ${data.facilityName}`)
        .text(`رقم الجوال: ${data.vendorPhone}`);
      
      if (data.vendorEmail) {
        doc.text(`البريد الإلكتروني: ${data.vendorEmail}`);
      }
      
      if (data.vendorCommercialRegister) {
        doc.text(`السجل التجاري: ${data.vendorCommercialRegister}`);
      }
      
      if (data.facilityAddress) {
        doc.text(`العنوان: ${data.facilityAddress}`);
      }
      
      doc.moveDown(2);

      // ═══════════════════════════════════════════════════════════════════════════
      // تفاصيل الدفع
      // ═══════════════════════════════════════════════════════════════════════════
      
      doc.fontSize(16)
        .font("Helvetica-Bold")
        .text("تفاصيل الدفع", { underline: true });
      
      doc.moveDown(0.5);
      
      doc.fontSize(12)
        .font("Helvetica")
        .text(`المبلغ الإجمالي: ${parseFloat(data.totalAmount).toLocaleString()} ريال سعودي`)
        .text(`المبلغ المدفوع: ${parseFloat(data.paidAmount).toLocaleString()} ريال سعودي`)
        .text(`المبلغ المتبقي: ${parseFloat(data.remainingAmount).toLocaleString()} ريال سعودي`)
        .text(`طريقة الدفع: ${getPaymentMethodLabel(data.paymentMethod)}`);
      
      doc.moveDown(1);

      // جدول الأقساط (إذا وجدت)
      if (data.installments && data.installments.length > 0) {
        doc.fontSize(14)
          .font("Helvetica-Bold")
          .text("جدول الأقساط:");
        
        doc.moveDown(0.5);
        
        doc.fontSize(12)
          .font("Helvetica");
        
        data.installments.forEach((installment) => {
          doc.text(
            `القسط ${installment.number}: ${parseFloat(installment.amount).toLocaleString()} ريال - تاريخ الاستحقاق: ${installment.dueDate.toLocaleDateString('ar-SA')}`
          );
        });
        
        doc.moveDown(1);
      }

      // ═══════════════════════════════════════════════════════════════════════════
      // الشروط والأحكام
      // ═══════════════════════════════════════════════════════════════════════════
      
      doc.addPage();
      
      doc.fontSize(16)
        .font("Helvetica-Bold")
        .text("الشروط والأحكام", { underline: true });
      
      doc.moveDown(0.5);
      
      doc.fontSize(12)
        .font("Helvetica");
      
      // الشروط المخصصة (إذا وجدت)
      if (data.terms) {
        doc.text(data.terms);
        doc.moveDown(1);
      }
      
      // الشروط العامة
      const generalTerms = [
        "1. يلتزم الطرف الأول (العميل) بسداد المبلغ المتفق عليه حسب الجدول الزمني المحدد.",
        "2. يلتزم الطرف الثاني (مقدم الخدمة) بتقديم الخدمة المتفق عليها بالجودة والمواصفات المحددة.",
        "3. في حالة التأخر في السداد، يحق للطرف الثاني اتخاذ الإجراءات القانونية اللازمة.",
        "4. يحق للطرف الأول إلغاء الحجز مع خصم 20% من المبلغ المدفوع كرسوم إدارية.",
        "5. يحق للطرف الثاني إلغاء الحجز في حالة عدم الالتزام بالسداد خلال 7 أيام من تاريخ الاستحقاق.",
        "6. يتم حل أي نزاع ينشأ عن هذا العقد بالطرق الودية، وفي حالة التعذر يتم اللجوء للمحاكم المختصة.",
        "7. هذا العقد ساري المفعول من تاريخ التوقيع ويعتبر ملزماً للطرفين.",
      ];
      
      generalTerms.forEach((term) => {
        doc.text(term);
        doc.moveDown(0.5);
      });
      
      doc.moveDown(1);

      // الملاحظات الإضافية
      if (data.notes) {
        doc.fontSize(14)
          .font("Helvetica-Bold")
          .text("ملاحظات إضافية:");
        
        doc.fontSize(12)
          .font("Helvetica")
          .text(data.notes);
        
        doc.moveDown(1);
      }

      // ═══════════════════════════════════════════════════════════════════════════
      // التوقيعات
      // ═══════════════════════════════════════════════════════════════════════════
      
      doc.addPage();
      
      doc.fontSize(16)
        .font("Helvetica-Bold")
        .text("التوقيعات", { align: "center", underline: true });
      
      doc.moveDown(2);
      
      const pageWidth = doc.page.width - 100;
      const signatureWidth = pageWidth / 2 - 20;
      
      // توقيع العميل
      doc.fontSize(14)
        .font("Helvetica-Bold")
        .text("توقيع الطرف الأول (العميل):", 50, doc.y);
      
      if (data.customerSignature) {
        // إضافة صورة التوقيع
        const signatureBuffer = Buffer.from(data.customerSignature.replace(/^data:image\/\w+;base64,/, ""), "base64");
        doc.image(signatureBuffer, 50, doc.y + 10, { width: 150, height: 75 });
        doc.moveDown(6);
      } else {
        doc.moveDown(5);
        doc.fontSize(12)
          .font("Helvetica")
          .text("_______________________", 50, doc.y);
        doc.moveDown(2);
      }
      
      doc.fontSize(12)
        .font("Helvetica")
        .text(`الاسم: ${data.customerName}`, 50, doc.y);
      
      if (data.customerSignedAt) {
        doc.text(`التاريخ: ${data.customerSignedAt.toLocaleDateString('ar-SA')}`, 50, doc.y);
      }
      
      // توقيع مقدم الخدمة
      const vendorSignatureY = 300;
      
      doc.fontSize(14)
        .font("Helvetica-Bold")
        .text("توقيع الطرف الثاني (مقدم الخدمة):", 50, vendorSignatureY);
      
      if (data.vendorSignature) {
        // إضافة صورة التوقيع
        const signatureBuffer = Buffer.from(data.vendorSignature.replace(/^data:image\/\w+;base64,/, ""), "base64");
        doc.image(signatureBuffer, 50, vendorSignatureY + 20, { width: 150, height: 75 });
        doc.moveDown(6);
      } else {
        doc.moveDown(5);
        doc.fontSize(12)
          .font("Helvetica")
          .text("_______________________", 50, vendorSignatureY + 80);
        doc.moveDown(2);
      }
      
      doc.fontSize(12)
        .font("Helvetica")
        .text(`الاسم: ${data.vendorName}`, 50, vendorSignatureY + 100);
      
      if (data.vendorSignedAt) {
        doc.text(`التاريخ: ${data.vendorSignedAt.toLocaleDateString('ar-SA')}`, 50, vendorSignatureY + 115);
      }

      // ═══════════════════════════════════════════════════════════════════════════
      // رمز QR والتحقق
      // ═══════════════════════════════════════════════════════════════════════════
      
      // إضافة رمز QR في الزاوية السفلية اليسرى
      const qrBuffer = Buffer.from(qrCodeDataUrl.replace(/^data:image\/\w+;base64,/, ""), "base64");
      doc.image(qrBuffer, doc.page.width - 150, doc.page.height - 150, {
        width: 100,
        height: 100,
      });
      
      doc.fontSize(8)
        .font("Helvetica")
        .text("امسح للتحقق من العقد", doc.page.width - 150, doc.page.height - 40, {
          width: 100,
          align: "center",
        });
      
      // إضافة hash للتحقق
      doc.fontSize(8)
        .font("Helvetica")
        .text(`Hash: ${contractHash.substring(0, 16)}...`, 50, doc.page.height - 40);
      
      // Footer
      doc.fontSize(10)
        .font("Helvetica")
        .text("منصة محفل - جميع الحقوق محفوظة", 50, doc.page.height - 30, {
          width: doc.page.width - 100,
          align: "center",
        });

      // إنهاء المستند
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * حفظ العقد في قاعدة البيانات
 */
export async function saveContractMetadata(
  agreementId: number,
  contractHash: string,
  fileUrl: string,
  fileKey: string
) {
  // سيتم تنفيذ هذا في db.ts
  return {
    agreementId,
    contractHash,
    fileUrl,
    fileKey,
    createdAt: new Date(),
  };
}
