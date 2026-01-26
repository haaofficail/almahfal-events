/**
 * قوالب المناسبات مع مهام واقعية ومدروسة
 * كل قالب يحتوي على مهام أساسية ومهام اختيارية
 */

export interface TemplateTask {
  id: string;
  name: string;
  category: string;
  isRequired: boolean; // مهمة أساسية أم اختيارية
  estimatedCost?: { min: number; max: number }; // نطاق التكلفة التقديرية
  notes?: string; // ملاحظات للمستخدم
}

export interface EventTemplate {
  id: string;
  name: string;
  nameEn: string;
  category: "family" | "social" | "outdoor" | "national" | "sports" | "charity" | "corporate" | "government";
  description: string;
  icon: string;
  color: string;
  estimatedGuests: { min: number; max: number };
  tasks: TemplateTask[];
  tips?: string[]; // نصائح للتخطيط
}

// ==================== المناسبات العائلية ====================

export const weddingTemplate: EventTemplate = {
  id: "wedding",
  name: "حفل زفاف",
  nameEn: "Wedding",
  category: "family",
  description: "تخطيط شامل لحفل الزفاف من الألف إلى الياء",
  icon: "Heart",
  color: "from-rose-500 to-pink-600",
  estimatedGuests: { min: 100, max: 500 },
  tasks: [
    // المكان والقاعة
    { id: "venue", name: "حجز قاعة الزفاف", category: "venue", isRequired: true, estimatedCost: { min: 15000, max: 80000 } },
    { id: "kosha", name: "تجهيز الكوشة", category: "decor", isRequired: true, estimatedCost: { min: 3000, max: 15000 } },
    { id: "decor", name: "ديكور القاعة والطاولات", category: "decor", isRequired: true, estimatedCost: { min: 5000, max: 25000 } },
    { id: "flowers", name: "الزهور والتنسيقات", category: "decor", isRequired: true, estimatedCost: { min: 2000, max: 10000 } },
    { id: "lighting", name: "الإضاءة الخاصة", category: "technical", isRequired: true, estimatedCost: { min: 2000, max: 8000 } },
    
    // الضيافة
    { id: "catering", name: "بوفيه الطعام الرئيسي", category: "catering", isRequired: true, estimatedCost: { min: 20000, max: 100000 }, notes: "يعتمد على عدد الضيوف ونوع الأطباق" },
    { id: "drinks", name: "المشروبات والعصائر", category: "catering", isRequired: true, estimatedCost: { min: 3000, max: 15000 } },
    { id: "desserts", name: "الحلويات وكيكة الزفاف", category: "catering", isRequired: true, estimatedCost: { min: 2000, max: 8000 } },
    { id: "coffee", name: "ركن القهوة والشاي", category: "catering", isRequired: true, estimatedCost: { min: 1500, max: 5000 } },
    
    // التصوير والتوثيق
    { id: "photographer", name: "مصور فوتوغرافي", category: "media", isRequired: true, estimatedCost: { min: 3000, max: 15000 } },
    { id: "videographer", name: "مصور فيديو", category: "media", isRequired: true, estimatedCost: { min: 4000, max: 20000 } },
    
    // الترفيه
    { id: "band", name: "فرقة موسيقية أو منشد", category: "entertainment", isRequired: false, estimatedCost: { min: 5000, max: 30000 } },
    { id: "dj", name: "دي جي", category: "entertainment", isRequired: false, estimatedCost: { min: 2000, max: 8000 } },
    
    // اللوجستيات
    { id: "invitations", name: "بطاقات الدعوة", category: "logistics", isRequired: true, estimatedCost: { min: 1000, max: 5000 } },
    { id: "transport", name: "سيارة العروس", category: "logistics", isRequired: false, estimatedCost: { min: 1000, max: 5000 } },
    { id: "gifts", name: "هدايا الضيوف (توزيعات)", category: "logistics", isRequired: false, estimatedCost: { min: 2000, max: 10000 } },
    { id: "valet", name: "خدمة صف السيارات", category: "logistics", isRequired: false, estimatedCost: { min: 1500, max: 4000 } },
    
    // العروس والعريس
    { id: "makeup", name: "مكياج وتسريحة العروس", category: "personal", isRequired: true, estimatedCost: { min: 2000, max: 8000 } },
    { id: "dress", name: "فستان العروس", category: "personal", isRequired: true, estimatedCost: { min: 5000, max: 50000 } },
    { id: "groom_suit", name: "بدلة العريس", category: "personal", isRequired: true, estimatedCost: { min: 2000, max: 10000 } },
  ],
  tips: [
    "احجز القاعة قبل 3-6 أشهر على الأقل",
    "تأكد من توفر مواقف كافية للسيارات",
    "اطلب عينات من الطعام قبل الحجز",
    "احصل على عقد مكتوب مع كل مورد",
  ]
};

