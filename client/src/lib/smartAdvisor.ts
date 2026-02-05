/**
 * المستشار الذكي - منصة محفل
 * 
 * المبدأ الأساسي: اقتراحات ذكية وليس فرض
 * - نصائح ديناميكية حسب السياق
 * - اقتراحات توفير وترقية
 * - ربط ذكي مع السوق
 * - مرونة كاملة
 */

import type { Task, BudgetBreakdown } from "./costCalculator";
import { calculateTaskCost, getBudgetLevel } from "./costCalculator";

export type SuggestionType = 
  | "save_money"      // اقتراحات توفير
  | "upgrade"         // اقتراحات ترقية
  | "market_offer"    // عروض من السوق
  | "missing_task"    // مهام مفقودة
  | "optimization"    // تحسين التوزيع
  | "warning";        // تحذيرات

export interface Suggestion {
  id: string;
  type: SuggestionType;
  title: string;
  description: string;
  impact: {
    cost: number;        // التأثير على التكلفة (+ أو -)
    percentage: number;  // النسبة المئوية
  };
  action?: {
    label: string;
    taskId?: string;
    offerId?: string;
    value?: any;
  };
  priority: "high" | "medium" | "low";
  icon: string;
  color: string;
}

export interface MarketPriceData {
  category: string;
  averagePrice: number;
  minPrice: number;
  maxPrice: number;
  sampleSize: number;  // عدد العروض المستخدمة في الحساب
  lastUpdated: Date;
}

export type PriceComparison = 
  | "realistic"      // السعر واقعي
  | "below_market"   // أقل من السوق
  | "above_market"   // أعلى من السوق
  | "no_data";       // لا توجد بيانات

export interface TaskPriceAnalysis {
  taskId: string;
  taskName: string;
  currentCost: number;
  marketData?: MarketPriceData;
  comparison: PriceComparison;
  advice: string;
  suggestion?: string;
  availableOffersCount: number;
}

/**
 * توليد اقتراحات ذكية حسب السياق
 */
export function generateSuggestions(
  breakdown: BudgetBreakdown,
  guestCount: number,
  eventType: string = "wedding",
  availableOffers: any[] = []
): Suggestion[] {
  const suggestions: Suggestion[] = [];

  // 1. اقتراحات التوفير (إذا تجاوزت الميزانية)
  if (breakdown.remaining < 0) {
    suggestions.push(...generateSavingSuggestions(breakdown, guestCount));
  }

  // 2. اقتراحات الترقية (إذا كان هناك مبلغ متبقي)
  if (breakdown.remaining > 0) {
    suggestions.push(...generateUpgradeSuggestions(breakdown, guestCount));
  }

  // 3. اقتراحات العروض من السوق
  if (availableOffers.length > 0) {
    suggestions.push(...generateMarketOfferSuggestions(breakdown.tasks, availableOffers));
  }

  // 4. اقتراحات المهام المفقودة
  suggestions.push(...generateMissingTaskSuggestions(breakdown.tasks, eventType));

  // 5. اقتراحات التحسين
  suggestions.push(...generateOptimizationSuggestions(breakdown, guestCount));

  // 6. التحذيرات
  suggestions.push(...generateWarnings(breakdown, guestCount));

  // ترتيب حسب الأولوية
  return suggestions.sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
}

/**
 * اقتراحات التوفير
 */
