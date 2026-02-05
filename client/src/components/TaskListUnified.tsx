import { useState, useMemo } from "react";
import {
  ChevronDown, ChevronUp, Check, Edit2, Trash2, Store,
  MapPin, Palette, Flower2, Music, Utensils, Camera, PartyPopper,
  ClipboardList, Car, Gift, Heart, Shirt, Sparkles, Users, Circle
} from "lucide-react";
import { toArabicNumber, formatNumberArabic } from "@/lib/arabicNumbers";

// خريطة الفئات مع الأيقونات والألوان - موحدة لجميع الصفحات
export const categoryConfig: Record<string, { icon: any; name: string; color: string }> = {
  // الفئات الإنجليزية
  venue: { icon: MapPin, name: "المكان والقاعة", color: "bg-blue-500" },
  decor: { icon: Palette, name: "الديكور والتجهيزات", color: "bg-purple-500" },
  flowers: { icon: Flower2, name: "الزهور والتنسيقات", color: "bg-pink-500" },
  technical: { icon: Music, name: "الصوت والإضاءة", color: "bg-indigo-500" },
  catering: { icon: Utensils, name: "الضيافة والطعام", color: "bg-orange-500" },
  media: { icon: Camera, name: "الإعلام والتغطية", color: "bg-rose-500" },
  entertainment: { icon: PartyPopper, name: "الترفيه والموسيقى", color: "bg-yellow-500" },
  logistics: { icon: ClipboardList, name: "اللوجستيات", color: "bg-teal-500" },
  transport: { icon: Car, name: "النقل والمواصلات", color: "bg-cyan-500" },
  gifts: { icon: Gift, name: "الهدايا والتذكارات", color: "bg-emerald-500" },
  bride: { icon: Heart, name: "العروس", color: "bg-pink-400" },
  groom: { icon: Shirt, name: "العريس", color: "bg-slate-600" },
  coordination: { icon: Sparkles, name: "التنسيق والإدارة", color: "bg-amber-500" },
  guests: { icon: Users, name: "الضيوف", color: "bg-violet-500" },
  other: { icon: Circle, name: "أخرى", color: "bg-gray-500" },
  // الفئات الإنجليزية المفقودة
  permits: { icon: ClipboardList, name: "التصاريح", color: "bg-slate-500" },
  equipment: { icon: Sparkles, name: "المعدات", color: "bg-zinc-500" },
  supplies: { icon: Gift, name: "المستلزمات", color: "bg-lime-500" },
  food: { icon: Utensils, name: "الطعام", color: "bg-orange-600" },
  drinks: { icon: Utensils, name: "المشروبات", color: "bg-sky-500" },
  safety: { icon: ClipboardList, name: "السلامة", color: "bg-red-500" },
  personal: { icon: Heart, name: "الشخصي", color: "bg-pink-500" },
  social: { icon: Users, name: "الاجتماعي", color: "bg-violet-500" },
  corporate: { icon: ClipboardList, name: "الشركات", color: "bg-slate-600" },
  planning: { icon: ClipboardList, name: "التخطيط", color: "bg-indigo-500" },
  outdoor: { icon: MapPin, name: "الأنشطة الخارجية", color: "bg-green-500" },
  national: { icon: Sparkles, name: "الوطني", color: "bg-emerald-600" },
  family: { icon: Users, name: "العائلة", color: "bg-rose-400" },
  volunteers: { icon: Users, name: "المتطوعون", color: "bg-teal-500" },
  documentation: { icon: ClipboardList, name: "التوثيق", color: "bg-slate-500" },
  // الفئات العربية
  "المكان": { icon: MapPin, name: "المكان", color: "bg-blue-500" },
  "المكان والقاعة": { icon: MapPin, name: "المكان والقاعة", color: "bg-blue-500" },
  "الطعام": { icon: Utensils, name: "الطعام", color: "bg-orange-500" },
  "الضيافة": { icon: Utensils, name: "الضيافة", color: "bg-orange-400" },
  "الضيافة والطعام": { icon: Utensils, name: "الضيافة والطعام", color: "bg-orange-500" },
  "التصوير": { icon: Camera, name: "التصوير", color: "bg-rose-500" },
  "الإعلام والتغطية": { icon: Camera, name: "الإعلام والتغطية", color: "bg-rose-500" },
  "الديكور": { icon: Palette, name: "الديكور", color: "bg-purple-500" },
  "الديكور والتجهيزات": { icon: Palette, name: "الديكور والتجهيزات", color: "bg-purple-500" },
  "الملابس": { icon: Shirt, name: "الملابس", color: "bg-slate-500" },
  "التجميل": { icon: Sparkles, name: "التجميل", color: "bg-pink-400" },
  "النقل": { icon: Car, name: "النقل", color: "bg-cyan-500" },
  "الهدايا": { icon: Gift, name: "الهدايا", color: "bg-emerald-500" },
  "الدعوات": { icon: Users, name: "الدعوات", color: "bg-violet-500" },
  "الترفيه": { icon: PartyPopper, name: "الترفيه", color: "bg-yellow-500" },
  "الزهور والتنسيقات": { icon: Flower2, name: "الزهور والتنسيقات", color: "bg-pink-500" },
  "الصوت والإضاءة": { icon: Music, name: "الصوت والإضاءة", color: "bg-indigo-500" },
  "أخرى": { icon: Circle, name: "أخرى", color: "bg-gray-500" },
};

