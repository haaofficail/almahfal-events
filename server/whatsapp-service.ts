/**
 * ═══════════════════════════════════════════════════════════════
 * 📱 WhatsApp Service — خدمة واتساب المؤسسية
 * 
 * خدمة مركزية لإرسال رسائل واتساب عبر مقدمي خدمة مختلفين.
 * تدعم: WhatsApp Cloud API, Green API, UltraMsg, 360dialog, Twilio, WATI
 * 
 * المورد يربط حسابه عبر QR Code في بوابة نسق
 * الرسائل تُرسل من حساب المورد أو من حساب محفل المركزي
 * ═══════════════════════════════════════════════════════════════
 */

import { getDb } from "./db";
import { 
  whatsappAccounts, whatsappMessages, whatsappTemplates,
  whatsappNotificationSettings, whatsappCampaigns,
  whatsappContacts, whatsappContactGroups
} from "../drizzle/schema";
import { eq, and, desc, sql, like, inArray } from "drizzle-orm";

// ============================================================================
// Types
// ============================================================================

export type WhatsappProvider = "whatsapp_cloud" | "360dialog" | "twilio" | "wati" | "ultramsg" | "green_api" | "custom";

export interface SendMessageParams {
  accountId: number;
  recipientPhone: string;
  recipientName?: string;
  recipientUserId?: number;
  messageBody: string;
  messageType?: "text" | "template" | "image" | "video" | "document" | "audio" | "location";
  mediaUrl?: string;
  templateId?: number;
  bookingId?: number;
  campaignId?: number;
  context?: "manual" | "auto_notification" | "campaign" | "reminder" | "system";
  senderUserId?: number;
}

export interface ProviderConfig {
  apiKey?: string;
  apiSecret?: string;
  accessToken?: string;
  businessAccountId?: string;
  phoneNumberId?: string;
  instanceId?: string;
  apiBaseUrl?: string;
}

export interface SendResult {
  success: boolean;
  externalMessageId?: string;
  error?: string;
  errorCode?: string;
}

// ============================================================================
// المتغيرات المتاحة للقوالب (Template Variables)
// ============================================================================

export const TEMPLATE_VARIABLES = [
  // بيانات العميل
  { key: "customer_name", label: "اسم العميل", category: "العميل", example: "أحمد محمد" },
  { key: "customer_first_name", label: "الاسم الأول", category: "العميل", example: "أحمد" },
  { key: "customer_last_name", label: "الاسم الأخير", category: "العميل", example: "محمد" },
  { key: "customer_phone", label: "رقم جوال العميل", category: "العميل", example: "+966501234567" },
  { key: "customer_location", label: "موقع العميل", category: "العميل", example: "الرياض" },
  
  // بيانات الحجز
  { key: "booking_number", label: "رقم الحجز", category: "الحجز", example: "RES-2026-001234" },
  { key: "service_name", label: "اسم الخدمة", category: "الحجز", example: "قاعة فاخرة" },
  { key: "booking_date", label: "تاريخ الحجز", category: "الحجز", example: "02/10/2026" },
  { key: "booking_start", label: "بداية الحجز", category: "الحجز", example: "10:00 ص" },
  { key: "booking_end", label: "نهاية الحجز", category: "الحجز", example: "06:00 م" },
  { key: "nights_count", label: "عدد الليالي", category: "الحجز", example: "3" },
  { key: "quantity", label: "الكمية", category: "الحجز", example: "1" },
  { key: "option_name", label: "اسم الاختيار", category: "الحجز", example: "الباقة الذهبية" },
  
  // بيانات مقدمي الخدمة
  { key: "provider_name", label: "مقدمي الخدمة", category: "مقدم الخدمة", example: "د. سارة أحمد" },
  { key: "facility_name", label: "اسم المنشأة", category: "مقدم الخدمة", example: "مركز محفل" },
  { key: "branch_location", label: "موقع الفرع", category: "مقدم الخدمة", example: "https://maps.google.com/place/riyadh" },
  
  // بيانات مالية
  { key: "invoice_amount", label: "الفاتورة", category: "المالية", example: "1,500 ر.س" },
  { key: "paid_amount", label: "المبلغ المدفوع في الفاتورة", category: "المالية", example: "500 ر.س" },
  { key: "remaining_amount", label: "المبلغ المتبقي في الفاتورة", category: "المالية", example: "1,000 ر.س" },
  { key: "invoice_link", label: "رابط الفاتورة", category: "المالية", example: "https://mahfal.com/invoice/123" },
  
  // روابط
  { key: "qr_code_image", label: "صورة للكيو اركود", category: "روابط", example: "[QR Code]" },
  { key: "meeting_link", label: "رابط الاجتماع", category: "روابط", example: "https://meet.google.com/abc" },
  
  // حقول مخصصة
  { key: "custom_fields_client", label: "الحقول المخصصة المنشورة للعميل", category: "مخصص", example: "ملاحظات خاصة" },
  { key: "custom_fields_product", label: "الحقول المخصصة المنشورة للمنتج", category: "مخصص", example: "مواصفات إضافية" },
  
  // واتساب
  { key: "whatsapp_name", label: "الاسم في الواتساب", category: "واتساب", example: "أبو محمد" },
  { key: "contact_name", label: "الاسم في جهات الاتصال", category: "واتساب", example: "أحمد - عميل VIP" },
];

