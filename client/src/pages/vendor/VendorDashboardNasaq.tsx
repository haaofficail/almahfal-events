import { useState } from "react";
import { useLocation, Link, Redirect } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Home,
  Users,
  Plus,
  Calendar,
  MoreHorizontal,
  TrendingUp,
  TrendingDown,
  Star,
  Clock,
  CheckCircle,
  AlertCircle,
  ChevronLeft,
  Bell,
  Settings,
  Store,
  Package,
  CreditCard,
  BarChart3,
  Eye,
  EyeOff,
  Sparkles,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// تحويل الأرقام للعربية
const toArabicNumber = (num: number): string => {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().replace(/\d/g, (d) => arabicDigits[parseInt(d)]);
};

// تدرجات متنوعة للبطاقات - ألوان نسق الرسمية (بنفسجي)
const CARD_GRADIENTS = [
  { bg: 'linear-gradient(135deg, var(--nasaq-primary) / 0.08 0%, var(--nasaq-primary-dark) / 0.08 100%)', icon: 'linear-gradient(135deg, var(--nasaq-primary) 0%, var(--nasaq-primary-dark) 100%)' },
  { bg: 'linear-gradient(135deg, rgba(167, 139, 250, 0.08) 0%, rgba(129, 140, 248, 0.08) 100%)', icon: 'linear-gradient(135deg, #A78BFA 0%, #818CF8 100%)' },
  { bg: 'linear-gradient(135deg, rgba(79, 172, 254, 0.08) 0%, rgba(0, 242, 254, 0.08) 100%)', icon: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
  { bg: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(52, 211, 153, 0.08) 100%)', icon: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)' },
];

// تدرجات أعمدة الرسم البياني - ألوان نسق الرسمية (بنفسجي)
const CHART_GRADIENTS = [
  'linear-gradient(180deg, var(--nasaq-primary) 0%, var(--nasaq-primary-dark) 100%)',
  'linear-gradient(180deg, #A78BFA 0%, #818CF8 100%)',
  'linear-gradient(180deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(180deg, #10B981 0%, #34D399 100%)',
  'linear-gradient(180deg, #C4B5FD 0%, #A5B4FC 100%)',
  'linear-gradient(180deg, var(--nasaq-primary-dark) 0%, var(--nasaq-primary-dark) 100%)',
  'linear-gradient(180deg, var(--nasaq-primary) 0%, var(--nasaq-primary-dark) 100%)',
];

