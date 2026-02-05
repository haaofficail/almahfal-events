/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * خوارزمية العروض الذكية - Smart Offers Algorithm
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * معايير الظهور في الصفحة الرئيسية:
 * 1. نسبة الخصم ≥ 20%
 * 2. ينتهي خلال 7 أيام (إلحاح)
 * 3. المورد موثق (isVerified)
 * 4. التقييم ≥ 4.0
 * 5. يوجد صورة واضحة
 * 
 * تصنيفات العروض:
 * 🔥 تنتهي قريباً (2-3 عروض) - أعلى إلحاح
 * 💎 أفضل قيمة (2-3 عروض) - أعلى خصم + تقييم
 * ⭐ الأكثر حجزاً (2 عروض) - إثبات اجتماعي
 * ═══════════════════════════════════════════════════════════════════════════════
 */

// ============================================
// المعايير والثوابت
// ============================================

export const OFFER_CRITERIA = {
  // الحد الأدنى لنسبة الخصم للظهور
  MIN_DISCOUNT_PERCENT: 20,
  
  // الحد الأدنى للتقييم
  MIN_RATING: 4.0,
  
  // عدد الأيام للعروض "تنتهي قريباً"
  ENDING_SOON_DAYS: 7,
  
  // عدد الأيام للعروض "تنتهي اليوم/غداً" (إلحاح عالي)
  URGENT_DAYS: 2,
  
  // الحد الأدنى للحجوزات للـ "الأكثر حجزاً"
  MIN_BOOKINGS_FOR_POPULAR: 5,
  
  // عدد العروض في كل فئة
  OFFERS_PER_CATEGORY: {
    ENDING_SOON: 3,
    BEST_VALUE: 3,
    MOST_BOOKED: 2,
  },
  
  // إجمالي العروض في الصفحة الرئيسية
  TOTAL_HOMEPAGE_OFFERS: 8,
};

// ============================================
// أنواع البيانات
// ============================================

export interface SmartOffer {
  id: number;
  userId: number;
  title: string;
  description?: string;
  originalPrice: number;
  discountedPrice: number;
  discountPercent: number;
  validUntil: Date;
  imageUrl?: string;
  terms?: string; // شروط العرض
  
  // بيانات المنشأة
  facilityId: number;
  facilityName: string;
  facilityLogo?: string;
  facilityRating: number;
  facilityIsVerified: boolean;
  facilityTotalBookings: number;
  
  // بيانات الخدمة (إن وجدت)
  serviceId?: number;
  serviceName?: string;
  
  // حقول محسوبة
  daysUntilExpiry: number;
  urgencyScore: number;
  valueScore: number;
  popularityScore: number;
  totalScore: number;
  
  // التصنيف
  category?: 'ending_soon' | 'best_value' | 'most_booked';
}

export interface CategorizedOffers {
  endingSoon: SmartOffer[];
  bestValue: SmartOffer[];
  mostBooked: SmartOffer[];
  all: SmartOffer[];
}

// ============================================
// حساب النقاط والترتيب
// ============================================

/**
 * حساب نقاط الإلحاح (كلما اقترب الانتهاء، زادت النقاط)
 */
export function calculateUrgencyScore(daysUntilExpiry: number): number {
  if (daysUntilExpiry <= 0) return 0; // منتهي
  if (daysUntilExpiry <= 1) return 100; // اليوم أو غداً
  if (daysUntilExpiry <= 2) return 90;
  if (daysUntilExpiry <= 3) return 80;
  if (daysUntilExpiry <= 5) return 60;
  if (daysUntilExpiry <= 7) return 40;
  return 20; // أكثر من أسبوع
}

/**
 * حساب نقاط القيمة (الخصم + التقييم)
 */
export function calculateValueScore(discountPercent: number, rating: number): number {
  // الخصم يساهم بـ 60% من النقاط
  const discountScore = Math.min(discountPercent, 70) * 0.6;
  
  // التقييم يساهم بـ 40% من النقاط (من 5)
  const ratingScore = (rating / 5) * 40;
  
  return discountScore + ratingScore;
}

