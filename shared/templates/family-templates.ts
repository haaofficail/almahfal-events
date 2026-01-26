/**
 * قوالب المناسبات العائلية - 25 قالب شامل
 * كل قالب يحتوي على مهام تفصيلية تغطي جميع جوانب المناسبة
 */

import { EventTemplate, TemplateTask } from "../template-types";

// ==================== 1. حفل زفاف كامل ====================
export const weddingComplete: EventTemplate = {
  id: "wedding_complete",
  name: "حفل زفاف كامل",
  nameEn: "Complete Wedding",
  category: "family",
  subcategory: "زواج",
  description: "تخطيط شامل لحفل الزفاف من الألف إلى الياء مع كل التفاصيل",
  icon: "Heart",
  color: "from-rose-500 to-pink-600",
  estimatedGuests: { min: 100, max: 500 },
  estimatedBudget: { min: 50000, max: 300000 },
  planningDays: 90,
  tasks: [
    // === المكان والقاعة ===
    { id: "venue_search", name: "البحث عن القاعات المناسبة", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 90, estimatedCost: { min: 0, max: 0 }, notes: "زيارة 3-5 قاعات على الأقل للمقارنة" },
    { id: "venue_booking", name: "حجز القاعة وتوقيع العقد", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 75, estimatedCost: { min: 15000, max: 80000 }, notes: "تأكد من قراءة جميع الشروط والأحكام" },
    { id: "venue_visit", name: "زيارة القاعة للمعاينة النهائية", category: "venue", isRequired: true, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "venue_layout", name: "تحديد ترتيب الطاولات والجلسات", category: "venue", isRequired: true, priority: 2, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 0 } },
    
    // === الكوشة والديكور ===
    { id: "kosha_design", name: "اختيار تصميم الكوشة", category: "decor", isRequired: true, priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 0, max: 0 } },
    { id: "kosha_booking", name: "حجز الكوشة مع المورد", category: "decor", isRequired: true, priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 3000, max: 20000 } },
    { id: "table_decor", name: "ديكور الطاولات (سنتربيس)", category: "decor", isRequired: true, priority: 2, daysBeforeEvent: 30, estimatedCost: { min: 2000, max: 15000 } },
    { id: "entrance_decor", name: "تجهيز مدخل القاعة", category: "decor", isRequired: true, priority: 2, daysBeforeEvent: 30, estimatedCost: { min: 1000, max: 5000 } },
    { id: "stage_decor", name: "ديكور المسرح والخلفية", category: "decor", isRequired: true, priority: 2, daysBeforeEvent: 30, estimatedCost: { min: 2000, max: 10000 } },
    { id: "balloon_arch", name: "أقواس البالونات (اختياري)", category: "decor", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    
    // === الزهور ===
    { id: "flowers_bridal", name: "بوكيه العروس", category: "flowers", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 300, max: 1500 } },
    { id: "flowers_groom", name: "وردة العريس", category: "flowers", isRequired: true, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 50, max: 200 } },
    { id: "flowers_tables", name: "تنسيقات زهور الطاولات", category: "flowers", isRequired: true, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 1500, max: 8000 } },
    { id: "flowers_kosha", name: "زهور الكوشة", category: "flowers", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 5000 } },
    { id: "flowers_path", name: "ممر العروس بالورود", category: "flowers", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
    
    // === الإضاءة والصوتيات ===
    { id: "lighting_main", name: "إضاءة القاعة الرئيسية", category: "technical", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 2000, max: 10000 } },
    { id: "lighting_kosha", name: "إضاءة الكوشة الخاصة", category: "technical", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 500, max: 3000 } },
    { id: "lighting_effects", name: "تأثيرات إضاءة (ليزر/سبوت)", category: "technical", isRequired: false, priority: 3, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 5000 } },
    { id: "sound_system", name: "نظام الصوت والسماعات", category: "technical", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 1500, max: 6000 } },
    { id: "microphones", name: "ميكروفونات لاسلكية", category: "technical", isRequired: true, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 300, max: 1000 } },
    
    // === الضيافة والطعام ===
    { id: "catering_search", name: "البحث عن شركات التموين", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 0, max: 0 } },
    { id: "catering_tasting", name: "تذوق الطعام واختيار القائمة", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 0, max: 500 } },
    { id: "catering_booking", name: "حجز خدمة التموين", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 20000, max: 100000 }, notes: "يعتمد على عدد الضيوف ونوع الأطباق" },
    { id: "catering_final", name: "تأكيد العدد النهائي للضيوف", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 } },
    { id: "drinks_selection", name: "اختيار المشروبات والعصائر", category: "catering", isRequired: true, priority: 2, daysBeforeEvent: 30, estimatedCost: { min: 3000, max: 15000 } },
    { id: "desserts_cake", name: "كيكة الزفاف", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 5000 } },
    { id: "desserts_table", name: "طاولة الحلويات", category: "catering", isRequired: true, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 1500, max: 6000 } },
    { id: "coffee_corner", name: "ركن القهوة والشاي", category: "catering", isRequired: true, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 4000 } },
    { id: "chocolate_fountain", name: "نافورة الشوكولاتة (اختياري)", category: "catering", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 1500 } },
    
    // === التصوير والتوثيق ===
    { id: "photographer_search", name: "البحث عن مصورين", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 0, max: 0 } },
    { id: "photographer_booking", name: "حجز المصور الفوتوغرافي", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 3000, max: 15000 } },
    { id: "videographer_booking", name: "حجز مصور الفيديو", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 4000, max: 20000 } },
    { id: "photo_booth", name: "ركن التصوير الفوري", category: "media", isRequired: false, priority: 3, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 4000 } },
    { id: "drone_coverage", name: "تصوير جوي بالدرون", category: "media", isRequired: false, priority: 3, daysBeforeEvent: 14, estimatedCost: { min: 1500, max: 5000 } },
    
    // === الترفيه والموسيقى ===
    { id: "band_booking", name: "حجز فرقة موسيقية/منشد", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 45, estimatedCost: { min: 5000, max: 30000 } },
    { id: "dj_booking", name: "حجز دي جي", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 30, estimatedCost: { min: 2000, max: 8000 } },
    { id: "playlist_prep", name: "تجهيز قائمة الأغاني", category: "entertainment", isRequired: true, priority: 3, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "fireworks", name: "ألعاب نارية (اختياري)", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 10000 } },
    
    // === الدعوات والتواصل ===
    { id: "guest_list", name: "إعداد قائمة الضيوف", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 0, max: 0 } },
    { id: "invitations_design", name: "تصميم بطاقات الدعوة", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 500, max: 2000 } },
    { id: "invitations_print", name: "طباعة البطاقات", category: "logistics", isRequired: true, priority: 2, daysBeforeEvent: 30, estimatedCost: { min: 500, max: 3000 } },
    { id: "invitations_send", name: "إرسال/توزيع الدعوات", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 200, max: 1000 } },
    { id: "rsvp_tracking", name: "متابعة تأكيدات الحضور", category: "logistics", isRequired: true, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "digital_invitation", name: "دعوة إلكترونية (واتساب)", category: "logistics", isRequired: false, priority: 3, daysBeforeEvent: 21, estimatedCost: { min: 100, max: 500 } },
    
    // === النقل والمواصلات ===
    { id: "bridal_car", name: "سيارة العروس", category: "transport", isRequired: false, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 5000 } },
    { id: "valet_service", name: "خدمة صف السيارات", category: "transport", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 1500, max: 4000 } },
    { id: "guest_transport", name: "نقل الضيوف (حافلات)", category: "transport", isRequired: false, priority: 3, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 8000 } },
    
    // === الهدايا والتوزيعات ===
    { id: "favors_selection", name: "اختيار توزيعات الضيوف", category: "gifts", isRequired: false, priority: 3, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 0 } },
    { id: "favors_order", name: "طلب التوزيعات", category: "gifts", isRequired: false, priority: 3, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 10000 } },
    { id: "favors_packaging", name: "تغليف التوزيعات", category: "gifts", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
    
    // === العروس ===
    { id: "dress_shopping", name: "البحث عن فستان العروس", category: "bride", isRequired: true, priority: 1, daysBeforeEvent: 90, estimatedCost: { min: 0, max: 0 } },
    { id: "dress_purchase", name: "شراء/تفصيل الفستان", category: "bride", isRequired: true, priority: 1, daysBeforeEvent: 60, estimatedCost: { min: 5000, max: 50000 } },
    { id: "dress_fitting", name: "قياس وتعديل الفستان", category: "bride", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 500, max: 2000 } },
    { id: "bridal_shoes", name: "حذاء العروس", category: "bride", isRequired: true, priority: 2, daysBeforeEvent: 30, estimatedCost: { min: 500, max: 3000 } },
    { id: "bridal_accessories", name: "إكسسوارات العروس", category: "bride", isRequired: true, priority: 2, daysBeforeEvent: 30, estimatedCost: { min: 500, max: 5000 } },
    { id: "makeup_trial", name: "تجربة المكياج", category: "bride", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 300, max: 1000 } },
    { id: "makeup_booking", name: "حجز خبيرة المكياج", category: "bride", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 2000, max: 8000 } },
    { id: "hair_styling", name: "تسريحة الشعر", category: "bride", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 2000 } },
    { id: "henna_night", name: "ليلة الحناء", category: "bride", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 1000, max: 5000 } },
    { id: "spa_day", name: "يوم سبا للعروس", category: "bride", isRequired: false, priority: 3, daysBeforeEvent: 2, estimatedCost: { min: 500, max: 2000 } },
    
    // === العريس ===
    { id: "groom_suit", name: "بدلة العريس", category: "groom", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 2000, max: 10000 } },
    { id: "groom_shoes", name: "حذاء العريس", category: "groom", isRequired: true, priority: 2, daysBeforeEvent: 21, estimatedCost: { min: 500, max: 2000 } },
    { id: "groom_accessories", name: "إكسسوارات العريس (ساعة/كبك)", category: "groom", isRequired: false, priority: 3, daysBeforeEvent: 14, estimatedCost: { min: 500, max: 5000 } },
    { id: "groom_grooming", name: "حلاقة وتجهيز العريس", category: "groom", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 500 } },
    
    // === التنسيق والإدارة ===
    { id: "coordinator_hire", name: "تعيين منسق حفلات", category: "coordination", isRequired: false, priority: 2, daysBeforeEvent: 60, estimatedCost: { min: 3000, max: 15000 } },
    { id: "timeline_prep", name: "إعداد الجدول الزمني للحفل", category: "coordination", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "vendor_confirm", name: "تأكيد مع جميع الموردين", category: "coordination", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 0 } },
    { id: "rehearsal", name: "بروفة يوم الحفل", category: "coordination", isRequired: false, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "emergency_kit", name: "تجهيز حقيبة الطوارئ", category: "coordination", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 100, max: 300 }, notes: "دبابيس، مناديل، مسكنات، خيط وإبرة..." },
  ],
  tips: [
    "احجز القاعة والمصور قبل 3-6 أشهر على الأقل",
    "احصل على عقد مكتوب مع كل مورد يتضمن التفاصيل والتكاليف",
    "اطلب عينات من الطعام قبل الحجز النهائي",
    "جهز قائمة احتياطية للموردين في حال حدوث طارئ",
    "تأكد من وجود مواقف كافية للسيارات",
    "حدد شخص مسؤول للتنسيق يوم الحفل",
    "احتفظ بنسخة من جميع العقود والإيصالات",
  ],
  checklist: [
    "هل تم تأكيد الحجز مع القاعة؟",
    "هل تم تأكيد العدد النهائي للضيوف؟",
    "هل تم تأكيد موعد وصول جميع الموردين؟",
    "هل الفستان والبدلة جاهزين؟",
    "هل تم تجهيز حقيبة الطوارئ؟",
  ]
};

