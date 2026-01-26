/**
 * قوالب الجهات الحكومية - 20 قالب شامل
 */

import { EventTemplate } from "../template-types";

// ==================== 1. حفل افتتاح رسمي ====================
export const officialOpening: EventTemplate = {
  id: "official_opening",
  name: "حفل افتتاح رسمي",
  nameEn: "Official Opening Ceremony",
  category: "government",
  subcategory: "افتتاحات",
  description: "تنظيم حفل افتتاح رسمي لمشروع حكومي",
  icon: "Scissors",
  color: "from-emerald-700 to-green-800",
  estimatedGuests: { min: 100, max: 1000 },
  estimatedBudget: { min: 50000, max: 500000 },
  planningDays: 60,
  tasks: [
    // التخطيط
    { id: "coordination", name: "التنسيق مع الجهات المعنية", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 0, max: 0 } },
    { id: "vip_list", name: "قائمة كبار الشخصيات", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 0, max: 0 } },
    { id: "protocol", name: "البروتوكول الرسمي", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 0, max: 5000 } },
    { id: "permits", name: "التصاريح الأمنية", category: "permits", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 2000 } },
    
    // الدعوات
    { id: "official_invitations", name: "الدعوات الرسمية", category: "printing", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 2000, max: 15000 } },
    { id: "rsvp_management", name: "إدارة التأكيدات", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 2000 } },
    
    // المكان
    { id: "venue_prep", name: "تجهيز الموقع", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 10000, max: 100000 } },
    { id: "stage", name: "المنصة الرسمية", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 50000 } },
    { id: "vip_seating", name: "جلوس كبار الشخصيات", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 3000, max: 20000 } },
    { id: "flags", name: "الأعلام واللافتات", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 2000, max: 15000 } },
    { id: "ribbon_setup", name: "تجهيز شريط القص", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 3000 } },
    
    // التقنية
    { id: "sound_system", name: "نظام الصوت", category: "technical", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 5000, max: 30000 } },
    { id: "screens", name: "شاشات عرض", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 3000, max: 20000 } },
    { id: "live_broadcast", name: "بث مباشر", category: "media", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 30000 } },
    
    // البرنامج
    { id: "program", name: "البرنامج الرسمي", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "speeches", name: "الكلمات الرسمية", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 } },
    { id: "national_anthem", name: "النشيد الوطني", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 2000 } },
    { id: "quran_recitation", name: "تلاوة قرآنية", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    
    // الأمن
    { id: "security", name: "الأمن", category: "security", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 50000 } },
    { id: "crowd_control", name: "إدارة الحشود", category: "security", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 15000 } },
    { id: "medical_team", name: "فريق طبي", category: "medical", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 10000 } },
    
    // الضيافة
    { id: "vip_hospitality", name: "ضيافة كبار الشخصيات", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 40000 } },
    { id: "general_hospitality", name: "ضيافة عامة", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 5000, max: 30000 } },
    
    // الإعلام
    { id: "press_coordination", name: "التنسيق الإعلامي", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 5000 } },
    { id: "press_area", name: "منطقة الصحافة", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 1000, max: 8000 } },
    { id: "photography", name: "التصوير الرسمي", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 15000 } },
    { id: "videography", name: "التوثيق المرئي", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 25000 } },
    
    // الهدايا
    { id: "commemorative_gifts", name: "هدايا تذكارية", category: "gifts", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 30000 } },
    { id: "plaque", name: "لوحة تذكارية", category: "awards", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 10000 } },
  ],
  tips: [
    "التنسيق المبكر مع الجهات الأمنية ضروري",
    "تأكد من البروتوكول الصحيح لترتيب الجلوس",
    "جهز خطة بديلة للطقس السيء",
    "اختبر جميع المعدات التقنية قبل يوم",
  ]
};