/**
 * حساب نقاط الشعبية (عدد الحجوزات)
 */
export function calculatePopularityScore(totalBookings: number): number {
  if (totalBookings >= 50) return 100;
  if (totalBookings >= 30) return 80;
  if (totalBookings >= 20) return 60;
  if (totalBookings >= 10) return 40;
  if (totalBookings >= 5) return 20;
  return 0;
}

/**
 * حساب النقاط الإجمالية للعرض
 */
export function calculateTotalScore(offer: Partial<SmartOffer>): number {
  const urgency = offer.urgencyScore || 0;
  const value = offer.valueScore || 0;
  const popularity = offer.popularityScore || 0;
  
  // الأوزان: الإلحاح 40%، القيمة 40%، الشعبية 20%
  return (urgency * 0.4) + (value * 0.4) + (popularity * 0.2);
}

// ============================================
// التصفية والتصنيف
// ============================================

/**
 * التحقق من أن العرض يستوفي المعايير الأساسية
 */
export function meetsBasicCriteria(offer: Partial<SmartOffer>): boolean {
  // نسبة الخصم
  if ((offer.discountPercent || 0) < OFFER_CRITERIA.MIN_DISCOUNT_PERCENT) {
    return false;
  }
  
  // التقييم
  if ((offer.facilityRating || 0) < OFFER_CRITERIA.MIN_RATING) {
    return false;
  }
  
  // المورد موثق
  if (!offer.facilityIsVerified) {
    return false;
  }
  
  // لم ينتهِ بعد
  if ((offer.daysUntilExpiry || 0) <= 0) {
    return false;
  }
  
  return true;
}

/**
 * تصنيف العروض إلى فئات
 */
export function categorizeOffers(offers: SmartOffer[]): CategorizedOffers {
  // فلترة العروض التي تستوفي المعايير
  const qualifiedOffers = offers.filter(meetsBasicCriteria);
  
  // ترتيب حسب الإلحاح للـ "تنتهي قريباً"
  const sortedByUrgency = [...qualifiedOffers]
    .filter(o => o.daysUntilExpiry <= OFFER_CRITERIA.ENDING_SOON_DAYS)
    .sort((a, b) => b.urgencyScore - a.urgencyScore);
  
  // ترتيب حسب القيمة للـ "أفضل قيمة"
  const sortedByValue = [...qualifiedOffers]
    .sort((a, b) => b.valueScore - a.valueScore);
  
  // ترتيب حسب الشعبية للـ "الأكثر حجزاً"
  const sortedByPopularity = [...qualifiedOffers]
    .filter(o => o.facilityTotalBookings >= OFFER_CRITERIA.MIN_BOOKINGS_FOR_POPULAR)
    .sort((a, b) => b.popularityScore - a.popularityScore);
  
  // اختيار العروض لكل فئة (بدون تكرار)
  const usedIds = new Set<number>();
  
  const endingSoon: SmartOffer[] = [];
  for (const offer of sortedByUrgency) {
    if (endingSoon.length >= OFFER_CRITERIA.OFFERS_PER_CATEGORY.ENDING_SOON) break;
    if (!usedIds.has(offer.id)) {
      endingSoon.push({ ...offer, category: 'ending_soon' });
      usedIds.add(offer.id);
    }
  }
  
  const bestValue: SmartOffer[] = [];
  for (const offer of sortedByValue) {
    if (bestValue.length >= OFFER_CRITERIA.OFFERS_PER_CATEGORY.BEST_VALUE) break;
    if (!usedIds.has(offer.id)) {
      bestValue.push({ ...offer, category: 'best_value' });
      usedIds.add(offer.id);
    }
  }
  
  const mostBooked: SmartOffer[] = [];
  for (const offer of sortedByPopularity) {
    if (mostBooked.length >= OFFER_CRITERIA.OFFERS_PER_CATEGORY.MOST_BOOKED) break;
    if (!usedIds.has(offer.id)) {
      mostBooked.push({ ...offer, category: 'most_booked' });
      usedIds.add(offer.id);
    }
  }
  
  return {
    endingSoon,
    bestValue,
    mostBooked,
    all: [...endingSoon, ...bestValue, ...mostBooked],
  };
}