function generateSavingSuggestions(
  breakdown: BudgetBreakdown,
  guestCount: number
): Suggestion[] {
  const suggestions: Suggestion[] = [];
  const deficit = Math.abs(breakdown.remaining);

  // 1. اقتراح حذف المهام الاختيارية
  const optionalTasks = breakdown.tasks
    .filter(t => t.isOptional)
    .sort((a, b) => calculateTaskCost(b, guestCount) - calculateTaskCost(a, guestCount));

  optionalTasks.forEach(task => {
    const taskCost = calculateTaskCost(task, guestCount);
    if (taskCost > 0) {
      suggestions.push({
        id: `save-remove-${task.id}`,
        type: "save_money",
        title: `احذف "${task.name}" لتوفير ${taskCost.toLocaleString()} ريال`,
        description: `هذه المهمة اختيارية ويمكن الاستغناء عنها لتقليل التكلفة`,
        impact: {
          cost: -taskCost,
          percentage: (taskCost / breakdown.totalCost) * 100
        },
        action: {
          label: "حذف المهمة",
          taskId: task.id
        },
        priority: taskCost >= deficit * 0.5 ? "high" : "medium",
        icon: "Trash2",
        color: "text-red-500"
      });
    }
  });

  // 2. اقتراح تقليل عدد الضيوف
  if (guestCount > 50) {
    const reducedGuests = Math.ceil(guestCount * 0.8); // تقليل 20%
    const guestDependentTasks = breakdown.tasks.filter(t => t.guestDependent);
    const savings = guestDependentTasks.reduce((sum, task) => {
      const currentCost = calculateTaskCost(task, guestCount);
      const newCost = calculateTaskCost(task, reducedGuests);
      return sum + (currentCost - newCost);
    }, 0);

    if (savings > 0) {
      suggestions.push({
        id: "save-reduce-guests",
        type: "save_money",
        title: `قلّل عدد الضيوف إلى ${reducedGuests} لتوفير ${savings.toLocaleString()} ريال`,
        description: `تقليل عدد الضيوف بنسبة 20% سيوفر لك مبلغ كبير من التكاليف`,
        impact: {
          cost: -savings,
          percentage: (savings / breakdown.totalCost) * 100
        },
        action: {
          label: "تقليل عدد الضيوف",
          value: reducedGuests
        },
        priority: savings >= deficit * 0.7 ? "high" : "medium",
        icon: "Users",
        color: "text-amber-500"
      });
    }
  }

  return suggestions;
}

/**
 * اقتراحات الترقية
 */
function generateUpgradeSuggestions(
  breakdown: BudgetBreakdown,
  guestCount: number
): Suggestion[] {
  const suggestions: Suggestion[] = [];
  const surplus = breakdown.remaining;

  // الفئات التي يمكن ترقيتها
  const upgradableCategories = [
    { category: "venue", label: "المكان", upgrade: 0.3 },
    { category: "catering", label: "الضيافة", upgrade: 0.25 },
    { category: "decoration", label: "الديكور", upgrade: 0.35 },
    { category: "photography", label: "التصوير", upgrade: 0.4 },
    { category: "entertainment", label: "الترفيه", upgrade: 0.5 }
  ];

  upgradableCategories.forEach(({ category, label, upgrade }) => {
    const categoryTasks = breakdown.tasks.filter(t => t.category === category);
    if (categoryTasks.length > 0) {
      const currentCost = breakdown.categoryCosts[category] || 0;
      const upgradeCost = Math.round(currentCost * upgrade);

      if (upgradeCost <= surplus && upgradeCost > 0) {
        suggestions.push({
          id: `upgrade-${category}`,
          type: "upgrade",
          title: `لديك ${surplus.toLocaleString()} ريال متبقي، يمكنك ترقية ${label}`,
          description: `بإضافة ${upgradeCost.toLocaleString()} ريال يمكنك الحصول على خيارات أفضل لـ${label}`,
          impact: {
            cost: upgradeCost,
            percentage: (upgradeCost / breakdown.totalBudget) * 100
          },
          action: {
            label: `ترقية ${label}`,
            value: category
          },
          priority: upgradeCost <= surplus * 0.5 ? "high" : "low",
          icon: "TrendingUp",
          color: "text-green-500"
        });
      }
    }
  });

  return suggestions;
}

/**
 * اقتراحات العروض من السوق
 */
