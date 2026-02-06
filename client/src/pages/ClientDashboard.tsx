import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { 
  Plus, Calendar, ChevronLeft, Sparkles, CheckCircle2,
  Home, ShoppingBag, User, Bell, Trash2, Clock, PartyPopper,
  AlertCircle, MoreVertical, Globe, Users, DollarSign, 
  ListChecks, Store, Timer, Target, TrendingUp, ClipboardList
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

// دالة لتحديد لون الإنجاز - عنابي + ذهبي
function getProgressColor(progress: number) {
  if (progress < 33) return { bg: "bg-amber-50", fill: "bg-amber-300", text: "text-amber-600" };
  if (progress < 67) return { bg: "bg-yellow-50", fill: "bg-yellow-400", text: "text-yellow-600" };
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
  
  const { data: eventsData, isLoading, refetch } = trpc.events.getMyEvents.useQuery(undefined, {
    enabled: isAuthenticated, // فقط إذا كان المستخدم مسجل دخول
  });
  const events = eventsData?.events || [];
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<{ id: number; name: string } | null>(null);
  const [activeTab, setActiveTab] = useState<"upcoming" | "past">("upcoming");

  const deleteEventMutation = trpc.events.delete.useMutation({
    onSuccess: () => {
      toast.success("تم حذف المناسبة بنجاح");
      refetch();
      setDeleteDialogOpen(false);
      setEventToDelete(null);
    },
    onError: (error: any) => {
      toast.error(error.message || "حدث خطأ أثناء حذف المناسبة");
    },
  });

  const handleDeleteClick = (e: React.MouseEvent, event: { id: number; name: string }) => {
    e.preventDefault();
    e.stopPropagation();
    setEventToDelete(event as any);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (eventToDelete) {
      deleteEventMutation.mutate({ id: eventToDelete.id });
    }
  };

  // تقسيم المناسبات إلى قادمة ومنتهية
  const now = new Date();
  const upcomingEvents = events.filter((event: any) => {
    if (!event.eventDate) return true; // المناسبات بدون تاريخ تعتبر قادمة
    return new Date(event.eventDate) >= now;
  }) || [];
  
  const pastEvents = events.filter((event: any) => {
    if (!event.eventDate) return false;
    return new Date(event.eventDate) < now;
  }) || [];

  const displayedEvents = activeTab === "upcoming" ? upcomingEvents : pastEvents;

  // عرض التحميل أثناء التحقق من المصادقة أو تحميل البيانات
  if (authLoading || isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--mahfal-primary)]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50" dir="rtl">
      {/* Header العلوي الفاخر - عنابي + ذهبي */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 shadow-sm border-b border-[var(--mahfal-primary)]/10">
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
            <h1 className="font-bold text-xl bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] bg-clip-text text-transparent">
              مناسباتي
            </h1>
            
            {/* الإشعارات */}
            <Link href="/notifications">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--mahfal-primary)]/10 to-[var(--mahfal-gold)]/10 flex items-center justify-center hover:scale-110 transition-transform">
                  <Bell className="w-5 h-5 text-[var(--mahfal-primary)]" />
                </div>
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] rounded-full text-white text-xs flex items-center justify-center font-bold shadow-lg">
                  ٥
                </span>
              </div>
            </Link>
          </div>
        </div>
        
        {/* التنقل العلوي بدوائر */}
        <div className="px-5 pb-4">
          <div className="flex items-center justify-center gap-4">
            <Link href="/">
              <div className="flex flex-col items-center gap-1.5 group">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center group-hover:from-[var(--mahfal-primary)]/10 group-hover:to-[var(--mahfal-gold)]/10 transition-all">
                  <Home className="w-5 h-5 text-gray-600 group-hover:text-[var(--mahfal-primary)]" />
                </div>
                <span className="text-xs text-gray-600 group-hover:text-[var(--mahfal-primary)]">الرئيسية</span>
              </div>
            </Link>
            
            <Link href="/souq">
              <div className="flex flex-col items-center gap-1.5 group">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center group-hover:from-[var(--mahfal-primary)]/10 group-hover:to-[var(--mahfal-gold)]/10 transition-all">
                  <ShoppingBag className="w-5 h-5 text-gray-600 group-hover:text-[var(--mahfal-primary)]" />
                </div>
                <span className="text-xs text-gray-600 group-hover:text-[var(--mahfal-primary)]">السوق</span>
              </div>
            </Link>
            
            {/* زر إضافة مناسبة */}
            <Link href="/mahfal/plan">
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-14 h-14 rounded-full bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] flex items-center justify-center shadow-lg shadow-[var(--mahfal-primary)]/30 hover:shadow-[var(--mahfal-primary)]/50 hover:scale-105 transition-all">
                  <Plus className="w-7 h-7 text-white" />
                </div>
                <span className="text-xs bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] bg-clip-text text-transparent font-medium">جديد</span>
              </div>
            </Link>
            
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--mahfal-primary)]/10 to-[var(--mahfal-gold)]/10 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-[var(--mahfal-primary)]" />
              </div>
              <span className="text-xs bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] bg-clip-text text-transparent font-medium">مناسباتي</span>
            </div>
            
            <Link href="/dashboard">
              <div className="flex flex-col items-center gap-1.5 group">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center group-hover:from-[var(--mahfal-primary)]/10 group-hover:to-[var(--mahfal-gold)]/10 transition-all">
                  <User className="w-5 h-5 text-gray-600 group-hover:text-[var(--mahfal-primary)]" />
                </div>
                <span className="text-xs text-gray-600 group-hover:text-[var(--mahfal-primary)]">حسابي</span>
              </div>
            </Link>
          </div>
        </div>
      </header>

      <div className="px-5 py-6">
        {/* زر إنشاء مناسبة جديدة */}
        <Link href="/mahfal/plan">
          <Button className="w-full py-6 mb-6 rounded-2xl text-lg gap-2 bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] hover:from-[var(--mahfal-primary)]/90 hover:to-[var(--mahfal-gold)]/90 shadow-lg shadow-[var(--mahfal-primary)]/20 hover:shadow-[var(--mahfal-primary)]/40 transition-all" size="lg">
            <Plus className="w-5 h-5" />
            مناسبة جديدة
          </Button>
        </Link>

        {/* الخصائص والاختصارات السريعة */}
        {events && events.length > 0 && (
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <Target className="w-4 h-4 text-[var(--mahfal-primary)]" />
              الخصائص والاختصارات
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {/* صفحة الويب */}
              <button onClick={() => navigate(`/mahfal/events/${(upcomingEvents[0] || events[0])?.id}/website`)} className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all group">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--mahfal-primary)]/10 to-[var(--mahfal-gold)]/10 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                  <Globe className="w-6 h-6 text-[var(--mahfal-primary)]" />
                </div>
                <p className="text-xs font-medium text-gray-700">صفحة الويب</p>
              </button>

              {/* المدعوين */}
              <button onClick={() => navigate(`/mahfal/events/${(upcomingEvents[0] || events[0])?.id}/guests`)} className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all group">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--mahfal-gold)]/10 to-[var(--mahfal-primary)]/10 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                  <Users className="w-6 h-6 text-[var(--mahfal-gold)]" />
                </div>
                <p className="text-xs font-medium text-gray-700">المدعوين</p>
              </button>

              {/* الميزانية */}
              <button onClick={() => navigate(`/mahfal/events/${(upcomingEvents[0] || events[0])?.id}/budget`)} className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all group">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                  <DollarSign className="w-6 h-6 text-green-600" />
                </div>
                <p className="text-xs font-medium text-gray-700">الميزانية</p>
              </button>

              {/* الجدول الزمني */}
              <button onClick={() => navigate(`/mahfal/events/${(upcomingEvents[0] || events[0])?.id}/timeline`)} className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all group">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-100 to-amber-100 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                  <Clock className="w-6 h-6 text-orange-600" />
                </div>
                <p className="text-xs font-medium text-gray-700">الجدول الزمني</p>
              </button>

              {/* المهام */}
              <button onClick={() => navigate(`/mahfal/events/${(upcomingEvents[0] || events[0])?.id}/tasks`)} className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all group">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--mahfal-primary)]/10 to-pink-100 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                  <ListChecks className="w-6 h-6 text-[var(--mahfal-primary)]" />
                </div>
                <p className="text-xs font-medium text-gray-700">المهام</p>
              </button>

              {/* الموردين */}
              <button onClick={() => navigate(`/mahfal/events/${(upcomingEvents[0] || events[0])?.id}/vendors`)} className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all group">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-100 to-[var(--mahfal-gold)]/10 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                  <Store className="w-6 h-6 text-indigo-600" />
                </div>
                <p className="text-xs font-medium text-gray-700">الموردين</p>
              </button>

              {/* مهامي المسندة */}
              <button onClick={() => navigate('/mahfal/my-tasks')} className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all group relative">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-100 to-cyan-100 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                  <ClipboardList className="w-6 h-6 text-teal-600" />
                </div>
                <p className="text-xs font-medium text-gray-700">مهامي</p>
              </button>

              {/* فريق التنظيم */}
              <button onClick={() => navigate(`/mahfal/events/${(upcomingEvents[0] || events[0])?.id}/members`)} className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all group">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                  <Users className="w-6 h-6 text-violet-600" />
                </div>
                <p className="text-xs font-medium text-gray-700">فريق التنظيم</p>
              </button>
            </div>
          </div>
        )}

        {/* تبويبات التقسيم */}
        {events && events.length > 0 && (
          <div className="flex gap-2 mb-6 bg-white rounded-2xl p-1.5 shadow-sm">
            <button
              onClick={() => setActiveTab("upcoming")}
              className={`flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                activeTab === "upcoming"
                  ? "bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Clock className="w-4 h-4" />
              القادمة ({toArabicNumber(upcomingEvents.length)})
            </button>
            <button
              onClick={() => setActiveTab("past")}
              className={`flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                activeTab === "past"
                  ? "bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-50"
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
            <div className="w-24 h-24 bg-gradient-to-br from-[var(--mahfal-primary)]/10 to-[var(--mahfal-gold)]/10 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Sparkles className="w-12 h-12 text-[var(--mahfal-primary)]" />
            </div>
            <h2 className="text-xl font-bold mb-2 bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] bg-clip-text text-transparent">
              لا توجد مناسبات بعد
            </h2>
            <p className="text-gray-600 mb-2">
              ابدأ بإنشاء مناسبتك الأولى واستمتع بتجربة تخطيط سهلة ومنظمة
            </p>
            <p className="text-xs text-gray-500 mb-6">
              يمكنك إنشاء مناسبات متعددة مثل حفلات الزفاف، أعياد الميلاد، والمناسبات العائلية
            </p>
            <Link href="/mahfal/plan">
              <Button size="lg" className="bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] hover:from-[var(--mahfal-primary)]/90 hover:to-[var(--mahfal-gold)]/90 shadow-lg shadow-[var(--mahfal-primary)]/20">
                <Plus className="w-4 h-4 ml-2" />
                إنشاء مناسبة
              </Button>
            </Link>
          </div>
        ) : displayedEvents.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-gradient-to-br from-[var(--mahfal-primary)]/10 to-[var(--mahfal-gold)]/10 rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
              {activeTab === "upcoming" ? (
                <Clock className="w-10 h-10 text-[var(--mahfal-primary)]" />
              ) : (
                <PartyPopper className="w-10 h-10 text-[var(--mahfal-gold)]" />
              )}
            </div>
            <h3 className="text-lg font-bold mb-2 text-gray-800">
              {activeTab === "upcoming" ? "لا توجد مناسبات قادمة" : "لا توجد مناسبات منتهية"}
            </h3>
            <p className="text-sm text-gray-600">
              {activeTab === "upcoming" 
                ? "أنشئ مناسبة جديدة للبدء في التخطيط"
                : "ستظهر هنا المناسبات التي انتهى موعدها"
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-gray-500 mb-2 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[var(--mahfal-primary)]" />
              {activeTab === "upcoming" 
                ? `لديك ${toArabicNumber(upcomingEvents.length)} مناسبة قادمة`
                : `لديك ${toArabicNumber(pastEvents.length)} مناسبة منتهية`
              }
            </p>
            
            {displayedEvents.map((event: any) => {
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
                  <Link href={`/mahfal/events/${event.id}`}>
                    <div className={`bg-white rounded-2xl p-5 shadow-sm hover:shadow-lg transition-all cursor-pointer group border border-[var(--mahfal-primary)]/10 ${isPast ? 'opacity-75' : ''}`}>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                          {/* دائرة التقدم */}
                          <div className={`
                            w-14 h-14 rounded-full flex items-center justify-center
                            ${colors.bg} shadow-md
                          `}>
                            {progress === 100 ? (
                              <CheckCircle2 className="w-7 h-7 text-green-600" />
                            ) : (
                              <span className={`text-lg font-bold ${colors.text}`}>{toArabicNumber(progress)}٪</span>
                            )}
                          </div>
                          
                          {/* اسم المناسبة */}
                          <div>
                            <h3 className="font-bold text-lg text-gray-800">{event.name}</h3>
                            <p className="text-sm text-gray-600">
                              {formatTaskCountArabic(completedTasks, totalTasks)} مكتملة
                            </p>
                          </div>
                        </div>

                        {/* الأيام المتبقية مع Timer والقائمة */}
                        <div className="flex items-center gap-3">
                          {daysLeft !== null && (
                            <div className="text-left">
                              {daysLeft > 0 ? (
                                <>
                                  <div className="flex items-center gap-1 mb-1">
                                    <Timer className="w-4 h-4 text-[var(--mahfal-primary)]" />
                                    <p className="text-xl font-bold bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] bg-clip-text text-transparent">
                                      {toArabicNumber(daysLeft)}
                                    </p>
                                  </div>
                                  <p className="text-xs text-gray-500">يوم متبقي</p>
                                </>
                              ) : daysLeft === 0 ? (
                                <>
                                  <p className="text-lg font-bold bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] bg-clip-text text-transparent">اليوم!</p>
                                  <p className="text-xs text-gray-500">موعد المناسبة</p>
                                </>
                              ) : (
                                <>
                                  <p className="text-lg font-bold text-gray-400">انتهت</p>
                                  <p className="text-xs text-gray-500">منذ {toArabicNumber(Math.abs(daysLeft))} يوم</p>
                                </>
                              )}
                            </div>
                          )}
                          
                          {/* قائمة الخيارات */}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild onClick={(e) => e.preventDefault()}>
                              <button className="w-8 h-8 rounded-full hover:bg-[var(--mahfal-primary)]/5 flex items-center justify-center transition-colors">
                                <MoreVertical className="w-5 h-5 text-gray-400" />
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
                          
                          <ChevronLeft className="w-5 h-5 text-gray-300 group-hover:text-[var(--mahfal-primary)] transition-colors" />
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
                        <div className="flex items-center gap-2 mt-3 text-sm text-gray-600">
                          <Calendar className="w-4 h-4 text-[var(--mahfal-primary)]" />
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
                      <p className="text-xs text-gray-500 mt-2">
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
            <DialogDescription>
              هل أنت متأكد من حذف المناسبة "{eventToDelete?.name}"؟ سيتم حذف جميع المهام والبيانات المرتبطة بها.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              إلغاء
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleteEventMutation.isPending}
            >
              {deleteEventMutation.isPending ? "جاري الحذف..." : "حذف"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
