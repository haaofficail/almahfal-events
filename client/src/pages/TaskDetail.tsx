import { useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ArrowLeft, CheckCircle2, Clock, Calendar, Wallet, Edit, 
  Building2, Phone, Upload, ExternalLink, Store, User, FileText,
  CreditCard, Camera, Loader2, Save
} from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

export default function TaskDetail() {
  const { eventId, taskId } = useParams<{ eventId: string; taskId: string }>();
  const [, navigate] = useLocation();
  const { showToast } = useToast();
  const [isEditMode, setIsEditMode] = useState(false);
  const [isMahfalDialogOpen, setIsMahfalDialogOpen] = useState(false);
  const [isExternalDialogOpen, setIsExternalDialogOpen] = useState(false);
  const [externalVendor, setExternalVendor] = useState({
    name: "",
    phone: "",
    email: "",
    invoiceNumber: "",
    invoiceImageUrl: "",
    actualCost: "",
  });

  const taskIdNum = parseInt(taskId || "0");
  const eventIdNum = parseInt(eventId || "0");
  
  // Get task details - we'll use getEventById and filter
  const { data: event, isLoading, refetch } = trpc.tasks.getEventById.useQuery({ eventId: eventIdNum });
  const task = event?.tasks?.find((t: any) => t.id === taskIdNum);

  // Get available services for Mahfal booking
  const { data: services } = trpc.services.list.useQuery({});

  const updateTask = trpc.tasks.updateTask.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم تحديث المهمة بنجاح" });
      setIsEditMode(false);
      setIsExternalDialogOpen(false);
      setIsMahfalDialogOpen(false);
      refetch();
    },
    onError: (error: any) => {
      showToast({ type: "error", title: "خطأ", message: error.message });
    },
  });

  const completeTask = trpc.tasks.completeTask.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم تعليم المهمة كمكتملة" });
      refetch();
    },
  });

  // Handle execution type change
  const handleSetMahfal = () => {
    setIsMahfalDialogOpen(true);
  };

  const handleSetExternal = () => {
    if (task) {
      setExternalVendor({
        name: task.externalVendorName || "",
        phone: task.externalVendorPhone || "",
        email: task.externalVendorEmail || "",
        invoiceNumber: task.externalInvoiceNumber || "",
        invoiceImageUrl: task.externalInvoiceImageUrl || "",
        actualCost: task.actualCost || task.estimatedCost || "",
      });
    }
    setIsExternalDialogOpen(true);
  };

  const handleSaveExternal = () => {
    updateTask.mutate({
      taskId: taskIdNum,
      executionType: "external",
      externalVendorName: externalVendor.name,
      externalVendorPhone: externalVendor.phone,
      externalVendorEmail: externalVendor.email || undefined,
      externalInvoiceNumber: externalVendor.invoiceNumber || undefined,
      externalInvoiceImageUrl: externalVendor.invoiceImageUrl || undefined,
      actualCost: externalVendor.actualCost ? parseFloat(externalVendor.actualCost) : undefined,
    });
  };

  const handleSetManual = () => {
    updateTask.mutate({
      taskId: taskIdNum,
      executionType: "manual",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700">قيد الانتظار</Badge>;
      case "in_progress":
        return <Badge variant="outline" className="bg-blue-50 text-blue-700">قيد التنفيذ</Badge>;
      case "completed":
        return <Badge variant="outline" className="bg-green-50 text-green-700">مكتمل</Badge>;
      case "cancelled":
        return <Badge variant="outline" className="bg-red-50 text-red-700">ملغي</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getExecutionTypeBadge = (type: string) => {
    switch (type) {
      case "mahfal":
        return <Badge className="bg-[#7F011A]">عبر محفل</Badge>;
      case "external":
        return <Badge className="bg-blue-600">جهة خارجية</Badge>;
      case "manual":
        return <Badge variant="secondary">يدوي</Badge>;
      default:
        return null;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return <Badge variant="destructive">عالية</Badge>;
      case "medium":
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700">متوسطة</Badge>;
      case "low":
        return <Badge variant="outline" className="bg-gray-50 text-gray-700">منخفضة</Badge>;
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-[#7F011A]" />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">المهمة غير موجودة</h2>
          <Link href={`/events/${eventIdNum}`}>
            <Button>العودة للمناسبة</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-[#7F011A] text-white py-6">
        <div className="container">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href={`/events/${eventIdNum}`}>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">{task.name}</h1>
                <p className="text-white/80">{event?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {task.status !== "completed" && (
                <Button
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => completeTask.mutate({ taskId: taskIdNum })}
                >
                  <CheckCircle2 className="h-4 w-4 ml-2" />
                  تعليم كمكتمل
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Task Info Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>تفاصيل المهمة</CardTitle>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(task.status || "pending")}
                    {getExecutionTypeBadge(task.executionType || "manual")}
                    {getPriorityBadge(task.priority || "medium")}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {task.description && (
                  <div>
                    <Label className="text-gray-500">الوصف</Label>
                    <p className="mt-1">{task.description}</p>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  {task.category && (
                    <div>
                      <Label className="text-gray-500">التصنيف</Label>
                      <p className="mt-1 font-medium">{task.category}</p>
                    </div>
                  )}
                  {task.dueDate && (
                    <div>
                      <Label className="text-gray-500">تاريخ الاستحقاق</Label>
                      <p className="mt-1 font-medium flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        {new Date(task.dueDate).toLocaleDateString("ar-SA")}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Execution Type Selection */}
            <Card>
              <CardHeader>
                <CardTitle>طريقة التنفيذ</CardTitle>
                <CardDescription>
                  اختر كيف تريد تنفيذ هذه المهمة
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Mahfal Option */}
                  <div
                    className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                      task.executionType === "mahfal"
                        ? "border-[#7F011A] bg-[#7F011A]/5"
                        : "border-gray-200 hover:border-[#7F011A]/50"
                    }`}
                    onClick={handleSetMahfal}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-full bg-[#7F011A]/10 flex items-center justify-center">
                        <Store className="h-6 w-6 text-[#7F011A]" />
                      </div>
                      <div>
                        <h3 className="font-bold">عبر محفل</h3>
                        <p className="text-xs text-gray-500">احجز من خدماتنا</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">
                      اختر من مزودي الخدمات المعتمدين في محفل واحجز مباشرة
                    </p>
                    {task.executionType === "mahfal" && task.mahfalBookingId && (
                      <div className="mt-3 p-2 bg-green-50 rounded-lg">
                        <p className="text-sm text-green-700">
                          ✓ تم الحجز (رقم: {task.mahfalBookingId})
                        </p>
                      </div>
                    )}
                  </div>

                  {/* External Option */}
                  <div
                    className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                      task.executionType === "external"
                        ? "border-blue-600 bg-blue-50"
                        : "border-gray-200 hover:border-blue-400"
                    }`}
                    onClick={handleSetExternal}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                        <Building2 className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-bold">جهة خارجية</h3>
                        <p className="text-xs text-gray-500">مورد خارجي</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">
                      أضف بيانات مورد خارجي وارفق الفاتورة للتتبع
                    </p>
                    {task.executionType === "external" && task.externalVendorName && (
                      <div className="mt-3 p-2 bg-blue-50 rounded-lg">
                        <p className="text-sm text-blue-700">
                          ✓ {task.externalVendorName}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Manual Option */}
                  <div
                    className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                      task.executionType === "manual"
                        ? "border-gray-600 bg-gray-50"
                        : "border-gray-200 hover:border-gray-400"
                    }`}
                    onClick={handleSetManual}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                        <User className="h-6 w-6 text-gray-600" />
                      </div>
                      <div>
                        <h3 className="font-bold">يدوي</h3>
                        <p className="text-xs text-gray-500">تنفيذ ذاتي</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">
                      ستقوم بتنفيذ هذه المهمة بنفسك دون مورد
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* External Vendor Details (if external) */}
            {task.executionType === "external" && task.externalVendorName && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    بيانات الجهة الخارجية
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-gray-500">اسم المورد</Label>
                      <p className="mt-1 font-medium">{task.externalVendorName}</p>
                    </div>
                    {task.externalVendorPhone && (
                      <div>
                        <Label className="text-gray-500">رقم الهاتف</Label>
                        <p className="mt-1 font-medium flex items-center gap-2">
                          <Phone className="h-4 w-4" />
                          <a href={`tel:${task.externalVendorPhone}`} className="text-blue-600 hover:underline">
                            {task.externalVendorPhone}
                          </a>
                        </p>
                      </div>
                    )}
                    {task.externalInvoiceNumber && (
                      <div>
                        <Label className="text-gray-500">رقم الفاتورة</Label>
                        <p className="mt-1 font-medium">{task.externalInvoiceNumber}</p>
                      </div>
                    )}
                  </div>
                  {task.externalInvoiceImageUrl && (
                    <div>
                      <Label className="text-gray-500">صورة الفاتورة</Label>
                      <a
                        href={task.externalInvoiceImageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-2 text-blue-600 hover:underline"
                      >
                        <FileText className="h-4 w-4" />
                        عرض الفاتورة
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Cost Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="h-5 w-5" />
                  التكلفة
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">التكلفة المتوقعة</span>
                  <span className="font-bold">{parseFloat(task.estimatedCost || "0").toLocaleString()} ر.س</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">التكلفة الفعلية</span>
                  <span className="font-bold text-[#7F011A]">{parseFloat(task.actualCost || "0").toLocaleString()} ر.س</span>
                </div>
                <hr />
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">المدفوع</span>
                  <span className="font-bold text-green-600">{parseFloat(task.paidAmount || "0").toLocaleString()} ر.س</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">المتبقي</span>
                  <span className="font-bold text-orange-600">
                    {(parseFloat(task.actualCost || task.estimatedCost || "0") - parseFloat(task.paidAmount || "0")).toLocaleString()} ر.س
                  </span>
                </div>
                <Button variant="outline" className="w-full">
                  <CreditCard className="h-4 w-4 ml-2" />
                  تسجيل دفعة
                </Button>
              </CardContent>
            </Card>

            {/* Notes Card */}
            {task.notes && (
              <Card>
                <CardHeader>
                  <CardTitle>ملاحظات</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 whitespace-pre-line">{task.notes}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      {/* Mahfal Booking Dialog */}
      <Dialog open={isMahfalDialogOpen} onOpenChange={setIsMahfalDialogOpen}>
        <DialogContent dir="rtl" className="max-w-lg">
          <DialogHeader>
            <DialogTitle>الحجز عبر محفل</DialogTitle>
            <DialogDescription>
              اختر خدمة من مزودي الخدمات المعتمدين
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-center text-gray-600 mb-4">
              سيتم توجيهك لصفحة الخدمات لاختيار المورد المناسب
            </p>
            <Link href="/services">
              <Button className="w-full bg-[#7F011A] hover:bg-[#5a0112]">
                <Store className="h-4 w-4 ml-2" />
                تصفح الخدمات
              </Button>
            </Link>
          </div>
        </DialogContent>
      </Dialog>

      {/* External Vendor Dialog */}
      <Dialog open={isExternalDialogOpen} onOpenChange={setIsExternalDialogOpen}>
        <DialogContent dir="rtl" className="max-w-lg">
          <DialogHeader>
            <DialogTitle>بيانات الجهة الخارجية</DialogTitle>
            <DialogDescription>
              أدخل بيانات المورد الخارجي لتتبع المهمة
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>اسم المورد *</Label>
              <Input
                value={externalVendor.name}
                onChange={(e) => setExternalVendor({ ...externalVendor, name: e.target.value })}
                placeholder="مثال: شركة الزهور الجميلة"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>رقم الهاتف</Label>
                <Input
                  value={externalVendor.phone}
                  onChange={(e) => setExternalVendor({ ...externalVendor, phone: e.target.value })}
                  placeholder="05xxxxxxxx"
                />
              </div>
              <div className="space-y-2">
                <Label>البريد الإلكتروني</Label>
                <Input
                  type="email"
                  value={externalVendor.email}
                  onChange={(e) => setExternalVendor({ ...externalVendor, email: e.target.value })}
                  placeholder="email@example.com"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>رقم الفاتورة</Label>
                <Input
                  value={externalVendor.invoiceNumber}
                  onChange={(e) => setExternalVendor({ ...externalVendor, invoiceNumber: e.target.value })}
                  placeholder="INV-001"
                />
              </div>
              <div className="space-y-2">
                <Label>التكلفة الفعلية</Label>
                <Input
                  type="number"
                  value={externalVendor.actualCost}
                  onChange={(e) => setExternalVendor({ ...externalVendor, actualCost: e.target.value })}
                  placeholder="0"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>رابط صورة الفاتورة</Label>
              <Input
                value={externalVendor.invoiceImageUrl}
                onChange={(e) => setExternalVendor({ ...externalVendor, invoiceImageUrl: e.target.value })}
                placeholder="https://..."
              />
              <p className="text-xs text-gray-500">
                ملاحظة: صور الفواتير لن تُرسل للجهات الخارجية، فقط للعملاء
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={handleSaveExternal}
              className="flex-1 bg-[#7F011A] hover:bg-[#5a0112]"
              disabled={!externalVendor.name || updateTask.isPending}
            >
              {updateTask.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Save className="h-4 w-4 ml-2" />
                  حفظ
                </>
              )}
            </Button>
            <Button variant="outline" onClick={() => setIsExternalDialogOpen(false)}>
              إلغاء
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
