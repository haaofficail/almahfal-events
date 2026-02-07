import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  ArrowLeft, CheckCircle2, Clock, Circle, XCircle, AlertTriangle,
  Search, Filter, CalendarDays, Flag, User, Percent, Play, Check, X,
  ListTodo, Timer, ChevronLeft
} from "lucide-react";

export default function MyAssignedTasks() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  // حالة نافذة الرفض
  const [declineDialogOpen, setDeclineDialogOpen] = useState(false);
  const [declineAssignmentId, setDeclineAssignmentId] = useState<number | null>(null);
  const [declineReason, setDeclineReason] = useState("");

  const { data, isLoading, refetch } = trpc.events.getMyAssignedTasks.useQuery();

  const acceptMutation = trpc.events.acceptAssignment.useMutation({
    onSuccess: () => {
      toast.success("تم قبول المهمة بنجاح");
      refetch();
    },
    onError: (err) => toast.error(err.message || "فشل قبول المهمة"),
  });

  const declineMutation = trpc.events.declineAssignment.useMutation({
    onSuccess: () => {
      toast.success("تم رفض المهمة");
      setDeclineDialogOpen(false);
      setDeclineReason("");
      refetch();
    },
    onError: (err) => toast.error(err.message || "فشل رفض المهمة"),
  });

  const updateStatusMutation = trpc.events.updateAssignmentStatus.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث حالة المهمة");
      refetch();
    },
    onError: (err) => toast.error(err.message || "فشل تحديث الحالة"),
  });

  const filteredAssignments = useMemo(() => {
    if (!data?.assignments) return [];
    return data.assignments.filter((a: any) => {
      const matchSearch = !searchQuery ||
        a.taskName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.eventName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.partialDescription?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === "all" || a.status === statusFilter;
      const matchPriority = priorityFilter === "all" || a.taskPriority === priorityFilter;
      return matchSearch && matchStatus && matchPriority;
    });
  }, [data?.assignments, searchQuery, statusFilter, priorityFilter]);

  const getStatusConfig = (status: string) => {
    const configs: Record<string, { icon: React.ReactNode; label: string; color: string; bg: string }> = {
      pending: { icon: <Clock className="w-4 h-4" />, label: "بانتظار القبول", color: "text-amber-700", bg: "bg-amber-50 border-amber-200" },
      accepted: { icon: <CheckCircle2 className="w-4 h-4" />, label: "مقبولة", color: "text-blue-700", bg: "bg-blue-50 border-blue-200" },
      in_progress: { icon: <Play className="w-4 h-4" />, label: "قيد التنفيذ", color: "text-indigo-700", bg: "bg-indigo-50 border-indigo-200" },
      completed: { icon: <Check className="w-4 h-4" />, label: "مكتملة", color: "text-green-700", bg: "bg-green-50 border-green-200" },
      declined: { icon: <X className="w-4 h-4" />, label: "مرفوضة", color: "text-red-700", bg: "bg-red-50 border-red-200" },
    };
    return configs[status] || configs.pending;
  };

  const getPriorityConfig = (priority: string) => {
    const configs: Record<string, { label: string; color: string }> = {
      high: { label: "عالية", color: "bg-red-100 text-red-700" },
      medium: { label: "متوسطة", color: "bg-orange-100 text-orange-700" },
      low: { label: "منخفضة", color: "bg-blue-100 text-blue-700" },
    };
    return configs[priority] || configs.medium;
  };

  const getDaysRemaining = (dueDate: any) => {
    if (!dueDate) return null;
    const now = new Date();
    const due = new Date(dueDate);
    const diff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const handleDecline = (assignmentId: number) => {
    setDeclineAssignmentId(assignmentId);
    setDeclineDialogOpen(true);
  };

  const confirmDecline = () => {
    if (declineAssignmentId) {
      declineMutation.mutate({
        assignmentId: declineAssignmentId,
        reason: declineReason || undefined,
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 p-4 md:p-8" dir="rtl">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/client")}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-bold text-[var(--mahfal-primary)]">
              <ListTodo className="w-7 h-7 inline-block ml-2" />
              مهامي المسندة
            </h1>
            <p className="text-gray-500 text-sm mt-1">جميع المهام المسندة إليك من مختلف المناسبات</p>
          </div>
        </div>

        {/* إحصائيات */}
        {data?.stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
            <Card className="p-3 text-center bg-amber-50 border-amber-200">
              <Clock className="w-5 h-5 mx-auto mb-1 text-amber-600" />
              <div className="text-2xl font-bold text-amber-700">{data.stats.pending}</div>
              <div className="text-xs text-amber-600">بانتظار القبول</div>
            </Card>
            <Card className="p-3 text-center bg-blue-50 border-blue-200">
              <CheckCircle2 className="w-5 h-5 mx-auto mb-1 text-blue-600" />
              <div className="text-2xl font-bold text-blue-700">{data.stats.accepted}</div>
              <div className="text-xs text-blue-600">مقبولة</div>
            </Card>
            <Card className="p-3 text-center bg-indigo-50 border-indigo-200">
              <Play className="w-5 h-5 mx-auto mb-1 text-[var(--nasaq-primary)]" />
              <div className="text-2xl font-bold text-indigo-700">{data.stats.inProgress}</div>
              <div className="text-xs text-[var(--nasaq-primary)]">قيد التنفيذ</div>
            </Card>
            <Card className="p-3 text-center bg-green-50 border-green-200">
              <Check className="w-5 h-5 mx-auto mb-1 text-green-600" />
              <div className="text-2xl font-bold text-green-700">{data.stats.completed}</div>
              <div className="text-xs text-green-600">مكتملة</div>
            </Card>
            <Card className="p-3 text-center bg-red-50 border-red-200 col-span-2 md:col-span-1">
              <XCircle className="w-5 h-5 mx-auto mb-1 text-red-600" />
              <div className="text-2xl font-bold text-red-700">{data.stats.declined}</div>
              <div className="text-xs text-red-600">مرفوضة</div>
            </Card>
          </div>
        )}

        {/* فلاتر */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="بحث بالمهمة أو المناسبة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-48">
              <Filter className="w-4 h-4 ml-2" />
              <SelectValue placeholder="الحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الحالات</SelectItem>
              <SelectItem value="pending">بانتظار القبول</SelectItem>
              <SelectItem value="accepted">مقبولة</SelectItem>
              <SelectItem value="in_progress">قيد التنفيذ</SelectItem>
              <SelectItem value="completed">مكتملة</SelectItem>
              <SelectItem value="declined">مرفوضة</SelectItem>
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-full md:w-48">
              <Flag className="w-4 h-4 ml-2" />
              <SelectValue placeholder="الأولوية" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الأولويات</SelectItem>
              <SelectItem value="high">عالية</SelectItem>
              <SelectItem value="medium">متوسطة</SelectItem>
              <SelectItem value="low">منخفضة</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* قائمة المهام */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <Card key={i} className="p-6 animate-pulse">
                <div className="h-5 bg-gray-200 rounded w-1/3 mb-3" />
                <div className="h-4 bg-gray-100 rounded w-2/3 mb-2" />
                <div className="h-4 bg-gray-100 rounded w-1/2" />
              </Card>
            ))}
          </div>
        ) : filteredAssignments.length === 0 ? (
          <Card className="p-12 text-center">
            <ListTodo className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              {data?.assignments?.length === 0 ? "لا توجد مهام مسندة إليك" : "لا توجد نتائج"}
            </h3>
            <p className="text-gray-400">
              {data?.assignments?.length === 0
                ? "ستظهر هنا المهام عندما يتم إسنادها إليك من أصحاب المناسبات"
                : "جرب تغيير معايير البحث أو الفلترة"}
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredAssignments.map((assignment: any) => {
              const statusConfig = getStatusConfig(assignment.status);
              const priorityConfig = getPriorityConfig(assignment.taskPriority || "medium");
              const daysRemaining = getDaysRemaining(assignment.taskDueDate);

              return (
                <Card key={assignment.id} className={`p-5 border-r-4 transition-all hover:shadow-md ${statusConfig.bg}`}>
                  <div className="flex flex-col md:flex-row md:items-start gap-4">
                    {/* المحتوى الرئيسي */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-lg font-bold text-gray-800">
                            {assignment.taskName || "مهمة غير محددة"}
                          </h3>
                          <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                            <CalendarDays className="w-3.5 h-3.5" />
                            <span>{assignment.eventName || "مناسبة غير محددة"}</span>
                          </div>
                        </div>
                        <div className="flex gap-2 flex-shrink-0">
                          <Badge className={`${statusConfig.color} ${statusConfig.bg} gap-1`}>
                            {statusConfig.icon}
                            {statusConfig.label}
                          </Badge>
                          <Badge className={priorityConfig.color}>
                            {priorityConfig.label}
                          </Badge>
                        </div>
                      </div>

                      {/* وصف المهمة */}
                      {assignment.taskDescription && (
                        <p className="text-gray-600 text-sm mb-2">{assignment.taskDescription}</p>
                      )}

                      {/* إسناد جزئي */}
                      {assignment.isPartial && (
                        <div className="bg-white/60 rounded-lg p-3 mb-2 border border-dashed border-gray-300">
                          <div className="flex items-center gap-2 text-sm font-medium text-indigo-700 mb-1">
                            <Percent className="w-4 h-4" />
                            إسناد جزئي ({assignment.partialPercentage || 0}%)
                          </div>
                          {assignment.partialDescription && (
                            <p className="text-sm text-gray-600">{assignment.partialDescription}</p>
                          )}
                        </div>
                      )}

                      {/* العد التنازلي */}
                      <div className="flex items-center gap-4 text-sm mt-2">
                        {daysRemaining !== null && (
                          <div className={`flex items-center gap-1 ${daysRemaining < 0 ? 'text-red-600' : daysRemaining <= 3 ? 'text-amber-600' : 'text-gray-500'}`}>
                            <Timer className="w-3.5 h-3.5" />
                            {daysRemaining < 0
                              ? `متأخرة بـ ${Math.abs(daysRemaining)} يوم`
                              : daysRemaining === 0
                                ? "اليوم آخر موعد"
                                : `متبقي ${daysRemaining} يوم`}
                          </div>
                        )}
                        {assignment.eventDate && (
                          <div className="flex items-center gap-1 text-gray-400">
                            <CalendarDays className="w-3.5 h-3.5" />
                            {new Date(assignment.eventDate).toLocaleDateString("ar-SA")}
                          </div>
                        )}
                        {assignment.notes && (
                          <div className="text-gray-400 text-xs">
                            ملاحظة: {assignment.notes}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* أزرار الإجراءات */}
                    <div className="flex md:flex-col gap-2 flex-shrink-0">
                      {assignment.status === "pending" && (
                        <>
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700 text-white gap-1"
                            onClick={() => acceptMutation.mutate({ assignmentId: assignment.id })}
                            disabled={acceptMutation.isPending}
                          >
                            <Check className="w-4 h-4" />
                            قبول
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-red-300 text-red-600 hover:bg-red-50 gap-1"
                            onClick={() => handleDecline(assignment.id)}
                            disabled={declineMutation.isPending}
                          >
                            <X className="w-4 h-4" />
                            رفض
                          </Button>
                        </>
                      )}
                      {assignment.status === "accepted" && (
                        <Button
                          size="sm"
                          className="bg-[var(--nasaq-primary)] hover:bg-indigo-700 text-white gap-1"
                          onClick={() => updateStatusMutation.mutate({ assignmentId: assignment.id, status: "in_progress" })}
                          disabled={updateStatusMutation.isPending}
                        >
                          <Play className="w-4 h-4" />
                          بدء التنفيذ
                        </Button>
                      )}
                      {assignment.status === "in_progress" && (
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700 text-white gap-1"
                          onClick={() => updateStatusMutation.mutate({ assignmentId: assignment.id, status: "completed" })}
                          disabled={updateStatusMutation.isPending}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          إكمال
                        </Button>
                      )}
                      {assignment.status === "completed" && (
                        <div className="text-green-600 text-sm font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" />
                          مكتملة
                          {assignment.completedAt && (
                            <span className="text-xs text-gray-400 mr-1">
                              {new Date(assignment.completedAt).toLocaleDateString("ar-SA")}
                            </span>
                          )}
                        </div>
                      )}
                      {assignment.status === "declined" && (
                        <div className="text-red-500 text-sm">
                          <XCircle className="w-4 h-4 inline ml-1" />
                          مرفوضة
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* نافذة الرفض */}
        <Dialog open={declineDialogOpen} onOpenChange={setDeclineDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>رفض المهمة</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-gray-600 text-sm">
                هل أنت متأكد من رفض هذه المهمة؟ سيتم إشعار صاحب المناسبة.
              </p>
              <div>
                <Textarea
                  placeholder="سبب الرفض (اختياري)..."
                  value={declineReason}
                  onChange={(e) => setDeclineReason(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeclineDialogOpen(false)}>
                إلغاء
              </Button>
              <Button
                className="bg-red-600 hover:bg-red-700 text-white"
                onClick={confirmDecline}
                disabled={declineMutation.isPending}
              >
                {declineMutation.isPending ? "جاري الرفض..." : "تأكيد الرفض"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
