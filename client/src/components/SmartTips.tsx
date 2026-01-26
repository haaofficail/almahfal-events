import { useState, useEffect } from "react";
import { Lightbulb, X, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

// أنواع النصائح
type TipCategory = 
  | "budget" 
  | "planning" 
  | "venue" 
  | "catering" 
  | "photography" 
  | "decoration" 
  | "general"
  | "wedding"
  | "graduation"
  | "birthday"
  | "ramadan";

interface Tip {
  id: string;
  category: TipCategory;
  title: string;
  content: string;
  priority: number; // 1-5, 5 being highest
}

// قاعدة بيانات النصائح
const tipsDatabase: Tip[] = [
  // نصائح الميزانية
  {
    id: "budget-1",
    category: "budget",
    title: "وفّر في الميزانية",
    content: "احجز مبكراً للحصول على أسعار أفضل، خاصة للقاعات والمصورين في المواسم المزدحمة.",
    priority: 5,
  },
  {
    id: "budget-2",
    category: "budget",
    title: "تفاوض بذكاء",
    content: "لا تتردد في طلب خصم عند حجز أكثر من خدمة من نفس المورد.",
    priority: 4,
  },
  {
    id: "budget-3",
    category: "budget",
    title: "احتياطي الطوارئ",
    content: "خصص 10-15% من الميزانية كاحتياطي للمصاريف غير المتوقعة.",
    priority: 5,
  },
  
  // نصائح التخطيط
  {
    id: "planning-1",
    category: "planning",
    title: "ابدأ مبكراً",
    content: "ابدأ التخطيط قبل 6 أشهر على الأقل للمناسبات الكبيرة مثل حفلات الزفاف.",
    priority: 5,
  },
  {
    id: "planning-2",
    category: "planning",
    title: "قائمة الضيوف أولاً",
    content: "حدد عدد الضيوف قبل اختيار المكان لتجنب المفاجآت.",
    priority: 4,
  },
  {
    id: "planning-3",
    category: "planning",
    title: "التأكيد المسبق",
    content: "أكد مع جميع الموردين قبل أسبوع من المناسبة.",
    priority: 5,
  },
  
  // نصائح المكان
  {
    id: "venue-1",
    category: "venue",
    title: "زيارة المكان",
    content: "قم بزيارة المكان شخصياً قبل الحجز للتأكد من ملاءمته.",
    priority: 5,
  },
  {
    id: "venue-2",
    category: "venue",
    title: "مواقف السيارات",
    content: "تأكد من توفر مواقف كافية للضيوف أو خدمة صف السيارات.",
    priority: 3,
  },
  
  // نصائح الطعام
  {
    id: "catering-1",
    category: "catering",
    title: "تذوق الطعام",
    content: "اطلب تجربة الطعام قبل الحجز للتأكد من جودته.",
    priority: 4,
  },
  {
    id: "catering-2",
    category: "catering",
    title: "الحساسيات الغذائية",
    content: "اسأل الضيوف عن الحساسيات الغذائية مسبقاً.",
    priority: 4,
  },
  
  // نصائح التصوير
  {
    id: "photography-1",
    category: "photography",
    title: "معرض الأعمال",
    content: "راجع أعمال المصور السابقة وتأكد من أسلوبه يناسب ذوقك.",
    priority: 4,
  },
  {
    id: "photography-2",
    category: "photography",
    title: "قائمة اللقطات",
    content: "جهز قائمة باللقطات المهمة التي تريدها مسبقاً.",
    priority: 3,
  },
  
  // نصائح الديكور
  {
    id: "decoration-1",
    category: "decoration",
    title: "الألوان المتناسقة",
    content: "اختر 2-3 ألوان رئيسية للحفاظ على تناسق الديكور.",
    priority: 3,
  },
  
  // نصائح حفل الزفاف
  {
    id: "wedding-1",
    category: "wedding",
    title: "الكوشة مهمة",
    content: "الكوشة هي محور الصور، استثمر فيها جيداً.",
    priority: 4,
  },
  {
    id: "wedding-2",
    category: "wedding",
    title: "وقت الراحة",
    content: "خصص وقتاً للراحة بين المراسم والحفل.",
    priority: 3,
  },
  
  // نصائح حفل التخرج
  {
    id: "graduation-1",
    category: "graduation",
    title: "لوحة الإنجازات",
    content: "جهز لوحة تعرض إنجازات الخريج خلال مسيرته الدراسية.",
    priority: 3,
  },
  
  // نصائح عامة
  {
    id: "general-1",
    category: "general",
    title: "خطة بديلة",
    content: "جهز خطة بديلة للأماكن المفتوحة في حال تغير الطقس.",
    priority: 4,
  },
  {
    id: "general-2",
    category: "general",
    title: "التوقيت",
    content: "أضف 30 دقيقة إضافية لكل فقرة لتجنب التأخير.",
    priority: 4,
  },
];

interface SmartTipsProps {
  categories?: TipCategory[];
  context?: {
    budgetExceeded?: boolean;
    daysUntilEvent?: number;
    taskCategory?: string;
    eventType?: string;
  };
  variant?: "banner" | "card" | "floating";
  maxTips?: number;
}

export function SmartTips({ 
  categories = ["general"], 
  context,
  variant = "card",
  maxTips = 3 
}: SmartTipsProps) {
  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [tips, setTips] = useState<Tip[]>([]);

  useEffect(() => {
    // فلترة النصائح حسب السياق
    let filteredTips = tipsDatabase.filter(tip => 
      categories.includes(tip.category) || tip.category === "general"
    );

    // إضافة نصائح خاصة بالسياق
    if (context?.budgetExceeded) {
      filteredTips = [
        ...tipsDatabase.filter(t => t.category === "budget"),
        ...filteredTips
      ];
    }

    if (context?.daysUntilEvent && context.daysUntilEvent < 7) {
      filteredTips.unshift({
        id: "urgent-1",
        category: "planning",
        title: "⚠️ الوقت ضيق",
        content: `باقي ${context.daysUntilEvent} أيام فقط! تأكد من تأكيد جميع الحجوزات.`,
        priority: 5,
      });
    }

    if (context?.eventType) {
      const eventTips = tipsDatabase.filter(t => 
        t.category === context.eventType?.toLowerCase()
      );
      filteredTips = [...eventTips, ...filteredTips];
    }

    // إزالة التكرار وترتيب حسب الأولوية
    const uniqueTips = Array.from(new Map(filteredTips.map(t => [t.id, t])).values());
    const sortedTips = uniqueTips.sort((a, b) => b.priority - a.priority);
    
    setTips(sortedTips.slice(0, maxTips));
  }, [categories, context, maxTips]);

  if (dismissed || tips.length === 0) return null;

  const currentTip = tips[currentTipIndex];

  const nextTip = () => {
    setCurrentTipIndex((prev) => (prev + 1) % tips.length);
  };

  const prevTip = () => {
    setCurrentTipIndex((prev) => (prev - 1 + tips.length) % tips.length);
  };

  if (variant === "banner") {
    return (
      <div className="bg-gradient-to-l from-amber-50 to-amber-100 dark:from-amber-950/30 dark:to-amber-900/30 border border-amber-200 dark:border-amber-800 rounded-lg p-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
            <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
              {currentTip.title}
            </p>
            <p className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
              {currentTip.content}
            </p>
          </div>
          {tips.length > 1 && (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-amber-600"
                onClick={prevTip}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
              <span className="text-xs text-amber-600">
                {currentTipIndex + 1}/{tips.length}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-amber-600"
                onClick={nextTip}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-amber-600 hover:text-amber-800"
            onClick={() => setDismissed(true)}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  }

  if (variant === "floating") {
    return (
      <div className="fixed bottom-4 left-4 z-50 max-w-sm animate-in slide-in-from-bottom-4">
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl border p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <h4 className="font-semibold text-sm">{currentTip.title}</h4>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 -mt-1 -mr-1"
                  onClick={() => setDismissed(true)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">{currentTip.content}</p>
              {tips.length > 1 && (
                <div className="flex items-center justify-between mt-3">
                  <div className="flex gap-1">
                    {tips.map((_, i) => (
                      <div
                        key={i}
                        className={`w-1.5 h-1.5 rounded-full transition-colors ${
                          i === currentTipIndex ? "bg-primary" : "bg-muted"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" onClick={prevTip}>
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={nextTip}>
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default card variant
  return (
    <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 rounded-xl p-4 border border-amber-200/50 dark:border-amber-800/50">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
          <Lightbulb className="w-4 h-4 text-white" />
        </div>
        <h3 className="font-semibold text-amber-800 dark:text-amber-200">نصائح ذكية</h3>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 mr-auto text-amber-600 hover:text-amber-800"
          onClick={() => setDismissed(true)}
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
      
      <div className="space-y-3">
        {tips.map((tip, index) => (
          <div
            key={tip.id}
            className={`p-3 rounded-lg bg-white/60 dark:bg-gray-900/40 ${
              index === 0 ? "ring-1 ring-amber-300 dark:ring-amber-700" : ""
            }`}
          >
            <h4 className="font-medium text-sm text-amber-900 dark:text-amber-100 mb-1">
              {tip.title}
            </h4>
            <p className="text-xs text-amber-700 dark:text-amber-300">
              {tip.content}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Hook للحصول على نصائح مخصصة
export function useSmartTips(categories: TipCategory[], context?: SmartTipsProps["context"]) {
  const [tips, setTips] = useState<Tip[]>([]);

  useEffect(() => {
    let filteredTips = tipsDatabase.filter(tip => 
      categories.includes(tip.category)
    );

    if (context?.budgetExceeded) {
      const budgetTips = tipsDatabase.filter(t => t.category === "budget");
      filteredTips = [...budgetTips, ...filteredTips];
    }

    const uniqueTips = Array.from(new Map(filteredTips.map(t => [t.id, t])).values());
    setTips(uniqueTips.sort((a, b) => b.priority - a.priority));
  }, [categories, context]);

  return tips;
}

export default SmartTips;
