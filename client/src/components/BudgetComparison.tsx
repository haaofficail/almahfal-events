/**
 * مكون مقارنة الميزانيات - Budget Comparison Component
 * يعرض مقارنة بين المستويات المختلفة (اقتصادية، متوازنة، مميزة)
 */

import { useState } from "react";
import { 
  DollarSign, Users, Check, X, Sparkles, 
  TrendingUp, Star, Crown, Wallet, ChevronDown, ChevronUp
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface BudgetLevel {
  id: "economic" | "balanced" | "premium";
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  borderColor: string;
  priceMultiplier: number;
  features: {
    name: string;
    included: boolean;
    note?: string;
  }[];
}

interface BudgetComparisonProps {
  guestCount: number;
  basePrice: number; // السعر الأساسي للضيف الواحد
  onSelect?: (level: "economic" | "balanced" | "premium") => void;
  selectedLevel?: "economic" | "balanced" | "premium" | null;
  showPrices?: boolean;
  compact?: boolean;
}

const budgetLevels: BudgetLevel[] = [
  {
    id: "economic",
    name: "اقتصادية",
    description: "الأساسيات فقط بأقل تكلفة",
    icon: <Wallet className="w-5 h-5" />,
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    priceMultiplier: 0.6,
    features: [
      { name: "قاعة / مكان الحفل", included: true },
      { name: "ضيافة أساسية", included: true, note: "بوفيه بسيط" },
      { name: "تصوير فوتوغرافي", included: true, note: "مصور واحد" },
      { name: "ديكور بسيط", included: true },
      { name: "تصوير فيديو", included: false },
      { name: "زهور وتنسيقات", included: false },
      { name: "ترفيه وموسيقى", included: false },
      { name: "منسق حفلات", included: false },
    ],
  },
  {
    id: "balanced",
    name: "متوازنة",
    description: "توازن مثالي بين الجودة والسعر",
    icon: <Star className="w-5 h-5" />,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    priceMultiplier: 1.0,
    features: [
      { name: "قاعة / مكان الحفل", included: true, note: "قاعة فندقية" },
      { name: "ضيافة متكاملة", included: true, note: "بوفيه متنوع + مشروبات" },
      { name: "تصوير فوتوغرافي", included: true, note: "مصور + ألبوم" },
      { name: "ديكور متكامل", included: true, note: "كوشة + إضاءة" },
      { name: "تصوير فيديو", included: true, note: "تصوير + مونتاج" },
      { name: "زهور وتنسيقات", included: true },
      { name: "ترفيه وموسيقى", included: false },
      { name: "منسق حفلات", included: false },
    ],
  },
  {
    id: "premium",
    name: "مميزة",
    description: "تجربة فاخرة لا تُنسى",
    icon: <Crown className="w-5 h-5" />,
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    priceMultiplier: 1.6,
    features: [
      { name: "قاعة / مكان الحفل", included: true, note: "قاعة 5 نجوم" },
      { name: "ضيافة فاخرة", included: true, note: "قائمة طعام مخصصة" },
      { name: "تصوير فوتوغرافي", included: true, note: "فريق تصوير كامل" },
      { name: "ديكور فاخر", included: true, note: "تصميم حصري" },
      { name: "تصوير فيديو سينمائي", included: true, note: "تصوير جوي + مونتاج احترافي" },
      { name: "زهور وتنسيقات فاخرة", included: true, note: "زهور طبيعية مستوردة" },
      { name: "ترفيه وموسيقى", included: true, note: "فرقة موسيقية أو DJ" },
      { name: "منسق حفلات", included: true, note: "تنسيق كامل ليوم الحفل" },
    ],
  },
];

export default function BudgetComparison({
  guestCount,
  basePrice,
  onSelect,
  selectedLevel,
  showPrices = true,
  compact = false,
}: BudgetComparisonProps) {
  const [expandedLevel, setExpandedLevel] = useState<string | null>(null);

  const formatCurrency = (amount: number) => {
    return Math.round(amount).toLocaleString("ar-SA");
  };

  const calculatePrice = (level: BudgetLevel) => {
    return basePrice * guestCount * level.priceMultiplier;
  };

  const calculatePricePerGuest = (level: BudgetLevel) => {
    return basePrice * level.priceMultiplier;
  };

  if (compact) {
    return (
      <div className="space-y-3">
        {budgetLevels.map((level) => {
          const isSelected = selectedLevel === level.id;
          const price = calculatePrice(level);
          
          return (
            <div
              key={level.id}
              onClick={() => onSelect?.(level.id)}
              className={cn(
                "p-4 rounded-xl border-2 cursor-pointer transition-all",
                isSelected
                  ? `${level.borderColor} ${level.bgColor} shadow-md`
                  : "border-gray-200 bg-white hover:border-gray-300"
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center",
                    level.bgColor, level.color
                  )}>
                    {level.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground">{level.name}</h4>
                    <p className="text-xs text-gray-500">{level.description}</p>
                  </div>
                </div>
                {showPrices && (
                  <div className="text-left">
                    <p className={cn("font-bold", level.color)}>
                      {formatCurrency(price)} ر.س
                    </p>
                    <p className="text-xs text-gray-400">
                      {formatCurrency(calculatePricePerGuest(level))} / ضيف
                    </p>
                  </div>
                )}
              </div>
              
              {isSelected && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex flex-wrap gap-1">
                    {level.features.filter(f => f.included).slice(0, 4).map((feature, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {feature.name}
                      </Badge>
                    ))}
                    {level.features.filter(f => f.included).length > 4 && (
                      <Badge variant="outline" className="text-xs">
                        +{level.features.filter(f => f.included).length - 4}
                      </Badge>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* العنوان */}
      <div className="text-center mb-6">
        <h3 className="text-lg font-bold text-foreground mb-1">قارن بين مستويات الميزانية</h3>
        <p className="text-sm text-gray-500">
          اختر المستوى المناسب لـ {guestCount} ضيف
        </p>
      </div>

      {/* البطاقات */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {budgetLevels.map((level) => {
          const isSelected = selectedLevel === level.id;
          const isExpanded = expandedLevel === level.id;
          const price = calculatePrice(level);
          
          return (
            <div
              key={level.id}
              className={cn(
                "rounded-2xl border-2 overflow-hidden transition-all",
                isSelected
                  ? `${level.borderColor} shadow-lg`
                  : "border-gray-200 hover:border-gray-300"
              )}
            >
              {/* الهيدر */}
              <div className={cn("p-4", level.bgColor)}>
                <div className="flex items-center justify-between mb-2">
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center bg-white shadow-sm",
                    level.color
                  )}>
                    {level.icon}
                  </div>
                  {level.id === "balanced" && (
                    <Badge className="bg-blue-500 text-white">الأكثر شيوعاً</Badge>
                  )}
                </div>
                <h4 className={cn("text-xl font-bold", level.color)}>{level.name}</h4>
                <p className="text-sm text-gray-600 mt-1">{level.description}</p>
              </div>

              {/* السعر */}
              {showPrices && (
                <div className="p-4 bg-white border-b">
                  <div className="flex items-baseline gap-1">
                    <span className={cn("text-3xl font-bold", level.color)}>
                      {formatCurrency(price)}
                    </span>
                    <span className="text-gray-500">ر.س</span>
                  </div>
                  <p className="text-sm text-gray-400 mt-1">
                    {formatCurrency(calculatePricePerGuest(level))} ر.س / ضيف
                  </p>
                </div>
              )}

              {/* المميزات */}
              <div className="p-4 bg-white">
                <ul className="space-y-2">
                  {level.features.slice(0, isExpanded ? undefined : 5).map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      {feature.included ? (
                        <Check className={cn("w-4 h-4 mt-0.5 flex-shrink-0", level.color)} />
                      ) : (
                        <X className="w-4 h-4 mt-0.5 flex-shrink-0 text-gray-300" />
                      )}
                      <div>
                        <span className={cn(
                          "text-sm",
                          feature.included ? "text-gray-700" : "text-gray-400 line-through"
                        )}>
                          {feature.name}
                        </span>
                        {feature.note && feature.included && (
                          <span className="text-xs text-gray-400 block">{feature.note}</span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>

                {level.features.length > 5 && (
                  <button
                    onClick={() => setExpandedLevel(isExpanded ? null : level.id)}
                    className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mt-3"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="w-4 h-4" />
                        عرض أقل
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4" />
                        عرض المزيد ({level.features.length - 5})
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* زر الاختيار */}
              <div className="p-4 bg-gray-50">
                <Button
                  onClick={() => onSelect?.(level.id)}
                  variant={isSelected ? "default" : "outline"}
                  className={cn(
                    "w-full",
                    isSelected && `bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-hover)]`
                  )}
                >
                  {isSelected ? (
                    <>
                      <Check className="w-4 h-4 ml-2" />
                      تم الاختيار
                    </>
                  ) : (
                    "اختر هذا المستوى"
                  )}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ملاحظة */}
      <div className="bg-gray-50 rounded-xl p-4 mt-6">
        <div className="flex items-start gap-3">
          <TrendingUp className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-gray-600">
              <span className="font-medium">ملاحظة:</span> الأسعار تقديرية وقد تختلف حسب المدينة والموسم ومقدم الخدمة.
              يمكنك تعديل التفاصيل بعد اختيار المستوى.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// مكون مصغر للاستخدام في الهيدر أو الملخص
export function BudgetLevelBadge({ 
  level, 
  showPrice = false, 
  price = 0 
}: { 
  level: "economic" | "balanced" | "premium"; 
  showPrice?: boolean;
  price?: number;
}) {
  const levelData = budgetLevels.find(l => l.id === level);
  if (!levelData) return null;

  return (
    <div className={cn(
      "inline-flex items-center gap-2 px-3 py-1.5 rounded-full",
      levelData.bgColor
    )}>
      <span className={levelData.color}>{levelData.icon}</span>
      <span className={cn("font-medium text-sm", levelData.color)}>
        {levelData.name}
      </span>
      {showPrice && price > 0 && (
        <span className="text-xs text-gray-500">
          ({Math.round(price).toLocaleString("ar-SA")} ر.س)
        </span>
      )}
    </div>
  );
}
