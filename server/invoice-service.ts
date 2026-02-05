/**
 * خدمة الفواتير - إنشاء PDF وإرسال واتساب
 * منصة محفل
 */

import QRCode from "qrcode";
import { storagePut } from "./storage";

// واجهة بيانات الفاتورة للـ PDF
export interface InvoicePDFData {
  invoiceNumber: string;
  bookingId: number;
  transactionId: string;
  
  // بيانات العميل
  customerName: string;
  customerPhone: string | null;
  customerEmail: string | null;
  
  // بيانات الخدمة
  serviceName: string;
  supplierName: string;
  city: string;
  
  // تفاصيل الحجز
  startDate: number;
  endDate: number;
  days: number;
  
  // المبالغ
  totalAmount: number;
  deposit: number;
  paymentMethod: string;
  
  // التاريخ
  paymentDate: Date;
}

/**
 * توليد QR Code كـ Data URL
 */
export async function generateQRCodeDataURL(data: string): Promise<string> {
  try {
    const qrDataUrl = await QRCode.toDataURL(data, {
      width: 150,
      margin: 2,
      color: {
        dark: "var(--mahfal-primary)",
        light: "var(--white)"
      }
    });
    return qrDataUrl;
  } catch (error) {
    console.error("Error generating QR code:", error);
    // QR بديل بسيط
    return "data:image/svg+xml;base64," + Buffer.from(`
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <rect fill="var(--mahfal-primary)" x="10" y="10" width="20" height="20"/>
        <rect fill="var(--mahfal-primary)" x="70" y="10" width="20" height="20"/>
        <rect fill="var(--mahfal-primary)" x="10" y="70" width="20" height="20"/>
        <rect fill="var(--mahfal-primary)" x="40" y="40" width="20" height="20"/>
      </svg>
    `).toString('base64');
  }
}

/**
 * تنسيق التاريخ بالهجري
 */
