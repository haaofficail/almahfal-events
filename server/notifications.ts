import { getDb } from "./db";
import { notifications } from "../drizzle/schema";
import { notifyOwner } from "./_core/notification";

/**
 * أنواع الإشعارات المدعومة
 */
export type NotificationType = 
  | 'booking_created' | 'booking_confirmed' | 'booking_cancelled' | 'booking_reminder'
  | 'payment_success' | 'payment_failed' | 'payment_refund'
  | 'review_request' | 'review_reply'
  | 'promotion' | 'announcement' | 'system' | 'custom';

/**
 * قنوات الإشعارات
 */
export type NotificationChannel = 'app' | 'email' | 'whatsapp';

interface NotificationData {
  userId: number;
  type: NotificationType;
  title: string;
  message: string;
  relatedId?: number;
  channels?: NotificationChannel[];
}

/**
 * إنشاء إشعار جديد
 */
export async function createNotification(data: NotificationData) {
  const db = await getDb();
  if (!db) {
    console.warn("[Notifications] Database not available");
    return null;
  }

  try {
    // حفظ الإشعار في قاعدة البيانات
    await db.insert(notifications).values({
      userId: data.userId,
      type: data.type,
      title: data.title,
      message: data.message,
      relatedId: data.relatedId,
      isRead: false,
      createdAt: new Date(),
    });

    const notificationId = 1; // سيتم توليده تلقائياً من قاعدة البيانات

    // إرسال الإشعار عبر القنوات المحددة
    const channels = data.channels || ['app'];
    
    if (channels.includes('email')) {
      await sendEmailNotification(data);
    }
    
    if (channels.includes('whatsapp')) {
      await sendWhatsAppNotification(data);
    }

    return notificationId;
  } catch (error) {
    console.error("[Notifications] Error creating notification:", error);
    return null;
  }
}

/**
 * إرسال بريد إلكتروني مخصص
 */
export async function sendEmail(params: { to: string; subject: string; html: string }): Promise<boolean> {
  try {
    // TODO: تكامل مع خدمة البريد الإلكتروني (SendGrid, AWS SES, إلخ)
    console.log("[Email] Sending email:", {
      to: params.to,
      subject: params.subject,
    });
    
    // مثال على التكامل:
    // const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${process.env.SENDGRID_API_KEY}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({
    //     personalizations: [{ to: [{ email: params.to }] }],
    //     from: { email: 'noreply@almahfal.com', name: 'منصة المحفل' },
    //     subject: params.subject,
    //     content: [{ type: 'text/html', value: params.html }],
    //   }),
    // });
    // return response.ok;
    
    return true;
  } catch (error) {
    console.error("[Email] Error sending email:", error);
    return false;
  }
}

/**
 * إرسال رسالة واتساب مخصصة
 */
export async function sendWhatsApp(params: { to: string; message: string }): Promise<boolean> {
  try {
    // TODO: تكامل مع WhatsApp Business API
    console.log("[WhatsApp] Sending message:", {
      to: params.to,
      message: params.message.substring(0, 100) + '...',
    });
    
    // مثال على التكامل:
    // const response = await fetch(`https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({
    //     messaging_product: 'whatsapp',
    //     to: params.to,
    //     type: 'text',
    //     text: { body: params.message },
    //   }),
    // });
    // return response.ok;
    
    return true;
  } catch (error) {
    console.error("[WhatsApp] Error sending message:", error);
    return false;
  }
}

/**
 * إرسال إشعار عبر البريد الإلكتروني
 */
async function sendEmailNotification(data: NotificationData) {
  try {
    // TODO: تكامل مع خدمة البريد الإلكتروني
    // يمكن استخدام SendGrid, AWS SES, أو أي خدمة أخرى
    console.log("[Email] Sending notification:", {
      to: `user_${data.userId}@example.com`,
      subject: data.title,
      body: data.message,
    });
    
    // مثال على استخدام fetch لإرسال البريد
    // await fetch('https://api.emailservice.com/send', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({
    //     to: userEmail,
    //     subject: data.title,
    //     html: emailTemplate(data),
    //   }),
    // });
    
    return true;
  } catch (error) {
    console.error("[Email] Error sending notification:", error);
    return false;
  }
}

/**
 * إرسال إشعار عبر الواتساب
 */
async function sendWhatsAppNotification(data: NotificationData) {
  try {
    // TODO: تكامل مع WhatsApp Business API
    console.log("[WhatsApp] Sending notification:", {
      to: `user_${data.userId}`,
      message: `${data.title}\n\n${data.message}`,
    });
    
    // مثال على استخدام WhatsApp Business API
    // const phoneNumber = await getUserPhoneNumber(data.userId);
    // if (phoneNumber) {
    //   await fetch('https://graph.facebook.com/v18.0/YOUR_PHONE_NUMBER_ID/messages', {
    //     method: 'POST',
    //     headers: {
    //       'Authorization': `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
    //       'Content-Type': 'application/json',
    //     },
    //     body: JSON.stringify({
    //       messaging_product: 'whatsapp',
    //       to: phoneNumber,
    //       type: 'text',
    //       text: { body: `${data.title}\n\n${data.message}` },
    //     }),
    //   });
    // }
    
    return true;
  } catch (error) {
    console.error("[WhatsApp] Error sending notification:", error);
    return false;
  }
}

