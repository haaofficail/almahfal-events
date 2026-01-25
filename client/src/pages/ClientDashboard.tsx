import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Plus, Calendar, ChevronLeft, Sparkles, CheckCircle2
} from "lucide-react";
import { NotificationBell } from "@/components/NotificationBell";

export default function ClientDashboard() {
  const { data: events, isLoading } = trpc.tasks.getMyEvents.useQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b border-border/50 sticky top-0 z-50">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              <img 
                src="/mahfal-logo-color.png" 
                alt="محفل®" 
                className="h-8 w-auto"
              />
            </Link>
            <h1 className="font-bold">مناسباتي</h1>
            <NotificationBell />
          </div>
        </div>
      </header>

      <div className="container py-8">
        <div className="max-w-2xl mx-auto">
          {/* زر إنشاء مناسبة جديدة */}
          <Link href="/">
            <Button className="w-full py-6 mb-8 rounded-2xl text-lg gap-2" size="lg">
              <Plus className="w-5 h-5" />
              مناسبة جديدة
            </Button>
          </Link>

          {/* قائمة المناسبات */}
          {!events || events.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
                <Sparkles className="w-10 h-10 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-bold mb-2">لا توجد مناسبات بعد</h2>
              <p className="text-muted-foreground mb-6">
                ابدأ بإنشاء مناسبتك الأولى
              </p>
              <Link href="/">
                <Button size="lg">
                  <Plus className="w-4 h-4 ml-2" />
                  إنشاء مناسبة
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {events.map((event) => {
                // حساب نسبة الإنجاز
                const totalTasks = event.stats?.totalTasks || 0;
                const completedTasks = event.stats?.completedTasks || 0;
                const progress = event.stats?.progressPercent || 0;
                
                // حساب الأيام المتبقية
                const daysLeft = event.eventDate 
                  ? Math.ceil((new Date(event.eventDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                  : null;

                return (
                  <Link key={event.id} href={`/events/${event.id}`}>
                    <div className="bg-white rounded-2xl border border-border/50 p-5 hover:shadow-lg hover:border-primary/30 transition-all cursor-pointer group">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          {/* أيقونة التقدم */}
                          <div className={`
                            w-12 h-12 rounded-xl flex items-center justify-center
                            ${progress === 100 ? "bg-green-100" : "bg-primary/10"}
                          `}>
                            {progress === 100 ? (
                              <CheckCircle2 className="w-6 h-6 text-green-600" />
                            ) : (
                              <span className="text-lg font-bold text-primary">{progress}%</span>
                            )}
                          </div>
                          
                          {/* اسم المناسبة */}
                          <div>
                            <h3 className="font-bold text-lg">{event.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              {completedTasks} من {totalTasks} مهمة
                            </p>
                          </div>
                        </div>

                        {/* التاريخ والسهم */}
                        <div className="flex items-center gap-3">
                          {daysLeft !== null && daysLeft > 0 && (
                            <div className="text-left">
                              <p className="text-2xl font-bold text-primary">{daysLeft}</p>
                              <p className="text-xs text-muted-foreground">يوم</p>
                            </div>
                          )}
                          <ChevronLeft className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                        </div>
                      </div>

                      {/* شريط التقدم */}
                      <Progress value={progress} className="h-2" />

                      {/* التاريخ */}
                      {event.eventDate && (
                        <div className="flex items-center gap-2 mt-3 text-sm text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          {new Date(event.eventDate).toLocaleDateString("ar-SA", {
                            weekday: "long",
                            year: "numeric",
                            month: "long",
                            day: "numeric"
                          })}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
