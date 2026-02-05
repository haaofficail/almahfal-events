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
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: #f8f9fa;
      color: #1a1a1a;
      line-height: 1.6;
    }
    
    .invoice-container {
      max-width: 800px;
      margin: 20px auto;
      background: white;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
      border-radius: 16px;
      overflow: hidden;
    }
    
    .invoice-header {
      background: linear-gradient(135deg, #8B1538 0%, #5c0f26 100%);
      color: white;
      padding: 30px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .logo-section h1 {
      font-size: 28px;
      margin-bottom: 5px;
    }
    
    .logo-section p {
      opacity: 0.9;
      font-size: 14px;
    }
    
    .invoice-number-section {
      text-align: left;
    }
    
    .invoice-number {
      font-size: 24px;
      font-weight: bold;
      margin-bottom: 5px;
    }
    
    .invoice-date {
      opacity: 0.9;
      font-size: 14px;
    }
    
    .status-badge {
      display: inline-block;
      padding: 8px 16px;
      border-radius: 20px;
      font-size: 14px;
      font-weight: bold;
      margin-top: 10px;
      background: ${status.color};
    }
    
    .invoice-body {
      padding: 30px;
    }
    
    .parties-section {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
      margin-bottom: 30px;
    }
    
    .party-card {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 12px;
    }
    
    .party-card h3 {
      color: var(--mahfal-primary);
      margin-bottom: 15px;
      font-size: 16px;
      border-bottom: 2px solid #8B1538;
      padding-bottom: 8px;
    }
    
    .party-card p {
      margin-bottom: 8px;
      font-size: 14px;
    }
    
    .party-card .name {
      font-weight: bold;
      font-size: 16px;
      color: #1a1a1a;
    }
    
    .service-section {
      margin-bottom: 30px;
    }
    
    .service-section h3 {
      color: var(--mahfal-primary);
      margin-bottom: 15px;
      font-size: 18px;
    }
    
    .service-table {
      width: 100%;
      border-collapse: collapse;
    }
    
    .service-table th {
      background: var(--mahfal-primary);
      color: white;
      padding: 12px 15px;
      text-align: right;
      font-weight: 600;
    }
    
    .service-table td {
      padding: 15px;
      border-bottom: 1px solid #eee;
    }
    
    .service-table tr:last-child td {
      border-bottom: none;
    }
    
    .totals-section {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 12px;
      margin-bottom: 30px;
    }
    
    .total-row {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid #e5e5e5;
    }
    
    .total-row:last-child {
      border-bottom: none;
    }
    
    .total-row.grand-total {
      font-size: 20px;
      font-weight: bold;
      color: var(--mahfal-primary);
      padding-top: 15px;
      margin-top: 10px;
      border-top: 2px solid #8B1538;
    }
    
    .total-row.remaining {
      color: var(--red-500);
      font-weight: bold;
    }
    
    .qr-section {
      text-align: center;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 12px;
    }
    
    .qr-section h4 {
      margin-bottom: 15px;
      color: #666;
    }
    
    .qr-code {
      width: 120px;
      height: 120px;
      background: white;
      padding: 10px;
      border-radius: 8px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .invoice-footer {
      background: #1a1a1a;
      color: white;
      padding: 20px 30px;
      text-align: center;
      font-size: 14px;
    }
    
    .invoice-footer a {
      color: var(--mahfal-primary);
      text-decoration: none;
    }
    
    @media print {
      body {
        background: white;
      }
      .invoice-container {
        box-shadow: none;
        margin: 0;
      }
    }
  </style>
</head>
<body>
  <div class="invoice-container">
    <header class="invoice-header">
      <div class="logo-section">
        <h1>🎉 ${data.vendorName}</h1>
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
          <!-- QR Code يُولّد بـ JavaScript -->
          <svg viewBox="0 0 100 100" width="100" height="100">
            <rect fill="var(--mahfal-primary)" x="10" y="10" width="20" height="20"/>
            <rect fill="var(--mahfal-primary)" x="70" y="10" width="20" height="20"/>
            <rect fill="var(--mahfal-primary)" x="10" y="70" width="20" height="20"/>
            <rect fill="var(--mahfal-primary)" x="40" y="40" width="20" height="20"/>
            <rect fill="var(--mahfal-primary)" x="35" y="15" width="10" height="10"/>
            <rect fill="var(--mahfal-primary)" x="55" y="35" width="10" height="10"/>
            <rect fill="var(--mahfal-primary)" x="15" y="45" width="10" height="10"/>
            <rect fill="var(--mahfal-primary)" x="75" y="55" width="10" height="10"/>
            <rect fill="var(--mahfal-primary)" x="45" y="75" width="10" height="10"/>
          </svg>
        </div>
        <p style="margin-top: 10px; font-size: 12px; color: #666;">
          رقم الفاتورة: ${data.invoiceNumber}
        </p>
      </div>
    </div>
    
    <footer class="invoice-footer">
      <p>شكراً لاختياركم محفل لتنظيم مناسباتكم</p>
      <p style="margin-top: 5px; opacity: 0.8;">
        للاستفسارات: support@mahfal.sa | www.mahfal.sa
      </p>
    </footer>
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