// ============================================================================
// القوالب الافتراضية (System Templates)
// ============================================================================

export const SYSTEM_TEMPLATES = [
  {
    slug: "booking_confirmation",
    name: "تأكيد حجز",
    category: "booking_confirmed" as const,
    bodyTemplate: `نود إبلاغك بأنه تم تأكيد حجزك ✅
الحجز: {{service_name}}
رقم الحجز: {{booking_number}}
التاريخ: {{booking_date}}
الموظف: {{provider_name}}
الموقع: {{branch_location}}

شكراً لاختيارك محفل 🌟`,
  },
  {
    slug: "booking_reminder",
    name: "تذكير بحجز قريب",
    category: "booking_reminder" as const,
    bodyTemplate: `نود تذكيرك بأنه لديك حجز قريب 📅
الحجز: {{service_name}}
رقم الحجز: {{booking_number}}
التاريخ: {{booking_date}}
الموظف: {{provider_name}}
الموقع: {{branch_location}}
{{custom_fields_product}}`,
  },
  {
    slug: "booking_created",
    name: "حجز جديد",
    category: "booking_created" as const,
    bodyTemplate: `تم إنشاء حجز جديد 🆕
الحجز: {{service_name}}
رقم الحجز: {{booking_number}}
العميل: {{customer_name}}
التاريخ: {{booking_date}}
رقم الجوال: {{customer_phone}}`,
  },
  {
    slug: "booking_cancelled",
    name: "إلغاء حجز",
    category: "booking_cancelled" as const,
    bodyTemplate: `تم إلغاء الحجز ❌
رقم الحجز: {{booking_number}}
الخدمة: {{service_name}}
التاريخ: {{booking_date}}

نأسف لذلك ونتمنى خدمتك مستقبلاً.`,
  },
  {
    slug: "payment_received",
    name: "استلام دفعة",
    category: "payment_received" as const,
    bodyTemplate: `تم استلام الدفعة بنجاح 💰
رقم الحجز: {{booking_number}}
المبلغ المدفوع: {{paid_amount}}
المبلغ المتبقي: {{remaining_amount}}
رابط الفاتورة: {{invoice_link}}`,
  },
  {
    slug: "welcome_message",
    name: "رسالة ترحيب",
    category: "welcome" as const,
    bodyTemplate: `أهلاً وسهلاً {{customer_name}} 👋
مرحباً بك في {{facility_name}}
نسعد بخدمتك ونتمنى لك تجربة مميزة.`,
  },
  {
    slug: "provider_reminder",
    name: "تذكير لمقدم الخدمة",
    category: "booking_reminder" as const,
    bodyTemplate: `إرسال إشعار لمقدم الخدمة لتذكيره بالحجز قبل
الحجز: {{service_name}}
رقم الحجز: {{booking_number}}
التاريخ: {{booking_date}}
العميل: {{customer_name}}
الموقع: {{branch_location}}`,
  },
];

