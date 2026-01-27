/**
 * قوالب الشركات والمؤسسات - 25 قالب شامل
 */

import { EventTemplate } from "../template-types";

// ==================== 1. مؤتمر ====================
export const conference: EventTemplate = {
  id: "conference",
  name: "مؤتمر",
  nameEn: "Conference",
  category: "corporate",
  subcategory: "مؤتمرات",
  description: "تنظيم مؤتمر احترافي",
  icon: "Users",
  color: "from-blue-600 to-indigo-700",
  estimatedGuests: { min: 100, max: 2000 },
  estimatedBudget: { min: 50000, max: 500000 },
  planningDays: 90,
  tasks: [
    // التخطيط الاستراتيجي
    { id: "theme", name: "تحديد موضوع المؤتمر", category: "logistics", priority: 1, daysBeforeEvent: 90, estimatedCost: { min: 0, max: 0 } },
    { id: "objectives", name: "تحديد الأهداف", category: "logistics", priority: 1, daysBeforeEvent: 90, estimatedCost: { min: 0, max: 0 } },
    { id: "committee", name: "تشكيل اللجنة التنظيمية", category: "logistics", priority: 1, daysBeforeEvent: 90, estimatedCost: { min: 0, max: 0 } },
    { id: "budget", name: "إعداد الميزانية", category: "logistics", priority: 1, daysBeforeEvent: 85, estimatedCost: { min: 0, max: 0 } },
    
    // المكان
    { id: "venue", name: "حجز مركز المؤتمرات", category: "venue", priority: 1, daysBeforeEvent: 75, estimatedCost: { min: 20000, max: 150000 } },
    { id: "halls", name: "ترتيب القاعات", category: "venue", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 20000 } },
    { id: "breakout_rooms", name: "غرف الورش الجانبية", category: "venue", priority: 2, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 10000 } },
    
    // المتحدثين
    { id: "keynote_speakers", name: "المتحدثين الرئيسيين", category: "speakers", priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 10000, max: 100000 } },
    { id: "panelists", name: "المشاركين في الجلسات", category: "speakers", priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 5000, max: 50000 } },
    { id: "moderators", name: "مديري الجلسات", category: "speakers", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 2000, max: 20000 } },
    { id: "speaker_travel", name: "سفر وإقامة المتحدثين", category: "transport", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 5000, max: 50000 } },
    
    // التسجيل
    { id: "registration_system", name: "نظام التسجيل", category: "registration", priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 2000, max: 15000 } },
    { id: "ticketing", name: "نظام التذاكر", category: "registration", priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 1000, max: 10000 } },
    { id: "badges", name: "بطاقات الهوية", category: "supplies", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 15000 } },
    { id: "registration_desk", name: "مكتب التسجيل", category: "logistics", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 5000 } },
    
    // التقنية
    { id: "av_equipment", name: "معدات الصوت والصورة", category: "technical", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 10000, max: 80000 } },
    { id: "projectors", name: "أجهزة العرض", category: "equipment", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 10000 } },
    { id: "microphones", name: "ميكروفونات", category: "equipment", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 5000 } },
    { id: "live_streaming", name: "بث مباشر", category: "technology", priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 30000 } },
    { id: "wifi", name: "إنترنت عالي السرعة", category: "technology", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 10000 } },
    { id: "translation", name: "ترجمة فورية", category: "services", priority: 2, daysBeforeEvent: 21, estimatedCost: { min: 5000, max: 30000 } },
    
    // الرعاة
    { id: "sponsor_packages", name: "حزم الرعاية", category: "sponsors", priority: 1, daysBeforeEvent: 75, estimatedCost: { min: 0, max: 5000 } },
    { id: "sponsor_outreach", name: "التواصل مع الرعاة", category: "sponsors", priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 0, max: 5000 } },
    { id: "sponsor_booths", name: "أجنحة الرعاة", category: "venue", priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 20000 } },
    
    // التسويق
    { id: "website", name: "موقع المؤتمر", category: "marketing", priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 3000, max: 20000 } },
    { id: "marketing_campaign", name: "حملة تسويقية", category: "marketing", priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 5000, max: 50000 } },
    { id: "social_media", name: "إدارة السوشيال ميديا", category: "marketing", priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 2000, max: 15000 } },
    { id: "press_release", name: "بيان صحفي", category: "media", priority: 2, daysBeforeEvent: 30, estimatedCost: { min: 1000, max: 5000 } },
    
    // المطبوعات
    { id: "program_book", name: "كتيب البرنامج", category: "printing", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 3000, max: 20000 } },
    { id: "banners", name: "لافتات وبنرات", category: "signage", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 15000 } },
    { id: "signage", name: "لوحات إرشادية", category: "signage", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 8000 } },
    
    // الضيافة
    { id: "catering", name: "الضيافة والطعام", category: "food", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 15000, max: 100000 } },
    { id: "coffee_breaks", name: "استراحات القهوة", category: "food", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 30000 } },
    { id: "gala_dinner", name: "حفل عشاء", category: "food", priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 10000, max: 80000 } },
    
    // الخدمات
    { id: "security", name: "الأمن", category: "security", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 3000, max: 20000 } },
    { id: "medical", name: "خدمات طبية", category: "medical", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 5000 } },
    { id: "parking", name: "مواقف سيارات", category: "logistics", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 5000 } },
    
    // التوثيق
    { id: "photography", name: "تصوير فوتوغرافي", category: "media", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 3000, max: 15000 } },
    { id: "videography", name: "تصوير فيديو", category: "media", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 30000 } },
    
    // الهدايا
    { id: "gift_bags", name: "حقائب الهدايا", category: "gifts", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 30000 } },
    { id: "certificates", name: "شهادات حضور", category: "certificates", priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
  ],
  tips: [
    "ابدأ التخطيط قبل 3-6 أشهر على الأقل",
    "احجز المتحدثين الرئيسيين مبكراً",
    "وفر خطة بديلة للطوارئ",
    "اختبر جميع المعدات التقنية قبل يوم",
  ]
};