// ==================== 2. مؤتمر حكومي ====================
export const governmentConference: EventTemplate = {
  id: "government_conference",
  name: "مؤتمر حكومي",
  nameEn: "Government Conference",
  category: "government",
  subcategory: "مؤتمرات",
  description: "تنظيم مؤتمر حكومي رسمي",
  icon: "Building2",
  color: "from-blue-800 to-indigo-900",
  estimatedGuests: { min: 200, max: 2000 },
  estimatedBudget: { min: 100000, max: 1000000 },
  planningDays: 90,
  tasks: [
    { id: "theme", name: "موضوع المؤتمر", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 90, estimatedCost: { min: 0, max: 0 } },
    { id: "steering_committee", name: "اللجنة التوجيهية", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 90, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "حجز مركز المؤتمرات", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 75, estimatedCost: { min: 30000, max: 200000 } },
    { id: "speakers", name: "المتحدثين الرسميين", category: "speakers", isRequired: true, priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 20000, max: 150000 } },
    { id: "international_guests", name: "الضيوف الدوليين", category: "logistics", isRequired: false, priority: 2, daysBeforeEvent: 60, estimatedCost: { min: 20000, max: 100000 } },
    { id: "translation", name: "ترجمة فورية", category: "services", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 10000, max: 50000 } },
    { id: "registration_system", name: "نظام التسجيل", category: "registration", isRequired: true, priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 5000, max: 30000 } },
    { id: "badges", name: "بطاقات الهوية", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 3000, max: 20000 } },
    { id: "av_production", name: "إنتاج صوت وصورة", category: "technical", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 20000, max: 100000 } },
    { id: "security", name: "الأمن", category: "security", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 10000, max: 80000 } },
    { id: "catering", name: "الضيافة", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 30000, max: 150000 } },
    { id: "documentation", name: "التوثيق", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 10000, max: 50000 } },
    { id: "press_conference", name: "مؤتمر صحفي", category: "media", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 30000 } },
  ]
};

// ==================== 3. ورشة عمل حكومية ====================
export const governmentWorkshop: EventTemplate = {
  id: "government_workshop",
  name: "ورشة عمل حكومية",
  nameEn: "Government Workshop",
  category: "government",
  subcategory: "تدريب",
  description: "تنظيم ورشة عمل للموظفين الحكوميين",
  icon: "Users",
  color: "from-teal-700 to-cyan-800",
  estimatedGuests: { min: 20, max: 100 },
  estimatedBudget: { min: 10000, max: 80000 },
  planningDays: 30,
  tasks: [
    { id: "objectives", name: "أهداف الورشة", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 0 } },
    { id: "facilitators", name: "الميسرين", category: "speakers", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 3000, max: 25000 } },
    { id: "venue", name: "قاعة التدريب", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 15000 } },
    { id: "materials", name: "المواد التدريبية", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 1000, max: 8000 } },
    { id: "equipment", name: "المعدات", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 5000 } },
    { id: "registration", name: "تسجيل المشاركين", category: "registration", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 1000 } },
    { id: "catering", name: "ضيافة", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 2000, max: 15000 } },
    { id: "certificates", name: "شهادات", category: "certificates", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 2000 } },
    { id: "evaluation", name: "تقييم الورشة", category: "documentation", isRequired: true, priority: 1, daysBeforeEvent: 0, estimatedCost: { min: 0, max: 500 } },
  ]
};

// ==================== 4. فعالية يوم وطني ====================
export const nationalDayEvent: EventTemplate = {
  id: "national_day_event",
  name: "فعالية اليوم الوطني",
  nameEn: "National Day Event",
  category: "government",
  subcategory: "وطنية",
  description: "تنظيم فعالية اليوم الوطني السعودي",
  icon: "Flag",
  color: "from-green-700 to-emerald-800",
  estimatedGuests: { min: 500, max: 10000 },
  estimatedBudget: { min: 100000, max: 1000000 },
  planningDays: 60,
  tasks: [
    { id: "theme", name: "موضوع الاحتفال", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 0, max: 10000 } },
    { id: "permits", name: "التصاريح", category: "permits", isRequired: true, priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 0, max: 5000 } },
    { id: "venue", name: "الموقع", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 20000, max: 150000 } },
    { id: "stage", name: "المسرح الرئيسي", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 15000, max: 100000 } },
    { id: "decor", name: "الديكور الوطني", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 10000, max: 80000 } },
    { id: "flags", name: "الأعلام", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 3000, max: 20000 } },
    { id: "entertainment", name: "العروض الفنية", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 20000, max: 200000 } },
    { id: "fireworks", name: "الألعاب النارية", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 21, estimatedCost: { min: 20000, max: 150000 } },
    { id: "sound_lighting", name: "صوت وإضاءة", category: "technical", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 15000, max: 80000 } },
    { id: "security", name: "الأمن", category: "security", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 15000, max: 100000 } },
    { id: "medical", name: "خدمات طبية", category: "medical", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 30000 } },
    { id: "food_vendors", name: "أكشاك طعام", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 20000 } },
    { id: "parking", name: "مواقف", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 30000 } },
    { id: "media_coverage", name: "تغطية إعلامية", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 40000 } },
  ]
};