export const engagementTemplate: EventTemplate = {
  id: "engagement",
  name: "عقد قران",
  nameEn: "Engagement",
  category: "family",
  description: "تنظيم حفل عقد القران",
  icon: "BookOpen",
  color: "from-amber-500 to-orange-500",
  estimatedGuests: { min: 30, max: 150 },
  tasks: [
    { id: "venue", name: "حجز المكان (قاعة/استراحة)", category: "venue", isRequired: true, estimatedCost: { min: 3000, max: 15000 } },
    { id: "decor", name: "تجهيز ركن العقد والديكور", category: "decor", isRequired: true, estimatedCost: { min: 2000, max: 8000 } },
    { id: "flowers", name: "الزهور والتنسيقات", category: "decor", isRequired: true, estimatedCost: { min: 1000, max: 5000 } },
    { id: "catering", name: "الضيافة الخفيفة", category: "catering", isRequired: true, estimatedCost: { min: 3000, max: 10000 } },
    { id: "coffee", name: "القهوة والتمر", category: "catering", isRequired: true, estimatedCost: { min: 500, max: 2000 } },
    { id: "sweets", name: "الحلويات", category: "catering", isRequired: true, estimatedCost: { min: 1000, max: 4000 } },
    { id: "photographer", name: "مصور", category: "media", isRequired: true, estimatedCost: { min: 1500, max: 5000 } },
    { id: "invitations", name: "بطاقات الدعوة", category: "logistics", isRequired: false, estimatedCost: { min: 500, max: 2000 } },
    { id: "gifts", name: "توزيعات للضيوف", category: "logistics", isRequired: false, estimatedCost: { min: 500, max: 3000 } },
  ],
  tips: [
    "تأكد من وجود مكان مناسب للمأذون",
    "جهز المستندات المطلوبة مسبقاً",
  ]
};

export const babyShowerTemplate: EventTemplate = {
  id: "baby",
  name: "حفل مولود",
  nameEn: "Baby Shower",
  category: "family",
  description: "استقبال المولود الجديد",
  icon: "Baby",
  color: "from-sky-400 to-blue-500",
  estimatedGuests: { min: 20, max: 80 },
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, estimatedCost: { min: 2000, max: 8000 } },
    { id: "decor", name: "ديكور وبالونات", category: "decor", isRequired: true, estimatedCost: { min: 1000, max: 5000 } },
    { id: "cake", name: "كيكة المولود", category: "catering", isRequired: true, estimatedCost: { min: 500, max: 2000 } },
    { id: "catering", name: "ضيافة خفيفة", category: "catering", isRequired: true, estimatedCost: { min: 2000, max: 6000 } },
    { id: "photographer", name: "مصور", category: "media", isRequired: false, estimatedCost: { min: 1000, max: 3000 } },
    { id: "gifts", name: "توزيعات للضيوف", category: "logistics", isRequired: true, estimatedCost: { min: 500, max: 2000 } },
    { id: "activities", name: "ألعاب ومسابقات", category: "entertainment", isRequired: false, estimatedCost: { min: 300, max: 1000 } },
  ]
};

