/**
 * قوالب الخيرية والتطوعية - 10 قوالب شاملة
 */

import { EventTemplate } from "../template-types";

// ==================== 1. حفل خيري ====================
export const charityGala: EventTemplate = {
  id: "charity_gala",
  name: "حفل خيري",
  nameEn: "Charity Gala",
  category: "charity",
  subcategory: "خيرية",
  description: "تنظيم حفل خيري لجمع التبرعات",
  icon: "Heart",
  color: "from-rose-500 to-pink-600",
  estimatedGuests: { min: 50, max: 500 },
  estimatedBudget: { min: 20000, max: 200000 },
  planningDays: 45,
  tasks: [
    // التخطيط
    { id: "cause", name: "تحديد القضية الخيرية", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 0, max: 0 } },
    { id: "target", name: "تحديد هدف التبرعات", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 0, max: 0 } },
    { id: "committee", name: "تشكيل لجنة تنظيمية", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 45, estimatedCost: { min: 0, max: 0 } },
    { id: "permits", name: "التصاريح الرسمية", category: "permits", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 500, max: 3000 } },
    
    // المكان
    { id: "venue", name: "حجز القاعة", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 5000, max: 50000 } },
    { id: "decor", name: "الديكور", category: "decoration", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 30000 } },
    { id: "stage", name: "المسرح", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 2000, max: 15000 } },
    { id: "sound_lighting", name: "صوت وإضاءة", category: "technical", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 3000, max: 20000 } },
    
    // الرعاة والضيوف
    { id: "sponsors", name: "جذب الرعاة", category: "sponsors", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 5000 } },
    { id: "vip_invitations", name: "دعوات كبار الضيوف", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 500, max: 3000 } },
    { id: "guest_list", name: "قائمة الضيوف", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "registration", name: "نظام التسجيل", category: "registration", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 500, max: 3000 } },
    
    // البرنامج
    { id: "mc", name: "مقدم الحفل", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 15000 } },
    { id: "speakers", name: "متحدثين", category: "speakers", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 10000 } },
    { id: "entertainment", name: "فقرات ترفيهية", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 20000 } },
    { id: "auction", name: "مزاد خيري", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 5000 } },
    { id: "auction_items", name: "مقتنيات المزاد", category: "supplies", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 } },
    
    // التبرعات
    { id: "donation_system", name: "نظام التبرعات", category: "technology", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 5000 } },
    { id: "payment_methods", name: "طرق الدفع", category: "technology", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 1000 } },
    { id: "donation_display", name: "شاشة عرض التبرعات", category: "equipment", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 3000 } },
    
    // الضيافة
    { id: "dinner", name: "عشاء فاخر", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 10000, max: 80000 } },
    { id: "drinks", name: "مشروبات", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 2000, max: 15000 } },
    
    // التوثيق
    { id: "photography", name: "تصوير فوتوغرافي", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 2000, max: 10000 } },
    { id: "videography", name: "تصوير فيديو", category: "media", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 3000, max: 15000 } },
    { id: "press", name: "تغطية إعلامية", category: "media", isRequired: false, priority: 2, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 5000 } },
    
    // الهدايا
    { id: "guest_gifts", name: "هدايا للضيوف", category: "gifts", isRequired: false, priority: 3, daysBeforeEvent: 7, estimatedCost: { min: 2000, max: 15000 } },
    { id: "sponsor_recognition", name: "تكريم الرعاة", category: "awards", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 3000 } },
  ],
  tips: [
    "حدد هدف تبرعات واضح وقابل للقياس",
    "اجعل قصة القضية مؤثرة وواضحة",
    "وفر طرق تبرع متعددة وسهلة",
    "اشكر المتبرعين بشكل فوري ومستمر",
  ]
};

// ==================== 2. مزاد خيري ====================
export const charityAuction: EventTemplate = {
  id: "charity_auction",
  name: "مزاد خيري",
  nameEn: "Charity Auction",
  category: "charity",
  subcategory: "خيرية",
  description: "تنظيم مزاد خيري لجمع التبرعات",
  icon: "Gavel",
  color: "from-amber-600 to-orange-600",
  estimatedGuests: { min: 30, max: 200 },
  estimatedBudget: { min: 5000, max: 50000 },
  planningDays: 30,
  tasks: [
    { id: "cause", name: "تحديد القضية", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 30, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 2000, max: 15000 } },
    { id: "permits", name: "التصاريح", category: "permits", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 200, max: 1000 } },
    { id: "items_collection", name: "جمع مقتنيات المزاد", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "items_valuation", name: "تقييم المقتنيات", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 1000 } },
    { id: "catalog", name: "كتالوج المزاد", category: "printing", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    { id: "auctioneer", name: "منادي المزاد", category: "services", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 5000 } },
    { id: "display", name: "عرض المقتنيات", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 500, max: 3000 } },
    { id: "bidding_system", name: "نظام المزايدة", category: "technology", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    { id: "payment", name: "نظام الدفع", category: "technology", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 1000 } },
    { id: "refreshments", name: "ضيافة", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 1000, max: 8000 } },
    { id: "photography", name: "تصوير", category: "media", isRequired: false, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
  ]
};

