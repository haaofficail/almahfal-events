import { Link, useLocation, Redirect } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  Bell, User, TrendingUp, DollarSign, Star,
  ArrowUp, ArrowDown, Clock, CheckCircle2,
  Package, ChevronLeft, Loader2, Sparkles
} from "lucide-react";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { MarketplaceStatusCard } from "@/components/vendor/MarketplaceStatusCard";

// ألوان الهوية الرسمية لنسق - مطابقة لصفحة الهبوط
const NASAQ_COLORS = {
  // الألوان الأساسية من الشعار
  violet: "var(--souq-primary-light)",
  indigo: "#6366F1",
  violetDark: "var(--souq-primary)",
  indigoDark: "#4F46E5",
  violetLight: "var(--souq-accent)",
  indigoLight: "#818CF8",
  
  // ألوان الخلفية
  bgWarm: "#FAFAF9",
  bgViolet: "#FAF5FF",
  bgIndigo: "#EEF2FF",
  
  // ألوان النص
  textPrimary: "#1C1917",
  textSecondary: "#44403C",
  textMuted: "#78716C",
  textSubtle: "#A8A29E",
  
  // التدرجات الرسمية
  gradient: "linear-gradient(to left, #8B5CF6, #6366F1)",
  gradientHover: "linear-gradient(to left, var(--souq-primary), #4F46E5)",
  gradientSoft: "linear-gradient(135deg, rgba(139, 92, 246, 0.08), rgba(99, 102, 241, 0.03))",
  gradientBg: "linear-gradient(to bottom right, #FAF5FF, #EEF2FF, #FAFAF9)",
  gradientHeader: "linear-gradient(to left, #8B5CF6, #6366F1)",
  
  // الظلال
  shadowSm: "0 2px 8px rgba(139, 92, 246, 0.04)",
  shadowMd: "0 4px 16px rgba(139, 92, 246, 0.08)",
  shadowLg: "0 8px 32px rgba(139, 92, 246, 0.12)",
  shadowGlow: "0 4px 16px rgba(139, 92, 246, 0.25)",
};

