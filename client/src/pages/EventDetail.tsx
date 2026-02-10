// @ts-nocheck
import { useState, useEffect, useMemo } from "react";
import { Link, useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ArrowRight, Plus, Check, Calendar,
  ChevronDown, ChevronUp,
  Edit2, Trash2, UserPlus, Circle, Share2, ClipboardEdit,
  MapPin, Palette, Flower2, Music, Utensils, Camera, PartyPopper,
  ClipboardList, Car, Gift, Heart, Shirt, Sparkles, Users
} from "lucide-react";
import { TimeRemainingCompact } from "@/components/TimeRemaining";
import { useToast } from "@/contexts/ToastContext";
import { toArabicNumber, formatPriceArabic, formatNumberArabic } from "@/lib/arabicNumbers";
import { getCategoryConfig } from "@/components/TaskListUnified";

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { showToast } = useToast();
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(["all"]));
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [isEditTaskOpen, setIsEditTaskOpen] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"tasks" | "members">("tasks");
  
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
  const { data: event, isLoading, refetch } = trpc.events.getById.useQuery({ id: eventId });
  
  // عداد تنازلي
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

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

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
        <div className="w-6 h-6 border-2 border-foreground/20 border-t-foreground rounded-full animate-spin" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <h2 className="text-lg font-medium mb-4">المناسبة غير موجودة</h2>
          <Link href="/mahfal/events">
            <Button variant="outline">العودة للمناسبات</Button>
          </Link>
        </div>
      </div>
    );
  }

  const availableCategories = ["المكان", "الطعام", "الضيافة", "التصوير", "الديكور", "الملابس", "التجميل", "النقل", "الهدايا", "الدعوات", "الترفيه", "أخرى"];

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border/30">
        <div className="container">
          <div className="flex items-center justify-between h-14">
            <Link href="/mahfal/events">
              <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <ArrowRight className="w-4 h-4" />
                مناسباتي
              </button>
            </Link>

            <span className="text-sm font-medium">{event.name}</span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsShareOpen(true)}
                className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                title="مشاركة"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsInviteOpen(true)}
                className="p-2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <UserPlus className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsAddTaskOpen(true)}
                className="p-2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container pt-20 pb-8">
        <div className="max-w-2xl mx-auto">
          
          {/* العداد التنازلي */}
          {event.eventDate && (countdown.days > 0 || countdown.hours > 0) && (
            <div className="mb-8 text-center">
              <p className="text-xs text-muted-foreground mb-3">الوقت المتبقي</p>
              <div className="flex items-center justify-center gap-4">
                <div>
                  <span className="text-4xl font-light">{toArabicNumber(countdown.days)}</span>
                  <span className="text-xs text-muted-foreground mr-1">يوم</span>
                </div>
                <span className="text-2xl text-muted-foreground/30">:</span>
                <div>
                  <span className="text-4xl font-light">{toArabicNumber(countdown.hours)}</span>
                  <span className="text-xs text-muted-foreground mr-1">ساعة</span>
                </div>
                <span className="text-2xl text-muted-foreground/30">:</span>
                <div>
                  <span className="text-4xl font-light">{toArabicNumber(countdown.minutes)}</span>
                  <span className="text-xs text-muted-foreground mr-1">دقيقة</span>
                </div>
              </div>
            </div>
          )}

          {/* الإحصائيات - ثيم موحد عنابي */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="bg-gradient-to-br from-[var(--mahfal-primary)]/5 to-[var(--mahfal-primary)]/10 rounded-2xl p-4 text-center border border-[var(--mahfal-primary)]/10">
              <div className="relative w-16 h-16 mx-auto mb-2">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="4" className="text-[var(--mahfal-primary)]/20" />
                  <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="4" className="text-[var(--mahfal-primary)]" 
                    strokeDasharray={`${event.stats.progressPercent * 1.76} 176`} strokeLinecap="round" />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-[var(--mahfal-primary)]">
                  {toArabicNumber(event.stats.progressPercent)}٪
                </span>
              </div>
              <p className="text-xs font-medium text-muted-foreground">مكتمل</p>
            </div>
            <div className="bg-gradient-to-br from-[var(--mahfal-primary)]/5 to-[var(--mahfal-primary)]/10 rounded-2xl p-4 text-center border border-[var(--mahfal-primary)]/10">
              <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
                <span className="text-2xl font-bold text-[var(--mahfal-primary)]">{toArabicNumber(event.stats.completedTasks)}/{toArabicNumber(event.stats.totalTasks)}</span>
              </div>
              <p className="text-xs font-medium text-muted-foreground">مهمة</p>
            </div>
            <div className="bg-gradient-to-br from-[var(--mahfal-primary)]/5 to-[var(--mahfal-primary)]/10 rounded-2xl p-4 text-center border border-[var(--mahfal-primary)]/10">
              <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
                <span className="text-xl font-bold text-[var(--mahfal-primary)]">{formatNumberArabic(Math.round(event.stats.totalCost / 1000))}ألف</span>
              </div>
              <p className="text-xs font-medium text-muted-foreground">ر.س</p>
            </div>
          </div>

          {/* شريط التقدم */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">التقدم العام</span>
              <span className="text-xs font-medium text-[var(--mahfal-primary)]">{toArabicNumber(event.stats.progressPercent)}٪</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-[var(--mahfal-primary)] to-[#B91C4C] rounded-full transition-all duration-500"
                style={{ width: `${event.stats.progressPercent}%` }}
              />
            </div>
          </div>

          {/* روابط سريعة للصفحات الفرعية */}
          <div className="grid grid-cols-4 gap-2 mb-6">
            <Link href={`/mahfal/events/${eventId}/guests`}>
              <div className="p-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-center transition-colors cursor-pointer border border-blue-100">
                <Users className="w-5 h-5 mx-auto mb-1 text-blue-600" />
                <span className="text-xs font-medium text-blue-700">الضيوف</span>
              </div>
            </Link>
            <Link href={`/mahfal/events/${eventId}/budget`}>
              <div className="p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-center transition-colors cursor-pointer border border-emerald-100">
                <ClipboardList className="w-5 h-5 mx-auto mb-1 text-emerald-600" />
                <span className="text-xs font-medium text-emerald-700">الميزانية</span>
              </div>
            </Link>
            <Link href={`/mahfal/events/${eventId}/timeline`}>
              <div className="p-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-center transition-colors cursor-pointer border border-amber-100">
                <Calendar className="w-5 h-5 mx-auto mb-1 text-amber-600" />
                <span className="text-xs font-medium text-amber-700">الجدول</span>
              </div>
            </Link>
            <Link href={`/mahfal/events/${eventId}/vendors`}>
              <div className="p-3 rounded-xl bg-purple-50 hover:bg-[var(--nasaq-bg-light)] text-center transition-colors cursor-pointer border border-purple-100">
                <Sparkles className="w-5 h-5 mx-auto mb-1 text-[var(--nasaq-primary)]" />
                <span className="text-xs font-medium text-purple-700">الموردين</span>
              </div>
            </Link>
            <Link href={`/mahfal/events/${eventId}/website`}>
              <div className="p-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-center transition-colors cursor-pointer border border-rose-100">
                <Share2 className="w-5 h-5 mx-auto mb-1 text-rose-600" />
                <span className="text-xs font-medium text-rose-700">الموقع</span>
              </div>
            </Link>
            <Link href={`/mahfal/events/${eventId}/rsvp`}>
              <div className="p-3 rounded-xl bg-cyan-50 hover:bg-cyan-100 text-center transition-colors cursor-pointer border border-cyan-100">
                <Heart className="w-5 h-5 mx-auto mb-1 text-cyan-600" />
                <span className="text-xs font-medium text-cyan-700">RSVP</span>
              </div>
            </Link>
            <Link href={`/mahfal/events/${eventId}/members`}>
              <div className="p-3 rounded-xl bg-indigo-50 hover:bg-[var(--nasaq-bg-light)] text-center transition-colors cursor-pointer border border-indigo-100">
                <UserPlus className="w-5 h-5 mx-auto mb-1 text-[var(--nasaq-primary)]" />
                <span className="text-xs font-medium text-indigo-700">الفريق</span>
              </div>
            </Link>
            <Link href={`/mahfal/events/${eventId}/tasks`}>
              <div className="p-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-center transition-colors cursor-pointer border border-gray-100">
                <ClipboardEdit className="w-5 h-5 mx-auto mb-1 text-gray-600" />
                <span className="text-xs font-medium text-gray-700">المهام</span>
              </div>
            </Link>
          </div>

          {/* التبويبات */}
          <div className="flex gap-6 mb-6 border-b border-border/30">
            <button
              onClick={() => setActiveTab("tasks")}
              className={`pb-3 text-sm transition-colors ${activeTab === "tasks" ? "text-foreground border-b-2 border-foreground" : "text-muted-foreground"}`}
            >
              المهام ({event.stats.totalTasks})
            </button>
            <button
              onClick={() => setActiveTab("members")}
              className={`pb-3 text-sm transition-colors ${activeTab === "members" ? "text-foreground border-b-2 border-foreground" : "text-muted-foreground"}`}
            >
              الأعضاء ({members?.length || 0})
            </button>
          </div>

          {/* المحتوى */}
          {activeTab === "tasks" ? (
            <div className="space-y-3">
              {Object.entries(tasksByCategory).map(([category, tasks]) => {
                const isExpanded = expandedCategories.has(category) || expandedCategories.has("all");
                const completedInCategory = tasks.filter((t: any) => t.status === "completed").length;
                const categoryTotal = tasks.reduce((sum: number, t: any) => sum + (Number(t.estimatedCost) || 0), 0);
                const config = getCategoryConfig(category);
                const CategoryIcon = config.icon;

                return (
                  <div key={category} className="rounded-xl overflow-hidden border-2 border-gray-100 bg-white shadow-sm">
                    <button
                      onClick={() => toggleCategory(category)}
                      className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                          isExpanded ? "bg-[var(--mahfal-primary)] text-white shadow-md" : "bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)]"
                        }`}>
                          <CategoryIcon className="w-5 h-5" />
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-sm block">{config.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {toArabicNumber(completedInCategory)}/{toArabicNumber(tasks.length)} مهمة
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-left">
                          <span className="text-sm font-bold text-[var(--mahfal-primary)] block">
                            {formatNumberArabic(categoryTotal)} ر.س
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {isExpanded ? "اضغط للإغلاق" : "اضغط للتفاصيل"}
                          </span>
                        </div>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                          isExpanded ? "bg-[var(--mahfal-primary)] text-white" : "bg-gray-100 text-gray-400"
                        }`}>
                          {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        </div>
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="border-t-2 border-gray-100 bg-gray-50/30">
                        {tasks.map((task: any, index: number) => (
                          <div
                            key={task.id}
                            className={`flex items-center gap-3 p-4 bg-white transition-all hover:bg-gray-50 ${
                              index !== tasks.length - 1 ? 'border-b border-gray-100' : ''
                            } ${task.status === "completed" ? 'bg-[var(--mahfal-primary)]/5' : ''}`}
                          >
                            <button
                              onClick={() => {
                                if (task.status !== "completed") {
                                  completeTask.mutate({ taskId: task.id });
                                }
                              }}
                              className={`
                                flex-shrink-0 w-6 h-6 rounded-lg border-2 transition-all flex items-center justify-center
                                ${task.status === "completed" 
                                  ? "bg-[var(--mahfal-primary)] border-[var(--mahfal-primary)] shadow-md" 
                                  : "border-gray-300 hover:border-[var(--mahfal-primary)]/50"
                                }
                              `}
                            >
                              {task.status === "completed" && (
                                <Check className="w-4 h-4 text-white" />
                              )}
                            </button>

                            <Link href={`/task/${task.id}`} className="flex-1 min-w-0 cursor-pointer hover:bg-muted/20 rounded p-1 -m-1 transition-colors">
                              <div className="flex items-center gap-2">
                                <span className={`text-sm ${task.status === "completed" ? 'text-muted-foreground line-through' : ''}`}>
                                  {task.name}
                                </span>
                                {task.executionType === "mahfal" && (
                                  <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded">محفل</span>
                                )}
                                {task.executionType === "external" && (
                                  <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">خارجي</span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                {/* عداد الوقت المتبقي */}
                                {task.dueDate && task.status !== "completed" && (
                                  <TimeRemainingCompact dueDate={task.dueDate} completedAt={task.completedAt} />
                                )}
                                {task.estimatedCost && Number(task.estimatedCost) > 0 && (
                                  <span className="text-xs text-muted-foreground">
                                    {formatNumberArabic(Number(task.estimatedCost))} ر.س
                                  </span>
                                )}
                                {task.externalVendorName && (
                                  <span className="text-xs text-muted-foreground">
                                    · {task.externalVendorName}
                                  </span>
                                )}
                                {task.paidAmount && Number(task.paidAmount) > 0 && (
                                  <span className="text-xs text-green-600">
                                    · عربون: {formatNumberArabic(Number(task.paidAmount))}
                                  </span>
                                )}
                                {task.externalVendorPhone && (
                                  <a 
                                    href={`tel:${task.externalVendorPhone}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="text-xs text-primary hover:underline"
                                  >
                                    · {task.externalVendorPhone}
                                  </a>
                                )}
                              </div>
                            </Link>

                            <div className="flex items-center gap-1">
                              <Link href={`/task/${task.id}`}>
                                <button
                                  className="p-1.5 text-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary)]/10 rounded-lg transition-colors"
                                  title="إدخال البيانات"
                                >
                                  <ClipboardEdit className="w-4 h-4" />
                                </button>
                              </Link>
                              <button
                                onClick={() => {
                                  setSelectedTask(task);
                                  setIsEditTaskOpen(true);
                                }}
                                className="p-1 text-muted-foreground/50 hover:text-foreground transition-colors"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => deleteTask.mutate({ taskId: task.id })}
                                className="p-1 text-muted-foreground/50 hover:text-red-500 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2">
              {members && members.length > 0 ? (
                members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-4 border border-border/30 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center text-xs font-medium">
                        {(member.invitedName || "?").charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{member.invitedName || "عضو"}</p>
                        <p className="text-xs text-muted-foreground">
                          {member.role === "admin" ? "مدير" : member.role === "member" ? "عضو" : "مشاهد"}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => removeMember.mutate({ memberId: member.id })}
                      className="p-1 text-muted-foreground/50 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <p className="text-sm">لا يوجد أعضاء</p>
                  <button
                    onClick={() => setIsInviteOpen(true)}
                    className="text-sm text-foreground mt-2 hover:underline"
                  >
                    دعوة عضو
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* نافذة إضافة مهمة */}
      <Dialog open={isAddTaskOpen} onOpenChange={setIsAddTaskOpen}>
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
                placeholder="مثال: حجز القاعة"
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
                <Select value={newTask.category} onValueChange={(v) => setNewTask({ ...newTask, category: v })}>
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
                  onChange={(e) => setNewTask({ ...newTask, estimatedCost: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter className="gap-2 mt-6">
              <Button variant="outline" onClick={() => setIsAddTaskOpen(false)}>
                إلغاء
              </Button>
              <Button onClick={handleAddTask} disabled={createTask.isPending}>
                {createTask.isPending ? "جاري الإضافة..." : "إضافة"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* نافذة تعديل مهمة */}
      <Dialog open={isEditTaskOpen} onOpenChange={setIsEditTaskOpen}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>تعديل المهمة</DialogTitle>
          </DialogHeader>
          {selectedTask && (
            <div className="space-y-4 mt-4">
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">الاسم</label>
                <Input
                  value={selectedTask.name}
                  onChange={(e) => setSelectedTask({ ...selectedTask, name: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">الوصف</label>
                <Textarea
                  value={selectedTask.description || ""}
                  onChange={(e) => setSelectedTask({ ...selectedTask, description: e.target.value })}
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-1.5 block">الفئة</label>
                  <Select 
                    value={selectedTask.category || ""} 
                    onValueChange={(v) => setSelectedTask({ ...selectedTask, category: v })}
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
                    value={selectedTask.estimatedCost || ""}
                    onChange={(e) => setSelectedTask({ ...selectedTask, estimatedCost: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter className="gap-2 mt-6">
                <Button variant="outline" onClick={() => setIsEditTaskOpen(false)}>
                  إلغاء
                </Button>
                <Button onClick={handleEditTask} disabled={updateTask.isPending}>
                  {updateTask.isPending ? "جاري الحفظ..." : "حفظ"}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* نافذة دعوة عضو */}
      <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
        <DialogContent className="max-w-sm" dir="rtl">
          <DialogHeader>
            <DialogTitle>دعوة عضو</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">الاسم</label>
              <Input
                value={inviteData.name}
                onChange={(e) => setInviteData({ ...inviteData, name: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">رقم الجوال</label>
              <Input
                value={inviteData.phone}
                onChange={(e) => setInviteData({ ...inviteData, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">الصلاحية</label>
              <Select value={inviteData.role} onValueChange={(v) => setInviteData({ ...inviteData, role: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">مدير</SelectItem>
                  <SelectItem value="member">عضو</SelectItem>
                  <SelectItem value="viewer">مشاهد</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter className="gap-2 mt-6">
              <Button variant="outline" onClick={() => setIsInviteOpen(false)}>
                إلغاء
              </Button>
              <Button onClick={handleInvite} disabled={inviteMember.isPending}>
                {inviteMember.isPending ? "جاري الإرسال..." : "دعوة"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* نافذة المشاركة */}
      <ShareEventDialog 
        eventId={eventId}
        eventName={event.name}
        eventDate={event.eventDate}
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
      />
    </div>
  );
}

// مكون نافذة المشاركة
function ShareEventDialog({ 
  eventId, 
  eventName, 
  eventDate, 
  isOpen, 
  onClose 
}: { 
  eventId: number; 
  eventName: string; 
  eventDate?: Date | null; 
  isOpen: boolean; 
  onClose: () => void; 
}) {
  const { showToast } = useToast();
  const [shareSettings, setShareSettings] = useState({
    isPublic: false,
    showCountdown: true,
    showLocation: true,
    customMessage: "",
  });

  const { data: settings, refetch } = trpc.eventShare.getSettings.useQuery(
    { eventId },
    { enabled: isOpen }
  );

  const togglePublic = trpc.eventShare.togglePublic.useMutation({
    onSuccess: (data) => {
      setShareSettings(prev => ({ ...prev, isPublic: data.isPublic }));
      refetch();
      if (data.isPublic) {
        showToast({ type: "success", title: "تم", message: "تم تفعيل المشاركة" });
      }
    },
  });

  const upsertSettings = trpc.eventShare.upsertSettings.useMutation({
    onSuccess: () => {
      refetch();
      showToast({ type: "success", title: "تم", message: "تم حفظ الإعدادات" });
    },
  });

  useEffect(() => {
    if (settings) {
      setShareSettings({
        isPublic: settings.isPublic ?? false,
        showCountdown: settings.showCountdown ?? true,
        showLocation: settings.showLocation ?? true,
        customMessage: settings.customMessage || "",
      });
    }
  }, [settings]);

  const shareUrl = settings?.shareSlug ? `${window.location.origin}/e/${settings.shareSlug}` : null;

  const copyLink = () => {
    if (shareUrl) {
      navigator.clipboard.writeText(shareUrl);
      showToast({ type: "success", title: "تم", message: "تم نسخ الرابط" });
    }
  };

  const shareWhatsApp = () => {
    if (!shareUrl) return;
    const text = `🎉 ${eventName}\n\n${shareSettings.customMessage || ""}\n\n🔗 ${shareUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm" dir="rtl">
        <DialogHeader>
          <DialogTitle>مشاركة المناسبة</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-4">
          {/* تفعيل المشاركة */}
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <span className="text-sm">صفحة عامة للمناسبة</span>
            <button
              onClick={() => togglePublic.mutate({ eventId })}
              className={`w-12 h-6 rounded-full transition-colors ${
                shareSettings.isPublic ? 'bg-green-500' : 'bg-gray-300'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                shareSettings.isPublic ? 'translate-x-1' : 'translate-x-6'
              }`} />
            </button>
          </div>

          {shareSettings.isPublic && shareUrl && (
            <>
              {/* الرابط */}
              <div className="p-3 bg-muted/30 rounded-lg">
                <p className="text-xs text-muted-foreground mb-2">رابط المشاركة</p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={shareUrl}
                    readOnly
                    className="flex-1 text-sm bg-transparent border-none outline-none"
                  />
                  <button
                    onClick={copyLink}
                    className="text-xs text-primary hover:underline"
                  >
                    نسخ
                  </button>
                </div>
              </div>

              {/* الرسالة المخصصة */}
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">رسالة ترحيبية</label>
                <Textarea
                  value={shareSettings.customMessage}
                  onChange={(e) => setShareSettings(prev => ({ ...prev, customMessage: e.target.value }))}
                  placeholder="أهلاً وسهلاً..."
                  rows={2}
                />
              </div>

              {/* أزرار المشاركة */}
              <div className="flex gap-2">
                <Button
                  onClick={shareWhatsApp}
                  className="flex-1 gap-2"
                  style={{ backgroundColor: "var(--color-surface2)" }}
                >
                  واتساب
                </Button>
                <Button
                  onClick={copyLink}
                  variant="outline"
                  className="flex-1"
                >
                  نسخ الرابط
                </Button>
              </div>

              {/* حفظ الإعدادات */}
              <Button
                onClick={() => upsertSettings.mutate({
                  eventId,
                  customMessage: shareSettings.customMessage,
                  showCountdown: shareSettings.showCountdown,
                  showLocation: shareSettings.showLocation,
                })}
                variant="outline"
                className="w-full"
                disabled={upsertSettings.isPending}
              >
                {upsertSettings.isPending ? "جاري الحفظ..." : "حفظ الإعدادات"}
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
