/**
 * قوالب إضافية - لإكمال 150 قالب
 * تشمل: مناسبات تعليمية، صحية، ثقافية، ومتنوعة
 */

import { EventTemplate } from "../template-types";

// ==================== قوالب تعليمية ====================

export const schoolGraduation: EventTemplate = {
  id: "school_graduation",
  name: "حفل تخرج مدرسي",
  nameEn: "School Graduation",
  category: "education",
  subcategory: "تخرج",
  description: "تنظيم حفل تخرج لطلاب المدرسة",
  icon: "GraduationCap",
  color: "from-blue-600 to-indigo-700",
  estimatedGuests: { min: 100, max: 500 },
  estimatedBudget: { min: 10000, max: 80000 },
  planningDays: 30,
  tasks: [
    { id: "venue", name: "حجز القاعة", category: "venue", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 3000, max: 25000 } },
    { id: "stage", name: "المسرح", category: "venue", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 15000 } },
    { id: "decor", name: "الديكور", category: "decoration", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 2000, max: 15000 } },
    { id: "caps_gowns", name: "القبعات والعباءات", category: "supplies", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 3000, max: 20000 } },
    { id: "certificates", name: "الشهادات", category: "certificates", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    { id: "program", name: "البرنامج", category: "logistics", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "mc", name: "مقدم الحفل", category: "entertainment", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 500, max: 3000 } },
    { id: "av_setup", name: "تجهيزات تقنية", category: "technical", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1500, max: 10000 } },
    { id: "photography", name: "تصوير", category: "media", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1500, max: 8000 } },
    { id: "refreshments", name: "ضيافة", category: "food", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 2000, max: 15000 } },
  ]
};

export const scienceFair: EventTemplate = {
  id: "science_fair",
  name: "معرض علمي",
  nameEn: "Science Fair",
  category: "education",
  subcategory: "معارض",
  description: "تنظيم معرض علمي للطلاب",
  icon: "Microscope",
  color: "from-cyan-600 to-teal-700",
  estimatedGuests: { min: 100, max: 1000 },
  estimatedBudget: { min: 15000, max: 100000 },
  planningDays: 45,
  tasks: [
    { id: "theme", name: "موضوع المعرض", category: "logistics", priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "حجز المكان", category: "venue", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 3000, max: 30000 } },
    { id: "booths", name: "الأجنحة", category: "venue", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 3000, max: 25000 } },
    { id: "projects", name: "تنسيق المشاريع", category: "logistics", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 5000 } },
    { id: "judges", name: "لجنة التحكيم", category: "logistics", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 1000, max: 8000 } },
    { id: "awards", name: "الجوائز", category: "awards", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 15000 } },
    { id: "marketing", name: "الترويج", category: "marketing", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 1000, max: 8000 } },
    { id: "registration", name: "تسجيل الزوار", category: "registration", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 2000 } },
    { id: "av_setup", name: "تجهيزات تقنية", category: "technical", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 2000, max: 15000 } },
    { id: "refreshments", name: "ضيافة", category: "food", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 2000, max: 15000 } },
  ]
};

export const parentMeeting: EventTemplate = {
  id: "parent_meeting",
  name: "اجتماع أولياء الأمور",
  nameEn: "Parent Meeting",
  category: "education",
  subcategory: "اجتماعات",
  description: "تنظيم اجتماع أولياء الأمور",
  icon: "Users",
  color: "from-amber-600 to-orange-700",
  estimatedGuests: { min: 50, max: 300 },
  estimatedBudget: { min: 2000, max: 15000 },
  planningDays: 14,
  tasks: [
    { id: "agenda", name: "جدول الأعمال", category: "logistics", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "invitations", name: "الدعوات", category: "printing", priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 200, max: 1000 } },
    { id: "venue", name: "تجهيز القاعة", category: "venue", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 3000 } },
    { id: "presentations", name: "العروض التقديمية", category: "logistics", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 1000 } },
    { id: "av_setup", name: "تجهيزات تقنية", category: "technical", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 500, max: 3000 } },
    { id: "registration", name: "تسجيل الحضور", category: "registration", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 500 } },
    { id: "refreshments", name: "ضيافة", category: "food", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 500, max: 3000 } },
  ]
};

