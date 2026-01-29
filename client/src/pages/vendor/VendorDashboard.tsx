import { Link, useLocation, Redirect } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import "@/styles/nasaq-theme.css";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  Bell, User, TrendingUp, DollarSign, Star,
  ArrowUp, ArrowDown, Clock, CheckCircle2,
  Package, ChevronLeft, Loader2
} from "lucide-react";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { MarketplaceStatusCard } from "@/components/vendor/MarketplaceStatusCard";

// ألوان الهوية الجديدة
const NASAQ_COLORS = {
  coral: "#FF5F6D",
  violet: "#7B61FF",
  fuchsia: "#C471ED",
  gradient: "linear-gradient(135deg, #FF5F6D 0%, #C471ED 50%, #7B61FF 100%)",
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
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50 safe-area-bottom shadow-lg">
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
                    className="w-14 h-14 rounded-full flex items-center justify-center shadow-lg"
                    style={{ background: NASAQ_COLORS.gradient }}
                  >
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-xs font-medium mt-1" style={{ color: NASAQ_COLORS.violet }}>{item.label}</span>
                </div>
              </Link>
            );
          }
          
          return (
            <Link key={item.path} href={item.path}>
              <div className="flex flex-col items-center py-2 px-4">
                <Icon className={`w-6 h-6 ${isActive ? '' : 'text-gray-400'}`} style={isActive ? { color: NASAQ_COLORS.violet } : {}} />
                <span className={`text-xs mt-1 ${isActive ? 'font-medium' : 'text-gray-400'}`} style={isActive ? { color: NASAQ_COLORS.violet } : {}}>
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

// مكون بطاقة الإحصائية
function StatCard({ 
  title, 
  value, 
  change, 
  icon: Icon, 
  colorIndex = 0,
  isLoading = false
}: { 
  title: string; 
  value: string | number; 
  change?: number; 
  icon: any; 
  colorIndex?: number;
  isLoading?: boolean;
}) {
  const colors = [
    { bg: "linear-gradient(135deg, #FF5F6D20 0%, #FF5F6D10 100%)", icon: "#FF5F6D", border: "#FF5F6D20" },
    { bg: "linear-gradient(135deg, #7B61FF20 0%, #7B61FF10 100%)", icon: "#7B61FF", border: "#7B61FF20" },
    { bg: "linear-gradient(135deg, #C471ED20 0%, #C471ED10 100%)", icon: "#C471ED", border: "#C471ED20" },
    { bg: "linear-gradient(135deg, #F59E0B20 0%, #F59E0B10 100%)", icon: "#F59E0B", border: "#F59E0B20" },
  ];
  const color = colors[colorIndex % colors.length];
  
  return (
    <div 
      className="rounded-2xl p-4 border transition-all hover:shadow-md"
      style={{ background: color.bg, borderColor: color.border }}
    >
      <div className="flex items-start justify-between mb-3">
        <div 
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: `${color.icon}20` }}
        >
          <Icon className="w-5 h-5" style={{ color: color.icon }} />
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-1 text-xs ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {change >= 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
            <span>{toArabicNumber(Math.abs(change))}٪</span>
          </div>
        )}
      </div>
      {isLoading ? (
        <div className="h-8 bg-white/50 rounded animate-pulse mb-1" />
      ) : (
        <div className="text-2xl font-bold text-gray-800 mb-1">
          {typeof value === 'number' ? toArabicNumber(value) : value}
        </div>
      )}
      <div className="text-sm text-gray-600">{title}</div>
    </div>
  );
}