// ==================== 3. يوم تطوعي ====================
export const volunteerDay: EventTemplate = {
  id: "volunteer_day",
  name: "يوم تطوعي",
  nameEn: "Volunteer Day",
  category: "charity",
  subcategory: "تطوع",
  description: "تنظيم يوم تطوعي مجتمعي",
  icon: "HandHeart",
  color: "from-green-500 to-emerald-600",
  estimatedGuests: { min: 20, max: 200 },
  estimatedBudget: { min: 2000, max: 20000 },
  planningDays: 21,
  tasks: [
    { id: "project", name: "تحديد المشروع التطوعي", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "permits", name: "التصاريح (إذا لزم)", category: "permits", isRequired: false, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 500 } },
    { id: "registration", name: "تسجيل المتطوعين", category: "registration", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "training", name: "تدريب المتطوعين", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 500 } },
    { id: "supplies", name: "مستلزمات العمل", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 5000 } },
    { id: "tools", name: "أدوات ومعدات", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 5000 } },
    { id: "safety_gear", name: "معدات السلامة", category: "safety", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 2000 } },
    { id: "tshirts", name: "تيشيرتات موحدة", category: "supplies", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 4000 } },
    { id: "water", name: "مياه", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 500 } },
    { id: "snacks", name: "سناكات", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    { id: "lunch", name: "غداء", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 500, max: 4000 } },
    { id: "first_aid", name: "إسعافات أولية", category: "medical", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 100, max: 300 } },
    { id: "certificates", name: "شهادات للمتطوعين", category: "certificates", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 100, max: 500 } },
    { id: "photography", name: "تصوير", category: "media", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 1500 } },
  ]
};

// ==================== 4. حملة تبرع بالدم ====================
export const bloodDrive: EventTemplate = {
  id: "blood_drive",
  name: "حملة تبرع بالدم",
  nameEn: "Blood Drive",
  category: "charity",
  subcategory: "صحية",
  description: "تنظيم حملة تبرع بالدم",
  icon: "Droplet",
  color: "from-red-500 to-rose-600",
  estimatedGuests: { min: 50, max: 300 },
  estimatedBudget: { min: 3000, max: 15000 },
  planningDays: 21,
  tasks: [
    { id: "hospital_coordination", name: "التنسيق مع المستشفى/بنك الدم", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 3000 } },
    { id: "permits", name: "التصاريح الصحية", category: "permits", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 500 } },
    { id: "medical_team", name: "فريق طبي", category: "medical", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 5000 } },
    { id: "equipment", name: "معدات التبرع", category: "medical", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 } },
    { id: "registration", name: "نظام التسجيل", category: "registration", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 500 } },
    { id: "awareness", name: "مواد توعوية", category: "marketing", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 200, max: 1000 } },
    { id: "waiting_area", name: "منطقة انتظار مريحة", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 1000 } },
    { id: "recovery_area", name: "منطقة استراحة بعد التبرع", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 0, max: 500 } },
    { id: "refreshments", name: "مرطبات للمتبرعين", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 2000 } },
    { id: "snacks", name: "سناكات", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 300, max: 1500 } },
    { id: "certificates", name: "شهادات شكر", category: "certificates", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 100, max: 500 } },
    { id: "gifts", name: "هدايا رمزية", category: "gifts", isRequired: false, priority: 3, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
  ]
};