export const schoolTrip: EventTemplate = {
  id: "school_trip",
  name: "رحلة مدرسية",
  nameEn: "School Trip",
  category: "education",
  subcategory: "رحلات",
  description: "تنظيم رحلة مدرسية تعليمية",
  icon: "Bus",
  color: "from-green-600 to-emerald-700",
  estimatedGuests: { min: 30, max: 200 },
  estimatedBudget: { min: 5000, max: 40000 },
  planningDays: 21,
  tasks: [
    { id: "destination", name: "تحديد الوجهة", category: "logistics", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "permits", name: "التصاريح", category: "permits", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 1000 } },
    { id: "transportation", name: "النقل", category: "transportation", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 15000 } },
    { id: "entry_tickets", name: "تذاكر الدخول", category: "tickets", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 10000 } },
    { id: "meals", name: "الوجبات", category: "food", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1500, max: 10000 } },
    { id: "supervisors", name: "المشرفين", category: "logistics", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 2000 } },
    { id: "first_aid", name: "إسعافات أولية", category: "medical", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1000 } },
    { id: "activity_materials", name: "مواد الأنشطة", category: "supplies", priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 300, max: 2000 } },
  ]
};

export const bookFair: EventTemplate = {
  id: "book_fair",
  name: "معرض كتاب",
  nameEn: "Book Fair",
  category: "education",
  subcategory: "معارض",
  description: "تنظيم معرض كتاب",
  icon: "BookOpen",
  color: "from-rose-600 to-pink-700",
  estimatedGuests: { min: 200, max: 2000 },
  estimatedBudget: { min: 20000, max: 150000 },
  planningDays: 45,
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 5000, max: 50000 } },
    { id: "publishers", name: "تنسيق مع الناشرين", category: "logistics", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 5000 } },
    { id: "booths", name: "الأجنحة", category: "venue", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 40000 } },
    { id: "authors", name: "حفلات توقيع", category: "entertainment", priority: 2, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 20000 } },
    { id: "workshops", name: "ورش عمل", category: "activities", priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 15000 } },
    { id: "marketing", name: "الترويج", category: "marketing", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 3000, max: 20000 } },
    { id: "registration", name: "نظام التسجيل", category: "registration", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 1000, max: 8000 } },
    { id: "security", name: "الأمن", category: "security", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 15000 } },
    { id: "refreshments", name: "ضيافة", category: "food", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 2000, max: 15000 } },
  ]
};

// ==================== قوالب صحية ====================

export const healthAwareness: EventTemplate = {
  id: "health_awareness",
  name: "حملة توعية صحية",
  nameEn: "Health Awareness Campaign",
  category: "health",
  subcategory: "توعية",
  description: "تنظيم حملة توعية صحية",
  icon: "Heart",
  color: "from-red-600 to-rose-700",
  estimatedGuests: { min: 100, max: 1000 },
  estimatedBudget: { min: 10000, max: 80000 },
  planningDays: 30,
  tasks: [
    { id: "topic", name: "موضوع الحملة", category: "logistics", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "الموقع", category: "venue", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 20000 } },
    { id: "medical_team", name: "الفريق الطبي", category: "medical", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 3000, max: 25000 } },
    { id: "equipment", name: "المعدات الطبية", category: "equipment", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 15000 } },
    { id: "materials", name: "مواد توعوية", category: "supplies", priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 1000, max: 8000 } },
    { id: "booths", name: "أكشاك الفحص", category: "venue", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 2000, max: 15000 } },
    { id: "marketing", name: "الترويج", category: "marketing", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 1000, max: 10000 } },
    { id: "registration", name: "تسجيل المستفيدين", category: "registration", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 2000 } },
    { id: "refreshments", name: "ضيافة", category: "food", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 1000, max: 8000 } },
  ]
};