function generateMarketOfferSuggestions(
  tasks: Task[],
  availableOffers: any[]
): Suggestion[] {
  const suggestions: Suggestion[] = [];

  // المهام التي ليست مربوطة بعروض
  const unlinkedTasks = tasks.filter(t => !t.offerId);

  unlinkedTasks.forEach(task => {
    // البحث عن عروض مناسبة لهذه المهمة
    const matchingOffers = availableOffers.filter(
      offer => offer.category === task.category && offer.isActive
    );

    if (matchingOffers.length > 0) {
      // اختيار أفضل عرض (أقل سعر أو أعلى تقييم)
      const bestOffer = matchingOffers.sort((a, b) => {
        // إذا كان العرض أرخص من التكلفة الحالية، أعطه أولوية
        const aSaving = task.cost - a.price;
        const bSaving = task.cost - b.price;
        if (aSaving > 0 && bSaving <= 0) return -1;
        if (bSaving > 0 && aSaving <= 0) return 1;
        // إذا كلاهما يوفر أو لا يوفر، اختر حسب التقييم
        return (b.rating || 0) - (a.rating || 0);
      })[0];

      const saving = task.cost - bestOffer.price;
      const isSaving = saving > 0;

      suggestions.push({
        id: `offer-${task.id}-${bestOffer.id}`,
        type: "market_offer",
        title: isSaving 
          ? `وفّر ${saving.toLocaleString()} ريال على "${task.name}"`
          : `يوجد ${matchingOffers.length} عروض متاحة لـ"${task.name}"`,
        description: `${bestOffer.businessName} يقدم عرض بسعر ${bestOffer.price.toLocaleString()} ريال${bestOffer.rating ? ` (تقييم ${bestOffer.rating}/5)` : ""}`,
        impact: {
          cost: bestOffer.price - task.cost,
          percentage: ((bestOffer.price - task.cost) / task.cost) * 100
        },
        action: {
          label: "عرض التفاصيل",
          taskId: task.id,
          offerId: bestOffer.id
        },
        priority: isSaving ? "high" : "medium",
        icon: "ShoppingBag",
        color: isSaving ? "text-green-500" : "text-blue-500"
      });
    }
  });

  return suggestions;
}

/**
 * اقتراحات المهام المفقودة
 */
function generateMissingTaskSuggestions(
  tasks: Task[],
  eventType: string
): Suggestion[] {
  const suggestions: Suggestion[] = [];

  // المهام الأساسية لكل نوع مناسبة
  const essentialTasks: Record<string, string[]> = {
    wedding: ["venue", "catering", "photography", "decoration", "sound"],
    birthday: ["venue", "catering", "decoration", "entertainment"],
    conference: ["venue", "sound", "equipment", "catering", "documentation"],
    graduation: ["venue", "photography", "catering", "decoration"],
    corporate: ["venue", "catering", "sound", "equipment", "documentation"]
  };

  const required = essentialTasks[eventType] || essentialTasks.wedding;
  const existingCategories = new Set(tasks.map(t => t.category));

  required.forEach(category => {
    if (!existingCategories.has(category)) {
      const categoryLabels: Record<string, string> = {
        venue: "المكان",
        catering: "الضيافة",
        photography: "التصوير",
        decoration: "الديكور",
        sound: "الصوت",
        entertainment: "الترفيه",
        equipment: "المعدات",
        documentation: "التوثيق"
      };

      suggestions.push({
        id: `missing-${category}`,
        type: "missing_task",
        title: `لم تضف "${categoryLabels[category]}" بعد`,
        description: `هذه المهمة أساسية لنجاح المناسبة، ننصح بإضافتها`,
        impact: {
          cost: 0,
          percentage: 0
        },
        action: {
          label: "إضافة المهمة",
          value: category
        },
        priority: "medium",
        icon: "AlertCircle",
        color: "text-amber-500"
      });
    }
  });

  return suggestions;
}

/**
 * اقتراحات التحسين
 */
