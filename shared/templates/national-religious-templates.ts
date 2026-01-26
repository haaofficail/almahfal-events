/**
 * قوالب المناسبات الوطنية والدينية - 15 قالب شامل
 */

import { EventTemplate } from "../template-types";

// ==================== 1. اليوم الوطني السعودي ====================
export const nationalDay: EventTemplate = {
  id: "national_day",
  name: "اليوم الوطني السعودي",
  nameEn: "Saudi National Day",
  category: "national",
  subcategory: "وطنية",
  description: "احتفال باليوم الوطني السعودي 23 سبتمبر",
  icon: "Flag",
  color: "from-green-600 to-green-700",
  estimatedGuests: { min: 20, max: 500 },
  estimatedBudget: { min: 5000, max: 100000 },
  planningDays: 21,
  tasks: [
    // التخطيط والمكان
    { id: "venue", name: "حجز المكان/القاعة", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 30000 } },
    { id: "permits", name: "التصاريح الرسمية", category: "permits", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 500 } },
    { id: "program", name: "إعداد البرنامج", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    
    // الديكور الوطني
    { id: "flags", name: "أعلام سعودية", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 200, max: 2000 } },
    { id: "green_decor", name: "ديكور أخضر", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 5000 } },
    { id: "national_symbols", name: "رموز وطنية (سيفين ونخلة)", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 300, max: 3000 } },
    { id: "balloons", name: "بالونات خضراء وبيضاء", category: "decoration", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1000 } },
    { id: "backdrop", name: "خلفية تصوير وطنية", category: "decoration", isRequired: false, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
    { id: "lighting_green", name: "إضاءة خضراء", category: "decoration", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 3000 } },
    
    // الضيافة
    { id: "arabic_coffee", name: "قهوة عربية سعودية", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 300, max: 2000 } },
    { id: "dates", name: "تمر سعودي", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 200, max: 1500 } },
    { id: "saudi_sweets", name: "حلويات سعودية", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 500, max: 3000 } },
    { id: "kabsa", name: "كبسة/مندي", category: "food", isRequired: false, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 1000, max: 10000 } },
    { id: "drinks", name: "مشروبات متنوعة", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 2000 } },
    
    // الترفيه
    { id: "ardah", name: "فرقة عرضة", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 3000, max: 15000 } },
    { id: "national_songs", name: "أغاني وطنية", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 500 } },
    { id: "kids_activities", name: "أنشطة للأطفال", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
    { id: "competitions", name: "مسابقات وطنية", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 2000 } },
    { id: "fireworks", name: "ألعاب نارية (إذا مسموح)", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 20000 } },
    
    // الهدايا
    { id: "national_gifts", name: "هدايا وطنية", category: "gifts", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 5000 } },
    { id: "pins", name: "دبابيس/شارات وطنية", category: "gifts", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 200, max: 1000 } },
    
    // التوثيق
    { id: "photography", name: "تصوير فوتوغرافي", category: "media", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 5000 } },
    { id: "videography", name: "تصوير فيديو", category: "media", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 8000 } },
    
    // الملابس
    { id: "traditional_dress", name: "ملابس تقليدية", category: "attire", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 2000 } },
  ],
  tips: [
    "استخدم اللون الأخضر كلون رئيسي",
    "أضف لمسات من التراث السعودي",
    "قدم القهوة العربية والتمر",
    "شغل الأغاني الوطنية",
  ]
};

