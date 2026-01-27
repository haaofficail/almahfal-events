/**
 * تحويل الأرقام الإنجليزية إلى عربية
 */

const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/**
 * تحويل رقم إلى أرقام عربية
 */
export function toArabicNumber(num: number | string): string {
  return String(num).replace(/[0-9]/g, (digit) => arabicDigits[parseInt(digit)]);
}

/**
 * تنسيق السعر بالريال السعودي مع أرقام عربية
 */
export function formatPriceArabic(price: number | string | null | undefined): string {
  if (price === null || price === undefined) return '٠ ر.س';
  const numPrice = typeof price === 'string' ? parseFloat(price) : price;
  if (isNaN(numPrice)) return '٠ ر.س';
  
  // تنسيق الرقم مع الفواصل
  const formatted = numPrice.toLocaleString('ar-SA');
  return `${formatted} ر.س`;
}

/**
 * تنسيق النسبة المئوية بأرقام عربية
 */
export function formatPercentArabic(percent: number): string {
  return `${toArabicNumber(percent)}٪`;
}

/**
 * تنسيق العدد مع الفواصل بأرقام عربية
 */
export function formatNumberArabic(num: number | string): string {
  const numValue = typeof num === 'string' ? parseFloat(num) : num;
  if (isNaN(numValue)) return '٠';
  return numValue.toLocaleString('ar-SA');
}

/**
 * تنسيق التاريخ بالعربية
 */
export function formatDateArabic(date: Date | string | number): string {
  const d = new Date(date);
  return d.toLocaleDateString('ar-SA', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * تنسيق عدد الأيام المتبقية
 */
export function formatDaysLeftArabic(days: number): string {
  if (days <= 0) return 'اليوم';
  if (days === 1) return 'يوم واحد';
  if (days === 2) return 'يومان';
  if (days >= 3 && days <= 10) return `${toArabicNumber(days)} أيام`;
  return `${toArabicNumber(days)} يوم`;
}

/**
 * تنسيق عدد المهام
 */
export function formatTaskCountArabic(completed: number, total: number): string {
  return `${toArabicNumber(completed)} من ${toArabicNumber(total)} مهمة`;
}

/**
 * تحويل الأرقام العربية إلى إنجليزية
 */
export function fromArabicNumber(str: string): string {
  const arabicToEnglish: Record<string, string> = {
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9'
  };
  return str.replace(/[٠-٩]/g, (digit) => arabicToEnglish[digit] || digit);
}

/**
 * معالجة إدخال الأرقام (تقبل عربي وإنجليزي)
 */
export function parseArabicNumber(value: string): number {
  const converted = fromArabicNumber(value);
  const cleaned = converted.replace(/[^0-9.]/g, '');
  return parseFloat(cleaned) || 0;
}
