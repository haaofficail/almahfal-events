/**
 * نظام الحسابات الديناميكي الموحد - منصة محفل
 * 
 * المبدأ الأساسي: مستشار ذكي وليس فرض
 * - اقتراحات ذكية
 * - مرونة كاملة
 * - حسابات ديناميكية
 * - تكامل مع السوق
 */

export type CostSource = 
  | "offer"        // من عرض محجوز (أعلى أولوية)
  | "custom"       // تكلفة مخصصة من المستخدم
  | "suggested"    // تكلفة مقترحة من النظام
  | "template";    // تكلفة افتراضية من القالب

export interface Task {
  id: string;
  name: string;
  category: string;
  cost: number;
  costSource: CostSource;
  offerId?: string;
  offerName?: string;
  isOptional: boolean;
  isCustom: boolean;
  guestDependent: boolean;  // هل التكلفة تعتمد على عدد الضيوف؟
  costPerGuest?: number;     // التكلفة لكل ضيف (إذا كانت تعتمد على العدد)
  notes?: string;
}

export interface BudgetBreakdown {
  totalCost: number;
  totalBudget: number;
  remaining: number;
  percentage: number;
  tasks: Task[];
  categoryCosts: Record<string, number>;
}

/**
 * حساب تكلفة مهمة واحدة حسب عدد الضيوف
 */
export function calculateTaskCost(task: Task, guestCount: number): number {
  // إذا كانت التكلفة من عرض محجوز، نستخدمها مباشرة
  if (task.costSource === "offer") {
    return task.cost;
  }

  // إذا كانت التكلفة مخصصة من المستخدم، نستخدمها مباشرة
  if (task.costSource === "custom") {
    return task.cost;
  }

  // إذا كانت التكلفة تعتمد على عدد الضيوف
  if (task.guestDependent && task.costPerGuest) {
    return task.costPerGuest * guestCount;
  }

  // التكلفة الثابتة
  return task.cost;
}

/**
 * حساب التكلفة الإجمالية لجميع المهام
 */
export function calculateTotalCost(tasks: Task[], guestCount: number): number {
  return tasks.reduce((total, task) => {
    return total + calculateTaskCost(task, guestCount);
  }, 0);
}

/**
 * حساب تفاصيل الميزانية
 */
export function calculateBudgetBreakdown(
  tasks: Task[], 
  guestCount: number, 
  budget: number
): BudgetBreakdown {
  const totalCost = calculateTotalCost(tasks, guestCount);
  const remaining = budget - totalCost;
  const percentage = budget > 0 ? (totalCost / budget) * 100 : 0;

  // حساب التكلفة لكل فئة
  const categoryCosts: Record<string, number> = {};
  tasks.forEach(task => {
    const cost = calculateTaskCost(task, guestCount);
    categoryCosts[task.category] = (categoryCosts[task.category] || 0) + cost;
  });

  return {
    totalCost,
    totalBudget: budget,
    remaining,
    percentage,
    tasks,
    categoryCosts
  };
}

/**
 * تحديث تكلفة مهمة
 */
export function updateTaskCost(
  task: Task, 
  newCost: number, 
  source: CostSource = "custom"
): Task {
  return {
    ...task,
    cost: newCost,
    costSource: source
  };
}

/**
 * ربط مهمة بعرض من السوق
 */
export function linkTaskToOffer(
  task: Task, 
  offerId: string, 
  offerName: string, 
  offerPrice: number
): Task {
  return {
    ...task,
    cost: offerPrice,
    costSource: "offer",
    offerId,
    offerName
  };
}

/**
 * إلغاء ربط مهمة بعرض
 */
export function unlinkTaskFromOffer(task: Task, fallbackCost: number): Task {
  return {
    ...task,
    cost: fallbackCost,
    costSource: "suggested",
    offerId: undefined,
    offerName: undefined
  };
}

/**
 * حساب التكلفة المقترحة حسب عدد الضيوف
 * (يمكن تخصيصها حسب نوع المهمة)
 */
export function suggestCost(
  category: string, 
  guestCount: number, 
  eventType: string = "wedding"
): number {
  // معاملات التكلفة لكل فئة (ريال سعودي لكل ضيف)
  const costFactors: Record<string, { perGuest: number; base: number; guestDependent: boolean }> = {
    // فئات تعتمد على عدد الضيوف
    venue: { perGuest: 150, base: 5000, guestDependent: true },
    catering: { perGuest: 80, base: 2000, guestDependent: true },
    beverages: { perGuest: 20, base: 500, guestDependent: true },
    seating: { perGuest: 50, base: 1000, guestDependent: true },
    gifts: { perGuest: 30, base: 500, guestDependent: true },
    
    // فئات ثابتة (لا تعتمد على عدد الضيوف)
    decoration: { perGuest: 0, base: 8000, guestDependent: false },
    flowers: { perGuest: 0, base: 5000, guestDependent: false },
    lighting: { perGuest: 0, base: 6000, guestDependent: false },
    sound: { perGuest: 0, base: 4000, guestDependent: false },
    photography: { perGuest: 0, base: 7000, guestDependent: false },
    videography: { perGuest: 0, base: 6000, guestDependent: false },
    entertainment: { perGuest: 0, base: 5000, guestDependent: false },
    transportation: { perGuest: 0, base: 3000, guestDependent: false },
    permits: { perGuest: 0, base: 2000, guestDependent: false },
    equipment: { perGuest: 0, base: 3000, guestDependent: false },
    supplies: { perGuest: 0, base: 2000, guestDependent: false },
    volunteers: { perGuest: 0, base: 1000, guestDependent: false },
    documentation: { perGuest: 0, base: 2000, guestDependent: false },
  };

  const factor = costFactors[category] || { perGuest: 50, base: 1000, guestDependent: true };

  if (factor.guestDependent) {
    return factor.base + (factor.perGuest * guestCount);
  }

  return factor.base;
}