export const bloodDonation: EventTemplate = {
  id: "blood_donation",
  name: "حملة تبرع بالدم",
  nameEn: "Blood Donation Drive",
  category: "health",
  subcategory: "تبرع",
  description: "تنظيم حملة تبرع بالدم",
  icon: "Droplet",
  color: "from-red-700 to-rose-800",
  estimatedGuests: { min: 50, max: 500 },
  estimatedBudget: { min: 5000, max: 40000 },
  planningDays: 21,
  tasks: [
    { id: "blood_bank", name: "التنسيق مع بنك الدم", category: "logistics", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "الموقع", category: "venue", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 10000 } },
    { id: "medical_team", name: "الفريق الطبي", category: "medical", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 10000 } },
    { id: "equipment", name: "المعدات", category: "equipment", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 5000 } },
    { id: "beds", name: "أسرة التبرع", category: "equipment", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 3000 } },
    { id: "marketing", name: "الترويج", category: "marketing", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 500, max: 5000 } },
    { id: "registration", name: "تسجيل المتبرعين", category: "registration", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 1000 } },
    { id: "refreshments", name: "ضيافة للمتبرعين", category: "food", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 1000, max: 8000 } },
    { id: "certificates", name: "شهادات شكر", category: "certificates", priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1500 } },
  ]
};

export const medicalConference: EventTemplate = {
  id: "medical_conference",
  name: "مؤتمر طبي",
  nameEn: "Medical Conference",
  category: "health",
  subcategory: "مؤتمرات",
  description: "تنظيم مؤتمر طبي علمي",
  icon: "Stethoscope",
  color: "from-teal-700 to-cyan-800",
  estimatedGuests: { min: 100, max: 1000 },
  estimatedBudget: { min: 50000, max: 400000 },
  planningDays: 60,
  tasks: [
    { id: "theme", name: "موضوع المؤتمر", category: "logistics", priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "حجز مركز المؤتمرات", category: "venue", priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 15000, max: 100000 } },
    { id: "speakers", name: "المتحدثين", category: "speakers", priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 10000, max: 80000 } },
    { id: "cme_accreditation", name: "اعتماد ساعات التعليم", category: "permits", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 2000, max: 15000 } },
    { id: "registration", name: "نظام التسجيل", category: "registration", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 2000, max: 15000 } },
    { id: "exhibition", name: "معرض مصاحب", category: "venue", priority: 2, daysBeforeEvent: 21, estimatedCost: { min: 5000, max: 40000 } },
    { id: "av_production", name: "إنتاج صوت وصورة", category: "technical", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 8000, max: 50000 } },
    { id: "translation", name: "ترجمة فورية", category: "services", priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 30000 } },
    { id: "catering", name: "ضيافة", category: "food", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 10000, max: 60000 } },
    { id: "certificates", name: "شهادات حضور", category: "certificates", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 5000 } },
  ]
};

// ==================== قوالب ثقافية ====================

export const artExhibition: EventTemplate = {
  id: "art_exhibition",
  name: "معرض فني",
  nameEn: "Art Exhibition",
  category: "culture",
  subcategory: "معارض",
  description: "تنظيم معرض فني",
  icon: "Palette",
  color: "from-purple-600 to-violet-700",
  estimatedGuests: { min: 100, max: 1000 },
  estimatedBudget: { min: 15000, max: 150000 },
  planningDays: 45,
  tasks: [
    { id: "theme", name: "موضوع المعرض", category: "logistics", priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "حجز الصالة", category: "venue", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 5000, max: 50000 } },
    { id: "artists", name: "الفنانين المشاركين", category: "logistics", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 20000 } },
    { id: "artwork_display", name: "تجهيز العرض", category: "venue", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 25000 } },
    { id: "lighting", name: "الإضاءة الفنية", category: "technical", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 2000, max: 15000 } },
    { id: "catalog", name: "كتالوج المعرض", category: "printing", priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 2000, max: 15000 } },
    { id: "opening", name: "حفل الافتتاح", category: "entertainment", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 20000 } },
    { id: "marketing", name: "الترويج", category: "marketing", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 15000 } },
    { id: "security", name: "الأمن", category: "security", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 15000 } },
    { id: "refreshments", name: "ضيافة", category: "food", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 2000, max: 15000 } },
  ]
};