// ==================== 2. يوم التأسيس ====================
export const foundingDay: EventTemplate = {
  id: "founding_day",
  name: "يوم التأسيس",
  nameEn: "Founding Day",
  category: "national",
  subcategory: "وطنية",
  description: "احتفال بيوم التأسيس السعودي 22 فبراير",
  icon: "Crown",
  color: "from-purple-700 to-violet-800",
  estimatedGuests: { min: 20, max: 500 },
  estimatedBudget: { min: 5000, max: 100000 },
  planningDays: 21,
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 30000 } },
    { id: "permits", name: "التصاريح", category: "permits", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 500 } },
    { id: "program", name: "إعداد البرنامج", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    
    // ديكور يوم التأسيس (بنفسجي وذهبي)
    { id: "founding_decor", name: "ديكور بنفسجي وذهبي", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 8000 } },
    { id: "founding_logo", name: "شعار يوم التأسيس", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 300, max: 2000 } },
    { id: "historical_images", name: "صور تاريخية", category: "decoration", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 200, max: 1000 } },
    { id: "backdrop", name: "خلفية تصوير", category: "decoration", isRequired: false, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
    
    // الضيافة التراثية
    { id: "traditional_food", name: "أكلات تراثية", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 1500, max: 15000 } },
    { id: "arabic_coffee", name: "قهوة عربية", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 300, max: 2000 } },
    { id: "dates", name: "تمر", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 200, max: 1000 } },
    { id: "kleicha", name: "كليجا وحلويات تراثية", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 500, max: 3000 } },
    
    // الترفيه التراثي
    { id: "ardah", name: "فرقة عرضة", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 3000, max: 15000 } },
    { id: "samri", name: "فرقة سامري", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 10000 } },
    { id: "historical_show", name: "عرض تاريخي", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 10, estimatedCost: { min: 2000, max: 15000 } },
    { id: "poetry", name: "شعر شعبي", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 5000 } },
    
    // الملابس التراثية
    { id: "traditional_dress", name: "ملابس تراثية", category: "attire", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 3000 } },
    
    // التوثيق
    { id: "photography", name: "تصوير", category: "media", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 5000 } },
  ],
  tips: [
    "استخدم اللون البنفسجي والذهبي",
    "أبرز التراث والتاريخ السعودي",
    "قدم الأكلات التراثية",
    "ارتدِ الملابس التقليدية",
  ]
};

// ==================== 3. يوم العلم ====================
export const flagDay: EventTemplate = {
  id: "flag_day",
  name: "يوم العلم",
  nameEn: "Flag Day",
  category: "national",
  subcategory: "وطنية",
  description: "احتفال بيوم العلم السعودي 11 مارس",
  icon: "Flag",
  color: "from-green-600 to-emerald-700",
  estimatedGuests: { min: 20, max: 300 },
  estimatedBudget: { min: 3000, max: 50000 },
  planningDays: 14,
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 15000 } },
    { id: "flags", name: "أعلام سعودية كبيرة", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    { id: "flag_decor", name: "ديكور العلم", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 4000 } },
    { id: "green_white", name: "ديكور أخضر وأبيض", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 300, max: 2000 } },
    { id: "flag_pins", name: "دبابيس العلم", category: "gifts", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 200, max: 1000 } },
    { id: "refreshments", name: "ضيافة", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 500, max: 5000 } },
    { id: "national_anthem", name: "النشيد الوطني", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "flag_raising", name: "مراسم رفع العلم", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 500 } },
    { id: "photography", name: "تصوير", category: "media", isRequired: false, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
  ]
};

// ==================== 4. إفطار رمضاني ====================
export const ramadanIftar: EventTemplate = {
  id: "ramadan_iftar",
  name: "إفطار رمضاني",
  nameEn: "Ramadan Iftar",
  category: "religious",
  subcategory: "رمضان",
  description: "تنظيم إفطار رمضاني جماعي",
  icon: "Moon",
  color: "from-amber-600 to-yellow-600",
  estimatedGuests: { min: 20, max: 500 },
  estimatedBudget: { min: 3000, max: 50000 },
  planningDays: 14,
  tasks: [
    // المكان
    { id: "venue", name: "حجز المكان/القاعة", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 20000 } },
    { id: "seating", name: "ترتيب الجلسات", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 2000 } },
    
    // الديكور الرمضاني
    { id: "ramadan_decor", name: "ديكور رمضاني", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 5000 } },
    { id: "lanterns", name: "فوانيس رمضان", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 200, max: 2000 } },
    { id: "crescent_stars", name: "هلال ونجوم", category: "decoration", isRequired: true, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 200, max: 1500 } },
    { id: "table_setup", name: "تجهيز الطاولات", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    
    // الطعام
    { id: "dates_water", name: "تمر وماء للإفطار", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1500 } },
    { id: "soup", name: "شوربة", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 2000 } },
    { id: "sambousa", name: "سمبوسة ومقبلات", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 3000 } },
    { id: "main_dish", name: "الطبق الرئيسي", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 1500, max: 15000 } },
    { id: "rice_meat", name: "أرز ولحم/دجاج", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 1000, max: 10000 } },
    { id: "salads", name: "سلطات", category: "food", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 2000 } },
    { id: "desserts", name: "حلويات رمضانية", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 4000 } },
    { id: "qatayef", name: "قطايف", category: "food", isRequired: false, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1500 } },
    { id: "kunafa", name: "كنافة", category: "food", isRequired: false, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 2000 } },
    
    // المشروبات
    { id: "juices", name: "عصائر رمضانية", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 2000 } },
    { id: "vimto", name: "فيمتو", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 500 } },
    { id: "arabic_coffee", name: "قهوة عربية", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    { id: "tea", name: "شاي", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 500 } },
    
    // الخدمات
    { id: "catering_staff", name: "طاقم خدمة", category: "services", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 3000 } },
    { id: "quran_recitation", name: "قارئ قرآن", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
    
    // التوثيق
    { id: "photography", name: "تصوير", category: "media", isRequired: false, priority: 3, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
  ],
  tips: [
    "جهز التمر والماء قبل أذان المغرب",
    "رتب الطعام بشكل يسهل الوصول إليه",
    "وفر مكان للصلاة",
    "استخدم الفوانيس والديكور الرمضاني",
  ]
};