export const birthdayTemplate: EventTemplate = {
  id: "birthday",
  name: "عيد ميلاد",
  nameEn: "Birthday",
  category: "family",
  description: "حفلة عيد ميلاد مميزة",
  icon: "Cake",
  color: "from-pink-400 to-rose-500",
  estimatedGuests: { min: 10, max: 50 },
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, estimatedCost: { min: 1000, max: 5000 } },
    { id: "decor", name: "ديكور وبالونات", category: "decor", isRequired: true, estimatedCost: { min: 500, max: 3000 } },
    { id: "cake", name: "كيكة عيد الميلاد", category: "catering", isRequired: true, estimatedCost: { min: 200, max: 1000 } },
    { id: "catering", name: "الطعام والمشروبات", category: "catering", isRequired: true, estimatedCost: { min: 1000, max: 5000 } },
    { id: "entertainment", name: "ترفيه (مهرج/ألعاب)", category: "entertainment", isRequired: false, estimatedCost: { min: 500, max: 2000 } },
    { id: "photographer", name: "مصور", category: "media", isRequired: false, estimatedCost: { min: 500, max: 2000 } },
    { id: "gifts", name: "توزيعات للأطفال", category: "logistics", isRequired: false, estimatedCost: { min: 300, max: 1500 } },
  ]
};

export const graduationTemplate: EventTemplate = {
  id: "graduation",
  name: "حفل تخرج",
  nameEn: "Graduation",
  category: "family",
  description: "احتفال بالتخرج والنجاح",
  icon: "GraduationCap",
  color: "from-blue-500 to-indigo-600",
  estimatedGuests: { min: 20, max: 100 },
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, estimatedCost: { min: 2000, max: 10000 } },
    { id: "decor", name: "ديكور التخرج", category: "decor", isRequired: true, estimatedCost: { min: 1000, max: 4000 } },
    { id: "cake", name: "كيكة التخرج", category: "catering", isRequired: true, estimatedCost: { min: 300, max: 1500 } },
    { id: "catering", name: "بوفيه الطعام", category: "catering", isRequired: true, estimatedCost: { min: 3000, max: 12000 } },
    { id: "photographer", name: "مصور", category: "media", isRequired: true, estimatedCost: { min: 1000, max: 4000 } },
    { id: "gown", name: "روب التخرج والقبعة", category: "personal", isRequired: true, estimatedCost: { min: 200, max: 500 } },
    { id: "invitations", name: "بطاقات الدعوة", category: "logistics", isRequired: false, estimatedCost: { min: 300, max: 1000 } },
    { id: "gifts", name: "توزيعات", category: "logistics", isRequired: false, estimatedCost: { min: 500, max: 2000 } },
  ]
};

// ==================== المناسبات الاجتماعية ====================

export const azimaTemplate: EventTemplate = {
  id: "azima",
  name: "عزيمة",
  nameEn: "Dinner Party",
  category: "social",
  description: "عزيمة عائلية أو للأصدقاء",
  icon: "Utensils",
  color: "from-emerald-500 to-teal-600",
  estimatedGuests: { min: 10, max: 50 },
  tasks: [
    { id: "venue", name: "تجهيز المكان (منزل/استراحة)", category: "venue", isRequired: true, estimatedCost: { min: 0, max: 3000 } },
    { id: "main_dish", name: "الطبق الرئيسي (كبسة/مندي/مظبي)", category: "catering", isRequired: true, estimatedCost: { min: 500, max: 3000 } },
    { id: "sides", name: "الأطباق الجانبية والسلطات", category: "catering", isRequired: true, estimatedCost: { min: 300, max: 1500 } },
    { id: "drinks", name: "المشروبات والعصائر", category: "catering", isRequired: true, estimatedCost: { min: 200, max: 800 } },
    { id: "desserts", name: "الحلويات", category: "catering", isRequired: false, estimatedCost: { min: 200, max: 1000 } },
    { id: "coffee", name: "القهوة والشاي", category: "catering", isRequired: true, estimatedCost: { min: 100, max: 400 } },
    { id: "seating", name: "ترتيب الجلسات", category: "logistics", isRequired: true, estimatedCost: { min: 0, max: 500 } },
  ]
};