// ==================== 5. إفطار صائم ====================
export const iftarSaem: EventTemplate = {
  id: "iftar_saem",
  name: "إفطار صائم",
  nameEn: "Iftar for Fasting People",
  category: "charity",
  subcategory: "رمضانية",
  description: "تنظيم إفطار صائم خيري",
  icon: "Utensils",
  color: "from-amber-500 to-yellow-600",
  estimatedGuests: { min: 100, max: 1000 },
  estimatedBudget: { min: 5000, max: 50000 },
  planningDays: 14,
  tasks: [
    { id: "location", name: "اختيار الموقع", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 5000 } },
    { id: "permits", name: "التصاريح", category: "permits", isRequired: true, priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 0, max: 500 } },
    { id: "food_quantity", name: "تحديد كمية الطعام", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 } },
    { id: "catering", name: "تعاقد مع مطعم/مطبخ", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 3000, max: 30000 } },
    { id: "dates_water", name: "تمر وماء", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 500, max: 3000 } },
    { id: "main_meal", name: "الوجبة الرئيسية", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 0 } },
    { id: "drinks", name: "مشروبات", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 500, max: 3000 } },
    { id: "tables_chairs", name: "طاولات وكراسي", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 500, max: 5000 } },
    { id: "shade", name: "مظلات (للخارج)", category: "equipment", isRequired: false, priority: 2, daysBeforeEvent: 2, estimatedCost: { min: 500, max: 3000 } },
    { id: "volunteers", name: "متطوعين للخدمة", category: "volunteers", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 } },
    { id: "disposables", name: "أطباق وأدوات بلاستيكية", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 300, max: 2000 } },
    { id: "cleaning", name: "تنظيف بعد الإفطار", category: "cleaning", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
  ]
};

// ==================== 6. توزيع سلال غذائية ====================
export const foodBaskets: EventTemplate = {
  id: "food_baskets",
  name: "توزيع سلال غذائية",
  nameEn: "Food Basket Distribution",
  category: "charity",
  subcategory: "خيرية",
  description: "تنظيم حملة توزيع سلال غذائية",
  icon: "ShoppingBasket",
  color: "from-green-600 to-teal-600",
  estimatedGuests: { min: 50, max: 500 },
  estimatedBudget: { min: 10000, max: 100000 },
  planningDays: 21,
  tasks: [
    { id: "beneficiaries", name: "تحديد المستفيدين", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "basket_contents", name: "تحديد محتويات السلة", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "suppliers", name: "التعاقد مع الموردين", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "food_items", name: "شراء المواد الغذائية", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 8000, max: 80000 } },
    { id: "baskets", name: "السلال/الأكياس", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 5000 } },
    { id: "storage", name: "مكان تخزين", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 2000 } },
    { id: "packing", name: "تعبئة السلال", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 0 } },
    { id: "volunteers", name: "متطوعين", category: "volunteers", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 500 } },
    { id: "transport", name: "مواصلات للتوزيع", category: "transport", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 5000 } },
    { id: "distribution_plan", name: "خطة التوزيع", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 0 } },
    { id: "documentation", name: "توثيق التوزيع", category: "documentation", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 500 } },
  ]
};

// ==================== 7. كسوة الشتاء ====================
export const winterClothing: EventTemplate = {
  id: "winter_clothing",
  name: "كسوة الشتاء",
  nameEn: "Winter Clothing Drive",
  category: "charity",
  subcategory: "خيرية",
  description: "حملة توزيع ملابس شتوية",
  icon: "Shirt",
  color: "from-blue-600 to-indigo-600",
  estimatedGuests: { min: 50, max: 500 },
  estimatedBudget: { min: 10000, max: 80000 },
  planningDays: 21,
  tasks: [
    { id: "beneficiaries", name: "تحديد المستفيدين", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "sizes_survey", name: "مسح المقاسات", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "clothing_purchase", name: "شراء الملابس", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 8000, max: 60000 } },
    { id: "blankets", name: "بطانيات", category: "supplies", isRequired: false, priority: 2, daysBeforeEvent: 10, estimatedCost: { min: 2000, max: 15000 } },
    { id: "sorting", name: "فرز وتصنيف", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 0, max: 0 } },
    { id: "packaging", name: "تغليف", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1000 } },
    { id: "volunteers", name: "متطوعين", category: "volunteers", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 500 } },
    { id: "distribution_venue", name: "مكان التوزيع", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 2000 } },
    { id: "transport", name: "مواصلات", category: "transport", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 500, max: 3000 } },
    { id: "documentation", name: "توثيق", category: "documentation", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 0, max: 500 } },
  ]
};

// ==================== 8-10: المزيد من القوالب ====================

export const orphanDay: EventTemplate = {
  id: "orphan_day",
  name: "يوم اليتيم",
  nameEn: "Orphan Day",
  category: "charity",
  subcategory: "خيرية",
  description: "تنظيم فعالية ليوم اليتيم",
  icon: "Heart",
  color: "from-pink-500 to-rose-500",
  estimatedGuests: { min: 30, max: 200 },
  estimatedBudget: { min: 5000, max: 30000 },
  planningDays: 21,
  tasks: [
    { id: "orphanage_coordination", name: "التنسيق مع دار الأيتام", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 21, estimatedCost: { min: 0, max: 0 } },
    { id: "venue", name: "حجز المكان", category: "venue", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 1000, max: 10000 } },
    { id: "transport", name: "مواصلات للأطفال", category: "transport", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    { id: "activities", name: "أنشطة ترفيهية", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 1000, max: 8000 } },
    { id: "games", name: "ألعاب", category: "entertainment", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 3000 } },
    { id: "clown", name: "مهرج/منشط", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 2000 } },
    { id: "lunch", name: "غداء", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 1000, max: 6000 } },
    { id: "cake", name: "كيكة", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 1000 } },
    { id: "gifts", name: "هدايا للأطفال", category: "gifts", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1500, max: 10000 } },
    { id: "photography", name: "تصوير", category: "media", isRequired: false, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 2000 } },
  ]
};

