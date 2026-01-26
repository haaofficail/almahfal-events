/**
 * أنواع قوالب المناسبات
 */

export interface TemplateTask {
  id: string;
  name: string;
  category: string;
  isRequired: boolean;
  priority: 1 | 2 | 3; // 1 = أساسي، 2 = مهم، 3 = اختياري
  daysBeforeEvent: number;
  estimatedCost: {
    min: number;
    max: number;
  };
  notes?: string;
  dependencies?: string[]; // معرفات المهام التي يجب إكمالها أولاً
}

export interface EventTemplate {
  id: string;
  name: string;
  nameEn: string;
  category: "family" | "social" | "trips" | "national" | "religious" | "sports" | "charity" | "corporate" | "government" | "education" | "health" | "culture" | "automotive" | "fashion" | "pets";
  subcategory: string;
  description: string;
  icon: string;
  color: string;
  estimatedGuests: {
    min: number;
    max: number;
  };
  estimatedBudget: {
    min: number;
    max: number;
  };
  planningDays: number; // عدد الأيام المقترحة للتخطيط
  tasks: TemplateTask[];
  tips?: string[];
  checklist?: string[];
}

export interface TemplateCategory {
  id: string;
  name: string;
  nameEn: string;
  icon: string;
  color: string;
  description: string;
  templates: EventTemplate[];
}

// تصنيفات المهام
export const taskCategories = {
  venue: "المكان",
  decor: "الديكور",
  flowers: "الزهور",
  technical: "الصوت والإضاءة",
  catering: "الضيافة والطعام",
  media: "التصوير والتوثيق",
  entertainment: "الترفيه",
  logistics: "التنسيق واللوجستيات",
  transport: "النقل والمواصلات",
  gifts: "الهدايا والتوزيعات",
  bride: "العروس",
  groom: "العريس",
  coordination: "إدارة الحفل",
  legal: "المستندات والإجراءات",
  religious: "الشعائر الدينية",
  program: "البرنامج",
  supplies: "المستلزمات",
  graduate: "الخريج",
  safety: "السلامة",
  activities: "الأنشطة",
  equipment: "المعدات",
  food: "الطعام",
  drinks: "المشروبات",
  marketing: "التسويق",
  registration: "التسجيل",
  speakers: "المتحدثين",
  sponsors: "الرعاة",
  volunteers: "المتطوعين",
  medical: "الطبي",
  security: "الأمن",
  cleaning: "النظافة",
  permits: "التصاريح",
  insurance: "التأمين",
  technology: "التقنية",
  printing: "الطباعة",
  signage: "اللافتات",
  awards: "الجوائز",
  certificates: "الشهادات",
  documentation: "التوثيق",
  followup: "المتابعة",
} as const;

export type TaskCategory = keyof typeof taskCategories;
