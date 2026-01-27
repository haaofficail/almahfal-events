/**
 * قوالب المناسبات الاجتماعية - 25 قالب شامل
 */

import { EventTemplate } from "../template-types";

// ==================== 1. عزيمة/ولائم ====================
export const azimah: EventTemplate = {
  id: "azimah",
  name: "عزيمة",
  nameEn: "Dinner Banquet",
  category: "social",
  subcategory: "ولائم",
  description: "تنظيم عزيمة عشاء أو غداء للأهل والأصدقاء",
  icon: "Utensils",
  color: "from-orange-500 to-amber-500",
  estimatedGuests: { min: 20, max: 100 },
  estimatedBudget: { min: 3000, max: 20000 },
  planningDays: 7,
  tasks: [
    { id: "venue", name: "تحديد مكان العزيمة", category: "venue", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 5000 }, notes: "منزل أو استراحة" },
    { id: "guest_list", name: "قائمة المدعوين", category: "logistics", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 } },
    { id: "invitations", name: "إرسال الدعوات", category: "logistics", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 200 } },
    { id: "menu_planning", name: "تخطيط قائمة الطعام", category: "catering", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 0 } },
    { id: "main_dish", name: "الطبق الرئيسي (كبسة/مندي/مظبي)", category: "catering", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 1500, max: 8000 } },
    { id: "rice", name: "الأرز", category: "catering", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    { id: "sides", name: "الأطباق الجانبية (سلطات/مقبلات)", category: "catering", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 2000 } },
    { id: "bread", name: "الخبز والتميس", category: "catering", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "drinks", name: "المشروبات والعصائر", category: "catering", priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 200, max: 800 } },
    { id: "arabic_coffee", name: "القهوة العربية والتمر", category: "catering", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 600 } },
    { id: "desserts", name: "الحلويات", category: "catering", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 1500 } },
    { id: "fruits", name: "الفواكه", category: "catering", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 600 } },
    { id: "seating", name: "ترتيب الجلسات", category: "venue", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 500 } },
    { id: "tableware", name: "أواني التقديم", category: "supplies", priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 100, max: 500 } },
    { id: "serving_help", name: "مساعدة في التقديم", category: "logistics", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 800 } },
  ],
  tips: [
    "احسب كمية الطعام بناءً على عدد الضيوف (نصف كيلو لحم للشخص)",
    "جهز القهوة العربية قبل وصول الضيوف",
    "رتب مكان منفصل للنساء إذا لزم الأمر",
  ]
};

// ==================== 2. غبقة رمضان ====================
export const ghabga: EventTemplate = {
  id: "ghabga",
  name: "غبقة رمضان",
  nameEn: "Ramadan Ghabga",
  category: "social",
  subcategory: "رمضانية",
  description: "تنظيم غبقة رمضانية تقليدية",
  icon: "Moon",
  color: "from-indigo-500 to-purple-600",
  estimatedGuests: { min: 15, max: 60 },
  estimatedBudget: { min: 2000, max: 10000 },
  planningDays: 5,
  tasks: [
    { id: "venue", name: "تحديد مكان الغبقة", category: "venue", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 3000 } },
    { id: "ramadan_decor", name: "ديكور رمضاني", category: "decor", priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 200, max: 1000 } },
    { id: "lanterns", name: "فوانيس رمضان", category: "decor", priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 100, max: 500 } },
    { id: "floor_seating", name: "جلسات أرضية تقليدية", category: "venue", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 1000 } },
    // أطباق الغبقة التقليدية
    { id: "harees", name: "الهريس", category: "catering", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 1000 } },
    { id: "thareed", name: "الثريد", category: "catering", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 1000 } },
    { id: "machboos", name: "المجبوس", category: "catering", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 400, max: 1500 } },
    { id: "samboosa", name: "السمبوسة", category: "catering", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 150, max: 500 } },
    { id: "luqaimat", name: "اللقيمات", category: "catering", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "balaleet", name: "البلاليط", category: "catering", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 300 } },
    { id: "vimto", name: "فيمتو وشربت", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 300 } },
    { id: "arabic_coffee", name: "القهوة العربية", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 150, max: 400 } },
    { id: "tea", name: "الشاي", category: "drinks", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 150 } },
    { id: "dates", name: "التمر", category: "catering", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "sweets", name: "حلويات رمضانية", category: "catering", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 800 } },
    { id: "fruits", name: "فواكه موسمية", category: "catering", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 150, max: 400 } },
    { id: "quran_recitation", name: "تلاوة قرآن (اختياري)", category: "program", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "games", name: "ألعاب ومسابقات رمضانية", category: "entertainment", priority: 3, daysBeforeEvent: 2, estimatedCost: { min: 100, max: 500 } },
  ],
  tips: [
    "الغبقة تكون بعد صلاة التراويح",
    "ركز على الأطباق التقليدية الخليجية",
    "جهز أجواء رمضانية بالفوانيس والديكور",
  ]
};

