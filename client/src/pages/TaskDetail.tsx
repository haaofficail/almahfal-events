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
  Clock, AlertCircle, Wallet, Percent
} from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

// حساب ضريبة القيمة المضافة
const VAT_RATE = 0.15;
const calculateVAT = (amount: number) => amount * VAT_RATE;
const calculateTotal = (amount: number) => amount + calculateVAT(amount);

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
  });

  const taskId = parseInt(id || "0");
  
  // جلب تفاصيل المهمة
  const { data: taskData, isLoading, refetch } = trpc.tasks.getTaskById.useQuery(
    { taskId },
    { enabled: taskId > 0 }
  );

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

  // اختيار عبر محفل
  const handleMahfal = () => {
    navigate("/directory");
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

  // حسابات التكلفة
  const cost = parseFloat(externalData.cost) || 0;
  const vat = calculateVAT(cost);
  const total = calculateTotal(cost);
  const deposit = parseFloat(externalData.deposit) || 0;
  const remaining = total - deposit;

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
                  {/* السعر الأساسي */}
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">السعر الأساسي</span>
                    <span className="font-medium">{cost.toLocaleString()} ر.س</span>
                  </div>
                  
                  {/* ضريبة القيمة المضافة */}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Percent className="w-3 h-3" />
                      ضريبة القيمة المضافة (15%)
                    </span>
                    <span>{vat.toLocaleString()} ر.س</span>
                  </div>
                  
                  <div className="border-t border-border/50 pt-3">
                    <div className="flex items-center justify-between font-bold">
                      <span>الإجمالي</span>
                      <span className="text-primary">{total.toLocaleString()} ر.س</span>
                    </div>
                  </div>
                  
                  {/* العربون المدفوع */}
                  <div className="bg-green-50 rounded-lg p-3 mt-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-green-700 flex items-center gap-1">
                        <CreditCard className="w-4 h-4" />
                        العربون المدفوع
                      </span>
                      <span className="font-bold text-green-700">{deposit.toLocaleString()} ر.س</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">المتبقي</span>
                      <span className={remaining > 0 ? "text-orange-600 font-medium" : "text-green-600 font-medium"}>
                        {remaining.toLocaleString()} ر.س
                      </span>
                    </div>
                  </div>

                  {/* حالة الدفع */}
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant={
                      task.paymentStatus === "paid" ? "default" :
                      task.paymentStatus === "partial" ? "secondary" : "outline"
                    }>
                      {task.paymentStatus === "paid" ? "مدفوع بالكامل" :
                       task.paymentStatus === "partial" ? "دفعة جزئية" : "غير مدفوع"}
                    </Badge>
                  </div>
                </div>

                {/* زر تحديث الدفع */}
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full mt-4"
                  onClick={() => setIsInvoiceOpen(true)}
                >
                  <Wallet className="w-4 h-4 ml-2" />
                  تحديث الدفعات
                </Button>
              </div>

              {/* رقم الفاتورة */}
              {task.externalInvoiceNumber && (
                <div className="bg-white rounded-2xl border border-border/50 p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="w-5 h-5 text-primary" />
                    <h3 className="font-bold">رقم الفاتورة</h3>
                  </div>
                  <p className="text-lg font-mono bg-muted/30 rounded-lg p-3 text-center">
                    {task.externalInvoiceNumber}
                  </p>
                </div>
              )}

              {/* ملاحظات */}
              {task.notes && (
                <div className="bg-white rounded-2xl border border-border/50 p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-5 h-5 text-primary" />
                    <h3 className="font-bold">ملاحظات</h3>
                  </div>
                  <p className="text-muted-foreground text-sm">{task.notes}</p>
                </div>
              )}

              {/* زر إكمال المهمة */}
              {task.status !== "completed" && (
                <Button 
                  className="w-full h-12"
                  onClick={handleManual}
                  disabled={completeTask.isPending}
                >
                  {completeTask.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin ml-2" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 ml-2" />
                  )}
                  تعليم المهمة كمكتملة
                </Button>
              )}
            </div>
          ) : (
            /* خيارات التنفيذ */
            <>
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-2xl font-bold mb-2">كيف تريد تنفيذ هذه المهمة؟</h2>
                <p className="text-muted-foreground">اختر الطريقة المناسبة لك</p>
              </div>

              <div className="space-y-4">
                {/* خيار 1: عبر محفل */}
                <button
                  onClick={handleMahfal}
                  className="w-full bg-white border-2 border-primary/20 hover:border-primary rounded-2xl p-6 text-right transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <Store className="w-7 h-7 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">عبر محفل</h3>
                        <p className="text-muted-foreground text-sm">احجز من موردي محفل المعتمدين</p>
                      </div>
                    </div>
                    <ChevronLeft className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">فاتورة تلقائية</Badge>
                    <Badge variant="secondary" className="text-xs">ضمان الجودة</Badge>
                    <Badge variant="secondary" className="text-xs">+15% ضريبة</Badge>
                  </div>
                </button>

                {/* خيار 2: جهة خارجية */}
                <button
                  onClick={handleExternal}
                  className="w-full bg-white border-2 border-border/50 hover:border-blue-300 rounded-2xl p-6 text-right transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                        <Building2 className="w-7 h-7 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">جهة خارجية</h3>
                        <p className="text-muted-foreground text-sm">سجّل بيانات مورد خارجي</p>
                      </div>
                    </div>
                    <ChevronLeft className="w-5 h-5 text-muted-foreground group-hover:text-blue-600 transition-colors" />
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">تتبع العربون</Badge>
                    <Badge variant="secondary" className="text-xs">حفظ الفواتير</Badge>
                    <Badge variant="secondary" className="text-xs">رقم الجوال</Badge>
                  </div>
                </button>

                {/* خيار 3: يدوي */}
                <button
                  onClick={handleManual}
                  className="w-full bg-white border-2 border-border/50 hover:border-green-300 rounded-2xl p-6 text-right transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-green-50 rounded-xl flex items-center justify-center group-hover:bg-green-100 transition-colors">
                        <CheckCircle2 className="w-7 h-7 text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">أنجزتها بنفسي</h3>
                        <p className="text-muted-foreground text-sm">تعليم المهمة كمكتملة</p>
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
              
              {/* حساب الضريبة */}
              {parseFloat(externalData.cost) > 0 && (
                <div className="bg-muted/30 rounded-lg p-3 text-sm space-y-1">
                  <div className="flex justify-between">
                    <span>السعر الأساسي</span>
                    <span>{parseFloat(externalData.cost).toLocaleString()} ر.س</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>ضريبة القيمة المضافة (15%)</span>
                    <span>{calculateVAT(parseFloat(externalData.cost)).toLocaleString()} ر.س</span>
                  </div>
                  <div className="flex justify-between font-bold border-t border-border/50 pt-1 mt-1">
                    <span>الإجمالي</span>
                    <span className="text-primary">{calculateTotal(parseFloat(externalData.cost)).toLocaleString()} ر.س</span>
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
              <p className="text-2xl font-bold text-primary">{total.toLocaleString()} ر.س</p>
              <p className="text-xs text-muted-foreground mt-1">شامل ضريبة القيمة المضافة</p>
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
                {(total - (parseFloat(externalData.deposit) || 0)).toLocaleString()} ر.س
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
    </div>
  );
}
