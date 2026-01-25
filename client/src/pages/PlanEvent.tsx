import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Link, useLocation, useParams } from "wouter";
import { 
  ArrowRight, Check, Calendar, 
  ChevronDown, ChevronUp,
  Heart, GraduationCap, Baby, Flower2, Cake, BookOpen,
  Edit2, Plus, Trash2
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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

  // تهيئة المهام المخصصة من القالب
  useEffect(() => {
    if (templateTasks && customTasks.length === 0) {
      setCustomTasks(templateTasks.map(t => ({
        id: t.id,
        name: t.name,
        description: t.description || "",
        category: t.category || "أخرى",
        estimatedCost: Number(t.estimatedCost) || 0,
      })));
    }
  }, [templateTasks]);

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

  // التكلفة التقريبية
  const estimatedCost = useMemo(() => {
    if (customTasks.length === 0) return 0;
    return customTasks
      .filter(t => selectedTasks.has(t.id))
      .reduce((sum, t) => sum + (taskCosts[t.id] ?? t.estimatedCost), 0);
  }, [customTasks, selectedTasks, taskCosts]);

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
  const availableCategories = ["المكان", "الضيافة", "التصوير", "الديكور", "الملابس", "الطعام", "النقل", "الهدايا", "الدعوات", "التجميل", "الترفيه", "الإجراءات", "أخرى"];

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

  const Icon = selectedTemplate ? templateIcons[selectedTemplate.name] || Heart : Heart;

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header - بسيط */}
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
          
          {/* التاريخ */}
          <div className="mb-8">
            <label className="text-sm text-muted-foreground mb-2 block">تاريخ المناسبة</label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-border/50 bg-background focus:outline-none focus:border-foreground/30 transition-colors"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          {/* الميزانية */}
          <div className="mb-12">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm text-muted-foreground">الميزانية</label>
              <span className="text-lg font-semibold">{budget.toLocaleString()} ر.س</span>
            </div>
            <input
              type="range"
              min="5000"
              max="500000"
              step="5000"
              value={budget}
              onChange={(e) => setBudget(parseInt(e.target.value))}
              className="w-full h-1 bg-border rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-foreground"
            />
            <div className="flex justify-between mt-1">
              <span className="text-xs text-muted-foreground">5,000</span>
              <span className="text-xs text-muted-foreground">500,000</span>
            </div>
          </div>

          {/* المهام */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold">المهام</h2>
                <p className="text-sm text-muted-foreground">{selectedTasks.size} مهمة مختارة</p>
              </div>
              <button
                onClick={() => setIsAddDialogOpen(true)}
                className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Plus className="w-4 h-4" />
                إضافة
              </button>
            </div>

            {/* قائمة المهام */}
            <div className="space-y-2">
              {Object.entries(tasksByCategory).map(([category, tasks]) => {
                const isExpanded = expandedCategories.has(category);
                const selectedInCategory = tasks.filter(t => selectedTasks.has(t.id)).length;

                return (
                  <div key={category} className="border border-border/30 rounded-lg overflow-hidden">
                    {/* رأس الفئة */}
                    <button
                      onClick={() => toggleCategory(category)}
                      className="w-full flex items-center justify-between p-4 hover:bg-muted/30 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-medium">{category}</span>
                        <span className="text-xs text-muted-foreground">
                          {selectedInCategory}/{tasks.length}
                        </span>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      )}
                    </button>

                    {/* قائمة المهام */}
                    {isExpanded && (
                      <div className="border-t border-border/30">
                        {tasks.map((task, index) => (
                          <div
                            key={task.id}
                            className={`flex items-center gap-3 p-4 ${index !== tasks.length - 1 ? 'border-b border-border/20' : ''}`}
                          >
                            {/* Checkbox */}
                            <button
                              onClick={() => toggleTask(task.id)}
                              className={`
                                flex-shrink-0 w-5 h-5 rounded border transition-all
                                ${selectedTasks.has(task.id) 
                                  ? "bg-foreground border-foreground" 
                                  : "border-border hover:border-foreground/50"
                                }
                              `}
                            >
                              {selectedTasks.has(task.id) && (
                                <Check className="w-full h-full text-background p-0.5" />
                              )}
                            </button>

                            {/* اسم المهمة */}
                            <div className="flex-1 min-w-0">
                              <span className={`text-sm ${!selectedTasks.has(task.id) ? 'text-muted-foreground' : ''}`}>
                                {task.name}
                              </span>
                            </div>

                            {/* الأدوات */}
                            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={() => handleEditTask(task)}
                                className="p-1 text-muted-foreground/50 hover:text-foreground transition-colors"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteTask(task.id)}
                                className="p-1 text-muted-foreground/50 hover:text-red-500 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                              
                              {/* التكلفة */}
                              {editingTaskId === task.id ? (
                                <input
                                  type="number"
                                  value={taskCosts[task.id] ?? task.estimatedCost}
                                  onChange={(e) => updateTaskCost(task.id, parseInt(e.target.value) || 0)}
                                  className="w-20 px-2 py-1 text-xs border border-border rounded text-left"
                                  autoFocus
                                  onBlur={() => setEditingTaskId(null)}
                                  onKeyDown={(e) => e.key === 'Enter' && setEditingTaskId(null)}
                                />
                              ) : (
                                <button
                                  onClick={() => setEditingTaskId(task.id)}
                                  className="text-xs text-muted-foreground hover:text-foreground transition-colors min-w-[60px] text-left"
                                >
                                  {(taskCosts[task.id] ?? task.estimatedCost).toLocaleString()}
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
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
              disabled={createEvent.isPending}
              className="px-8 rounded-full bg-foreground text-background hover:bg-foreground/90"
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