// ============================================================================
// خدمة الإرسال (Provider Adapters)
// ============================================================================

/**
 * إرسال رسالة عبر المزود المناسب
 * هذه الدالة هي نقطة الاتصال الوحيدة مع مقدمي خدمة واتساب
 */
export async function sendWhatsappMessage(params: SendMessageParams): Promise<SendResult> {
  const db = (await getDb())!;
  
  // جلب حساب الواتساب
  const [account] = await db.select().from(whatsappAccounts).where(eq(whatsappAccounts.id, params.accountId));
  if (!account) {
    return { success: false, error: "حساب الواتساب غير موجود", errorCode: "ACCOUNT_NOT_FOUND" };
  }
  
  if (account.status !== "active") {
    return { success: false, error: "حساب الواتساب غير نشط", errorCode: "ACCOUNT_INACTIVE" };
  }
  
  // التحقق من حد الرسائل اليومي
  if (account.messagesSentToday && account.dailyLimit && account.messagesSentToday >= account.dailyLimit) {
    return { success: false, error: "تم تجاوز حد الرسائل اليومي", errorCode: "DAILY_LIMIT_EXCEEDED" };
  }
  
  // تسجيل الرسالة في قاعدة البيانات
  const [message] = await db.insert(whatsappMessages).values({
    accountId: params.accountId,
    recipientPhone: params.recipientPhone,
    recipientName: params.recipientName,
    recipientUserId: params.recipientUserId,
    messageBody: params.messageBody,
    messageType: params.messageType || "text",
    mediaUrl: params.mediaUrl,
    templateId: params.templateId,
    bookingId: params.bookingId,
    campaignId: params.campaignId,
    context: params.context || "manual",
    senderUserId: params.senderUserId,
    status: "queued",
  }).$returningId();
  
  const messageId = message.id;
  
  // إرسال عبر المزود المناسب
  const config: ProviderConfig = {
    apiKey: account.apiKey || undefined,
    apiSecret: account.apiSecret || undefined,
    accessToken: account.accessToken || undefined,
    businessAccountId: account.businessAccountId || undefined,
    phoneNumberId: account.phoneNumberId || undefined,
    instanceId: account.instanceId || undefined,
    apiBaseUrl: account.apiBaseUrl || undefined,
  };
  
  let result: SendResult;
  
  try {
    switch (account.provider) {
      case "green_api":
        result = await sendViaGreenApi(config, params);
        break;
      case "ultramsg":
        result = await sendViaUltraMsg(config, params);
        break;
      case "whatsapp_cloud":
        result = await sendViaCloudApi(config, params);
        break;
      case "360dialog":
        result = await sendVia360Dialog(config, params);
        break;
      case "twilio":
        result = await sendViaTwilio(config, params);
        break;
      case "wati":
        result = await sendViaWati(config, params);
        break;
      default:
        result = await sendViaCustom(config, params);
    }
  } catch (error: any) {
    result = { success: false, error: error.message, errorCode: "PROVIDER_ERROR" };
  }
  
  // تحديث حالة الرسالة
  await db.update(whatsappMessages)
    .set({
      status: result.success ? "sent" : "failed",
      externalMessageId: result.externalMessageId,
      errorMessage: result.error,
      errorCode: result.errorCode,
      sentAt: result.success ? new Date() : undefined,
    })
    .where(eq(whatsappMessages.id, messageId));
  
  // تحديث عداد الرسائل اليومي
  if (result.success) {
    await db.update(whatsappAccounts)
      .set({
        messagesSentToday: sql`${whatsappAccounts.messagesSentToday} + 1`,
        lastMessageAt: new Date(),
      })
      .where(eq(whatsappAccounts.id, params.accountId));
  }
  
  return result;
}