function generateOptimizationSuggestions(
  breakdown: BudgetBreakdown,
  guestCount: number
): Suggestion[] {
  const suggestions: Suggestion[] = [];

  // 1. التحقق من التوازن بين الفئات
  const totalCost = breakdown.totalCost;
  Object.entries(breakdown.categoryCosts).forEach(([category, cost]) => {
    const percentage = (cost / totalCost) * 100;

    // إذا كانت فئة واحدة تستهلك أكثر من 40% من الميزانية
    if (percentage > 40) {
      const categoryLabels: Record<string, string> = {
        venue: "المكان",
        catering: "الضيافة",
        decoration: "الديكور",
        photography: "التصوير"
      };

      suggestions.push({
        id: `optimize-${category}`,
        type: "optimization",
        title: `${categoryLabels[category] || category} يستهلك ${percentage.toFixed(0)}% من الميزانية`,
        description: `قد ترغب في إعادة توزيع الميزانية لتحقيق توازن أفضل`,
        impact: {
          cost: 0,
          percentage: percentage
        },
        priority: "low",
        icon: "PieChart",
        color: "text-blue-500"
      });
    }
  });

  // 2. التحقق من عدد الضيوف
  const budgetLevel = getBudgetLevel(totalCost, guestCount);
  if (budgetLevel.level === "very_low") {
    suggestions.push({
      id: "optimize-budget-low",
      type: "optimization",
      title: "الميزانية محدودة جداً",
      description: `بميزانية ${(totalCost / guestCount).toFixed(0)} ريال لكل ضيف، قد تواجه صعوبة في تنفيذ المناسبة بالجودة المطلوبة`,
      impact: {
        cost: 0,
        percentage: 0
      },
      priority: "high",
      icon: "AlertTriangle",
      color: "text-red-500"
    });
  }

  return suggestions;
}

/**
 * التحذيرات
 */
function generateWarnings(
  breakdown: BudgetBreakdown,
  guestCount: number
): Suggestion[] {
  const suggestions: Suggestion[] = [];

  // 1. تحذير من تجاوز الميزانية بشكل كبير
  if (breakdown.remaining < 0 && Math.abs(breakdown.remaining) > breakdown.totalBudget * 0.2) {
    suggestions.push({
      id: "warning-over-budget",
      type: "warning",
      title: "⚠️ تجاوزت الميزانية بنسبة كبيرة",
      description: `أنت تجاوزت الميزانية بمبلغ ${Math.abs(breakdown.remaining).toLocaleString()} ريال (${breakdown.percentage.toFixed(0)}%)`,
      impact: {
        cost: breakdown.remaining,
        percentage: breakdown.percentage - 100
      },
      priority: "high",
      icon: "AlertTriangle",
      color: "text-red-500"
    });
  }

  // 2. تحذير من قلة عدد المهام
  if (breakdown.tasks.length < 3) {
    suggestions.push({
      id: "warning-few-tasks",
      type: "warning",
      title: "عدد المهام قليل جداً",
      description: `لديك ${breakdown.tasks.length} مهام فقط، قد تحتاج لإضافة المزيد لتغطية جميع جوانب المناسبة`,
      impact: {
        cost: 0,
        percentage: 0
      },
      priority: "medium",
      icon: "AlertCircle",
      color: "text-amber-500"
    });
  }

  return suggestions;
}

/**
 * تصفية الاقتراحات حسب النوع
 */
export function filterSuggestionsByType(
  suggestions: Suggestion[],
  type: SuggestionType
): Suggestion[] {
  return suggestions.filter(s => s.type === type);
}

/**
 * الحصول على أهم الاقتراحات (أعلى 3)
 */
export function getTopSuggestions(suggestions: Suggestion[], count: number = 3): Suggestion[] {
  return suggestions.slice(0, count);
}

/**
 * تحليل سعر مهمة مقارنة بالسوق
 */