// ==================== 3. حفلة شواء ====================
export const bbqParty: EventTemplate = {
  id: "bbq_party",
  name: "حفلة شواء",
  nameEn: "BBQ Party",
  category: "social",
  subcategory: "ترفيه",
  description: "تنظيم حفلة شواء ممتعة",
  icon: "Flame",
  color: "from-red-500 to-orange-500",
  estimatedGuests: { min: 10, max: 40 },
  estimatedBudget: { min: 1500, max: 8000 },
  planningDays: 5,
  tasks: [
    { id: "venue", name: "تحديد المكان", category: "venue", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 2000 } },
    { id: "grill", name: "شواية/فحم", category: "equipment", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 100, max: 500 } },
    { id: "charcoal", name: "فحم", category: "supplies", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 200 } },
    { id: "meat", name: "اللحم (ستيك/ريش/كفتة)", category: "food", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 3000 } },
    { id: "chicken", name: "دجاج مشوي", category: "food", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 800 } },
    { id: "seafood", name: "مأكولات بحرية (اختياري)", category: "food", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 1000 } },
    { id: "vegetables", name: "خضروات للشوي", category: "food", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 300 } },
    { id: "marinades", name: "تتبيلات ومنكهات", category: "food", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 200 } },
    { id: "bread", name: "خبز وصمون", category: "food", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 150 } },
    { id: "salads", name: "سلطات", category: "food", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "sauces", name: "صوصات", category: "food", priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 150 } },
    { id: "drinks", name: "مشروبات باردة", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "ice", name: "ثلج", category: "supplies", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 30, max: 100 } },
    { id: "desserts", name: "حلويات", category: "food", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "seating", name: "كراسي وطاولات", category: "venue", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 500 } },
    { id: "lighting", name: "إضاءة خارجية", category: "technical", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "music", name: "سماعة موسيقى", category: "entertainment", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 200 } },
    { id: "utensils", name: "أدوات الشوي والتقديم", category: "supplies", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 200 } },
    { id: "disposables", name: "أطباق وأكواب", category: "supplies", priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 150 } },
    { id: "fire_safety", name: "طفاية حريق", category: "safety", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 150 } },
  ],
  tips: [
    "جهز اللحم والتتبيلة من الليلة السابقة",
    "تأكد من وجود فحم كافي",
    "جهز مكان بعيد عن الرياح للشواية",
  ]
};

// ==================== 4. سهرة أصدقاء ====================
export const friendsNight: EventTemplate = {
  id: "friends_night",
  name: "سهرة أصدقاء",
  nameEn: "Friends Night",
  category: "social",
  subcategory: "ترفيه",
  description: "تنظيم سهرة ممتعة مع الأصدقاء",
  icon: "Users",
  color: "from-violet-500 to-purple-500",
  estimatedGuests: { min: 5, max: 20 },
  estimatedBudget: { min: 500, max: 3000 },
  planningDays: 3,
  tasks: [
    { id: "venue", name: "تحديد المكان", category: "venue", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 1500 } },
    { id: "snacks", name: "سناكات ومقرمشات", category: "food", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "pizza", name: "بيتزا/ساندويشات", category: "food", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 150, max: 500 } },
    { id: "drinks", name: "مشروبات", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 200 } },
    { id: "desserts", name: "حلويات", category: "food", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 200 } },
    { id: "games", name: "ألعاب جماعية", category: "entertainment", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 300 } },
    { id: "cards", name: "ورق لعب/بلوت", category: "entertainment", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 50 } },
    { id: "video_games", name: "ألعاب فيديو", category: "entertainment", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 200 } },
    { id: "movie", name: "فيلم/مسلسل", category: "entertainment", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 100 } },
    { id: "music", name: "موسيقى", category: "entertainment", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "seating", name: "جلسات مريحة", category: "venue", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 300 } },
  ]
};