export const gbgaTemplate: EventTemplate = {
  id: "gbga",
  name: "غبقة رمضان",
  nameEn: "Ramadan Ghabga",
  category: "social",
  description: "غبقة رمضانية تقليدية",
  icon: "Moon",
  color: "from-purple-500 to-violet-600",
  estimatedGuests: { min: 15, max: 60 },
  tasks: [
    { id: "venue", name: "حجز المكان (استراحة/خيمة)", category: "venue", isRequired: true, estimatedCost: { min: 1000, max: 5000 } },
    { id: "decor", name: "ديكور رمضاني (فوانيس/إضاءة)", category: "decor", isRequired: true, estimatedCost: { min: 500, max: 2000 } },
    { id: "harees", name: "الهريس", category: "catering", isRequired: true, estimatedCost: { min: 300, max: 800 } },
    { id: "thareed", name: "الثريد", category: "catering", isRequired: false, estimatedCost: { min: 300, max: 800 } },
    { id: "samboosa", name: "السمبوسة والمقبلات", category: "catering", isRequired: true, estimatedCost: { min: 200, max: 600 } },
    { id: "luqaimat", name: "اللقيمات", category: "catering", isRequired: true, estimatedCost: { min: 150, max: 400 } },
    { id: "drinks", name: "العصائر الرمضانية (فيمتو/تمر هندي)", category: "catering", isRequired: true, estimatedCost: { min: 200, max: 500 } },
    { id: "coffee", name: "القهوة العربية والشاي", category: "catering", isRequired: true, estimatedCost: { min: 150, max: 400 } },
    { id: "dates", name: "التمر والفواكه", category: "catering", isRequired: true, estimatedCost: { min: 100, max: 300 } },
    { id: "sweets", name: "الحلويات الرمضانية", category: "catering", isRequired: false, estimatedCost: { min: 300, max: 1000 } },
  ],
  tips: [
    "احجز مبكراً لأن الأماكن تمتلئ في رمضان",
    "تأكد من توفر مكان للصلاة",
    "جهز جلسات مريحة للضيوف",
  ]
};

export const iftarTemplate: EventTemplate = {
  id: "iftar",
  name: "إفطار رمضاني",
  nameEn: "Ramadan Iftar",
  category: "social",
  description: "تنظيم إفطار جماعي",
  icon: "Utensils",
  color: "from-amber-500 to-orange-600",
  estimatedGuests: { min: 20, max: 100 },
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, estimatedCost: { min: 1500, max: 8000 } },
    { id: "dates_water", name: "التمر والماء للإفطار", category: "catering", isRequired: true, estimatedCost: { min: 100, max: 300 } },
    { id: "soup", name: "الشوربة", category: "catering", isRequired: true, estimatedCost: { min: 200, max: 600 } },
    { id: "main_dish", name: "الطبق الرئيسي", category: "catering", isRequired: true, estimatedCost: { min: 1000, max: 5000 } },
    { id: "sides", name: "المقبلات والسلطات", category: "catering", isRequired: true, estimatedCost: { min: 500, max: 2000 } },
    { id: "drinks", name: "العصائر الرمضانية", category: "catering", isRequired: true, estimatedCost: { min: 300, max: 800 } },
    { id: "desserts", name: "الحلويات", category: "catering", isRequired: false, estimatedCost: { min: 400, max: 1500 } },
    { id: "prayer_area", name: "تجهيز مكان الصلاة", category: "logistics", isRequired: true, estimatedCost: { min: 0, max: 200 } },
  ]
};