// ==================== 2. ورشة عمل ====================
export const workshop: EventTemplate = {
  id: "workshop",
  name: "ورشة عمل",
  nameEn: "Workshop",
  category: "corporate",
  subcategory: "تدريب",
  description: "تنظيم ورشة عمل تدريبية",
  icon: "BookOpen",
  color: "from-teal-500 to-cyan-600",
  estimatedGuests: { min: 10, max: 50 },
  estimatedBudget: { min: 5000, max: 50000 },
  planningDays: 21,
  tasks: [
    { id: "topic", name: "تحديد موضوع الورشة", category: "logistics", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "trainer", name: "اختيار المدرب", category: "speakers", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 20000 } },
    { id: "venue", name: "حجز القاعة", category: "venue", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 10000 } },
    { id: "materials", name: "إعداد المواد التدريبية", category: "supplies", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 5000 } },
    { id: "workbooks", name: "كتيبات العمل", category: "printing", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 300, max: 2000 } },
    { id: "stationery", name: "قرطاسية", category: "supplies", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1000 } },
    { id: "projector", name: "جهاز عرض", category: "equipment", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 500 } },
    { id: "flipchart", name: "لوح ورقي", category: "equipment", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 100, max: 300 } },
    { id: "registration", name: "تسجيل المشاركين", category: "registration", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 500 } },
    { id: "coffee_break", name: "استراحة قهوة", category: "food", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 3000 } },
    { id: "lunch", name: "غداء", category: "food", priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 1000, max: 5000 } },
    { id: "certificates", name: "شهادات", category: "certificates", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1000 } },
    { id: "evaluation", name: "استبيان تقييم", category: "documentation", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 100 } },
  ]
};