// ==================== 5. تجمع عائلي ====================
export const familyGathering: EventTemplate = {
  id: "family_gathering",
  name: "تجمع عائلي",
  nameEn: "Family Gathering",
  category: "social",
  subcategory: "عائلية",
  description: "تنظيم تجمع عائلي دوري",
  icon: "Home",
  color: "from-teal-500 to-emerald-500",
  estimatedGuests: { min: 20, max: 80 },
  estimatedBudget: { min: 2000, max: 10000 },
  planningDays: 7,
  tasks: [
    { id: "venue", name: "تحديد مكان التجمع", category: "venue", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 3000 } },
    { id: "coordination", name: "التنسيق مع أفراد العائلة", category: "logistics", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 } },
    { id: "main_dish", name: "الطبق الرئيسي", category: "catering", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 1000, max: 5000 } },
    { id: "sides", name: "أطباق جانبية", category: "catering", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 2000 } },
    { id: "drinks", name: "مشروبات", category: "drinks", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 600 } },
    { id: "coffee", name: "قهوة وشاي", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 150, max: 400 } },
    { id: "desserts", name: "حلويات", category: "catering", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 1000 } },
    { id: "kids_area", name: "منطقة للأطفال", category: "entertainment", priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1000 } },
    { id: "kids_activities", name: "أنشطة للأطفال", category: "entertainment", priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 100, max: 500 } },
    { id: "seating", name: "جلسات كافية", category: "venue", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 500 } },
    { id: "photographer", name: "مصور (اختياري)", category: "media", priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
  ]
};

// ==================== 6. حفل جوائز ====================
export const awardsParty: EventTemplate = {
  id: "awards_party",
  name: "حفل جوائز",
  nameEn: "Awards Party",
  category: "social",
  subcategory: "تكريم",
  description: "تنظيم حفل توزيع جوائز",
  icon: "Trophy",
  color: "from-yellow-500 to-amber-500",
  estimatedGuests: { min: 30, max: 150 },
  estimatedBudget: { min: 8000, max: 40000 },
  planningDays: 30,
  tasks: [
    { id: "venue", name: "حجز القاعة", category: "venue", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 3000, max: 15000 } },
    { id: "stage", name: "تجهيز المسرح", category: "venue", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 5000 } },
    { id: "decor", name: "ديكور الحفل", category: "decor", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 1500, max: 6000 } },
    { id: "awards", name: "الجوائز والدروع", category: "awards", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 10000 } },
    { id: "certificates", name: "شهادات التقدير", category: "certificates", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
    { id: "sound_system", name: "نظام الصوت", category: "technical", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 4000 } },
    { id: "lighting", name: "الإضاءة", category: "technical", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 800, max: 3000 } },
    { id: "screen", name: "شاشة عرض", category: "technical", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
    { id: "mc", name: "مقدم الحفل", category: "entertainment", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 5000 } },
    { id: "catering", name: "ضيافة", category: "catering", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 3000, max: 12000 } },
    { id: "photographer", name: "مصور", category: "media", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1500, max: 5000 } },
    { id: "videographer", name: "مصور فيديو", category: "media", priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 6000 } },
    { id: "invitations", name: "الدعوات", category: "logistics", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 500, max: 2000 } },
    { id: "program", name: "برنامج الحفل", category: "program", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 500 } },
    { id: "red_carpet", name: "سجادة حمراء", category: "decor", priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 2000 } },
  ]
};

