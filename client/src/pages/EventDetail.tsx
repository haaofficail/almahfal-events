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
  Edit2, Trash2, UserPlus, Circle
} from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { showToast } = useToast();
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(["all"]));
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [isEditTaskOpen, setIsEditTaskOpen] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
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
  const { data: event, isLoading, refetch } = trpc.tasks.getEventById.useQuery({ eventId });
  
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
          <Link href="/my-events">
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
            <Link href="/my-events">
              <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <ArrowRight className="w-4 h-4" />
                مناسباتي
              </button>
            </Link>

            <span className="text-sm font-medium">{event.name}</span>

            <div className="flex items-center gap-2">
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
                  <span className="text-4xl font-light">{countdown.days}</span>
                  <span className="text-xs text-muted-foreground mr-1">يوم</span>
                </div>
                <span className="text-2xl text-muted-foreground/30">:</span>
                <div>
                  <span className="text-4xl font-light">{countdown.hours}</span>
                  <span className="text-xs text-muted-foreground mr-1">ساعة</span>
                </div>
                <span className="text-2xl text-muted-foreground/30">:</span>
                <div>
                  <span className="text-4xl font-light">{countdown.minutes}</span>
                  <span className="text-xs text-muted-foreground mr-1">دقيقة</span>
                </div>
              </div>
            </div>
          )}

          {/* الإحصائيات */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="text-center">
              <p className="text-3xl font-light">{event.stats.progressPercent}%</p>
              <p className="text-xs text-muted-foreground">مكتمل</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-light">{event.stats.completedTasks}/{event.stats.totalTasks}</p>
              <p className="text-xs text-muted-foreground">مهمة</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-light">{(event.stats.totalCost / 1000).toFixed(0)}k</p>
              <p className="text-xs text-muted-foreground">ر.س</p>
            </div>
          </div>

          {/* شريط التقدم */}
          <div className="h-1 bg-border/50 rounded-full mb-8 overflow-hidden">
            <div 
              className="h-full bg-foreground rounded-full transition-all duration-500"
              style={{ width: `${event.stats.progressPercent}%` }}
            />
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
            <div className="space-y-2">
              {Object.entries(tasksByCategory).map(([category, tasks]) => {
                const isExpanded = expandedCategories.has(category) || expandedCategories.has("all");
                const completedInCategory = tasks.filter(t => t.status === "completed").length;

                return (
                  <div key={category} className="border border-border/30 rounded-lg overflow-hidden">
                    <button
                      onClick={() => toggleCategory(category)}
                      className="w-full flex items-center justify-between p-4 hover:bg-muted/30 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-medium">{category}</span>
                        <span className="text-xs text-muted-foreground">
                          {completedInCategory}/{tasks.length}
                        </span>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="border-t border-border/30">
                        {tasks.map((task, index) => (
                          <div
                            key={task.id}
                            className={`flex items-center gap-3 p-4 ${index !== tasks.length - 1 ? 'border-b border-border/20' : ''}`}
                          >
                            <button
                              onClick={() => {
                                if (task.status !== "completed") {
                                  completeTask.mutate({ taskId: task.id });
                                }
                              }}
                              className={`
                                flex-shrink-0 w-5 h-5 rounded border transition-all
                                ${task.status === "completed" 
                                  ? "bg-foreground border-foreground" 
                                  : "border-border hover:border-foreground/50"
                                }
                              `}
                            >
                              {task.status === "completed" && (
                                <Check className="w-full h-full text-background p-0.5" />
                              )}
                            </button>

                            <div className="flex-1 min-w-0">
                              <span className={`text-sm ${task.status === "completed" ? 'text-muted-foreground line-through' : ''}`}>
                                {task.name}
                              </span>
                              {task.estimatedCost && Number(task.estimatedCost) > 0 && (
                                <span className="text-xs text-muted-foreground mr-2">
                                  · {Number(task.estimatedCost).toLocaleString()} ر.س
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1">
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
    </div>
  );
}