export const bbqTemplate: EventTemplate = {
  id: "bbq",
  name: "حفلة شواء",
  nameEn: "BBQ Party",
  category: "social",
  description: "شواء مع الأصدقاء أو العائلة",
  icon: "Utensils",
  color: "from-orange-500 to-red-600",
  estimatedGuests: { min: 8, max: 30 },
  tasks: [
    { id: "venue", name: "حجز استراحة/مكان مفتوح", category: "venue", isRequired: true, estimatedCost: { min: 500, max: 2000 } },
    { id: "meat", name: "اللحوم (لحم/دجاج/سمك)", category: "catering", isRequired: true, estimatedCost: { min: 500, max: 2000 } },
    { id: "charcoal", name: "الفحم والشواية", category: "equipment", isRequired: true, estimatedCost: { min: 100, max: 300 } },
    { id: "sides", name: "السلطات والمقبلات", category: "catering", isRequired: true, estimatedCost: { min: 200, max: 600 } },
    { id: "bread", name: "الخبز", category: "catering", isRequired: true, estimatedCost: { min: 50, max: 150 } },
    { id: "drinks", name: "المشروبات", category: "catering", isRequired: true, estimatedCost: { min: 100, max: 400 } },
    { id: "desserts", name: "الحلويات/الفواكه", category: "catering", isRequired: false, estimatedCost: { min: 100, max: 400 } },
    { id: "seating", name: "كراسي وطاولات", category: "equipment", isRequired: true, estimatedCost: { min: 0, max: 300 } },
  ]
};

// ==================== الرحلات والكشتات ====================

export const kashtaWinterTemplate: EventTemplate = {
  id: "kashta_winter",
  name: "كشتة شتوية",
  nameEn: "Winter Camping",
  category: "outdoor",
  description: "كشتة في البر في الشتاء",
  icon: "Tent",
  color: "from-cyan-500 to-blue-600",
  estimatedGuests: { min: 5, max: 25 },
  tasks: [
    { id: "location", name: "تحديد الموقع", category: "planning", isRequired: true, estimatedCost: { min: 0, max: 0 } },
    { id: "tent", name: "الخيمة/البيت الشعر", category: "equipment", isRequired: true, estimatedCost: { min: 500, max: 3000 }, notes: "إيجار أو شراء" },
    { id: "heater", name: "دفاية/حطب للتدفئة", category: "equipment", isRequired: true, estimatedCost: { min: 100, max: 500 } },
    { id: "sleeping", name: "فرش ولحف للنوم", category: "equipment", isRequired: true, estimatedCost: { min: 200, max: 800 } },
    { id: "lighting", name: "إضاءة (كشافات/فوانيس)", category: "equipment", isRequired: true, estimatedCost: { min: 100, max: 400 } },
    { id: "cooking", name: "أدوات الطبخ", category: "equipment", isRequired: true, estimatedCost: { min: 100, max: 500 } },
    { id: "food", name: "المواد الغذائية", category: "catering", isRequired: true, estimatedCost: { min: 300, max: 1000 } },
    { id: "water", name: "مياه الشرب", category: "catering", isRequired: true, estimatedCost: { min: 50, max: 150 } },
    { id: "coffee", name: "القهوة والشاي", category: "catering", isRequired: true, estimatedCost: { min: 50, max: 200 } },
    { id: "bbq", name: "شواية وفحم", category: "equipment", isRequired: false, estimatedCost: { min: 100, max: 300 } },
    { id: "games", name: "ألعاب وترفيه", category: "entertainment", isRequired: false, estimatedCost: { min: 50, max: 200 } },
    { id: "first_aid", name: "صندوق إسعافات أولية", category: "safety", isRequired: true, estimatedCost: { min: 50, max: 150 } },
  ],
  tips: [
    "تأكد من حالة الطقس قبل الخروج",
    "أخبر أحداً بموقعك المتوقع",
    "احمل بطاريات إضافية للأجهزة",
    "لا تنس أكياس القمامة للحفاظ على البيئة",
  ]
};

