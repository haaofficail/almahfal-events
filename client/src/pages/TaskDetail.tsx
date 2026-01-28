import { useState, useEffect } from "react";
import { Link, useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { 
  ArrowRight, Check, Store, User, Building2, Phone, 
  FileText, Sparkles, ChevronLeft, Loader2, CheckCircle2,
  Receipt, CreditCard, Calendar, Bell, Upload, Image,
  Clock, AlertCircle, Wallet, Percent, Timer
} from "lucide-react";
import { useToast } from "@/contexts/ToastContext";
import TaskOffersSheet from "@/components/TaskOffersSheet";

export default function TaskDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { showToast } = useToast();
  
  const [isExternalOpen, setIsExternalOpen] = useState(false);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [activeView, setActiveView] = useState<"options" | "details">("options");
  
  const [externalData, setExternalData] = useState({
    name: "",
    phone: "",
    email: "",
    cost: "",
    deposit: "",
    depositPaid: false,
    invoiceNumber: "",
    notes: "",
    deliveryDate: "", // تاريخ استلام الطلب
  });

  // عداد الوقت المتبقي للمهمة
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, isOverdue: false });

  const taskId = parseInt(id || "0");
  
  // جلب تفاصيل المهمة
  const { data: taskData, isLoading, refetch } = trpc.tasks.getTaskById.useQuery(
    { taskId },
    { enabled: taskId > 0 }
  );

  // حساب العداد التنازلي
  useEffect(() => {
    const task = taskData?.task;
    if (!task?.dueDate) return;
    
    const calculateCountdown = () => {
      const dueTime = new Date(task.dueDate!).getTime();
      const now = Date.now();
      const diff = dueTime - now;
      
      if (diff <= 0) {
        const overdueDiff = Math.abs(diff);
        const days = Math.floor(overdueDiff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((overdueDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        setCountdown({ days, hours, minutes: 0, isOverdue: true });
        return;
      }
      
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      
      setCountdown({ days, hours, minutes, isOverdue: false });
    };
    
    calculateCountdown();
    const interval = setInterval(calculateCountdown, 60000); // تحديث كل دقيقة
    return () => clearInterval(interval);
  }, [taskData?.task?.dueDate]);

  // تحديث البيانات عند التحميل
  useEffect(() => {
    if (taskData?.task) {
      const t = taskData.task;
      setExternalData({
        name: t.externalVendorName || "",
        phone: t.externalVendorPhone || "",
        email: t.externalVendorEmail || "",
        cost: t.actualCost?.toString() || t.estimatedCost?.toString() || "",
        deposit: t.paidAmount?.toString() || "",
        depositPaid: t.paymentStatus === "partial" || t.paymentStatus === "paid",
        invoiceNumber: t.externalInvoiceNumber || "",
        notes: t.notes || "",
        deliveryDate: t.deliveryDate ? new Date(t.deliveryDate).toISOString().split('T')[0] : "",
      });
      // إذا كان هناك بيانات مورد، اعرض التفاصيل
      if (t.executionType === "external" || t.executionType === "mahfal") {
        setActiveView("details");
      }
    }
  }, [taskData]);

  const updateTask = trpc.tasks.updateTask.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تم تحديث المهمة" });
      setIsExternalOpen(false);
      refetch();
    },
    onError: (error: any) => {
      showToast({ type: "error", title: "خطأ", message: error.message });
    },
  });

  const completeTask = trpc.tasks.completeTask.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تم إكمال المهمة" });
      refetch();
    },
  });

  // نافذة العروض
  const [isOffersOpen, setIsOffersOpen] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<any>(null);

  // اختيار عبر محفل - فتح نافذة العروض
  const handleMahfal = () => {
    setIsOffersOpen(true);
  };

  // ربط العرض بالمهمة
  const linkOffer = trpc.taskOffers.linkOfferToTask.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تم ربط العرض بالمهمة بنجاح" });
      refetch();
    },
    onError: (error) => {
      showToast({ type: "error", title: "خطأ", message: error.message });
    },
  });

  // معالجة اختيار العرض
  const handleSelectOffer = (offer: any) => {
    setSelectedOffer(offer);
    if (taskData?.task?.eventId) {
      linkOffer.mutate({
        taskId,
        offerId: offer.id,
        eventId: taskData.task.eventId,
      });
    }
    setIsOffersOpen(false);
  };

  // اختيار جهة خارجية
  const handleExternal = () => {
    setIsExternalOpen(true);
  };

  // حفظ بيانات الجهة الخارجية
  const handleSaveExternal = () => {
    if (!externalData.name.trim()) {
      showToast({ type: "error", title: "خطأ", message: "يرجى إدخال اسم المورد" });
      return;
    }
    
    const cost = externalData.cost ? parseFloat(externalData.cost) : undefined;
    const deposit = externalData.deposit ? parseFloat(externalData.deposit) : undefined;
    
    updateTask.mutate({
      taskId,
      executionType: "external",
      externalVendorName: externalData.name,
      externalVendorPhone: externalData.phone || undefined,
      externalVendorEmail: externalData.email || undefined,
      externalInvoiceNumber: externalData.invoiceNumber || undefined,
      actualCost: cost,
      paidAmount: deposit,
      paymentStatus: deposit && cost ? (deposit >= cost ? "paid" : "partial") : "unpaid",
      notes: externalData.notes || undefined,
      deliveryDate: externalData.deliveryDate || undefined,
    });
  };

  // تعليم كمكتمل يدوياً
  const handleManual = () => {
    completeTask.mutate({ taskId });
  };

  // تحديث حالة الدفع
  const handleUpdatePayment = (newDeposit: string) => {
    const deposit = parseFloat(newDeposit) || 0;
    const cost = parseFloat(externalData.cost) || 0;
    
    updateTask.mutate({
      taskId,
      paidAmount: deposit,
      paymentStatus: deposit >= cost ? "paid" : deposit > 0 ? "partial" : "unpaid",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const task = taskData?.task;
  const event = taskData?.event;

  // حسابات التكلفة (بدون ضريبة)
  const cost = parseFloat(externalData.cost) || 0;
  const deposit = parseFloat(externalData.deposit) || 0;
  const remaining = cost - deposit;

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b border-border/50 sticky top-0 z-50">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <Button variant="ghost" size="sm" className="gap-2" onClick={() => window.history.back()}>
              <ArrowRight className="w-4 h-4" />
              رجوع
            </Button>
            <h1 className="font-bold text-sm truncate max-w-[200px]">
              {task?.name || "تفاصيل المهمة"}
            </h1>
            <div className="w-20" />
          </div>
        </div>
      </header>

      <div className="container py-6">
        <div className="max-w-lg mx-auto">
          
          {/* معلومات المهمة */}
          {task && (
            <div className="bg-white rounded-2xl border border-border/50 p-5 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="font-bold text-lg">{task.name}</h2>
                  {task.description && (
                    <p className="text-muted-foreground text-sm mt-1">{task.description}</p>
                  )}
                </div>
                <Badge variant={task.status === "completed" ? "default" : "secondary"}>
                  {task.status === "completed" ? "مكتمل" : task.status === "in_progress" ? "قيد التنفيذ" : "معلق"}
                </Badge>
              </div>

              {/* عداد الوقت المتبقي للمهمة */}
              {task.dueDate && task.status !== "completed" && (
                <div className={`mb-4 p-4 rounded-xl ${countdown.isOverdue ? 'bg-red-50 border border-red-200' : 'bg-amber-50 border border-amber-200'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <Timer className={`w-5 h-5 ${countdown.isOverdue ? 'text-red-600' : 'text-amber-600'}`} />
                    <span className={`font-medium text-sm ${countdown.isOverdue ? 'text-red-700' : 'text-amber-700'}`}>
                      {countdown.isOverdue ? 'متأخر!' : 'الوقت المتبقي للإنجاز'}
                    </span>
                  </div>
                  <div className="flex items-center justify-center gap-4">
                    <div className="text-center">
                      <span className={`text-3xl font-bold ${countdown.isOverdue ? 'text-red-600' : 'text-amber-600'}`}>
                        {countdown.days}
                      </span>
                      <span className={`text-xs block ${countdown.isOverdue ? 'text-red-500' : 'text-amber-500'}`}>يوم</span>
                    </div>
                    <span className={`text-2xl ${countdown.isOverdue ? 'text-red-300' : 'text-amber-300'}`}>:</span>
                    <div className="text-center">
                      <span className={`text-3xl font-bold ${countdown.isOverdue ? 'text-red-600' : 'text-amber-600'}`}>
                        {countdown.hours}
                      </span>
                      <span className={`text-xs block ${countdown.isOverdue ? 'text-red-500' : 'text-amber-500'}`}>ساعة</span>
                    </div>
                    {!countdown.isOverdue && (
                      <>
                        <span className="text-2xl text-amber-300">:</span>
                        <div className="text-center">
                          <span className="text-3xl font-bold text-amber-600">{countdown.minutes}</span>
                          <span className="text-xs text-amber-500 block">دقيقة</span>
                        </div>
                      </>
                    )}
                  </div>
                  <p className={`text-xs text-center mt-2 ${countdown.isOverdue ? 'text-red-500' : 'text-amber-500'}`}>
                    الموعد النهائي: {new Date(task.dueDate).toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
              )}
              
              {/* معلومات إضافية */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                {task.category && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <FileText className="w-4 h-4" />
                    <span>{task.category}</span>
                  </div>
                )}
                {task.dueDate && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(task.dueDate).toLocaleDateString('ar-SA')}</span>
                  </div>
                )}
                {event && (
                  <div className="flex items-center gap-2 text-muted-foreground col-span-2">
                    <Sparkles className="w-4 h-4" />
                    <span>المناسبة: {event.name}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* عرض التفاصيل إذا تم اختيار مورد */}
          {activeView === "details" && task?.executionType ? (
            <div className="space-y-4">
              {/* بطاقة المورد */}
              <div className="bg-white rounded-2xl border border-border/50 p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                    {task.executionType === "mahfal" ? (
                      <Store className="w-6 h-6 text-primary" />
                    ) : (
                      <Building2 className="w-6 h-6 text-blue-600" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold">{task.externalVendorName || "مورد محفل"}</h3>
                    <p className="text-sm text-muted-foreground">
                      {task.executionType === "mahfal" ? "عبر محفل" : "جهة خارجية"}
                    </p>
                  </div>
                </div>
                
                {/* بيانات التواصل */}
                {(task.externalVendorPhone || task.externalVendorEmail) && (
                  <div className="space-y-2 mb-4 p-3 bg-muted/30 rounded-lg">
                    {task.externalVendorPhone && (
                      <a 
                        href={`tel:${task.externalVendorPhone}`}
                        className="flex items-center gap-2 text-sm hover:text-primary transition-colors"
                      >
                        <Phone className="w-4 h-4" />
                        <span dir="ltr">{task.externalVendorPhone}</span>
                      </a>
                    )}
                    {task.externalVendorEmail && (
                      <a 
                        href={`mailto:${task.externalVendorEmail}`}
                        className="flex items-center gap-2 text-sm hover:text-primary transition-colors"
                      >
                        <FileText className="w-4 h-4" />
                        <span>{task.externalVendorEmail}</span>
                      </a>
                    )}
                  </div>
                )}

                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full"
                  onClick={() => setIsExternalOpen(true)}
                >
                  تعديل بيانات المورد
                </Button>
              </div>

              {/* بطاقة التكاليف */}
              <div className="bg-white rounded-2xl border border-border/50 p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Receipt className="w-5 h-5 text-primary" />
                  <h3 className="font-bold">التكاليف والدفعات</h3>
                </div>

                <div className="space-y-3">
                  {/* السعر */}
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">السعر</span>
                    <span className="font-bold text-lg">{cost.toLocaleString()} ر.س</span>
                  </div>

                  {/* العربون */}
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">المدفوع</span>
                    <span className="text-green-600 font-medium">{deposit.toLocaleString()} ر.س</span>
                  </div>

                  {/* المتبقي */}
                  {remaining > 0 && (
                    <div className="flex justify-between items-center pt-2 border-t border-border/50">
                      <span className="text-orange-600 font-medium">المتبقي</span>
                      <span className="text-orange-600 font-bold">{remaining.toLocaleString()} ر.س</span>
                    </div>
                  )}

                  {/* تاريخ الاستلام */}
                  {task.deliveryDate && (
                    <div className="flex justify-between items-center pt-2 border-t border-border/50">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        تاريخ الاستلام
                      </span>
                      <span className="font-medium">{new Date(task.deliveryDate).toLocaleDateString('ar-SA')}</span>
                    </div>
                  )}
                </div>

                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full mt-4"
                  onClick={() => setIsInvoiceOpen(true)}
                >
                  تحديث الدفعات
                </Button>
              </div>

              {/* زر إكمال المهمة */}
              {task.status !== "completed" && (
                <Button 
                  className="w-full" 
                  size="lg"
                  onClick={handleManual}
                  disabled={completeTask.isPending}
                >
                  {completeTask.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin ml-2" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 ml-2" />
                  )}
                  تعليم كمكتمل
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* خيارات التنفيذ */}
              <div className="space-y-3">
                <h3 className="font-medium text-muted-foreground text-sm mb-2">كيف تريد تنفيذ هذه المهمة؟</h3>
                <p className="text-xs text-muted-foreground/70 mb-4">
                  اختر طريقة التنفيذ المناسبة لك. إذا اخترت "جهة خارجية" ستحتاج لإدخال بيانات المورد لإكمال المهمة.
                </p>
                
                {/* عبر محفل */}
                <button
                  onClick={handleMahfal}
                  className="w-full bg-white rounded-2xl border border-border/50 p-5 text-right hover:border-primary/50 hover:shadow-md transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <Store className="w-7 h-7 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">اختر من محفل</h3>
                        <p className="text-muted-foreground text-sm">تصفح واحجز من موردي محفل المعتمدين</p>
                      </div>
                    </div>
                    <ChevronLeft className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </button>

                {/* جهة خارجية */}
                <button
                  onClick={handleExternal}
                  className="w-full bg-white rounded-2xl border border-border/50 p-5 text-right hover:border-blue-500/50 hover:shadow-md transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                        <Building2 className="w-7 h-7 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">جهة خارجية</h3>
                        <p className="text-muted-foreground text-sm">أدخل بيانات المورد والفاتورة يدوياً</p>
                      </div>
                    </div>
                    <ChevronLeft className="w-5 h-5 text-muted-foreground group-hover:text-blue-600 transition-colors" />
                  </div>
                </button>

                {/* أنجزتها بنفسي */}
                <button
                  onClick={handleManual}
                  disabled={completeTask.isPending}
                  className="w-full bg-white rounded-2xl border border-border/50 p-5 text-right hover:border-green-500/50 hover:shadow-md transition-all group disabled:opacity-50"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-green-50 rounded-xl flex items-center justify-center group-hover:bg-green-100 transition-colors">
                        <CheckCircle2 className="w-7 h-7 text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">أنجزتها بنفسي</h3>
                        <p className="text-muted-foreground text-sm">أكملت هذه المهمة بدون مورد</p>
                      </div>
                    </div>
                    <ChevronLeft className="w-5 h-5 text-muted-foreground group-hover:text-green-600 transition-colors" />
                  </div>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* نافذة الجهة الخارجية */}
      <Dialog open={isExternalOpen} onOpenChange={setIsExternalOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-600" />
              بيانات المورد والفاتورة
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            {/* بيانات المورد */}
            <div className="space-y-3">
              <h4 className="font-medium text-sm text-muted-foreground">بيانات المورد</h4>
              <div>
                <label className="text-sm font-medium mb-1.5 block">اسم المورد *</label>
                <Input
                  placeholder="مثال: استوديو الإبداع"
                  value={externalData.name}
                  onChange={(e) => setExternalData({ ...externalData, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">رقم الجوال</label>
                  <Input
                    placeholder="05xxxxxxxx"
                    value={externalData.phone}
                    onChange={(e) => setExternalData({ ...externalData, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">البريد الإلكتروني</label>
                  <Input
                    type="email"
                    placeholder="email@example.com"
                    value={externalData.email}
                    onChange={(e) => setExternalData({ ...externalData, email: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* تاريخ الاستلام */}
            <div className="space-y-3 pt-3 border-t border-border/50">
              <h4 className="font-medium text-sm text-muted-foreground flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                موعد الاستلام
              </h4>
              <div>
                <label className="text-sm font-medium mb-1.5 block">تاريخ استلام الطلب</label>
                <Input
                  type="date"
                  value={externalData.deliveryDate}
                  onChange={(e) => setExternalData({ ...externalData, deliveryDate: e.target.value })}
                />
                <p className="text-xs text-muted-foreground mt-1">متى ستستلم الخدمة/المنتج من المورد؟</p>
              </div>
            </div>

            {/* بيانات الفاتورة */}
            <div className="space-y-3 pt-3 border-t border-border/50">
              <h4 className="font-medium text-sm text-muted-foreground">التكاليف والدفعات</h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">السعر (ر.س)</label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={externalData.cost}
                    onChange={(e) => setExternalData({ ...externalData, cost: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">العربون المدفوع</label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={externalData.deposit}
                    onChange={(e) => setExternalData({ ...externalData, deposit: e.target.value })}
                  />
                </div>
              </div>
              
              {/* ملخص التكلفة (بدون ضريبة) */}
              {parseFloat(externalData.cost) > 0 && (
                <div className="bg-muted/30 rounded-lg p-3 text-sm space-y-1">
                  <div className="flex justify-between">
                    <span>السعر</span>
                    <span>{parseFloat(externalData.cost).toLocaleString()} ر.س</span>
                  </div>
                  {parseFloat(externalData.deposit) > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>المدفوع (العربون)</span>
                      <span>- {parseFloat(externalData.deposit).toLocaleString()} ر.س</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold border-t border-border/50 pt-1 mt-1">
                    <span>المتبقي</span>
                    <span className="text-primary">
                      {(parseFloat(externalData.cost) - (parseFloat(externalData.deposit) || 0)).toLocaleString()} ر.س
                    </span>
                  </div>
                </div>
              )}

              <div>
                <label className="text-sm font-medium mb-1.5 block">رقم الفاتورة</label>
                <Input
                  placeholder="اختياري"
                  value={externalData.invoiceNumber}
                  onChange={(e) => setExternalData({ ...externalData, invoiceNumber: e.target.value })}
                />
              </div>
            </div>

            {/* ملاحظات */}
            <div>
              <label className="text-sm font-medium mb-1.5 block">ملاحظات</label>
              <Textarea
                placeholder="أي ملاحظات إضافية..."
                value={externalData.notes}
                onChange={(e) => setExternalData({ ...externalData, notes: e.target.value })}
                rows={2}
              />
            </div>

            <DialogFooter className="gap-2 mt-4">
              <Button variant="outline" onClick={() => setIsExternalOpen(false)}>
                إلغاء
              </Button>
              <Button onClick={handleSaveExternal} disabled={updateTask.isPending}>
                {updateTask.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin ml-2" />
                ) : (
                  <Check className="w-4 h-4 ml-2" />
                )}
                حفظ
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* نافذة تحديث الدفعات */}
      <Dialog open={isInvoiceOpen} onOpenChange={setIsInvoiceOpen}>
        <DialogContent className="max-w-sm" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-primary" />
              تحديث الدفعات
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="bg-muted/30 rounded-lg p-4 text-center">
              <p className="text-sm text-muted-foreground mb-1">الإجمالي المطلوب</p>
              <p className="text-2xl font-bold text-primary">{cost.toLocaleString()} ر.س</p>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-1.5 block">المبلغ المدفوع</label>
              <Input
                type="number"
                placeholder="0"
                value={externalData.deposit}
                onChange={(e) => setExternalData({ ...externalData, deposit: e.target.value })}
              />
            </div>

            <div className="flex justify-between text-sm p-3 bg-orange-50 rounded-lg">
              <span className="text-orange-700">المتبقي</span>
              <span className="font-bold text-orange-700">
                {(cost - (parseFloat(externalData.deposit) || 0)).toLocaleString()} ر.س
              </span>
            </div>

            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setIsInvoiceOpen(false)}>
                إلغاء
              </Button>
              <Button onClick={() => {
                handleUpdatePayment(externalData.deposit);
                setIsInvoiceOpen(false);
              }}>
                تحديث
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* نافذة العروض */}
      {taskData?.task && (
        <TaskOffersSheet
          isOpen={isOffersOpen}
          onClose={() => setIsOffersOpen(false)}
          taskCategory={taskData.task.category || ""}
          taskName={taskData.task.name}
          onSelectOffer={handleSelectOffer}
          selectedOfferId={selectedOffer?.id}
        />
      )}
    </div>
  );
}
