import { useMemo, useEffect, useState } from "react";
import { 
  TrendingDown, TrendingUp, AlertTriangle, CheckCircle, 
  Lightbulb, PieChart, Users, Sparkles, Target, Wallet,
  ChevronDown, ChevronUp, Info, Zap
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface CategoryCost {
  category: string;
  categoryName: string;
  cost: number;
  taskCount: number;
}

interface SmartBudgetPanelProps {
  budget: number;
  totalCost: number;
  guestCount: number;
  categoryCosts: CategoryCost[];
  onBudgetChange?: (budget: number) => void;
  suggestedBudgets?: {
    min: number;
    mid: number;
    max: number;
  };
}

// ألوان الفئات
const categoryColors: Record<string, string> = {
  venue: "var(--mahfal-primary)",
  catering: "#D4A574",
  food: "#D4A574",
  drinks: "var(--color-primary-hover)",
  decor: "#C9A86C",
  flowers: "#E8B4B8",
  photography: "var(--color-primary)",
  documentation: "var(--color-primary)",
  entertainment: "var(--color-border-muted)",
  technical: "#5C6BC0",
  transport: "var(--color-primary)",
  attire: "#AB47BC",
  gifts: "#FF7043",
  admin: "var(--color-primary-hover)",
  coordination: "var(--color-primary-hover)",
  other: "var(--color-border-muted)",
};

export default function SmartBudgetPanel({
  budget,
  totalCost,
  guestCount,
  categoryCosts,
  onBudgetChange,
  suggestedBudgets,
}: SmartBudgetPanelProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [animatedCost, setAnimatedCost] = useState(totalCost);
  const [animatedBudget, setAnimatedBudget] = useState(budget);

  // أنيميشن للأرقام
  useEffect(() => {
    const duration = 500;
    const steps = 20;
    const stepDuration = duration / steps;
    const costDiff = totalCost - animatedCost;
    const costStep = costDiff / steps;
    
    let step = 0;
    const interval = setInterval(() => {
      step++;
      if (step >= steps) {
        setAnimatedCost(totalCost);
        clearInterval(interval);
      } else {
        setAnimatedCost(prev => prev + costStep);
      }
    }, stepDuration);

    return () => clearInterval(interval);
  }, [totalCost]);

  useEffect(() => {
    const duration = 500;
    const steps = 20;
    const stepDuration = duration / steps;
    const budgetDiff = budget - animatedBudget;
    const budgetStep = budgetDiff / steps;
    
    let step = 0;
    const interval = setInterval(() => {
      step++;
      if (step >= steps) {
        setAnimatedBudget(budget);
        clearInterval(interval);
      } else {
        setAnimatedBudget(prev => prev + budgetStep);
      }
    }, stepDuration);

    return () => clearInterval(interval);
  }, [budget]);

  // حساب النسب والحالة
  const budgetStatus = useMemo(() => {
    if (budget === 0) return { status: "none", percentage: 0, remaining: 0 };
    
    const percentage = (totalCost / budget) * 100;
    const remaining = budget - totalCost;
    
    if (percentage <= 70) {
      return { status: "excellent", percentage, remaining };
    } else if (percentage <= 90) {
      return { status: "good", percentage, remaining };
    } else if (percentage <= 100) {
      return { status: "warning", percentage, remaining };
    } else {
      return { status: "exceeded", percentage, remaining };
    }
  }, [budget, totalCost]);

  // التوصيات الذكية
  const smartRecommendations = useMemo(() => {
    const recommendations: { type: "save" | "warning" | "tip"; text: string; icon: any }[] = [];
    
    // تحليل الفئات الأعلى تكلفة
    const sortedCategories = [...categoryCosts].sort((a, b) => b.cost - a.cost);
    const topCategory = sortedCategories[0];
    
    if (topCategory && topCategory.cost > totalCost * 0.4) {
      recommendations.push({
        type: "tip",
        text: `فئة "${topCategory.categoryName}" تستهلك ${Math.round((topCategory.cost / totalCost) * 100)}% من الميزانية. يمكنك مراجعة البدائل.`,
        icon: Lightbulb,
      });
    }

    // تحذير تجاوز الميزانية
    if (budgetStatus.status === "exceeded") {
      recommendations.push({
        type: "warning",
        text: `تجاوزت الميزانية بـ ${formatNumber(Math.abs(budgetStatus.remaining))} ر.س. راجع المهام الاختيارية.`,
        icon: AlertTriangle,
      });
    }

    // نصيحة التكلفة للضيف
    if (guestCount > 0) {
      const costPerGuest = totalCost / guestCount;
      if (costPerGuest > 500) {
        recommendations.push({
          type: "tip",
          text: `التكلفة للضيف الواحد ${formatNumber(Math.round(costPerGuest))} ر.س. المتوسط 200-400 ر.س.`,
          icon: Users,
        });
      }
    }

    // توصية التوفير
    if (budgetStatus.status === "excellent" && budgetStatus.remaining > 5000) {
      recommendations.push({
        type: "save",
        text: `لديك ${formatNumber(budgetStatus.remaining)} ر.س متبقية. يمكنك إضافة لمسات إضافية!`,
        icon: Sparkles,
      });
    }

    return recommendations;
  }, [categoryCosts, totalCost, budget, guestCount, budgetStatus]);

  // تنسيق الأرقام
  const formatNumber = (num: number) => {
    return Math.round(num).toLocaleString("ar-SA");
  };

  // ألوان الحالة
  const statusColors = {
    none: { bg: "bg-gray-100", text: "text-gray-600", bar: "bg-gray-300" },
    excellent: { bg: "bg-green-50", text: "text-green-700", bar: "bg-green-500" },
    good: { bg: "bg-blue-50", text: "text-blue-700", bar: "bg-blue-500" },
    warning: { bg: "bg-amber-50", text: "text-amber-700", bar: "bg-amber-500" },
    exceeded: { bg: "bg-red-50", text: "text-red-700", bar: "bg-red-500" },
  };

  const colors = statusColors[budgetStatus.status as keyof typeof statusColors];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* العنوان */}
      <div className="p-4 border-b border-gray-100 bg-gradient-to-l from-[var(--mahfal-primary)]/5 to-transparent">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-[var(--mahfal-primary)] flex items-center justify-center">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">لوحة الميزانية الذكية</h3>
              <p className="text-xs text-gray-500">تحليل وتوصيات فورية</p>
            </div>
          </div>
          <Badge 
            variant="secondary" 
            className={`${colors.bg} ${colors.text} border-0`}
          >
            {budgetStatus.status === "none" && "لم تحدد ميزانية"}
            {budgetStatus.status === "excellent" && "ممتاز"}
            {budgetStatus.status === "good" && "جيد"}
            {budgetStatus.status === "warning" && "تحذير"}
            {budgetStatus.status === "exceeded" && "تجاوز"}
          </Badge>
        </div>
      </div>

      {/* الأرقام الرئيسية */}
      <div className="p-4">
        <div className="grid grid-cols-3 gap-3 mb-4">
          {/* التكلفة */}
          <div className="text-center p-3 rounded-xl bg-gray-50">
            <span className="text-xs text-gray-500 block mb-1">التكلفة</span>
            <span className="text-lg font-bold text-[var(--mahfal-primary)] block transition-all duration-300">
              {formatNumber(animatedCost)}
            </span>
            <span className="text-xs text-gray-400">ر.س</span>
          </div>
          
          {/* الميزانية */}
          <div className="text-center p-3 rounded-xl bg-gray-50">
            <span className="text-xs text-gray-500 block mb-1">الميزانية</span>
            <span className="text-lg font-bold text-gray-900 block transition-all duration-300">
              {budget > 0 ? formatNumber(animatedBudget) : "—"}
            </span>
            <span className="text-xs text-gray-400">ر.س</span>
          </div>
          
          {/* المتبقي */}
          <div className={`text-center p-3 rounded-xl ${colors.bg}`}>
            <span className="text-xs text-gray-500 block mb-1">
              {budgetStatus.remaining >= 0 ? "المتبقي" : "الفرق"}
            </span>
            <span className={`text-lg font-bold ${colors.text} block transition-all duration-300`}>
              {budget > 0 ? formatNumber(Math.abs(budgetStatus.remaining)) : "—"}
            </span>
            <span className="text-xs text-gray-400">ر.س</span>
          </div>
        </div>

        {/* شريط التقدم */}
        {budget > 0 && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500">نسبة الاستهلاك</span>
              <span className={`text-xs font-bold ${colors.text}`}>
                {Math.min(Math.round(budgetStatus.percentage), 150)}%
              </span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div 
                className={`h-full ${colors.bar} rounded-full transition-all duration-500 ease-out`}
                style={{ width: `${Math.min(budgetStatus.percentage, 100)}%` }}
              />
            </div>
            {budgetStatus.percentage > 100 && (
              <div className="flex items-center gap-1 mt-2 text-red-600">
                <AlertTriangle className="w-3 h-3" />
                <span className="text-xs">تجاوز بنسبة {Math.round(budgetStatus.percentage - 100)}%</span>
              </div>
            )}
          </div>
        )}

        {/* التكلفة للضيف */}
        {guestCount > 0 && (
          <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--mahfal-primary)]/5 mb-4">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[var(--mahfal-primary)]" />
              <span className="text-sm text-gray-700">التكلفة للضيف الواحد</span>
            </div>
            <span className="text-sm font-bold text-[var(--mahfal-primary)]">
              {formatNumber(Math.round(totalCost / guestCount))} ر.س
            </span>
          </div>
        )}

        {/* التوصيات الذكية */}
        {smartRecommendations.length > 0 && (
          <div className="space-y-2 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-[var(--mahfal-primary)]" />
              <span className="text-sm font-bold text-gray-700">توصيات ذكية</span>
            </div>
            {smartRecommendations.map((rec, index) => (
              <div 
                key={index}
                className={`p-3 rounded-xl flex items-start gap-2 ${
                  rec.type === "warning" ? "bg-red-50" :
                  rec.type === "save" ? "bg-green-50" : "bg-amber-50"
                }`}
              >
                <rec.icon className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                  rec.type === "warning" ? "text-red-600" :
                  rec.type === "save" ? "text-green-600" : "text-amber-600"
                }`} />
                <span className={`text-xs ${
                  rec.type === "warning" ? "text-red-700" :
                  rec.type === "save" ? "text-green-700" : "text-amber-700"
                }`}>
                  {rec.text}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* زر عرض التفاصيل */}
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="w-full flex items-center justify-center gap-2 p-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
        >
          <PieChart className="w-4 h-4" />
          {showDetails ? "إخفاء التفاصيل" : "عرض توزيع التكاليف"}
          {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {/* تفاصيل التكاليف حسب الفئة */}
        {showDetails && categoryCosts.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <h4 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-[var(--mahfal-primary)]" />
              توزيع التكاليف حسب الفئة
            </h4>
            
            {/* الرسم البياني المصغر */}
            <div className="flex h-4 rounded-full overflow-hidden mb-4">
              {categoryCosts
                .filter(c => c.cost > 0)
                .sort((a, b) => b.cost - a.cost)
                .map((cat, index) => (
                  <div
                    key={cat.category}
                    className="h-full transition-all duration-500"
                    style={{
                      width: `${(cat.cost / totalCost) * 100}%`,
                      backgroundColor: categoryColors[cat.category] || categoryColors.other,
                    }}
                    title={`${cat.categoryName}: ${formatNumber(cat.cost)} ر.س`}
                  />
                ))}
            </div>

            {/* قائمة الفئات */}
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {categoryCosts
                .filter(c => c.cost > 0)
                .sort((a, b) => b.cost - a.cost)
                .map((cat) => (
                  <div 
                    key={cat.category}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: categoryColors[cat.category] || categoryColors.other }}
                      />
                      <span className="text-sm text-gray-700">{cat.categoryName}</span>
                      <Badge variant="secondary" className="text-xs">
                        {cat.taskCount} مهمة
                      </Badge>
                    </div>
                    <div className="text-left">
                      <span className="text-sm font-bold text-gray-900">
                        {formatNumber(cat.cost)} ر.س
                      </span>
                      <span className="text-xs text-gray-400 block">
                        {Math.round((cat.cost / totalCost) * 100)}%
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