// ==================== 3. حفل تكريم موظفين ====================
export const employeeRecognition: EventTemplate = {
  id: "employee_recognition",
  name: "حفل تكريم موظفين",
  nameEn: "Employee Recognition Ceremony",
  category: "corporate",
  subcategory: "موارد بشرية",
  description: "تنظيم حفل تكريم للموظفين المتميزين",
  icon: "Award",
  color: "from-yellow-500 to-amber-600",
  estimatedGuests: { min: 50, max: 500 },
  estimatedBudget: { min: 10000, max: 100000 },
  planningDays: 30,
  tasks: [
    { id: "criteria", name: "معايير التكريم", category: "logistics", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 0 } },
    { id: "nominees", name: "اختيار المكرمين", category: "logistics", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "حجز القاعة", category: "venue", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 3000, max: 30000 } },
    { id: "decor", name: "الديكور", category: "decoration", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 15000 } },
    { id: "stage", name: "المسرح", category: "venue", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 8000 } },
    { id: "sound_lighting", name: "صوت وإضاءة", category: "technical", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 2000, max: 10000 } },
    { id: "mc", name: "مقدم الحفل", category: "entertainment", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 8000 } },
    { id: "awards", name: "الجوائز والدروع", category: "awards", priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 2000, max: 20000 } },
    { id: "certificates", name: "شهادات التقدير", category: "certificates", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
    { id: "gifts", name: "هدايا للمكرمين", category: "gifts", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 20000 } },
    { id: "dinner", name: "عشاء", category: "food", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 40000 } },
    { id: "entertainment", name: "فقرات ترفيهية", category: "entertainment", priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 15000 } },
    { id: "photography", name: "تصوير", category: "media", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1500, max: 8000 } },
    { id: "video", name: "فيديو تعريفي بالمكرمين", category: "media", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 10000 } },
  ]
};

// ==================== 4. إطلاق منتج ====================
export const productLaunch: EventTemplate = {
  id: "product_launch",
  name: "إطلاق منتج",
  nameEn: "Product Launch",
  category: "corporate",
  subcategory: "تسويق",
  description: "تنظيم حفل إطلاق منتج جديد",
  icon: "Rocket",
  color: "from-purple-600 to-violet-700",
  estimatedGuests: { min: 50, max: 500 },
  estimatedBudget: { min: 30000, max: 300000 },
  planningDays: 45,
  tasks: [
    { id: "launch_strategy", name: "استراتيجية الإطلاق", category: "marketing", priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 0, max: 10000 } },
    { id: "venue", name: "حجز المكان", category: "venue", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 5000, max: 50000 } },
    { id: "guest_list", name: "قائمة الضيوف", category: "logistics", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 0 } },
    { id: "invitations", name: "الدعوات", category: "printing", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 1000, max: 5000 } },
    { id: "press_invitations", name: "دعوات الصحافة", category: "media", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 2000 } },
    { id: "stage_design", name: "تصميم المسرح", category: "venue", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 40000 } },
    { id: "product_display", name: "عرض المنتج", category: "venue", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 30000 } },
    { id: "av_production", name: "إنتاج صوت وصورة", category: "technical", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 50000 } },
    { id: "presentation", name: "العرض التقديمي", category: "logistics", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 15000 } },
    { id: "demo_video", name: "فيديو تعريفي", category: "media", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 30000 } },
    { id: "live_demo", name: "عرض حي للمنتج", category: "logistics", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 5000 } },
    { id: "press_kit", name: "حقيبة صحفية", category: "media", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 10000 } },
    { id: "samples", name: "عينات للضيوف", category: "gifts", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 30000 } },
    { id: "catering", name: "ضيافة", category: "food", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 30000 } },
    { id: "photography", name: "تصوير", category: "media", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 10000 } },
    { id: "live_streaming", name: "بث مباشر", category: "technology", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 20000 } },
    { id: "social_media", name: "تغطية سوشيال ميديا", category: "marketing", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 8000 } },
  ]
};

// ==================== 5. اجتماع مجلس إدارة ====================
export const boardMeeting: EventTemplate = {
  id: "board_meeting",
  name: "اجتماع مجلس إدارة",
  nameEn: "Board Meeting",
  category: "corporate",
  subcategory: "إدارية",
  description: "تنظيم اجتماع مجلس الإدارة",
  icon: "Briefcase",
  color: "from-gray-700 to-slate-800",
  estimatedGuests: { min: 5, max: 30 },
  estimatedBudget: { min: 2000, max: 20000 },
  planningDays: 14,
  tasks: [
    { id: "agenda", name: "إعداد جدول الأعمال", category: "logistics", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "حجز قاعة الاجتماعات", category: "venue", priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 500, max: 5000 } },
    { id: "invitations", name: "إرسال الدعوات", category: "logistics", priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 0, max: 200 } },
    { id: "documents", name: "إعداد الوثائق", category: "documentation", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 500 } },
    { id: "printing", name: "طباعة المستندات", category: "printing", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 100, max: 500 } },
    { id: "av_setup", name: "تجهيز العرض", category: "technical", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 1000 } },
    { id: "video_conference", name: "نظام مؤتمرات الفيديو", category: "technology", priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 2000 } },
    { id: "refreshments", name: "ضيافة", category: "food", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 300, max: 2000 } },
    { id: "lunch", name: "غداء", category: "food", priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 500, max: 3000 } },
    { id: "minutes", name: "تدوين المحضر", category: "documentation", priority: 1, daysBeforeEvent: 0, estimatedCost: { min: 0, max: 0 } },
  ]
};