export function analyzeTaskPrice(
  task: Task,
  guestCount: number,
  marketData?: MarketPriceData
): TaskPriceAnalysis {
  const currentCost = calculateTaskCost(task, guestCount);

  if (!marketData || marketData.sampleSize === 0) {
    return {
      taskId: task.id,
      taskName: task.name,
      currentCost,
      comparison: "no_data",
      advice: "لا توجد بيانات كافية من السوق لهذه الفئة",
      availableOffersCount: 0
    };
  }

  const { averagePrice, minPrice, maxPrice } = marketData;
  const tolerance = 0.15; // هامش 15%

  let comparison: PriceComparison;
  let advice: string;
  let suggestion: string | undefined;

  if (currentCost < minPrice * (1 - tolerance)) {
    comparison = "below_market";
    const difference = minPrice - currentCost;
    advice = `⚠️ السعر أقل من متوسط السوق`;
    suggestion = `قد تحتاج لزيادة ${difference.toLocaleString()} ريال للحصول على جودة مناسبة`;
  } else if (currentCost > maxPrice * (1 + tolerance)) {
    comparison = "above_market";
    const difference = currentCost - averagePrice;
    advice = `🔥 السعر أعلى من متوسط السوق`;
    suggestion = `يمكنك توفير حوالي ${difference.toLocaleString()} ريال`;
  } else {
    comparison = "realistic";
    advice = `✓ السعر واقعي ومناسب`;
  }

  return {
    taskId: task.id,
    taskName: task.name,
    currentCost,
    marketData,
    comparison,
    advice,
    suggestion,
    availableOffersCount: 0
  };
}

/**
 * تحليل جميع المهام مقارنة بالسوق
 */
export function analyzeAllTasksPrices(
  tasks: Task[],
  guestCount: number,
  marketDataMap: Record<string, MarketPriceData>
): TaskPriceAnalysis[] {
  return tasks.map(task => {
    const marketData = marketDataMap[task.category];
    return analyzeTaskPrice(task, guestCount, marketData);
  });
}

/**
 * الحصول على ملاحظة ذكية لمهمة
 */
export function getSmartNote(analysis: TaskPriceAnalysis): string {
  const { comparison, currentCost, marketData, suggestion } = analysis;

  if (comparison === "no_data") {
    return "💡 لا توجد بيانات كافية من السوق لهذه الفئة";
  }

  if (!marketData) return "";

  const range = `${marketData.minPrice.toLocaleString()} - ${marketData.maxPrice.toLocaleString()}`;

  switch (comparison) {
    case "realistic":
      return `✓ السعر واقعي ومناسب (متوسط السوق: ${range} ريال)`;
    
    case "below_market":
      return `⚠️ السعر أقل من متوسط السوق (${range} ريال). ${suggestion || ""}`;
    
    case "above_market":
      return `🔥 السعر أعلى من متوسط السوق (${range} ريال). ${suggestion || ""}`;
    
    default:
      return "";
  }
}

/**
 * توليد بيانات سوق افتراضية (mock) لأغراض التطوير
 * في الإنتاج، يجب استبدالها بـ API حقيقي
 */
export function generateMockMarketData(
  category: string,
  baseCost: number
): MarketPriceData {
  // توليد نطاق واقعي حول التكلفة الأساسية
  const variance = 0.25; // تباين 25%
  const minPrice = Math.round(baseCost * (1 - variance));
  const maxPrice = Math.round(baseCost * (1 + variance));
  const averagePrice = Math.round((minPrice + maxPrice) / 2);

  return {
    category,
    averagePrice,
    minPrice,
    maxPrice,
    sampleSize: Math.floor(Math.random() * 20) + 10, // 10-30 عينة
    lastUpdated: new Date()
  };
}

/**
 * تصدير جميع الوظائف
 */
export const SmartAdvisor = {
  generateSuggestions,
  filterSuggestionsByType,
  getTopSuggestions,
  analyzeTaskPrice,
  analyzeAllTasksPrices,
  getSmartNote,
  generateMockMarketData
};

export default SmartAdvisor;
