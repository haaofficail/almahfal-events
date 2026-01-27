/**
 * قوالب الرياضة والترفيه - 15 قالب شامل
 */

import { EventTemplate } from "../template-types";

// ==================== 1. بطولة كرة قدم ====================
export const footballTournament: EventTemplate = {
  id: "football_tournament",
  name: "بطولة كرة قدم",
  nameEn: "Football Tournament",
  category: "sports",
  subcategory: "كرة قدم",
  description: "تنظيم بطولة كرة قدم",
  icon: "Trophy",
  color: "from-green-600 to-emerald-600",
  estimatedGuests: { min: 50, max: 500 },
  estimatedBudget: { min: 5000, max: 100000 },
  planningDays: 30,
  tasks: [
    // التخطيط
    { id: "teams_registration", name: "تسجيل الفرق", category: "registration", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 0 } },
    { id: "tournament_format", name: "نظام البطولة", category: "logistics", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "schedule", name: "جدول المباريات", category: "logistics", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    
    // الملعب
    { id: "venue", name: "حجز الملعب", category: "venue", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 2000, max: 30000 } },
    { id: "field_prep", name: "تجهيز الملعب", category: "venue", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 3000 } },
    { id: "goals", name: "مرمى وشبكة", category: "equipment", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 1000 } },
    { id: "balls", name: "كرات", category: "equipment", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1000 } },
    { id: "bibs", name: "صدريات تمييز", category: "equipment", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 100, max: 500 } },
    
    // التحكيم
    { id: "referees", name: "حكام", category: "services", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 10000 } },
    { id: "referee_equipment", name: "معدات التحكيم", category: "equipment", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 800 } },
    
    // الجمهور
    { id: "seating", name: "مقاعد للجمهور", category: "venue", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 5000 } },
    { id: "shade", name: "مظلات", category: "equipment", priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
    
    // الضيافة
    { id: "water", name: "مياه للاعبين", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    { id: "refreshments", name: "مرطبات", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 2000 } },
    { id: "snacks", name: "سناكات", category: "food", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 2000 } },
    
    // الجوائز
    { id: "trophies", name: "كؤوس", category: "awards", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 5000 } },
    { id: "medals", name: "ميداليات", category: "awards", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 300, max: 3000 } },
    { id: "certificates", name: "شهادات", category: "certificates", priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 100, max: 500 } },
    { id: "prizes", name: "جوائز نقدية/عينية", category: "awards", priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 1000, max: 20000 } },
    
    // الإعلام
    { id: "banner", name: "لافتة البطولة", category: "signage", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 200, max: 1500 } },
    { id: "photography", name: "تصوير", category: "media", priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
    { id: "videography", name: "تصوير فيديو", category: "media", priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 5000 } },
    
    // الطبي
    { id: "first_aid", name: "إسعافات أولية", category: "medical", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1000 } },
    { id: "medic", name: "مسعف", category: "medical", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
  ]
};

// ==================== 2. ماراثون/سباق جري ====================
export const marathon: EventTemplate = {
  id: "marathon",
  name: "ماراثون/سباق جري",
  nameEn: "Marathon/Running Race",
  category: "sports",
  subcategory: "جري",
  description: "تنظيم سباق جري أو ماراثون",
  icon: "Timer",
  color: "from-orange-500 to-red-500",
  estimatedGuests: { min: 50, max: 2000 },
  estimatedBudget: { min: 10000, max: 200000 },
  planningDays: 60,
  tasks: [
    { id: "permits", name: "التصاريح الرسمية", category: "permits", priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 500, max: 5000 } },
    { id: "route_planning", name: "تخطيط المسار", category: "logistics", priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 0, max: 0 } },
    { id: "registration", name: "نظام التسجيل", category: "registration", priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 500, max: 3000 } },
    { id: "timing_system", name: "نظام توقيت", category: "technology", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 15000 } },
    { id: "bibs", name: "أرقام المتسابقين", category: "supplies", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    { id: "start_finish", name: "بوابة البداية والنهاية", category: "equipment", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 1000, max: 10000 } },
    { id: "water_stations", name: "محطات مياه", category: "drinks", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 1000, max: 8000 } },
    { id: "route_markers", name: "علامات المسار", category: "signage", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 500, max: 3000 } },
    { id: "volunteers", name: "متطوعين", category: "volunteers", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 2000 } },
    { id: "security", name: "أمن", category: "security", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 10000 } },
    { id: "medical_team", name: "فريق طبي", category: "medical", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 10000 } },
    { id: "ambulance", name: "سيارة إسعاف", category: "medical", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 5000 } },
    { id: "medals", name: "ميداليات", category: "awards", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 20000 } },
    { id: "trophies", name: "كؤوس للفائزين", category: "awards", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    { id: "prizes", name: "جوائز", category: "awards", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 30000 } },
    { id: "tshirts", name: "تيشيرتات", category: "supplies", priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 20000 } },
    { id: "photography", name: "تصوير", category: "media", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 5000 } },
    { id: "stage", name: "مسرح للتتويج", category: "venue", priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 1000, max: 8000 } },
    { id: "sound_system", name: "نظام صوت", category: "technical", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 1000, max: 5000 } },
  ]
};

