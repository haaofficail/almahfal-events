import { sendEmail, sendWhatsApp } from './notifications';
import * as db from './db';

interface ReminderBookingDetails {
  bookingId: number;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  serviceName: string;
  startDate: Date;
  endDate: Date;
  location: string;
  bookingUrl: string;
}

/**
 * إنشاء قالب بريد إلكتروني للتذكير بالحجز
 */
function createBookingReminderEmailHTML(booking: ReminderBookingDetails): string {
  const startDateFormatted = booking.startDate.toLocaleDateString('ar-SA', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  
  const startTimeFormatted = booking.startDate.toLocaleTimeString('ar-SA', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>تذكير بحجزك</title>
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
      background: linear-gradient(135deg, #c9a961 0%, #b89851 100%);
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
    .reminder-icon {
      text-align: center;
      margin-bottom: 30px;
    }
    .reminder-icon svg {
      width: 80px;
      height: 80px;
    }
    .countdown-box {
      background: linear-gradient(135deg, #fff3cd 0%, #ffeaa7 100%);
      border-right: 4px solid #c9a961;
      padding: 25px;
      border-radius: 8px;
      margin-bottom: 30px;
      text-align: center;
    }
    .countdown-box h2 {
      margin: 0 0 10px 0;
      color: #856404;
      font-size: 24px;
    }
    .countdown-box p {
      margin: 0;
      color: #856404;
      font-size: 16px;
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
    .button {
      display: inline-block;
      background-color: #1a5632;
      color: var(--white);
      text-decoration: none;
      padding: 15px 40px;
      border-radius: 8px;
      font-weight: bold;
      text-align: center;
      margin: 20px 0;
    }
    .button:hover {
      background-color: #134426;
    }
    .tips-box {
      background-color: #e8f5e9;
      border-right: 4px solid #1a5632;
      padding: 20px;
      border-radius: 8px;
      margin-top: 30px;
    }
    .tips-box h3 {
      margin: 0 0 15px 0;
      color: #1a5632;
      font-size: 18px;
    }
    .tips-box ul {
      margin: 0;
      padding-right: 20px;
      color: #2e7d32;
    }
    .tips-box li {
      margin-bottom: 8px;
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
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>⏰ تذكير بحجزك القادم</h1>
      <p>موعدك بعد 24 ساعة!</p>
    </div>
    
    <div class="content">
      <div class="reminder-icon">
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="12" r="10" fill="#c9a961"/>
          <path d="M12 6V12L16 14" stroke="white" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </div>
      
      <h2 style="color: #1a5632; text-align: center; margin-bottom: 30px;">مرحباً ${booking.customerName}</h2>
      
      <div class="countdown-box">
        <h2>⏳ موعدك بعد 24 ساعة</h2>
        <p>نذكرك بحجزك القادم غداً. نتطلع لخدمتك!</p>
      </div>
      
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
          <span class="info-label">التاريخ:</span>
          <span class="info-value">${startDateFormatted}</span>
        </div>
        <div class="info-row">
          <span class="info-label">الوقت:</span>
          <span class="info-value">${startTimeFormatted}</span>
        </div>
        <div class="info-row">
          <span class="info-label">الموقع:</span>
          <span class="info-value">${booking.location}</span>
        </div>
      </div>
      
      <div style="text-align: center;">
        <a href="${booking.bookingUrl}" class="button">عرض تفاصيل الحجز</a>
      </div>
      
      <div class="tips-box">
        <h3>💡 نصائح مهمة:</h3>
        <ul>
          <li>تأكد من الوصول قبل الموعد بـ 15 دقيقة</li>
          <li>احتفظ برقم الحجز معك</li>
          <li>في حال وجود أي تغيير، يرجى التواصل معنا فوراً</li>
          <li>تحقق من حالة الطقس إذا كانت الفعالية في الهواء الطلق</li>
        </ul>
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
 * إنشاء رسالة واتساب للتذكير بالحجز
 */
function createBookingReminderWhatsAppMessage(booking: ReminderBookingDetails): string {
  const startDateFormatted = booking.startDate.toLocaleDateString('ar-SA');
  const startTimeFormatted = booking.startDate.toLocaleTimeString('ar-SA', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return `
⏰ *تذكير: موعدك بعد 24 ساعة!*

مرحباً *${booking.customerName}*،

نذكرك بحجزك القادم غداً في منصة المحفل.

📋 *تفاصيل الحجز:*
━━━━━━━━━━━━━━━━
🔢 رقم الحجز: #${booking.bookingId}
🎪 الخدمة: ${booking.serviceName}
📅 التاريخ: ${startDateFormatted}
🕐 الوقت: ${startTimeFormatted}
📍 الموقع: ${booking.location}

🔗 عرض تفاصيل الحجز:
${booking.bookingUrl}

💡 *نصائح مهمة:*
• تأكد من الوصول قبل الموعد بـ 15 دقيقة
• احتفظ برقم الحجز معك
• في حال وجود أي تغيير، تواصل معنا فوراً

نتطلع لخدمتك! 🌟
منصة المحفل
  `.trim();
}

/**
 * إرسال تذكير بالحجز عبر البريد الإلكتروني
 */
export async function sendBookingReminderEmail(booking: ReminderBookingDetails): Promise<boolean> {
  try {
    const emailHTML = createBookingReminderEmailHTML(booking);
    
    const success = await sendEmail({
      to: booking.customerEmail,
      subject: `⏰ تذكير: موعدك غداً - حجز #${booking.bookingId}`,
      html: emailHTML,
    });
    
    if (success) {
      console.log(`[Reminder Email] Sent to ${booking.customerEmail} for booking #${booking.bookingId}`);
    }
    
    return success;
  } catch (error) {
    console.error('[Reminder Email] Failed to send:', error);
    return false;
  }
}

/**
 * إرسال تذكير بالحجز عبر الواتساب
 */
export async function sendBookingReminderWhatsApp(booking: ReminderBookingDetails): Promise<boolean> {
  if (!booking.customerPhone) {
    console.warn('[Reminder WhatsApp] No phone number for booking #' + booking.bookingId);
    return false;
  }
  
  try {
    const message = createBookingReminderWhatsAppMessage(booking);
    
    const success = await sendWhatsApp({
      to: booking.customerPhone,
      message,
    });
    
    if (success) {
      console.log(`[Reminder WhatsApp] Sent to ${booking.customerPhone} for booking #${booking.bookingId}`);
    }
    
    return success;
  } catch (error) {
    console.error('[Reminder WhatsApp] Failed to send:', error);
    return false;
  }
}

/**
 * إرسال جميع تذكيرات الحجز (بريد + واتساب)
 */
export async function sendAllBookingReminders(booking: ReminderBookingDetails): Promise<void> {
  await sendBookingReminderEmail(booking);
  await sendBookingReminderWhatsApp(booking);
}

/**
 * فحص الحجوزات القادمة خلال 24 ساعة وإرسال التذكيرات
 */
export async function checkAndSendReminders(): Promise<void> {
  try {
    console.log('[Reminders] Checking for upcoming bookings...');
    
    // الحصول على الوقت الحالي والوقت بعد 24-25 ساعة
    const now = Date.now();
    const in24Hours = now + (24 * 60 * 60 * 1000);
    const in25Hours = now + (25 * 60 * 60 * 1000);
    
    // جلب جميع الحجوزات المؤكدة
    const allBookings = await db.getAllBookings();
    
    // فلترة الحجوزات التي ستبدأ خلال 24-25 ساعة
    const upcomingBookings = allBookings.filter(booking => {
      const startDate = Number(booking.startDate);
      return booking.status === 'confirmed' && startDate >= in24Hours && startDate <= in25Hours;
    });
    
    console.log(`[Reminders] Found ${upcomingBookings.length} bookings needing reminders`);
    
    // إرسال تذكير لكل حجز
    for (const booking of upcomingBookings) {
      try {
        // جلب معلومات الخدمة
        const service = await db.getServiceById(booking.serviceId);
        if (!service) continue;
        
        // جلب معلومات المستخدم
        const user = await db.getUserById(booking.userId);
        if (!user) continue;
        
        const bookingUrl = `https://almahfal.com/booking/${booking.id}`;
        
        await sendAllBookingReminders({
          bookingId: booking.id,
          customerName: user.name || 'عزيزي العميل',
          customerEmail: user.email || '',
          customerPhone: user.email || undefined, // TODO: إضافة حقل الهاتف
          serviceName: service.title,
          startDate: new Date(Number(booking.startDate)),
          endDate: new Date(Number(booking.endDate)),
          location: service.city,
          bookingUrl,
        });
        
        console.log(`[Reminders] Sent reminder for booking #${booking.id}`);
      } catch (error) {
        console.error(`[Reminders] Failed to send reminder for booking #${booking.id}:`, error);
      }
    }
    
    console.log('[Reminders] Reminder check completed');
  } catch (error) {
    console.error('[Reminders] Error in checkAndSendReminders:', error);
  }
}
