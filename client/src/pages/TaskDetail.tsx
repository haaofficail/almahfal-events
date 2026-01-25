import { useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  ArrowRight, Check, Store, User, Building2, Phone, 
  FileText, Sparkles, ChevronLeft, Loader2, CheckCircle2
} from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

export default function TaskDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { showToast } = useToast();
  
  const [isExternalOpen, setIsExternalOpen] = useState(false);
  const [externalData, setExternalData] = useState({
    name: "",
    phone: "",
    cost: "",
  });

  const taskId = parseInt(id || "0");
  
  // البحث عن المهمة في جميع المناسبات
  const { data: dashboard } = trpc.tasks.getDashboard.useQuery();
  const { data: events } = trpc.tasks.getMyEvents.useQuery();
  
  // البحث عن المهمة
  let task: any = null;
  let event: any = null;
  
  if (events) {
    for (const e of events) {
      const { data: eventData } = trpc.tasks.getEventById.useQuery(
        { eventId: e.id },
        { enabled: !!e.id }
      );
      if (eventData?.tasks) {
        const found = eventData.tasks.find((t: any) => t.id === taskId);
        if (found) {
          task = found;
          event = eventData;
          break;
        }
      }
    }
  }

  const updateTask = trpc.tasks.updateTask.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تم تحديث المهمة" });
      setIsExternalOpen(false);
    },
    onError: (error: any) => {
      showToast({ type: "error", title: "خطأ", message: error.message });
    },
  });

  const completeTask = trpc.tasks.completeTask.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تم إكمال المهمة" });
      if (event) {
        navigate(`/events/${event.id}`);
      }
    },
  });

  // اختيار عبر محفل
  const handleMahfal = () => {
    navigate("/services");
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
    updateTask.mutate({
      taskId,
      executionType: "external",
      externalVendorName: externalData.name,
      externalVendorPhone: externalData.phone || undefined,
      actualCost: externalData.cost ? parseFloat(externalData.cost) : undefined,
    });
  };

  // تعليم كمكتمل يدوياً
  const handleManual = () => {
    completeTask.mutate({ taskId });
  };

  // تحميل البيانات
  const { data: allEvents, isLoading } = trpc.tasks.getMyEvents.useQuery();
  
  // البحث الفعلي عن المهمة
  const findTask = () => {
    if (!allEvents) return { task: null, event: null };
    
    for (const e of allEvents) {
      // نحتاج لجلب تفاصيل كل مناسبة
    }
    return { task: null, event: null };
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  // واجهة بسيطة للمهمة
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
            <h1 className="font-bold">تفاصيل المهمة</h1>
            <div className="w-20" />
          </div>
        </div>
      </header>

      <div className="container py-8">
        <div className="max-w-lg mx-auto">
          {/* عنوان المهمة */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold mb-2">كيف تريد تنفيذ هذه المهمة؟</h2>
            <p className="text-muted-foreground">اختر الطريقة المناسبة لك</p>
          </div>

          {/* خيارات التنفيذ الثلاثة */}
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
                <Badge variant="secondary" className="text-xs">تتبع التكاليف</Badge>
                <Badge variant="secondary" className="text-xs">حفظ الفواتير</Badge>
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
        </div>
      </div>

      {/* نافذة الجهة الخارجية */}
      <Dialog open={isExternalOpen} onOpenChange={setIsExternalOpen}>
        <DialogContent className="max-w-sm" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-600" />
              بيانات المورد
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">
                اسم المورد *
              </label>
              <Input
                placeholder="مثال: مطعم الضيافة"
                value={externalData.name}
                onChange={(e) => setExternalData({ ...externalData, name: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">
                رقم الجوال
              </label>
              <Input
                placeholder="05xxxxxxxx"
                value={externalData.phone}
                onChange={(e) => setExternalData({ ...externalData, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-2 block">
                التكلفة
              </label>
              <Input
                type="number"
                placeholder="0"
                value={externalData.cost}
                onChange={(e) => setExternalData({ ...externalData, cost: e.target.value })}
              />
            </div>
            <Button 
              onClick={handleSaveExternal} 
              disabled={updateTask.isPending}
              className="w-full"
            >
              {updateTask.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin ml-2" />
              ) : (
                <Check className="w-4 h-4 ml-2" />
              )}
              حفظ
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
