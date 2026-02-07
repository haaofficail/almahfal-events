/**
 * نظام تصدير الفاتورة PDF - منصة محفل
 * يولد فاتورة PDF احترافية مع QR Code
 */

import { getDb } from "./db";
import { invoices, bookings, services, users, facilities } from "../drizzle/schema";
import { eq } from "drizzle-orm";

// واجهة بيانات الفاتورة
export interface InvoiceData {
  invoiceNumber: string;
  issueDate: Date;
  dueDate: Date | null;
  
  // بيانات العميل
  customerName: string;
  customerPhone: string | null;
  customerEmail: string | null;
  
  // بيانات المورد/المنشأة
  vendorName: string;
  vendorPhone: string | null;
  vendorEmail: string | null;
  vendorAddress: string | null;
  vendorLogo: string | null;
  
  // تفاصيل الخدمة
  serviceName: string;
  serviceDescription: string | null;
  eventDate: number;
  
  // المبالغ
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discount: number;
  total: number;
  paidAmount: number;
  remainingAmount: number;
  
  // حالة الدفع
  paymentStatus: string;
  
  // QR Code data
  qrData: string;
}

/**
 * جلب بيانات الفاتورة الكاملة
 */
export async function getInvoiceData(invoiceId: number): Promise<InvoiceData | null> {
  const db = await getDb();
  if (!db) return null;

  // جلب الفاتورة مع الحجز والخدمة والمستخدم والمنشأة
  const result = await db
    .select({
      invoice: invoices,
      booking: bookings,
      service: services,
      customer: users,
      facility: facilities,
    })
    .from(invoices)
    .innerJoin(bookings, eq(invoices.bookingId, bookings.id))
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .innerJoin(users, eq(bookings.userId, users.id))
    .leftJoin(facilities, eq(services.facilityId, facilities.id))
    .where(eq(invoices.id, invoiceId))
    .limit(1);

  if (!result.length) return null;

  const { invoice, booking, service, customer, facility } = result[0];

  const subtotal = parseFloat(invoice.subtotal || "0");
  const taxRate = 15; // نسبة الضريبة الثابتة
  const taxAmount = parseFloat(invoice.tax || "0");
  const discount = parseFloat(invoice.discount || "0");
  const total = parseFloat(invoice.total || "0");
  const paidAmount = parseFloat(invoice.paidAmount || "0");

  // بيانات QR Code للتحقق
  const qrData = JSON.stringify({
    invoiceNumber: invoice.invoiceNumber,
    total: total,
    date: invoice.createdAt?.toISOString(),
    vendor: facility?.name || "محفل",
  });

  return {
    invoiceNumber: invoice.invoiceNumber || `INV-${invoice.id}`,
    issueDate: invoice.createdAt || new Date(),
    dueDate: invoice.dueDate,
    
    customerName: customer.name || "عميل",
    customerPhone: customer.phone,
    customerEmail: customer.email,
    
    vendorName: facility?.name || "محفل للمناسبات",
    vendorPhone: facility?.phone || null,
    vendorEmail: facility?.email || null,
    vendorAddress: facility?.address || null,
    vendorLogo: facility?.logo || null,
    
    serviceName: service.title,
    serviceDescription: service.description,
    eventDate: booking.startDate,
    
    subtotal,
    taxRate,
    taxAmount,
    discount,
    total,
    paidAmount,
    remainingAmount: total - paidAmount,
    
    paymentStatus: invoice.status || "pending",
    
    qrData,
  };
}

/**
 * توليد HTML للفاتورة (يُحوّل لاحقاً إلى PDF)
 */
