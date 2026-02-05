/**
 * Geo Utils - حساب المسافات الجغرافية
 */

/**
 * حساب المسافة بين نقطتين جغرافيتين باستخدام صيغة Haversine
 * @param lat1 - خط العرض للنقطة الأولى
 * @param lon1 - خط الطول للنقطة الأولى
 * @param lat2 - خط العرض للنقطة الثانية
 * @param lon2 - خط الطول للنقطة الثانية
 * @returns المسافة بالكيلومترات
 */
export function calculateDistance(
  lat1: number | string | null,
  lon1: number | string | null,
  lat2: number | string | null,
  lon2: number | string | null
): number | null {
  // التحقق من وجود القيم
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) {
    return null;
  }

  // تحويل إلى أرقام
  const lat1Num = typeof lat1 === 'string' ? parseFloat(lat1) : lat1;
  const lon1Num = typeof lon1 === 'string' ? parseFloat(lon1) : lon1;
  const lat2Num = typeof lat2 === 'string' ? parseFloat(lat2) : lat2;
  const lon2Num = typeof lon2 === 'string' ? parseFloat(lon2) : lon2;

  // التحقق من صحة القيم
  if (isNaN(lat1Num) || isNaN(lon1Num) || isNaN(lat2Num) || isNaN(lon2Num)) {
    return null;
  }

  // نصف قطر الأرض بالكيلومترات
  const R = 6371;

  // تحويل الدرجات إلى راديان
  const dLat = toRad(lat2Num - lat1Num);
  const dLon = toRad(lon2Num - lon1Num);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1Num)) *
      Math.cos(toRad(lat2Num)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  // تقريب إلى منزلتين عشريتين
  return Math.round(distance * 100) / 100;
}

/**
 * تحويل الدرجات إلى راديان
 */
function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * تنسيق المسافة للعرض
 * @param distance - المسافة بالكيلومترات
 * @returns نص منسق (مثلاً: "5.2 كم" أو "850 م")
 */
export function formatDistance(distance: number | null): string {
  if (distance == null) {
    return 'غير محدد';
  }

  if (distance < 1) {
    return `${Math.round(distance * 1000)} م`;
  }

  return `${distance.toFixed(1)} كم`;
}

/**
 * تحديد ما إذا كان المزود بعيداً عن المستخدم
 * @param distance - المسافة بالكيلومترات
 * @param threshold - الحد الأقصى (افتراضي: 50 كم)
 * @returns true إذا كان بعيداً
 */
export function isFarAway(distance: number | null, threshold: number = 50): boolean {
  if (distance == null) {
    return false;
  }
  return distance > threshold;
}

/**
 * الحصول على رسالة تنبيه المسافة
 * @param distance - المسافة بالكيلومترات
 * @returns رسالة التنبيه أو null
 */
export function getDistanceWarning(distance: number | null): string | null {
  if (distance == null) {
    return null;
  }

  if (distance > 100) {
    return `⚠️ هذا المزود يبعد ${formatDistance(distance)} عنك - قد تحتاج لتكاليف نقل إضافية`;
  }

  if (distance > 50) {
    return `⚠️ هذا المزود يبعد ${formatDistance(distance)} عنك`;
  }

  return null;
}

/**
 * ترتيب قائمة حسب المسافة
 * @param items - القائمة
 * @param userLat - خط عرض المستخدم
 * @param userLon - خط طول المستخدم
 * @param getItemLat - دالة للحصول على خط عرض العنصر
 * @param getItemLon - دالة للحصول على خط طول العنصر
 * @returns القائمة مرتبة حسب الأقرب
 */
export function sortByDistance<T>(
  items: T[],
  userLat: number | string | null,
  userLon: number | string | null,
  getItemLat: (item: T) => number | string | null,
  getItemLon: (item: T) => number | string | null
): T[] {
  if (userLat == null || userLon == null) {
    return items;
  }

  return items.sort((a, b) => {
    const distA = calculateDistance(userLat, userLon, getItemLat(a), getItemLon(a));
    const distB = calculateDistance(userLat, userLon, getItemLat(b), getItemLon(b));

    // العناصر بدون موقع في النهاية
    if (distA == null && distB == null) return 0;
    if (distA == null) return 1;
    if (distB == null) return -1;

    return distA - distB;
  });
}