export const kashtaSummerTemplate: EventTemplate = {
  id: "kashta_summer",
  name: "كشتة صيفية",
  nameEn: "Summer Camping",
  category: "outdoor",
  description: "كشتة في البر في الصيف",
  icon: "Sun",
  color: "from-yellow-500 to-orange-500",
  estimatedGuests: { min: 5, max: 25 },
  tasks: [
    { id: "location", name: "تحديد الموقع (مظلل)", category: "planning", isRequired: true, estimatedCost: { min: 0, max: 0 } },
    { id: "shade", name: "مظلة/خيمة للظل", category: "equipment", isRequired: true, estimatedCost: { min: 300, max: 1500 } },
    { id: "cooler", name: "ثلاجة/مبرد", category: "equipment", isRequired: true, estimatedCost: { min: 100, max: 500 } },
    { id: "fan", name: "مراوح محمولة", category: "equipment", isRequired: false, estimatedCost: { min: 100, max: 400 } },
    { id: "seating", name: "كراسي وجلسات", category: "equipment", isRequired: true, estimatedCost: { min: 200, max: 600 } },
    { id: "food", name: "المواد الغذائية", category: "catering", isRequired: true, estimatedCost: { min: 300, max: 1000 } },
    { id: "water", name: "مياه باردة كافية", category: "catering", isRequired: true, estimatedCost: { min: 100, max: 300 } },
    { id: "ice", name: "ثلج", category: "catering", isRequired: true, estimatedCost: { min: 50, max: 150 } },
    { id: "bbq", name: "شواية وفحم", category: "equipment", isRequired: false, estimatedCost: { min: 100, max: 300 } },
    { id: "sunscreen", name: "واقي شمس", category: "safety", isRequired: true, estimatedCost: { min: 30, max: 100 } },
    { id: "first_aid", name: "صندوق إسعافات أولية", category: "safety", isRequired: true, estimatedCost: { min: 50, max: 150 } },
  ],
  tips: [
    "تجنب الخروج في أوقات الذروة (12-4 ظهراً)",
    "احمل كمية كافية من الماء البارد",
    "ارتدِ ملابس فاتحة وخفيفة",
  ]
};

// ==================== المناسبات الوطنية ====================

export const nationalDayTemplate: EventTemplate = {
  id: "national_day",
  name: "اليوم الوطني",
  nameEn: "National Day",
  category: "national",
  description: "احتفال باليوم الوطني السعودي",
  icon: "Flag",
  color: "from-green-600 to-green-700",
  estimatedGuests: { min: 20, max: 200 },
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, estimatedCost: { min: 2000, max: 15000 } },
    { id: "decor", name: "ديكور وطني (أعلام/لافتات)", category: "decor", isRequired: true, estimatedCost: { min: 1000, max: 5000 } },
    { id: "green_theme", name: "تنسيق اللون الأخضر", category: "decor", isRequired: true, estimatedCost: { min: 500, max: 2000 } },
    { id: "catering", name: "الضيافة", category: "catering", isRequired: true, estimatedCost: { min: 2000, max: 10000 } },
    { id: "cake", name: "كيكة اليوم الوطني", category: "catering", isRequired: false, estimatedCost: { min: 300, max: 1500 } },
    { id: "coffee", name: "القهوة السعودية والتمر", category: "catering", isRequired: true, estimatedCost: { min: 300, max: 1000 } },
    { id: "activities", name: "فعاليات وأنشطة", category: "entertainment", isRequired: false, estimatedCost: { min: 500, max: 3000 } },
    { id: "traditional", name: "عرضة/فلكلور شعبي", category: "entertainment", isRequired: false, estimatedCost: { min: 2000, max: 8000 } },
    { id: "photographer", name: "مصور", category: "media", isRequired: false, estimatedCost: { min: 1000, max: 4000 } },
    { id: "gifts", name: "هدايا وتوزيعات وطنية", category: "logistics", isRequired: false, estimatedCost: { min: 500, max: 3000 } },
  ]
};