// ==================== 6-25: المزيد من القوالب ====================

export const teamBuilding: EventTemplate = {
  id: "team_building",
  name: "بناء فريق",
  nameEn: "Team Building",
  category: "corporate",
  subcategory: "موارد بشرية",
  description: "تنظيم فعالية بناء فريق",
  icon: "Users",
  color: "from-orange-500 to-red-500",
  estimatedGuests: { min: 20, max: 200 },
  estimatedBudget: { min: 5000, max: 50000 },
  planningDays: 21,
  tasks: [
    { id: "objectives", name: "تحديد الأهداف", category: "logistics", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "حجز المكان", category: "venue", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 20000 } },
    { id: "activities", name: "تصميم الأنشطة", category: "activities", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 15000 } },
    { id: "facilitator", name: "منسق الفعالية", category: "services", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 10000 } },
    { id: "equipment", name: "معدات الأنشطة", category: "equipment", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 5000 } },
    { id: "tshirts", name: "تيشيرتات موحدة", category: "supplies", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 8000 } },
    { id: "transport", name: "مواصلات", category: "transport", priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 5000 } },
    { id: "lunch", name: "غداء", category: "food", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 2000, max: 15000 } },
    { id: "refreshments", name: "مرطبات", category: "drinks", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 500, max: 3000 } },
    { id: "prizes", name: "جوائز", category: "awards", priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 5000 } },
    { id: "photography", name: "تصوير", category: "media", priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
  ]
};

export const annualMeeting: EventTemplate = {
  id: "annual_meeting",
  name: "الاجتماع السنوي",
  nameEn: "Annual Meeting",
  category: "corporate",
  subcategory: "إدارية",
  description: "تنظيم الاجتماع السنوي للشركة",
  icon: "Calendar",
  color: "from-blue-700 to-indigo-800",
  estimatedGuests: { min: 50, max: 500 },
  estimatedBudget: { min: 20000, max: 150000 },
  planningDays: 45,
  tasks: [
    { id: "agenda", name: "جدول الأعمال", category: "logistics", priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "حجز القاعة", category: "venue", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 5000, max: 50000 } },
    { id: "reports", name: "إعداد التقارير", category: "documentation", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 5000 } },
    { id: "presentations", name: "العروض التقديمية", category: "logistics", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 10000 } },
    { id: "av_setup", name: "تجهيزات تقنية", category: "technical", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 20000 } },
    { id: "catering", name: "ضيافة", category: "food", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 40000 } },
    { id: "awards", name: "جوائز وتكريمات", category: "awards", priority: 2, daysBeforeEvent: 10, estimatedCost: { min: 2000, max: 15000 } },
    { id: "photography", name: "تصوير", category: "media", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1500, max: 8000 } },
  ]
};