/**
 * إشعار عند حجز جديد
 */
export async function notifyNewBooking(userId: number, bookingId: number, serviceName: string) {
  // إشعار العميل
  await createNotification({
    userId,
    type: 'booking_created',
    title: 'تم إنشاء الحجز بنجاح',
    message: `تم إنشاء حجزك لخدمة "${serviceName}" بنجاح. سيتم مراجعته والرد عليك قريباً.`,
    relatedId: bookingId,
    channels: ['app', 'email', 'whatsapp'],
  });

  // إشعار المالك
  await notifyOwner({
    title: 'حجز جديد',
    content: `تم إنشاء حجز جديد (#${bookingId}) لخدمة "${serviceName}"`,
  });
}

/**
 * إشعار عند تأكيد الحجز
 */
export async function notifyBookingConfirmed(userId: number, bookingId: number, serviceName: string, startDate: Date) {
  await createNotification({
    userId,
    type: 'booking_created',
    title: 'تم تأكيد حجزك',
    message: `تم تأكيد حجزك (#${bookingId}) لخدمة "${serviceName}". موعد الحجز: ${startDate.toLocaleDateString('ar-SA')}`,
    relatedId: bookingId,
    channels: ['app', 'email', 'whatsapp'],
  });
}

/**
 * إشعار عند إلغاء الحجز
 */
export async function notifyBookingCancelled(userId: number, bookingId: number, serviceName: string, reason?: string) {
  await createNotification({
    userId,
    type: 'booking_created',
    title: 'تم إلغاء حجزك',
    message: `تم إلغاء حجزك (#${bookingId}) لخدمة "${serviceName}". ${reason ? `السبب: ${reason}` : ''}`,
    relatedId: bookingId,
    channels: ['app', 'email', 'whatsapp'],
  });
}

/**
 * إشعار عند نجاح الدفع
 */
export async function notifyPaymentSuccess(userId: number, bookingId: number, amount: string, serviceName: string) {
  await createNotification({
    userId,
    type: 'payment_success',
    title: 'تم الدفع بنجاح',
    message: `تم استلام دفعتك بمبلغ ${amount} ر.س لحجز خدمة "${serviceName}". شكراً لك!`,
    relatedId: bookingId,
    channels: ['app', 'email', 'whatsapp'],
  });

  // إشعار المالك
  await notifyOwner({
    title: 'دفعة جديدة',
    content: `تم استلام دفعة بمبلغ ${amount} ر.س للحجز #${bookingId}`,
  });
}

/**
 * إشعار تذكير قبل موعد الحجز
 */
export async function notifyBookingReminder(userId: number, bookingId: number, serviceName: string, startDate: Date, hoursBeforeEvent: number) {
  const timeText = hoursBeforeEvent === 24 ? 'غداً' : `بعد ${hoursBeforeEvent} ساعة`;
  
  await createNotification({
    userId,
    type: 'booking_reminder',
    title: 'تذكير بموعد حجزك',
    message: `تذكير: حجزك (#${bookingId}) لخدمة "${serviceName}" ${timeText} في ${startDate.toLocaleString('ar-SA')}`,
    relatedId: bookingId,
    channels: ['app', 'whatsapp'],
  });
}

/**
 * إشعار عند إضافة تقييم جديد
 */
export async function notifyNewReview(userId: number, serviceId: number, serviceName: string, rating: number) {
  await createNotification({
    userId,
    type: 'review_request',
    title: 'شكراً على تقييمك',
    message: `شكراً لتقييمك (${rating} نجوم) لخدمة "${serviceName}". رأيك يهمنا!`,
    relatedId: serviceId,
    channels: ['app'],
  });
}

/**
 * إنشاء رابط واتساب مباشر
 */
export function createWhatsAppLink(phoneNumber: string, message: string): string {
  // إزالة الرموز غير الرقمية من رقم الهاتف
  const cleanPhone = phoneNumber.replace(/[^\d+]/g, '');
  // ترميز الرسالة
  const encodedMessage = encodeURIComponent(message);
  // إنشاء الرابط
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}

/**
 * إنشاء رسالة واتساب لتأكيد الحجز
 */
export function createBookingWhatsAppMessage(bookingId: number, serviceName: string, startDate: Date, totalPrice: string): string {
  return `مرحباً! 👋

تم تأكيد حجزك بنجاح ✅

📋 رقم الحجز: #${bookingId}
🎯 الخدمة: ${serviceName}
📅 التاريخ: ${startDate.toLocaleDateString('ar-SA')}
💰 المبلغ: ${totalPrice} ر.س

شكراً لاختيارك منصة المحفل! 🌟`;
}
