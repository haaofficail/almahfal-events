import QRCode from 'qrcode';
import { sendEmail, sendWhatsApp } from './notifications';

interface BookingDetails {
  bookingId: number;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  serviceName: string;
  startDate: Date;
  endDate: Date;
  guests: number;
  totalPrice: number;
  bookingUrl: string;
}

/**
 * توليد QR Code للحجز
 */
export async function generateBookingQRCode(bookingUrl: string): Promise<string> {
  try {
    // توليد QR Code كـ Data URL
    const qrCodeDataUrl = await QRCode.toDataURL(bookingUrl, {
      width: 300,
      margin: 2,
      color: {
        dark: '#1a5632', // اللون الأخضر السعودي
        light: "var(--white)",
      },
    });
    return qrCodeDataUrl;
  } catch (error) {
    console.error('[QR Code] Failed to generate QR code:', error);
    throw error;
  }
}

/**
 * إنشاء قالب بريد إلكتروني لتأكيد الحجز
 */
function createBookingConfirmationEmailHTML(booking: BookingDetails, qrCodeDataUrl: string): string {
  const startDateFormatted = new Date(booking.startDate).toLocaleDateString('ar-SA', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  
  const endDateFormatted = new Date(booking.endDate).toLocaleDateString('ar-SA', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>تأكيد الحجز</title>
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background-color: #f5f5f5;
      margin: 0;
      padding: 0;
      direction: rtl;
    }
    .container {
      max-width: 600px;
      margin: 20px auto;
      background-color: var(--white);
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    .header {
      background: linear-gradient(135deg, #1a5632 0%, #2d7a4d 100%);
      color: var(--white);
      padding: 40px 20px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: bold;
    }
    .header p {
      margin: 10px 0 0;
      font-size: 16px;
      opacity: 0.95;
    }
    .content {
      padding: 40px 30px;
    }
    .success-icon {
      text-align: center;
      margin-bottom: 30px;
    }
    .success-icon svg {
      width: 80px;
      height: 80px;
    }
    .booking-info {
      background-color: #f9f9f9;
      border-radius: 8px;
      padding: 25px;
      margin-bottom: 30px;
    }
    .info-row {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      border-bottom: 1px solid #e0e0e0;
    }
    .info-row:last-child {
      border-bottom: none;
    }
    .info-label {
      font-weight: 600;
      color: #333;
    }
    .info-value {
      color: #666;
      text-align: left;
    }
    .total-price {
      background-color: #1a5632;
      color: var(--white);
      padding: 20px;
      border-radius: 8px;
      text-align: center;
      margin: 30px 0;
    }
    .total-price .label {
      font-size: 16px;
      margin-bottom: 8px;
    }
    .total-price .amount {
      font-size: 36px;
      font-weight: bold;
    }
    .qr-code {
      text-align: center;
      margin: 30px 0;
      padding: 20px;
      background-color: #f9f9f9;
      border-radius: 8px;
    }
    .qr-code img {
      max-width: 250px;
      height: auto;
    }
    .qr-code p {
      margin-top: 15px;
      color: #666;
      font-size: 14px;
    }
    .button {
      display: inline-block;
      background-color: #c9a961;
      color: var(--white);
      text-decoration: none;
      padding: 15px 40px;
      border-radius: 8px;
      font-weight: bold;
      text-align: center;
      margin: 20px 0;
    }
    .button:hover {
      background-color: #b89851;
    }
    .footer {
      background-color: #f9f9f9;
      padding: 30px;
      text-align: center;
      color: #666;
      font-size: 14px;
    }
    .footer p {
      margin: 5px 0;
    }
    @media only screen and (max-width: 600px) {
      .content {
        padding: 20px 15px;
      }
      .header h1 {
        font-size: 24px;
      }
      .total-price .amount {
        font-size: 28px;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎉 تم تأكيد حجزك بنجاح</h1>
      <p>شكراً لاختيارك منصة المحفل</p>
    </div>
    
    <div class="content">
      <div class="success-icon">
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="12" r="10" fill="#1a5632"/>
          <path d="M8 12L11 15L16 9" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      
      <h2 style="color: #1a5632; text-align: center; margin-bottom: 30px;">مرحباً ${booking.customerName}</h2>
      
      <p style="color: #666; line-height: 1.8; margin-bottom: 30px;">
        يسعدنا إبلاغك بأن حجزك قد تم بنجاح! نتطلع لخدمتك وتقديم أفضل تجربة ممكنة.
      </p>
      
      <div class="booking-info">
        <h3 style="color: #1a5632; margin-top: 0;">تفاصيل الحجز</h3>
        <div class="info-row">
          <span class="info-label">رقم الحجز:</span>
          <span class="info-value">#${booking.bookingId}</span>
        </div>
        <div class="info-row">
          <span class="info-label">الخدمة:</span>
          <span class="info-value">${booking.serviceName}</span>
        </div>
        <div class="info-row">
          <span class="info-label">تاريخ البداية:</span>
          <span class="info-value">${startDateFormatted}</span>
        </div>
        <div class="info-row">
          <span class="info-label">تاريخ النهاية:</span>
          <span class="info-value">${endDateFormatted}</span>
        </div>
        <div class="info-row">
          <span class="info-label">عدد الضيوف:</span>
          <span class="info-value">${booking.guests} شخص</span>
        </div>
      </div>
      
      <div class="total-price">
        <div class="label">المبلغ الإجمالي</div>
        <div class="amount">${booking.totalPrice.toLocaleString('ar-SA')} ر.س</div>
      </div>
      
      <div style="text-align: center;">
        <a href="${booking.bookingUrl}" class="button">عرض تفاصيل الحجز</a>
      </div>
      
      <div class="qr-code">
        <img src="${qrCodeDataUrl}" alt="QR Code للحجز" />
        <p>امسح الرمز للوصول السريع لحجزك</p>
      </div>
      
      <div style="background-color: #fff3cd; border-right: 4px solid #c9a961; padding: 15px; border-radius: 4px; margin-top: 30px;">
        <p style="margin: 0; color: #856404; font-size: 14px;">
          <strong>ملاحظة:</strong> يرجى الاحتفاظ بهذا البريد الإلكتروني أو رمز QR لإظهاره عند الوصول.
        </p>
      </div>
    </div>
    
    <div class="footer">
      <p><strong>منصة المحفل</strong></p>
      <p>لحجز قاعات الحفلات، معدات الأفراح، الأثاث، وجميع خدمات المناسبات في السعودية</p>
      <p style="margin-top: 20px;">
        <a href="${booking.bookingUrl}" style="color: #1a5632; text-decoration: none;">عرض الحجز</a> | 
        <a href="mailto:support@almahfal.com" style="color: #1a5632; text-decoration: none;">تواصل معنا</a>
      </p>
      <p style="margin-top: 15px; font-size: 12px; color: #999;">
        © 2026 منصة المحفل. جميع الحقوق محفوظة.
      </p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * إنشاء رسالة واتساب لتأكيد الحجز
 */
function createBookingConfirmationWhatsAppMessage(booking: BookingDetails): string {
  const startDateFormatted = new Date(booking.startDate).toLocaleDateString('ar-SA');
  const endDateFormatted = new Date(booking.endDate).toLocaleDateString('ar-SA');

  return `
🎉 *تم تأكيد حجزك بنجاح!*

مرحباً *${booking.customerName}*،

يسعدنا إبلاغك بأن حجزك قد تم بنجاح في منصة المحفل.

📋 *تفاصيل الحجز:*
━━━━━━━━━━━━━━━━
🔢 رقم الحجز: #${booking.bookingId}
🎪 الخدمة: ${booking.serviceName}
📅 من: ${startDateFormatted}
📅 إلى: ${endDateFormatted}
👥 عدد الضيوف: ${booking.guests} شخص
💰 المبلغ الإجمالي: *${booking.totalPrice.toLocaleString('ar-SA')} ر.س*

🔗 عرض تفاصيل الحجز:
${booking.bookingUrl}

⚠️ *ملاحظة مهمة:*
يرجى الاحتفاظ برقم الحجز لإظهاره عند الوصول.

شكراً لاختيارك منصة المحفل 🌟
  `.trim();
}

/**
 * إرسال رسالة تأكيد الحجز عبر البريد الإلكتروني
 */
export async function sendBookingConfirmationEmail(booking: BookingDetails): Promise<boolean> {
  try {
    // توليد QR Code
    const qrCodeDataUrl = await generateBookingQRCode(booking.bookingUrl);
    
    // إنشاء محتوى البريد
    const emailHTML = createBookingConfirmationEmailHTML(booking, qrCodeDataUrl);
    
    // إرسال البريد
    const success = await sendEmail({
      to: booking.customerEmail,
      subject: `تأكيد حجزك #${booking.bookingId} - منصة المحفل`,
      html: emailHTML,
    });
    
    if (success) {
      console.log(`[Booking Email] Confirmation email sent to ${booking.customerEmail} for booking #${booking.bookingId}`);
    }
    
    return success;
  } catch (error) {
    console.error('[Booking Email] Failed to send confirmation email:', error);
    return false;
  }
}

/**
 * إرسال رسالة تأكيد الحجز عبر الواتساب
 */
export async function sendBookingConfirmationWhatsApp(booking: BookingDetails): Promise<boolean> {
  if (!booking.customerPhone) {
    console.warn('[Booking WhatsApp] No phone number provided for booking #' + booking.bookingId);
    return false;
  }
  
  try {
    // إنشاء رسالة الواتساب
    const message = createBookingConfirmationWhatsAppMessage(booking);
    
    // إرسال الرسالة
    const success = await sendWhatsApp({
      to: booking.customerPhone,
      message,
    });
    
    if (success) {
      console.log(`[Booking WhatsApp] Confirmation message sent to ${booking.customerPhone} for booking #${booking.bookingId}`);
    }
    
    return success;
  } catch (error) {
    console.error('[Booking WhatsApp] Failed to send confirmation message:', error);
    return false;
  }
}

/**
 * إرسال جميع رسائل تأكيد الحجز (بريد + واتساب)
 */
export async function sendAllBookingConfirmations(booking: BookingDetails): Promise<void> {
  // إرسال البريد الإلكتروني
  await sendBookingConfirmationEmail(booking);
  
  // إرسال الواتساب
  await sendBookingConfirmationWhatsApp(booking);
}