// ==================== 5. معرض حكومي ====================
export const governmentExhibition: EventTemplate = {
  id: "government_exhibition",
  name: "معرض حكومي",
  nameEn: "Government Exhibition",
  category: "government",
  subcategory: "معارض",
  description: "تنظيم معرض لعرض إنجازات الجهة الحكومية",
  icon: "LayoutGrid",
  color: "from-purple-700 to-violet-800",
  estimatedGuests: { min: 500, max: 5000 },
  estimatedBudget: { min: 80000, max: 500000 },
  planningDays: 60,
  tasks: [
    { id: "concept", name: "مفهوم المعرض", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 5000, max: 30000 } },
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 20000, max: 100000 } },
    { id: "booth_design", name: "تصميم الأجنحة", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 15000, max: 100000 } },
    { id: "booth_construction", name: "بناء الأجنحة", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 20000, max: 150000 } },
    { id: "content", name: "محتوى المعرض", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 5000, max: 40000 } },
    { id: "interactive", name: "عناصر تفاعلية", category: "technology", isRequired: false, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 10000, max: 80000 } },
    { id: "staff", name: "فريق العمل", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 30000 } },
    { id: "guides", name: "مرشدين", category: "services", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 20000 } },
    { id: "marketing", name: "الترويج", category: "marketing", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 5000, max: 40000 } },
    { id: "registration", name: "نظام التسجيل", category: "registration", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 15000 } },
    { id: "security", name: "الأمن", category: "security", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 30000 } },
    { id: "catering", name: "ضيافة", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 40000 } },
  ]
};

// ==================== 6-20: المزيد من القوالب ====================

export const townHall: EventTemplate = {
  id: "town_hall",
  name: "لقاء مفتوح مع المواطنين",
  nameEn: "Town Hall Meeting",
  category: "government",
  subcategory: "تواصل",
  description: "تنظيم لقاء مفتوح مع المواطنين",
  icon: "MessageSquare",
  color: "from-sky-700 to-blue-800",
  estimatedGuests: { min: 100, max: 500 },
  estimatedBudget: { min: 15000, max: 80000 },
  planningDays: 21,
  tasks: [
    { id: "agenda", name: "جدول الأعمال", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 3000, max: 20000 } },
    { id: "invitations", name: "الإعلان والدعوات", category: "marketing", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 8000 } },
    { id: "registration", name: "التسجيل", category: "registration", isRequired: true, priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 0, max: 2000 } },
    { id: "av_setup", name: "تجهيزات تقنية", category: "technical", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 2000, max: 15000 } },
    { id: "qa_system", name: "نظام الأسئلة", category: "technology", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
    { id: "moderator", name: "مدير الجلسة", category: "services", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 5000 } },
    { id: "security", name: "أمن", category: "security", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 10000 } },
    { id: "refreshments", name: "ضيافة", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 2000, max: 10000 } },
    { id: "documentation", name: "توثيق", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 5000 } },
  ]
};

export const awardingCeremony: EventTemplate = {
  id: "awarding_ceremony",
  name: "حفل تكريم حكومي",
  nameEn: "Government Awarding Ceremony",
  category: "government",
  subcategory: "تكريمات",
  description: "تنظيم حفل تكريم رسمي",
  icon: "Award",
  color: "from-amber-700 to-yellow-800",
  estimatedGuests: { min: 100, max: 500 },
  estimatedBudget: { min: 30000, max: 200000 },
  planningDays: 45,
  tasks: [
    { id: "honorees", name: "قائمة المكرمين", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "حجز القاعة", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 5000, max: 40000 } },
    { id: "invitations", name: "الدعوات الرسمية", category: "printing", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 1000, max: 8000 } },
    { id: "stage", name: "المسرح", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 25000 } },
    { id: "decor", name: "الديكور", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 3000, max: 20000 } },
    { id: "awards", name: "الجوائز والدروع", category: "awards", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 40000 } },
    { id: "certificates", name: "شهادات التقدير", category: "certificates", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 5000 } },
    { id: "mc", name: "مقدم الحفل", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 15000 } },
    { id: "av_production", name: "إنتاج صوت وصورة", category: "technical", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 30000 } },
    { id: "dinner", name: "عشاء", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 8000, max: 50000 } },
    { id: "photography", name: "تصوير", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 10000 } },
  ]
};