export const elderlyVisit: EventTemplate = {
  id: "elderly_visit",
  name: "زيارة دار المسنين",
  nameEn: "Elderly Home Visit",
  category: "charity",
  subcategory: "خيرية",
  description: "تنظيم زيارة لدار المسنين",
  icon: "Users",
  color: "from-purple-500 to-violet-600",
  estimatedGuests: { min: 10, max: 50 },
  estimatedBudget: { min: 2000, max: 10000 },
  planningDays: 14,
  tasks: [
    { id: "coordination", name: "التنسيق مع الدار", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "volunteers", name: "تجهيز المتطوعين", category: "volunteers", isRequired: true, priority: 1, daysBeforeEvent: 7, estimatedCost: { min: 0, max: 0 } },
    { id: "gifts", name: "هدايا للمسنين", category: "gifts", isRequired: true, priority: 1, daysBeforeEvent: 5, estimatedCost: { min: 1000, max: 5000 } },
    { id: "refreshments", name: "ضيافة", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 500, max: 2000 } },
    { id: "entertainment", name: "فقرات ترفيهية", category: "entertainment", isRequired: false, priority: 2, daysBeforeEvent: 5, estimatedCost: { min: 500, max: 2000 } },
    { id: "flowers", name: "زهور", category: "decoration", isRequired: false, priority: 3, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 800 } },
    { id: "photography", name: "تصوير", category: "media", isRequired: false, priority: 3, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 1000 } },
  ]
};

export const cleanupCampaign: EventTemplate = {
  id: "cleanup_campaign",
  name: "حملة نظافة",
  nameEn: "Cleanup Campaign",
  category: "charity",
  subcategory: "بيئية",
  description: "تنظيم حملة نظافة بيئية",
  icon: "Trash2",
  color: "from-green-500 to-lime-500",
  estimatedGuests: { min: 20, max: 200 },
  estimatedBudget: { min: 1000, max: 8000 },
  planningDays: 14,
  tasks: [
    { id: "location", name: "تحديد الموقع", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 14, estimatedCost: { min: 0, max: 0 } },
    { id: "permits", name: "التصاريح", category: "permits", isRequired: true, priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 0, max: 300 } },
    { id: "registration", name: "تسجيل المتطوعين", category: "registration", isRequired: true, priority: 1, daysBeforeEvent: 10, estimatedCost: { min: 0, max: 0 } },
    { id: "trash_bags", name: "أكياس قمامة", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 100, max: 500 } },
    { id: "gloves", name: "قفازات", category: "supplies", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 100, max: 500 } },
    { id: "tools", name: "أدوات تنظيف", category: "equipment", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 200, max: 1000 } },
    { id: "tshirts", name: "تيشيرتات موحدة", category: "supplies", isRequired: false, priority: 2, daysBeforeEvent: 7, estimatedCost: { min: 500, max: 3000 } },
    { id: "water", name: "مياه", category: "drinks", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 100, max: 400 } },
    { id: "snacks", name: "سناكات", category: "food", isRequired: true, priority: 1, daysBeforeEvent: 1, estimatedCost: { min: 200, max: 800 } },
    { id: "first_aid", name: "إسعافات أولية", category: "medical", isRequired: true, priority: 1, daysBeforeEvent: 2, estimatedCost: { min: 50, max: 200 } },
    { id: "waste_disposal", name: "ترتيب التخلص من النفايات", category: "logistics", isRequired: true, priority: 1, daysBeforeEvent: 3, estimatedCost: { min: 0, max: 500 } },
    { id: "photography", name: "تصوير", category: "media", isRequired: false, priority: 2, daysBeforeEvent: 3, estimatedCost: { min: 300, max: 1000 } },
  ]
};

// تصدير جميع القوالب
export const charityTemplates: EventTemplate[] = [
  charityGala,
  charityAuction,
  volunteerDay,
  bloodDrive,
  iftarSaem,
  foodBaskets,
  winterClothing,
  orphanDay,
  elderlyVisit,
  cleanupCampaign,
];
