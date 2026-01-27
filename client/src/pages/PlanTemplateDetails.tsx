import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { 
  ArrowRight, Check, Calendar, 
  Clock, DollarSign, Users, Sparkles,
  Plus, AlertCircle, CheckCircle2, Trash2
} from "lucide-react";
import TaskListUnified, { UnifiedTask, getCategoryConfig } from "@/components/TaskListUnified";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { EventTemplate, TemplateTask } from "../../../shared/template-types";

export default function PlanTemplateDetails() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const getLoginUrl = () => `/api/oauth/login?redirect=${encodeURIComponent("/plan/details")}`;

  // القالب المختار
  const [template, setTemplate] = useState<EventTemplate | null>(null);
  
  // المرحلة الحالية
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  
  // بيانات المناسبة
  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [guestCount, setGuestCount] = useState(50);
  const [budget, setBudget] = useState(0); // الميزانية الافتراضية
  
  // المهام المختارة
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  
  // حالة تعديل المهام
  const [customTaskCosts, setCustomTaskCosts] = useState<Record<string, number>>({});
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  
  // المهام المحذوفة (أرشيف)
  const [archivedTasks, setArchivedTasks] = useState<Set<string>>(new Set());
  
  // المهام المخصصة الجديدة
  const [customTasks, setCustomTasks] = useState<TemplateTask[]>([]);
  
  // نافذة إضافة مهمة جديدة
  const [showAddTaskDialog, setShowAddTaskDialog] = useState(false);
  const [newTaskName, setNewTaskName] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState("other");
  const [newTaskCost, setNewTaskCost] = useState(0);
  const [newTaskNotes, setNewTaskNotes] = useState("");
  
  // نافذة تعديل مهمة
  const [showEditTaskDialog, setShowEditTaskDialog] = useState(false);
  const [editingTask, setEditingTask] = useState<TemplateTask | null>(null);
  const [editTaskName, setEditTaskName] = useState("");
  const [editTaskCost, setEditTaskCost] = useState(0);
  const [editTaskNotes, setEditTaskNotes] = useState("");
  
  // mutation لإنشاء المناسبة
  const createEventMutation = trpc.tasks.createEvent.useMutation({
    onSuccess: (data) => {
      localStorage.removeItem("selectedTemplate");
      // حفظ المهام المختارة والمحذوفة
      localStorage.setItem("pendingEventTasks", JSON.stringify({
        eventId: data.id,
        selectedTasks: Array.from(selectedTasks),
        archivedTasks: Array.from(archivedTasks),
        customCosts: customTaskCosts,
      }));
      navigate(`/events/${data.id}`);
    },
    onError: (error) => {
      console.error("Error creating event:", error);
      setIsSaving(false);
    },
  });

  // استرجاع القالب من localStorage
  useEffect(() => {
    const savedTemplate = localStorage.getItem("selectedTemplate");
    if (savedTemplate) {
      try {
        const parsed = JSON.parse(savedTemplate);
        setTemplate(parsed);
        setEventName(parsed.name);
        // لا نعين ميزانية افتراضية - العميل يختار بنفسه
        setBudget(0);
        // تحديد جميع المهام افتراضياً
        const allTasks = new Set<string>(
          parsed.tasks.map((t: TemplateTask) => t.id)
        );
        setSelectedTasks(allTasks);
        // توسيع جميع الفئات
        const categories = new Set<string>(parsed.tasks.map((t: TemplateTask) => t.category));
        // تهيئة التكاليف
        const costs: Record<string, number> = {};
        parsed.tasks.forEach((t: TemplateTask) => {
          costs[t.id] = t.estimatedCost?.min || 0;
        });
        setCustomTaskCosts(costs);
      } catch (e) {
        console.error("Error parsing template:", e);
        navigate("/plan/templates");
      }
    } else {
      navigate("/plan/templates");
    }
  }, []);

  // تجميع المهام حسب الفئة (بما فيها المهام المخصصة)
  const tasksByCategory = useMemo(() => {
    if (!template) return {};
    const grouped: Record<string, TemplateTask[]> = {};
    
    // إضافة مهام القالب (باستثناء المحذوفة)
    template.tasks
      .filter(task => !archivedTasks.has(task.id))
      .forEach(task => {
        const category = task.category || "أخرى";
        if (!grouped[category]) grouped[category] = [];
        grouped[category].push(task);
      });
    
    // إضافة المهام المخصصة
    customTasks.forEach(task => {
      const category = task.category || "أخرى";
      if (!grouped[category]) grouped[category] = [];
      grouped[category].push(task);
    });
    
    return grouped;
  }, [template, customTasks, archivedTasks]);

  // أسماء الفئات بالعربي
  const categoryNames: Record<string, string> = {
    venue: "المكان والقاعة",
    decor: "الديكور والتجهيزات",
    flowers: "الزهور والتنسيقات",
    technical: "الصوت والإضاءة",
    catering: "الضيافة والطعام",
    photography: "التصوير والتوثيق",
    entertainment: "الترفيه والموسيقى",
    attire: "الملابس والمظهر",
    transport: "النقل والمواصلات",
    gifts: "الهدايا والتذكارات",
    admin: "الإدارة والتنظيم",
    other: "أخرى",
    food: "الطعام والضيافة",
    equipment: "المعدات والأدوات",
    safety: "السلامة والأمان",
    activities: "الأنشطة والفعاليات",
    communication: "التواصل والدعوات",
    logistics: "اللوجستيات",
    media: "الإعلام والتغطية",
    protocol: "البروتوكول والتشريفات",
    bride: "العروس",
    groom: "العريس",
    coordination: "التنسيق والإدارة",
    health: "الصحة والسلامة",
    registration: "التسجيل والاستقبال",
    content: "المحتوى والبرنامج",
    speakers: "المتحدثون",
    marketing: "التسويق والإعلان",
    followup: "المتابعة",
    ceremony: "الحفل والمراسم",
    spiritual: "الجانب الروحي",
    charity: "العمل الخيري",
    volunteers: "المتطوعون",
    sports: "الرياضة",
    prizes: "الجوائز",
    participants: "المشاركون",
    camping: "التخييم",
    cooking: "الطبخ",
    games: "الألعاب",
    baby: "المولود",
    family: "العائلة",
    religious: "الجانب الديني",
    graduation: "التخرج",
    academic: "الجانب الأكاديمي",
    celebration: "الاحتفال",
    memories: "الذكريات",
    drinks: "المشروبات",
    program: "البرنامج",
    setup: "التجهيز",
    cleaning: "التنظيف",
    documentation: "التوثيق",
    invitations: "الدعوات",
    seating: "الجلوس",
    parking: "المواقف",
    security: "الأمن",
    medical: "الطبي",
    vip: "كبار الشخصيات",
    reception: "الاستقبال",
    permits: "التصاريح",
    supplies: "المستلزمات",
    budget: "الميزانية",
    contracts: "العقود",
    insurance: "التأمين",
    weather: "الطقس",
    backup: "الخطة البديلة",
    personal: "الشخصي",
    social: "الاجتماعي",
    corporate: "الشركات",
    planning: "التخطيط",
    outdoor: "الأنشطة الخارجية",
    national: "الوطني",
  };

  // حساب التكلفة بناءً على عدد الضيوف
  // الفئات التي تتأثر بعدد الضيوف
  const guestDependentCategories = ['catering', 'food', 'drinks', 'desserts', 'الضيافة', 'الضيافة والطعام', 'الطعام', 'المشروبات'];
  
  // حساب التكلفة المعدلة بناءً على عدد الضيوف
  const getAdjustedCost = (task: TemplateTask): number => {
    // إذا كان هناك تكلفة مخصصة، استخدمها
    if (customTaskCosts[task.id] !== undefined) {
      return customTaskCosts[task.id];
    }
    
    const baseCost = task.estimatedCost?.min || 0;
    const baseGuests = template?.estimatedGuests?.min || 50;
    
    // إذا كانت المهمة تتأثر بعدد الضيوف
    if (guestDependentCategories.includes(task.category.toLowerCase())) {
      // حساب التكلفة للشخص الواحد ثم ضربها في عدد الضيوف
      const costPerGuest = baseCost / baseGuests;
      return Math.round(costPerGuest * guestCount);
    }
    
    return baseCost;
  };

  // حساب التكلفة الإجمالية
  const totalCost = useMemo(() => {
    if (!template) return 0;
    return template.tasks
      .filter(t => selectedTasks.has(t.id))
      .reduce((sum, t) => sum + getAdjustedCost(t), 0);
  }, [template, selectedTasks, customTaskCosts, guestCount]);

  // تبديل اختيار مهمة
  const toggleTask = (taskId: string) => {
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

  // تبديل توسيع فئة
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

  // حفظ المشروع - سنستخدم localStorage مؤقتاً
  const [isSaving, setIsSaving] = useState(false);

  const handleCreateProject = () => {
    if (!user) {
      setShowLoginPrompt(true);
      return;
    }
    if (!template) return;

    setIsSaving(true);

    // تجميع المهام المختارة (بما فيها المهام المخصصة)
    const allTasks = [...template.tasks, ...customTasks];
    const tasksToCreate = allTasks
      .filter(task => selectedTasks.has(task.id) && !archivedTasks.has(task.id))
      .map(task => ({
        id: task.id,
        name: task.name,
        category: task.category,
        daysBeforeEvent: task.daysBeforeEvent,
        estimatedCost: getAdjustedCost(task),
        notes: task.notes,
      }));

    // إنشاء المناسبة في قاعدة البيانات
    createEventMutation.mutate({
      name: eventName,
      description: template.description,
      eventDate: eventDate || undefined,
      budget: totalCost,
      selectedTasks: tasksToCreate,
    });
  };
  
  // حذف مهمة (أرشفة)
  const handleArchiveTask = (taskId: string) => {
    setArchivedTasks(prev => new Set(Array.from(prev).concat(taskId)));
    setSelectedTasks(prev => {
      const newSet = new Set(prev);
      newSet.delete(taskId);
      return newSet;
    });
  };
  
  // استعادة مهمة من الأرشيف
  const handleRestoreTask = (taskId: string) => {
    setArchivedTasks(prev => {
      const newSet = new Set(prev);
      newSet.delete(taskId);
      return newSet;
    });
    setSelectedTasks(prev => new Set(Array.from(prev).concat(taskId)));
  };
  
  // إضافة مهمة مخصصة جديدة
  const handleAddCustomTask = () => {
    if (!newTaskName.trim()) return;
    
    const newTask: TemplateTask = {
      id: `custom-${Date.now()}`,
      name: newTaskName.trim(),
      category: newTaskCategory,
      priority: 2,
      daysBeforeEvent: 7,
      estimatedCost: { min: newTaskCost, max: newTaskCost },
      notes: newTaskNotes.trim() || undefined,
    };
    
    setCustomTasks(prev => [...prev, newTask]);
    setSelectedTasks(prev => new Set(Array.from(prev).concat(newTask.id)));
    setCustomTaskCosts(prev => ({ ...prev, [newTask.id]: newTaskCost }));
    
    // إعادة تعيين الحقول
    setNewTaskName("");
    setNewTaskCategory("other");
    setNewTaskCost(0);
    setNewTaskNotes("");
    setShowAddTaskDialog(false);
  };
  
  // فتح نافذة تعديل مهمة
  const handleOpenEditTask = (task: TemplateTask) => {
    setEditingTask(task);
    setEditTaskName(task.name);
    setEditTaskCost(customTaskCosts[task.id] || task.estimatedCost?.min || 0);
    setEditTaskNotes(task.notes || "");
    setShowEditTaskDialog(true);
  };
  
  // حفظ تعديلات المهمة
  const handleSaveEditTask = () => {
    if (!editingTask) return;
    
    // تحديث التكلفة
    setCustomTaskCosts(prev => ({ ...prev, [editingTask.id]: editTaskCost }));
    
    // إذا كانت مهمة مخصصة، تحديث الاسم والملاحظات
    if (editingTask.id.startsWith('custom-')) {
      setCustomTasks(prev => prev.map(t => 
        t.id === editingTask.id 
          ? { ...t, name: editTaskName, notes: editTaskNotes || undefined, estimatedCost: { min: editTaskCost, max: editTaskCost } }
          : t
      ));
    }
    
    setShowEditTaskDialog(false);
    setEditingTask(null);
  };

  // تنسيق الأرقام
  const formatNumber = (num: number) => {
    return num.toLocaleString("ar-SA");
  };

  if (!template) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-[#8B1538] border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FDF8F3] to-white pb-32" dir="rtl">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-sm border-b border-gray-100">
        <div className="container">
          <div className="flex items-center justify-between h-14">
            <Link href="/plan/templates">
              <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors">
                <ArrowRight className="w-4 h-4" />
                رجوع
              </button>
            </Link>
            <div className="text-center">
              <span className="text-sm font-bold text-[#8B1538]">{template.name}</span>
              <span className="text-xs text-gray-400 block">{template.tasks.length} مهمة</span>
            </div>
            <div className="w-16" />
          </div>
        </div>
      </header>

      <div className="container pt-20 px-5">
        {/* معلومات القالب */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#8B1538] to-[#6B1028] flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-bold text-gray-900 mb-1">{template.name}</h1>
              <p className="text-sm text-gray-500 mb-3">{template.description}</p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" className="bg-[#8B1538]/10 text-[#8B1538]">
                  <Clock className="w-3 h-3 ml-1" />
                  {template.tasks.length} مهمة
                </Badge>
                <Badge variant="secondary" className="bg-green-100 text-green-700">
                  <DollarSign className="w-3 h-3 ml-1" />
                  {formatNumber(template.estimatedBudget.min)} - {formatNumber(template.estimatedBudget.max)} ر.س
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* بيانات المناسبة */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">بيانات المناسبة</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-600 mb-1 block">اسم المناسبة</label>
              <Input
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                placeholder="مثال: حفل زفاف أحمد ونورة"
                className="rounded-xl"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">تاريخ المناسبة</label>
                <Input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="rounded-xl"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">عدد الضيوف</label>
                <Input
                  type="number"
                  value={guestCount}
                  onChange={(e) => setGuestCount(parseInt(e.target.value) || 0)}
                  className="rounded-xl"
                />
              </div>
            </div>
            
            {/* الميزانية */}
            <div className="space-y-4">
              <label className="text-sm font-medium text-gray-700 block">حدد ميزانيتك</label>
              
              {/* المستويات الثلاثة */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setBudget(template.estimatedBudget.min)}
                  className={`p-3 rounded-xl border-2 transition-all text-center ${
                    budget === template.estimatedBudget.min
                      ? "border-[#8B1538] bg-[#8B1538]/5"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <span className="text-lg mb-1 block">💰</span>
                  <span className="text-xs font-medium text-gray-700 block">اقتصادية</span>
                  <span className="text-xs text-gray-500 block">{formatNumber(template.estimatedBudget.min)} ر.س</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBudget(Math.round((template.estimatedBudget.min + template.estimatedBudget.max) / 2))}
                  className={`p-3 rounded-xl border-2 transition-all text-center ${
                    budget === Math.round((template.estimatedBudget.min + template.estimatedBudget.max) / 2)
                      ? "border-[#8B1538] bg-[#8B1538]/5"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <span className="text-lg mb-1 block">⚖️</span>
                  <span className="text-xs font-medium text-gray-700 block">متوازنة</span>
                  <span className="text-xs text-gray-500 block">{formatNumber(Math.round((template.estimatedBudget.min + template.estimatedBudget.max) / 2))} ر.س</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBudget(template.estimatedBudget.max)}
                  className={`p-3 rounded-xl border-2 transition-all text-center ${
                    budget === template.estimatedBudget.max
                      ? "border-[#8B1538] bg-[#8B1538]/5"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <span className="text-lg mb-1 block">✨</span>
                  <span className="text-xs font-medium text-gray-700 block">مميزة</span>
                  <span className="text-xs text-gray-500 block">{formatNumber(template.estimatedBudget.max)} ر.س</span>
                </button>
              </div>

              {/* إدخال مخصص */}
              <div>
                <label className="text-xs text-gray-500 mb-1 block">أو أدخل ميزانية مخصصة:</label>
                <div className="relative">
                  <Input
                    type="number"
                    value={budget || ""}
                    onChange={(e) => setBudget(parseInt(e.target.value) || 0)}
                    className="rounded-xl pl-16"
                    placeholder="أدخل ميزانيتك"
                  />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">ر.س</span>
                </div>
              </div>

              {/* المستشار الذكي */}
              {budget > 0 && (
                <div className={`p-4 rounded-xl border ${
                  budget < template.estimatedBudget.min
                    ? "bg-red-50 border-red-200"
                    : budget <= Math.round((template.estimatedBudget.min + template.estimatedBudget.max) / 2)
                    ? "bg-amber-50 border-amber-200"
                    : budget <= template.estimatedBudget.max
                    ? "bg-green-50 border-green-200"
                    : "bg-blue-50 border-blue-200"
                }`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                      budget < template.estimatedBudget.min
                        ? "bg-red-100"
                        : budget <= Math.round((template.estimatedBudget.min + template.estimatedBudget.max) / 2)
                        ? "bg-amber-100"
                        : budget <= template.estimatedBudget.max
                        ? "bg-green-100"
                        : "bg-blue-100"
                    }`}>
                      {budget < template.estimatedBudget.min ? "🚨" : budget <= Math.round((template.estimatedBudget.min + template.estimatedBudget.max) / 2) ? "💡" : budget <= template.estimatedBudget.max ? "✅" : "🌟"}
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${
                        budget < template.estimatedBudget.min
                          ? "text-red-700"
                          : budget <= Math.round((template.estimatedBudget.min + template.estimatedBudget.max) / 2)
                          ? "text-amber-700"
                          : budget <= template.estimatedBudget.max
                          ? "text-green-700"
                          : "text-blue-700"
                      }`}>
                        {budget < template.estimatedBudget.min
                          ? "ميزانية أقل من السوق"
                          : budget <= Math.round((template.estimatedBudget.min + template.estimatedBudget.max) / 2)
                          ? "ميزانية اقتصادية"
                          : budget <= template.estimatedBudget.max
                          ? "ميزانية مناسبة"
                          : "ميزانية ممتازة"
                        }
                      </p>
                      <p className={`text-xs mt-1 ${
                        budget < template.estimatedBudget.min
                          ? "text-red-600"
                          : budget <= Math.round((template.estimatedBudget.min + template.estimatedBudget.max) / 2)
                          ? "text-amber-600"
                          : budget <= template.estimatedBudget.max
                          ? "text-green-600"
                          : "text-blue-600"
                      }`}>
                        {budget < template.estimatedBudget.min
                          ? `ميزانيتك أقل من الحد الأدنى لهذا النوع (${formatNumber(template.estimatedBudget.min)} ر.س). قد تحتاج لتقليل بعض المهام أو البحث عن بدائل أقل تكلفة.`
                          : budget <= Math.round((template.estimatedBudget.min + template.estimatedBudget.max) / 2)
                          ? "ميزانية جيدة للأساسيات. يمكنك تغطية المهام الرئيسية مع بعض التوفير."
                          : budget <= template.estimatedBudget.max
                          ? "ميزانية مثالية لهذا النوع من المناسبات. يمكنك تغطية جميع المهام بجودة عالية."
                          : "ميزانية ممتازة! يمكنك إضافة لمسات إضافية وخدمات مميزة لجعل مناسبتك استثنائية."
                        }
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* مقارنة التكلفة بالميزانية */}
              {budget > 0 && totalCost > 0 && (
                <div className={`p-3 rounded-lg ${
                  totalCost > budget ? "bg-red-50" : "bg-green-50"
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">التكلفة الحالية:</span>
                    <span className={`text-sm font-bold ${
                      totalCost > budget ? "text-red-600" : "text-green-600"
                    }`}>{formatNumber(totalCost)} ر.س</span>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-sm text-gray-600">الميزانية:</span>
                    <span className="text-sm font-bold text-gray-700">{formatNumber(budget)} ر.س</span>
                  </div>
                  <div className="flex items-center justify-between mt-1 pt-1 border-t border-gray-200">
                    <span className="text-sm text-gray-600">{totalCost > budget ? "الفرق:" : "المتبقي:"}</span>
                    <span className={`text-sm font-bold ${
                      totalCost > budget ? "text-red-600" : "text-green-600"
                    }`}>
                      {totalCost > budget ? "+" : ""}{formatNumber(Math.abs(budget - totalCost))} ر.س
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* قائمة المهام - التصميم الموحد */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">قائمة المهام</h2>
            <Badge variant="secondary">
              {selectedTasks.size} / {template.tasks.length} مختارة
            </Badge>
          </div>

          <TaskListUnified
            tasks={[...template.tasks, ...customTasks]
              .filter(task => !archivedTasks.has(task.id))
              .map(task => ({
                id: task.id,
                name: task.name,
                category: task.category,
                estimatedCost: getAdjustedCost(task),
                notes: task.notes,
                daysBeforeEvent: task.daysBeforeEvent,
              }))}
            mode="select"
            selectedTasks={selectedTasks}
            onToggleTask={(taskId) => toggleTask(String(taskId))}
            onEditTask={(task) => {
              const originalTask = [...template.tasks, ...customTasks].find(t => t.id === task.id);
              if (originalTask) handleOpenEditTask(originalTask);
            }}
            onDeleteTask={(taskId) => handleArchiveTask(String(taskId))}
            showCost={true}
            showActions={true}
          />
          
          {/* زر إضافة مهمة جديدة */}
          <button
            onClick={() => setShowAddTaskDialog(true)}
            className="w-full mt-4 p-3 rounded-xl border-2 border-dashed border-gray-300 text-gray-500 hover:border-[#8B1538] hover:text-[#8B1538] transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            إضافة مهمة جديدة
          </button>
        </div>

        {/* قسم الأرشيف - المهام المحذوفة */}
        {archivedTasks.size > 0 && (
          <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-gray-600 flex items-center gap-2">
                <Trash2 className="w-4 h-4" />
                المهام المحذوفة (أرشيف)
              </h3>
              <Badge variant="secondary" className="text-xs">
                {archivedTasks.size} مهمة
              </Badge>
            </div>
            <div className="space-y-2">
              {template.tasks
                .filter(task => archivedTasks.has(task.id))
                .map(task => (
                  <div
                    key={task.id}
                    className="p-3 rounded-lg bg-white border border-gray-200 flex items-center justify-between"
                  >
                    <div className="flex-1">
                      <span className="text-sm text-gray-500 line-through">{task.name}</span>
                      {task.estimatedCost && (
                        <span className="text-xs text-gray-400 mr-2">
                          ({formatNumber(task.estimatedCost.min)} ر.س)
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => handleRestoreTask(task.id)}
                      className="px-3 py-1.5 text-xs bg-[#8B1538] text-white rounded-lg hover:bg-[#6B1028] transition-colors"
                    >
                      استعادة
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* نصائح القالب */}
        {template.tips && template.tips.length > 0 && (
          <div className="bg-amber-50 rounded-2xl p-5 border border-amber-200 mb-6">
            <h3 className="text-sm font-bold text-amber-800 mb-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              نصائح مهمة
            </h3>
            <ul className="space-y-2">
              {template.tips.map((tip, index) => (
                <li key={index} className="text-sm text-amber-700 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* شريط التكلفة والحفظ */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg">
        <div className="container">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-sm text-gray-500">التكلفة التقريبية</span>
              <p className="text-xl font-bold text-[#8B1538]">{formatNumber(totalCost)} ر.س</p>
            </div>
            <div className="text-left">
              <span className="text-sm text-gray-500">المهام المختارة</span>
              <p className="text-lg font-bold text-gray-900">{selectedTasks.size} مهمة</p>
            </div>
          </div>
          <Button
            onClick={handleCreateProject}
            disabled={isSaving || selectedTasks.size === 0}
            className="w-full h-12 bg-[#8B1538] hover:bg-[#6B1028] text-white rounded-xl text-base font-medium"
          >
            {isSaving ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                جاري الحفظ...
              </span>
            ) : (
              "ابدأ التخطيط"
            )}
          </Button>
        </div>
      </div>

      {/* نافذة تسجيل الدخول */}
      <Dialog open={showLoginPrompt} onOpenChange={setShowLoginPrompt}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>تسجيل الدخول مطلوب</DialogTitle>
          </DialogHeader>
          <p className="text-gray-600 text-sm">
            يجب تسجيل الدخول لحفظ خطة مناسبتك ومتابعة التقدم.
          </p>
          <DialogFooter className="flex gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowLoginPrompt(false)}>
              إلغاء
            </Button>
            <a href={getLoginUrl()}>
              <Button className="bg-[#8B1538] hover:bg-[#6B1028]">
                تسجيل الدخول
              </Button>
            </a>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* نافذة إضافة مهمة جديدة */}
      <Dialog open={showAddTaskDialog} onOpenChange={setShowAddTaskDialog}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>إضافة مهمة جديدة</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">اسم المهمة *</label>
              <Input
                value={newTaskName}
                onChange={(e) => setNewTaskName(e.target.value)}
                placeholder="مثال: حجز المصور"
                className="text-right"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">الفئة</label>
              <Select value={newTaskCategory} onValueChange={setNewTaskCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(categoryNames).map(([key, name]) => (
                    <SelectItem key={key} value={key}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">التكلفة التقريبية (ر.س)</label>
              <Input
                type="number"
                value={newTaskCost}
                onChange={(e) => setNewTaskCost(Number(e.target.value))}
                placeholder="0"
                className="text-right"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">ملاحظات (اختياري)</label>
              <Textarea
                value={newTaskNotes}
                onChange={(e) => setNewTaskNotes(e.target.value)}
                placeholder="أي تفاصيل إضافية..."
                className="text-right"
                rows={2}
              />
            </div>
          </div>
          <DialogFooter className="flex gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowAddTaskDialog(false)}>
              إلغاء
            </Button>
            <Button 
              onClick={handleAddCustomTask}
              disabled={!newTaskName.trim()}
              className="bg-[#8B1538] hover:bg-[#6B1028]"
            >
              إضافة
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* نافذة تعديل مهمة */}
      <Dialog open={showEditTaskDialog} onOpenChange={setShowEditTaskDialog}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>تعديل المهمة</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">اسم المهمة</label>
              <Input
                value={editTaskName}
                onChange={(e) => setEditTaskName(e.target.value)}
                disabled={editingTask ? !editingTask.id.startsWith('custom-') : false}
                className="text-right"
              />
              {editingTask && !editingTask.id.startsWith('custom-') && (
                <p className="text-xs text-gray-400 mt-1">لا يمكن تعديل اسم المهام الأساسية</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">التكلفة (ر.س)</label>
              <Input
                type="number"
                value={editTaskCost}
                onChange={(e) => setEditTaskCost(Number(e.target.value))}
                className="text-right"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">ملاحظات</label>
              <Textarea
                value={editTaskNotes}
                onChange={(e) => setEditTaskNotes(e.target.value)}
                disabled={editingTask ? !editingTask.id.startsWith('custom-') : false}
                className="text-right"
                rows={2}
              />
            </div>
          </div>
          <DialogFooter className="flex gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowEditTaskDialog(false)}>
              إلغاء
            </Button>
            <Button 
              onClick={handleSaveEditTask}
              className="bg-[#8B1538] hover:bg-[#6B1028]"
            >
              حفظ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
