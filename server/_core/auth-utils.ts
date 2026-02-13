/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * مرافق المصادقة المشتركة - Shared Auth Utilities
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * نقطة مرجعية واحدة لجميع دوال المصادقة المشتركة:
 * - تنسيق رقم الهاتف السعودي
 * - توليد رمز OTP
 * - التحقق من أرقام الديمو
 *
 * تُستخدم من قبل جميع أنظمة المصادقة:
 * - routers-auth-custom.ts
 * - routers-mahfal-auth.ts
 * - routers-nasaq-auth.ts
 * ═══════════════════════════════════════════════════════════════════════════════
 */

// أرقام الديمو للاختبار (رمز OTP ثابت: 123456)
const DEMO_PHONES = [
  "966500000000", // رقم ديمو عام
  "966555555555", // رقم ديمو أدمن
  "966500000001", // أدمن
  "966500000002", // مقدم خدمة 1
  "966500000003", // مقدم خدمة 2
  "966500000004", // مقدم خدمة 3
  "966500000005", // عميل 1
  "966500000006", // عميل 2
];

const DEMO_OTP = "123456";

/**
 * التحقق من رقم ديمو
 */
export function isDemoPhone(phone: string): boolean {
  return DEMO_PHONES.includes(phone);
}

/**
 * توليد رمز OTP عشوائي من 6 أرقام
 * يُرجع رمز ثابت (123456) لأرقام الديمو
 */
export function generateOTP(phone: string): string {
  if (isDemoPhone(phone)) {
    console.log(`[OTP] رقم ديمو - الرمز: ${DEMO_OTP}`);
    return DEMO_OTP;
  }
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * تنسيق رقم الهاتف السعودي إلى الصيغة الدولية (966XXXXXXXXX)
 *
 * يعالج جميع الصيغ:
 * - 05XXXXXXXX → 9665XXXXXXXX
 * - 5XXXXXXXX → 9665XXXXXXXX
 * - +966XXXXXXXXX → 966XXXXXXXXX
 * - 00966XXXXXXXXX → 966XXXXXXXXX
 */
export function formatSaudiPhone(phone: string): string {
  // إزالة المسافات والرموز
  let cleaned = phone.replace(/[\s\-\(\)]/g, "");

  // إذا بدأ بـ 05، أضف 966
  if (cleaned.startsWith("05")) {
    cleaned = "966" + cleaned.substring(1);
  }
  // إذا بدأ بـ 5 وطوله 9، أضف 966
  else if (cleaned.startsWith("5") && cleaned.length === 9) {
    cleaned = "966" + cleaned;
  }
  // إذا بدأ بـ +966، أزل +
  else if (cleaned.startsWith("+966")) {
    cleaned = cleaned.substring(1);
  }
  // إذا بدأ بـ 00966، أزل 00
  else if (cleaned.startsWith("00966")) {
    cleaned = cleaned.substring(2);
  }

  return cleaned;
}

/**
 * التحقق من صحة رقم الهاتف السعودي
 */
export function isValidSaudiPhone(phone: string): boolean {
  const formatted = formatSaudiPhone(phone);
  return /^9665\d{8}$/.test(formatted);
}