// ==================== 7. حفلة مسبح ====================
export const poolParty: EventTemplate = {
  id: "pool_party",
  name: "حفلة مسبح",
  nameEn: "Pool Party",
  category: "social",
  subcategory: "ترفيه",
  description: "تنظيم حفلة مسبح صيفية",
  icon: "Waves",
  color: "from-cyan-500 to-blue-500",
  estimatedGuests: { min: 10, max: 40 },
  estimatedBudget: { min: 2000, max: 10000 },
  planningDays: 7,
  tasks: [
    { id: "venue", name: "حجز استراحة بمسبح", category: "venue", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 5000 } },
    { id: "pool_check", name: "التأكد من نظافة المسبح", category: "venue", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "pool_toys", name: "ألعاب مائية", category: "entertainment", priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 800 } },
    { id: "floats", name: "عوامات", category: "entertainment", priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 100, max: 500 } },
    { id: "towels", name: "مناشف", category: "supplies", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "sunscreen", name: "واقي شمس", category: "supplies", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 150 } },
    { id: "bbq", name: "شواء", category: "food", priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 500, max: 2000 } },
    { id: "snacks", name: "سناكات", category: "food", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 600 } },
    { id: "drinks", name: "مشروبات باردة", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 150, max: 500 } },
    { id: "ice", name: "ثلج", category: "supplies", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 30, max: 100 } },
    { id: "music", name: "سماعات موسيقى", category: "entertainment", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 200 } },
    { id: "seating", name: "كراسي استلقاء", category: "venue", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 300 } },
    { id: "shade", name: "مظلات", category: "venue", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 500 } },
    { id: "first_aid", name: "حقيبة إسعافات", category: "safety", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 150 } },
    { id: "lifeguard", name: "منقذ (للأطفال)", category: "safety", priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 500 } },
  ],
  tips: [
    "تأكد من وجود شخص يجيد السباحة",
    "لا تترك الأطفال بدون مراقبة",
    "جهز ملابس بديلة",
  ]
};

// ==================== 8. إفطار رمضاني ====================
export const ramadanIftar: EventTemplate = {
  id: "ramadan_iftar",
  name: "إفطار رمضاني",
  nameEn: "Ramadan Iftar",
  category: "social",
  subcategory: "رمضانية",
  description: "تنظيم إفطار جماعي في رمضان",
  icon: "Sun",
  color: "from-amber-500 to-orange-500",
  estimatedGuests: { min: 20, max: 100 },
  estimatedBudget: { min: 3000, max: 15000 },
  planningDays: 7,
  tasks: [
    { id: "venue", name: "تحديد المكان", category: "venue", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 5000 } },
    { id: "ramadan_decor", name: "ديكور رمضاني", category: "decor", priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 300, max: 1500 } },
    { id: "dates_water", name: "تمر وماء للإفطار", category: "catering", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "soup", name: "شوربة", category: "catering", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 800 } },
    { id: "samboosa", name: "سمبوسة ومقبلات", category: "catering", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 800 } },
    { id: "main_dish", name: "الطبق الرئيسي", category: "catering", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 1500, max: 6000 } },
    { id: "rice", name: "الأرز", category: "catering", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 800 } },
    { id: "salads", name: "سلطات", category: "catering", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 600 } },
    { id: "drinks", name: "عصائر رمضانية", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 600 } },
    { id: "desserts", name: "حلويات رمضانية", category: "catering", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 1200 } },
    { id: "arabic_coffee", name: "قهوة وشاي", category: "drinks", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 150, max: 400 } },
    { id: "prayer_area", name: "مكان للصلاة", category: "venue", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "quran", name: "مصاحف", category: "religious", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 200 } },
  ]
};

// ==================== 9. حفل وداع ====================
export const farewellParty: EventTemplate = {
  id: "farewell_party",
  name: "حفل وداع",
  nameEn: "Farewell Party",
  category: "social",
  subcategory: "مناسبات",
  description: "تنظيم حفل وداع لشخص مسافر أو منتقل",
  icon: "Plane",
  color: "from-sky-500 to-blue-500",
  estimatedGuests: { min: 15, max: 50 },
  estimatedBudget: { min: 2000, max: 8000 },
  planningDays: 7,
  tasks: [
    { id: "venue", name: "تحديد المكان", category: "venue", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    { id: "decor", name: "ديكور الحفل", category: "decor", priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 300, max: 1000 } },
    { id: "banner", name: "لافتة الوداع", category: "decor", priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 200 } },
    { id: "catering", name: "طعام وضيافة", category: "catering", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 1000, max: 4000 } },
    { id: "cake", name: "كيكة الوداع", category: "catering", priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 200, max: 800 } },
    { id: "gift", name: "هدية تذكارية", category: "gifts", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 200, max: 2000 } },
    { id: "memory_book", name: "دفتر ذكريات/رسائل", category: "gifts", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 50, max: 200 } },
    { id: "photo_slideshow", name: "عرض صور الذكريات", category: "entertainment", priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 300 } },
    { id: "speeches", name: "كلمات وداع", category: "program", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "photographer", name: "مصور", category: "media", priority: 3, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 1500 } },
  ]
};