// ==================== 2. عقد قران ====================
export const engagementCeremony: EventTemplate = {
  id: "engagement_ceremony",
  name: "عقد قران",
  nameEn: "Engagement Ceremony",
  category: "family",
  subcategory: "زواج",
  description: "تنظيم حفل عقد القران بشكل مميز",
  icon: "BookOpen",
  color: "from-amber-500 to-orange-500",
  estimatedGuests: { min: 30, max: 150 },
  estimatedBudget: { min: 8000, max: 40000 },
  planningDays: 30,
  tasks: [
    // المكان
    { id: "venue_booking", name: "حجز المكان (قاعة/استراحة/منزل)", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 15000 } },
    { id: "venue_setup", name: "تجهيز المكان", category: "venue", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    
    // ركن العقد
    { id: "contract_corner", name: "تجهيز ركن العقد", category: "decor", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 5000 } },
    { id: "seating_arrangement", name: "ترتيب جلسة العقد", category: "decor", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 2000 } },
    { id: "decor_flowers", name: "تنسيقات الزهور", category: "decor", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 800, max: 4000 } },
    { id: "backdrop", name: "خلفية التصوير", category: "decor", isRequired: false, priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 2000 } },
    
    // الضيافة
    { id: "dates_coffee", name: "القهوة العربية والتمر", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 2000 } },
    { id: "light_catering", name: "ضيافة خفيفة (معجنات/سندويشات)", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 2000, max: 8000 } },
    { id: "sweets", name: "الحلويات", category: "catering", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 1000, max: 4000 } },
    { id: "drinks", name: "المشروبات والعصائر", category: "catering", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 2000 } },
    { id: "cake", name: "كيكة الخطوبة", category: "catering", isRequired: false, priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 1500 } },
    
    // التصوير
    { id: "photographer", name: "حجز مصور", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1500, max: 5000 } },
    
    // المستندات
    { id: "documents_prep", name: "تجهيز المستندات المطلوبة", category: "legal", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 }, notes: "الهويات، صك الولاية، شهادة الفحص الطبي" },
    { id: "maazoun_booking", name: "حجز موعد مع المأذون", category: "legal", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 500, max: 1500 } },
    
    // الدعوات
    { id: "invitations", name: "بطاقات الدعوة", category: "logistics", isRequired: false, priority: 3, daysBeforeEvent: 14, estimatedCost: { min: 300, max: 1500 } },
    { id: "guest_list", name: "قائمة الضيوف", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    
    // التوزيعات
    { id: "favors", name: "توزيعات للضيوف", category: "gifts", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    { id: "rings", name: "خواتم الخطوبة", category: "gifts", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 20000 } },
  ],
  tips: [
    "تأكد من جاهزية جميع المستندات قبل موعد المأذون",
    "احجز المأذون مبكراً خاصة في المواسم",
    "جهز مكان مناسب ومريح لجلسة العقد",
  ]
};