export const poetryEvening: EventTemplate = {
  id: "poetry_evening",
  name: "أمسية شعرية",
  nameEn: "Poetry Evening",
  category: "culture",
  subcategory: "أدبية",
  description: "تنظيم أمسية شعرية",
  icon: "Feather",
  color: "from-amber-700 to-yellow-800",
  estimatedGuests: { min: 50, max: 300 },
  estimatedBudget: { min: 5000, max: 40000 },
  planningDays: 21,
  tasks: [
    { id: "poets", name: "الشعراء المشاركين", category: "entertainment", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 20000 } },
    { id: "venue", name: "حجز القاعة", category: "venue", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 15000 } },
    { id: "stage", name: "المسرح", category: "venue", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 8000 } },
    { id: "decor", name: "الديكور", category: "decoration", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 1000, max: 8000 } },
    { id: "av_setup", name: "تجهيزات تقنية", category: "technical", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 1500, max: 10000 } },
    { id: "mc", name: "مقدم الأمسية", category: "entertainment", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 500, max: 3000 } },
    { id: "invitations", name: "الدعوات", category: "printing", priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 300, max: 2000 } },
    { id: "coffee", name: "القهوة العربية", category: "food", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 1000, max: 8000 } },
    { id: "photography", name: "تصوير", category: "media", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 5000 } },
  ]
};

export const filmScreening: EventTemplate = {
  id: "film_screening",
  name: "عرض فيلم",
  nameEn: "Film Screening",
  category: "culture",
  subcategory: "سينما",
  description: "تنظيم عرض فيلم خاص",
  icon: "Film",
  color: "from-slate-700 to-gray-800",
  estimatedGuests: { min: 50, max: 500 },
  estimatedBudget: { min: 5000, max: 50000 },
  planningDays: 21,
  tasks: [
    { id: "film_rights", name: "حقوق العرض", category: "permits", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 1000, max: 15000 } },
    { id: "venue", name: "حجز القاعة", category: "venue", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 20000 } },
    { id: "projection", name: "معدات العرض", category: "equipment", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 2000, max: 15000 } },
    { id: "sound", name: "نظام الصوت", category: "technical", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1500, max: 10000 } },
    { id: "seating", name: "ترتيب الجلوس", category: "venue", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 5000 } },
    { id: "invitations", name: "الدعوات", category: "printing", priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 300, max: 2000 } },
    { id: "qa_session", name: "جلسة نقاش", category: "entertainment", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 5000 } },
    { id: "popcorn", name: "فشار ومشروبات", category: "food", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 1000, max: 8000 } },
  ]
};

export const musicConcert: EventTemplate = {
  id: "music_concert",
  name: "حفل موسيقي",
  nameEn: "Music Concert",
  category: "culture",
  subcategory: "موسيقى",
  description: "تنظيم حفل موسيقي",
  icon: "Music",
  color: "from-indigo-700 to-blue-800",
  estimatedGuests: { min: 200, max: 5000 },
  estimatedBudget: { min: 50000, max: 500000 },
  planningDays: 60,
  tasks: [
    { id: "artist", name: "حجز الفنان", category: "entertainment", priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 20000, max: 300000 } },
    { id: "venue", name: "حجز المكان", category: "venue", priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 10000, max: 100000 } },
    { id: "permits", name: "التصاريح", category: "permits", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 1000, max: 10000 } },
    { id: "stage", name: "المسرح", category: "venue", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 50000 } },
    { id: "sound_lighting", name: "صوت وإضاءة", category: "technical", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 10000, max: 80000 } },
    { id: "ticketing", name: "نظام التذاكر", category: "registration", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 2000, max: 15000 } },
    { id: "marketing", name: "الترويج", category: "marketing", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 5000, max: 40000 } },
    { id: "security", name: "الأمن", category: "security", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 40000 } },
    { id: "medical", name: "خدمات طبية", category: "medical", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 15000 } },
    { id: "food_vendors", name: "أكشاك طعام", category: "food", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 10000 } },
  ]
};

