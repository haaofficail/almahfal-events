import { useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ArrowLeft, Plus, CheckCircle2, Clock, Calendar, MapPin,
  Wallet, Edit, Trash2, Building2, Phone, Upload, ExternalLink
} from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { showToast } = useToast();
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    name: "",
    description: "",
    category: "",
    executionType: "manual" as "mahfal" | "external" | "manual",
    estimatedCost: "",
    dueDate: "",
    priority: "medium" as "low" | "medium" | "high",
  });

  const eventId = parseInt(id || "0");
  const { data: event, isLoading, refetch } = trpc.tasks.getEventById.useQuery({ eventId });
  
  const createTask = trpc.tasks.createTask.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "نجاح", message: "تم إضافة المهمة بنجاح" });
      setIsAddTaskOpen(false);
      setNewTask({
        name: "",
        description: "",
        category: "",
        executionType: "manual",
        estimatedCost: "",
        dueDate: "",
        priority: "medium",
      });
      refetch();
    },
    onError: (error) => {
      showToast({ type: "error", title: "خطأ", message: error.message });
    },
  });

  const completeTask = trpc.tasks.completeTask.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "نجاح", message: "تم تعليم المهمة كمكتملة" });
      refetch();
    },
  });

  const deleteTask = trpc.tasks.deleteTask.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "نجاح", message: "تم حذف المهمة" });
      refetch();
    },
  });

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
      executionType: newTask.executionType,
      estimatedCost: newTask.estimatedCost ? parseFloat(newTask.estimatedCost) : undefined,
      dueDate: newTask.dueDate || undefined,
      priority: newTask.priority,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7F011A]"></div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">المناسبة غير موجودة</h2>
          <Link href="/my-events">
            <Button className="bg-[#7F011A] hover:bg-[#6a0116]">العودة للمناسبات</Button>
          </Link>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: "bg-gray-100 text-gray-800",
      in_progress: "bg-blue-100 text-blue-800",
      completed: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
    };
    const labels: Record<string, string> = {
      pending: "قيد الانتظار",
      in_progress: "جاري",
      completed: "مكتمل",
      cancelled: "ملغي",
    };
    return <Badge className={styles[status] || styles.pending}>{labels[status] || status}</Badge>;
  };

  const getExecutionTypeBadge = (type: string) => {
    const styles: Record<string, string> = {
      mahfal: "bg-[#7F011A]/10 text-[#7F011A]",
      external: "bg-purple-100 text-purple-800",
      manual: "bg-gray-100 text-gray-800",
    };
    const labels: Record<string, string> = {
      mahfal: "عبر محفل",
      external: "جهة خارجية",
      manual: "يدوي",
    };
    return <Badge className={styles[type] || styles.manual}>{labels[type] || type}</Badge>;
  };

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-[#7F011A] text-white py-6">
        <div className="container">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">{event.name}</h1>
              {event.template && (
                <Badge variant="secondary" className="mt-2 bg-white/20 text-white">
                  {event.template.name}
                </Badge>
              )}
            </div>
            <Link href="/my-events">
              <Button variant="outline" className="border-white text-white hover:bg-white/10">
                <ArrowLeft className="w-4 h-4 ml-2" />
                رجوع
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* معلومات المناسبة */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {event.eventDate && (
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <Calendar className="w-8 h-8 text-[#7F011A]" />
                <div>
                  <p className="text-sm text-gray-500">تاريخ المناسبة</p>
                  <p className="font-semibold">{new Date(event.eventDate).toLocaleDateString("ar-SA")}</p>
                </div>
              </CardContent>
            </Card>
          )}
          {event.location && (
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <MapPin className="w-8 h-8 text-[#7F011A]" />
                <div>
                  <p className="text-sm text-gray-500">الموقع</p>
                  <p className="font-semibold truncate">{event.location}</p>
                </div>
              </CardContent>
            </Card>
          )}
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm text-gray-500">الإنجاز</p>
                <p className="font-semibold">{event.stats.completedTasks}/{event.stats.totalTasks} مهمة</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <Wallet className="w-8 h-8 text-[#7F011A]" />
              <div>
                <p className="text-sm text-gray-500">المتبقي</p>
                <p className="font-semibold text-orange-600">{event.stats.remainingAmount.toLocaleString()} ر.س</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* شريط التقدم */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="font-medium">نسبة الإنجاز</span>
              <span className="text-2xl font-bold text-[#7F011A]">{event.stats.progressPercent}%</span>
            </div>
            <Progress value={event.stats.progressPercent} className="h-3" />
            <div className="flex justify-between mt-3 text-sm text-gray-500">
              <span>التكلفة: {event.stats.totalCost.toLocaleString()} ر.س</span>
              <span>المدفوع: {event.stats.paidAmount.toLocaleString()} ر.س</span>
            </div>
          </CardContent>
        </Card>

        {/* المهام */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>المهام</CardTitle>
            <Dialog open={isAddTaskOpen} onOpenChange={setIsAddTaskOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-[#7F011A] hover:bg-[#6a0116]">
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة مهمة
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md" dir="rtl">
                <DialogHeader>
                  <DialogTitle>إضافة مهمة جديدة</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label>اسم المهمة *</Label>
                    <Input
                      placeholder="مثال: حجز قاعة الحفل"
                      value={newTask.name}
                      onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>الوصف</Label>
                    <Textarea
                      placeholder="تفاصيل إضافية..."
                      value={newTask.description}
                      onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                      rows={2}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>طريقة التنفيذ</Label>
                      <Select
                        value={newTask.executionType}
                        onValueChange={(v: "mahfal" | "external" | "manual") => setNewTask({ ...newTask, executionType: v })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="mahfal">عبر محفل</SelectItem>
                          <SelectItem value="external">جهة خارجية</SelectItem>
                          <SelectItem value="manual">يدوي</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>الأولوية</Label>
                      <Select
                        value={newTask.priority}
                        onValueChange={(v: "low" | "medium" | "high") => setNewTask({ ...newTask, priority: v })}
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
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>التكلفة المتوقعة</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        value={newTask.estimatedCost}
                        onChange={(e) => setNewTask({ ...newTask, estimatedCost: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>تاريخ الاستحقاق</Label>
                      <Input
                        type="date"
                        value={newTask.dueDate}
                        onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                      />
                    </div>
                  </div>
                  <Button 
                    onClick={handleAddTask}
                    disabled={createTask.isPending}
                    className="w-full bg-[#7F011A] hover:bg-[#6a0116]"
                  >
                    {createTask.isPending ? "جاري الإضافة..." : "إضافة المهمة"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            {event.tasks && event.tasks.length > 0 ? (
              <div className="space-y-4">
                {event.tasks.map((task: any) => (
                  <div 
                    key={task.id} 
                    className={`p-4 border rounded-lg ${task.status === "completed" ? "bg-green-50 border-green-200" : ""}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Link href={`/events/${eventId}/tasks/${task.id}`}>
                            <h4 className={`font-semibold hover:text-[#7F011A] cursor-pointer ${task.status === "completed" ? "line-through text-gray-500" : ""}`}>
                              {task.name}
                            </h4>
                          </Link>
                          {getStatusBadge(task.status)}
                          {getExecutionTypeBadge(task.executionType)}
                        </div>
                        
                        {task.description && (
                          <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                        )}
                        
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          {task.dueDate && (
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {new Date(task.dueDate).toLocaleDateString("ar-SA")}
                            </span>
                          )}
                          {(task.estimatedCost || task.actualCost) && (
                            <span className="flex items-center gap-1">
                              <Wallet className="w-4 h-4" />
                              {parseFloat(task.actualCost || task.estimatedCost || "0").toLocaleString()} ر.س
                            </span>
                          )}
                          {task.externalVendorName && (
                            <span className="flex items-center gap-1">
                              <Building2 className="w-4 h-4" />
                              {task.externalVendorName}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {task.status !== "completed" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-green-600 border-green-600 hover:bg-green-50"
                            onClick={() => completeTask.mutate({ taskId: task.id })}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 border-red-600 hover:bg-red-50"
                          onClick={() => {
                            if (confirm("هل أنت متأكد من حذف هذه المهمة؟")) {
                              deleteTask.mutate({ taskId: task.id });
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <CheckCircle2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-600 mb-2">لا توجد مهام</h3>
                <p className="text-gray-500 mb-4">ابدأ بإضافة مهام لمناسبتك</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