export const signingCeremony: EventTemplate = {
  id: "signing_ceremony",
  name: "حفل توقيع اتفاقية",
  nameEn: "Signing Ceremony",
  category: "government",
  subcategory: "رسمية",
  description: "تنظيم حفل توقيع اتفاقية رسمية",
  icon: "FileSignature",
  color: "from-slate-700 to-gray-800",
  estimatedGuests: { min: 30, max: 150 },
  estimatedBudget: { min: 10000, max: 80000 },
  planningDays: 21,
  tasks: [
    { id: "coordination", name: "التنسيق بين الأطراف", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 15000 } },
    { id: "signing_table", name: "طاولة التوقيع", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 3000 } },
    { id: "backdrop", name: "خلفية رسمية", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 1000, max: 8000 } },
    { id: "flags", name: "الأعلام", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 500, max: 2000 } },
    { id: "documents", name: "إعداد الوثائق", category: "documentation", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    { id: "pens", name: "أقلام التوقيع", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1500 } },
    { id: "av_setup", name: "تجهيزات تقنية", category: "technical", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 1000, max: 8000 } },
    { id: "press", name: "تغطية صحفية", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 5000 } },
    { id: "photography", name: "تصوير رسمي", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1500, max: 8000 } },
    { id: "refreshments", name: "ضيافة", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 1000, max: 8000 } },
    { id: "gifts", name: "هدايا تذكارية", category: "gifts", isRequired: false, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 8000 } },
  ]
};

export const publicHearing: EventTemplate = {
  id: "public_hearing",
  name: "جلسة استماع عامة",
  nameEn: "Public Hearing",
  category: "government",
  subcategory: "تواصل",
  description: "تنظيم جلسة استماع عامة",
  icon: "Ear",
  color: "from-indigo-700 to-blue-800",
  estimatedGuests: { min: 50, max: 300 },
  estimatedBudget: { min: 8000, max: 50000 },
  planningDays: 21,
  tasks: [
    { id: "topic", name: "موضوع الجلسة", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "legal_notice", name: "الإعلان الرسمي", category: "marketing", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 500, max: 3000 } },
    { id: "venue", name: "حجز القاعة", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 15000 } },
    { id: "panel", name: "لجنة الاستماع", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "registration", name: "تسجيل المتحدثين", category: "registration", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 1000 } },
    { id: "av_setup", name: "تجهيزات تقنية", category: "technical", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 1500, max: 10000 } },
    { id: "recording", name: "تسجيل الجلسة", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 3000 } },
    { id: "transcription", name: "تفريغ المحاضر", category: "documentation", isRequired: true, priority: 1, daysBeforeEvent: 0, estimatedCost: { min: 1000, max: 5000 } },
    { id: "security", name: "أمن", category: "security", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 8000 } },
    { id: "refreshments", name: "ضيافة", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 1000, max: 5000 } },
  ]
};

