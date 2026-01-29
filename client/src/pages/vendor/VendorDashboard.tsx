import { Link, useLocation, Redirect } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  Bell, User, TrendingUp, DollarSign, Star,
  ArrowUp, ArrowDown, Clock, CheckCircle2,
  Package, ChevronLeft, Loader2
} from "lucide-react";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { MarketplaceStatusCard } from "@/components/vendor/MarketplaceStatusCard";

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
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50 safe-area-bottom">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const isActive = location === item.path || 
            (item.path !== "/vendor" && location.startsWith(item.path));
          const Icon = item.icon;
          
          if (item.isMain) {
            return (
              <Link key={item.path} href={item.path}>
                <div className="flex flex-col items-center -mt-6">
                  <div className="w-14 h-14 rounded-full bg-[#8B1538] flex items-center justify-center shadow-lg">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-xs text-[#8B1538] font-medium mt-1">{item.label}</span>
                </div>
              </Link>
            );
          }
          
          return (
            <Link key={item.path} href={item.path}>
              <div className="flex flex-col items-center py-2 px-4">
                <Icon className={`w-6 h-6 ${isActive ? 'text-[#8B1538]' : 'text-gray-400'}`} />
                <span className={`text-xs mt-1 ${isActive ? 'text-[#8B1538] font-medium' : 'text-gray-400'}`}>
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
  color,
  isLoading = false
}: { 
  title: string; 
  value: string | number; 
  change?: number; 
  icon: any; 
  color: string;
  isLoading?: boolean;
}) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-1 text-xs ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {change >= 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
            <span>{toArabicNumber(Math.abs(change))}٪</span>
          </div>
        )}
      </div>
      {isLoading ? (
        <div className="h-8 bg-gray-100 rounded animate-pulse mb-1" />
      ) : (
        <div className="text-2xl font-bold text-[#1A1A1A] mb-1">
          {typeof value === 'number' ? toArabicNumber(value) : value}
        </div>
      )}
      <div className="text-sm text-gray-500">{title}</div>
    </div>
  );
}

