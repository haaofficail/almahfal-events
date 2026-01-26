/**
 * قوالب الرحلات والكشتات - 15 قالب شامل
 */

import { EventTemplate } from "../template-types";

// ==================== 1. كشتة شتوية ====================
export const winterCamp: EventTemplate = {
  id: "winter_camp",
  name: "كشتة شتوية",
  nameEn: "Winter Camping",
  category: "trips",
  subcategory: "تخييم",
  description: "تنظيم كشتة شتوية في البر",
  icon: "Tent",
  color: "from-sky-600 to-blue-700",
  estimatedGuests: { min: 5, max: 30 },
  estimatedBudget: { min: 2000, max: 10000 },
  planningDays: 7,
  tasks: [
    // التخطيط والموقع
    { id: "location", name: "اختيار موقع الكشتة", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 }, notes: "تأكد من توفر إشارة الجوال وقربه من الخدمات" },
    { id: "weather_check", name: "متابعة حالة الطقس", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 0 } },
    { id: "permits", name: "التصاريح (إذا لزم)", category: "permits", isRequired: false, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 200 } },
    
    // المعدات الأساسية
    { id: "tent", name: "خيمة/خيام", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 2000 }, notes: "تأكد من مقاومتها للرياح والمطر" },
    { id: "sleeping_bags", name: "أكياس نوم شتوية", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 1000 } },
    { id: "mattresses", name: "فرشات أرضية", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 500 } },
    { id: "blankets", name: "بطانيات إضافية", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 400 } },
    { id: "heater", name: "دفاية آمنة", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 800 }, notes: "تأكد من التهوية الجيدة" },
    { id: "carpet", name: "سجاد/موكيت", category: "equipment", isRequired: true, priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 300 } },
    
    // الجلسات والأثاث
    { id: "seating", name: "جلسات برية", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 500 } },
    { id: "tables", name: "طاولات قابلة للطي", category: "equipment", isRequired: true, priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 300 } },
    { id: "chairs", name: "كراسي تخييم", category: "equipment", isRequired: false, priority: 3, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 400 } },
    
    // الإضاءة والكهرباء
    { id: "lighting", name: "إضاءة LED", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 300 } },
    { id: "lanterns", name: "فوانيس", category: "equipment", isRequired: true, priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 200 } },
    { id: "generator", name: "مولد كهرباء صغير", category: "equipment", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 500 } },
    { id: "power_bank", name: "شواحن متنقلة", category: "equipment", isRequired: true, priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 200 } },
    
    // الطبخ والطعام
    { id: "stove", name: "موقد غاز", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 300 } },
    { id: "gas_cylinder", name: "أسطوانة غاز", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 30, max: 80 } },
    { id: "cookware", name: "أواني طبخ", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 300 } },
    { id: "utensils", name: "أدوات مائدة", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 150 } },
    { id: "cooler", name: "ثلاجة متنقلة", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 400 } },
    
    // الطعام
    { id: "breakfast", name: "مستلزمات الفطور", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "lunch", name: "وجبة الغداء", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 800 } },
    { id: "dinner", name: "وجبة العشاء", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 800 } },
    { id: "snacks", name: "سناكات ومكسرات", category: "food", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 300 } },
    { id: "bbq_meat", name: "لحم للشوي", category: "food", isRequired: false, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 600 } },
    
    // المشروبات
    { id: "water", name: "مياه شرب كافية", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 150 } },
    { id: "arabic_coffee", name: "قهوة عربية ودلة", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 200 } },
    { id: "tea", name: "شاي", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 30, max: 80 } },
    { id: "hot_chocolate", name: "شوكولاتة ساخنة", category: "drinks", isRequired: false, priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 30, max: 80 } },
    
    // النار والتدفئة
    { id: "firewood", name: "حطب", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 200 } },
    { id: "fire_starter", name: "مشعل نار", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 20, max: 50 } },
    { id: "fire_pit", name: "حفرة نار/موقد", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 200 } },
    
    // السلامة
    { id: "first_aid", name: "حقيبة إسعافات أولية", category: "safety", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 150 } },
    { id: "fire_extinguisher", name: "طفاية حريق", category: "safety", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 150 } },
    { id: "flashlights", name: "كشافات يدوية", category: "safety", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 150 } },
    { id: "emergency_contacts", name: "أرقام الطوارئ", category: "safety", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    
    // الترفيه
    { id: "games", name: "ألعاب جماعية", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 200 } },
    { id: "music", name: "سماعة بلوتوث", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "telescope", name: "منظار/تلسكوب", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 300 } },
    
    // النظافة
    { id: "trash_bags", name: "أكياس قمامة", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 20, max: 50 } },
    { id: "cleaning_supplies", name: "مستلزمات نظافة", category: "supplies", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 30, max: 80 } },
    { id: "toilet_setup", name: "ترتيبات دورة المياه", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 200 } },
  ],
  tips: [
    "تأكد من شحن جميع الأجهزة قبل الخروج",
    "أخبر شخص بموقعك ووقت عودتك المتوقع",
    "احمل ملابس إضافية للطوارئ",
    "لا تترك النار مشتعلة بدون مراقبة",
    "نظف المكان قبل المغادرة",
  ]
};