// ==================== 10. حفل استقبال ====================
export const welcomeParty: EventTemplate = {
  id: "welcome_party",
  name: "حفل استقبال",
  nameEn: "Welcome Party",
  category: "social",
  subcategory: "مناسبات",
  description: "تنظيم حفل استقبال لشخص قادم أو عائد",
  icon: "PartyPopper",
  color: "from-green-500 to-emerald-500",
  estimatedGuests: { min: 15, max: 50 },
  estimatedBudget: { min: 2000, max: 8000 },
  planningDays: 5,
  tasks: [
    { id: "venue", name: "تحديد المكان", category: "venue", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
    { id: "decor", name: "ديكور الاستقبال", category: "decor", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 1000 } },
    { id: "balloons", name: "بالونات", category: "decor", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "banner", name: "لافتة ترحيب", category: "decor", priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 200 } },
    { id: "catering", name: "ضيافة", category: "catering", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 1000, max: 4000 } },
    { id: "cake", name: "كيكة الترحيب", category: "catering", priority: 3, daysBeforeEvent: 2, estimatedCost: { min: 200, max: 600 } },
    { id: "flowers", name: "باقة ورد", category: "gifts", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "gift", name: "هدية ترحيبية", category: "gifts", priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1000 } },
    { id: "photographer", name: "مصور", category: "media", priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 1500 } },
  ]
};

// ==================== 11-25: المزيد من القوالب الاجتماعية ====================

export const housewarming: EventTemplate = {
  id: "housewarming",
  name: "حفل منزل جديد",
  nameEn: "Housewarming Party",
  category: "social",
  subcategory: "مناسبات",
  description: "احتفال بالانتقال لمنزل جديد",
  icon: "Home",
  color: "from-rose-500 to-pink-500",
  estimatedGuests: { min: 20, max: 60 },
  estimatedBudget: { min: 3000, max: 12000 },
  planningDays: 7,
  tasks: [
    { id: "guest_list", name: "قائمة المدعوين", category: "logistics", priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 } },
    { id: "invitations", name: "إرسال الدعوات", category: "logistics", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 200 } },
    { id: "house_prep", name: "تجهيز المنزل", category: "venue", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 500 } },
    { id: "decor", name: "ديكور بسيط", category: "decor", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 800 } },
    { id: "catering", name: "ضيافة", category: "catering", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 2000, max: 8000 } },
    { id: "coffee", name: "قهوة وشاي", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 500 } },
    { id: "sweets", name: "حلويات", category: "catering", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 1000 } },
    { id: "house_tour", name: "جولة في المنزل", category: "program", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "photographer", name: "مصور", category: "media", priority: 3, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 2000 } },
  ]
};

export const reunionParty: EventTemplate = {
  id: "reunion_party",
  name: "لقاء الخريجين",
  nameEn: "Reunion Party",
  category: "social",
  subcategory: "لقاءات",
  description: "تنظيم لقاء لخريجي دفعة أو مدرسة",
  icon: "Users",
  color: "from-indigo-500 to-blue-500",
  estimatedGuests: { min: 20, max: 100 },
  estimatedBudget: { min: 5000, max: 20000 },
  planningDays: 30,
  tasks: [
    { id: "contact_list", name: "جمع معلومات الاتصال", category: "logistics", priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "حجز المكان", category: "venue", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 10000 } },
    { id: "invitations", name: "إرسال الدعوات", category: "logistics", priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 200, max: 800 } },
    { id: "decor", name: "ديكور الحفل", category: "decor", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
    { id: "name_tags", name: "بطاقات الأسماء", category: "supplies", priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 100, max: 400 } },
    { id: "photo_display", name: "عرض صور قديمة", category: "decor", priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 200, max: 800 } },
    { id: "catering", name: "ضيافة", category: "catering", priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 3000, max: 10000 } },
    { id: "photographer", name: "مصور", category: "media", priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 3000 } },
    { id: "activities", name: "أنشطة ومسابقات", category: "entertainment", priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 300, max: 1000 } },
    { id: "yearbook", name: "كتيب ذكريات", category: "gifts", priority: 3, daysBeforeEvent: 14, estimatedCost: { min: 500, max: 2000 } },
  ]
};

