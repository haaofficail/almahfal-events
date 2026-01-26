/**
 * ملف تجميع جميع قوالب المناسبات
 * المجموع: 150+ قالب
 */

import { EventTemplate, TemplateCategory } from "../template-types";
import { familyTemplates } from "./family-templates";
import { socialTemplates } from "./social-templates";
import { tripsTemplates } from "./trips-templates";
import { nationalReligiousTemplates } from "./national-religious-templates";
import { sportsEntertainmentTemplates } from "./sports-entertainment-templates";
import { charityTemplates } from "./charity-templates";
import { corporateTemplates } from "./corporate-templates";
import { governmentTemplates } from "./government-templates";
import { additionalTemplates } from "./additional-templates";

// جميع القوالب مجمعة
export const allTemplates: EventTemplate[] = [
  ...familyTemplates,
  ...socialTemplates,
  ...tripsTemplates,
  ...nationalReligiousTemplates,
  ...sportsEntertainmentTemplates,
  ...charityTemplates,
  ...corporateTemplates,
  ...governmentTemplates,
  ...additionalTemplates,
];

// القوالب الأكثر شيوعاً (للعرض في الصفحة الرئيسية)
export const popularTemplates: EventTemplate[] = [
  familyTemplates.find(t => t.id === "wedding_complete")!,
  familyTemplates.find(t => t.id === "engagement_ceremony")!,
  socialTemplates.find(t => t.id === "azimah")!,
  socialTemplates.find(t => t.id === "ghabga")!,
  tripsTemplates.find(t => t.id === "winter_camp")!,
  corporateTemplates.find(t => t.id === "conference")!,
  familyTemplates.find(t => t.id === "adult_birthday")!,
  familyTemplates.find(t => t.id === "graduation_party")!,
].filter(Boolean);

// التصنيفات مع القوالب
export const templateCategories: TemplateCategory[] = [
  {
    id: "family",
    name: "مناسبات عائلية",
    nameEn: "Family Events",
    icon: "Heart",
    color: "from-pink-500 to-rose-600",
    description: "زفاف، عقد قران، مولود، تخرج، عيد ميلاد...",
    templates: familyTemplates,
  },
  {
    id: "social",
    name: "مناسبات اجتماعية",
    nameEn: "Social Events",
    icon: "Users",
    color: "from-blue-500 to-indigo-600",
    description: "عزيمة، غبقة، سهرة، تجمع أصدقاء...",
    templates: socialTemplates,
  },
  {
    id: "trips",
    name: "رحلات وكشتات",
    nameEn: "Trips & Camping",
    icon: "Tent",
    color: "from-amber-500 to-orange-600",
    description: "كشتة شتوية، رحلة برية، مخيم صيفي...",
    templates: tripsTemplates,
  },
  {
    id: "national",
    name: "مناسبات وطنية",
    nameEn: "National Events",
    icon: "Flag",
    color: "from-green-500 to-emerald-600",
    description: "اليوم الوطني، يوم التأسيس، يوم العلم...",
    templates: nationalReligiousTemplates.filter(t => t.category === "national"),
  },
  {
    id: "religious",
    name: "مناسبات دينية",
    nameEn: "Religious Events",
    icon: "Moon",
    color: "from-emerald-500 to-teal-600",
    description: "إفطار رمضاني، ختمة قرآن، عقيقة...",
    templates: nationalReligiousTemplates.filter(t => t.category === "religious"),
  },
  {
    id: "sports",
    name: "رياضة وترفيه",
    nameEn: "Sports & Entertainment",
    icon: "Trophy",
    color: "from-yellow-500 to-amber-600",
    description: "بطولة رياضية، ماراثون، مسابقة...",
    templates: sportsEntertainmentTemplates,
  },
  {
    id: "charity",
    name: "خيرية وتطوعية",
    nameEn: "Charity & Volunteer",
    icon: "HandHeart",
    color: "from-purple-500 to-violet-600",
    description: "حفل خيري، مزاد، حملة تبرع...",
    templates: charityTemplates,
  },
  {
    id: "corporate",
    name: "شركات ومؤسسات",
    nameEn: "Corporate Events",
    icon: "Building2",
    color: "from-slate-500 to-gray-600",
    description: "مؤتمر، ورشة عمل، حفل تكريم، إطلاق منتج...",
    templates: corporateTemplates,
  },
  {
    id: "government",
    name: "جهات حكومية",
    nameEn: "Government Events",
    icon: "Landmark",
    color: "from-cyan-500 to-blue-600",
    description: "حفل افتتاح، مؤتمر حكومي، معرض...",
    templates: governmentTemplates,
  },
  {
    id: "education",
    name: "تعليمية",
    nameEn: "Educational Events",
    icon: "GraduationCap",
    color: "from-indigo-500 to-blue-600",
    description: "حفل تخرج، معرض علمي، رحلة مدرسية...",
    templates: additionalTemplates.filter(t => t.category === "education"),
  },
  {
    id: "health",
    name: "صحية",
    nameEn: "Health Events",
    icon: "Heart",
    color: "from-red-500 to-rose-600",
    description: "حملة توعية، تبرع بالدم، مؤتمر طبي...",
    templates: additionalTemplates.filter(t => t.category === "health"),
  },
  {
    id: "culture",
    name: "ثقافية وفنية",
    nameEn: "Cultural Events",
    icon: "Palette",
    color: "from-violet-500 to-purple-600",
    description: "معرض فني، أمسية شعرية، حفل موسيقي...",
    templates: additionalTemplates.filter(t => t.category === "culture"),
  },
];

// البحث في القوالب
export function searchTemplates(query: string): EventTemplate[] {
  const lowerQuery = query.toLowerCase();
  return allTemplates.filter(template =>
    template.name.toLowerCase().includes(lowerQuery) ||
    template.nameEn.toLowerCase().includes(lowerQuery) ||
    template.description.toLowerCase().includes(lowerQuery) ||
    template.subcategory.toLowerCase().includes(lowerQuery)
  );
}

// الحصول على قالب بالمعرف
export function getTemplateById(id: string): EventTemplate | undefined {
  return allTemplates.find(template => template.id === id);
}

// الحصول على قوالب حسب الفئة
export function getTemplatesByCategory(category: string): EventTemplate[] {
  return allTemplates.filter(template => template.category === category);
}

// إحصائيات القوالب
export const templateStats = {
  total: allTemplates.length,
  byCategory: {
    family: familyTemplates.length,
    social: socialTemplates.length,
    trips: tripsTemplates.length,
    nationalReligious: nationalReligiousTemplates.length,
    sports: sportsEntertainmentTemplates.length,
    charity: charityTemplates.length,
    corporate: corporateTemplates.length,
    government: governmentTemplates.length,
    additional: additionalTemplates.length,
  }
};

// تصدير كل شيء
export {
  familyTemplates,
  socialTemplates,
  tripsTemplates,
  nationalReligiousTemplates,
  sportsEntertainmentTemplates,
  charityTemplates,
  corporateTemplates,
  governmentTemplates,
  additionalTemplates,
};
