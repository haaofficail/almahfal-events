import { useState, useMemo } from "react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import {
  ArrowLeft, CheckCircle2, Circle, Clock, AlertCircle, Plus, UserPlus,
  Search, Filter, User, Percent, XCircle, Play, Check, X, Timer, Trash2, ChevronLeft
} from "lucide-react";

export default function EventTasks() {
  const [, setLocation] = useLocation();
  const { eventId: eventIdParam } = useParams<{ eventId: string }>();
  const eventId = eventIdParam ? parseInt(eventIdParam) : null;

  // حالات النوافذ
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [assigningTaskId, setAssigningTaskId] = useState<number | null>(null);

  // فلاتر
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [memberFilter, setMemberFilter] = useState("all");

  // بيانات المهمة الجديدة
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    status: "pending" as "pending" | "in_progress" | "completed",
    priority: "medium" as "low" | "medium" | "high",
  });

  // بيانات الإسناد
  const [assignData, setAssignData] = useState({
    assignedToUserId: 0,
    isPartial: false,
    partialDescription: "",
    partialPercentage: 50,
    notes: "",
  });

  // جلب المهام مع الأعضاء المسندين
  const { data, isLoading, refetch } = trpc.events.getEventTasksWithAssignees.useQuery(
    { eventId: eventId! },
    { enabled: !!eventId }
  );

  const createTaskMutation = trpc.events.createEventTask.useMutation({
    onSuccess: () => {
      toast.success("تم إضافة المهمة بنجاح");
      setIsAddDialogOpen(false);
      setNewTask({ title: "", description: "", status: "pending", priority: "medium" });
      refetch();
    },
    onError: () => toast.error("فشل إضافة المهمة"),
  });

  const updateTaskStatusMutation = trpc.events.updateEventTaskStatus.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث حالة المهمة");
      refetch();
    },
  });

  const assignMutation = trpc.events.assignTaskToMember.useMutation({
    onSuccess: () => {
      toast.success("تم إسناد المهمة بنجاح وإرسال إشعار للعضو");
      setIsAssignDialogOpen(false);
      setAssignData({ assignedToUserId: 0, isPartial: false, partialDescription: "", partialPercentage: 50, notes: "" });
      refetch();
    },
    onError: (err) => toast.error(err.message || "فشل إسناد المهمة"),
  });

  const unassignMutation = trpc.events.unassignTask.useMutation({
    onSuccess: () => {
      toast.success("تم إلغاء الإسناد");
      refetch();
    },
    onError: () => toast.error("فشل إلغاء الإسناد"),
  });

  const handleAddTask = () => {
    if (!eventId) return;
    createTaskMutation.mutate({ eventId, ...newTask });
  };

  const toggleTaskStatus = (taskId: number, currentStatus: string) => {
    const newStatus = currentStatus === "completed" ? "pending" : "completed";
    updateTaskStatusMutation.mutate({ taskId, status: newStatus });
  };

  const openAssignDialog = (taskId: number) => {
    setAssigningTaskId(taskId);
    setAssignData({ assignedToUserId: 0, isPartial: false, partialDescription: "", partialPercentage: 50, notes: "" });
    setIsAssignDialogOpen(true);
  };

  const handleAssign = () => {
    if (!eventId || !assigningTaskId || !assignData.assignedToUserId) return;
    const member = data?.members?.find((m: any) => m.userId === assignData.assignedToUserId);
    assignMutation.mutate({
      taskId: assigningTaskId,
      eventId,
      assignedToUserId: assignData.assignedToUserId,
      memberId: member?.id,
      isPartial: assignData.isPartial,
      partialDescription: assignData.isPartial ? assignData.partialDescription : undefined,
      partialPercentage: assignData.isPartial ? assignData.partialPercentage : undefined,
      notes: assignData.notes || undefined,
    });
  };

  // فلترة المهام
  const filteredTasks = useMemo(() => {
    if (!data?.tasks) return [];
    return data.tasks.filter((task: any) => {
      const matchSearch = !searchQuery ||
        task.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === "all" || task.status === statusFilter;
      const matchMember = memberFilter === "all" ||
        task.assignments?.some((a: any) => String(a.assignedToUserId) === memberFilter);
      return matchSearch && matchStatus && matchMember;
    });
  }, [data?.tasks, searchQuery, statusFilter, memberFilter]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed": return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case "in_progress": return <Clock className="w-5 h-5 text-yellow-500" />;
      default: return <Circle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const configs: Record<string, { label: string; color: string }> = {
      completed: { label: "مكتملة", color: "bg-green-100 text-green-700" },
      in_progress: { label: "قيد التنفيذ", color: "bg-yellow-100 text-yellow-700" },
      pending: { label: "معلقة", color: "bg-gray-100 text-gray-700" },
    };
    const c = configs[status] || configs.pending;
    return <Badge className={c.color}>{c.label}</Badge>;
  };

  const getPriorityBadge = (priority: string) => {
    const configs: Record<string, { label: string; color: string }> = {
      high: { label: "عالية", color: "bg-red-100 text-red-700" },
      medium: { label: "متوسطة", color: "bg-orange-100 text-orange-700" },
      low: { label: "منخفضة", color: "bg-blue-100 text-blue-700" },
    };
    const c = configs[priority] || configs.medium;
    return <Badge className={c.color}>{c.label}</Badge>;
  };

  const getAssignmentStatusBadge = (status: string) => {
    const configs: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
      pending: { label: "بانتظار القبول", color: "bg-amber-50 text-amber-700 border-amber-200", icon: <Clock className="w-3 h-3" /> },
      accepted: { label: "مقبولة", color: "bg-blue-50 text-blue-700 border-blue-200", icon: <Check className="w-3 h-3" /> },
      in_progress: { label: "قيد التنفيذ", color: "bg-indigo-50 text-indigo-700 border-indigo-200", icon: <Play className="w-3 h-3" /> },
      completed: { label: "مكتملة", color: "bg-green-50 text-green-700 border-green-200", icon: <CheckCircle2 className="w-3 h-3" /> },
      declined: { label: "مرفوضة", color: "bg-red-50 text-red-700 border-red-200", icon: <XCircle className="w-3 h-3" /> },
    };
    const c = configs[status] || configs.pending;
    return (
      <Badge variant="outline" className={`${c.color} gap-1 text-xs`}>
        {c.icon}
        {c.label}
      </Badge>
    );
  };

  if (!eventId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 p-8" dir="rtl">
        <div className="max-w-6xl mx-auto">
          <Card className="p-6">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <p className="text-center text-gray-600">لم يتم العثور على المناسبة</p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 p-4 md:p-8" dir="rtl">
      <div className="max-w-6xl mx-auto">
        <Button variant="ghost" onClick={() => setLocation(`/mahfal/events/${eventId}`)} className="mb-4">
          <ChevronLeft className="w-4 h-4 ml-2" />
          العودة لتفاصيل المناسبة
        </Button>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--mahfal-primary)]">مهام المناسبة</h1>
          <Button onClick={() => setIsAddDialogOpen(true)} className="bg-[var(--mahfal-primary)]">
            <Plus className="w-4 h-4 ml-2" />
            إضافة مهمة
          </Button>
        </div>

        {/* فلاتر */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="بحث بالعنوان أو الوصف..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pr-10" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-44">
              <SelectValue placeholder="الحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الحالات</SelectItem>
              <SelectItem value="pending">معلقة</SelectItem>
              <SelectItem value="in_progress">قيد التنفيذ</SelectItem>
              <SelectItem value="completed">مكتملة</SelectItem>
            </SelectContent>
          </Select>
          {data?.members && data.members.length > 0 && (
            <Select value={memberFilter} onValueChange={setMemberFilter}>
              <SelectTrigger className="w-full md:w-48">
                <User className="w-4 h-4 ml-2" />
                <SelectValue placeholder="العضو المسؤول" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الأعضاء</SelectItem>
                {data.members.filter((m: any) => m.userId).map((m: any) => (
                  <SelectItem key={m.userId} value={String(m.userId)}>
                    {m.displayName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* قائمة المهام */}
        {isLoading ? (
          <Card className="p-6"><p className="text-center text-gray-600">جاري التحميل...</p></Card>
        ) : filteredTasks.length > 0 ? (
          <div className="grid gap-4">
            {filteredTasks.map((task: any) => (
              <Card key={task.id} className="p-5 hover:shadow-lg transition-shadow">
                <div className="flex items-start gap-4">
                  <button onClick={() => toggleTaskStatus(task.id, task.status)} className="mt-1">
                    {getStatusIcon(task.status)}
                  </button>
                  <div className="flex-1">
                    <div className="flex flex-col md:flex-row justify-between items-start mb-2 gap-2">
                      <h3 className="text-lg font-semibold">{task.name || task.title}</h3>
                      <div className="flex gap-2 flex-wrap">
                        {getStatusBadge(task.status)}
                        {getPriorityBadge(task.priority)}
                      </div>
                    </div>
                    {task.description && <p className="text-gray-600 text-sm mb-3">{task.description}</p>}

                    {/* العد التنازلي */}
                    {task.dueDate && (() => {
                      const days = Math.ceil((new Date(task.dueDate).getTime() - Date.now()) / 86400000);
                      return (
                        <div className={`flex items-center gap-1 text-sm mb-3 ${days < 0 ? 'text-red-600' : days <= 3 ? 'text-amber-600' : 'text-gray-500'}`}>
                          <Timer className="w-3.5 h-3.5" />
                          {days < 0 ? `متأخرة بـ ${Math.abs(days)} يوم` : days === 0 ? "اليوم آخر موعد" : `متبقي ${days} يوم`}
                        </div>
                      );
                    })()}

                    {/* الأعضاء المسندين */}
                    {task.assignments && task.assignments.length > 0 && (
                      <div className="bg-gray-50 rounded-lg p-3 mb-3 space-y-2">
                        <div className="text-xs font-medium text-gray-500 mb-1">الأعضاء المسندين:</div>
                        {task.assignments.map((a: any) => (
                          <div key={a.id} className="flex items-center justify-between gap-2 bg-white rounded-md p-2 border">
                            <div className="flex items-center gap-2 flex-1">
                              <div className="w-7 h-7 rounded-full bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
                                <User className="w-3.5 h-3.5 text-[var(--mahfal-primary)]" />
                              </div>
                              <div>
                                <span className="text-sm font-medium">{a.assigneeName || `مستخدم #${a.assignedToUserId}`}</span>
                                {a.isPartial && (
                                  <span className="text-xs text-[var(--nasaq-primary)] mr-2">
                                    <Percent className="w-3 h-3 inline" /> جزئي {a.partialPercentage}%
                                    {a.partialDescription && ` - ${a.partialDescription}`}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {getAssignmentStatusBadge(a.status || "pending")}
                              {a.declineReason && (
                                <span className="text-xs text-red-500" title={a.declineReason}>
                                  سبب: {a.declineReason.substring(0, 30)}...
                                </span>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-red-400 hover:text-red-600"
                                onClick={() => unassignMutation.mutate({ assignmentId: a.id })}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* زر إسناد */}
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1 text-[var(--mahfal-primary)] border-[var(--mahfal-primary)]/30 hover:bg-[var(--mahfal-primary)]/5"
                      onClick={() => openAssignDialog(task.id)}
                    >
                      <UserPlus className="w-4 h-4" />
                      إسناد لعضو
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">لا توجد مهام بعد</h3>
            <p className="text-gray-600 mb-4">ابدأ بإضافة مهام لتنظيم مناسبتك</p>
            <Button onClick={() => setIsAddDialogOpen(true)} className="bg-[var(--mahfal-primary)]">
              <Plus className="w-4 h-4 ml-2" />
              إضافة أول مهمة
            </Button>
          </Card>
        )}

        {/* نافذة إضافة مهمة */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>إضافة مهمة جديدة</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>عنوان المهمة</Label>
                <Input value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} placeholder="مثال: حجز القاعة" />
              </div>
              <div>
                <Label>الوصف</Label>
                <Textarea value={newTask.description} onChange={(e) => setNewTask({ ...newTask, description: e.target.value })} placeholder="تفاصيل المهمة..." rows={3} />
              </div>
              <div>
                <Label>الأولوية</Label>
                <Select value={newTask.priority} onValueChange={(value: any) => setNewTask({ ...newTask, priority: value })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">منخفضة</SelectItem>
                    <SelectItem value="medium">متوسطة</SelectItem>
                    <SelectItem value="high">عالية</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>إلغاء</Button>
              <Button onClick={handleAddTask} disabled={!newTask.title || createTaskMutation.isPending} className="bg-[var(--mahfal-primary)]">
                {createTaskMutation.isPending ? "جاري الإضافة..." : "إضافة"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* نافذة إسناد المهمة */}
        <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>إسناد المهمة لعضو</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>اختر العضو (بالـ User ID)</Label>
                {data?.members && data.members.filter((m: any) => m.userId).length > 0 ? (
                  <Select
                    value={assignData.assignedToUserId ? String(assignData.assignedToUserId) : ""}
                    onValueChange={(val) => setAssignData({ ...assignData, assignedToUserId: parseInt(val) })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="اختر عضو من فريق التنظيم..." />
                    </SelectTrigger>
                    <SelectContent>
                      {data.members.filter((m: any) => m.userId).map((m: any) => (
                        <SelectItem key={m.userId} value={String(m.userId)}>
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4" />
                            {m.displayName}
                            <span className="text-xs text-gray-400">#{m.userId}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg">
                    لا يوجد أعضاء مسجلين في فريق التنظيم. أضف أعضاء أولاً من صفحة الأعضاء.
                  </div>
                )}
              </div>

              {/* إسناد جزئي */}
              <div className="flex items-center gap-2">
                <Checkbox
                  id="isPartial"
                  checked={assignData.isPartial}
                  onCheckedChange={(checked) => setAssignData({ ...assignData, isPartial: !!checked })}
                />
                <Label htmlFor="isPartial" className="cursor-pointer">إسناد جزئي (جزء من المهمة فقط)</Label>
              </div>

              {assignData.isPartial && (
                <>
                  <div>
                    <Label>وصف الجزء المسند</Label>
                    <Textarea
                      value={assignData.partialDescription}
                      onChange={(e) => setAssignData({ ...assignData, partialDescription: e.target.value })}
                      placeholder="مثال: تنسيق الزهور فقط..."
                      rows={2}
                    />
                  </div>
                  <div>
                    <Label>نسبة الجزء ({assignData.partialPercentage}%)</Label>
                    <Input
                      type="range"
                      min={1}
                      max={100}
                      value={assignData.partialPercentage}
                      onChange={(e) => setAssignData({ ...assignData, partialPercentage: parseInt(e.target.value) })}
                      className="w-full"
                    />
                  </div>
                </>
              )}

              <div>
                <Label>ملاحظات (اختياري)</Label>
                <Textarea
                  value={assignData.notes}
                  onChange={(e) => setAssignData({ ...assignData, notes: e.target.value })}
                  placeholder="ملاحظات إضافية للعضو..."
                  rows={2}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAssignDialogOpen(false)}>إلغاء</Button>
              <Button
                onClick={handleAssign}
                disabled={!assignData.assignedToUserId || assignMutation.isPending}
                className="bg-[var(--mahfal-primary)]"
              >
                {assignMutation.isPending ? "جاري الإسناد..." : "إسناد المهمة"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