// ==================== 3. حفل مولود (سبوع) ====================
export const babyShower: EventTemplate = {
  id: "baby_shower",
  name: "حفل مولود (سبوع)",
  nameEn: "Baby Shower / Aqeeqah",
  category: "family",
  subcategory: "مواليد",
  description: "استقبال المولود الجديد والاحتفال به",
  icon: "Baby",
  color: "from-sky-400 to-blue-500",
  estimatedGuests: { min: 20, max: 80 },
  estimatedBudget: { min: 3000, max: 15000 },
  planningDays: 14,
  tasks: [
    // المكان
    { id: "venue", name: "تحديد مكان الحفل", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 1000, max: 5000 } },
    
    // الديكور
    { id: "theme_selection", name: "اختيار ثيم الحفل (ولد/بنت)", category: "decor", isRequired: true, priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 0, max: 0 } },
    { id: "balloons", name: "بالونات وتنسيقات", category: "decor", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 2000 } },
    { id: "backdrop", name: "خلفية التصوير", category: "decor", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 1500 } },
    { id: "table_setup", name: "تجهيز طاولة الحلويات", category: "decor", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 800 } },
    { id: "baby_corner", name: "ركن المولود للتصوير", category: "decor", isRequired: false, priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 1000 } },
    
    // الضيافة
    { id: "cake", name: "كيكة المولود", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 1500 } },
    { id: "cupcakes", name: "كب كيك مزين", category: "catering", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 800 } },
    { id: "sweets", name: "حلويات متنوعة", category: "catering", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 2000 } },
    { id: "light_food", name: "أكل خفيف (سندويشات/معجنات)", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 1000, max: 4000 } },
    { id: "drinks", name: "مشروبات وعصائر", category: "catering", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 1000 } },
    { id: "coffee", name: "قهوة وشاي", category: "catering", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 600 } },
    
    // العقيقة (اختياري)
    { id: "aqeeqah_sheep", name: "ذبيحة العقيقة", category: "religious", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 1500, max: 3000 }, notes: "شاتان للولد وشاة للبنت" },
    { id: "aqeeqah_distribution", name: "توزيع لحم العقيقة", category: "religious", isRequired: false, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 500 } },
    
    // التصوير
    { id: "photographer", name: "مصور الحفل", category: "media", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 800, max: 3000 } },
    
    // التوزيعات
    { id: "favors", name: "توزيعات للضيوف", category: "gifts", isRequired: true, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 2000 } },
    { id: "thank_you_cards", name: "بطاقات شكر", category: "gifts", isRequired: false, priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 100, max: 400 } },
    
    // الترفيه
    { id: "games", name: "ألعاب ومسابقات", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 800 } },
    { id: "gender_reveal", name: "لحظة الكشف عن الجنس (اختياري)", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1000 } },
  ],
  tips: [
    "اختر ثيم مناسب (أزرق للولد، وردي للبنت، أو ثيم محايد)",
    "جهز ركن تصوير جميل للذكرى",
    "لا تنس توزيعات بسيطة للضيوف",
  ]
};