export const foundationDay: EventTemplate = {
  id: "foundation_day",
  name: "يوم التأسيس",
  nameEn: "Foundation Day",
  category: "government",
  subcategory: "وطنية",
  description: "الاحتفال بيوم التأسيس السعودي",
  icon: "Crown",
  color: "from-purple-800 to-violet-900",
  estimatedGuests: { min: 500, max: 10000 },
  estimatedBudget: { min: 100000, max: 800000 },
  planningDays: 60,
  tasks: [
    { id: "theme", name: "موضوع الاحتفال", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 0, max: 10000 } },
    { id: "permits", name: "التصاريح", category: "permits", isRequired: true, priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 0, max: 5000 } },
    { id: "venue", name: "الموقع", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 20000, max: 150000 } },
    { id: "traditional_decor", name: "ديكور تراثي", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 15000, max: 100000 } },
    { id: "heritage_village", name: "قرية تراثية", category: "venue", isRequired: false, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 20000, max: 150000 } },
    { id: "traditional_shows", name: "عروض تراثية", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 15000, max: 100000 } },
    { id: "ardah", name: "العرضة", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 10000, max: 50000 } },
    { id: "traditional_food", name: "أكلات شعبية", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 10000, max: 80000 } },
    { id: "sound_lighting", name: "صوت وإضاءة", category: "technical", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 15000, max: 80000 } },
    { id: "security", name: "الأمن", category: "security", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 15000, max: 100000 } },
    { id: "media_coverage", name: "تغطية إعلامية", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 40000 } },
  ]
};

export const flagDay: EventTemplate = {
  id: "flag_day",
  name: "يوم العلم",
  nameEn: "Flag Day",
  category: "government",
  subcategory: "وطنية",
  description: "الاحتفال بيوم العلم السعودي",
  icon: "Flag",
  color: "from-green-800 to-emerald-900",
  estimatedGuests: { min: 200, max: 5000 },
  estimatedBudget: { min: 50000, max: 400000 },
  planningDays: 45,
  tasks: [
    { id: "theme", name: "موضوع الاحتفال", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 0, max: 5000 } },
    { id: "venue", name: "الموقع", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 10000, max: 80000 } },
    { id: "flag_raising", name: "مراسم رفع العلم", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 15000 } },
    { id: "flags", name: "الأعلام", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 30000 } },
    { id: "decor", name: "الديكور", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 8000, max: 50000 } },
    { id: "national_anthem", name: "النشيد الوطني", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 5000 } },
    { id: "speeches", name: "الكلمات", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 } },
    { id: "entertainment", name: "فقرات وطنية", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 10000, max: 80000 } },
    { id: "sound_lighting", name: "صوت وإضاءة", category: "technical", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 8000, max: 50000 } },
    { id: "security", name: "الأمن", category: "security", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 8000, max: 50000 } },
    { id: "media", name: "تغطية إعلامية", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 3000, max: 25000 } },
  ]
};

export const trainingCourse: EventTemplate = {
  id: "government_training",
  name: "دورة تدريبية حكومية",
  nameEn: "Government Training Course",
  category: "government",
  subcategory: "تدريب",
  description: "تنظيم دورة تدريبية للموظفين الحكوميين",
  icon: "GraduationCap",
  color: "from-cyan-700 to-teal-800",
  estimatedGuests: { min: 15, max: 50 },
  estimatedBudget: { min: 15000, max: 100000 },
  planningDays: 30,
  tasks: [
    { id: "curriculum", name: "المنهج التدريبي", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 2000, max: 15000 } },
    { id: "trainers", name: "المدربين", category: "speakers", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 5000, max: 40000 } },
    { id: "venue", name: "قاعة التدريب", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 3000, max: 25000 } },
    { id: "materials", name: "المواد التدريبية", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 1000, max: 10000 } },
    { id: "equipment", name: "المعدات", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 8000 } },
    { id: "registration", name: "تسجيل المتدربين", category: "registration", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 1000 } },
    { id: "catering", name: "وجبات يومية", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 30000 } },
    { id: "assessment", name: "اختبارات", category: "documentation", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 2000 } },
    { id: "certificates", name: "شهادات معتمدة", category: "certificates", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 3000 } },
  ]
};