export const tradeShow: EventTemplate = {
  id: "trade_show",
  name: "معرض تجاري",
  nameEn: "Trade Show",
  category: "corporate",
  subcategory: "تسويق",
  description: "المشاركة في معرض تجاري",
  icon: "Store",
  color: "from-emerald-600 to-teal-700",
  estimatedGuests: { min: 100, max: 5000 },
  estimatedBudget: { min: 30000, max: 300000 },
  planningDays: 60,
  tasks: [
    { id: "booth_booking", name: "حجز الجناح", category: "venue", priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 10000, max: 100000 } },
    { id: "booth_design", name: "تصميم الجناح", category: "decoration", priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 5000, max: 50000 } },
    { id: "booth_construction", name: "بناء الجناح", category: "venue", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 50000 } },
    { id: "marketing_materials", name: "مواد تسويقية", category: "marketing", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 3000, max: 20000 } },
    { id: "product_samples", name: "عينات منتجات", category: "supplies", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 20000 } },
    { id: "staff", name: "فريق العمل", category: "logistics", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 10000 } },
    { id: "uniforms", name: "زي موحد", category: "supplies", priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 8000 } },
    { id: "giveaways", name: "هدايا ترويجية", category: "gifts", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 15000 } },
    { id: "lead_capture", name: "نظام جمع البيانات", category: "technology", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    { id: "transport", name: "نقل المعدات", category: "transport", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 10000 } },
  ]
};

export const seminar: EventTemplate = {
  id: "seminar",
  name: "ندوة",
  nameEn: "Seminar",
  category: "corporate",
  subcategory: "تعليمية",
  description: "تنظيم ندوة علمية أو مهنية",
  icon: "GraduationCap",
  color: "from-indigo-500 to-purple-600",
  estimatedGuests: { min: 30, max: 200 },
  estimatedBudget: { min: 5000, max: 50000 },
  planningDays: 30,
  tasks: [
    { id: "topic", name: "تحديد الموضوع", category: "logistics", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 0 } },
    { id: "speakers", name: "اختيار المتحدثين", category: "speakers", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 20000 } },
    { id: "venue", name: "حجز القاعة", category: "venue", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 1000, max: 10000 } },
    { id: "registration", name: "نظام التسجيل", category: "registration", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 2000 } },
    { id: "marketing", name: "الترويج", category: "marketing", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 1000, max: 8000 } },
    { id: "materials", name: "المواد العلمية", category: "printing", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    { id: "av_setup", name: "تجهيزات تقنية", category: "technical", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 8000 } },
    { id: "refreshments", name: "ضيافة", category: "food", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 1000, max: 8000 } },
    { id: "certificates", name: "شهادات حضور", category: "certificates", priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1000 } },
  ]
};

export const pressConference: EventTemplate = {
  id: "press_conference",
  name: "مؤتمر صحفي",
  nameEn: "Press Conference",
  category: "corporate",
  subcategory: "علاقات عامة",
  description: "تنظيم مؤتمر صحفي",
  icon: "Mic",
  color: "from-red-600 to-rose-700",
  estimatedGuests: { min: 20, max: 100 },
  estimatedBudget: { min: 5000, max: 50000 },
  planningDays: 14,
  tasks: [
    { id: "message", name: "تحديد الرسالة", category: "logistics", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "حجز المكان", category: "venue", priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 1000, max: 10000 } },
    { id: "media_list", name: "قائمة الإعلاميين", category: "media", priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 0, max: 0 } },
    { id: "invitations", name: "إرسال الدعوات", category: "logistics", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 500 } },
    { id: "press_release", name: "البيان الصحفي", category: "media", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 3000 } },
    { id: "press_kit", name: "الحقيبة الصحفية", category: "media", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 1000, max: 5000 } },
    { id: "backdrop", name: "خلفية المنصة", category: "decoration", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 1000, max: 5000 } },
    { id: "av_setup", name: "تجهيزات تقنية", category: "technical", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 2000, max: 10000 } },
    { id: "refreshments", name: "ضيافة", category: "food", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 3000 } },
    { id: "qa_prep", name: "تحضير الأسئلة والأجوبة", category: "logistics", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 0 } },
  ]
};

export const networkingEvent: EventTemplate = {
  id: "networking_event",
  name: "فعالية تواصل",
  nameEn: "Networking Event",
  category: "corporate",
  subcategory: "علاقات عامة",
  description: "تنظيم فعالية للتواصل المهني",
  icon: "Link",
  color: "from-cyan-500 to-blue-600",
  estimatedGuests: { min: 30, max: 200 },
  estimatedBudget: { min: 5000, max: 40000 },
  planningDays: 21,
  tasks: [
    { id: "theme", name: "موضوع الفعالية", category: "logistics", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "حجز المكان", category: "venue", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 15000 } },
    { id: "guest_list", name: "قائمة الضيوف", category: "logistics", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "invitations", name: "الدعوات", category: "logistics", priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 500, max: 2000 } },
    { id: "registration", name: "نظام التسجيل", category: "registration", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 1000 } },
    { id: "name_tags", name: "بطاقات الأسماء", category: "supplies", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1000 } },
    { id: "icebreaker", name: "أنشطة كسر الجليد", category: "activities", priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 1000 } },
    { id: "catering", name: "ضيافة", category: "food", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 2000, max: 15000 } },
    { id: "drinks", name: "مشروبات", category: "drinks", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 1000, max: 5000 } },
    { id: "music", name: "موسيقى خلفية", category: "entertainment", priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 2000 } },
  ]
};