/**
 * حساب نطاق التكلفة (من - إلى)
 */
export function calculateCostRange(
  category: string, 
  guestCount: number, 
  eventType: string = "wedding"
): { min: number; max: number; average: number } {
  const baseCost = suggestCost(category, guestCount, eventType);
  
  // نطاق ±30% من التكلفة الأساسية
  const min = Math.round(baseCost * 0.7);
  const max = Math.round(baseCost * 1.3);
  const average = baseCost;

  return { min, max, average };
}

/**
 * توزيع الميزانية الذكي على الفئات
 */
export function distributeBudget(
  budget: number, 
  selectedCategories: string[], 
  guestCount: number,
  isPeakSeason: boolean = false
): Record<string, number> {
  // نسب التوزيع الافتراضية
  const defaultDistribution: Record<string, number> = {
    venue: 0.25,           // 25% المكان
    catering: 0.20,        // 20% الضيافة
    decoration: 0.15,      // 15% الديكور
    photography: 0.10,     // 10% التصوير
    flowers: 0.08,         // 8% الزهور
    sound: 0.07,           // 7% الصوت
    lighting: 0.05,        // 5% الإضاءة
    entertainment: 0.05,   // 5% الترفيه
    transportation: 0.03,  // 3% النقل
    beverages: 0.02,       // 2% المشروبات
  };

  // زيادة 25% في موسم الذروة
  const seasonMultiplier = isPeakSeason ? 1.25 : 1.0;

  // حساب مجموع النسب للفئات المختارة
  const totalRatio = selectedCategories.reduce((sum, category) => {
    return sum + (defaultDistribution[category] || 0.05);
  }, 0);

  // توزيع الميزانية
  const distribution: Record<string, number> = {};
  selectedCategories.forEach(category => {
    const ratio = defaultDistribution[category] || 0.05;
    const normalizedRatio = ratio / totalRatio;
    distribution[category] = Math.round(budget * normalizedRatio * seasonMultiplier);
  });

  return distribution;
}

/**
 * الحصول على وصف مصدر التكلفة
 */
export function getCostSourceLabel(source: CostSource, offerName?: string): string {
  switch (source) {
    case "offer":
      return offerName ? `من عرض: ${offerName}` : "من عرض محجوز";
    case "custom":
      return "تكلفة مخصصة";
    case "suggested":
      return "تكلفة مقترحة (قابلة للتعديل)";
    case "template":
      return "تكلفة افتراضية من القالب";
    default:
      return "تكلفة";
  }
}

/**
 * تحديد مستوى الميزانية
 */
export function getBudgetLevel(
  totalCost: number, 
  guestCount: number, 
  eventType: string = "wedding"
): {
  level: "very_low" | "low" | "moderate" | "good" | "luxury";
  label: string;
  color: string;
} {
  const costPerGuest = totalCost / guestCount;

  // معايير التقييم (ريال سعودي لكل ضيف)
  if (costPerGuest < 200) {
    return {
      level: "very_low",
      label: "محدودة جداً",
      color: "text-red-500"
    };
  } else if (costPerGuest < 350) {
    return {
      level: "low",
      label: "اقتصادية",
      color: "text-amber-500"
    };
  } else if (costPerGuest < 500) {
    return {
      level: "moderate",
      label: "متوازنة",
      color: "text-blue-500"
    };
  } else if (costPerGuest < 700) {
    return {
      level: "good",
      label: "مميزة",
      color: "text-green-500"
    };
  } else {
    return {
      level: "luxury",
      label: "فاخرة",
      color: "text-purple-500"
    };
  }
}

/**
 * تصدير جميع الوظائف
 */
export const CostCalculator = {
  calculateTaskCost,
  calculateTotalCost,
  calculateBudgetBreakdown,
  updateTaskCost,
  linkTaskToOffer,
  unlinkTaskFromOffer,
  suggestCost,
  calculateCostRange,
  distributeBudget,
  getCostSourceLabel,
  getBudgetLevel
};

export default CostCalculator;
