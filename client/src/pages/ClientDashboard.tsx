import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { 
  Plus, Calendar, ChevronLeft, Sparkles, CheckCircle2,
  Home, ShoppingBag, User, Bell
} from "lucide-react";
import { toArabicNumber, formatNumberArabic, formatDaysLeftArabic, formatTaskCountArabic } from "@/lib/arabicNumbers";

// دالة لتحديد لون الإنجاز
function getProgressColor(progress: number) {
  if (progress < 33) return { bg: "bg-gray-100", fill: "bg-gray-400", text: "text-gray-600" };
  if (progress < 67) return { bg: "bg-orange-50", fill: "bg-orange-400", text: "text-orange-600" };
  return { bg: "bg-green-50", fill: "bg-green-500", text: "text-green-600" };
}

export default function ClientDashboard() {
  const { data: events, isLoading } = trpc.tasks.getMyEvents.useQuery();

  if (isLoading) {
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
        {/* نص توضيحي */}
        <div className="mb-6">
          <p className="text-[#666] text-sm leading-relaxed">
            هنا تجد جميع مناسباتك التي أنشأتها. يمكنك متابعة تقدم كل مناسبة وإدارة المهام المتعلقة بها.
          </p>
        </div>

        {/* زر إنشاء مناسبة جديدة */}
        <Link href="/plan">
          <Button className="w-full py-6 mb-6 rounded-2xl text-lg gap-2 bg-[#8B1538] hover:bg-[#6D102C] shadow-lg shadow-[#8B1538]/20" size="lg">
            <Plus className="w-5 h-5" />
            مناسبة جديدة
          </Button>
        </Link>
        
        <p className="text-xs text-[#999] text-center mb-6">
          اضغط هنا لإنشاء مناسبة جديدة وبدء التخطيط لها
        </p>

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
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-[#999] mb-2">
              لديك {toArabicNumber(events.length)} مناسبة. اضغط على أي مناسبة لعرض التفاصيل وإدارة المهام.
            </p>
            
            {events.map((event) => {
              // حساب نسبة الإنجاز
              const totalTasks = event.stats?.totalTasks || 0;
              const completedTasks = event.stats?.completedTasks || 0;
              const progress = event.stats?.progressPercent || 0;
              const colors = getProgressColor(progress);
              
              // حساب الأيام المتبقية
              const daysLeft = event.eventDate 
                ? Math.ceil((new Date(event.eventDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                : null;

              return (
                <Link key={event.id} href={`/events/${event.id}`}>
                  <div className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer group">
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

                      {/* الأيام المتبقية والسهم */}
                      <div className="flex items-center gap-3">
                        {daysLeft !== null && daysLeft > 0 && (
                          <div className="text-left">
                            <p className="text-2xl font-bold text-[#8B1538]">{toArabicNumber(daysLeft)}</p>
                            <p className="text-xs text-[#999]">يوم متبقي</p>
                          </div>
                        )}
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
                      {progress === 0 && "لم تبدأ بعد - اضغط للبدء في إنجاز المهام"}
                      {progress > 0 && progress < 33 && "في البداية - استمر في إنجاز المهام"}
                      {progress >= 33 && progress < 67 && "تقدم جيد - أنت في المسار الصحيح"}
                      {progress >= 67 && progress < 100 && "قاربت على الانتهاء - أحسنت!"}
                      {progress === 100 && "مكتملة - تهانينا على إنجاز جميع المهام!"}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