// ==================== 2. كشتة صيفية ====================
export const summerCamp: EventTemplate = {
  id: "summer_camp",
  name: "كشتة صيفية",
  nameEn: "Summer Camping",
  category: "trips",
  subcategory: "تخييم",
  description: "تنظيم كشتة صيفية ليلية",
  icon: "Sun",
  color: "from-orange-500 to-yellow-500",
  estimatedGuests: { min: 5, max: 30 },
  estimatedBudget: { min: 1500, max: 8000 },
  planningDays: 5,
  tasks: [
    { id: "location", name: "اختيار موقع مناسب", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 0 }, notes: "ابحث عن مكان فيه ظل" },
    { id: "weather_check", name: "متابعة حالة الطقس", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 0 } },
    { id: "tent", name: "خيمة مع تهوية جيدة", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 1500 } },
    { id: "shade", name: "مظلات/برجولة", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 800 } },
    { id: "fans", name: "مراوح متنقلة", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 100, max: 400 } },
    { id: "cooler", name: "ثلاجة متنقلة كبيرة", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 500 } },
    { id: "ice", name: "ثلج كافي", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 150 } },
    { id: "cold_drinks", name: "مشروبات باردة", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "water", name: "مياه كثيرة", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 80, max: 200 } },
    { id: "light_food", name: "طعام خفيف", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 600 } },
    { id: "bbq", name: "شواء ليلي", category: "food", isRequired: false, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 800 } },
    { id: "lighting", name: "إضاءة LED", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 200 } },
    { id: "insect_repellent", name: "طارد حشرات", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 30, max: 100 } },
    { id: "sunscreen", name: "واقي شمس", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 30, max: 80 } },
    { id: "first_aid", name: "إسعافات أولية", category: "safety", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 150 } },
    { id: "seating", name: "جلسات مريحة", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 400 } },
    { id: "games", name: "ألعاب ترفيهية", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 200 } },
  ],
  tips: [
    "تجنب الخروج في أوقات الذروة الحرارية",
    "اشرب ماء كثير لتجنب الجفاف",
    "ارتدِ ملابس فاتحة وخفيفة",
  ]
};

// ==================== 3. رحلة بحرية ====================
export const boatTrip: EventTemplate = {
  id: "boat_trip",
  name: "رحلة بحرية",
  nameEn: "Boat Trip",
  category: "trips",
  subcategory: "بحرية",
  description: "تنظيم رحلة بحرية ممتعة",
  icon: "Ship",
  color: "from-blue-500 to-cyan-500",
  estimatedGuests: { min: 5, max: 20 },
  estimatedBudget: { min: 3000, max: 15000 },
  planningDays: 7,
  tasks: [
    { id: "boat_rental", name: "حجز القارب/اليخت", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1500, max: 10000 } },
    { id: "captain", name: "قبطان (إذا لزم)", category: "logistics", isRequired: false, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 1500 } },
    { id: "route_planning", name: "تخطيط المسار", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 0 } },
    { id: "weather_check", name: "متابعة حالة البحر", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "life_jackets", name: "سترات نجاة", category: "safety", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 300 } },
    { id: "first_aid", name: "إسعافات أولية", category: "safety", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 150 } },
    { id: "sunscreen", name: "واقي شمس", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 30, max: 80 } },
    { id: "hats", name: "قبعات", category: "supplies", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 100 } },
    { id: "sunglasses", name: "نظارات شمسية", category: "supplies", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "cooler", name: "ثلاجة متنقلة", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 300 } },
    { id: "drinks", name: "مشروبات باردة", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "water", name: "مياه كافية", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 150 } },
    { id: "snacks", name: "سناكات", category: "food", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 300 } },
    { id: "lunch", name: "غداء", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 1000 } },
    { id: "fishing_gear", name: "معدات صيد (اختياري)", category: "equipment", isRequired: false, priority: 3, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 500 } },
    { id: "snorkeling", name: "معدات غطس (اختياري)", category: "equipment", isRequired: false, priority: 3, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 400 } },
    { id: "towels", name: "مناشف", category: "supplies", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 100 } },
    { id: "change_clothes", name: "ملابس بديلة", category: "supplies", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "music", name: "سماعة بلوتوث", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "camera", name: "كاميرا مقاومة للماء", category: "media", isRequired: false, priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 500 } },
  ],
  tips: [
    "تأكد من حالة البحر قبل الخروج",
    "لا تنس واقي الشمس والقبعات",
    "احمل أدوية دوار البحر",
  ]
};