// مكون التنقل السفلي
function BottomNav() {
  const [location] = useLocation();
  
  const navItems = [
    { path: "/vendor", icon: Home, label: "الرئيسية" },
    { path: "/vendor/customers", icon: Users, label: "العملاء" },
    { path: "/vendor/add", icon: Plus, label: "إضافة", isMain: true },
    { path: "/vendor/bookings", icon: Calendar, label: "الحجوزات" },
    { path: "/vendor/more", icon: MoreHorizontal, label: "المزيد" },
  ];
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-gray-100/50 z-50 safe-area-bottom shadow-2xl">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const isActive = location === item.path || 
            (item.path !== "/vendor" && location.startsWith(item.path));
          const Icon = item.icon;
          
          if (item.isMain) {
            return (
              <Link key={item.path} href={item.path}>
                <div className="flex flex-col items-center -mt-6">
                  <div 
                    className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl transform hover:scale-105 transition-transform"
                    style={{ background: NASAQ_COLORS.gradient }}
                  >
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-xs font-bold mt-1" style={{ color: NASAQ_COLORS.violet }}>{item.label}</span>
                </div>
              </Link>
            );
          }
          
          return (
            <Link key={item.path} href={item.path}>
              <div 
                className="flex flex-col items-center py-2 px-4 rounded-xl transition-all"
                style={{ background: isActive ? NASAQ_COLORS.bgViolet : 'transparent' }}
              >
                <Icon 
                  className={`w-6 h-6 transition-colors ${isActive ? '' : 'text-gray-400'}`} 
                  style={isActive ? { color: NASAQ_COLORS.violet } : {}} 
                />
                <span 
                  className={`text-xs mt-1 transition-colors ${isActive ? 'font-bold' : 'text-gray-400'}`} 
                  style={isActive ? { color: NASAQ_COLORS.violet } : {}}
                >
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

// مكون بطاقة الإحصائية بتدرجات متنوعة
function StatCard({ 
  title, 
  value, 
  subtitle,
  icon: Icon, 
  gradientIndex = 0,
  isLoading = false
}: { 
  title: string; 
  value: string | number; 
  subtitle?: string;
  icon: any; 
  gradientIndex?: number;
  isLoading?: boolean;
}) {
  // تدرجات متنوعة ومريحة للعين
  const gradients = [
    { 
      bg: "linear-gradient(135deg, #667eea15 0%, #764ba215 100%)", 
      iconBg: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      accent: "#667eea"
    },
    { 
      bg: "linear-gradient(135deg, #A78BFA15 0%, #818CF815 100%)", 
      iconBg: "linear-gradient(135deg, #A78BFA 0%, #818CF8 100%)",
      accent: "var(--souq-accent)"
    },
    { 
      bg: "linear-gradient(135deg, #4facfe15 0%, #00f2fe15 100%)", 
      iconBg: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
      accent: "#4facfe"
    },
    { 
      bg: "linear-gradient(135deg, #10B98115 0%, #34D39915 100%)", 
      iconBg: "linear-gradient(135deg, #10B981 0%, #34D399 100%)",
      accent: "var(--green-500)"
    },
  ];
  const gradient = gradients[gradientIndex % gradients.length];
  
  return (
    <div 
      className="rounded-2xl p-4 border border-white/50 transition-all hover:shadow-lg hover:scale-[1.02] backdrop-blur-sm"
      style={{ background: gradient.bg }}
    >
      <div className="flex items-start justify-between mb-3">
        <div 
          className="w-11 h-11 rounded-xl flex items-center justify-center shadow-md"
          style={{ background: gradient.iconBg }}
        >
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
      {isLoading ? (
        <div className="h-8 bg-white/50 rounded-lg animate-pulse mb-1" />
      ) : (
        <div className="text-2xl font-bold text-gray-800 mb-1">
          {typeof value === 'number' ? toArabicNumber(value) : value}
        </div>
      )}
      <div className="text-sm text-gray-600">{title}</div>
      {subtitle && <div className="text-xs text-gray-400 mt-1">{subtitle}</div>}
    </div>
  );
}

// مكون بطاقة الحجز
function BookingCard({ booking }: { booking: any }) {
  const statusColors: Record<string, { bg: string; text: string; gradient: string }> = {
    pending: { bg: '#fef3c7', text: '#92400e', gradient: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)' },
    confirmed: { bg: '#ddd6fe', text: '#5b21b6', gradient: 'linear-gradient(135deg, #ddd6fe 0%, #c4b5fd 100%)' },
    in_progress: { bg: '#fce7f3', text: '#9d174d', gradient: 'linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)' },
    completed: { bg: '#d1fae5', text: '#065f46', gradient: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)' },
    cancelled: { bg: '#fee2e2', text: '#991b1b', gradient: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)' },
  };
  
  const statusLabels: Record<string, string> = {
    pending: 'جديد',
    confirmed: 'مؤكد',
    in_progress: 'قيد التنفيذ',
    completed: 'مكتمل',
    cancelled: 'ملغي',
  };

  const formatDate = (dateValue: any) => {
    if (!dateValue) return '';
    const date = new Date(typeof dateValue === 'number' ? dateValue : dateValue);
    return date.toLocaleDateString('ar-SA', { day: 'numeric', month: 'long' });
  };
  
  const statusStyle = statusColors[booking.status] || { bg: "var(--gray-100)", text: "var(--gray-700)", gradient: "var(--gray-100)" };
  
  return (
    <Link href={`/vendor/bookings/${booking.id}`}>
      <div className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-lg transition-all border border-gray-100/50 hover:border-violet-200">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h4 className="font-bold text-gray-800">{booking.serviceName}</h4>
            <p className="text-sm text-gray-500">{booking.customerName}</p>
          </div>
          <span 
            className="px-3 py-1.5 rounded-xl text-xs font-bold"
            style={{ background: statusStyle.gradient, color: statusStyle.text }}
          >
            {statusLabels[booking.status] || booking.status}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1.5 text-gray-500">
            <Clock className="w-4 h-4" />
            <span>{formatDate(booking.startDate || booking.createdAt)}</span>
          </div>
          <div className="font-bold text-violet-600">
            {toArabicNumber(parseFloat(booking.totalPrice || '0'))} ر.س
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function VendorDashboard() {
  const { user, loading } = useAuth();
  
  const { data: myFacilities } = trpc.facilities.getMyFacilities.useQuery(undefined, {
    enabled: !!user && user.role === 'provider'
  });
  
  const { data: stats, isLoading: statsLoading } = trpc.vendor.getStats.useQuery({
    period: "month"
  }, {
    enabled: !!user && user.role === 'provider'
  });
  
  const { data: bookingsData, isLoading: bookingsLoading } = trpc.vendor.getBookings.useQuery({
    status: "all",
    limit: 5,
    page: 1
  }, {
    enabled: !!user && user.role === 'provider'
  });

  const { data: notificationsData } = trpc.vendor.getNotifications.useQuery({
    unreadOnly: true,
    limit: 10
  }, {
    enabled: !!user && user.role === 'provider'
  });

  const { data: chartData } = trpc.vendor.getRevenueChart.useQuery({
    period: "week"
  }, {
    enabled: !!user && user.role === 'provider'
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: NASAQ_COLORS.gradientBg }}>
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin mx-auto mb-3" style={{ color: NASAQ_COLORS.violet }} />
          <p className="text-gray-600">جاري التحميل...</p>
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
  const unreadCount = notificationsData?.unreadCount || 0;

  const maxRevenue = chartData ? Math.max(...chartData.map(d => d.revenue), 1) : 1;
  const chartDays = chartData?.map(d => {
    const date = new Date(d.date);
    const dayNames = ['أ', 'ا', 'ث', 'أ', 'خ', 'ج', 'س'];
    return dayNames[date.getDay()];
  }) || ['س', 'أ', 'ث', 'أ', 'خ', 'ج', 'س'];

  // ألوان متدرجة للرسم البياني
  const chartColors = [
    'linear-gradient(180deg, #8B5CF6 0%, #6366F1 100%)',
    'linear-gradient(180deg, #A78BFA 0%, #818CF8 100%)',
    'linear-gradient(180deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(180deg, #10B981 0%, #34D399 100%)',
    'linear-gradient(180deg, #C4B5FD 0%, #A5B4FC 100%)',
    'linear-gradient(180deg, var(--souq-primary) 0%, #4F46E5 100%)',
    'linear-gradient(180deg, #8B5CF6 0%, #6366F1 100%)',
  ];

  return (
    <div className="min-h-screen pb-24" dir="rtl" style={{ background: NASAQ_COLORS.bgWarm }}>
      {/* Header بتدرج أنيق */}
      <header className="sticky top-0 z-40 shadow-lg">
        <div 
          className="px-5 py-5"
          style={{ background: NASAQ_COLORS.gradientHeader }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/nasaq">
                <span className="text-2xl font-bold text-white tracking-tight">نَسق</span>
              </Link>
              <div className="h-6 w-px bg-white/30" />
              <div>
                <h1 className="font-bold text-white text-lg">
                  {currentFacility?.name || 'منشأتي'}
                </h1>
                <p className="text-sm text-white/80">مرحباً، {user?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/vendor/notifications">
                <div className="relative w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm hover:bg-white/30 transition-colors">
                  <Bell className="w-5 h-5 text-white" />
                  {unreadCount > 0 && (
                    <span 
                      className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-white text-xs font-bold flex items-center justify-center shadow-lg"
                      style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)' }}
                    >
                      {toArabicNumber(unreadCount > 9 ? 9 : unreadCount)}{unreadCount > 9 ? '+' : ''}
                    </span>
                  )}
                </div>
              </Link>
              <Link href="/vendor/profile">
                <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm hover:bg-white/30 transition-colors">
                  <User className="w-5 h-5 text-white" />
                </div>
              </Link>
            </div>
          </div>
        </div>
        
        {/* شريط الترحيب */}
        <div 
          className="px-5 py-3 flex items-center gap-2"
          style={{ background: NASAQ_COLORS.bgViolet }}
        >
          <Sparkles className="w-4 h-4" style={{ color: NASAQ_COLORS.violet }} />
          <span className="text-sm" style={{ color: NASAQ_COLORS.textSecondary }}>أهلاً بك في نسق - نظام إدارة أعمالك المتكامل</span>
        </div>
      </header>

      <main className="px-5 py-6 space-y-6">
        {/* حالة السوق */}
        <section>
          <MarketplaceStatusCard />
        </section>

        {/* الإحصائيات بتدرجات متنوعة */}
        <section>
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-1 h-6 rounded-full" style={{ background: NASAQ_COLORS.gradient }} />
            نظرة عامة
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <StatCard 
              title="الحجوزات" 
              value={stats?.totalBookings || 0} 
              subtitle={stats?.pendingBookings ? `${toArabicNumber(stats.pendingBookings)} معلق` : undefined}
              icon={Calendar} 
              gradientIndex={0}
              isLoading={statsLoading}
            />
            <StatCard 
              title="الإيرادات" 
              value={`${toArabicNumber(stats?.totalRevenue || 0)} ر.س`} 
              subtitle="هذا الشهر"
              icon={DollarSign} 
              gradientIndex={1}
              isLoading={statsLoading}
            />
            <StatCard 
              title="التقييم" 
              value={toArabicNumber(stats?.averageRating || 0)} 
              subtitle="من ٥"
              icon={Star} 
              gradientIndex={2}
              isLoading={statsLoading}
            />
            <StatCard 
              title="العملاء" 
              value={stats?.totalCustomers || 0} 
              subtitle="إجمالي"
              icon={Users} 
              gradientIndex={3}
              isLoading={statsLoading}
            />
          </div>
        </section>

        {/* رسم بياني بألوان متدرجة */}
        <section 
          className="rounded-2xl p-5 shadow-sm border border-white/50"
          style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)' }}
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-violet-500" />
              أداء الأسبوع
            </h3>
            <Link href="/vendor/reports">
              <span 
                className="text-sm font-medium px-3 py-1 rounded-full"
                style={{ background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)', color: NASAQ_COLORS.violet }}
              >
                التفاصيل
              </span>
            </Link>
          </div>
          <div className="flex items-end justify-between h-36 gap-3">
            {(chartData || Array(7).fill({ revenue: 0 })).map((day, i) => {
              const height = maxRevenue > 0 ? (day.revenue / maxRevenue) * 100 : 10;
              const isToday = i === new Date().getDay();
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <div 
                    className={`w-full rounded-xl transition-all duration-500 ${isToday ? 'shadow-lg' : ''}`}
                    style={{ 
                      height: `${Math.max(height, 15)}%`,
                      background: chartColors[i],
                      opacity: isToday ? 1 : 0.7
                    }}
                  />
                  <span className={`text-xs ${isToday ? 'font-bold text-violet-600' : 'text-gray-400'}`}>
                    {chartDays[i]}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* الحجوزات الأخيرة */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              <span className="w-1 h-6 rounded-full" style={{ background: 'linear-gradient(180deg, #8B5CF6 0%, #6366F1 100%)' }} />
              آخر الحجوزات
            </h3>
            <Link href="/vendor/bookings">
              <span 
                className="text-sm font-medium px-3 py-1 rounded-full"
                style={{ background: 'linear-gradient(135deg, #8B5CF615 0%, #6366F115 100%)', color: "var(--souq-primary-light)" }}
              >
                عرض الكل
              </span>
            </Link>
          </div>
          
          {bookingsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-2xl p-4 shadow-sm animate-pulse border border-gray-100">
                  <div className="h-4 bg-gray-200 rounded-lg w-1/2 mb-2" />
                  <div className="h-3 bg-gray-200 rounded-lg w-1/3" />
                </div>
              ))}
            </div>
          ) : recentBookings.length > 0 ? (
            <div className="space-y-3">
              {recentBookings.map((booking: any) => (
                <BookingCard key={booking.id} booking={booking} />
              ))}
            </div>
          ) : (
            <div 
              className="rounded-2xl p-8 text-center shadow-sm border border-white/50"
              style={{ background: 'linear-gradient(135deg, #8B5CF608 0%, #6366F108 100%)' }}
            >
              <Calendar className="w-14 h-14 text-violet-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">لا توجد حجوزات</p>
              <Link href="/vendor/add">
                <button 
                  className="px-6 py-3 text-white rounded-xl text-sm font-bold shadow-lg hover:shadow-xl transition-all"
                  style={{ background: NASAQ_COLORS.gradient }}
                >
                  أضف خدمتك الأولى
                </button>
              </Link>
            </div>
          )}
        </section>

        {/* إجراءات سريعة بتدرجات متنوعة */}
        <section>
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-1 h-6 rounded-full" style={{ background: 'linear-gradient(180deg, #4facfe 0%, #00f2fe 100%)' }} />
            إجراءات سريعة
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {[
              { href: "/vendor/add", icon: Plus, label: "إضافة خدمة", gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" },
              { href: "/vendor/customers", icon: Users, label: "العملاء", gradient: "linear-gradient(135deg, #A78BFA 0%, #818CF8 100%)" },
              { href: "/vendor/reports", icon: TrendingUp, label: "التقارير", gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)" },
              { href: "/vendor/settings", icon: Package, label: "الإعدادات", gradient: "linear-gradient(135deg, #10B981 0%, #34D399 100%)" },
            ].map((action, i) => (
              <Link key={i} href={action.href}>
                <div className="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-4 hover:shadow-lg transition-all border border-gray-100/50 hover:border-violet-200 group">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform"
                    style={{ background: action.gradient }}
                  >
                    <action.icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-bold text-gray-800">{action.label}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