// دالة للحصول على إعدادات الفئة
export const getCategoryConfig = (category: string) => {
  return categoryConfig[category] || { icon: Circle, name: category, color: "bg-gray-500" };
};

// نوع المهمة الموحد
export interface UnifiedTask {
  id: string | number;
  name: string;
  category: string;
  estimatedCost?: number | { min: number; max: number };
  status?: "pending" | "in_progress" | "completed";

  isSelected?: boolean;
  notes?: string;
  daysBeforeEvent?: number;
}

interface TaskListUnifiedProps {
  tasks: UnifiedTask[];
  mode: "select" | "manage"; // select = اختيار المهام، manage = إدارة المهام
  selectedTasks?: Set<string | number>;
  onToggleTask?: (taskId: string | number) => void;
  onEditTask?: (task: UnifiedTask) => void;
  onDeleteTask?: (taskId: string | number) => void;
  onCompleteTask?: (taskId: string | number) => void;
  onLinkToMarket?: (task: UnifiedTask) => void;
  showCost?: boolean;
  showActions?: boolean;
  expandedByDefault?: boolean;
}

export default function TaskListUnified({
  tasks,
  mode,
  selectedTasks = new Set(),
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onCompleteTask,
  onLinkToMarket,
  showCost = true,
  showActions = true,
  expandedByDefault = false,
}: TaskListUnifiedProps) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    expandedByDefault ? new Set(["all"]) : new Set()
  );

  // تجميع المهام حسب الفئة
  const tasksByCategory = useMemo(() => {
    const grouped: Record<string, UnifiedTask[]> = {};
    tasks.forEach(task => {
      const category = task.category || "أخرى";
      if (!grouped[category]) grouped[category] = [];
      grouped[category].push(task);
    });
    return grouped;
  }, [tasks]);

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  // حساب التكلفة
  const getTaskCost = (task: UnifiedTask): number => {
    if (!task.estimatedCost) return 0;
    if (typeof task.estimatedCost === "number") return task.estimatedCost;
    return task.estimatedCost.min || 0;
  };

  return (
    <div className="space-y-3">
      {Object.entries(tasksByCategory).map(([category, categoryTasks]) => {
        const isExpanded = expandedCategories.has(category) || expandedCategories.has("all");
        const config = getCategoryConfig(category);
        const CategoryIcon = config.icon;
        
        // حساب الإحصائيات
        const selectedInCategory = categoryTasks.filter(t => 
          mode === "select" ? selectedTasks.has(t.id) : true
        ).length;
        const completedInCategory = categoryTasks.filter(t => t.status === "completed").length;
        const categoryTotal = categoryTasks
          .filter(t => mode === "select" ? selectedTasks.has(t.id) : true)
          .reduce((sum, t) => sum + getTaskCost(t), 0);

        return (
          <div key={category} className="rounded-xl overflow-hidden border-2 border-gray-100 bg-white shadow-sm">
            {/* رأس الفئة */}
            <button
              onClick={() => toggleCategory(category)}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                  isExpanded ? config.color + " text-white shadow-md" : "bg-gray-100 text-gray-600"
                }`}>
                  <CategoryIcon className="w-5 h-5" />
                </div>
                <div className="text-right">
                  <span className="font-bold text-sm block">{config.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {mode === "manage" 
                      ? `${toArabicNumber(completedInCategory)}/${toArabicNumber(categoryTasks.length)} مهمة`
                      : `${toArabicNumber(selectedInCategory)}/${toArabicNumber(categoryTasks.length)} مختارة`
                    }
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {showCost && (
                  <div className="text-left">
                    <span className="text-sm font-bold text-[var(--mahfal-primary)] block">
                      {formatNumberArabic(categoryTotal)} ر.س
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {isExpanded ? "اضغط للإغلاق" : "اضغط للتفاصيل"}
                    </span>
                  </div>
                )}
                <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                  isExpanded ? "bg-[var(--mahfal-primary)] text-white" : "bg-gray-100 text-gray-400"
                }`}>
                  {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </div>
              </div>
            </button>

            {/* قائمة المهام */}
            {isExpanded && (
              <div className="border-t-2 border-gray-100 bg-gray-50/30">
                {categoryTasks.map((task, index) => {
                  const isSelected = selectedTasks.has(task.id);
                  const isCompleted = task.status === "completed";
                  const taskCost = getTaskCost(task);

                  return (
                    <div
                      key={task.id}
                      className={`flex items-center gap-3 p-4 bg-white transition-all hover:bg-gray-50 ${
                        index !== categoryTasks.length - 1 ? 'border-b border-gray-100' : ''
                      } ${isCompleted ? 'bg-green-50/50' : ''} ${
                        mode === "select" && isSelected ? 'bg-[var(--mahfal-primary)]/5' : ''
                      }`}
                    >
                      {/* زر الاختيار/الإكمال */}
                      <button
                        onClick={() => {
                          if (mode === "select" && onToggleTask) {
                            onToggleTask(task.id);
                          } else if (mode === "manage" && onCompleteTask && !isCompleted) {
                            onCompleteTask(task.id);
                          }
                        }}
                        className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                          isCompleted || (mode === "select" && isSelected)
                            ? "bg-[var(--mahfal-primary)] text-white"
                            : "border-2 border-gray-300 hover:border-[var(--mahfal-primary)]"
                        }`}
                      >
                        {(isCompleted || (mode === "select" && isSelected)) && <Check className="w-3 h-3" />}
                      </button>

                      {/* معلومات المهمة */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`font-medium text-sm ${isCompleted ? "line-through text-gray-400" : ""}`}>
                            {task.name}
                          </span>
                        </div>
                        {showCost && taskCost > 0 && (
                          <span className="text-xs text-[var(--mahfal-primary)]">
                            {formatNumberArabic(taskCost)} ر.س
                          </span>
                        )}
                      </div>

                      {/* أزرار الإجراءات */}
                      {showActions && mode === "manage" && (
                        <div className="flex items-center gap-1">
                          {onLinkToMarket && (
                            <button
                              onClick={() => onLinkToMarket(task)}
                              className="p-1.5 rounded-lg hover:bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)] transition-colors"
                              title="ربط بالسوق"
                            >
                              <Store className="w-4 h-4" />
                            </button>
                          )}
                          {onEditTask && (
                            <button
                              onClick={() => onEditTask(task)}
                              className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-500 transition-colors"
                              title="تعديل"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          )}
                          {onDeleteTask && (
                            <button
                              onClick={() => onDeleteTask(task.id)}
                              className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                              title="حذف"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      )}

                      {/* أزرار الإجراءات في وضع الاختيار */}
                      {showActions && mode === "select" && (
                        <div className="flex items-center gap-1">
                          {onLinkToMarket && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onLinkToMarket(task);
                              }}
                              className="p-1.5 rounded-lg hover:bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)] transition-colors"
                              title="اختر عرض"
                            >
                              <Store className="w-4 h-4" />
                            </button>
                          )}
                          {onEditTask && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditTask(task);
                              }}
                              className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-500 transition-colors"
                              title="تعديل"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          )}
                          {onDeleteTask && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteTask(task.id);
                              }}
                              className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                              title="حذف"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