// ==================== 5. غبقة رمضانية ====================
export const ramadanGhabqa: EventTemplate = {
  id: "ramadan_ghabqa",
  name: "غبقة رمضانية",
  nameEn: "Ramadan Ghabqa",
  category: "religious",
  subcategory: "رمضان",
  description: "تنظيم غبقة رمضانية تقليدية",
  icon: "Moon",
  color: "from-purple-600 to-indigo-600",
  estimatedGuests: { min: 15, max: 100 },
  estimatedBudget: { min: 2000, max: 20000 },
  planningDays: 10,
  tasks: [
    { id: "venue", name: "حجز المكان/الاستراحة", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 500, max: 5000 } },
    { id: "ramadan_decor", name: "ديكور رمضاني", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 2000 } },
    { id: "lanterns", name: "فوانيس", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 100, max: 800 } },
    { id: "floor_seating", name: "جلسات أرضية", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 1000 } },
    
    // طعام الغبقة
    { id: "harees", name: "هريس", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    { id: "thareed", name: "ثريد", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    { id: "machboos", name: "مجبوس", category: "food", isRequired: false, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 1500 } },
    { id: "luqaimat", name: "لقيمات", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 500 } },
    { id: "balaleet", name: "بلاليط", category: "food", isRequired: false, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "sambousa", name: "سمبوسة", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 150, max: 600 } },
    { id: "sweets", name: "حلويات رمضانية", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    
    // المشروبات
    { id: "arabic_coffee", name: "قهوة عربية", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 500 } },
    { id: "tea", name: "شاي أحمر", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 200 } },
    { id: "karak", name: "شاي كرك", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 200 } },
    { id: "vimto", name: "فيمتو", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 200 } },
    
    // الترفيه
    { id: "games", name: "ألعاب شعبية", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 300 } },
    { id: "music", name: "أغاني رمضانية", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
  ],
  tips: [
    "الغبقة تكون بعد صلاة التراويح",
    "قدم الأكلات الشعبية التقليدية",
    "وفر جلسات أرضية مريحة",
    "استخدم الفوانيس للأجواء الرمضانية",
  ]
};

// ==================== 6. حفل ختمة قرآن ====================
export const quranKhatma: EventTemplate = {
  id: "quran_khatma",
  name: "حفل ختمة قرآن",
  nameEn: "Quran Khatma Celebration",
  category: "religious",
  subcategory: "دينية",
  description: "احتفال بختم القرآن الكريم",
  icon: "BookOpen",
  color: "from-emerald-600 to-teal-600",
  estimatedGuests: { min: 20, max: 150 },
  estimatedBudget: { min: 3000, max: 25000 },
  planningDays: 14,
  tasks: [
    { id: "venue", name: "حجز المكان/القاعة", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 10000 } },
    { id: "islamic_decor", name: "ديكور إسلامي", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
    { id: "quran_display", name: "عرض المصحف", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 100, max: 500 } },
    { id: "flowers", name: "زهور وورود", category: "decoration", isRequired: false, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    
    // البرنامج
    { id: "quran_recitation", name: "تلاوة قرآنية", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    { id: "speech", name: "كلمة/موعظة", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 1000 } },
    { id: "nasheed", name: "أناشيد إسلامية", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    
    // الضيافة
    { id: "arabic_coffee", name: "قهوة عربية", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    { id: "dates", name: "تمر", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 150, max: 800 } },
    { id: "sweets", name: "حلويات", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 3000 } },
    { id: "cake", name: "كيكة الختمة", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 1500 } },
    { id: "dinner", name: "عشاء (اختياري)", category: "food", isRequired: false, priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 1000, max: 8000 } },
    { id: "drinks", name: "مشروبات", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    
    // الهدايا
    { id: "quran_gift", name: "هدية مصحف", category: "gifts", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 100, max: 500 } },
    { id: "certificate", name: "شهادة ختمة", category: "gifts", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 50, max: 200 } },
    { id: "guest_gifts", name: "هدايا للضيوف", category: "gifts", isRequired: false, priority: 3, daysBeforeEvent: 5, estimatedCost: { min: 300, max: 2000 } },
    
    // التوثيق
    { id: "photography", name: "تصوير", category: "media", isRequired: false, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 2500 } },
  ]
};

