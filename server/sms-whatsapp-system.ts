/**
 * نظام SMS/WhatsApp عبر Unifonic
 * يدعم إرسال الرسائل النصية ورسائل WhatsApp للتذكيرات والإشعارات
 */

// نظام SMS/WhatsApp مستقل - لا يحتاج اتصال مباشر بقاعدة البيانات

// ============================================
// إعدادات Unifonic
// ============================================
interface UnifonicConfig {
  appSid: string;
  senderId: string;
  baseUrl: string;
}

// الإعدادات الافتراضية (يتم تحديثها من env)
const getUnifonicConfig = (): UnifonicConfig => ({
  appSid: process.env.UNIFONIC_APP_SID || "",
  senderId: process.env.UNIFONIC_SENDER_ID || "MAHFAL",
  baseUrl: "https://el.cloud.unifonic.com/rest",
});

// ============================================
// أنواع الرسائل
// ============================================
export type MessageType = "sms" | "whatsapp";

export interface SendMessageParams {
  to: string; // رقم الجوال (بصيغة دولية: 966501234567)
  message: string;
  type: MessageType;
  templateId?: string; // للرسائل القالبية في WhatsApp
}

export interface MessageResult {
  success: boolean;
  messageId?: string;
  error?: string;
  cost?: number;
}

// ============================================
// تنسيق رقم الجوال
// ============================================
export function formatPhoneNumber(phone: string): string {
  // إزالة أي أحرف غير رقمية
  let cleaned = phone.replace(/\D/g, "");
  
  // إذا بدأ بـ 0، استبدله بـ 966
  if (cleaned.startsWith("0")) {
    cleaned = "966" + cleaned.substring(1);
  }
  
  // إذا لم يبدأ بـ 966، أضفها
  if (!cleaned.startsWith("966")) {
    cleaned = "966" + cleaned;
  }
  
  return cleaned;
}

// ============================================
// إرسال SMS عبر Unifonic
// ============================================
export async function sendSMS(params: Omit<SendMessageParams, "type">): Promise<MessageResult> {
  const config = getUnifonicConfig();
  
  if (!config.appSid) {
    console.log("[SMS] Unifonic غير مفعّل - لم يتم تعيين UNIFONIC_APP_SID");
    return {
      success: false,
      error: "Unifonic غير مفعّل",
    };
  }

  const formattedPhone = formatPhoneNumber(params.to);
  
  try {
    const response = await fetch(`${config.baseUrl}/Messages/Send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        AppSid: config.appSid,
        Recipient: formattedPhone,
        Body: params.message,
        SenderID: config.senderId,
      }),
    });

    const data = await response.json();

    if (data.success === "true" || data.Success === "true") {
      console.log(`[SMS] تم إرسال رسالة إلى ${formattedPhone}`);
      return {
        success: true,
        messageId: data.data?.MessageID || data.MessageID,
        cost: parseFloat(data.data?.Cost || "0"),
      };
    } else {
      console.error(`[SMS] فشل إرسال رسالة: ${data.message || data.Message}`);
      return {
        success: false,
        error: data.message || data.Message || "فشل إرسال الرسالة",
      };
    }
  } catch (error) {
    console.error("[SMS] خطأ في الاتصال:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "خطأ في الاتصال",
    };
  }
}

// ============================================
// إرسال WhatsApp عبر Unifonic
// ============================================
export async function sendWhatsApp(params: Omit<SendMessageParams, "type">): Promise<MessageResult> {
  const config = getUnifonicConfig();
  
  if (!config.appSid) {
    console.log("[WhatsApp] Unifonic غير مفعّل - لم يتم تعيين UNIFONIC_APP_SID");
    return {
      success: false,
      error: "Unifonic غير مفعّل",
    };
  }

  const formattedPhone = formatPhoneNumber(params.to);
  
  try {
    const response = await fetch(`${config.baseUrl}/WhatsApp/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "AppSid": config.appSid,
      },
      body: JSON.stringify({
        recipient: formattedPhone,
        body: params.message,
        ...(params.templateId && { templateId: params.templateId }),
      }),
    });

    const data = await response.json();

    if (data.success === true || data.status === "sent") {
      console.log(`[WhatsApp] تم إرسال رسالة إلى ${formattedPhone}`);
      return {
        success: true,
        messageId: data.messageId || data.data?.messageId,
      };
    } else {
      console.error(`[WhatsApp] فشل إرسال رسالة: ${data.message || data.error}`);
      return {
        success: false,
        error: data.message || data.error || "فشل إرسال الرسالة",
      };
    }
  } catch (error) {
    console.error("[WhatsApp] خطأ في الاتصال:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "خطأ في الاتصال",
    };
  }
}

