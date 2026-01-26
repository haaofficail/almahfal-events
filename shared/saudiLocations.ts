// بيانات المناطق والمدن السعودية

export const saudiRegions = [
  { code: "RIY", name: "منطقة الرياض", nameEn: "Riyadh Region" },
  { code: "MKK", name: "منطقة مكة المكرمة", nameEn: "Makkah Region" },
  { code: "MDN", name: "منطقة المدينة المنورة", nameEn: "Madinah Region" },
  { code: "QSM", name: "منطقة القصيم", nameEn: "Qassim Region" },
  { code: "ASR", name: "منطقة الشرقية", nameEn: "Eastern Region" },
  { code: "ASR2", name: "منطقة عسير", nameEn: "Asir Region" },
  { code: "TBK", name: "منطقة تبوك", nameEn: "Tabuk Region" },
  { code: "HAL", name: "منطقة حائل", nameEn: "Hail Region" },
  { code: "NJR", name: "منطقة نجران", nameEn: "Najran Region" },
  { code: "JZN", name: "منطقة جازان", nameEn: "Jazan Region" },
  { code: "BAH", name: "منطقة الباحة", nameEn: "Bahah Region" },
  { code: "JWF", name: "منطقة الجوف", nameEn: "Jawf Region" },
  { code: "SHR", name: "منطقة الحدود الشمالية", nameEn: "Northern Borders Region" },
];

