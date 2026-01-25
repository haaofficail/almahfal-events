import { useState, useMemo } from "react";
import { Link, useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ArrowRight, Plus, Check, Clock, Calendar, MapPin,
  Wallet, ChevronDown, ChevronUp, Store, User, Sparkles,
  CheckCircle2, Circle, Building2, Phone, ExternalLink
} from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

// أيقونات الفئات
const categoryIcons: Record<string, any> = {
  "المكان": Building2,
  "الضيافة": Store,
  "التصوير": Calendar,
  "الديكور": Sparkles,
  "الملابس": User,
  "default": Check,
};

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { showToast } = useToast();
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(["all"]));
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    name: "",
    category: "",
    estimatedCost: "",
  });

  const eventId = parseInt(id || "0");
  const { data: event, isLoading, refetch } = trpc.tasks.getEventById.useQuery({ eventId });
  
  const createTask = trpc.tasks.createTask.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تمت إضافة المهمة" });
      setIsAddTaskOpen(false);
      setNewTask({ name: "", category: "", estimatedCost: "" });
      refetch();
    },
    onError: (error) => {
      showToast({ type: "error", title: "خطأ", message: error.message });
    },
  });

  const completeTask = trpc.tasks.completeTask.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تم إكمال المهمة" });
      refetch();
    },
  });

  // تجميع المهام حسب الفئة
  const tasksByCategory = useMemo(() => {
    if (!event?.tasks) return {};
    const grouped: Record<string, typeof event.tasks> = {};
    event.tasks.forEach(task => {
      const category = task.category || "أخرى";
      if (!grouped[category]) grouped[category] = [];
      grouped[category].push(task);
    });
    return grouped;
  }, [event?.tasks]);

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

  // إضافة مهمة
  const handleAddTask = () => {
    if (!newTask.name.trim()) {
      showToast({ type: "error", title: "خطأ", message: "يرجى إدخال اسم المهمة" });
      return;
    }
    createTask.mutate({
      eventId,
      name: newTask.name,
      category: newTask.category || undefined,
      estimatedCost: newTask.estimatedCost ? parseFloat(newTask.estimatedCost) : undefined,
      executionType: "manual",
      priority: "medium",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">المناسبة غير موجودة</h2>
          <Link href="/my-events">
            <Button>العودة للمناسبات</Button>
          </Link>
        </div>
      </div>
    );
  }

  // حساب الأيام المتبقية
  const daysLeft = event.eventDate 
    ? Math.ceil((new Date(event.eventDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header - بسيط وثابت */}
      <header className="bg-white border-b border-border/50 sticky top-0 z-50">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <Link href="/my-events">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowRight className="w-4 h-4" />
                مناسباتي
              </Button>
            </Link>

            <h1 className="font-bold text-lg">{event.name}</h1>

            <Dialog open={isAddTaskOpen} onOpenChange={setIsAddTaskOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2">
                  <Plus className="w-4 h-4" />
                  مهمة
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-sm" dir="rtl">
                <DialogHeader>
                  <DialogTitle>إضافة مهمة</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <Input
                    placeholder="اسم المهمة"
                    value={newTask.name}
                    onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
                  />
                  <Select value={newTask.category} onValueChange={(v) => setNewTask({ ...newTask, category: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="الفئة (اختياري)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="المكان">المكان</SelectItem>
                      <SelectItem value="الضيافة">الضيافة</SelectItem>
                      <SelectItem value="التصوير">التصوير</SelectItem>
                      <SelectItem value="الديكور">الديكور</SelectItem>
                      <SelectItem value="الملابس">الملابس</SelectItem>
                      <SelectItem value="أخرى">أخرى</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    placeholder="التكلفة التقريبية (اختياري)"
                    value={newTask.estimatedCost}
                    onChange={(e) => setNewTask({ ...newTask, estimatedCost: e.target.value })}
                  />
                  <Button onClick={handleAddTask} disabled={createTask.isPending} className="w-full">
                    {createTask.isPending ? "جاري الإضافة..." : "إضافة"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {/* الملخص العلوي - كل شيء في لمحة */}
      <div className="bg-gradient-to-b from-primary/5 to-background py-6">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            {/* شريط التقدم الكبير */}
            <div className="bg-white rounded-2xl border border-border/50 p-6 mb-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center">
                    <span className="text-2xl font-bold text-primary">{event.stats.progressPercent}%</span>
                  </div>
                  <div>
                    <h2 className="font-bold text-lg">التقدم</h2>
                    <p className="text-muted-foreground text-sm">
                      {event.stats.completedTasks} من {event.stats.totalTasks} مهمة
                    </p>
                  </div>
                </div>
                {daysLeft !== null && daysLeft > 0 && (
                  <div className="text-left">
                    <p className="text-3xl font-bold text-primary">{daysLeft}</p>
                    <p className="text-sm text-muted-foreground">يوم متبقي</p>
                  </div>
                )}
              </div>
              <Progress value={event.stats.progressPercent} className="h-3" />
            </div>

            {/* البطاقات الثلاث */}
            <div className="grid grid-cols-3 gap-3">
              {/* التاريخ */}
              <div className="bg-white rounded-xl border border-border/50 p-4 text-center">
                <Calendar className="w-6 h-6 text-primary mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">التاريخ</p>
                <p className="font-bold text-sm">
                  {event.eventDate 
                    ? new Date(event.eventDate).toLocaleDateString("ar-SA", { month: "short", day: "numeric" })
                    : "غير محدد"
                  }
                </p>
              </div>

              {/* التكلفة */}
              <div className="bg-white rounded-xl border border-border/50 p-4 text-center">
                <Wallet className="w-6 h-6 text-primary mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">التكلفة</p>
                <p className="font-bold text-sm">{event.stats.totalCost.toLocaleString()}</p>
              </div>

              {/* المتبقي */}
              <div className="bg-white rounded-xl border border-border/50 p-4 text-center">
                <Clock className="w-6 h-6 text-orange-500 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">المتبقي</p>
                <p className="font-bold text-sm text-orange-600">{event.stats.remainingAmount.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* قائمة المهام */}
      <div className="container py-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl border border-border/50 overflow-hidden">
            {/* رأس القائمة */}
            <div className="p-4 border-b border-border/50 flex items-center justify-between">
              <h3 className="font-bold">المهام</h3>
              <Badge variant="secondary">
                {event.stats.completedTasks}/{event.stats.totalTasks}
              </Badge>
            </div>

            {/* المهام حسب الفئة */}
            <div className="divide-y divide-border/50">
              {Object.entries(tasksByCategory).map(([category, tasks]) => {
                const CategoryIcon = categoryIcons[category] || categoryIcons.default;
                const isExpanded = expandedCategories.has(category) || expandedCategories.has("all");
                const completedInCategory = tasks.filter(t => t.status === "completed").length;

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
                          <h4 className="font-bold">{category}</h4>
                          <p className="text-sm text-muted-foreground">
                            {completedInCategory}/{tasks.length}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Progress value={(completedInCategory / tasks.length) * 100} className="w-20 h-2" />
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-muted-foreground" />
                        )}
                      </div>
                    </button>

                    {/* قائمة المهام */}
                    {isExpanded && (
                      <div className="px-4 pb-4 space-y-2">
                        {tasks.map((task) => (
                          <div
                            key={task.id}
                            className={`
                              flex items-center justify-between p-4 rounded-xl border-2 transition-all
                              ${task.status === "completed" 
                                ? "border-green-200 bg-green-50/50" 
                                : "border-border/50 hover:border-primary/30"
                              }
                            `}
                          >
                            <div className="flex items-center gap-3 flex-1">
                              {/* زر الإكمال */}
                              <button
                                onClick={() => {
                                  if (task.status !== "completed") {
                                    completeTask.mutate({ taskId: task.id });
                                  }
                                }}
                                className={`
                                  w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all
                                  ${task.status === "completed" 
                                    ? "border-green-500 bg-green-500 text-white" 
                                    : "border-muted-foreground/30 hover:border-primary hover:bg-primary/5"
                                  }
                                `}
                              >
                                {task.status === "completed" ? (
                                  <Check className="w-5 h-5" />
                                ) : (
                                  <Circle className="w-5 h-5 text-muted-foreground/30" />
                                )}
                              </button>

                              {/* تفاصيل المهمة */}
                              <div className="flex-1">
                                <h5 className={`font-medium ${task.status === "completed" ? "line-through text-muted-foreground" : ""}`}>
                                  {task.name}
                                </h5>
                                <div className="flex items-center gap-3 mt-1">
                                  {/* نوع التنفيذ */}
                                  <Badge variant="secondary" className="text-xs">
                                    {task.executionType === "mahfal" ? "عبر محفل" : 
                                     task.executionType === "external" ? "جهة خارجية" : "يدوي"}
                                  </Badge>
                                  {/* التكلفة */}
                                  {task.estimatedCost && Number(task.estimatedCost) > 0 && (
                                    <span className="text-xs text-muted-foreground">
                                      {Number(task.estimatedCost).toLocaleString()} ر.س
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* زر التفاصيل */}
                            {task.status !== "completed" && (
                              <Link href={`/task/${task.id}`}>
                                <Button variant="ghost" size="sm" className="text-primary">
                                  <ExternalLink className="w-4 h-4" />
                                </Button>
                              </Link>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* رسالة إذا لم توجد مهام */}
              {Object.keys(tasksByCategory).length === 0 && (
                <div className="p-12 text-center">
                  <Sparkles className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                  <h4 className="font-bold text-lg mb-2">لا توجد مهام بعد</h4>
                  <p className="text-muted-foreground mb-4">أضف مهمتك الأولى للبدء</p>
                  <Button onClick={() => setIsAddTaskOpen(true)}>
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة مهمة
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