// ==================== قوالب متنوعة ====================

export const carShow: EventTemplate = {
  id: "car_show",
  name: "معرض سيارات",
  nameEn: "Car Show",
  category: "automotive",
  subcategory: "معارض",
  description: "تنظيم معرض سيارات",
  icon: "Car",
  color: "from-zinc-700 to-slate-800",
  estimatedGuests: { min: 500, max: 5000 },
  estimatedBudget: { min: 50000, max: 400000 },
  planningDays: 45,
  tasks: [
    { id: "venue", name: "حجز الموقع", category: "venue", priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 10000, max: 80000 } },
    { id: "exhibitors", name: "المشاركين", category: "logistics", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 10000 } },
    { id: "display_areas", name: "مناطق العرض", category: "venue", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 40000 } },
    { id: "lighting", name: "الإضاءة", category: "technical", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 25000 } },
    { id: "marketing", name: "الترويج", category: "marketing", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 5000, max: 40000 } },
    { id: "ticketing", name: "التذاكر", category: "registration", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 15000 } },
    { id: "security", name: "الأمن", category: "security", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 5000, max: 40000 } },
    { id: "parking", name: "مواقف", category: "logistics", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 15000 } },
    { id: "food_vendors", name: "أكشاك طعام", category: "food", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 10000 } },
  ]
};

export const fashionShow: EventTemplate = {
  id: "fashion_show",
  name: "عرض أزياء",
  nameEn: "Fashion Show",
  category: "fashion",
  subcategory: "عروض",
  description: "تنظيم عرض أزياء",
  icon: "Shirt",
  color: "from-pink-600 to-rose-700",
  estimatedGuests: { min: 100, max: 500 },
  estimatedBudget: { min: 30000, max: 250000 },
  planningDays: 45,
  tasks: [
    { id: "designers", name: "المصممين", category: "logistics", priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 5000, max: 50000 } },
    { id: "models", name: "العارضات", category: "entertainment", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 5000, max: 40000 } },
    { id: "venue", name: "حجز المكان", category: "venue", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 5000, max: 50000 } },
    { id: "runway", name: "منصة العرض", category: "venue", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 5000, max: 40000 } },
    { id: "lighting", name: "الإضاءة", category: "technical", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 5000, max: 30000 } },
    { id: "sound", name: "الصوت والموسيقى", category: "technical", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 3000, max: 20000 } },
    { id: "backstage", name: "الكواليس", category: "venue", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 2000, max: 15000 } },
    { id: "makeup", name: "مكياج وتصفيف", category: "services", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 3000, max: 25000 } },
    { id: "invitations", name: "الدعوات", category: "printing", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 8000 } },
    { id: "photography", name: "تصوير", category: "media", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 20000 } },
    { id: "refreshments", name: "ضيافة", category: "food", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 3000, max: 20000 } },
  ]
};