// ==================== 3. يوم رياضي ====================
export const sportsDay: EventTemplate = {
  id: "sports_day",
  name: "يوم رياضي",
  nameEn: "Sports Day",
  category: "sports",
  subcategory: "متنوع",
  description: "تنظيم يوم رياضي متنوع الأنشطة",
  icon: "Activity",
  color: "from-blue-500 to-cyan-500",
  estimatedGuests: { min: 50, max: 500 },
  estimatedBudget: { min: 5000, max: 50000 },
  planningDays: 21,
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 20000 } },
    { id: "activities_plan", name: "خطة الأنشطة", category: "logistics", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "teams_formation", name: "تشكيل الفرق", category: "logistics", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 } },
    { id: "equipment", name: "معدات رياضية", category: "equipment", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 8000 } },
    { id: "tshirts", name: "تيشيرتات الفرق", category: "supplies", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 5000 } },
    { id: "referees", name: "حكام/منظمين", category: "services", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    { id: "prizes", name: "جوائز", category: "awards", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 5000 } },
    { id: "medals", name: "ميداليات", category: "awards", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 300, max: 2000 } },
    { id: "water", name: "مياه ومشروبات", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 3000 } },
    { id: "snacks", name: "سناكات", category: "food", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 3000 } },
    { id: "lunch", name: "غداء", category: "food", priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 1500, max: 10000 } },
    { id: "first_aid", name: "إسعافات أولية", category: "medical", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 800 } },
    { id: "sound_system", name: "نظام صوت", category: "technical", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 3000 } },
    { id: "photography", name: "تصوير", category: "media", priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
  ]
};

// ==================== 4. بطولة بلياردو/سنوكر ====================
export const poolTournament: EventTemplate = {
  id: "pool_tournament",
  name: "بطولة بلياردو",
  nameEn: "Pool Tournament",
  category: "sports",
  subcategory: "بلياردو",
  description: "تنظيم بطولة بلياردو أو سنوكر",
  icon: "Circle",
  color: "from-green-700 to-emerald-800",
  estimatedGuests: { min: 16, max: 64 },
  estimatedBudget: { min: 3000, max: 30000 },
  planningDays: 14,
  tasks: [
    { id: "venue", name: "حجز المكان/الصالة", category: "venue", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 10000 } },
    { id: "tables", name: "طاولات بلياردو", category: "equipment", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 5000 } },
    { id: "registration", name: "تسجيل المشاركين", category: "registration", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "bracket", name: "جدول المباريات", category: "logistics", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 0 } },
    { id: "referee", name: "حكم", category: "services", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
    { id: "prizes", name: "جوائز", category: "awards", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 10000 } },
    { id: "trophies", name: "كؤوس", category: "awards", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 300, max: 2000 } },
    { id: "refreshments", name: "مرطبات", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 1500 } },
    { id: "snacks", name: "سناكات", category: "food", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    { id: "scoreboard", name: "لوحة النتائج", category: "equipment", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 100, max: 500 } },
    { id: "photography", name: "تصوير", category: "media", priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 1500 } },
  ]
};

// ==================== 5. بطولة بلايستيشن/ألعاب ====================
export const gamingTournament: EventTemplate = {
  id: "gaming_tournament",
  name: "بطولة ألعاب إلكترونية",
  nameEn: "Gaming Tournament",
  category: "sports",
  subcategory: "ألعاب إلكترونية",
  description: "تنظيم بطولة ألعاب فيديو",
  icon: "Gamepad2",
  color: "from-purple-600 to-indigo-600",
  estimatedGuests: { min: 16, max: 128 },
  estimatedBudget: { min: 3000, max: 50000 },
  planningDays: 21,
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 1000, max: 10000 } },
    { id: "game_selection", name: "اختيار الألعاب", category: "logistics", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "registration", name: "تسجيل المشاركين", category: "registration", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 500 } },
    { id: "consoles", name: "أجهزة ألعاب", category: "equipment", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 5000 } },
    { id: "screens", name: "شاشات", category: "equipment", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 5000 } },
    { id: "controllers", name: "أذرع تحكم", category: "equipment", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
    { id: "internet", name: "إنترنت سريع", category: "technology", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 1000 } },
    { id: "bracket", name: "جدول المباريات", category: "logistics", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 0 } },
    { id: "main_screen", name: "شاشة عرض رئيسية", category: "equipment", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 3000 } },
    { id: "prizes", name: "جوائز", category: "awards", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 20000 } },
    { id: "trophies", name: "كؤوس", category: "awards", priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 300, max: 1500 } },
    { id: "seating", name: "كراسي gaming", category: "equipment", priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 3000 } },
    { id: "refreshments", name: "مرطبات", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 2000 } },
    { id: "snacks", name: "سناكات", category: "food", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 2000 } },
    { id: "streaming", name: "بث مباشر", category: "media", priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 5000 } },
    { id: "commentary", name: "معلق", category: "entertainment", priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
  ]
};