// ==================== 4. رحلة جبلية ====================
export const mountainTrip: EventTemplate = {
  id: "mountain_trip",
  name: "رحلة جبلية",
  nameEn: "Mountain Trip",
  category: "trips",
  subcategory: "مغامرات",
  description: "تنظيم رحلة للجبال والمرتفعات",
  icon: "Mountain",
  color: "from-stone-600 to-slate-700",
  estimatedGuests: { min: 4, max: 15 },
  estimatedBudget: { min: 1500, max: 8000 },
  planningDays: 7,
  tasks: [
    { id: "destination", name: "اختيار الوجهة", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 } },
    { id: "route_research", name: "دراسة المسار", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 0 } },
    { id: "weather_check", name: "متابعة الطقس", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 0 } },
    { id: "vehicle", name: "سيارة دفع رباعي", category: "transport", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 1000 } },
    { id: "hiking_shoes", name: "أحذية مشي جبلي", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 500 } },
    { id: "backpack", name: "حقيبة ظهر", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 300 } },
    { id: "walking_stick", name: "عصا مشي", category: "equipment", isRequired: false, priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 150 } },
    { id: "warm_clothes", name: "ملابس دافئة", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 400 } },
    { id: "rain_gear", name: "معطف مطر", category: "supplies", isRequired: true, priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 200 } },
    { id: "water", name: "مياه كافية", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 30, max: 100 } },
    { id: "energy_food", name: "طعام طاقة (مكسرات/شوكولاتة)", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 200 } },
    { id: "lunch", name: "وجبة غداء", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "first_aid", name: "إسعافات أولية", category: "safety", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 150 } },
    { id: "flashlight", name: "كشاف", category: "safety", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 30, max: 100 } },
    { id: "gps", name: "GPS/خرائط", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 0 } },
    { id: "camera", name: "كاميرا", category: "media", isRequired: false, priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "binoculars", name: "منظار", category: "equipment", isRequired: false, priority: 3, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 300 } },
  ]
};

// ==================== 5. رحلة صحراوية ====================
export const desertTrip: EventTemplate = {
  id: "desert_trip",
  name: "رحلة صحراوية",
  nameEn: "Desert Safari",
  category: "trips",
  subcategory: "مغامرات",
  description: "تنظيم رحلة سفاري صحراوية",
  icon: "Compass",
  color: "from-amber-600 to-orange-600",
  estimatedGuests: { min: 4, max: 20 },
  estimatedBudget: { min: 2000, max: 12000 },
  planningDays: 7,
  tasks: [
    { id: "destination", name: "اختيار الوجهة", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 } },
    { id: "guide", name: "دليل صحراوي (اختياري)", category: "logistics", isRequired: false, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 1500 } },
    { id: "vehicle_4x4", name: "سيارات دفع رباعي", category: "transport", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 2000 } },
    { id: "vehicle_check", name: "فحص السيارة", category: "transport", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 200 } },
    { id: "spare_tire", name: "إطار احتياطي", category: "transport", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 300 } },
    { id: "tire_deflator", name: "جهاز تخفيض ضغط الإطارات", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 200 } },
    { id: "recovery_gear", name: "معدات الإنقاذ (ونش/حبال)", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 200, max: 800 } },
    { id: "sand_tracks", name: "ألواح رمل", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 100, max: 400 } },
    { id: "gps", name: "GPS", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 500 } },
    { id: "radio", name: "أجهزة لاسلكي", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 400 } },
    { id: "extra_fuel", name: "وقود إضافي", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 300 } },
    { id: "water_extra", name: "مياه إضافية للسيارة", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 30, max: 80 } },
    { id: "drinking_water", name: "مياه شرب كافية", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 150 } },
    { id: "food", name: "طعام وسناكات", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 600 } },
    { id: "camping_gear", name: "معدات تخييم", category: "equipment", isRequired: false, priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 1000 } },
    { id: "first_aid", name: "إسعافات أولية", category: "safety", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 150 } },
    { id: "sun_protection", name: "حماية من الشمس", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 150 } },
    { id: "emergency_contact", name: "إبلاغ شخص بالمسار", category: "safety", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
  ],
  tips: [
    "لا تخرج وحدك أبداً - على الأقل سيارتين",
    "أخبر شخص بمسارك ووقت عودتك",
    "احمل مياه أكثر مما تحتاج",
    "تعلم كيفية استخدام معدات الإنقاذ",
  ]
};