export const petShow: EventTemplate = {
  id: "pet_show",
  name: "معرض حيوانات أليفة",
  nameEn: "Pet Show",
  category: "pets",
  subcategory: "معارض",
  description: "تنظيم معرض حيوانات أليفة",
  icon: "Dog",
  color: "from-orange-600 to-amber-700",
  estimatedGuests: { min: 200, max: 2000 },
  estimatedBudget: { min: 20000, max: 150000 },
  planningDays: 30,
  tasks: [
    { id: "venue", name: "حجز الموقع", category: "venue", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 5000, max: 40000 } },
    { id: "permits", name: "التصاريح", category: "permits", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 500, max: 3000 } },
    { id: "participants", name: "المشاركين", category: "logistics", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 5000 } },
    { id: "categories", name: "فئات المسابقة", category: "logistics", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "judges", name: "لجنة التحكيم", category: "logistics", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 15000 } },
    { id: "awards", name: "الجوائز", category: "awards", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 15000 } },
    { id: "vet_services", name: "خدمات بيطرية", category: "medical", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 10000 } },
    { id: "vendors", name: "أكشاك منتجات", category: "venue", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 5000 } },
    { id: "marketing", name: "الترويج", category: "marketing", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 15000 } },
    { id: "registration", name: "التسجيل", category: "registration", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 500, max: 3000 } },
  ]
};

export const gardenParty: EventTemplate = {
  id: "garden_party",
  name: "حفلة حديقة",
  nameEn: "Garden Party",
  category: "social",
  subcategory: "حفلات",
  description: "تنظيم حفلة في الحديقة",
  icon: "Flower",
  color: "from-green-500 to-emerald-600",
  estimatedGuests: { min: 30, max: 200 },
  estimatedBudget: { min: 5000, max: 50000 },
  planningDays: 14,
  tasks: [
    { id: "venue", name: "حجز الحديقة", category: "venue", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 15000 } },
    { id: "tents", name: "الخيام والمظلات", category: "venue", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 10000 } },
    { id: "seating", name: "الجلسات", category: "venue", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 1000, max: 8000 } },
    { id: "decor", name: "الديكور", category: "decoration", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 1000, max: 8000 } },
    { id: "lighting", name: "إضاءة خارجية", category: "technical", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 500, max: 5000 } },
    { id: "catering", name: "الطعام", category: "food", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 2000, max: 15000 } },
    { id: "music", name: "موسيقى", category: "entertainment", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 5000 } },
    { id: "games", name: "ألعاب", category: "activities", priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 3000 } },
    { id: "weather_plan", name: "خطة الطقس البديلة", category: "logistics", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 5000 } },
  ]
};

export const reunionEvent: EventTemplate = {
  id: "reunion_event",
  name: "لقاء خريجين",
  nameEn: "Alumni Reunion",
  category: "social",
  subcategory: "لقاءات",
  description: "تنظيم لقاء خريجين",
  icon: "Users",
  color: "from-blue-600 to-indigo-700",
  estimatedGuests: { min: 50, max: 500 },
  estimatedBudget: { min: 10000, max: 80000 },
  planningDays: 30,
  tasks: [
    { id: "database", name: "قاعدة بيانات الخريجين", category: "logistics", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 2000 } },
    { id: "venue", name: "حجز المكان", category: "venue", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 3000, max: 25000 } },
    { id: "invitations", name: "الدعوات", category: "printing", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 500, max: 3000 } },
    { id: "registration", name: "التسجيل", category: "registration", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 2000 } },
    { id: "name_tags", name: "بطاقات الأسماء", category: "supplies", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 200, max: 1500 } },
    { id: "memory_display", name: "عرض الذكريات", category: "decoration", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 5000 } },
    { id: "av_setup", name: "تجهيزات تقنية", category: "technical", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 1000, max: 8000 } },
    { id: "dinner", name: "عشاء", category: "food", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 25000 } },
    { id: "entertainment", name: "ترفيه", category: "entertainment", priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 10000 } },
    { id: "photography", name: "تصوير", category: "media", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 5000 } },
  ]
};

// تصدير جميع القوالب الإضافية
export const additionalTemplates: EventTemplate[] = [
  // تعليمية
  schoolGraduation,
  scienceFair,
  parentMeeting,
  schoolTrip,
  bookFair,
  // صحية
  healthAwareness,
  bloodDonation,
  medicalConference,
  // ثقافية
  artExhibition,
  poetryEvening,
  filmScreening,
  musicConcert,
  // متنوعة
  carShow,
  fashionShow,
  petShow,
  gardenParty,
  reunionEvent,
];