// ==================== 4. عيد ميلاد أطفال ====================
export const kidsBirthday: EventTemplate = {
  id: "kids_birthday",
  name: "عيد ميلاد أطفال",
  nameEn: "Kids Birthday Party",
  category: "family",
  subcategory: "أعياد ميلاد",
  description: "حفلة عيد ميلاد مميزة للأطفال",
  icon: "Cake",
  color: "from-pink-400 to-rose-500",
  estimatedGuests: { min: 10, max: 40 },
  estimatedBudget: { min: 2000, max: 10000 },
  planningDays: 14,
  tasks: [
    // المكان
    { id: "venue_selection", name: "اختيار مكان الحفل", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 500, max: 3000 }, notes: "منزل، استراحة، أو مكان ألعاب" },
    
    // الثيم والديكور
    { id: "theme_selection", name: "اختيار ثيم الحفل", category: "decor", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 }, notes: "شخصية كرتونية، أميرات، أبطال خارقين..." },
    { id: "balloons", name: "بالونات", category: "decor", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 1500 } },
    { id: "banner", name: "لافتة عيد الميلاد", category: "decor", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 50, max: 300 } },
    { id: "table_decor", name: "تزيين الطاولات", category: "decor", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 800 } },
    { id: "backdrop", name: "خلفية التصوير", category: "decor", isRequired: false, priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1000 } },
    
    // الكيكة والحلويات
    { id: "birthday_cake", name: "كيكة عيد الميلاد", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1000 } },
    { id: "cupcakes", name: "كب كيك", category: "catering", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 150, max: 500 } },
    { id: "candy_bar", name: "طاولة الحلويات", category: "catering", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 1500 } },
    { id: "popcorn_cotton", name: "فشار وغزل البنات", category: "catering", isRequired: false, priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    
    // الطعام
    { id: "kids_food", name: "طعام الأطفال (بيتزا/برجر/ناجتس)", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 2000 } },
    { id: "drinks", name: "عصائر ومشروبات", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 600 } },
    { id: "adults_food", name: "طعام للكبار", category: "catering", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 2000 } },
    
    // الترفيه
    { id: "entertainer", name: "مهرج/منشط حفلات", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
    { id: "games", name: "ألعاب ومسابقات", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 800 } },
    { id: "face_painting", name: "رسم على الوجوه", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 300, max: 800 } },
    { id: "bouncy_castle", name: "نطيطة/قلعة هوائية", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 300, max: 1000 } },
    { id: "pinata", name: "بينياتا", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 100, max: 400 } },
    
    // الدعوات
    { id: "invitations", name: "بطاقات الدعوة", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 50, max: 300 } },
    
    // التوزيعات
    { id: "goodie_bags", name: "أكياس الهدايا للأطفال", category: "gifts", isRequired: true, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 300, max: 1500 } },
    { id: "prizes", name: "جوائز المسابقات", category: "gifts", isRequired: true, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 200, max: 800 } },
    
    // التصوير
    { id: "photographer", name: "مصور", category: "media", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
    
    // مستلزمات
    { id: "party_supplies", name: "مستلزمات الحفل (صحون/أكواب/مناديل)", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 100, max: 500 } },
    { id: "candles", name: "شموع عيد الميلاد", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 20, max: 100 } },
    { id: "party_hats", name: "قبعات الحفل", category: "supplies", isRequired: false, priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 50, max: 200 } },
  ],
  tips: [
    "اختر ثيم يحبه الطفل",
    "جهز أنشطة كافية لإبقاء الأطفال مشغولين",
    "لا تنس أكياس الهدايا للأطفال الضيوف",
    "حدد وقت مناسب (ليس قبل القيلولة)",
  ]
};