/**
 * تحويل بيانات العرض الخام إلى SmartOffer
 */
export function transformToSmartOffer(rawOffer: any): SmartOffer {
  const now = new Date();
  const validUntil = new Date(rawOffer.validUntil);
  const daysUntilExpiry = Math.ceil((validUntil.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  const discountPercent = rawOffer.discountPercent || 
    (rawOffer.originalPrice && rawOffer.discountedPrice 
      ? Math.round(((rawOffer.originalPrice - rawOffer.discountedPrice) / rawOffer.originalPrice) * 100)
      : 0);
  
  const facilityRating = parseFloat(rawOffer.facilityRating || rawOffer.rating || '0');
  const facilityTotalBookings = rawOffer.facilityTotalBookings || rawOffer.totalBookings || 0;
  
  const urgencyScore = calculateUrgencyScore(daysUntilExpiry);
  const valueScore = calculateValueScore(discountPercent, facilityRating);
  const popularityScore = calculatePopularityScore(facilityTotalBookings);
  
  return {
    id: rawOffer.id,
    userId: rawOffer.userId,
    title: rawOffer.title,
    description: rawOffer.description,
    originalPrice: parseFloat(rawOffer.originalPrice || '0'),
    discountedPrice: parseFloat(rawOffer.discountedPrice || '0'),
    discountPercent,
    validUntil,
    imageUrl: rawOffer.imageUrl,
    terms: rawOffer.terms,
    
    facilityId: rawOffer.facilityId,
    facilityName: rawOffer.facilityName,
    facilityLogo: rawOffer.facilityLogo,
    facilityRating,
    facilityIsVerified: rawOffer.facilityIsVerified || rawOffer.isVerified || false,
    facilityTotalBookings,
    
    serviceId: rawOffer.serviceId,
    serviceName: rawOffer.serviceName,
    
    daysUntilExpiry,
    urgencyScore,
    valueScore,
    popularityScore,
    totalScore: calculateTotalScore({ urgencyScore, valueScore, popularityScore }),
  };
}

/**
 * الحصول على رسالة الإلحاح للعرض
 */
export function getUrgencyMessage(daysUntilExpiry: number): string {
  if (daysUntilExpiry <= 0) return 'انتهى';
  if (daysUntilExpiry === 1) return 'ينتهي اليوم!';
  if (daysUntilExpiry === 2) return 'ينتهي غداً';
  if (daysUntilExpiry <= 3) return `ينتهي خلال ${daysUntilExpiry} أيام`;
  if (daysUntilExpiry <= 7) return `ينتهي خلال أسبوع`;
  return `متاح لـ ${daysUntilExpiry} يوم`;
}

/**
 * الحصول على لون شارة الإلحاح
 */
export function getUrgencyColor(daysUntilExpiry: number): string {
  if (daysUntilExpiry <= 1) return '#DC2626'; // أحمر
  if (daysUntilExpiry <= 3) return '#EA580C'; // برتقالي
  if (daysUntilExpiry <= 7) return '#D97706'; // أصفر غامق
  return '#059669'; // أخضر
}

/**
 * الحصول على أيقونة الفئة
 */
export function getCategoryIcon(category: string): string {
  switch (category) {
    case 'ending_soon': return '🔥';
    case 'best_value': return '💎';
    case 'most_booked': return '⭐';
    default: return '🎁';
  }
}

/**
 * الحصول على عنوان الفئة
 */
export function getCategoryTitle(category: string): string {
  switch (category) {
    case 'ending_soon': return 'تنتهي قريباً';
    case 'best_value': return 'أفضل قيمة';
    case 'most_booked': return 'الأكثر حجزاً';
    default: return 'عروض مميزة';
  }
}