export const saudiCities: Record<string, { name: string; nameEn: string; lat?: number; lng?: number }[]> = {
  RIY: [
    { name: "الرياض", nameEn: "Riyadh", lat: 24.7136, lng: 46.6753 },
    { name: "الخرج", nameEn: "Al Kharj", lat: 24.1556, lng: 47.3347 },
    { name: "الدرعية", nameEn: "Diriyah", lat: 24.7344, lng: 46.5772 },
    { name: "المجمعة", nameEn: "Al Majmaah", lat: 25.9047, lng: 45.3439 },
    { name: "الزلفي", nameEn: "Zulfi", lat: 26.2972, lng: 44.8000 },
    { name: "الدوادمي", nameEn: "Dawadmi", lat: 24.5000, lng: 44.3833 },
    { name: "عفيف", nameEn: "Afif", lat: 23.9167, lng: 42.9167 },
    { name: "وادي الدواسر", nameEn: "Wadi ad-Dawasir", lat: 20.4833, lng: 44.7333 },
  ],
  MKK: [
    { name: "مكة المكرمة", nameEn: "Makkah", lat: 21.4225, lng: 39.8262 },
    { name: "جدة", nameEn: "Jeddah", lat: 21.5433, lng: 39.1728 },
    { name: "الطائف", nameEn: "Taif", lat: 21.2703, lng: 40.4158 },
    { name: "رابغ", nameEn: "Rabigh", lat: 22.8000, lng: 39.0333 },
    { name: "القنفذة", nameEn: "Al Qunfudhah", lat: 19.1333, lng: 41.0833 },
    { name: "الليث", nameEn: "Al Lith", lat: 20.1500, lng: 40.2667 },
    { name: "خليص", nameEn: "Khulais", lat: 22.1500, lng: 39.3333 },
  ],
  MDN: [
    { name: "المدينة المنورة", nameEn: "Madinah", lat: 24.4672, lng: 39.6024 },
    { name: "ينبع", nameEn: "Yanbu", lat: 24.0883, lng: 38.0618 },
    { name: "العلا", nameEn: "Al Ula", lat: 26.6167, lng: 37.9167 },
    { name: "بدر", nameEn: "Badr", lat: 23.7833, lng: 38.7833 },
    { name: "خيبر", nameEn: "Khaybar", lat: 25.7000, lng: 39.3000 },
  ],
  QSM: [
    { name: "بريدة", nameEn: "Buraidah", lat: 26.3333, lng: 43.9667 },
    { name: "عنيزة", nameEn: "Unaizah", lat: 26.0833, lng: 43.9833 },
    { name: "الرس", nameEn: "Ar Rass", lat: 25.8667, lng: 43.5000 },
    { name: "البكيرية", nameEn: "Al Bukayriyah", lat: 26.1500, lng: 43.6500 },
    { name: "المذنب", nameEn: "Al Mithnab", lat: 25.8667, lng: 44.2333 },
  ],
  ASR: [
    { name: "الدمام", nameEn: "Dammam", lat: 26.4367, lng: 50.1033 },
    { name: "الخبر", nameEn: "Khobar", lat: 26.2833, lng: 50.2000 },
    { name: "الظهران", nameEn: "Dhahran", lat: 26.2667, lng: 50.1500 },
    { name: "الأحساء", nameEn: "Al Ahsa", lat: 25.3833, lng: 49.5833 },
    { name: "الجبيل", nameEn: "Jubail", lat: 27.0167, lng: 49.6500 },
    { name: "القطيف", nameEn: "Qatif", lat: 26.5500, lng: 50.0000 },
    { name: "حفر الباطن", nameEn: "Hafar Al-Batin", lat: 28.4333, lng: 45.9667 },
    { name: "رأس تنورة", nameEn: "Ras Tanura", lat: 26.6500, lng: 50.1667 },
  ],
  ASR2: [
    { name: "أبها", nameEn: "Abha", lat: 18.2167, lng: 42.5000 },
    { name: "خميس مشيط", nameEn: "Khamis Mushait", lat: 18.3000, lng: 42.7333 },
    { name: "بيشة", nameEn: "Bisha", lat: 19.9833, lng: 42.6000 },
    { name: "النماص", nameEn: "Al Namas", lat: 19.1167, lng: 42.1333 },
    { name: "محايل عسير", nameEn: "Muhayil Asir", lat: 18.5500, lng: 42.0500 },
  ],
  TBK: [
    { name: "تبوك", nameEn: "Tabuk", lat: 28.3833, lng: 36.5667 },
    { name: "الوجه", nameEn: "Al Wajh", lat: 26.2333, lng: 36.4500 },
    { name: "ضباء", nameEn: "Duba", lat: 27.3500, lng: 35.6833 },
    { name: "تيماء", nameEn: "Tayma", lat: 27.6167, lng: 38.5500 },
    { name: "أملج", nameEn: "Umluj", lat: 25.0500, lng: 37.2667 },
  ],
  HAL: [
    { name: "حائل", nameEn: "Hail", lat: 27.5167, lng: 41.7000 },
    { name: "بقعاء", nameEn: "Baqaa", lat: 27.9167, lng: 42.3833 },
    { name: "الغزالة", nameEn: "Al Ghazalah", lat: 27.0833, lng: 41.4333 },
  ],
  NJR: [
    { name: "نجران", nameEn: "Najran", lat: 17.4917, lng: 44.1322 },
    { name: "شرورة", nameEn: "Sharurah", lat: 17.4833, lng: 47.1167 },
  ],
  JZN: [
    { name: "جازان", nameEn: "Jazan", lat: 16.8892, lng: 42.5511 },
    { name: "صبيا", nameEn: "Sabya", lat: 17.1500, lng: 42.6333 },
    { name: "أبو عريش", nameEn: "Abu Arish", lat: 16.9667, lng: 42.8333 },
    { name: "صامطة", nameEn: "Samtah", lat: 16.6000, lng: 42.9500 },
  ],
  BAH: [
    { name: "الباحة", nameEn: "Al Bahah", lat: 20.0125, lng: 41.4653 },
    { name: "بلجرشي", nameEn: "Baljurashi", lat: 19.8667, lng: 41.5667 },
    { name: "المندق", nameEn: "Al Mandaq", lat: 20.1833, lng: 41.3000 },
  ],
  JWF: [
    { name: "سكاكا", nameEn: "Sakaka", lat: 29.9697, lng: 40.2064 },
    { name: "دومة الجندل", nameEn: "Dumat Al-Jandal", lat: 29.8167, lng: 39.8667 },
    { name: "القريات", nameEn: "Qurayyat", lat: 31.3333, lng: 37.3333 },
  ],
  SHR: [
    { name: "عرعر", nameEn: "Arar", lat: 30.9753, lng: 41.0381 },
    { name: "رفحاء", nameEn: "Rafha", lat: 29.6333, lng: 43.4833 },
    { name: "طريف", nameEn: "Turaif", lat: 31.6833, lng: 38.6667 },
  ],
};

// دالة للحصول على جميع المدن
export function getAllCities() {
  const allCities: { regionCode: string; regionName: string; name: string; nameEn: string; lat?: number; lng?: number }[] = [];
  
  for (const region of saudiRegions) {
    const cities = saudiCities[region.code] || [];
    for (const city of cities) {
      allCities.push({
        regionCode: region.code,
        regionName: region.name,
        ...city,
      });
    }
  }
  
  return allCities;
}

// دالة للحصول على المدن حسب المنطقة
export function getCitiesByRegion(regionCode: string) {
  return saudiCities[regionCode] || [];
}