export const companyAnniversary: EventTemplate = {
  id: "company_anniversary",
  name: "ذكرى تأسيس الشركة",
  nameEn: "Company Anniversary",
  category: "corporate",
  subcategory: "احتفالات",
  description: "الاحتفال بذكرى تأسيس الشركة",
  icon: "Cake",
  color: "from-pink-500 to-rose-600",
  estimatedGuests: { min: 50, max: 500 },
  estimatedBudget: { min: 15000, max: 150000 },
  planningDays: 45,
  tasks: [
    { id: "theme", name: "موضوع الاحتفال", category: "logistics", priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "حجز المكان", category: "venue", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 5000, max: 50000 } },
    { id: "decor", name: "الديكور", category: "decoration", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 3000, max: 25000 } },
    { id: "history_video", name: "فيديو تاريخ الشركة", category: "media", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 3000, max: 20000 } },
    { id: "speeches", name: "كلمات المسؤولين", category: "logistics", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 } },
    { id: "entertainment", name: "فقرات ترفيهية", category: "entertainment", priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 3000, max: 25000 } },
    { id: "dinner", name: "عشاء فاخر", category: "food", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 8000, max: 60000 } },
    { id: "cake", name: "كيكة الاحتفال", category: "food", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 3000 } },
    { id: "awards", name: "تكريم الموظفين القدامى", category: "awards", priority: 2, daysBeforeEvent: 10, estimatedCost: { min: 2000, max: 15000 } },
    { id: "gifts", name: "هدايا تذكارية", category: "gifts", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 20000 } },
    { id: "photography", name: "تصوير", category: "media", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 10000 } },
  ]
};

export const clientAppreciation: EventTemplate = {
  id: "client_appreciation",
  name: "تقدير العملاء",
  nameEn: "Client Appreciation Event",
  category: "corporate",
  subcategory: "علاقات عملاء",
  description: "فعالية لتقدير العملاء",
  icon: "Heart",
  color: "from-rose-500 to-pink-600",
  estimatedGuests: { min: 30, max: 200 },
  estimatedBudget: { min: 10000, max: 80000 },
  planningDays: 30,
  tasks: [
    { id: "client_list", name: "قائمة العملاء المدعوين", category: "logistics", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "حجز المكان", category: "venue", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 3000, max: 25000 } },
    { id: "invitations", name: "الدعوات الشخصية", category: "printing", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 500, max: 3000 } },
    { id: "decor", name: "الديكور", category: "decoration", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 15000 } },
    { id: "dinner", name: "عشاء فاخر", category: "food", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 40000 } },
    { id: "entertainment", name: "ترفيه", category: "entertainment", priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 15000 } },
    { id: "gifts", name: "هدايا للعملاء", category: "gifts", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 25000 } },
    { id: "thank_you_speech", name: "كلمة شكر", category: "logistics", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 0 } },
    { id: "photography", name: "تصوير", category: "media", priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 5000 } },
  ]
};