// ==================== 6. حفلة موسيقية ====================
export const concert: EventTemplate = {
  id: "concert",
  name: "حفلة موسيقية",
  nameEn: "Concert",
  category: "sports",
  subcategory: "ترفيه",
  description: "تنظيم حفلة موسيقية أو غنائية",
  icon: "Music",
  color: "from-pink-500 to-rose-500",
  estimatedGuests: { min: 100, max: 5000 },
  estimatedBudget: { min: 20000, max: 500000 },
  planningDays: 60,
  tasks: [
    { id: "artist", name: "حجز الفنان", category: "entertainment", priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 10000, max: 300000 } },
    { id: "venue", name: "حجز المكان", category: "venue", priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 5000, max: 100000 } },
    { id: "permits", name: "التصاريح", category: "permits", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 1000, max: 10000 } },
    { id: "ticketing", name: "نظام التذاكر", category: "registration", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 1000, max: 10000 } },
    { id: "stage", name: "المسرح", category: "venue", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 50000 } },
    { id: "sound_system", name: "نظام الصوت", category: "technical", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 50000 } },
    { id: "lighting", name: "الإضاءة", category: "technical", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 30000 } },
    { id: "screens", name: "شاشات عرض", category: "equipment", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 20000 } },
    { id: "security", name: "الأمن", category: "security", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 3000, max: 30000 } },
    { id: "crowd_control", name: "إدارة الحشود", category: "security", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 10000 } },
    { id: "medical", name: "فريق طبي", category: "medical", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 10000 } },
    { id: "parking", name: "مواقف سيارات", category: "logistics", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 10000 } },
    { id: "food_vendors", name: "أكشاك طعام", category: "food", priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 5000 } },
    { id: "merchandise", name: "بضائع تذكارية", category: "supplies", priority: 3, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 20000 } },
    { id: "marketing", name: "التسويق والإعلان", category: "marketing", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 2000, max: 30000 } },
  ]
};

// ==================== 7. عرض سينمائي ====================
export const movieNight: EventTemplate = {
  id: "movie_night",
  name: "ليلة سينمائية",
  nameEn: "Movie Night",
  category: "sports",
  subcategory: "ترفيه",
  description: "تنظيم عرض فيلم أو ليلة سينمائية",
  icon: "Film",
  color: "from-slate-700 to-gray-800",
  estimatedGuests: { min: 20, max: 200 },
  estimatedBudget: { min: 2000, max: 20000 },
  planningDays: 14,
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 500, max: 5000 } },
    { id: "movie_selection", name: "اختيار الفيلم", category: "logistics", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 500 } },
    { id: "projector", name: "جهاز عرض", category: "equipment", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 1000 } },
    { id: "screen", name: "شاشة عرض", category: "equipment", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 1000 } },
    { id: "sound_system", name: "نظام صوت", category: "technical", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 3000 } },
    { id: "seating", name: "جلسات مريحة", category: "venue", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 2000 } },
    { id: "popcorn", name: "فشار", category: "food", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 500 } },
    { id: "snacks", name: "سناكات", category: "food", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    { id: "drinks", name: "مشروبات", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 150, max: 800 } },
    { id: "blankets", name: "بطانيات (للخارج)", category: "supplies", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 500 } },
    { id: "lighting", name: "إضاءة خافتة", category: "technical", priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 100, max: 500 } },
  ]
};

// ==================== 8-15: المزيد من القوالب ====================

export const bowlingTournament: EventTemplate = {
  id: "bowling_tournament",
  name: "بطولة بولينج",
  nameEn: "Bowling Tournament",
  category: "sports",
  subcategory: "بولينج",
  description: "تنظيم بطولة بولينج",
  icon: "Circle",
  color: "from-red-500 to-orange-500",
  estimatedGuests: { min: 20, max: 100 },
  estimatedBudget: { min: 3000, max: 20000 },
  planningDays: 14,
  tasks: [
    { id: "venue", name: "حجز صالة بولينج", category: "venue", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 10000 } },
    { id: "registration", name: "تسجيل المشاركين", category: "registration", priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 0, max: 0 } },
    { id: "schedule", name: "جدول المباريات", category: "logistics", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 0 } },
    { id: "prizes", name: "جوائز", category: "awards", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 5000 } },
    { id: "trophies", name: "كؤوس", category: "awards", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 300, max: 1500 } },
    { id: "refreshments", name: "مرطبات", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 1500 } },
    { id: "photography", name: "تصوير", category: "media", priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 1500 } },
  ]
};

