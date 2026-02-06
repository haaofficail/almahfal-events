import { ArrowLeft, CheckCircle2, Circle, Clock, AlertCircle, Plus } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export default function EventTasks() {
  const [, setLocation] = useLocation();
  const { eventId: eventIdParam } = useParams<{ eventId: string }>();
  const eventId = eventIdParam ? parseInt(eventIdParam) : null;

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    status: "pending" as "pending" | "in_progress" | "completed",
    priority: "medium" as "low" | "medium" | "high",
  });

  // جلب المهام من Backend
  const { data: tasks, isLoading, refetch } = trpc.events.getEventTasks.useQuery(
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
    onError: () => {
      toast.error("فشل إضافة المهمة");
    },
  });

  const updateTaskStatusMutation = trpc.events.updateEventTaskStatus.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث حالة المهمة");
      refetch();
    },
  });

  const handleAddTask = () => {
    if (!eventId) return;
    createTaskMutation.mutate({
      eventId,
      ...newTask,
    });
  };

  const toggleTaskStatus = (taskId: number, currentStatus: string) => {
    const newStatus = currentStatus === "completed" ? "pending" : "completed";
    updateTaskStatusMutation.mutate({ taskId, status: newStatus });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case "in_progress":
        return <Clock className="w-5 h-5 text-yellow-500" />;
      default:
        return <Circle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      completed: "bg-green-100 text-green-700",
      in_progress: "bg-yellow-100 text-yellow-700",
      pending: "bg-gray-100 text-gray-700",
    };
    const labels = {
      completed: "مكتملة",
      in_progress: "قيد التنفيذ",
      pending: "معلقة",
    };
    return (
      <Badge className={variants[status as keyof typeof variants]}>
        {labels[status as keyof typeof labels]}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const variants = {
      high: "bg-red-100 text-red-700",
      medium: "bg-orange-100 text-orange-700",
      low: "bg-blue-100 text-blue-700",
    };
    const labels = {
      high: "عالية",
      medium: "متوسطة",
      low: "منخفضة",
    };
    return (
      <Badge className={variants[priority as keyof typeof variants]}>
        {labels[priority as keyof typeof labels]}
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
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 p-8" dir="rtl">
      <div className="max-w-6xl mx-auto">
        <Button variant="ghost" onClick={() => setLocation("/mahfal/events")} className="mb-4">
          <ArrowLeft className="w-4 h-4 ml-2" />
          العودة للمناسبات
        </Button>

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-[var(--mahfal-primary)]">مهام المناسبة</h1>
          <Button onClick={() => setIsAddDialogOpen(true)} className="bg-[var(--mahfal-primary)]">
            <Plus className="w-4 h-4 ml-2" />
            إضافة مهمة
          </Button>
        </div>

        {isLoading ? (
          <Card className="p-6">
            <p className="text-center text-gray-600">جاري التحميل...</p>
          </Card>
        ) : tasks && tasks.length > 0 ? (
          <div className="grid gap-4">
            {tasks.map((task: any) => (
              <Card key={task.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => toggleTaskStatus(task.id, task.status)}
                    className="mt-1"
                  >
                    {getStatusIcon(task.status)}
                  </button>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-semibold">{task.title}</h3>
                      <div className="flex gap-2">
                        {getStatusBadge(task.status)}
                        {getPriorityBadge(task.priority)}
                      </div>
                    </div>
                    {task.description && (
                      <p className="text-gray-600 mb-3">{task.description}</p>
                    )}
                    {task.assignedTo && (
                      <p className="text-sm text-gray-500">
                        مُسند إلى: {task.assignedTo}
                      </p>
                    )}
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

        {/* Dialog إضافة مهمة */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>إضافة مهمة جديدة</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>عنوان المهمة</Label>
                <Input
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="مثال: حجز القاعة"
                />
              </div>
              <div>
                <Label>الوصف</Label>
                <Textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  placeholder="تفاصيل المهمة..."
                  rows={3}
                />
              </div>
              <div>
                <Label>الأولوية</Label>
                <Select
                  value={newTask.priority}
                  onValueChange={(value: any) => setNewTask({ ...newTask, priority: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">منخفضة</SelectItem>
                    <SelectItem value="medium">متوسطة</SelectItem>
                    <SelectItem value="high">عالية</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                إلغاء
              </Button>
              <Button
                onClick={handleAddTask}
                disabled={!newTask.title || createTaskMutation.isPending}
                className="bg-[var(--mahfal-primary)]"
              >
                {createTaskMutation.isPending ? "جاري الإضافة..." : "إضافة"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