// مكون بطاقة الحجز
function BookingCard({ booking }: { booking: any }) {
  const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-blue-100 text-blue-700',
    in_progress: 'bg-purple-100 text-purple-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };
  
  const statusLabels: Record<string, string> = {
    pending: 'جديد',
    confirmed: 'مؤكد',
    in_progress: 'قيد التنفيذ',
    completed: 'مكتمل',
    cancelled: 'ملغي',
  };

  // تنسيق التاريخ
  const formatDate = (dateValue: any) => {
    if (!dateValue) return '';
    const date = new Date(typeof dateValue === 'number' ? dateValue : dateValue);
    return date.toLocaleDateString('ar-SA', { day: 'numeric', month: 'long' });
  };
  
  return (
    <Link href={`/vendor/bookings/${booking.id}`}>
      <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h4 className="font-bold text-[#1A1A1A]">{booking.serviceName}</h4>
            <p className="text-sm text-gray-500">{booking.customerName}</p>
          </div>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[booking.status] || 'bg-gray-100 text-gray-700'}`}>
            {statusLabels[booking.status] || booking.status}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1 text-gray-500">
            <Clock className="w-4 h-4" />
            <span>{formatDate(booking.startDate || booking.createdAt)}</span>
          </div>
          <div className="font-bold text-[#8B1538]">
            {toArabicNumber(parseFloat(booking.totalPrice || '0'))} ر.س
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function VendorDashboard() {
  const { user, loading } = useAuth();
  
  // جميع الـ hooks يجب أن تكون قبل أي return
  const { data: myFacilities } = trpc.facilities.getMyFacilities.useQuery(undefined, {
    enabled: !!user && user.role === 'provider'
  });
  
  // جلب الإحصائيات الحقيقية
  const { data: stats, isLoading: statsLoading } = trpc.vendor.getStats.useQuery({
    period: "month"
  }, {
    enabled: !!user && user.role === 'provider'
  });
  
  // جلب الحجوزات الأخيرة
  const { data: bookingsData, isLoading: bookingsLoading } = trpc.vendor.getBookings.useQuery({
    status: "all",
    limit: 5,
    page: 1
  }, {
    enabled: !!user && user.role === 'provider'
  });

  // جلب الإشعارات
  const { data: notificationsData } = trpc.vendor.getNotifications.useQuery({
    unreadOnly: true,
    limit: 10
  }, {
    enabled: !!user && user.role === 'provider'
  });

  // جلب بيانات الرسم البياني
  const { data: chartData } = trpc.vendor.getRevenueChart.useQuery({
    period: "week"
  }, {
    enabled: !!user && user.role === 'provider'
  });

  // حماية المسار - التوجيه لصفحة الدخول إذا لم يكن المستخدم مورد
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
        <Loader2 className="h-8 w-8 animate-spin text-[#8B1538]" />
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

  // حساب أعلى قيمة للرسم البياني
  const maxRevenue = chartData ? Math.max(...chartData.map(d => d.revenue), 1) : 1;
  const chartDays = chartData?.map(d => {
    const date = new Date(d.date);
    const dayNames = ['أ', 'ا', 'ث', 'أ', 'خ', 'ج', 'س'];
    return dayNames[date.getDay()];
  }) || ['س', 'أ', 'ث', 'أ', 'خ', 'ج', 'س'];

  return (
    <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
      {/* Header */}
      <header className="bg-white sticky top-0 z-40 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#8B1538] flex items-center justify-center">
                <span className="text-white font-bold">
                  {currentFacility?.name?.charAt(0) || user?.name?.charAt(0) || 'م'}
                </span>
              </div>
              <div>
                <h1 className="font-bold text-[#1A1A1A]">
                  {currentFacility?.name || 'منشأتي'}
                </h1>
                <p className="text-xs text-gray-500">مرحباً، {user?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/vendor/notifications">
                <div className="relative w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-gray-600" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#8B1538] rounded-full text-white text-xs flex items-center justify-center">
                      {toArabicNumber(unreadCount > 9 ? 9 : unreadCount)}{unreadCount > 9 ? '+' : ''}
                    </span>
                  )}
                </div>
              </Link>
              <Link href="/vendor/profile">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                  <User className="w-5 h-5 text-gray-600" />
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
          <h2 className="text-lg font-bold text-[#1A1A1A] mb-4">نظرة عامة</h2>
          <div className="grid grid-cols-2 gap-4">
            <StatCard 
              title="إجمالي الحجوزات" 
              value={stats?.totalBookings || 0} 
              change={stats?.bookingsGrowth}
              icon={Calendar} 
              color="bg-[#8B1538]"
              isLoading={statsLoading}
            />
            <StatCard 
              title="الإيرادات الشهرية" 
              value={`${toArabicNumber(stats?.totalRevenue || 0)} ر.س`} 
              change={stats?.revenueGrowth}
              icon={DollarSign} 
              color="bg-[#8B1538]/80"
              isLoading={statsLoading}
            />
            <StatCard 
              title="متوسط التقييم" 
              value={toArabicNumber(stats?.averageRating || 0)} 
              icon={Star} 
              color="bg-[#8B1538]/60"
              isLoading={statsLoading}
            />
            <StatCard 
              title="حجوزات معلقة" 
              value={stats?.pendingBookings || 0} 
              icon={Clock} 
              color="bg-[#8B1538]/40"
              isLoading={statsLoading}
            />
          </div>
        </section>

        {/* رسم بياني */}
        <section className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[#1A1A1A]">أداء الأسبوع</h3>
            <Link href="/vendor/reports">
              <span className="text-sm text-[#8B1538]">عرض التفاصيل</span>
            </Link>
          </div>
          <div className="flex items-end justify-between h-32 gap-2">
            {(chartData || Array(7).fill({ revenue: 0 })).map((day, i) => {
              const height = maxRevenue > 0 ? (day.revenue / maxRevenue) * 100 : 10;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <div 
                    className="w-full bg-[#8B1538]/20 rounded-t-lg transition-all duration-300"
                    style={{ height: `${Math.max(height, 10)}%` }}
                  >
                    <div 
                      className="w-full bg-[#8B1538] rounded-t-lg"
                      style={{ height: '100%' }}
                    />
                  </div>
                  <span className="text-xs text-gray-500">{chartDays[i]}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* الحجوزات الأخيرة */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[#1A1A1A]">الحجوزات الأخيرة</h3>
            <Link href="/vendor/bookings">
              <span className="text-sm text-[#8B1538]">عرض الكل</span>
            </Link>
          </div>
          
          {bookingsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-xl p-4 shadow-sm animate-pulse">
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
            <div className="bg-white rounded-xl p-8 text-center shadow-sm">
              <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">لا توجد حجوزات حتى الآن</p>
              <Link href="/vendor/add">
                <button className="mt-4 px-4 py-2 bg-[#8B1538] text-white rounded-lg text-sm">
                  أضف خدمتك الأولى
                </button>
              </Link>
            </div>
          )}
        </section>

        {/* إجراءات سريعة */}
        <section>
          <h3 className="font-bold text-[#1A1A1A] mb-4">إجراءات سريعة</h3>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/vendor/add">
              <div className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3 hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-lg bg-[#8B1538]/10 flex items-center justify-center">
                  <Plus className="w-5 h-5 text-[#8B1538]" />
                </div>
                <span className="font-medium text-[#1A1A1A]">إضافة خدمة</span>
              </div>
            </Link>
            <Link href="/vendor/customers">
              <div className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3 hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-lg bg-[#8B1538]/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-[#8B1538]" />
                </div>
                <span className="font-medium text-[#1A1A1A]">العملاء</span>
              </div>
            </Link>
            <Link href="/vendor/reports">
              <div className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3 hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-lg bg-[#8B1538]/10 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-[#8B1538]" />
                </div>
                <span className="font-medium text-[#1A1A1A]">التقارير</span>
              </div>
            </Link>
            <Link href="/vendor/settings">
              <div className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-3 hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-lg bg-[#8B1538]/10 flex items-center justify-center">
                  <Package className="w-5 h-5 text-[#8B1538]" />
                </div>
                <span className="font-medium text-[#1A1A1A]">الإعدادات</span>
              </div>
            </Link>
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
