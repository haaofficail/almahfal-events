/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نظام إرسال SMS عبر Taqnyat
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * التكامل مع Taqnyat SMS API
 * https://taqnyat.sa/documentation
 * 
 * المتطلبات:
 * - TAQNYAT_BEARER_TOKEN: التوكن من لوحة تحكم Taqnyat
 * - TAQNYAT_SENDER_ID: اسم المرسل المعتمد (NASAQ)
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { ENV } from "./_core/env";

// ============================================
// الثوابت والإعدادات
// ============================================

const TAQNYAT_API_URL = "https://api.taqnyat.sa/v1/messages";

// ============================================
// أنواع البيانات
// ============================================

interface TaqnyatResponse {
  statusCode: number;
  messageId?: string;
  message?: string;
  cost?: number;
  currency?: string;
}

interface SendSmsResult {
  success: boolean;
  messageId?: string;
  error?: string;
  cost?: number;
}

// ============================================
// التحقق من الإعدادات
// ============================================

export function isTaqnyatConfigured(): boolean {
  const token = ENV.taqnyatBearerToken;
  const senderId = ENV.taqnyatSenderId;
  return !!(token && senderId && token.length > 0 && senderId.length > 0);
}

export function getTaqnyatStatus(): { configured: boolean; senderId?: string } {
  const configured = isTaqnyatConfigured();
  return {
    configured,
    senderId: configured ? ENV.taqnyatSenderId : undefined,
  };
}

// ============================================
// تنسيق رقم الجوال
// ============================================

export function formatPhoneNumber(phone: string): string {
  // إزالة المسافات والرموز
  let cleaned = phone.replace(/[\s\-\(\)]/g, "");
  
  // تحويل الأرقام العربية للإنجليزية
  const arabicNumerals = "٠١٢٣٤٥٦٧٨٩";
  for (let i = 0; i < 10; i++) {
    cleaned = cleaned.replace(new RegExp(arabicNumerals[i], "g"), i.toString());
  }
  
  // إزالة + من البداية
  if (cleaned.startsWith("+")) {
    cleaned = cleaned.substring(1);
  }
  
  // إضافة 966 إذا بدأ بـ 05
  if (cleaned.startsWith("05")) {
    cleaned = "966" + cleaned.substring(1);
  }
  
  // إضافة 966 إذا بدأ بـ 5
  if (cleaned.startsWith("5") && cleaned.length === 9) {
    cleaned = "966" + cleaned;
  }
  
  return cleaned;
}

// ============================================
// إرسال SMS
// ============================================

export async function sendSms(
  phone: string,
  message: string
): Promise<SendSmsResult> {
  // التحقق من الإعدادات
  if (!isTaqnyatConfigured()) {
    console.log("[Taqnyat] غير مُعد - سيتم محاكاة الإرسال");
    return {
      success: true,
      messageId: `demo_${Date.now()}`,
      error: undefined,
    };
  }

  const token = ENV.taqnyatBearerToken;
  const senderId = ENV.taqnyatSenderId;
  const formattedPhone = formatPhoneNumber(phone);

  console.log(`[Taqnyat] إرسال SMS إلى ${formattedPhone}`);

  try {
    const response = await fetch(TAQNYAT_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({
        recipients: [formattedPhone],
        body: message,
        sender: senderId,
      }),
    });

    const data: TaqnyatResponse = await response.json();

    if (data.statusCode === 200 || data.statusCode === 201) {
      console.log(`[Taqnyat] تم الإرسال بنجاح - ID: ${data.messageId}`);
      return {
        success: true,
        messageId: data.messageId,
        cost: data.cost,
      };
    } else {
      console.error(`[Taqnyat] فشل الإرسال: ${data.message}`);
      return {
        success: false,
        error: data.message || "فشل إرسال الرسالة",
      };
    }
  } catch (error) {
    console.error("[Taqnyat] خطأ في الاتصال:", error);
    return {
      success: false,
      error: "خطأ في الاتصال بخدمة الرسائل",
    };
  }
}

// ============================================
// إرسال OTP
// ============================================

export async function sendOtpSms(
  phone: string,
  otp: string
): Promise<SendSmsResult> {
  const message = `رمز التحقق الخاص بك في نَسَق: ${otp}\nصالح لمدة 90 ثانية فقط.\nلا تشاركه مع أحد.`;
  return sendSms(phone, message);
}

// ============================================
// قوالب الرسائل
// ============================================

export const SmsTemplates = {
  otp: (code: string) => 
    `رمز التحقق الخاص بك في نَسَق: ${code}\nصالح لمدة 90 ثانية فقط.\nلا تشاركه مع أحد.`,
  
  welcome: (name: string) =>
    `مرحباً ${name}! تم تسجيلك بنجاح في نَسَق - منصة إدارة الأعمال.`,
  
  bookingConfirmed: (bookingId: string) =>
    `تم تأكيد حجزك رقم ${bookingId} في نَسَق. شكراً لثقتك بنا!`,
  
  reminder: (eventName: string, date: string) =>
    `تذكير: مناسبتك "${eventName}" غداً ${date}. نتمنى لك مناسبة سعيدة!`,
};