// ============================================================================
// Provider Adapters — كل مزود له adapter خاص
// ============================================================================

/** Green API — يدعم QR Code ربط */
async function sendViaGreenApi(config: ProviderConfig, params: SendMessageParams): Promise<SendResult> {
  const baseUrl = config.apiBaseUrl || "https://api.green-api.com";
  const instanceId = config.instanceId;
  const apiToken = config.apiKey;
  
  if (!instanceId || !apiToken) {
    return { success: false, error: "بيانات Green API غير مكتملة", errorCode: "MISSING_CREDENTIALS" };
  }
  
  const chatId = `${params.recipientPhone.replace(/\+/g, "")}@c.us`;
  
  try {
    // إرسال ملف/صورة/فيديو/مستند عبر URL
    if (params.mediaUrl && params.messageType && ["image", "video", "document", "audio"].includes(params.messageType)) {
      const url = `${baseUrl}/waInstance${instanceId}/sendFileByUrl/${apiToken}`;
      const ext = params.mediaUrl.split(".").pop()?.split("?")[0] || "file";
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatId,
          urlFile: params.mediaUrl,
          fileName: `file.${ext}`,
          caption: params.messageBody || "",
        }),
      });
      const data = await response.json();
      if (data.idMessage) {
        return { success: true, externalMessageId: data.idMessage };
      }
      return { success: false, error: data.message || "فشل إرسال الملف", errorCode: "SEND_FAILED" };
    }
    
    // إرسال موقع
    if (params.messageType === "location" && params.mediaUrl) {
      const [lat, lng] = params.mediaUrl.split(",");
      const url = `${baseUrl}/waInstance${instanceId}/sendLocation/${apiToken}`;
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatId,
          latitude: parseFloat(lat),
          longitude: parseFloat(lng),
          nameLocation: params.recipientName || "",
        }),
      });
      const data = await response.json();
      if (data.idMessage) {
        return { success: true, externalMessageId: data.idMessage };
      }
      return { success: false, error: data.message || "فشل إرسال الموقع", errorCode: "SEND_FAILED" };
    }
    
    // إرسال رسالة نصية
    const url = `${baseUrl}/waInstance${instanceId}/sendMessage/${apiToken}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chatId,
        message: params.messageBody,
      }),
    });
    
    const data = await response.json();
    if (data.idMessage) {
      return { success: true, externalMessageId: data.idMessage };
    }
    return { success: false, error: data.message || "فشل الإرسال", errorCode: "SEND_FAILED" };
  } catch (error: any) {
    return { success: false, error: error.message, errorCode: "NETWORK_ERROR" };
  }
}

/** UltraMsg */
async function sendViaUltraMsg(config: ProviderConfig, params: SendMessageParams): Promise<SendResult> {
  const instanceId = config.instanceId;
  const token = config.apiKey;
  
  if (!instanceId || !token) {
    return { success: false, error: "بيانات UltraMsg غير مكتملة", errorCode: "MISSING_CREDENTIALS" };
  }
  
  try {
    const url = `https://api.ultramsg.com/${instanceId}/messages/chat`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        to: params.recipientPhone,
        body: params.messageBody,
      }),
    });
    
    const data = await response.json();
    if (data.sent === "true" || data.sent === true) {
      return { success: true, externalMessageId: data.id?.toString() };
    }
    return { success: false, error: data.error || "فشل الإرسال", errorCode: "SEND_FAILED" };
  } catch (error: any) {
    return { success: false, error: error.message, errorCode: "NETWORK_ERROR" };
  }
}

