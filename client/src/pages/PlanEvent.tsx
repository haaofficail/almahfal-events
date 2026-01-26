import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Link, useLocation, useParams } from "wouter";
import { 
  ArrowRight, Check, Calendar, 
  ChevronDown, ChevronUp,
  Heart, GraduationCap, Baby, Flower2, Cake, BookOpen, Users,
  Edit2, Plus, Trash2, Sparkles, TrendingUp, AlertCircle
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/contexts/ToastContext";
import { SmartTips } from "@/components/SmartTips";

// أيقونات القوالب
const templateIcons: Record<string, any> = {
  "حفل زفاف": Heart,
  "عزاء": Flower2,
  "حفل تخرج": GraduationCap,
  "عقد قران": BookOpen,
  "حفل مولود": Baby,
  "حفل عيد ميلاد": Cake,
};

// نطاقات الميزانية المقترحة حسب نوع المناسبة (لكل شخص)
const costPerPerson: Record<string, { economy: number; balanced: number; luxury: number }> = {
  "حفل زفاف": { economy: 800, balanced: 1500, luxury: 3000 },
  "عزاء": { economy: 100, balanced: 200, luxury: 400 },
  "حفل تخرج": { economy: 300, balanced: 600, luxury: 1200 },
  "عقد قران": { economy: 400, balanced: 800, luxury: 1500 },
  "حفل مولود": { economy: 150, balanced: 300, luxury: 600 },
  "حفل عيد ميلاد": { economy: 100, balanced: 200, luxury: 400 },
  "حفلة شواء": { economy: 50, balanced: 100, luxury: 200 },
};

// نطاقات الميزانية المقترحة حسب نوع المناسبة
const budgetRanges: Record<string, { min: number; max: number; suggested: number }> = {
  "حفل زفاف": { min: 50000, max: 500000, suggested: 150000 },
  "عزاء": { min: 5000, max: 50000, suggested: 15000 },
  "حفل تخرج": { min: 10000, max: 100000, suggested: 30000 },
  "عقد قران": { min: 20000, max: 150000, suggested: 50000 },
  "حفل مولود": { min: 5000, max: 50000, suggested: 15000 },
  "حفل عيد ميلاد": { min: 3000, max: 30000, suggested: 10000 },
  "حفلة شواء": { min: 1000, max: 20000, suggested: 5000 },
};

// اقتراحات عدد الأشخاص
const guestSuggestions = [10, 20, 50, 100, 200, 500];

// مستويات الخدمة
const serviceLevels = [
  { id: "economy", name: "اقتصادي", multiplier: 0.7 },
  { id: "balanced", name: "متوازن", multiplier: 1.0 },
  { id: "luxury", name: "فاخر", multiplier: 1.5 },
];

export default function PlanEvent() {
  const { templateId: urlTemplateId } = useParams<{ templateId?: string }>();
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { showToast } = useToast();
  const getLoginUrl = () => `/api/oauth/login?redirect=${encodeURIComponent("/plan")}`;

  // المرحلة الحالية في التخطيط
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // الحالة الأساسية
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
  const [eventDate, setEventDate] = useState<string>("");
  const [guestCount, setGuestCount] = useState<number>(50);
  const [serviceLevel, setServiceLevel] = useState<string>("balanced");
  const [budget, setBudget] = useState<number>(50000);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [selectedTasks, setSelectedTasks] = useState<Set<number>>(new Set());
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [taskCosts, setTaskCosts] = useState<Record<number, number>>({});
  
  // حالة تعديل المهام
  const [customTasks, setCustomTasks] = useState<Array<{
    id: number;
    name: string;
    description: string;
    category: string;
    estimatedCost: number;
    isCustom?: boolean;
  }>>([]);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<{
    id: number;
    name: string;
    description: string;
    category: string;
    estimatedCost: number;
  } | null>(null);
  const [newTask, setNewTask] = useState({
    name: "",
    description: "",
    category: "",
    estimatedCost: 0,
  });

  // استرجاع القالب المختار من URL أو localStorage
  useEffect(() => {
    if (urlTemplateId) {
      setSelectedTemplateId(parseInt(urlTemplateId));
      setCurrentStep(2);
    } else {
      const savedTemplateId = localStorage.getItem("selectedTemplateId");
      if (savedTemplateId) {
        setSelectedTemplateId(parseInt(savedTemplateId));
        setCurrentStep(2);
      }
    }
  }, [urlTemplateId]);

  // جلب البيانات
  const { data: templates } = trpc.tasks.getTemplates.useQuery();
  const { data: templateTasks } = trpc.tasks.getTemplateTasks.useQuery(
    { templateId: selectedTemplateId! },
    { enabled: !!selectedTemplateId }
  );

  // القالب المختار
  const selectedTemplate = useMemo(() => {
    return templates?.find(t => t.id === selectedTemplateId);
  }, [templates, selectedTemplateId]);

  // تحديث الميزانية المقترحة عند اختيار القالب
  useEffect(() => {
    if (selectedTemplate) {
      const range = budgetRanges[selectedTemplate.name];
      if (range) {
        setBudget(range.suggested);
      }
    }
  }, [selectedTemplate]);

  // تهيئة المهام المخصصة من القالب
  useEffect(() => {
    if (templateTasks && templateTasks.length > 0) {
      setCustomTasks(templateTasks.map(t => {
        // اختيار السعر حسب مستوى الخدمة
        let cost = Number(t.estimatedCost) || 0;
        if (serviceLevel === 'economy' && t.costEconomy) {
          cost = Number(t.costEconomy);
        } else if (serviceLevel === 'luxury' && t.costPremium) {
          cost = Number(t.costPremium);
        }
        return {
          id: t.id,
          name: t.name,
          description: t.description || "",
          category: t.category || "أخرى",
          estimatedCost: Math.round(cost),
        };
      }));
    }
  }, [templateTasks, selectedTemplateId, serviceLevel]);

  // تجميع المهام حسب الفئة
  const tasksByCategory = useMemo(() => {
    if (customTasks.length === 0) return {};
    const grouped: Record<string, typeof customTasks> = {};
    customTasks.forEach(task => {
      const category = task.category || "أخرى";
      if (!grouped[category]) grouped[category] = [];
      grouped[category].push(task);
    });
    return grouped;
  }, [customTasks]);

  // تحديد جميع المهام افتراضياً
  useEffect(() => {
    if (customTasks.length > 0) {
      setSelectedTasks(new Set(customTasks.map(t => t.id)));
      setExpandedCategories(new Set(Object.keys(tasksByCategory)));
    }
  }, [customTasks.length, Object.keys(tasksByCategory).length]);

  // تهيئة التكاليف
  useEffect(() => {
    if (customTasks.length > 0) {
      const initialCosts: Record<number, number> = {};
      customTasks.forEach(task => {
        initialCosts[task.id] = task.estimatedCost;
      });
      setTaskCosts(initialCosts);
    }
  }, [customTasks]);

  // حساب التكلفة لكل شخص حسب نوع المناسبة ومستوى الخدمة
  const perPersonCost = useMemo(() => {
    if (!selectedTemplate) return 0;
    const costs = costPerPerson[selectedTemplate.name];
    if (!costs) return 100; // قيمة افتراضية
    if (serviceLevel === 'economy') return costs.economy;
    if (serviceLevel === 'luxury') return costs.luxury;
    return costs.balanced;
  }, [selectedTemplate, serviceLevel]);

  // التكلفة التقريبية (مهام + تكلفة الضيوف)
  const estimatedCost = useMemo(() => {
    // تكلفة المهام المختارة
    const tasksCost = customTasks.length === 0 ? 0 : customTasks
      .filter(t => selectedTasks.has(t.id))
      .reduce((sum, t) => sum + (taskCosts[t.id] ?? t.estimatedCost), 0);
    
    // تكلفة الضيوف (عدد الضيوف × التكلفة لكل شخص)
    const guestsCost = guestCount * perPersonCost;
    
    return tasksCost + guestsCost;
  }, [customTasks, selectedTasks, taskCosts, guestCount, perPersonCost]);

  // نطاق الميزانية المقترح
  const suggestedBudgetRange = useMemo(() => {
    if (!selectedTemplate) return null;
    return budgetRanges[selectedTemplate.name] || null;
  }, [selectedTemplate]);

  // حالة الميزانية (ضمن النطاق، أعلى، أقل)
  const budgetStatus = useMemo(() => {
    if (!suggestedBudgetRange) return "normal";
    if (estimatedCost > budget * 1.1) return "over";
    if (estimatedCost < budget * 0.5) return "under";
    return "normal";
  }, [estimatedCost, budget, suggestedBudgetRange]);

  // تعديل مهمة
  const handleEditTask = (task: typeof customTasks[0]) => {
    setEditingTask({
      id: task.id,
      name: task.name,
      description: task.description,
      category: task.category,
      estimatedCost: task.estimatedCost,
    });
    setIsEditDialogOpen(true);
  };

  // حفظ تعديل المهمة
  const handleSaveEdit = () => {
    if (!editingTask) return;
    setCustomTasks(prev => prev.map(t => 
      t.id === editingTask.id ? { ...t, ...editingTask } : t
    ));
    setTaskCosts(prev => ({ ...prev, [editingTask.id]: editingTask.estimatedCost }));
    setIsEditDialogOpen(false);
    setEditingTask(null);
    showToast({ type: "success", title: "تم", message: "تم تحديث المهمة" });
  };

  // حذف مهمة
  const handleDeleteTask = (taskId: number) => {
    setCustomTasks(prev => prev.filter(t => t.id !== taskId));
    setSelectedTasks(prev => {
      const newSet = new Set(prev);
      newSet.delete(taskId);
      return newSet;
    });
    showToast({ type: "success", title: "تم", message: "تم حذف المهمة" });
  };

  // إضافة مهمة جديدة
  const handleAddTask = () => {
    if (!newTask.name || !newTask.category) {
      showToast({ type: "error", title: "خطأ", message: "يرجى إدخال اسم المهمة والفئة" });
      return;
    }
    const newId = Date.now();
    const task = {
      id: newId,
      name: newTask.name,
      description: newTask.description,
      category: newTask.category,
      estimatedCost: newTask.estimatedCost,
      isCustom: true,
    };
    setCustomTasks(prev => [...prev, task]);
    setSelectedTasks(prev => new Set([...Array.from(prev), newId]));
    setTaskCosts(prev => ({ ...prev, [newId]: newTask.estimatedCost }));
    setNewTask({ name: "", description: "", category: "", estimatedCost: 0 });
    setIsAddDialogOpen(false);
    showToast({ type: "success", title: "تم", message: "تمت إضافة المهمة" });
  };

  // الفئات المتاحة
  const availableCategories = ["المكان", "الضيافة", "التصوير", "الديكور", "الملابس", "الطعام", "النقل", "الهدايا", "الدعوات", "التجميل", "الترفيه", "الإجراءات", "المتطلبات", "الإقامة", "أخرى"];

  // إنشاء المناسبة
  const createEvent = trpc.tasks.createEvent.useMutation({
    onSuccess: (data) => {
      localStorage.removeItem("selectedTemplateId");
      showToast({ type: "success", title: "تم بنجاح", message: "تم إنشاء مناسبتك" });
      navigate(`/events/${data.id}`);
    },
    onError: (error) => {
      showToast({ type: "error", title: "خطأ", message: error.message });
    },
  });

  // التعامل مع زر الإنشاء
  const handleCreate = () => {
    if (!user) {
      setShowLoginPrompt(true);
      return;
    }

    if (!selectedTemplateId) {
      showToast({ type: "error", title: "خطأ", message: "يرجى اختيار نوع المناسبة" });
      return;
    }

    createEvent.mutate({
      templateId: selectedTemplateId,
      name: selectedTemplate?.name || "مناسبة جديدة",
      eventDate: eventDate || undefined,
      budget: budget,
    });
  };

  // تبديل فئة
  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  // تبديل مهمة
  const toggleTask = (taskId: number) => {
    const newSelected = new Set(selectedTasks);
    if (newSelected.has(taskId)) {
      newSelected.delete(taskId);
    } else {
      newSelected.add(taskId);
    }
    setSelectedTasks(newSelected);
  };

  // اختيار قالب
  const handleSelectTemplate = (templateId: number) => {
    setSelectedTemplateId(templateId);
    localStorage.setItem("selectedTemplateId", templateId.toString());
    setCustomTasks([]);
    setCurrentStep(2);
  };

  const Icon = selectedTemplate ? templateIcons[selectedTemplate.name] || Heart : Heart;

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border/30">
        <div className="container">
          <div className="flex items-center justify-between h-14">
            <Link href="/">
              <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <ArrowRight className="w-4 h-4" />
                رجوع
              </button>
            </Link>

            <span className="text-sm font-medium">{selectedTemplate?.name || "خطط مناسبتك"}</span>

            <div className="w-16" />
          </div>
        </div>
      </header>

      <div className="container pt-20 pb-32">
        <div className="max-w-2xl mx-auto">
          
          {/* المرحلة 1: اختيار نوع المناسبة - تظهر فقط إذا لم يتم اختيار قالب من URL */}
          {!urlTemplateId && (
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${selectedTemplateId ? 'bg-green-500 text-white' : 'bg-foreground text-background'}`}>
                  {selectedTemplateId ? <Check className="w-4 h-4" /> : '1'}
                </div>
                <label className="text-sm font-medium">نوع المناسبة</label>
                {!selectedTemplateId && (
                  <span className="text-xs text-amber-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    مطلوب
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {templates?.map((template) => {
                  const TemplateIcon = templateIcons[template.name] || Heart;
                  const isSelected = selectedTemplateId === template.id;
                  return (
                    <button
                      key={template.id}
                      onClick={() => handleSelectTemplate(template.id)}
                      className={`
                        flex flex-col items-center gap-2 p-4 rounded-lg border transition-all
                        ${isSelected 
                          ? "border-foreground bg-foreground/5 ring-2 ring-foreground/20" 
                          : "border-border/50 hover:border-foreground/30"
                        }
                      `}
                    >
                      <TemplateIcon className={`w-6 h-6 ${isSelected ? "text-foreground" : "text-muted-foreground"}`} />
                      <span className={`text-sm ${isSelected ? "font-medium" : "text-muted-foreground"}`}>
                        {template.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* عرض نوع المناسبة المختارة إذا تم الدخول بقالب من URL */}
          {urlTemplateId && selectedTemplate && (
            <div className="mb-6 p-4 rounded-xl bg-gradient-to-l from-[#8B1538]/10 to-transparent border border-[#8B1538]/20">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#8B1538]/10 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-[#8B1538]" />
                </div>
                <div>
                  <h2 className="font-bold text-lg text-foreground">{selectedTemplate.name}</h2>
                  <p className="text-sm text-muted-foreground">خطط مناسبتك بكل سهولة</p>
                </div>
                <Link href="/plan" className="mr-auto">
                  <button className="text-xs text-muted-foreground hover:text-foreground underline">
                    تغيير النوع
                  </button>
                </Link>
              </div>
            </div>
          )}

          {/* نصائح ذكية */}
          {selectedTemplateId && (
            <div className="mb-6">
              <SmartTips 
                categories={[
                  selectedTemplate?.name?.includes("زفاف") ? "wedding" : 
                  selectedTemplate?.name?.includes("تخرج") ? "graduation" : "planning",
                  "budget"
                ]}
                context={{
                  budgetExceeded: estimatedCost > budget,
                  eventType: selectedTemplate?.name
                }}
                variant="banner"
                maxTips={2}
              />
            </div>
          )}

          {/* باقي المراحل تظهر فقط بعد اختيار النوع */}
          {selectedTemplateId && (
            <>
              {/* المرحلة 2: التفاصيل الأساسية */}
              <div className="mb-8 p-4 rounded-lg bg-muted/30 border border-border/30">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-foreground text-background">
                    2
                  </div>
                  <label className="text-sm font-medium">التفاصيل الأساسية</label>
                </div>

                {/* التاريخ */}
                <div className="mb-4">
                  <label className="text-sm text-muted-foreground mb-2 block">تاريخ المناسبة</label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-border/50 bg-background focus:outline-none focus:border-foreground/30 transition-colors"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                {/* عدد الأشخاص */}
                <div className="mb-6">
                  <label className="text-sm text-muted-foreground mb-3 block flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    عدد الضيوف المتوقع
                    <span className="text-xs text-[#8B1538] font-medium mr-auto">
                      ({perPersonCost.toLocaleString('ar-SA')} ر.س / شخص)
                    </span>
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {guestSuggestions.map((count) => (
                      <button
                        key={count}
                        onClick={() => setGuestCount(count)}
                        className={`relative px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                          guestCount === count
                            ? "bg-gradient-to-br from-[#8B1538] to-[#6B102B] text-white shadow-lg shadow-[#8B1538]/20 scale-105"
                            : "bg-white border-2 border-gray-200 hover:border-[#8B1538]/30 hover:bg-[#8B1538]/5"
                        }`}
                      >
                        <span className="text-lg">{count}</span>
                        {guestCount === count && (
                          <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                            <Check className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">عدد مخصص:</span>
                    <input
                      type="number"
                      value={guestCount}
                      onChange={(e) => setGuestCount(parseInt(e.target.value) || 0)}
                      className="w-24 px-3 py-2 rounded-lg border-2 border-gray-200 bg-white text-sm font-medium focus:outline-none focus:border-[#8B1538]/50 transition-colors"
                      placeholder="آخر"
                    />
                    <span className="text-xs text-muted-foreground">شخص</span>
                  </div>
                  {/* عرض تكلفة الضيوف */}
                  <div className="mt-3 p-3 rounded-lg bg-[#8B1538]/5 border border-[#8B1538]/10">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">تكلفة الضيوف التقديرية:</span>
                      <span className="text-lg font-bold text-[#8B1538]">
                        {(guestCount * perPersonCost).toLocaleString('ar-SA')} ر.س
                      </span>
                    </div>
                  </div>
                </div>

                {/* مستوى الخدمة */}
                <div>
                  <label className="text-sm text-muted-foreground mb-3 block flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    مستوى الخدمة
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {serviceLevels.map((level) => {
                      const isSelected = serviceLevel === level.id;
                      const levelIcons = {
                        economy: "💰",
                        balanced: "⭐",
                        luxury: "💎"
                      };
                      const levelColors = {
                        economy: "from-green-500 to-green-600",
                        balanced: "from-blue-500 to-blue-600",
                        luxury: "from-purple-500 to-purple-600"
                      };
                      return (
                        <button
                          key={level.id}
                          onClick={() => setServiceLevel(level.id)}
                          className={`relative px-4 py-4 rounded-xl text-sm font-medium transition-all ${
                            isSelected
                              ? `bg-gradient-to-br ${levelColors[level.id as keyof typeof levelColors]} text-white shadow-lg scale-105`
                              : "bg-white border-2 border-gray-200 hover:border-gray-300 hover:shadow-md"
                          }`}
                        >
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-2xl">{levelIcons[level.id as keyof typeof levelIcons]}</span>
                            <span className="font-bold">{level.name}</span>
                          </div>
                          {isSelected && (
                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-md">
                              <Check className="w-3 h-3 text-green-500" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-3 p-3 rounded-lg bg-muted/50 border border-border/30">
                    <p className="text-sm text-center">
                      {serviceLevel === "economy" && (
                        <span className="flex items-center justify-center gap-2">
                          <span className="text-green-600 font-medium">خيارات اقتصادية</span>
                          <span className="text-muted-foreground">- جودة مقبولة بأسعار مناسبة</span>
                        </span>
                      )}
                      {serviceLevel === "balanced" && (
                        <span className="flex items-center justify-center gap-2">
                          <span className="text-blue-600 font-medium">توازن مثالي</span>
                          <span className="text-muted-foreground">- جودة عالية بسعر معقول</span>
                        </span>
                      )}
                      {serviceLevel === "luxury" && (
                        <span className="flex items-center justify-center gap-2">
                          <span className="text-purple-600 font-medium">فاخر ومميز</span>
                          <span className="text-muted-foreground">- أفضل الخيارات والخدمات</span>
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* المرحلة 3: المهام */}
              <div className="mb-8 p-4 rounded-xl bg-white border-2 border-gray-100 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold bg-gradient-to-br from-[#8B1538] to-[#6B102B] text-white shadow-md">
                      3
                    </div>
                    <div>
                      <h2 className="text-base font-bold">المهام المقترحة</h2>
                      <p className="text-xs text-muted-foreground">
                        <span className="text-[#8B1538] font-medium">{selectedTasks.size}</span> مهمة مختارة من {customTasks.length}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsAddDialogOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#8B1538]/10 text-[#8B1538] text-sm font-medium hover:bg-[#8B1538]/20 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    إضافة مهمة
                  </button>
                </div>

                {/* قائمة المهام - مفتوحة دائماً */}
                <div className="space-y-3">
                  {Object.entries(tasksByCategory).map(([category, tasks]) => {
                    const isExpanded = expandedCategories.has(category);
                    const selectedInCategory = tasks.filter(t => selectedTasks.has(t.id)).length;
                    const categoryTotal = tasks.reduce((sum, t) => selectedTasks.has(t.id) ? sum + (taskCosts[t.id] ?? t.estimatedCost) : sum, 0);

                    return (
                      <div key={category} className="rounded-xl overflow-hidden border-2 border-gray-100 bg-gray-50/50">
                        <button
                          onClick={() => toggleCategory(category)}
                          className="w-full flex items-center justify-between p-4 hover:bg-gray-100/50 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                              isExpanded ? "bg-[#8B1538] text-white" : "bg-gray-200 text-gray-600"
                            }`}>
                              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </div>
                            <div className="text-right">
                              <span className="font-bold text-sm block">{category}</span>
                              <span className="text-xs text-muted-foreground">
                                {selectedInCategory}/{tasks.length} مهمة
                              </span>
                            </div>
                          </div>
                          <div className="text-left">
                            <span className="text-sm font-bold text-[#8B1538] block">
                              {categoryTotal.toLocaleString('ar-SA')} ر.س
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {isExpanded ? "اضغط للإغلاق" : "اضغط للتفاصيل"}
                            </span>
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="border-t-2 border-gray-100 bg-white">
                            {tasks.map((task, index) => {
                              const isSelected = selectedTasks.has(task.id);
                              return (
                                <div
                                  key={task.id}
                                  className={`flex items-center gap-3 p-4 transition-all ${
                                    index !== tasks.length - 1 ? "border-b border-gray-100" : ""
                                  } ${isSelected ? "bg-[#8B1538]/5" : "hover:bg-gray-50"}`}
                                >
                                  <button
                                    onClick={() => toggleTask(task.id)}
                                    className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                                      isSelected
                                        ? "bg-[#8B1538] border-[#8B1538] text-white shadow-md"
                                        : "border-gray-300 hover:border-[#8B1538]/50"
                                    }`}
                                  >
                                    {isSelected && <Check className="w-4 h-4" />}
                                  </button>

                                  <div className="flex-1 min-w-0">
                                    <p className={`text-sm ${
                                      isSelected ? "font-bold text-foreground" : "text-muted-foreground"
                                    }`}>
                                      {task.name}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-3">
                                    <span className={`text-sm font-medium px-2 py-1 rounded-lg ${
                                      isSelected ? "bg-[#8B1538]/10 text-[#8B1538]" : "bg-gray-100 text-gray-500"
                                    }`}>
                                      {(taskCosts[task.id] ?? task.estimatedCost).toLocaleString('ar-SA')} ر.س
                                    </span>

                                    <button
                                      onClick={() => handleEditTask(task)}
                                      className="p-2 rounded-lg text-gray-400 hover:text-[#8B1538] hover:bg-[#8B1538]/10 transition-colors"
                                    >
                                      <Edit2 className="w-4 h-4" />
                                    </button>

                                    <button
                                      onClick={() => handleDeleteTask(task.id)}
                                      className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* المرحلة 4: الميزانية الذكية */}
              <div className="mb-8 p-4 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-foreground text-background">
                    4
                  </div>
                  <label className="text-sm font-medium">الميزانية الذكية</label>
                </div>

                {/* شريط التقدم البصري */}
                <div className="mb-4">
                  <div className="relative h-8 bg-slate-200 rounded-full overflow-hidden">
                    {/* شريط التكلفة */}
                    <div 
                      className={`absolute top-0 right-0 h-full rounded-full transition-all duration-500 ${
                        estimatedCost > budget ? 'bg-gradient-to-l from-red-500 to-red-400' :
                        estimatedCost > budget * 0.8 ? 'bg-gradient-to-l from-amber-500 to-amber-400' :
                        'bg-gradient-to-l from-green-500 to-green-400'
                      }`}
                      style={{ width: `${Math.min((estimatedCost / budget) * 100, 100)}%` }}
                    />
                    {/* خط الميزانية */}
                    <div className="absolute top-0 left-0 h-full w-1 bg-slate-800" style={{ left: '100%', transform: 'translateX(-100%)' }} />
                    {/* النسبة المئوية */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-sm font-bold text-white drop-shadow-md">
                        {Math.round((estimatedCost / budget) * 100)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* الأرقام الرئيسية */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {/* التكلفة التقديرية */}
                  <div className={`p-3 rounded-lg text-center ${
                    estimatedCost > budget ? 'bg-red-100 border border-red-200' :
                    estimatedCost > budget * 0.8 ? 'bg-amber-100 border border-amber-200' :
                    'bg-green-100 border border-green-200'
                  }`}>
                    <p className="text-xs text-muted-foreground mb-1">التكلفة التقديرية</p>
                    <p className={`text-lg font-bold ${
                      estimatedCost > budget ? 'text-red-600' :
                      estimatedCost > budget * 0.8 ? 'text-amber-600' :
                      'text-green-600'
                    }`}>
                      {estimatedCost.toLocaleString()} ر.س
                    </p>
                  </div>
                  {/* الميزانية */}
                  <div className="p-3 rounded-lg text-center bg-slate-100 border border-slate-200">
                    <p className="text-xs text-muted-foreground mb-1">الميزانية</p>
                    <p className="text-lg font-bold text-slate-800">{budget.toLocaleString()} ر.س</p>
                  </div>
                </div>

                {/* التحليل الذكي */}
                <div className={`p-3 rounded-lg mb-4 ${
                  estimatedCost > budget ? 'bg-red-50 border border-red-200' :
                  estimatedCost > budget * 0.8 ? 'bg-amber-50 border border-amber-200' :
                  'bg-green-50 border border-green-200'
                }`}>
                  {estimatedCost > budget ? (
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-red-700">
                          تجاوزت الميزانية بـ {(estimatedCost - budget).toLocaleString()} ر.س
                        </p>
                        <p className="text-xs text-red-600 mt-1">
                          اقتراح: ألغِ بعض المهام الاختيارية أو زِد الميزانية
                        </p>
                      </div>
                    </div>
                  ) : estimatedCost > budget * 0.8 ? (
                    <div className="flex items-start gap-2">
                      <TrendingUp className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-amber-700">
                          اقتربت من الحد الأقصى - باقي {(budget - estimatedCost).toLocaleString()} ر.س
                        </p>
                        <p className="text-xs text-amber-600 mt-1">
                          تنبيه: احتفظ بهامش للطوارئ
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-green-700">
                          ممتاز! باقي لك {(budget - estimatedCost).toLocaleString()} ر.س
                        </p>
                        <p className="text-xs text-green-600 mt-1">
                          يمكنك إضافة مهام إضافية أو تحسين الخدمات
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* شريط تعديل الميزانية */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs text-muted-foreground">تعديل الميزانية</label>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setBudget(Math.max(budget - 5000, suggestedBudgetRange?.min || 5000))}
                        className="w-6 h-6 rounded-full bg-slate-200 hover:bg-slate-300 flex items-center justify-center text-sm font-bold"
                      >
                        -
                      </button>
                      <span className="text-sm font-medium w-24 text-center">{budget.toLocaleString()}</span>
                      <button 
                        onClick={() => setBudget(Math.min(budget + 5000, suggestedBudgetRange?.max || 500000))}
                        className="w-6 h-6 rounded-full bg-slate-200 hover:bg-slate-300 flex items-center justify-center text-sm font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={suggestedBudgetRange?.min || 5000}
                    max={suggestedBudgetRange?.max || 500000}
                    step="5000"
                    value={budget}
                    onChange={(e) => setBudget(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-foreground [&::-webkit-slider-thumb]:shadow-md"
                  />
                  <div className="flex justify-between mt-1">
                    <span className="text-[10px] text-muted-foreground">{(suggestedBudgetRange?.min || 5000).toLocaleString()}</span>
                    <span className="text-[10px] text-muted-foreground">{(suggestedBudgetRange?.max || 500000).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Footer ثابت */}
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border/30">
        <div className="container py-4">
          <div className="max-w-2xl mx-auto flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">التكلفة التقريبية</p>
              <p className="text-xl font-semibold">{estimatedCost.toLocaleString()} ر.س</p>
            </div>
            <Button
              onClick={handleCreate}
              disabled={createEvent.isPending || !selectedTemplateId}
              className="px-8 rounded-full bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50"
            >
              {createEvent.isPending ? "جاري الإنشاء..." : "ابدأ التخطيط"}
            </Button>
          </div>
        </div>
      </div>

      {/* نافذة تسجيل الدخول */}
      <Dialog open={showLoginPrompt} onOpenChange={setShowLoginPrompt}>
        <DialogContent className="max-w-sm" dir="rtl">
          <DialogHeader>
            <DialogTitle>سجّل لحفظ مناسبتك</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground mt-2">
            لحفظ مناسبتك ومتابعة التخطيط، يرجى تسجيل الدخول أولاً.
          </p>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowLoginPrompt(false)}>
              لاحقاً
            </Button>
            <a href={getLoginUrl()}>
              <Button>تسجيل الدخول</Button>
            </a>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* نافذة تعديل المهمة */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>تعديل المهمة</DialogTitle>
          </DialogHeader>
          {editingTask && (
            <div className="space-y-4 mt-4">
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">الاسم</label>
                <Input
                  value={editingTask.name}
                  onChange={(e) => setEditingTask({ ...editingTask, name: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">الوصف</label>
                <Textarea
                  value={editingTask.description}
                  onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-1.5 block">الفئة</label>
                  <Select
                    value={editingTask.category}
                    onValueChange={(v) => setEditingTask({ ...editingTask, category: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {availableCategories.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1.5 block">التكلفة</label>
                  <Input
                    type="number"
                    value={editingTask.estimatedCost}
                    onChange={(e) => setEditingTask({ ...editingTask, estimatedCost: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>
              <DialogFooter className="gap-2 mt-6">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  إلغاء
                </Button>
                <Button onClick={handleSaveEdit}>
                  حفظ
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* نافذة إضافة مهمة */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>إضافة مهمة</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">الاسم</label>
              <Input
                value={newTask.name}
                onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
                placeholder="مثال: حجز المصور"
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">الوصف</label>
              <Textarea
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">الفئة</label>
                <Select
                  value={newTask.category}
                  onValueChange={(v) => setNewTask({ ...newTask, category: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCategories.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">التكلفة</label>
                <Input
                  type="number"
                  value={newTask.estimatedCost}
                  onChange={(e) => setNewTask({ ...newTask, estimatedCost: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>
            <DialogFooter className="gap-2 mt-6">
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                إلغاء
              </Button>
              <Button onClick={handleAddTask}>
                إضافة
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
