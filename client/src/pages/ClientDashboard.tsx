import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { 
  Plus, Calendar, ChevronLeft, Sparkles, CheckCircle2,
  Home, ShoppingBag, User, Bell, Trash2, Clock, PartyPopper,
  AlertCircle, MoreVertical
} from "lucide-react";
import { toArabicNumber, formatTaskCountArabic } from "@/lib/arabicNumbers";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

// دالة لتحديد لون الإنجاز
function getProgressColor(progress: number) {
  if (progress < 33) return { bg: "bg-gray-100", fill: "bg-gray-400", text: "text-gray-600" };
  if (progress < 67) return { bg: "bg-orange-50", fill: "bg-orange-400", text: "text-orange-600" };
  return { bg: "bg-green-50", fill: "bg-green-500", text: "text-green-600" };
}

export default function ClientDashboard() {
  const [, navigate] = useLocation();
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  
  // التحقق من تسجيل الدخول - توجيه لبوابة محفل مباشرة
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/auth/login");
    }
  }, [authLoading, isAuthenticated, navigate]);
  
  const { data: events, isLoading, refetch } = trpc.tasks.getMyEvents.useQuery(undefined, {
    enabled: isAuthenticated, // فقط إذا كان المستخدم مسجل دخول
  });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<{ id: number; name: string } | null>(null);
  const [activeTab, setActiveTab] = useState<"upcoming" | "past">("upcoming");

  const deleteEventMutation = trpc.tasks.deleteEvent.useMutation({
    onSuccess: () => {
      toast.success("تم حذف المناسبة بنجاح");
      refetch();
      setDeleteDialogOpen(false);
      setEventToDelete(null);
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء حذف المناسبة");
    },
  });

  const handleDeleteClick = (e: React.MouseEvent, event: { id: number; name: string }) => {
    e.preventDefault();
    e.stopPropagation();
    setEventToDelete(event);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (eventToDelete) {
      deleteEventMutation.mutate({ eventId: eventToDelete.id });
    }
  };

  // تقسيم المناسبات إلى قادمة ومنتهية
  const now = new Date();
  const upcomingEvents = events?.filter(event => {
    if (!event.eventDate) return true; // المناسبات بدون تاريخ تعتبر قادمة
    return new Date(event.eventDate) >= now;
  }) || [];
  
  const pastEvents = events?.filter(event => {
    if (!event.eventDate) return false;
    return new Date(event.eventDate) < now;
  }) || [];

  const displayedEvents = activeTab === "upcoming" ? upcomingEvents : pastEvents;

  // عرض التحميل أثناء التحقق من المصادقة أو تحميل البيانات
  if (authLoading || isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8B1538]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA]" dir="rtl">
      {/* Header العلوي الفاخر */}
      <header className="bg-white sticky top-0 z-50 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            {/* الشعار */}
            <Link href="/">
              <img 
                src="/logo.png" 
                alt="محفل®" 
                className="h-10 w-auto"
              />
            </Link>
            
            {/* عنوان الصفحة */}
            <h1 className="font-bold text-xl text-[#1A1A1A]">مناسباتي</h1>
            
            {/* الإشعارات */}
            <Link href="/notifications">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-[#F5F5F5] flex items-center justify-center">
                  <Bell className="w-5 h-5 text-[#666]" />
                </div>
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#8B1538] rounded-full text-white text-xs flex items-center justify-center font-bold">
                  ٥
                </span>
              </div>
            </Link>
          </div>
        </div>
        
        {/* التنقل العلوي بدوائر */}
        <div className="px-5 pb-4">
          <div className="flex items-center justify-center gap-6">
            <Link href="/">
              <div className="flex flex-col items-center gap-1.5 group">
                <div className="w-12 h-12 rounded-full bg-[#F5F5F5] flex items-center justify-center group-hover:bg-[#8B1538]/10 transition-colors">
                  <Home className="w-5 h-5 text-[#666] group-hover:text-[#8B1538]" />
                </div>
                <span className="text-xs text-[#666] group-hover:text-[#8B1538]">الرئيسية</span>
              </div>
            </Link>
            
            <Link href="/marketplace">
              <div className="flex flex-col items-center gap-1.5 group">
                <div className="w-12 h-12 rounded-full bg-[#F5F5F5] flex items-center justify-center group-hover:bg-[#8B1538]/10 transition-colors">
                  <ShoppingBag className="w-5 h-5 text-[#666] group-hover:text-[#8B1538]" />
                </div>
                <span className="text-xs text-[#666] group-hover:text-[#8B1538]">السوق</span>
              </div>
            </Link>
            
            {/* زر إضافة مناسبة */}
            <Link href="/plan">
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-14 h-14 rounded-full bg-[#8B1538] flex items-center justify-center shadow-lg shadow-[#8B1538]/30 hover:shadow-[#8B1538]/50 hover:scale-105 transition-all">
                  <Plus className="w-7 h-7 text-white" />
                </div>
                <span className="text-xs text-[#8B1538] font-medium">جديد</span>
              </div>
            </Link>
            
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-12 h-12 rounded-full bg-[#8B1538]/10 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-[#8B1538]" />
              </div>
              <span className="text-xs text-[#8B1538] font-medium">مناسباتي</span>
            </div>
            
            <Link href="/dashboard">
              <div className="flex flex-col items-center gap-1.5 group">
                <div className="w-12 h-12 rounded-full bg-[#F5F5F5] flex items-center justify-center group-hover:bg-[#8B1538]/10 transition-colors">
                  <User className="w-5 h-5 text-[#666] group-hover:text-[#8B1538]" />
                </div>
                <span className="text-xs text-[#666] group-hover:text-[#8B1538]">حسابي</span>
              </div>
            </Link>
          </div>
        </div>
      </header>

      <div className="px-5 py-6">
        {/* زر إنشاء مناسبة جديدة */}
        <Link href="/plan">
          <Button className="w-full py-6 mb-6 rounded-2xl text-lg gap-2 bg-[#8B1538] hover:bg-[#6D102C] shadow-lg shadow-[#8B1538]/20" size="lg">
            <Plus className="w-5 h-5" />
            مناسبة جديدة
          </Button>
        </Link>

        {/* تبويبات التقسيم */}
        {events && events.length > 0 && (
          <div className="flex gap-2 mb-6 bg-white rounded-2xl p-1.5 shadow-sm">
            <button
              onClick={() => setActiveTab("upcoming")}
              className={`flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                activeTab === "upcoming"
                  ? "bg-[#8B1538] text-white shadow-md"
                  : "text-[#666] hover:bg-[#F5F5F5]"
              }`}
            >
              <Clock className="w-4 h-4" />
              القادمة ({toArabicNumber(upcomingEvents.length)})
            </button>
            <button
              onClick={() => setActiveTab("past")}
              className={`flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                activeTab === "past"
                  ? "bg-[#8B1538] text-white shadow-md"
                  : "text-[#666] hover:bg-[#F5F5F5]"
              }`}
            >
              <PartyPopper className="w-4 h-4" />
              المنتهية ({toArabicNumber(pastEvents.length)})
            </button>
          </div>
        )}

        {/* قائمة المناسبات */}
        {!events || events.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-[#F5F5F5] rounded-full flex items-center justify-center mx-auto mb-6">
              <Sparkles className="w-12 h-12 text-[#CCC]" />
            </div>
            <h2 className="text-xl font-bold mb-2 text-[#1A1A1A]">لا توجد مناسبات بعد</h2>
            <p className="text-[#666] mb-2">
              ابدأ بإنشاء مناسبتك الأولى واستمتع بتجربة تخطيط سهلة ومنظمة
            </p>
            <p className="text-xs text-[#999] mb-6">
              يمكنك إنشاء مناسبات متعددة مثل حفلات الزفاف، أعياد الميلاد، والمناسبات العائلية
            </p>
            <Link href="/plan">
              <Button size="lg" className="bg-[#8B1538] hover:bg-[#6D102C]">
                <Plus className="w-4 h-4 ml-2" />
                إنشاء مناسبة
              </Button>
            </Link>
          </div>
        ) : displayedEvents.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-[#F5F5F5] rounded-full flex items-center justify-center mx-auto mb-4">
              {activeTab === "upcoming" ? (
                <Clock className="w-10 h-10 text-[#CCC]" />
              ) : (
                <PartyPopper className="w-10 h-10 text-[#CCC]" />
              )}
            </div>
            <h3 className="text-lg font-bold mb-2 text-[#1A1A1A]">
              {activeTab === "upcoming" ? "لا توجد مناسبات قادمة" : "لا توجد مناسبات منتهية"}
            </h3>
            <p className="text-sm text-[#666]">
              {activeTab === "upcoming" 
                ? "أنشئ مناسبة جديدة للبدء في التخطيط"
                : "ستظهر هنا المناسبات التي انتهى موعدها"
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-[#999] mb-2">
              {activeTab === "upcoming" 
                ? `لديك ${toArabicNumber(upcomingEvents.length)} مناسبة قادمة`
                : `لديك ${toArabicNumber(pastEvents.length)} مناسبة منتهية`
              }
            </p>
            
            {displayedEvents.map((event) => {
              // حساب نسبة الإنجاز
              const totalTasks = event.stats?.totalTasks || 0;
              const completedTasks = event.stats?.completedTasks || 0;
              const progress = event.stats?.progressPercent || 0;
              const colors = getProgressColor(progress);
              
              // حساب الأيام المتبقية
              const daysLeft = event.eventDate 
                ? Math.ceil((new Date(event.eventDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                : null;

              const isPast = daysLeft !== null && daysLeft < 0;

              return (
                <div key={event.id} className="relative">
                  <Link href={`/events/${event.id}`}>
                    <div className={`bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer group ${isPast ? 'opacity-75' : ''}`}>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                          {/* دائرة التقدم */}
                          <div className={`
                            w-14 h-14 rounded-full flex items-center justify-center
                            ${colors.bg}
                          `}>
                            {progress === 100 ? (
                              <CheckCircle2 className="w-7 h-7 text-green-600" />
                            ) : (
                              <span className={`text-lg font-bold ${colors.text}`}>{toArabicNumber(progress)}٪</span>
                            )}
                          </div>
                          
                          {/* اسم المناسبة */}
                          <div>
                            <h3 className="font-bold text-lg text-[#1A1A1A]">{event.name}</h3>
                            <p className="text-sm text-[#666]">
                              {formatTaskCountArabic(completedTasks, totalTasks)} مكتملة
                            </p>
                          </div>
                        </div>

                        {/* الأيام المتبقية والقائمة */}
                        <div className="flex items-center gap-3">
                          {daysLeft !== null && (
                            <div className="text-left">
                              {daysLeft > 0 ? (
                                <>
                                  <p className="text-2xl font-bold text-[#8B1538]">{toArabicNumber(daysLeft)}</p>
                                  <p className="text-xs text-[#999]">يوم متبقي</p>
                                </>
                              ) : daysLeft === 0 ? (
                                <>
                                  <p className="text-lg font-bold text-[#8B1538]">اليوم!</p>
                                  <p className="text-xs text-[#999]">موعد المناسبة</p>
                                </>
                              ) : (
                                <>
                                  <p className="text-lg font-bold text-gray-400">انتهت</p>
                                  <p className="text-xs text-[#999]">منذ {toArabicNumber(Math.abs(daysLeft))} يوم</p>
                                </>
                              )}
                            </div>
                          )}
                          
                          {/* قائمة الخيارات */}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild onClick={(e) => e.preventDefault()}>
                              <button className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center">
                                <MoreVertical className="w-5 h-5 text-[#999]" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-40">
                              <DropdownMenuItem 
                                className="text-red-600 focus:text-red-600 focus:bg-red-50 gap-2"
                                onClick={(e) => handleDeleteClick(e, { id: event.id, name: event.name })}
                              >
                                <Trash2 className="w-4 h-4" />
                                حذف المناسبة
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                          
                          <ChevronLeft className="w-5 h-5 text-[#CCC] group-hover:text-[#8B1538] transition-colors" />
                        </div>
                      </div>

                      {/* شريط التقدم */}
                      <div className={`h-2 rounded-full ${colors.bg} overflow-hidden`}>
                        <div 
                          className={`h-full rounded-full ${colors.fill} transition-all duration-500`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      {/* التاريخ */}
                      {event.eventDate && (
                        <div className="flex items-center gap-2 mt-3 text-sm text-[#666]">
                          <Calendar className="w-4 h-4" />
                          <span>موعد المناسبة: </span>
                          {new Date(event.eventDate).toLocaleDateString("ar-SA", {
                            weekday: "long",
                            year: "numeric",
                            month: "long",
                            day: "numeric"
                          })}
                        </div>
                      )}
                      
                      {/* نص توضيحي للحالة */}
                      <p className="text-xs text-[#999] mt-2">
                        {isPast && "مناسبة منتهية - يمكنك مراجعة التفاصيل"}
                        {!isPast && progress === 0 && "لم تبدأ بعد - اضغط للبدء في إنجاز المهام"}
                        {!isPast && progress > 0 && progress < 33 && "في البداية - استمر في إنجاز المهام"}
                        {!isPast && progress >= 33 && progress < 67 && "تقدم جيد - أنت في المسار الصحيح"}
                        {!isPast && progress >= 67 && progress < 100 && "قاربت على الانتهاء - أحسنت!"}
                        {!isPast && progress === 100 && "مكتملة - تهانينا على إنجاز جميع المهام!"}
                      </p>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* نافذة تأكيد الحذف */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="w-5 h-5" />
              تأكيد حذف المناسبة
            </DialogTitle>
            <DialogDescription className="text-right pt-2">
              هل أنت متأكد من حذف مناسبة <strong>"{eventToDelete?.name}"</strong>؟
              <br />
              <span className="text-red-500 text-sm">
                سيتم حذف جميع المهام المرتبطة بها ولا يمكن التراجع عن هذا الإجراء.
              </span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 mt-4">
            <Button 
              variant="outline" 
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deleteEventMutation.isPending}
            >
              إلغاء
            </Button>
            <Button 
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleteEventMutation.isPending}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleteEventMutation.isPending ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  جاري الحذف...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Trash2 className="w-4 h-4" />
                  حذف المناسبة
                </span>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