// ==================== 6. رحلة تزلج ====================
export const skiTrip: EventTemplate = {
  id: "ski_trip",
  name: "رحلة تزلج",
  nameEn: "Ski Trip",
  category: "trips",
  subcategory: "رياضية",
  description: "تنظيم رحلة تزلج على الجليد",
  icon: "Snowflake",
  color: "from-cyan-500 to-blue-600",
  estimatedGuests: { min: 4, max: 15 },
  estimatedBudget: { min: 5000, max: 30000 },
  planningDays: 30,
  tasks: [
    { id: "destination", name: "اختيار وجهة التزلج", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 0 } },
    { id: "flights", name: "حجز الطيران", category: "transport", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 2000, max: 10000 } },
    { id: "accommodation", name: "حجز الإقامة", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 2000, max: 15000 } },
    { id: "ski_pass", name: "تذاكر التزلج", category: "activities", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 500, max: 2000 } },
    { id: "ski_rental", name: "استئجار معدات التزلج", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
    { id: "ski_lessons", name: "دروس تزلج (للمبتدئين)", category: "activities", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
    { id: "ski_clothes", name: "ملابس تزلج", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
    { id: "thermal_wear", name: "ملابس حرارية", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 200, max: 600 } },
    { id: "gloves", name: "قفازات", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 100, max: 300 } },
    { id: "goggles", name: "نظارات تزلج", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 100, max: 400 } },
    { id: "helmet", name: "خوذة", category: "safety", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 200 } },
    { id: "insurance", name: "تأمين سفر", category: "insurance", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 200, max: 500 } },
    { id: "transport_local", name: "مواصلات محلية", category: "transport", isRequired: true, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 200, max: 800 } },
  ]
};

// ==================== 7. رحلة صيد ====================
export const fishingTrip: EventTemplate = {
  id: "fishing_trip",
  name: "رحلة صيد",
  nameEn: "Fishing Trip",
  category: "trips",
  subcategory: "صيد",
  description: "تنظيم رحلة صيد سمك",
  icon: "Fish",
  color: "from-teal-500 to-cyan-600",
  estimatedGuests: { min: 3, max: 10 },
  estimatedBudget: { min: 1000, max: 5000 },
  planningDays: 5,
  tasks: [
    { id: "location", name: "اختيار موقع الصيد", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 0 } },
    { id: "boat_rental", name: "استئجار قارب (اختياري)", category: "logistics", isRequired: false, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 2000 } },
    { id: "permits", name: "تصريح صيد", category: "permits", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 50, max: 200 } },
    { id: "fishing_rods", name: "صنارات صيد", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 500 } },
    { id: "bait", name: "طعم", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 200 } },
    { id: "tackle_box", name: "صندوق أدوات الصيد", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 200 } },
    { id: "cooler", name: "ثلاجة للسمك", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 300 } },
    { id: "ice", name: "ثلج", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 30, max: 80 } },
    { id: "shade", name: "مظلة", category: "equipment", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 200 } },
    { id: "chairs", name: "كراسي صيد", category: "equipment", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 200 } },
    { id: "food", name: "طعام وسناكات", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 300 } },
    { id: "drinks", name: "مشروبات", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 150 } },
    { id: "sunscreen", name: "واقي شمس", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 30, max: 80 } },
    { id: "first_aid", name: "إسعافات أولية", category: "safety", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 100 } },
  ]
};

// ==================== 8. رحلة سياحية ====================
export const touristTrip: EventTemplate = {
  id: "tourist_trip",
  name: "رحلة سياحية",
  nameEn: "Tourist Trip",
  category: "trips",
  subcategory: "سياحة",
  description: "تنظيم رحلة سياحية لمدينة أو بلد",
  icon: "Plane",
  color: "from-violet-500 to-purple-600",
  estimatedGuests: { min: 2, max: 20 },
  estimatedBudget: { min: 5000, max: 50000 },
  planningDays: 30,
  tasks: [
    { id: "destination", name: "اختيار الوجهة", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 0 } },
    { id: "visa", name: "تأشيرة (إذا لزم)", category: "permits", isRequired: false, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 200, max: 1000 } },
    { id: "flights", name: "حجز الطيران", category: "transport", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 1500, max: 15000 } },
    { id: "accommodation", name: "حجز الفندق", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 20000 } },
    { id: "itinerary", name: "جدول الرحلة", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "attractions", name: "حجز المعالم السياحية", category: "activities", isRequired: false, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 500, max: 3000 } },
    { id: "tours", name: "جولات سياحية", category: "activities", isRequired: false, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 500, max: 3000 } },
    { id: "transport_local", name: "مواصلات محلية", category: "transport", isRequired: true, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
    { id: "insurance", name: "تأمين سفر", category: "insurance", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 200, max: 800 } },
    { id: "currency", name: "صرف عملة", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 0 } },
    { id: "packing", name: "تجهيز الحقائب", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 0 } },
    { id: "documents", name: "نسخ من الوثائق", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 50 } },
    { id: "phone_plan", name: "شريحة اتصال دولية", category: "logistics", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 100, max: 300 } },
    { id: "medications", name: "أدوية شخصية", category: "medical", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 200 } },
  ]
};