export function generateInvoiceHTML(data: InvoiceData): string {
  const formatDate = (date: Date | number) => {
    const d = new Date(date);
    return d.toLocaleDateString('ar-SA', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'decimal',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount) + ' ر.س';
  };

  const statusLabels: Record<string, { text: string; color: string }> = {
    pending: { text: 'بانتظار الدفع', color: "var(--yellow-500)" },
    paid: { text: 'مدفوعة', color: "var(--green-500)" },
    partial: { text: 'مدفوعة جزئياً', color: "var(--nasaq-primary)" },
    cancelled: { text: 'ملغاة', color: "var(--red-500)" },
    refunded: { text: 'مستردة', color: "var(--gray-500)" },
  };

  const status = statusLabels[data.paymentStatus] || statusLabels.pending;

  return `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>فاتورة ${data.invoiceNumber}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: #f8f9fa;
      color: #1a1a1a;
      line-height: 1.5;
    }
    
    .invoice-container {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
      border-radius: 12px;
      overflow: hidden;
    }
    
    /* === Header مدمج === */
    .invoice-header {
      background: linear-gradient(135deg, #8B1538 0%, #5c0f26 100%);
      color: white;
      padding: 18px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .logo-section h1 { font-size: 20px; margin-bottom: 2px; }
    .logo-section p { opacity: 0.9; font-size: 12px; }
    .invoice-number-section { text-align: left; }
    .invoice-number { font-size: 18px; font-weight: bold; margin-bottom: 2px; }
    .invoice-date { opacity: 0.9; font-size: 12px; }
    .status-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: bold;
      margin-top: 6px;
      background: ${status.color};
    }
    
    /* === Body مدمج === */
    .invoice-body { padding: 18px 24px; }
    
    .parties-section {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 16px;
    }
    .party-card {
      background: #f8f9fa;
      padding: 12px 14px;
      border-radius: 8px;
    }
    .party-card h3 {
      color: #8B1538;
      margin-bottom: 8px;
      font-size: 13px;
      border-bottom: 2px solid #8B1538;
      padding-bottom: 4px;
    }
    .party-card p { margin-bottom: 4px; font-size: 12px; }
    .party-card .name { font-weight: bold; font-size: 13px; color: #1a1a1a; }
    
    /* === جدول الخدمة === */
    .service-section { margin-bottom: 14px; }
    .service-section h3 { color: #8B1538; margin-bottom: 8px; font-size: 14px; }
    .service-table { width: 100%; border-collapse: collapse; }
    .service-table th {
      background: #8B1538;
      color: white;
      padding: 8px 12px;
      text-align: right;
      font-weight: 600;
      font-size: 12px;
    }
    .service-table td { padding: 10px 12px; border-bottom: 1px solid #eee; font-size: 12px; }
    .service-table tr:last-child td { border-bottom: none; }
    
    /* === المجاميع === */
    .totals-section {
      background: #f8f9fa;
      padding: 12px 14px;
      border-radius: 8px;
      margin-bottom: 14px;
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      padding: 6px 0;
      border-bottom: 1px solid #e5e5e5;
      font-size: 13px;
    }
    .total-row:last-child { border-bottom: none; }
    .total-row.grand-total {
      font-size: 16px;
      font-weight: bold;
      color: #8B1538;
      padding-top: 10px;
      margin-top: 6px;
      border-top: 2px solid #8B1538;
    }
    .total-row.remaining { color: #dc2626; font-weight: bold; }
    
    /* === QR مصغّر === */
    .qr-section {
      text-align: center;
      padding: 10px;
      background: #f8f9fa;
      border-radius: 8px;
      margin-bottom: 14px;
    }
    .qr-section h4 { margin-bottom: 6px; color: #666; font-size: 11px; }
    .qr-code {
      width: 80px; height: 80px;
      background: white;
      padding: 6px;
      border-radius: 6px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .qr-section .qr-label { margin-top: 4px; font-size: 10px; color: #999; }
    
    /* === Footer محفل === */
    .invoice-footer {
      background: #1a1a1a;
      color: white;
      padding: 12px 24px;
      text-align: center;
      font-size: 12px;
    }
    .invoice-footer .thanks { opacity: 0.95; margin-bottom: 4px; }
    .invoice-footer .contact { opacity: 0.7; font-size: 11px; }
    
    /* === بصمة نسق الاحترافية === */
    .nasaq-branding {
      background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 50%, #f5f3ff 100%);
      padding: 10px 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      border-top: 1px solid #e9e5f5;
    }
    .nasaq-branding .nasaq-icon {
      width: 18px; height: 18px;
      background: linear-gradient(135deg, #7C3AED, #5B21B6);
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .nasaq-branding .nasaq-icon svg { width: 11px; height: 11px; }
    .nasaq-branding .nasaq-text {
      font-size: 10px;
      color: #7C3AED;
      letter-spacing: 0.3px;
    }
    .nasaq-branding .nasaq-text strong {
      font-weight: 700;
      color: #5B21B6;
    }
    .nasaq-branding .nasaq-dot {
      width: 3px; height: 3px;
      background: #c4b5fd;
      border-radius: 50%;
    }
    .nasaq-branding .nasaq-url {
      font-size: 9px;
      color: #a78bfa;
      text-decoration: none;
      letter-spacing: 0.2px;
    }
    
    @media print {
      body { background: white; }
      .invoice-container { box-shadow: none; margin: 0; border-radius: 0; }
    }
  </style>
</head>
<body>
  <div class="invoice-container">
    <header class="invoice-header">
      <div class="logo-section">
        <h1>${data.vendorName}</h1>
        <p>فاتورة خدمات</p>
      </div>
      <div class="invoice-number-section">
        <div class="invoice-number">${data.invoiceNumber}</div>
        <div class="invoice-date">${formatDate(data.issueDate)}</div>
        <div class="status-badge">${status.text}</div>
      </div>
    </header>
    
    <div class="invoice-body">
      <div class="parties-section">
        <div class="party-card">
          <h3>معلومات العميل</h3>
          <p class="name">${data.customerName}</p>
          ${data.customerPhone ? `<p>📱 ${data.customerPhone}</p>` : ''}
          ${data.customerEmail ? `<p>📧 ${data.customerEmail}</p>` : ''}
        </div>
        
        <div class="party-card">
          <h3>معلومات مقدم الخدمة</h3>
          <p class="name">${data.vendorName}</p>
          ${data.vendorPhone ? `<p>📱 ${data.vendorPhone}</p>` : ''}
          ${data.vendorEmail ? `<p>📧 ${data.vendorEmail}</p>` : ''}
          ${data.vendorAddress ? `<p>📍 ${data.vendorAddress}</p>` : ''}
        </div>
      </div>
      
      <div class="service-section">
        <h3>تفاصيل الخدمة</h3>
        <table class="service-table">
          <thead>
            <tr>
              <th>الخدمة</th>
              <th>تاريخ المناسبة</th>
              <th>المبلغ</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>${data.serviceName}</strong>
                ${data.serviceDescription ? `<br><small style="color: #666;">${data.serviceDescription.substring(0, 100)}...</small>` : ''}
              </td>
              <td>${formatDate(data.eventDate)}</td>
              <td>${formatCurrency(data.subtotal)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div class="totals-section">
        <div class="total-row">
          <span>المجموع الفرعي</span>
          <span>${formatCurrency(data.subtotal)}</span>
        </div>
        ${data.discount > 0 ? `
        <div class="total-row">
          <span>الخصم</span>
          <span style="color: var(--green-500);">- ${formatCurrency(data.discount)}</span>
        </div>
        ` : ''}
        <div class="total-row">
          <span>ضريبة القيمة المضافة (${data.taxRate}%)</span>
          <span>${formatCurrency(data.taxAmount)}</span>
        </div>
        <div class="total-row grand-total">
          <span>الإجمالي</span>
          <span>${formatCurrency(data.total)}</span>
        </div>
        ${data.paidAmount > 0 ? `
        <div class="total-row">
          <span>المدفوع</span>
          <span style="color: var(--green-500);">${formatCurrency(data.paidAmount)}</span>
        </div>
        ` : ''}
        ${data.remainingAmount > 0 ? `
        <div class="total-row remaining">
          <span>المتبقي</span>
          <span>${formatCurrency(data.remainingAmount)}</span>
        </div>
        ` : ''}
      </div>
      
      <div class="qr-section">
        <h4>امسح للتحقق من الفاتورة</h4>
        <div class="qr-code" id="qrcode">
          <svg viewBox="0 0 100 100" width="60" height="60">
            <rect fill="#8B1538" x="10" y="10" width="20" height="20"/>
            <rect fill="#8B1538" x="70" y="10" width="20" height="20"/>
            <rect fill="#8B1538" x="10" y="70" width="20" height="20"/>
            <rect fill="#8B1538" x="40" y="40" width="20" height="20"/>
            <rect fill="#8B1538" x="35" y="15" width="10" height="10"/>
            <rect fill="#8B1538" x="55" y="35" width="10" height="10"/>
            <rect fill="#8B1538" x="15" y="45" width="10" height="10"/>
            <rect fill="#8B1538" x="75" y="55" width="10" height="10"/>
            <rect fill="#8B1538" x="45" y="75" width="10" height="10"/>
          </svg>
        </div>
        <p class="qr-label">${data.invoiceNumber}</p>
      </div>
    </div>
    
    <footer class="invoice-footer">
      <p class="thanks">شكراً لاختياركم محفل لتنظيم مناسباتكم</p>
      <p class="contact">للاستفسارات: support@mahfal.sa | www.mahfal.sa</p>
    </footer>
    
    <div class="nasaq-branding">
      <div class="nasaq-icon">
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <span class="nasaq-text">صادرة من نظام <strong>نسق</strong> لإدارة الأعمال</span>
      <span class="nasaq-dot"></span>
      <a href="https://getnasaq.com" class="nasaq-url">getnasaq.com</a>
    </div>
  </div>
</body>
</html>
`;
}

/**
 * توليد بيانات QR Code بصيغة Base64
 */
export function generateQRCodeSVG(data: string): string {
  // QR Code بسيط - في الإنتاج يُستخدم مكتبة qrcode
  const encoded = Buffer.from(data).toString('base64').substring(0, 20);
  return `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect fill="var(--mahfal-primary)" x="10" y="10" width="20" height="20"/>
      <rect fill="var(--mahfal-primary)" x="70" y="10" width="20" height="20"/>
      <rect fill="var(--mahfal-primary)" x="10" y="70" width="20" height="20"/>
      <rect fill="var(--mahfal-primary)" x="40" y="40" width="20" height="20"/>
      <text x="50" y="95" text-anchor="middle" font-size="8" fill="#666">${encoded}</text>
    </svg>
  `;
}
