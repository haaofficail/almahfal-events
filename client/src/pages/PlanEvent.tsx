import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Link, useLocation, useParams } from "wouter";
import { 
  ArrowLeft, ArrowRight, Check, Calendar, Wallet, 
  Clock, Sparkles, ChevronDown, ChevronUp,
  Heart, GraduationCap, Baby, Flower2, Cake, BookOpen,
  Store, User, CheckCircle2
} from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

// أيقونات القوالب
const templateIcons: Record<string, any> = {
  "حفل زفاف": Heart,
  "عزاء": Flower2,
  "حفل تخرج": GraduationCap,
  "عقد قران": BookOpen,
  "حفل مولود": Baby,
  "حفل عيد ميلاد": Cake,
};

// أيقونات فئات المهام
const categoryIcons: Record<string, any> = {
  "المكان": Store,
  "الضيافة": Cake,
  "التصوير": Calendar,
  "الديكور": Sparkles,
  "الملابس": User,
  "default": Check,
};

export default function PlanEvent() {
  const { templateId: urlTemplateId } = useParams<{ templateId?: string }>();
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { showToast } = useToast();
  const getLoginUrl = () => `/api/oauth/login?redirect=${encodeURIComponent("/plan")}`;

  // الحالة
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
  const [eventDate, setEventDate] = useState<string>("");
  const [budget, setBudget] = useState<number>(50000);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [selectedTasks, setSelectedTasks] = useState<Set<number>>(new Set());
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [taskCosts, setTaskCosts] = useState<Record<number, number>>({});
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);

  // استرجاع القالب المختار من URL أو localStorage
  useEffect(() => {
    if (urlTemplateId) {
      setSelectedTemplateId(parseInt(urlTemplateId));
    } else {
      const savedTemplateId = localStorage.getItem("selectedTemplateId");
      if (savedTemplateId) {
        setSelectedTemplateId(parseInt(savedTemplateId));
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

  // تجميع المهام حسب الفئة
  const tasksByCategory = useMemo(() => {
    if (!templateTasks) return {};
    const grouped: Record<string, typeof templateTasks> = {};
    templateTasks.forEach(task => {
      const category = task.category || "أخرى";
      if (!grouped[category]) grouped[category] = [];
      grouped[category].push(task);
    });
    return grouped;
  }, [templateTasks]);

  // تحديد جميع المهام افتراضياً
  useEffect(() => {
    if (templateTasks) {
      setSelectedTasks(new Set(templateTasks.map(t => t.id)));
      // فتح جميع الفئات
      setExpandedCategories(new Set(Object.keys(tasksByCategory)));
    }
  }, [templateTasks]);

  // تهيئة التكاليف من القالب
  useEffect(() => {
    if (templateTasks) {
      const initialCosts: Record<number, number> = {};
      templateTasks.forEach(task => {
        initialCosts[task.id] = Number(task.estimatedCost) || 0;
      });
      setTaskCosts(initialCosts);
    }
  }, [templateTasks]);

  // التكلفة التقريبية
  const estimatedCost = useMemo(() => {
    if (!templateTasks) return 0;
    return templateTasks
      .filter(t => selectedTasks.has(t.id))
      .reduce((sum, t) => sum + (taskCosts[t.id] ?? (Number(t.estimatedCost) || 0)), 0);
  }, [templateTasks, selectedTasks, taskCosts]);

  // تحديث تكلفة مهمة
  const updateTaskCost = (taskId: number, cost: number) => {
    setTaskCosts(prev => ({ ...prev, [taskId]: cost }));
  };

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

  const Icon = selectedTemplate ? templateIcons[selectedTemplate.name] || Sparkles : Sparkles;

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b border-border/50 sticky top-0 z-50">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowRight className="w-4 h-4" />
                رجوع
              </Button>
            </Link>

            <div className="flex items-center gap-2">
              <Icon className="w-5 h-5 text-primary" />
              <span className="font-bold">{selectedTemplate?.name || "خطط مناسبتك"}</span>
            </div>

            <div className="w-20" /> {/* Spacer */}
          </div>
        </div>
      </header>

      <div className="container py-8">
        <div className="max-w-4xl mx-auto">
          {/* القسم الأول: التاريخ والميزانية */}
          <div className="bg-white rounded-2xl border border-border/50 p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* التاريخ */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-3">
                  <Calendar className="w-4 h-4" />
                  تاريخ المناسبة
                </label>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-muted/30 focus:outline-none focus:ring-2 focus:ring-primary/20 text-lg"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              {/* الميزانية */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-3">
                  <Wallet className="w-4 h-4" />
                  الميزانية التقريبية
                </label>
                <div className="relative">
                  <input
                    type="range"
                    min="5000"
                    max="500000"
                    step="5000"
                    value={budget}
                    onChange={(e) => setBudget(parseInt(e.target.value))}
                    className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                  <div className="flex justify-between mt-2">
                    <span className="text-sm text-muted-foreground">5,000 ر.س</span>
                    <span className="text-lg font-bold text-primary">{budget.toLocaleString()} ر.س</span>
                    <span className="text-sm text-muted-foreground">500,000 ر.س</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* القسم الثاني: المهام */}
          <div className="bg-white rounded-2xl border border-border/50 overflow-hidden mb-6">
            <div className="p-6 border-b border-border/50">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">المهام المقترحة</h2>
                  <p className="text-muted-foreground text-sm mt-1">
                    {selectedTasks.size} مهمة مختارة
                  </p>
                </div>
                <div className="text-left">
                  <p className="text-sm text-muted-foreground">التكلفة التقريبية</p>
                  <p className="text-2xl font-bold text-primary">{estimatedCost.toLocaleString()} ر.س</p>
                </div>
              </div>
            </div>

            {/* قائمة المهام حسب الفئة */}
            <div className="divide-y divide-border/50">
              {Object.entries(tasksByCategory).map(([category, tasks]) => {
                const CategoryIcon = categoryIcons[category] || categoryIcons.default;
                const isExpanded = expandedCategories.has(category);
                const selectedInCategory = tasks.filter(t => selectedTasks.has(t.id)).length;

                return (
                  <div key={category}>
                    {/* رأس الفئة */}
                    <button
                      onClick={() => toggleCategory(category)}
                      className="w-full flex items-center justify-between p-4 hover:bg-muted/30 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                          <CategoryIcon className="w-5 h-5 text-primary" />
                        </div>
                        <div className="text-right">
                          <h3 className="font-bold">{category}</h3>
                          <p className="text-sm text-muted-foreground">
                            {selectedInCategory} من {tasks.length} مهمة
                          </p>
                        </div>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-muted-foreground" />
                      )}
                    </button>

                    {/* قائمة المهام */}
                    {isExpanded && (
                      <div className="px-4 pb-4 space-y-2">
                        {tasks.map((task) => (
                          <button
                            key={task.id}
                            onClick={() => toggleTask(task.id)}
                            className={`
                              w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all
                              ${selectedTasks.has(task.id) 
                                ? "border-primary bg-primary/5" 
                                : "border-border/50 hover:border-border"
                              }
                            `}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`
                                w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
                                ${selectedTasks.has(task.id) 
                                  ? "border-primary bg-primary text-white" 
                                  : "border-muted-foreground/30"
                                }
                              `}>
                                {selectedTasks.has(task.id) && <Check className="w-4 h-4" />}
                              </div>
                              <div className="text-right">
                                <h4 className="font-medium">{task.name}</h4>
                                {task.description && (
                                  <p className="text-sm text-muted-foreground line-clamp-1">
                                    {task.description}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                              {editingTaskId === task.id ? (
                                <div className="flex items-center gap-1">
                                  <input
                                    type="number"
                                    value={taskCosts[task.id] ?? (Number(task.estimatedCost) || 0)}
                                    onChange={(e) => updateTaskCost(task.id, parseInt(e.target.value) || 0)}
                                    className="w-24 px-2 py-1 text-sm border border-border rounded-lg text-left"
                                    min="0"
                                    step="100"
                                    autoFocus
                                    onBlur={() => setEditingTaskId(null)}
                                    onKeyDown={(e) => e.key === 'Enter' && setEditingTaskId(null)}
                                  />
                                  <span className="text-xs text-muted-foreground">ر.س</span>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setEditingTaskId(task.id)}
                                  className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors px-2 py-1 rounded hover:bg-primary/5"
                                  title="انقر للتعديل"
                                >
                                  {(taskCosts[task.id] ?? (Number(task.estimatedCost) || 0)).toLocaleString()} ر.س
                                </button>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* زر الإنشاء */}
          <div className="sticky bottom-0 bg-gradient-to-t from-background via-background to-transparent py-6">
            <Button
              onClick={handleCreate}
              disabled={createEvent.isPending}
              className="w-full py-6 text-lg font-bold rounded-xl"
              size="lg"
            >
              {createEvent.isPending ? (
                <span className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  جاري الإنشاء...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  ابدأ التخطيط
                </span>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* نافذة تسجيل الدخول */}
      {showLoginPrompt && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <User className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-2xl font-bold mb-4">سجّل لحفظ مناسبتك</h3>
            <p className="text-muted-foreground mb-8">
              لحفظ خطتك ومتابعة التقدم، سجّل دخولك بنقرة واحدة
            </p>
            <div className="space-y-3">
              <a href={getLoginUrl()} className="block">
                <Button className="w-full py-6 text-lg" size="lg">
                  تسجيل الدخول
                </Button>
              </a>
              <Button 
                variant="ghost" 
                className="w-full"
                onClick={() => setShowLoginPrompt(false)}
              >
                رجوع
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