export const trainingProgram: EventTemplate = {
  id: "training_program",
  name: "برنامج تدريبي",
  nameEn: "Training Program",
  category: "corporate",
  subcategory: "تدريب",
  description: "تنظيم برنامج تدريبي متعدد الأيام",
  icon: "GraduationCap",
  color: "from-green-600 to-emerald-700",
  estimatedGuests: { min: 15, max: 50 },
  estimatedBudget: { min: 10000, max: 80000 },
  planningDays: 30,
  tasks: [
    { id: "curriculum", name: "إعداد المنهج", category: "logistics", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 2000, max: 15000 } },
    { id: "trainers", name: "اختيار المدربين", category: "speakers", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 5000, max: 40000 } },
    { id: "venue", name: "حجز قاعة التدريب", category: "venue", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 3000, max: 20000 } },
    { id: "materials", name: "المواد التدريبية", category: "supplies", priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 1000, max: 8000 } },
    { id: "equipment", name: "المعدات التدريبية", category: "equipment", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 5000 } },
    { id: "registration", name: "تسجيل المتدربين", category: "registration", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 500 } },
    { id: "catering", name: "وجبات يومية", category: "food", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 20000 } },
    { id: "assessment", name: "اختبارات التقييم", category: "documentation", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 1000 } },
    { id: "certificates", name: "شهادات", category: "certificates", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 2000 } },
  ]
};

export const openHouse: EventTemplate = {
  id: "open_house",
  name: "يوم مفتوح",
  nameEn: "Open House",
  category: "corporate",
  subcategory: "علاقات عامة",
  description: "تنظيم يوم مفتوح للشركة",
  icon: "DoorOpen",
  color: "from-sky-500 to-blue-600",
  estimatedGuests: { min: 50, max: 300 },
  estimatedBudget: { min: 8000, max: 50000 },
  planningDays: 21,
  tasks: [
    { id: "objectives", name: "تحديد الأهداف", category: "logistics", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "invitations", name: "الدعوات", category: "marketing", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 500, max: 3000 } },
    { id: "tour_route", name: "مسار الجولة", category: "logistics", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 } },
    { id: "guides", name: "مرشدين", category: "services", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 2000 } },
    { id: "displays", name: "عروض توضيحية", category: "venue", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 10000 } },
    { id: "signage", name: "لوحات إرشادية", category: "signage", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 3000 } },
    { id: "refreshments", name: "ضيافة", category: "food", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 2000, max: 15000 } },
    { id: "giveaways", name: "هدايا ترويجية", category: "gifts", priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 8000 } },
    { id: "registration", name: "تسجيل الزوار", category: "registration", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 500 } },
  ]
};

export const awardsCeremony: EventTemplate = {
  id: "awards_ceremony",
  name: "حفل جوائز",
  nameEn: "Awards Ceremony",
  category: "corporate",
  subcategory: "احتفالات",
  description: "تنظيم حفل توزيع جوائز",
  icon: "Trophy",
  color: "from-yellow-500 to-orange-600",
  estimatedGuests: { min: 100, max: 500 },
  estimatedBudget: { min: 30000, max: 200000 },
  planningDays: 45,
  tasks: [
    { id: "categories", name: "تحديد فئات الجوائز", category: "logistics", priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 0, max: 0 } },
    { id: "nominations", name: "الترشيحات", category: "logistics", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 2000 } },
    { id: "judging", name: "لجنة التحكيم", category: "logistics", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 5000 } },
    { id: "venue", name: "حجز القاعة", category: "venue", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 10000, max: 80000 } },
    { id: "stage_design", name: "تصميم المسرح", category: "venue", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 40000 } },
    { id: "trophies", name: "الكؤوس والجوائز", category: "awards", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 40000 } },
    { id: "mc", name: "مقدم الحفل", category: "entertainment", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 3000, max: 20000 } },
    { id: "entertainment", name: "فقرات ترفيهية", category: "entertainment", priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 30000 } },
    { id: "av_production", name: "إنتاج صوت وصورة", category: "technical", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 40000 } },
    { id: "dinner", name: "عشاء", category: "food", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 10000, max: 60000 } },
    { id: "photography", name: "تصوير", category: "media", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 15000 } },
  ]
};