// ==================== 9-15: المزيد من قوالب الرحلات ====================

export const hikingTrip: EventTemplate = {
  id: "hiking_trip",
  name: "رحلة مشي",
  nameEn: "Hiking Trip",
  category: "trips",
  subcategory: "مغامرات",
  description: "تنظيم رحلة مشي في الطبيعة",
  icon: "Footprints",
  color: "from-green-600 to-emerald-600",
  estimatedGuests: { min: 3, max: 15 },
  estimatedBudget: { min: 500, max: 3000 },
  planningDays: 5,
  tasks: [
    { id: "trail", name: "اختيار المسار", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 0 } },
    { id: "weather", name: "متابعة الطقس", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 0 } },
    { id: "hiking_shoes", name: "أحذية مشي", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 400 } },
    { id: "backpack", name: "حقيبة ظهر", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 200 } },
    { id: "water", name: "مياه كافية", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 20, max: 60 } },
    { id: "snacks", name: "سناكات طاقة", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 150 } },
    { id: "first_aid", name: "إسعافات أولية", category: "safety", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 100 } },
    { id: "sun_protection", name: "حماية من الشمس", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 30, max: 80 } },
    { id: "navigation", name: "GPS/خرائط", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
  ]
};

export const farmVisit: EventTemplate = {
  id: "farm_visit",
  name: "زيارة مزرعة",
  nameEn: "Farm Visit",
  category: "trips",
  subcategory: "ترفيه",
  description: "تنظيم زيارة لمزرعة أو استراحة",
  icon: "Trees",
  color: "from-lime-500 to-green-500",
  estimatedGuests: { min: 10, max: 40 },
  estimatedBudget: { min: 2000, max: 8000 },
  planningDays: 7,
  tasks: [
    { id: "farm_booking", name: "حجز المزرعة", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 5000 } },
    { id: "transport", name: "ترتيب المواصلات", category: "transport", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 500 } },
    { id: "food", name: "الطعام", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 500, max: 2000 } },
    { id: "drinks", name: "المشروبات", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "activities", name: "أنشطة ترفيهية", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 800 } },
    { id: "games", name: "ألعاب", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 300 } },
    { id: "bbq", name: "شواء", category: "food", isRequired: false, priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 300, max: 800 } },
  ]
};

export const picnicTrip: EventTemplate = {
  id: "picnic_trip",
  name: "نزهة برية",
  nameEn: "Picnic Trip",
  category: "trips",
  subcategory: "ترفيه",
  description: "تنظيم نزهة في الطبيعة",
  icon: "TreePine",
  color: "from-emerald-500 to-teal-500",
  estimatedGuests: { min: 5, max: 25 },
  estimatedBudget: { min: 500, max: 3000 },
  planningDays: 3,
  tasks: [
    { id: "location", name: "اختيار المكان", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 0 } },
    { id: "weather", name: "متابعة الطقس", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "blankets", name: "بطانيات/فرش", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 200 } },
    { id: "shade", name: "مظلة", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 200 } },
    { id: "cooler", name: "ثلاجة متنقلة", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 200 } },
    { id: "food", name: "طعام", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 800 } },
    { id: "drinks", name: "مشروبات", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 200 } },
    { id: "fruits", name: "فواكه", category: "food", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 150 } },
    { id: "games", name: "ألعاب", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 200 } },
    { id: "trash_bags", name: "أكياس قمامة", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 10, max: 30 } },
  ]
};

// تصدير جميع قوالب الرحلات
export const tripsTemplates: EventTemplate[] = [
  winterCamp,
  summerCamp,
  boatTrip,
  mountainTrip,
  desertTrip,
  skiTrip,
  fishingTrip,
  touristTrip,
  hikingTrip,
  farmVisit,
  picnicTrip,
];
