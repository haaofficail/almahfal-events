import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Link, useLocation, useParams } from "wouter";
import { 
  ArrowRight, Calendar, 
  Heart, GraduationCap, Baby, Flower2, Cake, Gem,
  Briefcase, UtensilsCrossed, Tent, Users, Sparkles,
  Plus, Lightbulb
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/contexts/ToastContext";
import TaskCard from "@/components/TaskCard";
import SmartBudgetPanel from "@/components/SmartBudgetPanel";
import { calculateBudgetBreakdown, suggestCost, type Task as CostTask } from "@/lib/costCalculator";
import { generateSuggestions, analyzeTaskPrice } from "@/lib/smartAdvisor";

// أيقونات القوالب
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

// نطاقات الميزانية المقترحة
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
  { id: "economy", name: "اقتصادي", multiplier: 0.7, description: "خيارات مناسبة بأسعار معقولة", icon: "💰" },
  { id: "balanced", name: "متوازن", multiplier: 1.0, description: "جودة عالية بسعر معقول", icon: "⭐" },
  { id: "luxury", name: "فاخر", multiplier: 1.5, description: "أفضل الخيارات والخدمات", icon: "💎" },
];

export default function PlanEvent() {
  const { templateId: urlTemplateId } = useParams<{ templateId?: string }>();
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { showToast } = useToast();
  const getLoginUrl = () => `/api/oauth/login?redirect=${encodeURIComponent("/plan")}`;

  // المرحلة الحالية
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);

  // الحالة الأساسية
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
  const [guestCount, setGuestCount] = useState<number>(50);
  const [serviceLevel, setServiceLevel] = useState<string>("balanced");
  const [budget, setBudget] = useState<number>(50000);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  
  // حالة المهام
  const [tasks, setTasks] = useState<CostTask[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<CostTask | null>(null);
  const [newTask, setNewTask] = useState({
    name: "",
    category: "",
    cost: 0,
  });

  // استرجاع القالب من URL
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

  // تحديث الميزانية المقترحة
  useEffect(() => {
    if (selectedTemplate) {
      const range = budgetRanges[selectedTemplate.name];
      if (range) {
        setBudget(range.suggested);
      }
    }
  }, [selectedTemplate]);

  // تهيئة المهام من القالب
  useEffect(() => {
    if (templateTasks && templateTasks.length > 0) {
      const multiplier = serviceLevels.find(l => l.id === serviceLevel)?.multiplier || 1.0;
      
      const convertedTasks: CostTask[] = templateTasks.map(t => {
        let baseCost = Number(t.estimatedCost) || 0;
        
        // تطبيق مستوى الخدمة
        if (serviceLevel === 'economy' && t.costEconomy) {
          baseCost = Number(t.costEconomy);
        } else if (serviceLevel === 'luxury' && t.costPremium) {
          baseCost = Number(t.costPremium);
        }

        return {
          id: t.id.toString(),
          name: t.name,
          category: t.category || "other",
          cost: Math.round(baseCost * multiplier),
          costSource: "template" as const,
          isOptional: false,
          isCustom: false,
          guestDependent: false,
          notes: t.description || undefined,
        };
      });

      setTasks(convertedTasks);
    }
  }, [templateTasks, selectedTemplateId, serviceLevel]);

  // حساب الميزانية
  const budgetBreakdown = useMemo(() => {
    return calculateBudgetBreakdown(tasks, guestCount, budget);
  }, [tasks, guestCount, budget]);

  // الاقتراحات الذكية
  const suggestions = useMemo(() => {
    return generateSuggestions(budgetBreakdown, guestCount, selectedTemplate?.name || "wedding", []);
  }, [budgetBreakdown, guestCount, selectedTemplate]);

  // تحليل أسعار المهام
  const taskPriceAnalyses = useMemo(() => {
    const analyses = new Map();
    tasks.forEach(task => {
      const analysis = analyzeTaskPrice(task, guestCount);
      analyses.set(task.id, analysis);
    });
    return analyses;
  }, [tasks, guestCount]);

  // تجميع التكاليف حسب الفئة
  const categoryCosts = useMemo(() => {
    const grouped: Array<{
      category: string;
      categoryName: string;
      cost: number;
      taskCount: number;
    }> = [];

    const categoryMap = new Map<string, { cost: number; count: number }>();
    
    tasks.forEach(task => {
      const existing = categoryMap.get(task.category) || { cost: 0, count: 0 };
      categoryMap.set(task.category, {
        cost: existing.cost + task.cost,
        count: existing.count + 1
      });
    });

    categoryMap.forEach((value, key) => {
      grouped.push({
        category: key,
        categoryName: getCategoryLabel(key),
        cost: value.cost,
        taskCount: value.count
      });
    });

    return grouped;
  }, [tasks]);

  // تسميات الفئات
  function getCategoryLabel(category: string): string {
    const labels: Record<string, string> = {
      venue: "المكان",
      catering: "الضيافة",
      decoration: "الديكور",
      photography: "التصوير",
      entertainment: "الترفيه",
      sound: "الصوت",
      lighting: "الإضاءة",
      flowers: "الزهور",
      transport: "النقل",
      other: "أخرى"
    };
    return labels[category] || category;
  }

  // إنشاء المناسبة
  const createEvent = trpc.tasks.createEvent.useMutation({
    onSuccess: (data) => {
      localStorage.removeItem("selectedTemplateId");
      showToast({ type: "success", title: "تم", message: "تم إنشاء المناسبة بنجاح" });
      navigate(`/events/${data.id}`);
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

    const selectedTasksData = tasks.map(t => ({
      id: t.id,
      name: t.name,
      category: t.category,
      daysBeforeEvent: 7,
      estimatedCost: t.cost,
      notes: t.notes || "",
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

  // تعديل مهمة
  const handleEditTask = (task: CostTask) => {
    setEditingTask(task);
    setIsEditDialogOpen(true);
  };

  // حفظ تعديل
  const handleSaveEdit = () => {
    if (!editingTask) return;
    setTasks(prev => prev.map(t => t.id === editingTask.id ? editingTask : t));
    setIsEditDialogOpen(false);
    setEditingTask(null);
    showToast({ type: "success", title: "تم", message: "تم تحديث المهمة" });
  };

  // حذف مهمة
  const handleDeleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    showToast({ type: "success", title: "تم", message: "تم حذف المهمة" });
  };

  // إضافة مهمة
  const handleAddTask = () => {
    if (!newTask.name || !newTask.category) {
      showToast({ type: "error", title: "خطأ", message: "يرجى إدخال اسم المهمة والفئة" });
      return;
    }

    const task: CostTask = {
      id: Date.now().toString(),
      name: newTask.name,
      category: newTask.category,
      cost: newTask.cost,
      costSource: "custom",
      isOptional: true,
      isCustom: true,
      guestDependent: false,
    };

    setTasks(prev => [...prev, task]);
    setNewTask({ name: "", category: "", cost: 0 });
    setIsAddDialogOpen(false);
    showToast({ type: "success", title: "تم", message: "تمت إضافة المهمة" });
  };

  const TemplateIcon = selectedTemplate ? (templateIcons[selectedTemplate.name] || Calendar) : Calendar;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 border-b border-slate-700/50">
        <div className="px-5 py-4 flex items-center justify-between">
          <button 
            onClick={() => window.history.back()} 
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowRight className="w-5 h-5" />
            <span className="text-sm">رجوع</span>
          </button>
          <h1 className="text-lg font-bold text-white">
            {selectedTemplate?.name || "اختر نوع المناسبة"}
          </h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="px-5 py-4 pb-32">
        {/* المرحلة 1: اختيار القالب */}
        {currentStep === 1 && (
          <div>
            <div className="text-center mb-8">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">اختر نوع مناسبتك</h2>
              <p className="text-gray-400">سنساعدك في التخطيط لها خطوة بخطوة</p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {templates?.map((template) => {
                const Icon = templateIcons[template.name] || Calendar;
                return (
                  <button
                    key={template.id}
                    onClick={() => handleSelectTemplate(template.id)}
                    className="group relative bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-sm rounded-2xl p-5 border border-slate-700/50 hover:border-[var(--mahfal-primary)]/50 transition-all duration-300 hover:shadow-lg hover:shadow-[var(--mahfal-primary)]/20"
                  >
                    <div className="w-14 h-11 rounded-xl bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="font-bold text-white text-sm text-center">{template.name}</h3>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* المرحلة 2: التخطيط */}
        {currentStep === 2 && selectedTemplate && (
          <div className="space-y-6">
            {/* عدد الضيوف */}
            <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-sm rounded-2xl p-4 border border-slate-700/50">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-white text-lg">عدد الضيوف المتوقع</h2>
                  <p className="text-sm text-gray-400">اختر العدد المناسب لمناسبتك</p>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-3 mb-4">
                {guestSuggestions.map((count) => (
                  <button
                    key={count}
                    onClick={() => setGuestCount(count)}
                    className={`relative py-4 rounded-xl text-center font-bold transition-all ${
                      guestCount === count
                        ? "bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] text-white shadow-lg shadow-[var(--mahfal-primary)]/30"
                        : "bg-slate-700/30 text-gray-300 hover:bg-slate-700/50"
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
              
              <div className="flex items-center gap-3 justify-center">
                <span className="text-sm text-gray-400">عدد مخصص:</span>
                <input
                  type="number"
                  value={guestCount}
                  onChange={(e) => setGuestCount(parseInt(e.target.value) || 0)}
                  className="w-24 px-4 py-2 rounded-xl border border-slate-600 bg-gray-50/50 text-white text-center font-bold focus:outline-none focus:border-[var(--mahfal-primary)]"
                />
                <span className="text-sm text-gray-400">شخص</span>
              </div>
            </div>

            {/* مستوى الخدمة */}
            <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-sm rounded-2xl p-4 border border-slate-700/50">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-white text-lg">مستوى الخدمة</h2>
                  <p className="text-sm text-gray-400">اختر المستوى المناسب لميزانيتك</p>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                {serviceLevels.map((level) => (
                  <button
                    key={level.id}
                    onClick={() => setServiceLevel(level.id)}
                    className={`relative p-5 rounded-xl text-center transition-all ${
                      serviceLevel === level.id
                        ? "bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] text-white shadow-lg shadow-[var(--mahfal-primary)]/30"
                        : "bg-slate-700/30 text-gray-300 hover:bg-slate-700/50"
                    }`}
                  >
                    <div className="text-2xl mb-2">{level.icon}</div>
                    <div className="font-bold mb-1">{level.name}</div>
                    <div className="text-xs opacity-80">{level.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* المهام */}
            <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-sm rounded-2xl p-4 border border-slate-700/50">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="font-bold text-white text-lg">المهام المقترحة</h2>
                    <p className="text-sm text-gray-400">{tasks.length} مهمة</p>
                  </div>
                </div>
                <Button
                  onClick={() => setIsAddDialogOpen(true)}
                  className="bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] hover:opacity-90 text-white"
                >
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة مهمة
                </Button>
              </div>

              <div className="space-y-3">
                {tasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={{
                      id: task.id,
                      name: task.name,
                      category: getCategoryLabel(task.category),
                      baseCost: task.cost,
                      isRequired: !task.isOptional,
                      isCustom: task.isCustom,
                      customCost: task.costSource === "custom" ? task.cost : undefined,
                    }}
                    guestCount={guestCount}
                    priceAnalysis={taskPriceAnalyses.get(task.id)}
                    onEdit={() => handleEditTask(task)}
                    onDelete={() => handleDeleteTask(task.id)}
                    compact={false}
                  />
                ))}
              </div>
            </div>

            {/* الميزانية الذكية */}
            <SmartBudgetPanel
              budget={budget}
              totalCost={budgetBreakdown.totalCost}
              guestCount={guestCount}
              categoryCosts={categoryCosts}
              onBudgetChange={setBudget}
              suggestedBudgets={
                selectedTemplate && budgetRanges[selectedTemplate.name]
                  ? {
                      min: budgetRanges[selectedTemplate.name].min,
                      mid: budgetRanges[selectedTemplate.name].suggested,
                      max: budgetRanges[selectedTemplate.name].max,
                    }
                  : undefined
              }
            />

            {/* الاقتراحات الذكية */}
            {suggestions.length > 0 && (
              <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 backdrop-blur-sm rounded-2xl p-4 border border-amber-500/20">
                <div className="flex items-center gap-3 mb-4">
                  <Lightbulb className="w-6 h-6 text-amber-400" />
                  <h3 className="font-bold text-white">اقتراحات ذكية</h3>
                </div>
                <div className="space-y-3">
                  {suggestions.slice(0, 3).map((suggestion) => (
                    <div
                      key={suggestion.id}
                      className="p-4 rounded-xl bg-gray-50/50 border border-slate-700/50"
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          suggestion.type === "save_money" ? "bg-green-500/20 text-green-400" :
                          suggestion.type === "warning" ? "bg-red-500/20 text-red-400" :
                          "bg-blue-500/20 text-blue-400"
                        }`}>
                          <span className="text-lg">{suggestion.icon}</span>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-white mb-1">{suggestion.title}</h4>
                          <p className="text-sm text-gray-400">{suggestion.description}</p>
                          {suggestion.impact.cost !== 0 && (
                            <p className={`text-xs mt-2 font-medium ${
                              suggestion.impact.cost < 0 ? "text-green-400" : "text-red-400"
                            }`}>
                              {suggestion.impact.cost < 0 ? "توفير" : "إضافة"}: {Math.abs(suggestion.impact.cost).toLocaleString()} ر.س
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer ثابت */}
      <div className="fixed bottom-0 left-0 right-0 backdrop-blur-xl bg-white/90 border-t border-slate-700/50 shadow-2xl">
        <div className="px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 mb-1">التكلفة التقريبية</p>
            <p className="text-2xl font-bold bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] bg-clip-text text-transparent">
              {budgetBreakdown.totalCost.toLocaleString()} ر.س
            </p>
          </div>
          <Button
            onClick={handleCreate}
            disabled={createEvent.isPending || !selectedTemplateId}
            className="px-8 py-4 rounded-full bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] text-white font-bold hover:opacity-90 disabled:opacity-50 shadow-lg shadow-[var(--mahfal-primary)]/30"
          >
            {createEvent.isPending ? "جاري الإنشاء..." : "ابدأ التخطيط"}
          </Button>
        </div>
      </div>

      {/* نافذة تسجيل الدخول */}
      <Dialog open={showLoginPrompt} onOpenChange={setShowLoginPrompt}>
        <DialogContent className="max-w-sm rounded-2xl bg-gray-50 border-slate-700" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-white">سجّل لحفظ مناسبتك</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-400 mt-2">
            لحفظ مناسبتك ومتابعة التخطيط، يرجى تسجيل الدخول أولاً.
          </p>
          <DialogFooter className="mt-4 gap-2">
            <Button variant="outline" onClick={() => setShowLoginPrompt(false)} className="rounded-full border-slate-600 text-white">
              لاحقاً
            </Button>
            <a href={getLoginUrl()}>
              <Button className="rounded-full bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-gold)]">تسجيل الدخول</Button>
            </a>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* نافذة تعديل المهمة */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-sm rounded-2xl bg-gray-50 border-slate-700" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-white">تعديل المهمة</DialogTitle>
          </DialogHeader>
          {editingTask && (
            <div className="space-y-4 mt-4">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">اسم المهمة</label>
                <Input
                  value={editingTask.name}
                  onChange={(e) => setEditingTask({ ...editingTask, name: e.target.value })}
                  className="rounded-xl bg-slate-700/50 border-slate-600 text-white"
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">التكلفة</label>
                <Input
                  type="number"
                  value={editingTask.cost}
                  onChange={(e) => setEditingTask({ ...editingTask, cost: parseInt(e.target.value) || 0 })}
                  className="rounded-xl bg-slate-700/50 border-slate-600 text-white"
                />
              </div>
            </div>
          )}
          <DialogFooter className="mt-4 gap-2">
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} className="rounded-full border-slate-600 text-white">
              إلغاء
            </Button>
            <Button onClick={handleSaveEdit} className="rounded-full bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-gold)]">
              حفظ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* نافذة إضافة مهمة */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-sm rounded-2xl bg-gray-50 border-slate-700" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-white">إضافة مهمة جديدة</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm text-gray-400 mb-2 block">اسم المهمة</label>
              <Input
                value={newTask.name}
                onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
                className="rounded-xl bg-slate-700/50 border-slate-600 text-white"
                placeholder="مثال: تصوير فوتوغرافي"
              />
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-2 block">الفئة</label>
              <Select value={newTask.category} onValueChange={(value) => setNewTask({ ...newTask, category: value })}>
                <SelectTrigger className="rounded-xl bg-slate-700/50 border-slate-600 text-white">
                  <SelectValue placeholder="اختر الفئة" />
                </SelectTrigger>
                <SelectContent className="bg-gray-50 border-slate-700">
                  <SelectItem value="venue">المكان</SelectItem>
                  <SelectItem value="catering">الضيافة</SelectItem>
                  <SelectItem value="decoration">الديكور</SelectItem>
                  <SelectItem value="photography">التصوير</SelectItem>
                  <SelectItem value="entertainment">الترفيه</SelectItem>
                  <SelectItem value="other">أخرى</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-2 block">التكلفة التقديرية</label>
              <Input
                type="number"
                value={newTask.cost}
                onChange={(e) => setNewTask({ ...newTask, cost: parseInt(e.target.value) || 0 })}
                className="rounded-xl bg-slate-700/50 border-slate-600 text-white"
                placeholder="0"
              />
            </div>
          </div>
          <DialogFooter className="mt-4 gap-2">
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} className="rounded-full border-slate-600 text-white">
              إلغاء
            </Button>
            <Button onClick={handleAddTask} className="rounded-full bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-gold)]">
              إضافة
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