export const gameNight: EventTemplate = {
  id: "game_night",
  name: "ليلة ألعاب",
  nameEn: "Game Night",
  category: "social",
  subcategory: "ترفيه",
  description: "تنظيم ليلة ألعاب جماعية",
  icon: "Gamepad2",
  color: "from-purple-500 to-violet-500",
  estimatedGuests: { min: 6, max: 20 },
  estimatedBudget: { min: 300, max: 1500 },
  planningDays: 3,
  tasks: [
    { id: "venue", name: "تحديد المكان", category: "venue", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 500 } },
    { id: "board_games", name: "ألعاب لوحية", category: "entertainment", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 500 } },
    { id: "card_games", name: "ألعاب ورق", category: "entertainment", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 100 } },
    { id: "video_games", name: "ألعاب فيديو", category: "entertainment", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 200 } },
    { id: "snacks", name: "سناكات", category: "food", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "drinks", name: "مشروبات", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 200 } },
    { id: "prizes", name: "جوائز للفائزين", category: "gifts", priority: 3, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 300 } },
    { id: "seating", name: "جلسات مريحة", category: "venue", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
  ]
};

export const movieNight: EventTemplate = {
  id: "movie_night",
  name: "ليلة سينما",
  nameEn: "Movie Night",
  category: "social",
  subcategory: "ترفيه",
  description: "تنظيم ليلة مشاهدة أفلام",
  icon: "Film",
  color: "from-slate-600 to-gray-700",
  estimatedGuests: { min: 5, max: 20 },
  estimatedBudget: { min: 300, max: 2000 },
  planningDays: 3,
  tasks: [
    { id: "venue", name: "تحديد المكان", category: "venue", priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 1000 } },
    { id: "movie_selection", name: "اختيار الأفلام", category: "entertainment", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 100 } },
    { id: "projector", name: "بروجكتر/شاشة كبيرة", category: "equipment", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 500 } },
    { id: "sound_system", name: "نظام صوت", category: "equipment", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 300 } },
    { id: "popcorn", name: "فشار", category: "food", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 30, max: 100 } },
    { id: "snacks", name: "سناكات", category: "food", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 300 } },
    { id: "drinks", name: "مشروبات", category: "drinks", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 200 } },
    { id: "blankets", name: "بطانيات ووسائد", category: "supplies", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 200 } },
    { id: "lighting", name: "إضاءة خافتة", category: "technical", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 100 } },
  ]
};

export const teaParty: EventTemplate = {
  id: "tea_party",
  name: "حفلة شاي",
  nameEn: "Tea Party",
  category: "social",
  subcategory: "نسائية",
  description: "تنظيم حفلة شاي أنيقة",
  icon: "Coffee",
  color: "from-pink-400 to-rose-400",
  estimatedGuests: { min: 8, max: 25 },
  estimatedBudget: { min: 1000, max: 5000 },
  planningDays: 5,
  tasks: [
    { id: "venue", name: "تحديد المكان", category: "venue", priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 2000 } },
    { id: "decor", name: "ديكور أنيق", category: "decor", priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 200, max: 800 } },
    { id: "flowers", name: "تنسيقات زهور", category: "decor", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 600 } },
    { id: "tea_set", name: "طقم شاي", category: "supplies", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 500 } },
    { id: "tea_varieties", name: "أنواع شاي متعددة", category: "drinks", priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 100, max: 400 } },
    { id: "sandwiches", name: "سندويشات صغيرة", category: "food", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 800 } },
    { id: "scones", name: "سكونز ومعجنات", category: "food", priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 150, max: 500 } },
    { id: "pastries", name: "حلويات صغيرة", category: "food", priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 600 } },
    { id: "cake", name: "كيكة", category: "food", priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 150, max: 500 } },
    { id: "napkins", name: "مناديل أنيقة", category: "supplies", priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 30, max: 100 } },
  ]
};

// تصدير جميع قوالب المناسبات الاجتماعية
export const socialTemplates: EventTemplate[] = [
  azimah,
  ghabga,
  bbqParty,
  friendsNight,
  familyGathering,
  awardsParty,
  poolParty,
  ramadanIftar,
  farewellParty,
  welcomeParty,
  housewarming,
  reunionParty,
  gameNight,
  movieNight,
  teaParty,
];