export const retirementParty: EventTemplate = {
  id: "retirement_party",
  name: "حفل تقاعد",
  nameEn: "Retirement Party",
  category: "corporate",
  subcategory: "موارد بشرية",
  description: "حفل وداع وتكريم متقاعد",
  icon: "Gift",
  color: "from-amber-500 to-yellow-600",
  estimatedGuests: { min: 30, max: 150 },
  estimatedBudget: { min: 5000, max: 40000 },
  planningDays: 21,
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 15000 } },
    { id: "invitations", name: "الدعوات", category: "logistics", priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 200, max: 1000 } },
    { id: "decor", name: "الديكور", category: "decoration", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 8000 } },
    { id: "tribute_video", name: "فيديو تكريمي", category: "media", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 5000 } },
    { id: "speeches", name: "كلمات الزملاء", category: "logistics", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 0 } },
    { id: "gift", name: "هدية التقاعد", category: "gifts", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 10000 } },
    { id: "plaque", name: "درع تكريمي", category: "awards", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 300, max: 2000 } },
    { id: "dinner", name: "عشاء", category: "food", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 2000, max: 15000 } },
    { id: "cake", name: "كيكة", category: "food", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    { id: "photography", name: "تصوير", category: "media", priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
  ]
};

export const webinar: EventTemplate = {
  id: "webinar",
  name: "ندوة إلكترونية",
  nameEn: "Webinar",
  category: "corporate",
  subcategory: "تعليمية",
  description: "تنظيم ندوة عبر الإنترنت",
  icon: "Video",
  color: "from-violet-500 to-purple-600",
  estimatedGuests: { min: 50, max: 1000 },
  estimatedBudget: { min: 1000, max: 15000 },
  planningDays: 14,
  tasks: [
    { id: "topic", name: "تحديد الموضوع", category: "logistics", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "speaker", name: "اختيار المتحدث", category: "speakers", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 500, max: 5000 } },
    { id: "platform", name: "منصة البث", category: "technology", priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 0, max: 2000 } },
    { id: "registration", name: "نظام التسجيل", category: "registration", priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 0, max: 500 } },
    { id: "marketing", name: "الترويج", category: "marketing", priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 500, max: 5000 } },
    { id: "presentation", name: "إعداد العرض", category: "logistics", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 1000 } },
    { id: "tech_test", name: "اختبار تقني", category: "technology", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 0 } },
    { id: "moderator", name: "مدير الجلسة", category: "services", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 1000 } },
    { id: "recording", name: "تسجيل الندوة", category: "media", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 500 } },
    { id: "followup", name: "متابعة المشاركين", category: "followup", priority: 1, daysBeforeEvent: 0, estimatedCost: { min: 0, max: 0 } },
  ]
};

export const officeOpening: EventTemplate = {
  id: "office_opening",
  name: "افتتاح مكتب جديد",
  nameEn: "Office Opening",
  category: "corporate",
  subcategory: "احتفالات",
  description: "حفل افتتاح مكتب أو فرع جديد",
  icon: "Building",
  color: "from-blue-600 to-cyan-600",
  estimatedGuests: { min: 50, max: 300 },
  estimatedBudget: { min: 15000, max: 100000 },
  planningDays: 30,
  tasks: [
    { id: "date_selection", name: "اختيار التاريخ", category: "logistics", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 0 } },
    { id: "guest_list", name: "قائمة الضيوف", category: "logistics", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "invitations", name: "الدعوات", category: "printing", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 500, max: 3000 } },
    { id: "decor", name: "ديكور الافتتاح", category: "decoration", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 2000, max: 15000 } },
    { id: "ribbon_cutting", name: "شريط القص", category: "supplies", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 100, max: 500 } },
    { id: "vip_speech", name: "كلمة كبار الضيوف", category: "logistics", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 } },
    { id: "office_tour", name: "جولة في المكتب", category: "logistics", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 0 } },
    { id: "catering", name: "ضيافة", category: "food", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 3000, max: 25000 } },
    { id: "gifts", name: "هدايا للضيوف", category: "gifts", priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 10000 } },
    { id: "photography", name: "تصوير", category: "media", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1500, max: 8000 } },
    { id: "press", name: "تغطية صحفية", category: "media", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 5000 } },
  ]
};

// تصدير جميع القوالب
export const corporateTemplates: EventTemplate[] = [
  conference,
  workshop,
  employeeRecognition,
  productLaunch,
  boardMeeting,
  teamBuilding,
  annualMeeting,
  tradeShow,
  seminar,
  pressConference,
  networkingEvent,
  companyAnniversary,
  clientAppreciation,
  trainingProgram,
  openHouse,
  awardsCeremony,
  retirementParty,
  webinar,
  officeOpening,
];
