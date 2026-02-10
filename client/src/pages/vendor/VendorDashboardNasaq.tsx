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
import { useNasaqTheme } from "@/hooks/useNasaqTheme";

// تحويل الأرقام للعربية
const toArabicNumber = (num: number): string => {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().replace(/\d/g, (d) => arabicDigits[parseInt(d)]);
};

// استيراد التصميم من النظام المركزي (useNasaqTheme)

export default function VendorDashboardNasaq() {
  const theme = useNasaqTheme(); // النظام المركزي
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
        style={theme.styles.loadingGradient}
      >
        <div className="text-center">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg"
            style={theme.styles.headerGradient}
          >
            <Sparkles className="w-7 h-7 text-white" />
          </div>
          <p className="nasaq-text-sec font-medium">جاري التحميل...</p>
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
      style={{ background: 'linear-gradient(180deg, var(--nasaq-bg-warm) 0%, var(--gray-100) 100%)' }} 
      dir="rtl"
    >
      {/* Header بتدرج أنيق */}
      <header 
        className="px-4 pt-5 pb-4 shadow-lg"
        style={{ background: 'linear-gradient(135deg, var(--nasaq-primary) 0%, var(--nasaq-primary-dark) 100%)' }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div 
              className="w-11 h-11 rounded-xl flex items-center justify-center shadow-md"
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
      <main className="px-4 py-3 space-y-4">
        {activeTab === "overview" && (
          <>
            {/* شبكة الإحصائيات - 2x2 بتدرجات متنوعة */}
            <div className="grid grid-cols-2 gap-2.5">
              {/* الحجوزات */}
              <div 
                className="rounded-xl p-3.5 border border-white/50 shadow-sm transition-all hover:shadow-md hover:scale-[1.02]"
                style={{ background: theme.styles.cardGradients[0].bg }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md"
                    style={{ background: theme.styles.cardGradients[0].icon }}
                  >
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-sm nasaq-text-sec">الحجوزات</span>
                </div>
                <div className="text-2xl font-bold nasaq-text-primary">
                  {toArabicNumber(todayBookings)}
                </div>
                <div className="text-xs nasaq-text-sec mt-1">
                  {toArabicNumber(pendingBookings)} معلق
                </div>
              </div>

              {/* الإيرادات */}
              <div 
                className="rounded-xl p-3.5 border border-white/50 shadow-sm transition-all hover:shadow-md hover:scale-[1.02]"
                style={{ background: theme.styles.cardGradients[1].bg }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md"
                      style={{ background: theme.styles.cardGradients[1].icon }}
                    >
                      <CreditCard className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-sm nasaq-text-sec">الإيرادات</span>
                  </div>
                  <button 
                    onClick={() => setShowRevenue(!showRevenue)} 
                    className="p-1.5 rounded-lg hover:nasaq-bg-surface/50 transition-colors"
                  >
                    {showRevenue ? (
                      <Eye className="w-4 h-4 nasaq-text-muted" />
                    ) : (
                      <EyeOff className="w-4 h-4 nasaq-text-muted" />
                    )}
                  </button>
                </div>
                <div className="text-2xl font-bold nasaq-text-primary">
                  {showRevenue ? `${toArabicNumber(monthlyRevenue)} ر.س` : '••••'}
                </div>
                <div className="text-xs nasaq-text-sec mt-1">هذا الشهر</div>
              </div>

              {/* التقييم */}
              <div 
                className="rounded-xl p-3.5 border border-white/50 shadow-sm transition-all hover:shadow-md hover:scale-[1.02]"
                style={{ background: theme.styles.cardGradients[2].bg }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md"
                    style={{ background: theme.styles.cardGradients[2].icon }}
                  >
                    <Star className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-sm nasaq-text-sec">التقييم</span>
                </div>
                <div className="text-2xl font-bold nasaq-text-primary">
                  {rating.toFixed(1)}
                </div>
                <div className="text-xs nasaq-text-sec mt-1">من ٥</div>
              </div>

              {/* العملاء */}
              <div 
                className="rounded-xl p-3.5 border border-white/50 shadow-sm transition-all hover:shadow-md hover:scale-[1.02]"
                style={{ background: theme.styles.cardGradients[3].bg }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md"
                    style={{ background: theme.styles.cardGradients[3].icon }}
                  >
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-sm nasaq-text-sec">العملاء</span>
                </div>
                <div className="text-2xl font-bold nasaq-text-primary">
                  {toArabicNumber(totalCustomers)}
                </div>
                <div className="text-xs nasaq-text-sec mt-1">إجمالي</div>
              </div>
            </div>

            {/* الرسم البياني بتدرجات متنوعة */}
            <div 
              className="rounded-xl p-5 shadow-sm border border-white/50"
              style={{ background: 'linear-gradient(135deg, white 0%, var(--nasaq-bg-warm) 100%)' }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold nasaq-text-primary flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[color:var(--nasaq-primary)]" />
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
                          background: theme.styles.chartGradients[i],
                          opacity: isToday ? 1 : 0.7,
                        }}
                      />
                      <span className={`text-xs ${isToday ? 'font-bold text-[color:var(--nasaq-primary)]' : 'nasaq-text-muted'}`}>
                        {chartDays[i]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* آخر الحجوزات */}
            <div 
              className="rounded-xl p-5 shadow-sm border border-white/50"
              style={{ background: 'white' }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold nasaq-text-primary flex items-center gap-2">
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
                <div className="flex justify-center py-4">
                  <Loader2 className="w-6 h-6 animate-spin text-[color:var(--nasaq-primary)]" />
                </div>
              ) : recentBookings.length === 0 ? (
                <div 
                  className="text-center py-5 rounded-xl"
                  style={{ background: 'linear-gradient(135deg, var(--nasaq-primary) / 0.05 0%, var(--nasaq-primary-dark) / 0.05 100%)' }}
                >
                  <Calendar className="w-11 h-11 mx-auto mb-3 text-[var(--nasaq-primary)]" />
                  <p className="nasaq-text-sec">لا توجد حجوزات</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentBookings.slice(0, 3).map((booking: any, index: number) => (
                    <Link key={booking.id} href={`/vendor/bookings/${booking.id}`}>
                      <div 
                        className="flex items-center gap-2.5 p-3 rounded-xl transition-all hover:shadow-md"
                        style={{ background: theme.styles.cardGradients[index % 4].bg }}
                      >
                        <div 
                          className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm"
                          style={{ 
                            background: booking.status === 'confirmed' 
                              ? 'linear-gradient(135deg, var(--nasaq-success) 0%, var(--color-success-dark) 100%)' 
                              : booking.status === 'pending' 
                              ? 'linear-gradient(135deg, var(--nasaq-warning) 0%, var(--status-warning) 100%)' 
                              : 'linear-gradient(135deg, var(--nasaq-muted-text) 0%, var(--nasaq-text-secondary) 100%)'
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
                          <p className="text-sm font-bold nasaq-text-primary truncate">
                            {booking.serviceName || booking.customerName}
                          </p>
                          <p className="text-xs nasaq-text-sec">
                            {new Date(booking.createdAt).toLocaleDateString('ar-SA')}
                          </p>
                        </div>
                        <div className="text-sm font-bold text-[color:var(--nasaq-primary)]">
                          {toArabicNumber(parseFloat(booking.totalPrice || '0'))} ر.س
                        </div>
                        <ChevronLeft className="w-5 h-5 nasaq-text-muted" />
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
            className="rounded-xl p-6 shadow-sm border border-white/50"
            style={{ background: 'linear-gradient(135deg, white 0%, var(--nasaq-bg-warm) 100%)' }}
          >
            <div className="text-center">
              <div 
                className="w-16 h-14 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg"
                style={theme.styles.headerGradient}
              >
                <Calendar className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-bold text-lg nasaq-text-primary mb-2">إدارة الحجوزات</h3>
              <p className="nasaq-text-sec mb-6">عرض وإدارة جميع حجوزاتك</p>
              <Link href="/vendor/bookings">
                <button 
                  className="px-5 py-3 rounded-xl text-white font-bold shadow-lg hover:shadow-xl transition-all hover:scale-105"
                  style={theme.styles.headerGradient}
                >
                  عرض الحجوزات
                </button>
              </Link>
            </div>
          </div>
        )}

        {activeTab === "quick" && (
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { href: "/vendor/add/service", icon: Package, label: "إضافة خدمة", gradient: theme.styles.cardGradients[0] },
              { href: "/vendor/customers", icon: Users, label: "العملاء", gradient: theme.styles.cardGradients[1] },
              { href: "/vendor/invoices", icon: CreditCard, label: "الفواتير", gradient: theme.styles.cardGradients[2] },
              { href: "/vendor/reports", icon: BarChart3, label: "التقارير", gradient: theme.styles.cardGradients[3] },
            ].map((action) => (
              <Link key={action.href} href={action.href}>
                <div 
                  className="rounded-xl p-5 border border-white/50 shadow-sm flex flex-col items-center gap-2.5 transition-all hover:shadow-lg hover:scale-105"
                  style={{ background: action.gradient.bg }}
                >
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center shadow-md"
                    style={{ background: action.gradient.icon }}
                  >
                    <action.icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="font-bold nasaq-text-primary">{action.label}</span>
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
                      className="w-12 h-12 rounded-xl flex items-center justify-center shadow-xl transition-transform hover:scale-110"
                      style={theme.styles.headerGradient}
                    >
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <span className="text-xs mt-1 font-bold text-[color:var(--nasaq-primary)]">{item.label}</span>
                  </div>
                </Link>
              );
            }
            
            return (
              <Link key={item.path} href={item.path}>
                <div 
                  className={`flex flex-col items-center py-2 px-4 rounded-xl transition-all ${item.isActive ? 'bg-[var(--nasaq-primary)]' : ''}`}
                >
                  <Icon className={`w-5 h-5 ${item.isActive ? 'text-[color:var(--nasaq-primary)]' : 'nasaq-text-muted'}`} />
                  <span className={`text-xs mt-1 ${item.isActive ? 'font-bold text-[color:var(--nasaq-primary)]' : 'nasaq-text-muted'}`}>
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