// ==================== 7. حفل عيد الفطر ====================
export const eidFitr: EventTemplate = {
  id: "eid_fitr",
  name: "حفل عيد الفطر",
  nameEn: "Eid Al-Fitr Celebration",
  category: "religious",
  subcategory: "أعياد",
  description: "احتفال بعيد الفطر المبارك",
  icon: "Sparkles",
  color: "from-pink-500 to-rose-500",
  estimatedGuests: { min: 20, max: 200 },
  estimatedBudget: { min: 3000, max: 30000 },
  planningDays: 14,
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 15000 } },
    { id: "eid_decor", name: "ديكور العيد", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 4000 } },
    { id: "balloons", name: "بالونات", category: "decoration", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    { id: "eid_banner", name: "لافتة عيد مبارك", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 100, max: 500 } },
    
    // الضيافة
    { id: "eid_sweets", name: "حلويات العيد", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 4000 } },
    { id: "maamoul", name: "معمول", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1500 } },
    { id: "kahk", name: "كعك العيد", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    { id: "chocolates", name: "شوكولاتة", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 2000 } },
    { id: "arabic_coffee", name: "قهوة عربية", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    { id: "juices", name: "عصائر", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    { id: "lunch", name: "غداء العيد", category: "food", isRequired: false, priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 1500, max: 10000 } },
    
    // الترفيه
    { id: "kids_activities", name: "أنشطة للأطفال", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
    { id: "games", name: "ألعاب", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1000 } },
    { id: "music", name: "أغاني العيد", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    
    // العيديات
    { id: "eidiya", name: "عيديات للأطفال", category: "gifts", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 5000 } },
    { id: "gift_bags", name: "أكياس هدايا", category: "gifts", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 100, max: 500 } },
    
    // التوثيق
    { id: "photography", name: "تصوير", category: "media", isRequired: false, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
  ]
};

// ==================== 8. حفل عيد الأضحى ====================
export const eidAdha: EventTemplate = {
  id: "eid_adha",
  name: "حفل عيد الأضحى",
  nameEn: "Eid Al-Adha Celebration",
  category: "religious",
  subcategory: "أعياد",
  description: "احتفال بعيد الأضحى المبارك",
  icon: "Sparkles",
  color: "from-amber-500 to-orange-500",
  estimatedGuests: { min: 20, max: 200 },
  estimatedBudget: { min: 5000, max: 50000 },
  planningDays: 14,
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 15000 } },
    { id: "eid_decor", name: "ديكور العيد", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 4000 } },
    
    // الأضحية
    { id: "udhiya", name: "الأضحية", category: "food", isRequired: false, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 1500, max: 5000 } },
    { id: "butcher", name: "جزار", category: "services", isRequired: false, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 500 } },
    
    // الطعام
    { id: "bbq", name: "شواء لحم", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 1000, max: 8000 } },
    { id: "kabsa", name: "كبسة/مندي", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 1000, max: 8000 } },
    { id: "liver", name: "كبدة ومعلاق", category: "food", isRequired: false, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 800 } },
    { id: "sweets", name: "حلويات العيد", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 3000 } },
    { id: "arabic_coffee", name: "قهوة عربية", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    { id: "drinks", name: "مشروبات", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    
    // الترفيه والهدايا
    { id: "kids_activities", name: "أنشطة للأطفال", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
    { id: "eidiya", name: "عيديات", category: "gifts", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 5000 } },
    { id: "photography", name: "تصوير", category: "media", isRequired: false, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
  ]
};

// ==================== 9-15: المزيد من القوالب ====================

export const mawlid: EventTemplate = {
  id: "mawlid",
  name: "احتفال المولد النبوي",
  nameEn: "Prophet's Birthday Celebration",
  category: "religious",
  subcategory: "دينية",
  description: "احتفال بذكرى المولد النبوي الشريف",
  icon: "Star",
  color: "from-green-500 to-emerald-500",
  estimatedGuests: { min: 30, max: 300 },
  estimatedBudget: { min: 3000, max: 30000 },
  planningDays: 14,
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 15000 } },
    { id: "islamic_decor", name: "ديكور إسلامي", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
    { id: "green_decor", name: "ديكور أخضر", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 300, max: 2000 } },
    { id: "quran_recitation", name: "تلاوة قرآنية", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    { id: "nasheed", name: "أناشيد دينية", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 5000 } },
    { id: "speech", name: "كلمة دينية", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 1000 } },
    { id: "sweets", name: "حلويات", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 4000 } },
    { id: "arabic_coffee", name: "قهوة عربية", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    { id: "dinner", name: "عشاء", category: "food", isRequired: false, priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 1500, max: 10000 } },
  ]
};