// ==================== 5. عيد ميلاد كبار ====================
export const adultBirthday: EventTemplate = {
  id: "adult_birthday",
  name: "عيد ميلاد كبار",
  nameEn: "Adult Birthday Party",
  category: "family",
  subcategory: "أعياد ميلاد",
  description: "حفلة عيد ميلاد للكبار",
  icon: "Cake",
  color: "from-purple-400 to-violet-500",
  estimatedGuests: { min: 10, max: 50 },
  estimatedBudget: { min: 2000, max: 15000 },
  planningDays: 14,
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 5000 } },
    { id: "decor", name: "ديكور وبالونات", category: "decor", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 2000 } },
    { id: "cake", name: "كيكة عيد الميلاد", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 1500 } },
    { id: "dinner", name: "عشاء/بوفيه", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 8000 } },
    { id: "drinks", name: "مشروبات", category: "catering", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 1000 } },
    { id: "music", name: "موسيقى/دي جي", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    { id: "photographer", name: "مصور", category: "media", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 800, max: 3000 } },
    { id: "invitations", name: "دعوات", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 100, max: 500 } },
    { id: "surprise_element", name: "عنصر المفاجأة", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 2000 } },
  ]
};

// ==================== 6. حفل تخرج ====================
export const graduationParty: EventTemplate = {
  id: "graduation_party",
  name: "حفل تخرج",
  nameEn: "Graduation Party",
  category: "family",
  subcategory: "تخرج",
  description: "احتفال بالتخرج والنجاح",
  icon: "GraduationCap",
  color: "from-blue-500 to-indigo-600",
  estimatedGuests: { min: 20, max: 100 },
  estimatedBudget: { min: 5000, max: 25000 },
  planningDays: 21,
  tasks: [
    // المكان
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 10000 } },
    
    // الديكور
    { id: "graduation_decor", name: "ديكور التخرج", category: "decor", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 4000 } },
    { id: "photo_corner", name: "ركن التصوير", category: "decor", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 2000 } },
    { id: "balloons", name: "بالونات", category: "decor", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 1000 } },
    { id: "banner", name: "لافتة التهنئة", category: "decor", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 100, max: 500 } },
    
    // الضيافة
    { id: "catering", name: "بوفيه الطعام", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 3000, max: 12000 } },
    { id: "graduation_cake", name: "كيكة التخرج", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 1500 } },
    { id: "drinks", name: "مشروبات", category: "catering", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 1500 } },
    { id: "coffee", name: "قهوة وشاي", category: "catering", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 800 } },
    
    // التصوير
    { id: "photographer", name: "مصور", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 4000 } },
    { id: "videographer", name: "مصور فيديو", category: "media", isRequired: false, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 1500, max: 5000 } },
    
    // الخريج
    { id: "graduation_gown", name: "روب التخرج والقبعة", category: "graduate", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 200, max: 500 } },
    { id: "graduate_outfit", name: "ملابس الخريج", category: "graduate", isRequired: true, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
    { id: "sash", name: "وشاح التخرج", category: "graduate", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 50, max: 200 } },
    
    // الدعوات
    { id: "invitations", name: "بطاقات الدعوة", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 200, max: 800 } },
    { id: "thank_you_cards", name: "بطاقات شكر", category: "logistics", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 100, max: 400 } },
    
    // التوزيعات
    { id: "favors", name: "توزيعات للضيوف", category: "gifts", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
    
    // الترفيه
    { id: "slideshow", name: "عرض صور الذكريات", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 500 } },
    { id: "speech", name: "كلمة الخريج/الأهل", category: "entertainment", isRequired: false, priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
  ],
  tips: [
    "جهز عرض صور لمراحل الدراسة",
    "اطلب من الضيوف كتابة رسائل تهنئة",
    "احتفظ بروب التخرج للذكرى",
  ]
};

