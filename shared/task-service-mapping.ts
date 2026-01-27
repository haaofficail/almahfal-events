/**
 * خريطة ربط فئات المهام بفئات مقدمي الخدمات والعروض
 * تستخدم للبحث الذكي عن العروض المناسبة لكل مهمة
 */

// خريطة ربط فئات المهام بـ slugs فئات الخدمات في قاعدة البيانات
export const taskToServiceCategoryMapping: Record<string, string[]> = {
  // المكان والقاعات
  venue: ["venues", "hotels", "resorts"],
  
  // الديكور والتصميم
  decor: ["decoration", "event-design", "furniture-rental"],
  
  // الزهور
  flowers: ["florists", "flower-arrangements"],
  
  // الصوت والإضاءة والتقنية
  technical: ["audio-visual", "lighting", "sound-systems", "dj"],
  technology: ["audio-visual", "lighting", "sound-systems"],
  
  // الضيافة والطعام
  catering: ["catering", "restaurants", "food-services"],
  food: ["catering", "restaurants", "food-services", "bakeries"],
  drinks: ["catering", "beverages", "coffee-services"],
  
  // التصوير والتوثيق
  media: ["photography", "videography", "media-production"],
  documentation: ["photography", "videography", "media-production"],
  
  // الترفيه
  entertainment: ["entertainment", "musicians", "performers", "dj"],
  activities: ["entertainment", "activities", "games"],
  
  // التنسيق واللوجستيات
  logistics: ["event-planning", "coordination"],
  coordination: ["event-planning", "coordination", "wedding-planners"],
  
  // النقل والمواصلات
  transport: ["transportation", "car-rental", "limousine"],
  
  // الهدايا والتوزيعات
  gifts: ["gifts", "favors", "souvenirs"],
  
  // العروس والعريس
  bride: ["bridal", "makeup", "hair-styling", "dress-rental"],
  groom: ["menswear", "suits", "grooming"],
  
  // المستندات والإجراءات
  legal: ["legal-services", "documentation"],
  permits: ["permits", "licensing"],
  
  // الشعائر الدينية
  religious: ["religious-services", "imams"],
  
  // المستلزمات والمعدات
  supplies: ["event-supplies", "rentals"],
  equipment: ["equipment-rental", "tent-rental", "furniture-rental"],
  
  // السلامة والأمن
  safety: ["safety", "first-aid", "security"],
  security: ["security", "guards"],
  medical: ["medical", "first-aid", "ambulance"],
  
  // التسويق والطباعة
  marketing: ["marketing", "advertising", "social-media"],
  printing: ["printing", "invitations", "stationery"],
  signage: ["signage", "banners", "printing"],
  
  // الجوائز والشهادات
  awards: ["awards", "trophies", "gifts"],
  certificates: ["printing", "certificates"],
  
  // التنظيف
  cleaning: ["cleaning", "housekeeping"],
  
  // التأمين
  insurance: ["insurance"],
  
  // المتطوعين والتسجيل
  volunteers: ["staffing", "event-staff"],
  registration: ["registration", "event-management"],
  
  // المتحدثين والرعاة
  speakers: ["speakers", "trainers", "consultants"],
  sponsors: ["sponsorship", "marketing"],
  
  // البرنامج والمتابعة
  program: ["event-planning", "mc-services"],
  followup: ["event-planning", "coordination"],
  
  // الخريج (للتخرج)
  graduate: ["photography", "gifts", "decoration"],
};

// الفئات الرئيسية المتاحة في السوق (من قاعدة البيانات)
export const availableServiceCategories = [
  { slug: "venues", nameAr: "القاعات والأماكن" },
  { slug: "catering", nameAr: "الضيافة والتموين" },
  { slug: "photography", nameAr: "التصوير" },
  { slug: "videography", nameAr: "الفيديو" },
  { slug: "decoration", nameAr: "الديكور" },
  { slug: "florists", nameAr: "الزهور" },
  { slug: "entertainment", nameAr: "الترفيه" },
  { slug: "audio-visual", nameAr: "الصوت والإضاءة" },
  { slug: "transportation", nameAr: "النقل" },
  { slug: "event-planning", nameAr: "تنظيم الفعاليات" },
  { slug: "bridal", nameAr: "العروس" },
  { slug: "gifts", nameAr: "الهدايا" },
  { slug: "printing", nameAr: "الطباعة" },
  { slug: "equipment-rental", nameAr: "تأجير المعدات" },
];

/**
 * الحصول على فئات الخدمات المناسبة لفئة مهمة معينة
 */
export function getServiceCategoriesForTask(taskCategory: string): string[] {
  const categories = taskToServiceCategoryMapping[taskCategory];
  if (categories && categories.length > 0) {
    return categories;
  }
  // إذا لم يتم العثور على تطابق، نرجع فئات عامة
  return ["event-planning", "event-supplies"];
}

/**
 * التحقق مما إذا كانت المهمة قابلة للربط بمقدم خدمة
 */
export function isTaskLinkableToService(taskCategory: string): boolean {
  return taskCategory in taskToServiceCategoryMapping;
}

/**
 * الحصول على اسم الفئة بالعربية
 */
export function getServiceCategoryNameAr(slug: string): string {
  const category = availableServiceCategories.find(c => c.slug === slug);
  return category?.nameAr || slug;
}
