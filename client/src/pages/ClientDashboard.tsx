import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Plus, Calendar, ChevronLeft, Sparkles, CheckCircle2,
  ShoppingBag, Trash2, Clock, PartyPopper,
  AlertCircle, MoreVertical, Globe, Users, DollarSign, 
  ListChecks, Store, Timer, Target, TrendingUp, ClipboardList, Loader2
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
  if (progress < 33) return { bg: "bg-amber-50", fill: "bg-amber-400", text: "text-amber-600" };
  if (progress < 67) return { bg: "bg-[var(--mahfal-gold)]/10", fill: "bg-[var(--mahfal-gold)]", text: "text-[var(--mahfal-gold)]" };
  return { bg: "bg-green-50", fill: "bg-green-500", text: "text-green-600" };
}

export default function ClientDashboard() {
  const [, navigate] = useLocation();
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/auth/login");
    }
  }, [authLoading, isAuthenticated, navigate]);
  
  const { data: eventsData, isLoading, refetch } = trpc.events.getMyEvents.useQuery(undefined, {
    enabled: isAuthenticated,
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

  // تقسيم المناسبات
  const now = new Date();
  const upcomingEvents = events.filter((event: any) => {
    if (!event.eventDate) return true;
    return new Date(event.eventDate) >= now;
  }) || [];
  
  const pastEvents = events.filter((event: any) => {
    if (!event.eventDate) return false;
    return new Date(event.eventDate) < now;
  }) || [];

  const displayedEvents = activeTab === "upcoming" ? upcomingEvents : pastEvents;

  if (authLoading || isLoading || !isAuthenticated) {
    return (
      <div className="bg-background flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-[var(--mahfal-primary)]" />
          <p className="text-sm text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background" dir="rtl">
      {/* AutoAppShell يتولى Header/Footer — لا نضيف header هنا */}

      <div className="container py-6 px-4">
        {/* عنوان الصفحة + زر إنشاء */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
              مناسباتي
              <Sparkles className="w-5 h-5 text-[var(--mahfal-gold)]" />
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">إدارة ومتابعة جميع مناسباتك</p>
          </div>
          <Link href="/mahfal/plan">
            <Button className="gap-1.5 bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-dark)] text-white shadow-sm">
              <Plus className="w-4 h-4" />
              مناسبة جديدة
            </Button>
          </Link>
        </div>

        {/* الاختصارات السريعة */}
        {events && events.length > 0 && (
          <div className="mb-5">
            <h2 className="text-xs font-semibold text-muted-foreground mb-2.5 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-[var(--mahfal-primary)]" />
              الاختصارات
            </h2>
            <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
              {[
                { icon: Globe, label: "صفحة الويب", color: "text-[var(--mahfal-primary)]", bg: "bg-[var(--mahfal-primary)]/5", path: `/mahfal/events/${(upcomingEvents[0] || events[0])?.id}/website` },
                { icon: Users, label: "المدعوين", color: "text-[var(--mahfal-gold)]", bg: "bg-[var(--mahfal-gold)]/5", path: `/mahfal/events/${(upcomingEvents[0] || events[0])?.id}/guests` },
                { icon: DollarSign, label: "الميزانية", color: "text-green-600", bg: "bg-green-50", path: `/mahfal/events/${(upcomingEvents[0] || events[0])?.id}/budget` },
                { icon: Clock, label: "الجدول", color: "text-amber-600", bg: "bg-amber-50", path: `/mahfal/events/${(upcomingEvents[0] || events[0])?.id}/timeline` },
                { icon: ListChecks, label: "المهام", color: "text-[var(--mahfal-primary)]", bg: "bg-[var(--mahfal-primary)]/5", path: `/mahfal/events/${(upcomingEvents[0] || events[0])?.id}/tasks` },
                { icon: Store, label: "الموردين", color: "text-[var(--nasaq-primary)]", bg: "bg-indigo-50", path: `/mahfal/events/${(upcomingEvents[0] || events[0])?.id}/vendors` },
                { icon: ClipboardList, label: "مهامي", color: "text-teal-600", bg: "bg-teal-50", path: '/mahfal/my-tasks' },
                { icon: Users, label: "فريق التنظيم", color: "text-[var(--nasaq-primary)]", bg: "bg-violet-50", path: `/mahfal/events/${(upcomingEvents[0] || events[0])?.id}/members` },
              ].map((item, i) => (
                <button key={i} onClick={() => navigate(item.path)} className="bg-card rounded-xl p-3 border border-border hover:border-[var(--mahfal-primary)]/20 hover:shadow-sm transition-all group text-center">
                  <div className={`w-9 h-9 rounded-lg ${item.bg} flex items-center justify-center mx-auto mb-1.5 group-hover:scale-105 transition-transform`}>
                    <item.icon className={`w-4.5 h-4.5 ${item.color}`} />
                  </div>
                  <p className="text-[10px] font-medium text-muted-foreground group-hover:text-foreground">{item.label}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* تبويبات التقسيم */}
        {events && events.length > 0 && (
          <div className="flex gap-1.5 mb-4 bg-muted rounded-xl p-1 border border-border">
            <button
              onClick={() => setActiveTab("upcoming")}
              className={`flex-1 py-2.5 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "upcoming"
                  ? "bg-[var(--mahfal-primary)] text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              القادمة ({toArabicNumber(upcomingEvents.length)})
            </button>
            <button
              onClick={() => setActiveTab("past")}
              className={`flex-1 py-2.5 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "past"
                  ? "bg-[var(--mahfal-primary)] text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <PartyPopper className="w-3.5 h-3.5" />
              المنتهية ({toArabicNumber(pastEvents.length)})
            </button>
          </div>
        )}

        {/* قائمة المناسبات */}
        {!events || events.length === 0 ? (
          <Card className="border-border">
            <CardContent className="p-10 text-center">
              <div className="w-16 h-16 bg-[var(--mahfal-primary)]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-[var(--mahfal-primary)]" />
              </div>
              <h2 className="text-lg font-bold text-foreground mb-1">لا توجد مناسبات بعد</h2>
              <p className="text-sm text-muted-foreground mb-1">ابدأ بإنشاء مناسبتك الأولى</p>
              <p className="text-xs text-muted-foreground mb-5">
                حفلات زفاف، أعياد ميلاد، مناسبات عائلية والمزيد
              </p>
              <Link href="/mahfal/plan">
                <Button className="bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-dark)] text-white gap-1.5">
                  <Plus className="w-4 h-4" />
                  إنشاء مناسبة
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : displayedEvents.length === 0 ? (
          <Card className="border-border">
            <CardContent className="p-8 text-center">
              <div className="w-14 h-14 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-3">
                {activeTab === "upcoming" ? (
                  <Clock className="w-7 h-7 text-[var(--mahfal-primary)]" />
                ) : (
                  <PartyPopper className="w-7 h-7 text-[var(--mahfal-gold)]" />
                )}
              </div>
              <h3 className="text-base font-bold text-foreground mb-1">
                {activeTab === "upcoming" ? "لا توجد مناسبات قادمة" : "لا توجد مناسبات منتهية"}
              </h3>
              <p className="text-sm text-muted-foreground">
                {activeTab === "upcoming" 
                  ? "أنشئ مناسبة جديدة للبدء في التخطيط"
                  : "ستظهر هنا المناسبات التي انتهى موعدها"
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-[var(--mahfal-primary)]" />
              {activeTab === "upcoming" 
                ? `لديك ${toArabicNumber(upcomingEvents.length)} مناسبة قادمة`
                : `لديك ${toArabicNumber(pastEvents.length)} مناسبة منتهية`
              }
            </p>
            
            {displayedEvents.map((event: any) => {
              const totalTasks = event.stats?.totalTasks || 0;
              const completedTasks = event.stats?.completedTasks || 0;
              const progress = event.stats?.progressPercent || 0;
              const colors = getProgressColor(progress);
              
              const daysLeft = event.eventDate 
                ? Math.ceil((new Date(event.eventDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                : null;

              const isPast = daysLeft !== null && daysLeft < 0;

              return (
                <div key={event.id} className="relative">
                  <Link href={`/mahfal/events/${event.id}`}>
                    <Card className={`border-border hover:border-[var(--mahfal-primary)]/20 hover:shadow-md transition-all cursor-pointer group ${isPast ? 'opacity-70' : ''}`}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            {/* دائرة التقدم */}
                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${colors.bg}`}>
                              {progress === 100 ? (
                                <CheckCircle2 className="w-5 h-5 text-green-600" />
                              ) : (
                                <span className={`text-sm font-bold ${colors.text}`}>{toArabicNumber(progress)}%</span>
                              )}
                            </div>
                            
                            <div>
                              <h3 className="font-bold text-base text-foreground">{event.name}</h3>
                              <p className="text-xs text-muted-foreground">
                                {formatTaskCountArabic(completedTasks, totalTasks)} مكتملة
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {daysLeft !== null && (
                              <div className="text-left">
                                {daysLeft > 0 ? (
                                  <>
                                    <div className="flex items-center gap-1">
                                      <Timer className="w-3.5 h-3.5 text-[var(--mahfal-primary)]" />
                                      <p className="text-base font-bold text-[var(--mahfal-primary)]">
                                        {toArabicNumber(daysLeft)}
                                      </p>
                                    </div>
                                    <p className="text-[10px] text-muted-foreground">يوم متبقي</p>
                                  </>
                                ) : daysLeft === 0 ? (
                                  <>
                                    <p className="text-sm font-bold text-[var(--mahfal-primary)]">اليوم!</p>
                                    <p className="text-[10px] text-muted-foreground">موعد المناسبة</p>
                                  </>
                                ) : (
                                  <>
                                    <p className="text-sm font-bold text-muted-foreground">انتهت</p>
                                    <p className="text-[10px] text-muted-foreground">منذ {toArabicNumber(Math.abs(daysLeft))} يوم</p>
                                  </>
                                )}
                              </div>
                            )}
                            
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild onClick={(e) => e.preventDefault()}>
                                <button className="w-7 h-7 rounded-lg hover:bg-muted flex items-center justify-center transition-colors">
                                  <MoreVertical className="w-4 h-4 text-muted-foreground" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-36">
                                <DropdownMenuItem 
                                  className="text-destructive focus:text-destructive focus:bg-destructive/5 gap-2 text-xs"
                                  onClick={(e) => handleDeleteClick(e, { id: event.id, name: event.name })}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  حذف المناسبة
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                            
                            <ChevronLeft className="w-4 h-4 text-muted-foreground group-hover:text-[var(--mahfal-primary)] transition-colors" />
                          </div>
                        </div>

                        {/* شريط التقدم */}
                        <div className={`h-1.5 rounded-full bg-muted overflow-hidden`}>
                          <div 
                            className={`h-full rounded-full ${colors.fill} transition-all duration-500`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>

                        {/* التاريخ */}
                        {event.eventDate && (
                          <div className="flex items-center gap-1.5 mt-2.5 text-xs text-muted-foreground">
                            <Calendar className="w-3.5 h-3.5 text-[var(--mahfal-primary)]" />
                            <span>
                              {new Date(event.eventDate).toLocaleDateString("ar-SA", {
                                weekday: "long",
                                year: "numeric",
                                month: "long",
                                day: "numeric"
                              })}
                            </span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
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
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="w-5 h-5" />
              تأكيد حذف المناسبة
            </DialogTitle>
            <DialogDescription>
              هل أنت متأكد من حذف المناسبة "{eventToDelete?.name}"؟ سيتم حذف جميع المهام والبيانات المرتبطة بها.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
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