export const ministerVisit: EventTemplate = {
  id: "minister_visit",
  name: "زيارة وزير/مسؤول",
  nameEn: "Minister/Official Visit",
  category: "government",
  subcategory: "رسمية",
  description: "تنظيم زيارة رسمية لوزير أو مسؤول",
  icon: "UserCheck",
  color: "from-rose-700 to-red-800",
  estimatedGuests: { min: 20, max: 200 },
  estimatedBudget: { min: 20000, max: 150000 },
  planningDays: 21,
  tasks: [
    { id: "coordination", name: "التنسيق مع مكتب المسؤول", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "itinerary", name: "برنامج الزيارة", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "security_clearance", name: "التصاريح الأمنية", category: "permits", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 2000 } },
    { id: "venue_prep", name: "تجهيز الموقع", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 3000, max: 25000 } },
    { id: "reception_area", name: "منطقة الاستقبال", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 2000, max: 15000 } },
    { id: "briefing_materials", name: "مواد الإحاطة", category: "documentation", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
    { id: "presentations", name: "العروض التقديمية", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 8000 } },
    { id: "security", name: "الأمن", category: "security", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 40000 } },
    { id: "protocol", name: "البروتوكول", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 3000 } },
    { id: "hospitality", name: "الضيافة", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 3000, max: 20000 } },
    { id: "photography", name: "التصوير الرسمي", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1500, max: 10000 } },
    { id: "gifts", name: "هدايا تذكارية", category: "gifts", isRequired: false, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 10000 } },
  ]
};

export const communityEvent: EventTemplate = {
  id: "community_event",
  name: "فعالية مجتمعية",
  nameEn: "Community Event",
  category: "government",
  subcategory: "مجتمعية",
  description: "تنظيم فعالية مجتمعية حكومية",
  icon: "Users",
  color: "from-orange-600 to-amber-700",
  estimatedGuests: { min: 200, max: 2000 },
  estimatedBudget: { min: 30000, max: 200000 },
  planningDays: 30,
  tasks: [
    { id: "objectives", name: "أهداف الفعالية", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 0 } },
    { id: "permits", name: "التصاريح", category: "permits", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 3000 } },
    { id: "venue", name: "الموقع", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 5000, max: 40000 } },
    { id: "activities", name: "الأنشطة", category: "activities", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 40000 } },
    { id: "booths", name: "الأكشاك", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 30000 } },
    { id: "entertainment", name: "الترفيه", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 40000 } },
    { id: "marketing", name: "الترويج", category: "marketing", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 3000, max: 20000 } },
    { id: "volunteers", name: "المتطوعين", category: "volunteers", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 5000 } },
    { id: "security", name: "الأمن", category: "security", isRequired: true, priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 3000, max: 25000 } },
    { id: "medical", name: "خدمات طبية", category: "medical", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 15000 } },
    { id: "food", name: "أكشاك طعام", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 10000 } },
    { id: "documentation", name: "التوثيق", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 15000 } },
  ]
};

export const launchCeremony: EventTemplate = {
  id: "launch_ceremony",
  name: "حفل إطلاق مبادرة",
  nameEn: "Initiative Launch Ceremony",
  category: "government",
  subcategory: "رسمية",
  description: "تنظيم حفل إطلاق مبادرة حكومية",
  icon: "Rocket",
  color: "from-violet-700 to-purple-800",
  estimatedGuests: { min: 100, max: 500 },
  estimatedBudget: { min: 40000, max: 250000 },
  planningDays: 45,
  tasks: [
    { id: "initiative_brief", name: "ملخص المبادرة", category: "documentation", isRequired: true, priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 2000, max: 15000 } },
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 5000, max: 50000 } },
    { id: "guest_list", name: "قائمة الضيوف", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 0 } },
    { id: "invitations", name: "الدعوات", category: "printing", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 1000, max: 8000 } },
    { id: "branding", name: "الهوية البصرية", category: "marketing", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 5000, max: 30000 } },
    { id: "stage_design", name: "تصميم المسرح", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 40000 } },
    { id: "video_production", name: "فيديو تعريفي", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 40000 } },
    { id: "av_production", name: "إنتاج صوت وصورة", category: "technical", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 40000 } },
    { id: "speeches", name: "الكلمات", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 } },
    { id: "press", name: "تغطية صحفية", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 10000 } },
    { id: "catering", name: "ضيافة", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 40000 } },
    { id: "photography", name: "تصوير", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 15000 } },
  ]
};

// تصدير جميع القوالب
export const governmentTemplates: EventTemplate[] = [
  officialOpening,
  governmentConference,
  governmentWorkshop,
  nationalDayEvent,
  governmentExhibition,
  townHall,
  awardingCeremony,
  signingCeremony,
  publicHearing,
  foundationDay,
  flagDay,
  trainingCourse,
  ministerVisit,
  communityEvent,
  launchCeremony,
];