// ============================================
// إرسال رسالة (SMS أو WhatsApp)
// ============================================
export async function sendMessage(params: SendMessageParams): Promise<MessageResult> {
  if (params.type === "whatsapp") {
    return sendWhatsApp(params);
  }
  return sendSMS(params);
}

// ============================================
// قوالب الرسائل
// ============================================
export const MessageTemplates = {
  // تذكير قبل 7 أيام
  reminder7Days: (eventName: string, date: string) => 
    `تذكير من محفل 📅\n\nمناسبتك "${eventName}" بعد 7 أيام\nالتاريخ: ${date}\n\nنتمنى لك مناسبة سعيدة!`,
  
  // تذكير قبل 3 أيام
  reminder3Days: (eventName: string, date: string) => 
    `تذكير من محفل 📅\n\nمناسبتك "${eventName}" بعد 3 أيام\nالتاريخ: ${date}\n\nتأكد من جاهزية كل شيء!`,
  
  // تذكير قبل يوم
  reminder1Day: (eventName: string, date: string) => 
    `تذكير من محفل 📅\n\nمناسبتك "${eventName}" غداً!\nالتاريخ: ${date}\n\nنتمنى لك يوماً مميزاً!`,
  
  // تأكيد الحجز
  bookingConfirmed: (serviceName: string, date: string) => 
    `تم تأكيد حجزك ✅\n\nالخدمة: ${serviceName}\nالتاريخ: ${date}\n\nشكراً لاختيارك محفل!`,
  
  // رفض الحجز
  bookingRejected: (serviceName: string, reason?: string) => 
    `عذراً، تم رفض حجزك ❌\n\nالخدمة: ${serviceName}${reason ? `\nالسبب: ${reason}` : ""}\n\nيمكنك اختيار موعد آخر من خلال التطبيق.`,
  
  // إكمال الحجز
  bookingCompleted: (serviceName: string) => 
    `تم إكمال خدمتك بنجاح 🎉\n\nالخدمة: ${serviceName}\n\nنتمنى أن تكون راضياً عن الخدمة!\nلا تنسى تقييمنا في التطبيق.`,
  
  // OTP
  otpCode: (code: string) => 
    `رمز التحقق من محفل: ${code}\n\nصالح لمدة 5 دقائق.\nلا تشارك هذا الرمز مع أحد.`,
  
  // فاتورة جديدة
  newInvoice: (invoiceNumber: string, amount: number) => 
    `فاتورة جديدة من محفل 🧾\n\nرقم الفاتورة: ${invoiceNumber}\nالمبلغ: ${amount} ريال\n\nيمكنك الدفع من خلال التطبيق.`,
  
  // تذكير بالدفع
  paymentReminder: (invoiceNumber: string, amount: number) => 
    `تذكير بالدفع 💳\n\nرقم الفاتورة: ${invoiceNumber}\nالمبلغ المستحق: ${amount} ريال\n\nيرجى إتمام الدفع لتأكيد حجزك.`,
};

// ============================================
// إرسال تذكير SMS/WhatsApp
// ============================================
export interface SendReminderParams {
  userId: number;
  phone: string;
  eventName: string;
  eventDate: string;
  reminderType: "7_days" | "3_days" | "1_day";
  preferredChannel: "sms" | "whatsapp" | "both";
}

export async function sendReminderNotification(params: SendReminderParams): Promise<{
  sms?: MessageResult;
  whatsapp?: MessageResult;
}> {
  const { phone, eventName, eventDate, reminderType, preferredChannel } = params;
  
  // اختيار القالب المناسب
  let message: string;
  switch (reminderType) {
    case "7_days":
      message = MessageTemplates.reminder7Days(eventName, eventDate);
      break;
    case "3_days":
      message = MessageTemplates.reminder3Days(eventName, eventDate);
      break;
    case "1_day":
      message = MessageTemplates.reminder1Day(eventName, eventDate);
      break;
  }

  const results: { sms?: MessageResult; whatsapp?: MessageResult } = {};

  // إرسال حسب التفضيل
  if (preferredChannel === "sms" || preferredChannel === "both") {
    results.sms = await sendSMS({ to: phone, message });
  }
  
  if (preferredChannel === "whatsapp" || preferredChannel === "both") {
    results.whatsapp = await sendWhatsApp({ to: phone, message });
  }

  return results;
}