// ==================== 7. حفل ختمة قرآن ====================
export const quranKhatma: EventTemplate = {
  id: "quran_khatma",
  name: "حفل ختمة قرآن",
  nameEn: "Quran Completion Ceremony",
  category: "family",
  subcategory: "دينية",
  description: "احتفال بختم القرآن الكريم",
  icon: "BookOpen",
  color: "from-emerald-500 to-green-600",
  estimatedGuests: { min: 20, max: 80 },
  estimatedBudget: { min: 3000, max: 12000 },
  planningDays: 14,
  tasks: [
    { id: "venue", name: "تحديد مكان الحفل", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 5000 } },
    { id: "quran_decor", name: "ديكور إسلامي", category: "decor", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 2000 } },
    { id: "flowers", name: "تنسيقات زهور", category: "decor", isRequired: false, priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 1000 } },
    { id: "catering", name: "ضيافة", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 6000 } },
    { id: "dates_coffee", name: "تمر وقهوة", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 800 } },
    { id: "sweets", name: "حلويات", category: "catering", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 1500 } },
    { id: "cake", name: "كيكة الختمة", category: "catering", isRequired: false, priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 800 } },
    { id: "quran_gift", name: "مصحف هدية للحافظ", category: "gifts", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 100, max: 500 } },
    { id: "certificate", name: "شهادة إتمام الحفظ", category: "gifts", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 50, max: 200 } },
    { id: "favors", name: "توزيعات (مسابح/أذكار)", category: "gifts", isRequired: false, priority: 3, daysBeforeEvent: 5, estimatedCost: { min: 300, max: 1500 } },
    { id: "photographer", name: "مصور", category: "media", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
    { id: "recitation", name: "تلاوة من الحافظ", category: "program", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "dua", name: "دعاء الختم", category: "program", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
  ]
};

