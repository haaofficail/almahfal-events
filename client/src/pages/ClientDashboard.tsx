import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { 
  Plus, Calendar, ChevronLeft, Sparkles, CheckCircle2,
  Home, ShoppingBag, ListTodo, User
} from "lucide-react";

export default function ClientDashboard() {
  const { data: events, isLoading } = trpc.tasks.getMyEvents.useQuery();

  const navItems = [
    { href: "/", icon: Home, label: "الرئيسية" },
    { href: "/marketplace", icon: ShoppingBag, label: "السوق" },
    { href: "/plan", icon: Plus, label: "", isMain: true },
    { href: "/my-events", icon: ListTodo, label: "مناسباتي", active: true },
    { href: "/dashboard", icon: User, label: "حسابي" },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-2 border-[#1A1A1A] border-t-transparent animate-spin" />
          <span className="text-sm text-[#999] tracking-wide">جاري التحميل...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA]" dir="rtl">
      {/* Header - Minimal Luxury */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-[#E5E5E5]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            <Link href="/">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#1A1A1A] flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">م</span>
                </div>
                <span className="font-medium text-[#1A1A1A] hidden sm:block tracking-wide">محفل</span>
              </div>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-20 pb-24">
        {/* عنوان الصفحة */}
        <div className="flex items-center gap-3 mb-8">
          <img 
            src="/mahfal-logo-color.png" 
            alt="محفل®" 
            className="h-8 w-auto"
          />
          <h1 className="text-lg font-medium tracking-wide text-[#1A1A1A]">مناسباتي</h1>
        </div>

        {/* زر إنشاء مناسبة جديدة - Minimal Luxury */}
        <Link href="/">
          <button className="w-full py-4 mb-8 bg-[#1A1A1A] text-white rounded-2xl font-medium tracking-wide flex items-center justify-center gap-3 hover:bg-[#333] transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.1)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.15)]">
            <Plus className="w-5 h-5" strokeWidth={1.5} />
            <span>مناسبة جديدة</span>
          </button>
        </Link>

        {/* قائمة المناسبات */}
        {!events || events.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_4px_30px_rgba(0,0,0,0.06)]">
              <Sparkles className="w-8 h-8 text-[#CCC]" strokeWidth={1.5} />
            </div>
            <h2 className="text-lg font-medium text-[#1A1A1A] mb-2 tracking-wide">لا توجد مناسبات بعد</h2>
            <p className="text-[#999] mb-6 text-sm">
              ابدأ بإنشاء مناسبتك الأولى
            </p>
            <Link href="/">
              <Button className="bg-[#1A1A1A] text-white hover:bg-[#333] px-6 py-5 rounded-xl">
                <Plus className="w-4 h-4 ml-2" strokeWidth={1.5} />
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
                  <div className="bg-white rounded-2xl p-5 hover:shadow-[0_8px_40px_rgba(0,0,0,0.08)] transition-all duration-300 cursor-pointer group border border-[#EBEBEB] hover:border-[#DDD]">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        {/* أيقونة التقدم */}
                        <div className={`
                          w-12 h-12 rounded-xl flex items-center justify-center
                          ${progress === 100 
                            ? "bg-[#E8F5E9]" 
                            : "bg-[#F5F5F5]"
                          }
                        `}>
                          {progress === 100 ? (
                            <CheckCircle2 className="w-5 h-5 text-[#4CAF50]" strokeWidth={1.5} />
                          ) : (
                            <span className="text-base font-semibold text-[#1A1A1A]">{progress}%</span>
                          )}
                        </div>

                        {/* اسم المناسبة */}
                        <div>
                          <h3 className="font-medium text-[#1A1A1A] mb-0.5">{event.name}</h3>
                          <p className="text-xs text-[#999]">
                            {completedTasks} من {totalTasks} مهمة مكتملة
                          </p>
                        </div>
                      </div>

                      {/* التاريخ والسهم */}
                      <div className="flex items-center gap-3">
                        {daysLeft !== null && daysLeft > 0 && (
                          <div className="text-left bg-[#F5F5F5] px-3 py-1.5 rounded-lg">
                            <p className="text-lg font-semibold text-[#1A1A1A]">{daysLeft}</p>
                            <p className="text-[10px] text-[#999]">يوم متبقي</p>
                          </div>
                        )}
                        <ChevronLeft className="w-4 h-4 text-[#CCC] group-hover:text-[#1A1A1A] transition-colors" strokeWidth={1.5} />
                      </div>
                    </div>

                    {/* شريط التقدم - Minimal */}
                    <div className="h-1 bg-[#F0F0F0] rounded-full overflow-hidden mb-3">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          progress === 100 ? "bg-[#4CAF50]" : "bg-[#1A1A1A]"
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    {/* التاريخ */}
                    {event.eventDate && (
                      <div className="flex items-center gap-2 text-xs text-[#999]">
                        <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
                        {new Date(event.eventDate).toLocaleDateString("ar-SA", {
                          weekday: "long",
                          day: "numeric",
                          month: "long",
                          year: "numeric"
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

      {/* Bottom Navigation - Minimal Luxury */}
      <nav className="fixed bottom-0 left-0 right-0 z-50">
        <div className="absolute inset-0 bg-white/95 backdrop-blur-md border-t border-[#E5E5E5]" />
        
        <div className="max-w-md mx-auto px-4 relative">
          <div className="flex items-center justify-around h-16">
            {navItems.map((item) => {
              const Icon = item.icon;
              
              if (item.isMain) {
                return (
                  <Link key={item.href} href={item.href}>
                    <div className="relative -mt-5">
                      <div className="w-12 h-12 rounded-2xl bg-[#1A1A1A] flex items-center justify-center shadow-[0_4px_20px_rgba(0,0,0,0.15)] hover:shadow-[0_6px_25px_rgba(0,0,0,0.2)] hover:scale-105 transition-all duration-300">
                        <Icon className="w-5 h-5 text-white" strokeWidth={1.5} />
                      </div>
                    </div>
                  </Link>
                );
              }
              
              return (
                <Link key={item.href} href={item.href}>
                  <div className={`
                    flex flex-col items-center gap-0.5 px-3 py-1.5 transition-all duration-300
                    ${item.active 
                      ? 'text-[#1A1A1A]' 
                      : 'text-[#999] hover:text-[#666]'
                    }
                  `}>
                    <div className={`
                      w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300
                      ${item.active 
                        ? 'bg-[#F0F0F0]' 
                        : ''
                      }
                    `}>
                      <Icon className="w-[18px] h-[18px]" strokeWidth={item.active ? 2 : 1.5} />
                    </div>
                    <span className="text-[10px] font-medium tracking-wide">{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}