export const karaokeNight: EventTemplate = {
  id: "karaoke_night",
  name: "ليلة كاريوكي",
  nameEn: "Karaoke Night",
  category: "sports",
  subcategory: "ترفيه",
  description: "تنظيم ليلة كاريوكي",
  icon: "Mic",
  color: "from-fuchsia-500 to-pink-500",
  estimatedGuests: { min: 10, max: 50 },
  estimatedBudget: { min: 1000, max: 8000 },
  planningDays: 7,
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    { id: "karaoke_system", name: "نظام كاريوكي", category: "equipment", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 1500 } },
    { id: "microphones", name: "ميكروفونات", category: "equipment", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 500 } },
    { id: "screen", name: "شاشة عرض", category: "equipment", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 500 } },
    { id: "lighting", name: "إضاءة ملونة", category: "technical", priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 200, max: 1000 } },
    { id: "snacks", name: "سناكات", category: "food", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    { id: "drinks", name: "مشروبات", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 150, max: 800 } },
    { id: "prizes", name: "جوائز للفائزين", category: "awards", priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 100, max: 500 } },
  ]
};

export const gameNight: EventTemplate = {
  id: "game_night",
  name: "ليلة ألعاب",
  nameEn: "Game Night",
  category: "sports",
  subcategory: "ترفيه",
  description: "تنظيم ليلة ألعاب جماعية",
  icon: "Dice5",
  color: "from-amber-500 to-yellow-500",
  estimatedGuests: { min: 8, max: 40 },
  estimatedBudget: { min: 500, max: 3000 },
  planningDays: 5,
  tasks: [
    { id: "venue", name: "تجهيز المكان", category: "venue", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 1000 } },
    { id: "board_games", name: "ألعاب لوحية", category: "equipment", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 500 } },
    { id: "card_games", name: "ألعاب ورق", category: "equipment", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 200 } },
    { id: "tables", name: "طاولات", category: "equipment", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 300 } },
    { id: "seating", name: "جلسات مريحة", category: "venue", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 300 } },
    { id: "snacks", name: "سناكات", category: "food", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 150, max: 600 } },
    { id: "drinks", name: "مشروبات", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "prizes", name: "جوائز صغيرة", category: "awards", priority: 3, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 300 } },
  ]
};

export const escapeRoom: EventTemplate = {
  id: "escape_room",
  name: "غرفة الهروب",
  nameEn: "Escape Room",
  category: "sports",
  subcategory: "ترفيه",
  description: "تنظيم تجربة غرفة هروب",
  icon: "Key",
  color: "from-gray-700 to-slate-800",
  estimatedGuests: { min: 4, max: 20 },
  estimatedBudget: { min: 500, max: 3000 },
  planningDays: 7,
  tasks: [
    { id: "booking", name: "حجز غرفة الهروب", category: "venue", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 400, max: 2000 } },
    { id: "transport", name: "ترتيب المواصلات", category: "transport", priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 300 } },
    { id: "teams", name: "تقسيم الفرق", category: "logistics", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "refreshments", name: "مرطبات بعد اللعب", category: "drinks", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 500 } },
    { id: "celebration", name: "احتفال بالفائزين", category: "entertainment", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 300 } },
  ]
};

export const paintball: EventTemplate = {
  id: "paintball",
  name: "بينت بول",
  nameEn: "Paintball",
  category: "sports",
  subcategory: "مغامرات",
  description: "تنظيم لعبة بينت بول",
  icon: "Target",
  color: "from-red-600 to-orange-600",
  estimatedGuests: { min: 10, max: 50 },
  estimatedBudget: { min: 2000, max: 10000 },
  planningDays: 7,
  tasks: [
    { id: "venue", name: "حجز ملعب بينت بول", category: "venue", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1500, max: 8000 } },
    { id: "equipment", name: "معدات (مشمولة عادة)", category: "equipment", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "extra_ammo", name: "ذخيرة إضافية", category: "supplies", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    { id: "teams", name: "تقسيم الفرق", category: "logistics", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "water", name: "مياه", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 200 } },
    { id: "snacks", name: "سناكات", category: "food", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 500 } },
    { id: "first_aid", name: "إسعافات أولية", category: "medical", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 150 } },
    { id: "photography", name: "تصوير", category: "media", priority: 3, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 500 } },
  ]
};

// تصدير جميع القوالب
export const sportsEntertainmentTemplates: EventTemplate[] = [
  footballTournament,
  marathon,
  sportsDay,
  poolTournament,
  gamingTournament,
  concert,
  movieNight,
  bowlingTournament,
  karaokeNight,
  gameNight,
  escapeRoom,
  paintball,
];
