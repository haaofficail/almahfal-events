import { useState, useMemo, useEffect } from "react";
import { Link, useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowRight, Plus, Check, Clock, Calendar, MapPin,
  Wallet, ChevronDown, ChevronUp, Store, User, Sparkles,
  CheckCircle2, Circle, Building2, Phone, ExternalLink,
  Users, Edit2, Trash2, GripVertical, FileText, Image,
  UserPlus, Settings, MoreVertical
} from "lucide-react";
import { useToast } from "@/contexts/ToastContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// أيقونات الفئات
const categoryIcons: Record<string, any> = {
  "المكان": Building2,
  "الضيافة": Store,
  "التصوير": Calendar,
  "الديكور": Sparkles,
  "الملابس": User,
  "الطعام": Store,
  "النقل": MapPin,
  "الهدايا": Sparkles,
  "الدعوات": FileText,
  "التجميل": User,
  "الترفيه": Sparkles,
  "الإجراءات": FileText,
  "المتطلبات": Check,
  "التواصل": Phone,
  "التخطيط": Settings,
  "الإقامة": Building2,
  "default": Check,
};

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { showToast } = useToast();
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(["all"]));
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [isEditTaskOpen, setIsEditTaskOpen] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("tasks");
  
  const [newTask, setNewTask] = useState({
    name: "",
    description: "",
    category: "",
    estimatedCost: "",
    dueDate: "",
    priority: "medium",
  });

  const [inviteData, setInviteData] = useState({
    name: "",
    phone: "",
    email: "",
    role: "member",
  });

  const eventId = parseInt(id || "0");
  const { data: event, isLoading, refetch } = trpc.tasks.getEventById.useQuery({ eventId });
  
  // عداد تنازلي للمناسبة
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  
  useEffect(() => {
    if (!event?.eventDate) return;
    
    const calculateCountdown = () => {
      const eventTime = new Date(event.eventDate!).getTime();
      const now = Date.now();
      const diff = eventTime - now;
      
      if (diff <= 0) {
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      setCountdown({ days, hours, minutes, seconds });
    };
    
    calculateCountdown();
    const interval = setInterval(calculateCountdown, 1000);
    
    return () => clearInterval(interval);
  }, [event?.eventDate]);
  const { data: members, refetch: refetchMembers } = trpc.tasks.getEventMembers.useQuery({ eventId });
  
  const createTask = trpc.tasks.createTask.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تمت إضافة المهمة" });
      setIsAddTaskOpen(false);
      setNewTask({ name: "", description: "", category: "", estimatedCost: "", dueDate: "", priority: "medium" });
      refetch();
    },
    onError: (error) => {
      showToast({ type: "error", title: "خطأ", message: error.message });
    },
  });

  const updateTask = trpc.tasks.updateTask.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تم تحديث المهمة" });
      setIsEditTaskOpen(false);
      setSelectedTask(null);
      refetch();
    },
    onError: (error) => {
      showToast({ type: "error", title: "خطأ", message: error.message });
    },
  });

  const deleteTask = trpc.tasks.deleteTask.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تم حذف المهمة" });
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

  const inviteMember = trpc.tasks.inviteMember.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تم إرسال الدعوة" });
      setIsInviteOpen(false);
      setInviteData({ name: "", phone: "", email: "", role: "member" });
      refetchMembers();
    },
    onError: (error) => {
      showToast({ type: "error", title: "خطأ", message: error.message });
    },
  });

  const removeMember = trpc.tasks.removeMember.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تم إزالة العضو" });
      refetchMembers();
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
      description: newTask.description || undefined,
      category: newTask.category || undefined,
      estimatedCost: newTask.estimatedCost ? parseFloat(newTask.estimatedCost) : undefined,
      dueDate: newTask.dueDate || undefined,
      priority: newTask.priority as "low" | "medium" | "high",
    });
  };

  // تعديل مهمة
  const handleEditTask = () => {
    if (!selectedTask) return;
    updateTask.mutate({
      taskId: selectedTask.id,
      name: selectedTask.name,
      description: selectedTask.description,
      category: selectedTask.category,
      estimatedCost: selectedTask.estimatedCost ? parseFloat(selectedTask.estimatedCost) : undefined,
      priority: selectedTask.priority,
      notes: selectedTask.notes,
    });
  };

  // دعوة عضو
  const handleInvite = () => {
    if (!inviteData.name.trim()) {
      showToast({ type: "error", title: "خطأ", message: "يرجى إدخال اسم العضو" });
      return;
    }
    inviteMember.mutate({
      eventId,
      name: inviteData.name,
      phone: inviteData.phone || undefined,
      email: inviteData.email || undefined,
      role: inviteData.role as "admin" | "member" | "viewer",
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
      {/* Header */}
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

            <div className="flex items-center gap-2">
              {/* زر دعوة أعضاء */}
              <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <UserPlus className="w-4 h-4" />
                    دعوة
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-sm" dir="rtl">
                  <DialogHeader>
                    <DialogTitle>دعوة عضو للمناسبة</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 mt-4">
                    <Input
                      placeholder="اسم العضو"
                      value={inviteData.name}
                      onChange={(e) => setInviteData({ ...inviteData, name: e.target.value })}
                    />
                    <Input
                      placeholder="رقم الجوال (اختياري)"
                      value={inviteData.phone}
                      onChange={(e) => setInviteData({ ...inviteData, phone: e.target.value })}
                    />
                    <Input
                      placeholder="البريد الإلكتروني (اختياري)"
                      type="email"
                      value={inviteData.email}
                      onChange={(e) => setInviteData({ ...inviteData, email: e.target.value })}
                    />
                    <Select value={inviteData.role} onValueChange={(v) => setInviteData({ ...inviteData, role: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="الصلاحية" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">مدير (تعديل كامل)</SelectItem>
                        <SelectItem value="member">عضو (تنفيذ المهام)</SelectItem>
                        <SelectItem value="viewer">مشاهد (قراءة فقط)</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button onClick={handleInvite} disabled={inviteMember.isPending} className="w-full">
                      {inviteMember.isPending ? "جاري الإرسال..." : "إرسال الدعوة"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              {/* زر إضافة مهمة */}
              <Dialog open={isAddTaskOpen} onOpenChange={setIsAddTaskOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-2">
                    <Plus className="w-4 h-4" />
                    مهمة
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md" dir="rtl">
                  <DialogHeader>
                    <DialogTitle>إضافة مهمة جديدة</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 mt-4">
                    <Input
                      placeholder="اسم المهمة *"
                      value={newTask.name}
                      onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
                    />
                    <Textarea
                      placeholder="وصف المهمة (اختياري)"
                      value={newTask.description}
                      onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                      rows={3}
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <Select value={newTask.category} onValueChange={(v) => setNewTask({ ...newTask, category: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="الفئة" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="المكان">المكان</SelectItem>
                          <SelectItem value="الطعام">الطعام</SelectItem>
                          <SelectItem value="الضيافة">الضيافة</SelectItem>
                          <SelectItem value="التصوير">التصوير</SelectItem>
                          <SelectItem value="الديكور">الديكور</SelectItem>
                          <SelectItem value="الملابس">الملابس</SelectItem>
                          <SelectItem value="التجميل">التجميل</SelectItem>
                          <SelectItem value="النقل">النقل</SelectItem>
                          <SelectItem value="الهدايا">الهدايا</SelectItem>
                          <SelectItem value="الدعوات">الدعوات</SelectItem>
                          <SelectItem value="الترفيه">الترفيه</SelectItem>
                          <SelectItem value="أخرى">أخرى</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select value={newTask.priority} onValueChange={(v) => setNewTask({ ...newTask, priority: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="الأولوية" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="high">عالية</SelectItem>
                          <SelectItem value="medium">متوسطة</SelectItem>
                          <SelectItem value="low">منخفضة</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <Input
                        type="number"
                        placeholder="التكلفة التقريبية"
                        value={newTask.estimatedCost}
                        onChange={(e) => setNewTask({ ...newTask, estimatedCost: e.target.value })}
                      />
                      <Input
                        type="date"
                        placeholder="تاريخ الاستحقاق"
                        value={newTask.dueDate}
                        onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                      />
                    </div>
                    <Button onClick={handleAddTask} disabled={createTask.isPending} className="w-full">
                      {createTask.isPending ? "جاري الإضافة..." : "إضافة المهمة"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      {/* الملخص العلوي */}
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
                <div className="flex items-center gap-4">
                  {/* عدد الأعضاء */}
                  {members && members.length > 0 && (
                    <div className="text-center">
                      <p className="text-2xl font-bold text-primary">{members.length}</p>
                      <p className="text-sm text-muted-foreground">أعضاء</p>
                    </div>
                  )}
  
                </div>
              </div>
              <Progress value={event.stats.progressPercent} className="h-3" />
            </div>

            {/* عداد تنازلي للمناسبة */}
            {event.eventDate && (countdown.days > 0 || countdown.hours > 0 || countdown.minutes > 0) && (
              <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl border border-primary/20 p-6 mb-4">
                <h3 className="text-center text-sm text-muted-foreground mb-4">الوقت المتبقي للمناسبة</h3>
                <div className="grid grid-cols-4 gap-3 text-center">
                  <div className="bg-white rounded-xl p-3 shadow-sm">
                    <p className="text-3xl font-bold text-primary">{countdown.days}</p>
                    <p className="text-xs text-muted-foreground">يوم</p>
                  </div>
                  <div className="bg-white rounded-xl p-3 shadow-sm">
                    <p className="text-3xl font-bold text-primary">{countdown.hours}</p>
                    <p className="text-xs text-muted-foreground">ساعة</p>
                  </div>
                  <div className="bg-white rounded-xl p-3 shadow-sm">
                    <p className="text-3xl font-bold text-primary">{countdown.minutes}</p>
                    <p className="text-xs text-muted-foreground">دقيقة</p>
                  </div>
                  <div className="bg-white rounded-xl p-3 shadow-sm">
                    <p className="text-3xl font-bold text-primary">{countdown.seconds}</p>
                    <p className="text-xs text-muted-foreground">ثانية</p>
                  </div>
                </div>
              </div>
            )}

            {/* البطاقات الثلاث */}
            <div className="grid grid-cols-3 gap-3">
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
              <div className="bg-white rounded-xl border border-border/50 p-4 text-center">
                <Wallet className="w-6 h-6 text-primary mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">التكلفة</p>
                <p className="font-bold text-sm">{event.stats.totalCost.toLocaleString()} ر.س</p>
              </div>
              <div className="bg-white rounded-xl border border-border/50 p-4 text-center">
                <Clock className="w-6 h-6 text-orange-500 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">المتبقي</p>
                <p className="font-bold text-sm text-orange-600">{event.stats.remainingAmount.toLocaleString()} ر.س</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* التبويبات */}
      <div className="container py-6">
        <div className="max-w-4xl mx-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full mb-4">
              <TabsTrigger value="tasks" className="flex-1">
                المهام ({event.stats.totalTasks})
              </TabsTrigger>
              <TabsTrigger value="members" className="flex-1">
                الأعضاء ({members?.length || 0})
              </TabsTrigger>
            </TabsList>

            {/* تبويب المهام */}
            <TabsContent value="tasks">
              <div className="bg-white rounded-2xl border border-border/50 overflow-hidden">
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
                                      w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all shrink-0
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
                                  <div className="flex-1 min-w-0">
                                    <h5 className={`font-medium ${task.status === "completed" ? "line-through text-muted-foreground" : ""}`}>
                                      {task.name}
                                    </h5>
                                    {task.description && (
                                      <p className="text-sm text-muted-foreground truncate">{task.description}</p>
                                    )}
                                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                                      {/* الأولوية */}
                                      {task.priority === "high" && (
                                        <Badge variant="destructive" className="text-xs">عاجل</Badge>
                                      )}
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

                                {/* أزرار الإجراءات */}
                                <div className="flex items-center gap-1">
                                  {task.status !== "completed" && (
                                    <>
                                      <Link href={`/task/${task.id}`}>
                                        <Button variant="ghost" size="sm" className="text-primary">
                                          <ExternalLink className="w-4 h-4" />
                                        </Button>
                                      </Link>
                                      <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                          <Button variant="ghost" size="sm">
                                            <MoreVertical className="w-4 h-4" />
                                          </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                          <DropdownMenuItem onClick={() => {
                                            setSelectedTask({
                                              ...task,
                                              estimatedCost: task.estimatedCost?.toString() || "",
                                            });
                                            setIsEditTaskOpen(true);
                                          }}>
                                            <Edit2 className="w-4 h-4 ml-2" />
                                            تعديل
                                          </DropdownMenuItem>
                                          <DropdownMenuItem 
                                            className="text-destructive"
                                            onClick={() => {
                                              if (confirm("هل أنت متأكد من حذف هذه المهمة؟")) {
                                                deleteTask.mutate({ taskId: task.id });
                                              }
                                            }}
                                          >
                                            <Trash2 className="w-4 h-4 ml-2" />
                                            حذف
                                          </DropdownMenuItem>
                                        </DropdownMenuContent>
                                      </DropdownMenu>
                                    </>
                                  )}
                                </div>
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
            </TabsContent>

            {/* تبويب الأعضاء */}
            <TabsContent value="members">
              <div className="bg-white rounded-2xl border border-border/50 overflow-hidden">
                <div className="p-4 border-b border-border/50 flex items-center justify-between">
                  <h3 className="font-bold">أعضاء المناسبة</h3>
                  <Button size="sm" onClick={() => setIsInviteOpen(true)}>
                    <UserPlus className="w-4 h-4 ml-2" />
                    دعوة عضو
                  </Button>
                </div>

                {members && members.length > 0 ? (
                  <div className="divide-y divide-border/50">
                    {members.map((member) => (
                      <div key={member.id} className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <h4 className="font-medium">{member.invitedName}</h4>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              {member.invitedPhone && <span>{member.invitedPhone}</span>}
                              {member.invitedEmail && <span>{member.invitedEmail}</span>}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={
                            member.role === "admin" ? "default" :
                            member.role === "member" ? "secondary" : "outline"
                          }>
                            {member.role === "admin" ? "مدير" :
                             member.role === "member" ? "عضو" : "مشاهد"}
                          </Badge>
                          <Badge variant={member.status === "accepted" ? "default" : "secondary"}>
                            {member.status === "accepted" ? "مقبول" : "معلق"}
                          </Badge>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => {
                              if (confirm("هل أنت متأكد من إزالة هذا العضو؟")) {
                                removeMember.mutate({ memberId: member.id });
                              }
                            }}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-12 text-center">
                    <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                    <h4 className="font-bold text-lg mb-2">لا يوجد أعضاء</h4>
                    <p className="text-muted-foreground mb-4">ادعُ أفراد عائلتك أو أصدقاءك للمشاركة في تنظيم المناسبة</p>
                    <Button onClick={() => setIsInviteOpen(true)}>
                      <UserPlus className="w-4 h-4 ml-2" />
                      دعوة عضو
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Dialog تعديل المهمة */}
      <Dialog open={isEditTaskOpen} onOpenChange={setIsEditTaskOpen}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>تعديل المهمة</DialogTitle>
          </DialogHeader>
          {selectedTask && (
            <div className="space-y-4 mt-4">
              <Input
                placeholder="اسم المهمة"
                value={selectedTask.name}
                onChange={(e) => setSelectedTask({ ...selectedTask, name: e.target.value })}
              />
              <Textarea
                placeholder="وصف المهمة"
                value={selectedTask.description || ""}
                onChange={(e) => setSelectedTask({ ...selectedTask, description: e.target.value })}
                rows={3}
              />
              <div className="grid grid-cols-2 gap-3">
                <Select 
                  value={selectedTask.category || ""} 
                  onValueChange={(v) => setSelectedTask({ ...selectedTask, category: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="الفئة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="المكان">المكان</SelectItem>
                    <SelectItem value="الطعام">الطعام</SelectItem>
                    <SelectItem value="الضيافة">الضيافة</SelectItem>
                    <SelectItem value="التصوير">التصوير</SelectItem>
                    <SelectItem value="الديكور">الديكور</SelectItem>
                    <SelectItem value="الملابس">الملابس</SelectItem>
                    <SelectItem value="أخرى">أخرى</SelectItem>
                  </SelectContent>
                </Select>
                <Select 
                  value={selectedTask.priority || "medium"} 
                  onValueChange={(v) => setSelectedTask({ ...selectedTask, priority: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="الأولوية" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">عالية</SelectItem>
                    <SelectItem value="medium">متوسطة</SelectItem>
                    <SelectItem value="low">منخفضة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Input
                type="number"
                placeholder="التكلفة التقريبية"
                value={selectedTask.estimatedCost}
                onChange={(e) => setSelectedTask({ ...selectedTask, estimatedCost: e.target.value })}
              />
              <Textarea
                placeholder="ملاحظات إضافية"
                value={selectedTask.notes || ""}
                onChange={(e) => setSelectedTask({ ...selectedTask, notes: e.target.value })}
                rows={2}
              />
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditTaskOpen(false)}>إلغاء</Button>
                <Button onClick={handleEditTask} disabled={updateTask.isPending}>
                  {updateTask.isPending ? "جاري الحفظ..." : "حفظ التعديلات"}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