// ==================== 8. حفل عقيقة ====================
export const aqeeqah: EventTemplate = {
  id: "aqeeqah",
  name: "حفل عقيقة",
  nameEn: "Aqeeqah Ceremony",
  category: "family",
  subcategory: "مواليد",
  description: "حفل العقيقة للمولود الجديد",
  icon: "Baby",
  color: "from-teal-400 to-cyan-500",
  estimatedGuests: { min: 30, max: 100 },
  estimatedBudget: { min: 5000, max: 20000 },
  planningDays: 7,
  tasks: [
    { id: "sheep_purchase", name: "شراء الذبيحة", category: "religious", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 1500, max: 4000 }, notes: "شاتان للولد، شاة للبنت" },
    { id: "slaughter", name: "الذبح", category: "religious", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 300 } },
    { id: "meat_distribution", name: "توزيع اللحم", category: "religious", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 200 } },
    { id: "venue", name: "مكان الحفل", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 5000 } },
    { id: "catering", name: "طبخ وتقديم الطعام", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 2000, max: 8000 } },
    { id: "rice_dish", name: "طبق الأرز واللحم", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 2000 } },
    { id: "sides", name: "أطباق جانبية", category: "catering", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 1500 } },
    { id: "sweets", name: "حلويات", category: "catering", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 1500 } },
    { id: "dates_coffee", name: "تمر وقهوة", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 800 } },
    { id: "decor", name: "ديكور بسيط", category: "decor", isRequired: false, priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 1000 } },
    { id: "favors", name: "توزيعات", category: "gifts", isRequired: false, priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 1500 } },
    { id: "hair_shaving", name: "حلق شعر المولود", category: "religious", isRequired: false, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 100 } },
    { id: "charity", name: "صدقة بوزن الشعر فضة", category: "religious", isRequired: false, priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 200 } },
  ]
};