export default function VendorDashboardNasaq() {
  const [, navigate] = useLocation();
  const { user, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<"overview" | "bookings" | "quick">("overview");
  const [showRevenue, setShowRevenue] = useState(true);

  // جلب بيانات المنشآت
  const { data: myFacilities, isLoading: facilitiesLoading } = trpc.facilities.getMyFacilities.useQuery(undefined, {
    enabled: !!user && user.role === 'provider',
  });

  // جلب الإحصائيات
  const { data: stats, isLoading: statsLoading } = trpc.vendor.getStats.useQuery(
    { period: "month" },
    { enabled: !!user && user.role === 'provider' }
  );

  // جلب الحجوزات
  const { data: bookingsData, isLoading: bookingsLoading } = trpc.vendor.getBookings.useQuery(
    { status: "all", limit: 5, page: 1 },
    { enabled: !!user && user.role === 'provider' }
  );

  // جلب بيانات الرسم البياني
  const { data: chartData } = trpc.vendor.getRevenueChart.useQuery(
    { period: "week" },
    { enabled: !!user && user.role === 'provider' }
  );

  if (authLoading || facilitiesLoading) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center"
        style={{ background: 'linear-gradient(120deg, #a1c4fd 0%, #c2e9fb 100%)' }}
      >
        <div className="text-center">
          <div 
            className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg"
            style={{ background: 'linear-gradient(135deg, var(--nasaq-primary) 0%, var(--nasaq-primary-dark) 100%)' }}
          >
            <Sparkles className="w-7 h-7 text-white" />
          </div>
          <p className="text-gray-600 font-medium">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'provider') {
    return <Redirect to="/nasaq/login" />;
  }

  const facilities = myFacilities ? [...(myFacilities.owned || []), ...(myFacilities.employed || [])] : [];
  const currentFacility = facilities[0];
  const recentBookings = bookingsData?.bookings || [];

  const todayBookings = stats?.totalBookings || 0;
  const pendingBookings = stats?.pendingBookings || 0;
  const monthlyRevenue = stats?.totalRevenue || 0;
  const rating = stats?.averageRating || 4.8;
  const totalCustomers = stats?.totalCustomers || 0;

  // بيانات الرسم البياني
  const maxRevenue = chartData ? Math.max(...chartData.map(d => d.revenue), 1) : 1;
  const chartDays = chartData?.map(d => {
    const date = new Date(d.date);
    const dayNames = ['أ', 'ا', 'ث', 'أ', 'خ', 'ج', 'س'];
    return dayNames[date.getDay()];
  }) || ['س', 'أ', 'ث', 'أ', 'خ', 'ج', 'س'];

  return (
    <div 
      className="min-h-screen pb-24" 
      style={{ background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)' }} 
      dir="rtl"
    >
      {/* Header بتدرج أنيق */}
      <header 
        className="px-4 pt-5 pb-4 shadow-lg"
        style={{ background: 'linear-gradient(135deg, var(--nasaq-primary) 0%, var(--nasaq-primary-dark) 100%)' }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center shadow-md"
              style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)' }}
            >
              <Store className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-white">
                {currentFacility?.name || 'منشأتي'}
              </h1>
              <p className="text-sm text-white/80">
                مرحباً {user?.name?.split(' ')[0]}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/vendor/notifications">
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:scale-105"
                style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)' }}
              >
                <Bell className="w-5 h-5 text-white" />
              </div>
            </Link>
            <Link href="/vendor/settings">
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:scale-105"
                style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)' }}
              >
                <Settings className="w-5 h-5 text-white" />
              </div>
            </Link>
          </div>
        </div>

        {/* التبويبات */}
        <div 
          className="flex gap-1 mt-4 p-1 rounded-xl"
          style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)' }}
        >
          {[
            { id: "overview", label: "نظرة عامة" },
            { id: "bookings", label: "الحجوزات" },
            { id: "quick", label: "إجراءات" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all",
                activeTab === tab.id ? "shadow-md" : ""
              )}
              style={{
                background: activeTab === tab.id ? 'white' : 'transparent',
                color: activeTab === tab.id ? "var(--nasaq-primary)" : 'rgba(255,255,255,0.9)',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* المحتوى */}
      <main className="px-4 py-4 space-y-4">
        {activeTab === "overview" && (
          <>
            {/* شبكة الإحصائيات - 2x2 بتدرجات متنوعة */}
            <div className="grid grid-cols-2 gap-3">
              {/* الحجوزات */}
              <div 
                className="rounded-2xl p-4 border border-white/50 shadow-sm transition-all hover:shadow-md hover:scale-[1.02]"
                style={{ background: CARD_GRADIENTS[0].bg }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md"
                    style={{ background: CARD_GRADIENTS[0].icon }}
                  >
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-sm text-gray-600">الحجوزات</span>
                </div>
                <div className="text-2xl font-bold text-gray-800">
                  {toArabicNumber(todayBookings)}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {toArabicNumber(pendingBookings)} معلق
                </div>
              </div>

              {/* الإيرادات */}
              <div 
                className="rounded-2xl p-4 border border-white/50 shadow-sm transition-all hover:shadow-md hover:scale-[1.02]"
                style={{ background: CARD_GRADIENTS[1].bg }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md"
                      style={{ background: CARD_GRADIENTS[1].icon }}
                    >
                      <CreditCard className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-sm text-gray-600">الإيرادات</span>
                  </div>
                  <button 
                    onClick={() => setShowRevenue(!showRevenue)} 
                    className="p-1.5 rounded-lg hover:bg-white/50 transition-colors"
                  >
                    {showRevenue ? (
                      <Eye className="w-4 h-4 text-gray-400" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-gray-400" />
                    )}
                  </button>
                </div>
                <div className="text-2xl font-bold text-gray-800">
                  {showRevenue ? `${toArabicNumber(monthlyRevenue)} ر.س` : '••••'}
                </div>
                <div className="text-xs text-gray-500 mt-1">هذا الشهر</div>
              </div>

              {/* التقييم */}
              <div 
                className="rounded-2xl p-4 border border-white/50 shadow-sm transition-all hover:shadow-md hover:scale-[1.02]"
                style={{ background: CARD_GRADIENTS[2].bg }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md"
                    style={{ background: CARD_GRADIENTS[2].icon }}
                  >
                    <Star className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-sm text-gray-600">التقييم</span>
                </div>
                <div className="text-2xl font-bold text-gray-800">
                  {rating.toFixed(1)}
                </div>
                <div className="text-xs text-gray-500 mt-1">من ٥</div>
              </div>

              {/* العملاء */}
              <div 
                className="rounded-2xl p-4 border border-white/50 shadow-sm transition-all hover:shadow-md hover:scale-[1.02]"
                style={{ background: CARD_GRADIENTS[3].bg }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md"
                    style={{ background: CARD_GRADIENTS[3].icon }}
                  >
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-sm text-gray-600">العملاء</span>
                </div>
                <div className="text-2xl font-bold text-gray-800">
                  {toArabicNumber(totalCustomers)}
                </div>
                <div className="text-xs text-gray-500 mt-1">إجمالي</div>
              </div>
            </div>

            {/* الرسم البياني بتدرجات متنوعة */}
            <div 
              className="rounded-2xl p-5 shadow-sm border border-white/50"
              style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)' }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-blue-500" />
                  أداء الأسبوع
                </h3>
                <Link href="/vendor/reports">
                  <span 
                    className="text-sm font-medium px-3 py-1.5 rounded-lg transition-all hover:shadow-sm"
                    style={{ background: 'linear-gradient(135deg, var(--nasaq-primary) / 0.1 0%, var(--nasaq-primary) / 0.1 100%)', color: "var(--nasaq-primary)" }}
                  >
                    التفاصيل
                  </span>
                </Link>
              </div>
              <div className="flex items-end justify-between gap-2 h-28">
                {(chartData || Array(7).fill({ revenue: 0 })).map((day, i) => {
                  const height = maxRevenue > 0 ? (day.revenue / maxRevenue) * 100 : 10;
                  const isToday = i === new Date().getDay();
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-2">
                      <div
                        className={`w-full rounded-xl transition-all duration-300 ${isToday ? 'shadow-lg' : ''}`}
                        style={{
                          height: `${Math.max(height, 12)}%`,
                          background: CHART_GRADIENTS[i],
                          opacity: isToday ? 1 : 0.7,
                        }}
                      />
                      <span className={`text-xs ${isToday ? 'font-bold text-blue-600' : 'text-gray-400'}`}>
                        {chartDays[i]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* آخر الحجوزات */}
            <div 
              className="rounded-2xl p-5 shadow-sm border border-white/50"
              style={{ background: 'white' }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                  <span 
                    className="w-1 h-5 rounded-full"
                    style={{ background: 'linear-gradient(180deg, var(--nasaq-primary) 0%, var(--nasaq-primary-dark) 100%)' }}
                  />
                  آخر الحجوزات
                </h3>
                <Link href="/vendor/bookings">
                  <span 
                    className="text-sm font-medium px-3 py-1.5 rounded-lg transition-all hover:shadow-sm"
                    style={{ background: 'linear-gradient(135deg, var(--nasaq-primary) / 0.1 0%, var(--nasaq-primary-dark) / 0.1 100%)', color: "var(--nasaq-primary)" }}
                  >
                    عرض الكل
                  </span>
                </Link>
              </div>
              {bookingsLoading ? (
                <div className="flex justify-center py-6">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                </div>
              ) : recentBookings.length === 0 ? (
                <div 
                  className="text-center py-8 rounded-xl"
                  style={{ background: 'linear-gradient(135deg, var(--nasaq-primary) / 0.05 0%, var(--nasaq-primary-dark) / 0.05 100%)' }}
                >
                  <Calendar className="w-12 h-12 mx-auto mb-3 text-blue-300" />
                  <p className="text-gray-500">لا توجد حجوزات</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentBookings.slice(0, 3).map((booking: any, index: number) => (
                    <Link key={booking.id} href={`/vendor/bookings/${booking.id}`}>
                      <div 
                        className="flex items-center gap-3 p-3 rounded-xl transition-all hover:shadow-md"
                        style={{ background: CARD_GRADIENTS[index % 4].bg }}
                      >
                        <div 
                          className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm"
                          style={{ 
                            background: booking.status === 'confirmed' 
                              ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' 
                              : booking.status === 'pending' 
                              ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' 
                              : 'linear-gradient(135deg, #94a3b8 0%, #64748b 100%)'
                          }}
                        >
                          {booking.status === 'confirmed' ? (
                            <CheckCircle className="w-5 h-5 text-white" />
                          ) : booking.status === 'pending' ? (
                            <Clock className="w-5 h-5 text-white" />
                          ) : (
                            <AlertCircle className="w-5 h-5 text-white" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-800 truncate">
                            {booking.serviceName || booking.customerName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(booking.createdAt).toLocaleDateString('ar-SA')}
                          </p>
                        </div>
                        <div className="text-sm font-bold text-blue-600">
                          {toArabicNumber(parseFloat(booking.totalPrice || '0'))} ر.س
                        </div>
                        <ChevronLeft className="w-5 h-5 text-gray-400" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === "bookings" && (
          <div 
            className="rounded-2xl p-8 shadow-sm border border-white/50"
            style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)' }}
          >
            <div className="text-center">
              <div 
                className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg"
                style={{ background: 'linear-gradient(135deg, var(--nasaq-primary) 0%, var(--nasaq-primary-dark) 100%)' }}
              >
                <Calendar className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-bold text-lg text-gray-800 mb-2">إدارة الحجوزات</h3>
              <p className="text-gray-500 mb-6">عرض وإدارة جميع حجوزاتك</p>
              <Link href="/vendor/bookings">
                <button 
                  className="px-6 py-3 rounded-xl text-white font-bold shadow-lg hover:shadow-xl transition-all hover:scale-105"
                  style={{ background: 'linear-gradient(135deg, var(--nasaq-primary) 0%, var(--nasaq-primary-dark) 100%)' }}
                >
                  عرض الحجوزات
                </button>
              </Link>
            </div>
          </div>
        )}

        {activeTab === "quick" && (
          <div className="grid grid-cols-2 gap-3">
            {[
              { href: "/vendor/add/service", icon: Package, label: "إضافة خدمة", gradient: CARD_GRADIENTS[0] },
              { href: "/vendor/customers", icon: Users, label: "العملاء", gradient: CARD_GRADIENTS[1] },
              { href: "/vendor/invoices", icon: CreditCard, label: "الفواتير", gradient: CARD_GRADIENTS[2] },
              { href: "/vendor/reports", icon: BarChart3, label: "التقارير", gradient: CARD_GRADIENTS[3] },
            ].map((action) => (
              <Link key={action.href} href={action.href}>
                <div 
                  className="rounded-2xl p-5 border border-white/50 shadow-sm flex flex-col items-center gap-3 transition-all hover:shadow-lg hover:scale-105"
                  style={{ background: action.gradient.bg }}
                >
                  <div 
                    className="w-14 h-14 rounded-xl flex items-center justify-center shadow-md"
                    style={{ background: action.gradient.icon }}
                  >
                    <action.icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="font-bold text-gray-800">{action.label}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      {/* شريط التنقل السفلي */}
      <nav 
        className="fixed bottom-0 left-0 right-0 z-50 border-t shadow-2xl"
        style={{ 
          background: 'rgba(255, 255, 255, 0.95)', 
          backdropFilter: 'blur(12px)',
          borderColor: 'rgba(226, 232, 240, 0.5)'
        }}
      >
        <div className="flex items-center justify-around py-2 px-2">
          {[
            { path: "/vendor", icon: Home, label: "الرئيسية", isActive: true },
            { path: "/vendor/customers", icon: Users, label: "العملاء" },
            { path: "/vendor/add", icon: Plus, label: "جديد", isMain: true },
            { path: "/vendor/bookings", icon: Calendar, label: "الحجوزات" },
            { path: "/vendor/more", icon: MoreHorizontal, label: "المزيد" },
          ].map((item) => {
            const Icon = item.icon;
            
            if (item.isMain) {
              return (
                <Link key={item.path} href={item.path}>
                  <div className="flex flex-col items-center -mt-6">
                    <div 
                      className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl transition-transform hover:scale-110"
                      style={{ background: 'linear-gradient(135deg, var(--nasaq-primary) 0%, var(--nasaq-primary-dark) 100%)' }}
                    >
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <span className="text-xs mt-1 font-bold text-blue-600">{item.label}</span>
                  </div>
                </Link>
              );
            }
            
            return (
              <Link key={item.path} href={item.path}>
                <div 
                  className={`flex flex-col items-center py-2 px-4 rounded-xl transition-all ${item.isActive ? 'bg-blue-50' : ''}`}
                >
                  <Icon className={`w-5 h-5 ${item.isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                  <span className={`text-xs mt-1 ${item.isActive ? 'font-bold text-blue-600' : 'text-gray-400'}`}>
                    {item.label}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