export const foundingDayTemplate: EventTemplate = {
  id: "founding_day",
  name: "يوم التأسيس",
  nameEn: "Founding Day",
  category: "national",
  description: "احتفال بيوم التأسيس السعودي",
  icon: "Flag",
  color: "from-amber-600 to-yellow-600",
  estimatedGuests: { min: 20, max: 200 },
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, estimatedCost: { min: 2000, max: 15000 } },
    { id: "decor", name: "ديكور يوم التأسيس", category: "decor", isRequired: true, estimatedCost: { min: 1000, max: 5000 } },
    { id: "traditional_decor", name: "ديكور تراثي", category: "decor", isRequired: true, estimatedCost: { min: 800, max: 3000 } },
    { id: "catering", name: "أطباق تراثية سعودية", category: "catering", isRequired: true, estimatedCost: { min: 2000, max: 10000 } },
    { id: "coffee", name: "القهوة السعودية والتمر", category: "catering", isRequired: true, estimatedCost: { min: 300, max: 1000 } },
    { id: "traditional_dress", name: "الأزياء التراثية", category: "personal", isRequired: false, estimatedCost: { min: 500, max: 2000 } },
    { id: "activities", name: "فعاليات تراثية", category: "entertainment", isRequired: false, estimatedCost: { min: 500, max: 3000 } },
    { id: "photographer", name: "مصور", category: "media", isRequired: false, estimatedCost: { min: 1000, max: 4000 } },
    { id: "gifts", name: "هدايا تراثية", category: "logistics", isRequired: false, estimatedCost: { min: 500, max: 3000 } },
  ]
};

// ==================== الشركات والمؤسسات ====================

export const conferenceTemplate: EventTemplate = {
  id: "conference",
  name: "مؤتمر",
  nameEn: "Conference",
  category: "corporate",
  description: "تنظيم مؤتمر احترافي",
  icon: "Presentation",
  color: "from-blue-600 to-indigo-700",
  estimatedGuests: { min: 50, max: 500 },
  tasks: [
    { id: "venue", name: "حجز قاعة المؤتمرات", category: "venue", isRequired: true, estimatedCost: { min: 10000, max: 50000 } },
    { id: "av_equipment", name: "معدات العرض والصوت", category: "technical", isRequired: true, estimatedCost: { min: 3000, max: 15000 } },
    { id: "stage", name: "تجهيز المسرح", category: "technical", isRequired: true, estimatedCost: { min: 2000, max: 10000 } },
    { id: "registration", name: "نظام التسجيل", category: "logistics", isRequired: true, estimatedCost: { min: 1000, max: 5000 } },
    { id: "badges", name: "بطاقات المشاركين", category: "logistics", isRequired: true, estimatedCost: { min: 500, max: 2000 } },
    { id: "catering", name: "الضيافة والقهوة", category: "catering", isRequired: true, estimatedCost: { min: 5000, max: 25000 } },
    { id: "lunch", name: "وجبة الغداء", category: "catering", isRequired: false, estimatedCost: { min: 5000, max: 30000 } },
    { id: "photographer", name: "تصوير فوتوغرافي", category: "media", isRequired: true, estimatedCost: { min: 2000, max: 8000 } },
    { id: "videographer", name: "تصوير فيديو", category: "media", isRequired: false, estimatedCost: { min: 3000, max: 15000 } },
    { id: "interpreter", name: "ترجمة فورية", category: "logistics", isRequired: false, estimatedCost: { min: 3000, max: 10000 } },
    { id: "gifts", name: "هدايا للمتحدثين", category: "logistics", isRequired: false, estimatedCost: { min: 1000, max: 5000 } },
    { id: "materials", name: "مواد المؤتمر (حقائب/أقلام)", category: "logistics", isRequired: false, estimatedCost: { min: 2000, max: 10000 } },
  ]
};