// ============================================
// إرسال إشعار حجز
// ============================================
export interface SendBookingNotificationParams {
  phone: string;
  type: "confirmed" | "rejected" | "completed";
  serviceName: string;
  date?: string;
  reason?: string;
  channel: "sms" | "whatsapp" | "both";
}

export async function sendBookingNotification(params: SendBookingNotificationParams): Promise<{
  sms?: MessageResult;
  whatsapp?: MessageResult;
}> {
  const { phone, type, serviceName, date, reason, channel } = params;
  
  let message: string;
  switch (type) {
    case "confirmed":
      message = MessageTemplates.bookingConfirmed(serviceName, date || "");
      break;
    case "rejected":
      message = MessageTemplates.bookingRejected(serviceName, reason);
      break;
    case "completed":
      message = MessageTemplates.bookingCompleted(serviceName);
      break;
  }

  const results: { sms?: MessageResult; whatsapp?: MessageResult } = {};

  if (channel === "sms" || channel === "both") {
    results.sms = await sendSMS({ to: phone, message });
  }
  
  if (channel === "whatsapp" || channel === "both") {
    results.whatsapp = await sendWhatsApp({ to: phone, message });
  }

  return results;
}

// ============================================
// إرسال OTP
// ============================================
export async function sendOTPMessage(phone: string, code: string): Promise<MessageResult> {
  const message = MessageTemplates.otpCode(code);
  
  // OTP يُرسل عبر SMS فقط للموثوقية
  return sendSMS({ to: phone, message });
}

// ============================================
// إرسال إشعار فاتورة
// ============================================
export async function sendInvoiceNotification(
  phone: string,
  invoiceNumber: string,
  amount: number,
  type: "new" | "reminder",
  channel: "sms" | "whatsapp" | "both" = "sms"
): Promise<{ sms?: MessageResult; whatsapp?: MessageResult }> {
  const message = type === "new" 
    ? MessageTemplates.newInvoice(invoiceNumber, amount)
    : MessageTemplates.paymentReminder(invoiceNumber, amount);

  const results: { sms?: MessageResult; whatsapp?: MessageResult } = {};

  if (channel === "sms" || channel === "both") {
    results.sms = await sendSMS({ to: phone, message });
  }
  
  if (channel === "whatsapp" || channel === "both") {
    results.whatsapp = await sendWhatsApp({ to: phone, message });
  }

  return results;
}

// ============================================
// التحقق من حالة Unifonic
// ============================================
export function isUnifonicEnabled(): boolean {
  return !!process.env.UNIFONIC_APP_SID;
}

// ============================================
// جلب رصيد Unifonic
// ============================================
export async function getUnifonicBalance(): Promise<{
  success: boolean;
  balance?: number;
  currency?: string;
  error?: string;
}> {
  const config = getUnifonicConfig();
  
  if (!config.appSid) {
    return { success: false, error: "Unifonic غير مفعّل" };
  }

  try {
    const response = await fetch(`${config.baseUrl}/Account/GetBalance`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        AppSid: config.appSid,
      }),
    });

    const data = await response.json();

    if (data.success === "true") {
      return {
        success: true,
        balance: parseFloat(data.data?.Balance || "0"),
        currency: data.data?.CurrencyCode || "SAR",
      };
    } else {
      return {
        success: false,
        error: data.message || "فشل جلب الرصيد",
      };
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "خطأ في الاتصال",
    };
  }
}

// ============================================
// تصدير الدوال
// ============================================
export default {
  sendSMS,
  sendWhatsApp,
  sendMessage,
  sendReminderNotification,
  sendBookingNotification,
  sendOTPMessage,
  sendInvoiceNotification,
  isUnifonicEnabled,
  getUnifonicBalance,
  formatPhoneNumber,
  MessageTemplates,
};