export const hajjFarewell: EventTemplate = {
  id: "hajj_farewell",
  name: "توديع حاج",
  nameEn: "Hajj Farewell",
  category: "religious",
  subcategory: "دينية",
  description: "حفل توديع الحاج قبل سفره للحج",
  icon: "Plane",
  color: "from-sky-500 to-blue-500",
  estimatedGuests: { min: 20, max: 100 },
  estimatedBudget: { min: 2000, max: 15000 },
  planningDays: 7,
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 5000 } },
    { id: "decor", name: "ديكور", category: "decoration", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1000 } },
    { id: "dinner", name: "عشاء", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 1000, max: 8000 } },
    { id: "arabic_coffee", name: "قهوة عربية", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 800 } },
    { id: "sweets", name: "حلويات", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 1500 } },
    { id: "quran", name: "تلاوة قرآنية", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 500 } },
    { id: "dua", name: "دعاء للحاج", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "gift", name: "هدية للحاج", category: "gifts", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1000 } },
    { id: "photography", name: "تصوير", category: "media", isRequired: false, priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 1500 } },
  ]
};

export const hajjWelcome: EventTemplate = {
  id: "hajj_welcome",
  name: "استقبال حاج",
  nameEn: "Hajj Welcome",
  category: "religious",
  subcategory: "دينية",
  description: "حفل استقبال الحاج بعد عودته من الحج",
  icon: "Home",
  color: "from-green-500 to-teal-500",
  estimatedGuests: { min: 30, max: 150 },
  estimatedBudget: { min: 3000, max: 20000 },
  planningDays: 5,
  tasks: [
    { id: "venue", name: "تجهيز المكان", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 3000 } },
    { id: "welcome_banner", name: "لافتة ترحيب", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 100, max: 500 } },
    { id: "decor", name: "ديكور", category: "decoration", isRequired: false, priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 200, max: 1500 } },
    { id: "balloons", name: "بالونات", category: "decoration", isRequired: false, priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "dinner", name: "عشاء/غداء", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 1500, max: 10000 } },
    { id: "zamzam", name: "ماء زمزم", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "dates", name: "تمر", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 500 } },
    { id: "arabic_coffee", name: "قهوة عربية", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 800 } },
    { id: "sweets", name: "حلويات", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 2000 } },
    { id: "photography", name: "تصوير", category: "media", isRequired: false, priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 300, max: 1500 } },
  ]
};

export const umrahTrip: EventTemplate = {
  id: "umrah_trip",
  name: "رحلة عمرة جماعية",
  nameEn: "Group Umrah Trip",
  category: "religious",
  subcategory: "دينية",
  description: "تنظيم رحلة عمرة جماعية",
  icon: "Building",
  color: "from-emerald-600 to-green-600",
  estimatedGuests: { min: 10, max: 50 },
  estimatedBudget: { min: 20000, max: 100000 },
  planningDays: 30,
  tasks: [
    { id: "travel_agency", name: "حجز عبر وكالة سفر", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 0 } },
    { id: "transport", name: "حجز المواصلات", category: "transport", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 5000, max: 30000 } },
    { id: "accommodation", name: "حجز الفندق", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 10000, max: 50000 } },
    { id: "guide", name: "مرشد ديني", category: "services", isRequired: false, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 5000 } },
    { id: "meals", name: "ترتيب الوجبات", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 15000 } },
    { id: "ihram", name: "ملابس الإحرام", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
    { id: "essentials", name: "مستلزمات السفر", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 2000 } },
    { id: "group_coordination", name: "تنسيق المجموعة", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 } },
  ]
};

// تصدير جميع القوالب
export const nationalReligiousTemplates: EventTemplate[] = [
  nationalDay,
  foundingDay,
  flagDay,
  ramadanIftar,
  ramadanGhabqa,
  quranKhatma,
  eidFitr,
  eidAdha,
  mawlid,
  hajjFarewell,
  hajjWelcome,
  umrahTrip,
];