export const workshopTemplate: EventTemplate = {
  id: "workshop",
  name: "ورشة عمل",
  nameEn: "Workshop",
  category: "corporate",
  description: "ورشة تدريبية",
  icon: "Briefcase",
  color: "from-teal-500 to-cyan-600",
  estimatedGuests: { min: 10, max: 50 },
  tasks: [
    { id: "venue", name: "حجز قاعة التدريب", category: "venue", isRequired: true, estimatedCost: { min: 2000, max: 10000 } },
    { id: "trainer", name: "المدرب/المحاضر", category: "logistics", isRequired: true, estimatedCost: { min: 3000, max: 20000 } },
    { id: "materials", name: "مواد التدريب", category: "logistics", isRequired: true, estimatedCost: { min: 500, max: 3000 } },
    { id: "equipment", name: "معدات العرض", category: "technical", isRequired: true, estimatedCost: { min: 500, max: 2000 } },
    { id: "catering", name: "الضيافة والقهوة", category: "catering", isRequired: true, estimatedCost: { min: 1000, max: 5000 } },
    { id: "certificates", name: "شهادات الحضور", category: "logistics", isRequired: false, estimatedCost: { min: 300, max: 1000 } },
  ]
};

export const productLaunchTemplate: EventTemplate = {
  id: "launch",
  name: "إطلاق منتج",
  nameEn: "Product Launch",
  category: "corporate",
  description: "حفل إطلاق منتج جديد",
  icon: "Sparkles",
  color: "from-purple-600 to-pink-600",
  estimatedGuests: { min: 30, max: 200 },
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, estimatedCost: { min: 5000, max: 30000 } },
    { id: "stage", name: "تجهيز المسرح والعرض", category: "technical", isRequired: true, estimatedCost: { min: 3000, max: 15000 } },
    { id: "av", name: "معدات الصوت والإضاءة", category: "technical", isRequired: true, estimatedCost: { min: 2000, max: 10000 } },
    { id: "branding", name: "لافتات وهوية بصرية", category: "decor", isRequired: true, estimatedCost: { min: 2000, max: 10000 } },
    { id: "product_display", name: "عرض المنتج", category: "logistics", isRequired: true, estimatedCost: { min: 1000, max: 5000 } },
    { id: "catering", name: "الضيافة", category: "catering", isRequired: true, estimatedCost: { min: 3000, max: 15000 } },
    { id: "media", name: "تغطية إعلامية", category: "media", isRequired: true, estimatedCost: { min: 3000, max: 15000 } },
    { id: "influencers", name: "دعوة مؤثرين", category: "marketing", isRequired: false, estimatedCost: { min: 5000, max: 50000 } },
    { id: "gifts", name: "هدايا للحضور", category: "logistics", isRequired: false, estimatedCost: { min: 2000, max: 10000 } },
  ]
};

// ==================== تصدير جميع القوالب ====================

export const allTemplates: EventTemplate[] = [
  // عائلية
  weddingTemplate,
  engagementTemplate,
  babyShowerTemplate,
  birthdayTemplate,
  graduationTemplate,
  // اجتماعية
  azimaTemplate,
  gbgaTemplate,
  iftarTemplate,
  bbqTemplate,
  // رحلات
  kashtaWinterTemplate,
  kashtaSummerTemplate,
  // وطنية
  nationalDayTemplate,
  foundingDayTemplate,
  // شركات
  conferenceTemplate,
  workshopTemplate,
  productLaunchTemplate,
];

// دالة للحصول على قالب بالمعرف
export function getTemplateById(id: string): EventTemplate | undefined {
  return allTemplates.find(t => t.id === id);
}

// دالة للحصول على القوالب حسب التصنيف
export function getTemplatesByCategory(category: string): EventTemplate[] {
  return allTemplates.filter(t => t.category === category);
}