// مكون بطاقة الحجز
function BookingCard({ booking }: { booking: any }) {
  const statusColors: Record<string, { bg: string; text: string }> = {
    pending: { bg: '#F59E0B20', text: '#B45309' },
    confirmed: { bg: '#7B61FF20', text: '#5B41DF' },
    in_progress: { bg: '#C471ED20', text: '#9B51CD' },
    completed: { bg: '#10B98120', text: '#059669' },
    cancelled: { bg: '#EF444420', text: '#DC2626' },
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
  
  const statusStyle = statusColors[booking.status] || { bg: '#E5E7EB', text: '#374151' };
  
  return (
    <Link href={`/vendor/bookings/${booking.id}`}>
      <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all border border-gray-100">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h4 className="font-bold text-gray-800">{booking.serviceName}</h4>
            <p className="text-sm text-gray-500">{booking.customerName}</p>
          </div>
          <span 
            className="px-3 py-1 rounded-full text-xs font-medium"
            style={{ background: statusStyle.bg, color: statusStyle.text }}
          >
            {statusLabels[booking.status] || booking.status}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1 text-gray-500">
            <Clock className="w-4 h-4" />
            <span>{formatDate(booking.startDate || booking.createdAt)}</span>
          </div>
          <div className="font-bold" style={{ color: NASAQ_COLORS.violet }}>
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
      <div className="min-h-screen flex items-center justify-center bg-[#FAFBFC]">
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: NASAQ_COLORS.violet }} />
      </div>
    );
  }

  if (!user || user.role !== 'provider') {
    return <Redirect to="/vendor/login" />;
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

  return (
    <div className="min-h-screen bg-[#FAFBFC] pb-24" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-40 shadow-sm" style={{ background: NASAQ_COLORS.gradient }}>
        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src="/nasaq-logo.png" alt="نسق" className="w-11 h-11 rounded-xl bg-white/20 p-0.5" />
              <div>
                <h1 className="font-bold text-white">
                  {currentFacility?.name || 'منشأتي'}
                </h1>
                <p className="text-xs text-white/80">مرحباً، {user?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/vendor/notifications">
                <div className="relative w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <Bell className="w-5 h-5 text-white" />
                  {unreadCount > 0 && (
                    <span 
                      className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-white text-xs flex items-center justify-center"
                      style={{ background: NASAQ_COLORS.coral }}
                    >
                      {toArabicNumber(unreadCount > 9 ? 9 : unreadCount)}{unreadCount > 9 ? '+' : ''}
                    </span>
                  )}
                </div>
              </Link>
              <Link href="/vendor/profile">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <User className="w-5 h-5 text-white" />
                </div>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="px-5 py-6 space-y-6">
        {/* حالة السوق */}
        <section>
          <MarketplaceStatusCard />
        </section>

        {/* الإحصائيات */}
        <section>
          <h2 className="text-lg font-bold text-gray-800 mb-4">نظرة عامة</h2>
          <div className="grid grid-cols-2 gap-4">
            <StatCard 
              title="إجمالي الحجوزات" 
              value={stats?.totalBookings || 0} 
              change={stats?.bookingsGrowth}
              icon={Calendar} 
              colorIndex={0}
              isLoading={statsLoading}
            />
            <StatCard 
              title="الإيرادات الشهرية" 
              value={`${toArabicNumber(stats?.totalRevenue || 0)} ر.س`} 
              change={stats?.revenueGrowth}
              icon={DollarSign} 
              colorIndex={1}
              isLoading={statsLoading}
            />
            <StatCard 
              title="متوسط التقييم" 
              value={toArabicNumber(stats?.averageRating || 0)} 
              icon={Star} 
              colorIndex={2}
              isLoading={statsLoading}
            />
            <StatCard 
              title="حجوزات معلقة" 
              value={stats?.pendingBookings || 0} 
              icon={Clock} 
              colorIndex={3}
              isLoading={statsLoading}
            />
          </div>
        </section>

        {/* رسم بياني */}
        <section className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-800">أداء الأسبوع</h3>
            <Link href="/vendor/reports">
              <span className="text-sm" style={{ color: NASAQ_COLORS.violet }}>عرض التفاصيل</span>
            </Link>
          </div>
          <div className="flex items-end justify-between h-32 gap-2">
            {(chartData || Array(7).fill({ revenue: 0 })).map((day, i) => {
              const height = maxRevenue > 0 ? (day.revenue / maxRevenue) * 100 : 10;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <div 
                    className="w-full rounded-t-lg transition-all duration-300"
                    style={{ 
                      height: `${Math.max(height, 10)}%`,
                      background: NASAQ_COLORS.gradient
                    }}
                  />
                  <span className="text-xs text-gray-500">{chartDays[i]}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* الحجوزات الأخيرة */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-800">الحجوزات الأخيرة</h3>
            <Link href="/vendor/bookings">
              <span className="text-sm" style={{ color: NASAQ_COLORS.violet }}>عرض الكل</span>
            </Link>
          </div>
          
          {bookingsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-xl p-4 shadow-sm animate-pulse border border-gray-100">
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-2" />
                  <div className="h-3 bg-gray-200 rounded w-1/3" />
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
            <div className="bg-white rounded-xl p-8 text-center shadow-sm border border-gray-100">
              <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">لا توجد حجوزات حتى الآن</p>
              <Link href="/vendor/add">
                <button 
                  className="mt-4 px-4 py-2 text-white rounded-lg text-sm"
                  style={{ background: NASAQ_COLORS.gradient }}
                >
                  أضف خدمتك الأولى
                </button>
              </Link>
            </div>
          )}
        </section>

        {/* إجراءات سريعة */}
        <section>
          <h3 className="font-bold text-gray-800 mb-4">إجراءات سريعة</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { href: "/vendor/add", icon: Plus, label: "إضافة خدمة", color: NASAQ_COLORS.coral },
              { href: "/vendor/customers", icon: Users, label: "العملاء", color: NASAQ_COLORS.violet },
              { href: "/vendor/reports", icon: TrendingUp, label: "التقارير", color: NASAQ_COLORS.fuchsia },
              { href: "/vendor/settings", icon: Package, label: "الإعدادات", color: "#F59E0B" },
            ].map((action, i) => (
              <Link key={i} href={action.href}>
                <div className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3 hover:shadow-md transition-all border border-gray-100">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ background: `${action.color}15` }}
                  >
                    <action.icon className="w-5 h-5" style={{ color: action.color }} />
                  </div>
                  <span className="font-medium text-gray-800">{action.label}</span>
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