function formatHijriDate(date: Date | number): string {
  const d = new Date(date);
  return d.toLocaleDateString('ar-SA-u-ca-islamic', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * تنسيق المبلغ بالريال
 */
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ar-SA', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount) + ' ر.س';
}

/**
 * توليد HTML للفاتورة الاحترافية مع شعار نسق
 */
export async function generateInvoicePDFHTML(data: InvoicePDFData): Promise<string> {
  // بيانات QR للتحقق
  const qrData = JSON.stringify({
    inv: data.invoiceNumber,
    txn: data.transactionId,
    amt: data.totalAmount,
    date: data.paymentDate.toISOString()
  });
  
  const qrCodeDataUrl = await generateQRCodeDataURL(qrData);
  
  // شعار نسق بـ Base64 (سيتم تحميله من الملف)
  const logoBase64 = await getLogoBase64();

  return `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>فاتورة ${data.invoiceNumber}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&display=swap');
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Tajawal', 'Segoe UI', sans-serif;
      background: #f5f5f5;
      color: #1a1a1a;
      line-height: 1.6;
      padding: 20px;
    }
    
    .invoice {
      max-width: 600px;
      margin: 0 auto;
      background: white;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 10px 40px rgba(0,0,0,0.1);
    }
    
    /* Header */
    .header {
      background: linear-gradient(135deg, #8B1538 0%, #5c0f26 100%);
      color: white;
      padding: 30px;
      text-align: center;
      position: relative;
    }
    
    .logo {
      width: 80px;
      height: auto;
      margin-bottom: 15px;
    }
    
    .header h1 {
      font-size: 24px;
      font-weight: 800;
      margin-bottom: 5px;
    }
    
    .header p {
      opacity: 0.9;
      font-size: 14px;
    }
    
    .invoice-number {
      background: rgba(255,255,255,0.2);
      padding: 8px 20px;
      border-radius: 20px;
      display: inline-block;
      margin-top: 15px;
      font-size: 14px;
    }
    
    /* Success Badge */
    .success-badge {
      background: var(--green-500);
      color: white;
      padding: 15px 30px;
      text-align: center;
      font-weight: 700;
      font-size: 18px;
    }
    
    .success-badge span {
      margin-right: 8px;
    }
    
    /* Content */
    .content {
      padding: 25px;
    }
    
    .section {
      background: #f8f9fa;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 15px;
    }
    
    .section-title {
      color: var(--mahfal-primary);
      font-weight: 700;
      font-size: 16px;
      margin-bottom: 15px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    
    .section-title::before {
      content: '';
      width: 4px;
      height: 20px;
      background: var(--mahfal-primary);
      border-radius: 2px;
    }
    
    .info-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #e5e5e5;
    }
    
    .info-row:last-child {
      border-bottom: none;
    }
    
    .info-label {
      color: #666;
      font-size: 14px;
    }
    
    .info-value {
      font-weight: 600;
      font-size: 14px;
    }
    
    .info-value.highlight {
      color: var(--mahfal-primary);
    }
    
    /* Dates Grid */
    .dates-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-top: 10px;
    }
    
    .date-box {
      background: white;
      padding: 12px;
      border-radius: 8px;
      text-align: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    }
    
    .date-box .label {
      font-size: 11px;
      color: #888;
      margin-bottom: 5px;
    }
    
    .date-box .value {
      font-weight: 700;
      color: var(--mahfal-primary);
      font-size: 13px;
    }
    
    /* Total Section */
    .total-section {
      background: linear-gradient(135deg, rgba(139,21,56,0.1) 0%, rgba(139,21,56,0.05) 100%);
      border: 2px solid #8B1538;
    }
    
    .total-amount {
      text-align: center;
      padding: 15px 0;
    }
    
    .total-label {
      font-size: 14px;
      color: #666;
      margin-bottom: 5px;
    }
    
    .total-value {
      font-size: 32px;
      font-weight: 800;
      color: var(--mahfal-primary);
    }
    
    .total-currency {
      font-size: 16px;
      color: #666;
      margin-right: 5px;
    }
    
    /* QR Section */
    .qr-section {
      text-align: center;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 12px;
      margin-top: 15px;
    }
    
    .qr-code {
      width: 120px;
      height: 120px;
      margin: 0 auto 10px;
      background: white;
      padding: 10px;
      border-radius: 10px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    
    .qr-code img {
      width: 100%;
      height: 100%;
    }
    
    .qr-text {
      font-size: 12px;
      color: #888;
    }
    
    /* Footer */
    .footer {
      background: #1a1a1a;
      color: white;
      padding: 20px;
      text-align: center;
    }
    
    .footer p {
      font-size: 13px;
      margin-bottom: 5px;
    }
    
    .footer .contact {
      opacity: 0.7;
      font-size: 12px;
    }
    
    /* Print Styles */
    @media print {
      body {
        background: white;
        padding: 0;
      }
      .invoice {
        box-shadow: none;
        border-radius: 0;
      }
    }
  </style>
</head>
<body>
  <div class="invoice">
    <!-- Header with Logo -->
    <div class="header">
      ${logoBase64 ? `<img src="${logoBase64}" alt="نَسق" class="logo">` : '<h1 style="font-size:40px;margin-bottom:10px;">نَسق</h1>'}
      <h1>فاتورة الحجز</h1>
      <p>نظام إدارة الأعمال لمقدمي الخدمات</p>
      <div class="invoice-number">رقم الحجز: #${data.bookingId}</div>
    </div>
    
    <!-- Success Badge -->
    <div class="success-badge">
      <span>✓</span> تم الدفع بنجاح
    </div>
    
    <div class="content">
      <!-- Transaction Info -->
      <div class="section">
        <div class="info-row">
          <span class="info-label">رقم المعاملة</span>
          <span class="info-value" style="font-family: monospace; font-size: 12px;">${data.transactionId}</span>
        </div>
      </div>
      
      <!-- Customer Info -->
      <div class="section">
        <div class="section-title">معلومات العميل</div>
        <div class="info-row">
          <span class="info-label">الاسم</span>
          <span class="info-value">${data.customerName}</span>
        </div>
        ${data.customerEmail ? `
        <div class="info-row">
          <span class="info-label">البريد</span>
          <span class="info-value">${data.customerEmail}</span>
        </div>
        ` : ''}
        <div class="info-row">
          <span class="info-label">التاريخ</span>
          <span class="info-value">${formatHijriDate(data.paymentDate)}</span>
        </div>
      </div>
      
      <!-- Service Info -->
      <div class="section">
        <div class="section-title">تفاصيل الخدمة</div>
        <div class="info-row">
          <span class="info-label">الخدمة</span>
          <span class="info-value highlight">${data.serviceName}</span>
        </div>
        <div class="info-row">
          <span class="info-label">المورّد</span>
          <span class="info-value">${data.supplierName}</span>
        </div>
        <div class="info-row">
          <span class="info-label">الموقع</span>
          <span class="info-value">${data.city}</span>
        </div>
      </div>
      
      <!-- Booking Dates -->
      <div class="section">
        <div class="section-title">تفاصيل الحجز</div>
        <div class="dates-grid">
          <div class="date-box">
            <div class="label">من</div>
            <div class="value">${formatHijriDate(data.startDate)}</div>
          </div>
          <div class="date-box">
            <div class="label">إلى</div>
            <div class="value">${formatHijriDate(data.endDate)}</div>
          </div>
          <div class="date-box">
            <div class="label">عدد الأيام</div>
            <div class="value">${data.days} يوم</div>
          </div>
        </div>
      </div>
      
      <!-- Payment Details -->
      <div class="section">
        <div class="section-title">تفاصيل الدفع</div>
        <div class="info-row">
          <span class="info-label">المبلغ الإجمالي</span>
          <span class="info-value">${formatCurrency(data.totalAmount)}</span>
        </div>
        ${data.deposit > 0 ? `
        <div class="info-row">
          <span class="info-label">التأمين</span>
          <span class="info-value">${formatCurrency(data.deposit)}</span>
        </div>
        ` : ''}
        <div class="info-row">
          <span class="info-label">طريقة الدفع</span>
          <span class="info-value">${data.paymentMethod}</span>
        </div>
        <div class="info-row">
          <span class="info-label">حالة الدفع</span>
          <span class="info-value" style="color: var(--green-500);">✓ مدفوع</span>
        </div>
      </div>
      
      <!-- Total Amount -->
      <div class="section total-section">
        <div class="total-amount">
          <div class="total-label">المبلغ المدفوع</div>
          <div class="total-value">
            ${formatCurrency(data.totalAmount).replace(' ر.س', '')}
            <span class="total-currency">ر.س</span>
          </div>
        </div>
      </div>
      
      <!-- QR Code -->
      <div class="qr-section">
        <div class="qr-code">
          <img src="${qrCodeDataUrl}" alt="QR Code">
        </div>
        <p class="qr-text">امسح للتحقق من صحة الفاتورة</p>
      </div>
    </div>
    
    <!-- Footer -->
    <div class="footer">
      <p>شكراً لاستخدامكم نظام نَسق</p>
      <p class="contact">للاستفسارات: info@almahfal.com | +966 50 123 4567</p>
    </div>
  </div>
</body>
</html>
`;
}

/**
 * الحصول على شعار نسق بصيغة Base64
 */
async function getLogoBase64(): Promise<string | null> {
  try {
    const fs = await import('fs/promises');
    const path = await import('path');
    const logoPath = path.join(process.cwd(), 'client/public/nasaq-logo.png');
    const logoBuffer = await fs.readFile(logoPath);
    return `data:image/png;base64,${logoBuffer.toString('base64')}`;
  } catch (error) {
    console.error("Error loading logo:", error);
    return null;
  }
}

/**
 * رفع الفاتورة كـ PDF إلى S3
 */
export async function uploadInvoicePDF(
  html: string, 
  invoiceNumber: string
): Promise<{ url: string; key: string }> {
  // تحويل HTML إلى PDF باستخدام Puppeteer أو WeasyPrint
  // في هذه الحالة سنرفع HTML مباشرة ونحوله لاحقاً
  
  const key = `invoices/${invoiceNumber}-${Date.now()}.html`;
  const result = await storagePut(key, html, 'text/html');
  
  return {
    url: result.url,
    key: result.key
  };
}

/**
 * إرسال الفاتورة عبر واتساب
 */
export async function sendInvoiceWhatsApp(
  phone: string,
  invoiceUrl: string,
  customerName: string,
  bookingId: number,
  totalAmount: number
): Promise<boolean> {
  // تنسيق رقم الهاتف
  let formattedPhone = phone.replace(/\s+/g, '').replace(/[^0-9+]/g, '');
  if (formattedPhone.startsWith('0')) {
    formattedPhone = '+966' + formattedPhone.substring(1);
  } else if (!formattedPhone.startsWith('+')) {
    formattedPhone = '+966' + formattedPhone;
  }

  // رسالة واتساب
  const message = `
مرحباً ${customerName} 👋

تم تأكيد حجزك بنجاح! ✅

📋 رقم الحجز: #${bookingId}
💰 المبلغ المدفوع: ${formatCurrency(totalAmount)}

📄 فاتورتك متاحة على الرابط التالي:
${invoiceUrl}

شكراً لاختياركم نظام نَسق 🎉

للاستفسارات: +966 50 123 4567
  `.trim();

  // إنشاء رابط واتساب
  const whatsappUrl = `https://wa.me/${formattedPhone.replace('+', '')}?text=${encodeURIComponent(message)}`;
  
  console.log(`[WhatsApp] Sending invoice to ${formattedPhone}`);
  console.log(`[WhatsApp] URL: ${whatsappUrl}`);
  
  // في بيئة الإنتاج، يمكن استخدام WhatsApp Business API
  // حالياً نعيد الرابط للاستخدام اليدوي
  return true;
}