/** WhatsApp Cloud API (Meta) */
async function sendViaCloudApi(config: ProviderConfig, params: SendMessageParams): Promise<SendResult> {
  const phoneNumberId = config.phoneNumberId;
  const accessToken = config.accessToken;
  
  if (!phoneNumberId || !accessToken) {
    return { success: false, error: "بيانات Cloud API غير مكتملة", errorCode: "MISSING_CREDENTIALS" };
  }
  
  try {
    const url = `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: params.recipientPhone.replace(/\+/g, ""),
        type: "text",
        text: { body: params.messageBody },
      }),
    });
    
    const data = await response.json();
    if (data.messages?.[0]?.id) {
      return { success: true, externalMessageId: data.messages[0].id };
    }
    return { success: false, error: data.error?.message || "فشل الإرسال", errorCode: data.error?.code?.toString() || "SEND_FAILED" };
  } catch (error: any) {
    return { success: false, error: error.message, errorCode: "NETWORK_ERROR" };
  }
}

/** 360dialog */
async function sendVia360Dialog(config: ProviderConfig, params: SendMessageParams): Promise<SendResult> {
  const apiKey = config.apiKey;
  if (!apiKey) {
    return { success: false, error: "مفتاح 360dialog غير موجود", errorCode: "MISSING_CREDENTIALS" };
  }
  
  try {
    const url = "https://waba.360dialog.io/v1/messages";
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "D360-API-KEY": apiKey,
      },
      body: JSON.stringify({
        to: params.recipientPhone.replace(/\+/g, ""),
        type: "text",
        text: { body: params.messageBody },
      }),
    });
    
    const data = await response.json();
    if (data.messages?.[0]?.id) {
      return { success: true, externalMessageId: data.messages[0].id };
    }
    return { success: false, error: data.meta?.developer_message || "فشل الإرسال", errorCode: "SEND_FAILED" };
  } catch (error: any) {
    return { success: false, error: error.message, errorCode: "NETWORK_ERROR" };
  }
}

/** Twilio */
async function sendViaTwilio(config: ProviderConfig, params: SendMessageParams): Promise<SendResult> {
  const accountSid = config.businessAccountId;
  const authToken = config.apiSecret;
  const fromNumber = config.phoneNumberId;
  
  if (!accountSid || !authToken || !fromNumber) {
    return { success: false, error: "بيانات Twilio غير مكتملة", errorCode: "MISSING_CREDENTIALS" };
  }
  
  try {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    const body = new URLSearchParams({
      To: `whatsapp:${params.recipientPhone}`,
      From: `whatsapp:${fromNumber}`,
      Body: params.messageBody,
    });
    
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Authorization": "Basic " + Buffer.from(`${accountSid}:${authToken}`).toString("base64"),
      },
      body: body.toString(),
    });
    
    const data = await response.json();
    if (data.sid) {
      return { success: true, externalMessageId: data.sid };
    }
    return { success: false, error: data.message || "فشل الإرسال", errorCode: data.code?.toString() || "SEND_FAILED" };
  } catch (error: any) {
    return { success: false, error: error.message, errorCode: "NETWORK_ERROR" };
  }
}

/** WATI */
async function sendViaWati(config: ProviderConfig, params: SendMessageParams): Promise<SendResult> {
  const apiKey = config.apiKey;
  const baseUrl = config.apiBaseUrl || "https://live-server.wati.io";
  
  if (!apiKey) {
    return { success: false, error: "مفتاح WATI غير موجود", errorCode: "MISSING_CREDENTIALS" };
  }
  
  try {
    const url = `${baseUrl}/api/v1/sendSessionMessage/${params.recipientPhone.replace(/\+/g, "")}`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        messageText: params.messageBody,
      }),
    });
    
    const data = await response.json();
    if (data.result) {
      return { success: true, externalMessageId: data.info?.id };
    }
    return { success: false, error: data.info || "فشل الإرسال", errorCode: "SEND_FAILED" };
  } catch (error: any) {
    return { success: false, error: error.message, errorCode: "NETWORK_ERROR" };
  }
}

/** Custom Provider */
async function sendViaCustom(config: ProviderConfig, params: SendMessageParams): Promise<SendResult> {
  const baseUrl = config.apiBaseUrl;
  const apiKey = config.apiKey;
  
  if (!baseUrl || !apiKey) {
    return { success: false, error: "بيانات المزود المخصص غير مكتملة", errorCode: "MISSING_CREDENTIALS" };
  }
  
  try {
    const response = await fetch(baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        to: params.recipientPhone,
        message: params.messageBody,
        type: params.messageType || "text",
        media_url: params.mediaUrl,
      }),
    });
    
    const data = await response.json();
    return { success: true, externalMessageId: data.id?.toString() };
  } catch (error: any) {
    return { success: false, error: error.message, errorCode: "NETWORK_ERROR" };
  }
}

// ============================================================================
// دوال مساعدة
// ============================================================================

/**
 * استبدال المتغيرات في القالب بالقيم الفعلية
 */
export function renderTemplate(template: string, variables: Record<string, string>): string {
  let rendered = template;
  for (const [key, value] of Object.entries(variables)) {
    rendered = rendered.replace(new RegExp(`\\{\\{${key}\\}\\}`, "g"), value || "");
  }
  // إزالة أي متغيرات لم يتم استبدالها
  rendered = rendered.replace(/\{\{[^}]+\}\}/g, "");
  return rendered.trim();
}

/**
 * جلب الحساب الافتراضي لمنشأة أو للنظام
 */
export async function getDefaultAccount(facilityId?: number): Promise<typeof whatsappAccounts.$inferSelect | null> {
  const db = (await getDb())!;
  
  if (facilityId) {
    // جلب حساب المنشأة الافتراضي
    const [account] = await db.select().from(whatsappAccounts)
      .where(and(
        eq(whatsappAccounts.facilityId, facilityId),
        eq(whatsappAccounts.status, "active"),
        eq(whatsappAccounts.isDefault, true),
      ));
    if (account) return account;
    
    // أو أي حساب نشط للمنشأة
    const [anyAccount] = await db.select().from(whatsappAccounts)
      .where(and(
        eq(whatsappAccounts.facilityId, facilityId),
        eq(whatsappAccounts.status, "active"),
      ));
    if (anyAccount) return anyAccount;
  }
  
  // حساب النظام الافتراضي (بدون facilityId)
  const [systemAccount] = await db.select().from(whatsappAccounts)
    .where(and(
      eq(whatsappAccounts.status, "active"),
      eq(whatsappAccounts.isDefault, true),
    ));
  
  return systemAccount || null;
}

/**
 * إرسال إشعار واتساب تلقائي بناءً على حدث
 */
export async function sendAutoNotification(
  eventType: string,
  recipientPhone: string,
  recipientName: string,
  variables: Record<string, string>,
  facilityId?: number,
  bookingId?: number,
): Promise<SendResult> {
  const db = (await getDb())!;
  
  // جلب إعدادات الإشعار لهذا الحدث
  const conditions = [eq(whatsappNotificationSettings.eventType, eventType as any)];
  if (facilityId) {
    conditions.push(eq(whatsappNotificationSettings.facilityId, facilityId));
  }
  
  const [setting] = await db.select().from(whatsappNotificationSettings)
    .where(and(...conditions));
  
  if (!setting || !setting.isEnabled) {
    return { success: false, error: "الإشعار التلقائي غير مفعل", errorCode: "NOTIFICATION_DISABLED" };
  }
  
  // جلب القالب
  let messageBody = "";
  if (setting.templateId) {
    const [template] = await db.select().from(whatsappTemplates)
      .where(eq(whatsappTemplates.id, setting.templateId));
    if (template) {
      messageBody = renderTemplate(template.bodyTemplate, variables);
    }
  }
  
  if (!messageBody) {
    return { success: false, error: "لم يتم العثور على قالب الرسالة", errorCode: "TEMPLATE_NOT_FOUND" };
  }
  
  // جلب الحساب
  const accountId = setting.accountId;
  const account = accountId 
    ? (await db.select().from(whatsappAccounts).where(eq(whatsappAccounts.id, accountId)))[0]
    : await getDefaultAccount(facilityId);
  
  if (!account) {
    return { success: false, error: "لا يوجد حساب واتساب مربوط", errorCode: "NO_ACCOUNT" };
  }
  
  return sendWhatsappMessage({
    accountId: account.id,
    recipientPhone,
    recipientName,
    messageBody,
    templateId: setting.templateId || undefined,
    bookingId,
    context: "auto_notification",
  });
}

/**
 * إعادة تعيين عداد الرسائل اليومي (يُستدعى كل يوم عند منتصف الليل)
 */
export async function resetDailyCounters(): Promise<void> {
  const db = (await getDb())!;
  await db.update(whatsappAccounts)
    .set({ messagesSentToday: 0 });
}

// ============================================================================
// Green API — دوال إدارة الحساب (فحص الحالة، QR Code، إعادة تشغيل، تسجيل خروج)
// ============================================================================

export interface GreenApiAccountState {
  stateInstance: "authorized" | "notAuthorized" | "blocked" | "sleepMode" | "starting" | "yellowCard";
}

export interface GreenApiQRResponse {
  type: "qrCode" | "error" | "alreadyLogged";
  message: string;
}

export interface GreenApiWaSettings {
  avatar?: string;
  phone?: string;
  stateInstance?: string;
  deviceModel?: string;
}

/**
 * فحص حالة حساب Green API
 */
export async function getGreenApiAccountState(accountId: number): Promise<{ success: boolean; state?: GreenApiAccountState; waSettings?: GreenApiWaSettings; error?: string }> {
  const db = (await getDb())!;
  const [account] = await db.select().from(whatsappAccounts).where(eq(whatsappAccounts.id, accountId));
  
  if (!account) return { success: false, error: "الحساب غير موجود" };
  if (account.provider !== "green_api") return { success: false, error: "هذا الحساب ليس Green API" };
  
  const baseUrl = account.apiBaseUrl || "https://api.green-api.com";
  const instanceId = account.instanceId;
  const apiToken = account.apiKey;
  
  if (!instanceId || !apiToken) return { success: false, error: "بيانات الحساب غير مكتملة" };
  
  try {
    // فحص حالة الاتصال
    const stateRes = await fetch(`${baseUrl}/waInstance${instanceId}/getStateInstance/${apiToken}`);
    const stateData = await stateRes.json() as GreenApiAccountState;
    
    // جلب معلومات الواتساب إذا كان الحساب مربوط
    let waSettings: GreenApiWaSettings | undefined;
    if (stateData.stateInstance === "authorized") {
      try {
        const waRes = await fetch(`${baseUrl}/waInstance${instanceId}/getWaSettings/${apiToken}`);
        waSettings = await waRes.json() as GreenApiWaSettings;
      } catch { /* ignore */ }
    }
    
    // تحديث حالة الحساب في قاعدة البيانات
    const newStatus = stateData.stateInstance === "authorized" ? "active" as const
      : stateData.stateInstance === "notAuthorized" ? "pending" as const
      : stateData.stateInstance === "blocked" ? "suspended" as const
      : "pending" as const;
    
    await db.update(whatsappAccounts)
      .set({
        status: newStatus,
        phoneNumber: waSettings?.phone || account.phoneNumber,
      })
      .where(eq(whatsappAccounts.id, accountId));
    
    return { success: true, state: stateData, waSettings };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * جلب رمز QR لربط حساب Green API
 */
export async function getGreenApiQRCode(accountId: number): Promise<{ success: boolean; qr?: GreenApiQRResponse; qrImageUrl?: string; error?: string }> {
  const db = (await getDb())!;
  const [account] = await db.select().from(whatsappAccounts).where(eq(whatsappAccounts.id, accountId));
  
  if (!account) return { success: false, error: "الحساب غير موجود" };
  if (account.provider !== "green_api") return { success: false, error: "هذا الحساب ليس Green API" };
  
  const baseUrl = account.apiBaseUrl || "https://api.green-api.com";
  const instanceId = account.instanceId;
  const apiToken = account.apiKey;
  
  if (!instanceId || !apiToken) return { success: false, error: "بيانات الحساب غير مكتملة" };
  
  try {
    const res = await fetch(`${baseUrl}/waInstance${instanceId}/qr/${apiToken}`);
    const data = await res.json() as GreenApiQRResponse;
    
    let qrImageUrl: string | undefined;
    if (data.type === "qrCode") {
      qrImageUrl = `data:image/png;base64,${data.message}`;
    }
    
    // رابط المتصفح المباشر للـ QR
    const browserQrUrl = `https://qr.green-api.com/waInstance${instanceId}/${apiToken}`;
    
    return { success: true, qr: data, qrImageUrl: qrImageUrl || browserQrUrl };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * إعادة تشغيل حساب Green API
 */
export async function rebootGreenApiInstance(accountId: number): Promise<{ success: boolean; error?: string }> {
  const db = (await getDb())!;
  const [account] = await db.select().from(whatsappAccounts).where(eq(whatsappAccounts.id, accountId));
  
  if (!account) return { success: false, error: "الحساب غير موجود" };
  if (account.provider !== "green_api") return { success: false, error: "هذا الحساب ليس Green API" };
  
  const baseUrl = account.apiBaseUrl || "https://api.green-api.com";
  const instanceId = account.instanceId;
  const apiToken = account.apiKey;
  
  if (!instanceId || !apiToken) return { success: false, error: "بيانات الحساب غير مكتملة" };
  
  try {
    const res = await fetch(`${baseUrl}/waInstance${instanceId}/reboot/${apiToken}`);
    const data = await res.json();
    return { success: data.isReboot === true || data.stateInstance !== undefined };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * تسجيل خروج حساب Green API (لإعادة ربط حساب جديد)
 */
export async function logoutGreenApiInstance(accountId: number): Promise<{ success: boolean; error?: string }> {
  const db = (await getDb())!;
  const [account] = await db.select().from(whatsappAccounts).where(eq(whatsappAccounts.id, accountId));
  
  if (!account) return { success: false, error: "الحساب غير موجود" };
  if (account.provider !== "green_api") return { success: false, error: "هذا الحساب ليس Green API" };
  
  const baseUrl = account.apiBaseUrl || "https://api.green-api.com";
  const instanceId = account.instanceId;
  const apiToken = account.apiKey;
  
  if (!instanceId || !apiToken) return { success: false, error: "بيانات الحساب غير مكتملة" };
  
  try {
    const res = await fetch(`${baseUrl}/waInstance${instanceId}/logout/${apiToken}`);
    const data = await res.json();
    
    // تحديث حالة الحساب في قاعدة البيانات
    await db.update(whatsappAccounts)
      .set({ status: "pending" })
      .where(eq(whatsappAccounts.id, accountId));
    
    return { success: data.isLogout === true || data.stateInstance !== undefined };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * إرسال رسالة اختبار للتحقق من عمل الحساب
 */
export async function sendTestMessage(accountId: number, phone: string): Promise<SendResult> {
  return sendWhatsappMessage({
    accountId,
    recipientPhone: phone,
    recipientName: "رسالة اختبار",
    messageBody: `✅ رسالة اختبار من منصة محفل\nالتاريخ: ${new Date().toLocaleString("ar-SA")}\nالحساب: #${accountId}\n\nإذا وصلتك هذه الرسالة، فإن حساب واتساب مربوط بنجاح.`,
    messageType: "text",
    context: "system",
  });
}

/**
 * فحص صلاحية بيانات Green API قبل حفظ الحساب
 */
export async function validateGreenApiCredentials(instanceId: string, apiToken: string, apiBaseUrl?: string): Promise<{ valid: boolean; state?: string; error?: string }> {
  const baseUrl = apiBaseUrl || "https://api.green-api.com";
  
  try {
    const res = await fetch(`${baseUrl}/waInstance${instanceId}/getStateInstance/${apiToken}`, {
      signal: AbortSignal.timeout(10000),
    });
    
    if (!res.ok) {
      return { valid: false, error: `HTTP ${res.status}: ${res.statusText}` };
    }
    
    const data = await res.json() as GreenApiAccountState;
    return { valid: true, state: data.stateInstance };
  } catch (error: any) {
    return { valid: false, error: error.message };
  }
}
