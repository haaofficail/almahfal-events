import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Link, useLocation, useParams } from "wouter";
import { 
  ArrowRight, Check, Calendar, 
  ChevronDown, ChevronUp,
  Heart, GraduationCap, Baby, Flower2, Cake, BookOpen, Users,
  Edit2, Plus, Trash2, Sparkles, TrendingUp, AlertCircle, Gem,
  Briefcase, UtensilsCrossed, Tent
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/contexts/ToastContext";
import { SmartTips } from "@/components/SmartTips";

// أيقونات القوالب - موحدة مع الصفحة الرئيسية
const templateIcons: Record<string, any> = {
  "حفل زفاف": Gem,
  "حفل خطوبة": Heart,
  "عزاء": Flower2,
  "حفل تخرج": GraduationCap,
  "عقد قران": Gem,
  "حفل مولود": Baby,
  "حفل عيد ميلاد": Cake,
  "اجتماع عمل": Briefcase,
  "عزيمة": UtensilsCrossed,
  "كشتة": Tent,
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

// مستويات الخدمة - بدون إيموجي، بأيقونات راقية
const serviceLevels = [
  { id: "economy", name: "اقتصادي", multiplier: 0.7, description: "خيارات مناسبة بأسعار معقولة" },
  { id: "balanced", name: "متوازن", multiplier: 1.0, description: "جودة عالية بسعر معقول" },
  { id: "luxury", name: "فاخر", multiplier: 1.5, description: "أفضل الخيارات والخدمات" },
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
    if (!costs) return 100;
    if (serviceLevel === 'economy') return costs.economy;
    if (serviceLevel === 'luxury') return costs.luxury;
    return costs.balanced;
  }, [selectedTemplate, serviceLevel]);

  // التكلفة التقريبية
  const estimatedCost = useMemo(() => {
    const tasksCost = customTasks.length === 0 ? 0 : customTasks
      .filter(t => selectedTasks.has(t.id))
      .reduce((sum, t) => sum + (taskCosts[t.id] ?? t.estimatedCost), 0);
    const guestsCost = guestCount * perPersonCost;
    return tasksCost + guestsCost;
  }, [customTasks, selectedTasks, taskCosts, guestCount, perPersonCost]);

  // نطاق الميزانية المقترح
  const suggestedBudgetRange = useMemo(() => {
    if (!selectedTemplate) return null;
    return budgetRanges[selectedTemplate.name] || null;
  }, [selectedTemplate]);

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

  // تبديل حالة المهمة
  const toggleTask = (taskId: number) => {
    setSelectedTasks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(taskId)) {
        newSet.delete(taskId);
      } else {
        newSet.add(taskId);
      }
      return newSet;
    });
  };

  // تبديل الفئة
  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      return newSet;
    });
  };

  // إنشاء المناسبة
  const createEvent = trpc.tasks.createEvent.useMutation({
    onSuccess: (data) => {
      localStorage.removeItem("selectedTemplateId");
      showToast({ type: "success", title: "تم", message: "تم إنشاء المناسبة بنجاح" });
      navigate(`/event/${data.id}`);
    },
    onError: (error) => {
      showToast({ type: "error", title: "خطأ", message: error.message });
    },
  });

  const handleCreate = () => {
    if (!user) {
      setShowLoginPrompt(true);
      return;
    }
    if (!selectedTemplateId) {
      showToast({ type: "error", title: "خطأ", message: "يرجى اختيار نوع المناسبة" });
      return;
    }
    // تحضير المهام المختارة للإرسال
    const selectedTasksData = customTasks
      .filter(t => selectedTasks.has(t.id))
      .map(t => ({
        id: t.id.toString(),
        name: t.name,
        category: t.category,
        daysBeforeEvent: 7, // افتراضي
        estimatedCost: taskCosts[t.id] ?? t.estimatedCost,
        notes: t.description,
      }));

    createEvent.mutate({
      templateId: selectedTemplateId,
      name: selectedTemplate?.name || "مناسبة جديدة",
      budget,
      selectedTasks: selectedTasksData,
    });
  };

  // اختيار قالب
  const handleSelectTemplate = (templateId: number) => {
    setSelectedTemplateId(templateId);
    localStorage.setItem("selectedTemplateId", templateId.toString());
    setCurrentStep(2);
    navigate(`/plan/${templateId}`);
  };

  // الفئات المتاحة
  const availableCategories = useMemo(() => {
    return Object.keys(tasksByCategory);
  }, [tasksByCategory]);

  // أيقونة القالب
  const TemplateIcon = selectedTemplate ? (templateIcons[selectedTemplate.name] || Calendar) : Calendar;

  return (
    <div className="min-h-screen bg-[#FAFAFA]" dir="rtl">
      {/* Header */}
      <header className="bg-white sticky top-0 z-50 border-b border-[#E5E5E5]">
        <div className="px-5 py-4 flex items-center justify-between">
          <button onClick={() => window.history.back()} className="flex items-center gap-2 text-[#666]">
            <ArrowRight className="w-5 h-5" />
            <span className="text-sm">رجوع</span>
          </button>
          <h1 className="text-lg font-bold text-[#1A1A1A]">
            {selectedTemplate?.name || "اختر نوع المناسبة"}
          </h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="px-5 py-6 pb-32">
        {/* المرحلة 1: اختيار القالب */}
        {currentStep === 1 && (
          <div>
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">اختر نوع مناسبتك</h2>
              <p className="text-sm text-[#666]">سنساعدك في التخطيط لها خطوة بخطوة</p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {templates?.map((template) => {
                const Icon = templateIcons[template.name] || Calendar;
                return (
                  <button
                    key={template.id}
                    onClick={() => handleSelectTemplate(template.id)}
                    className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-all text-center"
                  >
                    <div className="w-12 h-12 rounded-xl bg-[#8B1538]/10 flex items-center justify-center mx-auto mb-2">
                      <Icon className="w-6 h-6 text-[#8B1538]" />
                    </div>
                    <h3 className="font-medium text-[#1A1A1A] text-sm">{template.name}</h3>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* المرحلة 2+: التخطيط */}
        {currentStep >= 2 && selectedTemplate && (
          <>
            {/* قسم عدد الضيوف */}
            <div className="bg-white rounded-2xl p-5 shadow-sm mb-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-[#8B1538] flex items-center justify-center">
                  <Users className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-[#1A1A1A]">عدد الضيوف المتوقع</h2>
                  <p className="text-xs text-[#999]">({perPersonCost.toLocaleString('ar-SA')} ر.س / شخص)</p>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-2 mb-4">
                {guestSuggestions.map((count) => (
                  <button
                    key={count}
                    onClick={() => setGuestCount(count)}
                    className={`relative py-3 rounded-xl text-center font-medium transition-all ${
                      guestCount === count
                        ? "bg-[#8B1538] text-white shadow-lg"
                        : "bg-[#F5F5F5] text-[#1A1A1A] hover:bg-[#8B1538]/10"
                    }`}
                  >
                    {count}
                    {guestCount === count && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
              
              <div className="flex items-center gap-3">
                <span className="text-sm text-[#666]">عدد مخصص:</span>
                <input
                  type="number"
                  value={guestCount}
                  onChange={(e) => setGuestCount(parseInt(e.target.value) || 0)}
                  className="w-20 px-3 py-2 rounded-xl border border-[#E5E5E5] bg-white text-center font-medium focus:outline-none focus:border-[#8B1538]"
                />
                <span className="text-sm text-[#666]">شخص</span>
              </div>
              
              <div className="mt-4 p-3 rounded-xl bg-[#8B1538]/5 border border-[#8B1538]/10">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#666]">تكلفة الضيوف التقديرية:</span>
                  <span className="text-lg font-bold text-[#8B1538]">
                    {(guestCount * perPersonCost).toLocaleString('ar-SA')} ر.س
                  </span>
                </div>
              </div>
            </div>

            {/* قسم مستوى الخدمة */}
            <div className="bg-white rounded-2xl p-5 shadow-sm mb-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-[#8B1538] flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <h2 className="font-bold text-[#1A1A1A]">مستوى الخدمة</h2>
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                {serviceLevels.map((level) => {
                  const isSelected = serviceLevel === level.id;
                  const levelIcons = {
                    economy: <span className="text-lg">💰</span>,
                    balanced: <span className="text-lg">⭐</span>,
                    luxury: <span className="text-lg">💎</span>
                  };
                  return (
                    <button
                      key={level.id}
                      onClick={() => setServiceLevel(level.id)}
                      className={`relative p-4 rounded-xl text-center transition-all ${
                        isSelected
                          ? "bg-[#8B1538] text-white shadow-lg"
                          : "bg-[#F5F5F5] text-[#1A1A1A] hover:bg-[#8B1538]/10"
                      }`}
                    >
                      <div className="flex flex-col items-center gap-2">
                        {levelIcons[level.id as keyof typeof levelIcons]}
                        <span className="font-bold text-sm">{level.name}</span>
                      </div>
                      {isSelected && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
              
              <div className="mt-4 p-3 rounded-xl bg-[#F5F5F5]">
                <p className="text-sm text-center text-[#666]">
                  <span className="font-medium text-[#8B1538]">
                    {serviceLevels.find(l => l.id === serviceLevel)?.name}
                  </span>
                  {" - "}
                  {serviceLevels.find(l => l.id === serviceLevel)?.description}
                </p>
              </div>
            </div>

            {/* قسم المهام */}
            <div className="bg-white rounded-2xl p-5 shadow-sm mb-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#8B1538] flex items-center justify-center">
                    <span className="text-white font-bold text-sm">3</span>
                  </div>
                  <div>
                    <h2 className="font-bold text-[#1A1A1A]">المهام المقترحة</h2>
                    <p className="text-xs text-[#999]">
                      <span className="text-[#8B1538] font-medium">{selectedTasks.size}</span> مهمة مختارة من {customTasks.length}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsAddDialogOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#8B1538]/10 text-[#8B1538] text-sm font-medium hover:bg-[#8B1538]/20 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  إضافة مهمة
                </button>
              </div>

              <div className="space-y-3">
                {Object.entries(tasksByCategory).map(([category, tasks]) => {
                  const isExpanded = expandedCategories.has(category);
                  const selectedInCategory = tasks.filter(t => selectedTasks.has(t.id)).length;
                  const categoryTotal = tasks.reduce((sum, t) => selectedTasks.has(t.id) ? sum + (taskCosts[t.id] ?? t.estimatedCost) : sum, 0);

                  return (
                    <div key={category} className="rounded-xl overflow-hidden border border-[#E5E5E5]">
                      <button
                        onClick={() => toggleCategory(category)}
                        className="w-full flex items-center justify-between p-4 bg-[#FAFAFA] hover:bg-[#F5F5F5] transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                            isExpanded ? "bg-[#8B1538] text-white" : "bg-[#E5E5E5] text-[#666]"
                          }`}>
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-sm text-[#1A1A1A]">{category}</span>
                            <span className="text-xs text-[#999] block">
                              {selectedInCategory}/{tasks.length} مهمة
                            </span>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-[#8B1538]">
                          {categoryTotal.toLocaleString('ar-SA')} ر.س
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-[#E5E5E5] bg-white">
                          {tasks.map((task, index) => {
                            const isSelected = selectedTasks.has(task.id);
                            return (
                              <div
                                key={task.id}
                                className={`flex items-center gap-3 p-4 transition-all ${
                                  index !== tasks.length - 1 ? "border-b border-[#F5F5F5]" : ""
                                } ${isSelected ? "bg-[#8B1538]/5" : "hover:bg-[#FAFAFA]"}`}
                              >
                                <button
                                  onClick={() => toggleTask(task.id)}
                                  className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                                    isSelected
                                      ? "bg-[#8B1538] border-[#8B1538] text-white"
                                      : "border-[#E5E5E5] hover:border-[#8B1538]/50"
                                  }`}
                                >
                                  {isSelected && <Check className="w-4 h-4" />}
                                </button>

                                <div className="flex-1 min-w-0">
                                  <p className={`text-sm ${isSelected ? "font-bold text-[#1A1A1A]" : "text-[#666]"}`}>
                                    {task.name}
                                  </p>
                                </div>

                                <div className="flex items-center gap-2">
                                  <span className={`text-sm font-medium px-2 py-1 rounded-lg ${
                                    isSelected ? "bg-[#8B1538]/10 text-[#8B1538]" : "bg-[#F5F5F5] text-[#999]"
                                  }`}>
                                    {(taskCosts[task.id] ?? task.estimatedCost).toLocaleString('ar-SA')} ر.س
                                  </span>

                                  <button
                                    onClick={() => handleEditTask(task)}
                                    className="p-2 rounded-lg text-[#999] hover:text-[#8B1538] hover:bg-[#8B1538]/10 transition-colors"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </button>

                                  <button
                                    onClick={() => handleDeleteTask(task.id)}
                                    className="p-2 rounded-lg text-[#999] hover:text-red-500 hover:bg-red-50 transition-colors"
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

            {/* قسم الميزانية */}
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-[#1A1A1A] flex items-center justify-center">
                  <span className="text-white font-bold text-sm">4</span>
                </div>
                <h2 className="font-bold text-[#1A1A1A]">الميزانية الذكية</h2>
              </div>

              {/* شريط التقدم */}
              <div className="mb-4">
                <div className="relative h-8 bg-[#F5F5F5] rounded-full overflow-hidden">
                  <div 
                    className={`absolute top-0 right-0 h-full rounded-full transition-all duration-500 ${
                      estimatedCost > budget ? 'bg-red-500' :
                      estimatedCost > budget * 0.8 ? 'bg-amber-500' :
                      'bg-green-500'
                    }`}
                    style={{ width: `${Math.min((estimatedCost / budget) * 100, 100)}%` }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-bold text-white drop-shadow-md">
                      {Math.round((estimatedCost / budget) * 100)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* الأرقام */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className={`p-4 rounded-xl text-center ${
                  estimatedCost > budget ? 'bg-red-50 border border-red-200' :
                  estimatedCost > budget * 0.8 ? 'bg-amber-50 border border-amber-200' :
                  'bg-green-50 border border-green-200'
                }`}>
                  <p className="text-xs text-[#666] mb-1">التكلفة التقديرية</p>
                  <p className={`text-lg font-bold ${
                    estimatedCost > budget ? 'text-red-600' :
                    estimatedCost > budget * 0.8 ? 'text-amber-600' :
                    'text-green-600'
                  }`}>
                    {estimatedCost.toLocaleString()} ر.س
                  </p>
                </div>
                <div className="p-4 rounded-xl text-center bg-[#F5F5F5]">
                  <p className="text-xs text-[#666] mb-1">الميزانية</p>
                  <p className="text-lg font-bold text-[#1A1A1A]">{budget.toLocaleString()} ر.س</p>
                </div>
              </div>

              {/* التحليل */}
              <div className={`p-4 rounded-xl mb-4 ${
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
                  <span className="text-xs text-[#666]">تعديل الميزانية</span>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setBudget(Math.max(budget - 5000, suggestedBudgetRange?.min || 5000))}
                      className="w-8 h-8 rounded-full bg-[#F5F5F5] hover:bg-[#E5E5E5] flex items-center justify-center font-bold"
                    >
                      -
                    </button>
                    <span className="text-sm font-medium w-24 text-center">{budget.toLocaleString()}</span>
                    <button 
                      onClick={() => setBudget(Math.min(budget + 5000, suggestedBudgetRange?.max || 500000))}
                      className="w-8 h-8 rounded-full bg-[#F5F5F5] hover:bg-[#E5E5E5] flex items-center justify-center font-bold"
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
                  className="w-full h-2 bg-[#E5E5E5] rounded-full appearance-none cursor-pointer accent-[#8B1538]"
                />
                <div className="flex justify-between mt-1">
                  <span className="text-[10px] text-[#999]">{(suggestedBudgetRange?.min || 5000).toLocaleString()}</span>
                  <span className="text-[10px] text-[#999]">{(suggestedBudgetRange?.max || 500000).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Footer ثابت */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E5E5E5] shadow-lg">
        <div className="px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#999]">التكلفة التقريبية</p>
            <p className="text-xl font-bold text-[#1A1A1A]">{estimatedCost.toLocaleString()} ر.س</p>
          </div>
          <Button
            onClick={handleCreate}
            disabled={createEvent.isPending || !selectedTemplateId}
            className="px-8 rounded-full bg-[#8B1538] text-white hover:bg-[#722F37] disabled:opacity-50"
          >
            {createEvent.isPending ? "جاري الإنشاء..." : "ابدأ التخطيط"}
          </Button>
        </div>
      </div>

      {/* نافذة تسجيل الدخول */}
      <Dialog open={showLoginPrompt} onOpenChange={setShowLoginPrompt}>
        <DialogContent className="max-w-sm rounded-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-[#1A1A1A]">سجّل لحفظ مناسبتك</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-[#666] mt-2">
            لحفظ مناسبتك ومتابعة التخطيط، يرجى تسجيل الدخول أولاً.
          </p>
          <DialogFooter className="mt-4 gap-2">
            <Button variant="outline" onClick={() => setShowLoginPrompt(false)} className="rounded-full">
              لاحقاً
            </Button>
            <a href={getLoginUrl()}>
              <Button className="rounded-full bg-[#8B1538] hover:bg-[#722F37]">تسجيل الدخول</Button>
            </a>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* نافذة تعديل المهمة */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-sm rounded-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-[#1A1A1A]">تعديل المهمة</DialogTitle>
          </DialogHeader>
          {editingTask && (
            <div className="space-y-4 mt-4">
              <div>
                <label className="text-sm text-[#666] mb-1 block">اسم المهمة</label>
                <Input
                  value={editingTask.name}
                  onChange={(e) => setEditingTask({ ...editingTask, name: e.target.value })}
                  className="rounded-xl"
                />
              </div>
              <div>
                <label className="text-sm text-[#666] mb-1 block">الوصف</label>
                <Textarea
                  value={editingTask.description}
                  onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                  className="rounded-xl"
                />
              </div>
              <div>
                <label className="text-sm text-[#666] mb-1 block">التكلفة التقديرية</label>
                <Input
                  type="number"
                  value={editingTask.estimatedCost}
                  onChange={(e) => setEditingTask({ ...editingTask, estimatedCost: parseInt(e.target.value) || 0 })}
                  className="rounded-xl"
                />
              </div>
            </div>
          )}
          <DialogFooter className="mt-4 gap-2">
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} className="rounded-full">
              إلغاء
            </Button>
            <Button onClick={handleSaveEdit} className="rounded-full bg-[#8B1538] hover:bg-[#722F37]">
              حفظ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* نافذة إضافة مهمة */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-sm rounded-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-[#1A1A1A]">إضافة مهمة جديدة</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm text-[#666] mb-1 block">اسم المهمة</label>
              <Input
                value={newTask.name}
                onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
                placeholder="مثال: حجز المصور"
                className="rounded-xl"
              />
            </div>
            <div>
              <label className="text-sm text-[#666] mb-1 block">الفئة</label>
              <Select value={newTask.category} onValueChange={(value) => setNewTask({ ...newTask, category: value })}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="اختر الفئة" />
                </SelectTrigger>
                <SelectContent>
                  {availableCategories.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                  <SelectItem value="أخرى">أخرى</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm text-[#666] mb-1 block">الوصف (اختياري)</label>
              <Textarea
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                className="rounded-xl"
              />
            </div>
            <div>
              <label className="text-sm text-[#666] mb-1 block">التكلفة التقديرية</label>
              <Input
                type="number"
                value={newTask.estimatedCost}
                onChange={(e) => setNewTask({ ...newTask, estimatedCost: parseInt(e.target.value) || 0 })}
                className="rounded-xl"
              />
            </div>
          </div>
          <DialogFooter className="mt-4 gap-2">
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} className="rounded-full">
              إلغاء
            </Button>
            <Button onClick={handleAddTask} className="rounded-full bg-[#8B1538] hover:bg-[#722F37]">
              إضافة
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