// ==================== 9. حفل عزاء ====================
export const condolenceCeremony: EventTemplate = {
  id: "condolence",
  name: "مجلس عزاء",
  nameEn: "Condolence Ceremony",
  category: "family",
  subcategory: "عزاء",
  description: "تنظيم مجلس العزاء",
  icon: "Flower2",
  color: "from-gray-500 to-slate-600",
  estimatedGuests: { min: 50, max: 300 },
  estimatedBudget: { min: 5000, max: 30000 },
  planningDays: 3,
  tasks: [
    { id: "venue", name: "تجهيز مكان العزاء", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 2000, max: 10000 } },
    { id: "tent", name: "خيمة/سرادق (إذا لزم)", category: "venue", isRequired: false, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 2000, max: 8000 } },
    { id: "seating", name: "كراسي وجلسات", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 1000, max: 5000 } },
    { id: "cooling_heating", name: "تكييف/تدفئة", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 2000 } },
    { id: "coffee_arabic", name: "القهوة العربية", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 2000 } },
    { id: "dates", name: "التمر", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 800 } },
    { id: "water", name: "مياه", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "tea", name: "شاي", category: "catering", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 600 } },
    { id: "lunch_dinner", name: "وجبات للمعزين (اختياري)", category: "catering", isRequired: false, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 3000, max: 15000 } },
    { id: "quran_readers", name: "قراء قرآن", category: "religious", isRequired: false, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 2000 } },
    { id: "announcement", name: "إعلان الوفاة", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 500 } },
    { id: "guest_book", name: "سجل المعزين", category: "logistics", isRequired: false, priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 50, max: 200 } },
    { id: "parking", name: "تنظيم المواقف", category: "logistics", isRequired: true, priority: 2, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 500 } },
    { id: "helpers", name: "مساعدين للخدمة", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 2000 } },
  ],
  tips: [
    "تأكد من وجود مكان منفصل للنساء",
    "جهز مكان للصلاة",
    "رتب جدول للمساعدين",
  ]
};

// ==================== 10. حفل تقاعد ====================
export const retirementParty: EventTemplate = {
  id: "retirement",
  name: "حفل تقاعد",
  nameEn: "Retirement Party",
  category: "family",
  subcategory: "تكريم",
  description: "احتفال بالتقاعد وتكريم المتقاعد",
  icon: "Award",
  color: "from-amber-500 to-yellow-500",
  estimatedGuests: { min: 20, max: 80 },
  estimatedBudget: { min: 5000, max: 20000 },
  planningDays: 21,
  tasks: [
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 8000 } },
    { id: "decor", name: "ديكور الحفل", category: "decor", isRequired: true, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 4000 } },
    { id: "photo_display", name: "عرض صور المسيرة المهنية", category: "decor", isRequired: true, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 300, max: 1500 } },
    { id: "catering", name: "عشاء/غداء", category: "catering", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 3000, max: 10000 } },
    { id: "cake", name: "كيكة التقاعد", category: "catering", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 1000 } },
    { id: "coffee", name: "قهوة وشاي", category: "catering", isRequired: true, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 800 } },
    { id: "retirement_gift", name: "هدية التقاعد", category: "gifts", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 10000 } },
    { id: "certificate", name: "شهادة تقدير", category: "gifts", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 100, max: 500 } },
    { id: "shield", name: "درع تكريمي", category: "gifts", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 200, max: 1000 } },
    { id: "speeches", name: "كلمات وخطابات", category: "program", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 0 } },
    { id: "video_tribute", name: "فيديو تكريمي", category: "media", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    { id: "photographer", name: "مصور", category: "media", isRequired: true, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 3000 } },
    { id: "invitations", name: "دعوات", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 200, max: 800 } },
    { id: "guest_book", name: "سجل التوقيعات والرسائل", category: "logistics", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 100, max: 300 } },
  ]
};

// تصدير جميع قوالب المناسبات العائلية
export const familyTemplates: EventTemplate[] = [
  weddingComplete,
  engagementCeremony,
  babyShower,
  kidsBirthday,
  adultBirthday,
  graduationParty,
  quranKhatma,
  aqeeqah,
  condolenceCeremony,
  retirementParty,
];
