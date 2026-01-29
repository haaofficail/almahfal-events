import { Link, useLocation, Redirect } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  Bell, TrendingUp, DollarSign, Star,
  ArrowUp, ArrowDown, Clock, CheckCircle2,
  Package, Loader2, ChevronLeft, Sparkles,
  Wallet, FileText, Settings, BarChart3,
  CalendarCheck, UserPlus, Gift, Zap
} from "lucide-react";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { MarketplaceStatusCard } from "@/components/vendor/MarketplaceStatusCard";
import { useState } from "react";

// مكون التنقل السفلي المحسن
function BottomNav() {
  const [location] = useLocation();
  
  const navItems = [
    { path: "/vendor", icon: Home, label: "الرئيسية" },
    { path: "/vendor/customers", icon: Users, label: "العملاء" },
    { path: "/vendor/add", icon: Plus, label: "جديد", isMain: true },
    { path: "/vendor/bookings", icon: Calendar, label: "الحجوزات" },
    { path: "/vendor/more", icon: MoreHorizontal, label: "المزيد" },
  ];
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-gray-100/50 z-50 safe-area-bottom">
      <div className="flex items-center justify-around py-2 px-2">
        {navItems.map((item) => {
          const isActive = location === item.path || 
            (item.path !== "/vendor" && location.startsWith(item.path));
          const Icon = item.icon;
          
          if (item.isMain) {
            return (
              <Link key={item.path} href={item.path}>
                <div className="flex flex-col items-center -mt-8">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF5F6D] via-[#C471ED] to-[#7B61FF] flex items-center justify-center shadow-xl shadow-[#7B61FF]/30 rotate-45">
                    <Icon className="w-7 h-7 text-white -rotate-45" />
                  </div>
                  <span className="text-xs text-[#7B61FF] font-bold mt-2">{item.label}</span>
                </div>
              </Link>
            );
          }
          
          return (
            <Link key={item.path} href={item.path}>
              <div className={`flex flex-col items-center py-2 px-5 rounded-xl transition-all ${isActive ? 'bg-[#7B61FF]/5' : ''}`}>
                <Icon className={`w-6 h-6 transition-colors ${isActive ? 'text-[#7B61FF]' : 'text-gray-400'}`} />
                <span className={`text-xs mt-1 transition-colors ${isActive ? 'text-[#7B61FF] font-semibold' : 'text-gray-400'}`}>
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

// مكون بطاقة الإحصائية الفاخرة
function LuxuryStatCard({ 
  title, 
  value, 
  subtitle,
  change, 
  icon: Icon, 
  gradient,
  isLoading = false
}: { 
  title: string; 
  value: string | number; 
  subtitle?: string;
  change?: number; 
  icon: any; 
  gradient: string;
  isLoading?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden rounded-3xl p-5 ${gradient} text-white shadow-lg`}>
      {/* خلفية زخرفية */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-full -translate-x-16 -translate-y-16" />
      <div className="absolute bottom-0 right-0 w-24 h-24 bg-white/5 rounded-full translate-x-12 translate-y-12" />
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
            <Icon className="w-6 h-6 text-white" />
          </div>
          {change !== undefined && (
            <div className={`flex items-center gap-1 text-sm px-2 py-1 rounded-full ${change >= 0 ? 'bg-green-400/20 text-green-100' : 'bg-red-400/20 text-red-100'}`}>
              {change >= 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
              <span>{toArabicNumber(Math.abs(change))}٪</span>
            </div>
          )}
        </div>
        
        {isLoading ? (
          <div className="h-10 bg-white/20 rounded-lg animate-pulse mb-2" />
        ) : (
          <div className="text-3xl font-black mb-1">
            {typeof value === 'number' ? toArabicNumber(value) : value}
          </div>
        )}
        <div className="text-white/80 font-medium">{title}</div>
        {subtitle && <div className="text-white/60 text-sm mt-1">{subtitle}</div>}
      </div>
    </div>
  );
}

// مكون بطاقة الحجز المحسنة
function EnhancedBookingCard({ booking }: { booking: any }) {
  const statusConfig: Record<string, { bg: string; text: string; icon: any; label: string }> = {
    pending: { bg: 'bg-amber-50', text: 'text-amber-600', icon: Clock, label: 'جديد' },
    confirmed: { bg: 'bg-blue-50', text: 'text-blue-600', icon: CheckCircle2, label: 'مؤكد' },
    in_progress: { bg: 'bg-purple-50', text: 'text-purple-600', icon: Zap, label: 'قيد التنفيذ' },
    completed: { bg: 'bg-green-50', text: 'text-green-600', icon: CheckCircle2, label: 'مكتمل' },
    cancelled: { bg: 'bg-red-50', text: 'text-red-600', icon: Clock, label: 'ملغي' },
  };
  
  const status = statusConfig[booking.status] || statusConfig.pending;
  const StatusIcon = status.icon;

  const formatDate = (dateValue: any) => {
    if (!dateValue) return '';
    const date = new Date(typeof dateValue === 'number' ? dateValue : dateValue);
    return date.toLocaleDateString('ar-SA', { day: 'numeric', month: 'long' });
  };
  
  return (
    <Link href={`/vendor/bookings/${booking.id}`}>
      <div className="group bg-white rounded-2xl p-4 shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-50 hover:border-[#7B61FF]/20">
        <div className="flex items-center gap-4">
          {/* أيقونة الحالة */}
          <div className={`w-14 h-14 rounded-2xl ${status.bg} flex items-center justify-center flex-shrink-0`}>
            <StatusIcon className={`w-6 h-6 ${status.text}`} />
          </div>
          
          {/* المحتوى */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h4 className="font-bold text-[#1A1A1A] truncate">{booking.serviceName}</h4>
                <p className="text-sm text-gray-500 truncate">{booking.customerName}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${status.bg} ${status.text} flex-shrink-0`}>
                {status.label}
              </span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-1 text-sm text-gray-400">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(booking.startDate || booking.createdAt)}</span>
              </div>
              <div className="font-bold text-[#7B61FF] text-lg">
                {toArabicNumber(parseFloat(booking.totalPrice || '0'))} <span className="text-xs font-normal">ر.س</span>
              </div>
            </div>
          </div>
          
          {/* سهم */}
          <ChevronLeft className="w-5 h-5 text-gray-300 group-hover:text-[#7B61FF] transition-colors flex-shrink-0" />
        </div>
      </div>
    </Link>
  );
}

// مكون الإجراء السريع
function QuickAction({ href, icon: Icon, label, description, color }: { 
  href: string; 
  icon: any; 
  label: string; 
  description: string;
  color: string;
}) {
  return (
    <Link href={href}>
      <div className="group bg-white rounded-2xl p-4 shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-50 hover:border-[#7B61FF]/20">
        <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <h4 className="font-bold text-[#1A1A1A] mb-1">{label}</h4>
        <p className="text-xs text-gray-500">{description}</p>
      </div>
    </Link>
  );
}

export default function VendorDashboardNew() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'bookings' | 'quick'>('overview');
  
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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#FAFAFA] to-[#F0F0F0]">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF5F6D] via-[#C471ED] to-[#7B61FF] flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <p className="text-gray-500">جاري التحميل...</p>
        </div>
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
    <div className="min-h-screen bg-gradient-to-br from-[#FAFAFA] via-white to-[#F5F5F5] pb-28" dir="rtl">
      {/* Header الفاخر */}
      <header className="relative overflow-hidden">
        {/* خلفية متدرجة */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#7B61FF] via-[#6B1030] to-[#3B21BF]" />
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.05) 0%, transparent 50%)' }} />
        
        <div className="relative z-10 px-5 pt-6 pb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center border border-white/30">
                <span className="text-white font-black text-xl">
                  {currentFacility?.name?.charAt(0) || user?.name?.charAt(0) || 'ن'}
                </span>
              </div>
              <div>
                <h1 className="font-black text-white text-xl">
                  {currentFacility?.name || 'منشأتي'}
                </h1>
                <p className="text-white/70 text-sm">أهلاً {user?.name?.split(' ')[0]} 👋</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/vendor/notifications">
                <div className="relative w-12 h-12 rounded-xl bg-white/10 backdrop-blur flex items-center justify-center border border-white/20 hover:bg-white/20 transition-colors">
                  <Bell className="w-5 h-5 text-white" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-amber-400 rounded-full text-[#1A1A1A] text-xs font-bold flex items-center justify-center">
                      {toArabicNumber(unreadCount > 9 ? 9 : unreadCount)}{unreadCount > 9 ? '+' : ''}
                    </span>
                  )}
                </div>
              </Link>
            </div>
          </div>
          
          {/* شريط التبويبات */}
          <div className="flex gap-2 bg-white/10 backdrop-blur rounded-2xl p-1">
            {[
              { id: 'overview', label: 'نظرة عامة', icon: BarChart3 },
              { id: 'bookings', label: 'الحجوزات', icon: Calendar },
              { id: 'quick', label: 'إجراءات', icon: Zap },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === tab.id 
                    ? 'bg-white text-[#7B61FF] shadow-lg' 
                    : 'text-white/70 hover:text-white hover:bg-white/10'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="px-5 py-6 space-y-6 -mt-2">
        {/* حالة السوق */}
        <MarketplaceStatusCard />

        {activeTab === 'overview' && (
          <>
            {/* الإحصائيات الفاخرة */}
            <section className="grid grid-cols-2 gap-4">
              <LuxuryStatCard 
                title="الحجوزات" 
                value={stats?.totalBookings || 0} 
                subtitle="هذا الشهر"
                change={stats?.bookingsGrowth}
                icon={CalendarCheck} 
                gradient="bg-gradient-to-br from-[#FF5F6D] via-[#C471ED] to-[#7B61FF]"
                isLoading={statsLoading}
              />
              <LuxuryStatCard 
                title="الإيرادات" 
                value={`${toArabicNumber(stats?.totalRevenue || 0)}`} 
                subtitle="ريال سعودي"
                change={stats?.revenueGrowth}
                icon={Wallet} 
                gradient="bg-gradient-to-br from-emerald-500 to-emerald-700"
                isLoading={statsLoading}
              />
            </section>

            {/* بطاقات صغيرة */}
            <section className="grid grid-cols-3 gap-3">
              <div className="bg-white rounded-2xl p-4 text-center shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center mx-auto mb-2">
                  <Star className="w-5 h-5 text-amber-500" />
                </div>
                <div className="text-xl font-black text-[#1A1A1A]">{toArabicNumber(stats?.averageRating || 0)}</div>
                <div className="text-xs text-gray-500">التقييم</div>
              </div>
              <div className="bg-white rounded-2xl p-4 text-center shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mx-auto mb-2">
                  <Clock className="w-5 h-5 text-blue-500" />
                </div>
                <div className="text-xl font-black text-[#1A1A1A]">{toArabicNumber(stats?.pendingBookings || 0)}</div>
                <div className="text-xs text-gray-500">معلق</div>
              </div>
              <div className="bg-white rounded-2xl p-4 text-center shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center mx-auto mb-2">
                  <Users className="w-5 h-5 text-green-500" />
                </div>
                <div className="text-xl font-black text-[#1A1A1A]">{toArabicNumber(stats?.totalCustomers || 0)}</div>
                <div className="text-xs text-gray-500">عميل</div>
              </div>
            </section>

            {/* رسم بياني محسن */}
            <section className="bg-white rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-bold text-[#1A1A1A] text-lg">أداء الأسبوع</h3>
                  <p className="text-sm text-gray-500">إيرادات آخر 7 أيام</p>
                </div>
                <Link href="/vendor/reports">
                  <span className="text-sm text-[#7B61FF] font-semibold flex items-center gap-1">
                    التفاصيل <ChevronLeft className="w-4 h-4" />
                  </span>
                </Link>
              </div>
              <div className="flex items-end justify-between h-36 gap-3">
                {(chartData || Array(7).fill({ revenue: 0 })).map((day, i) => {
                  const height = maxRevenue > 0 ? (day.revenue / maxRevenue) * 100 : 10;
                  const isToday = i === (chartData?.length || 7) - 1;
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-2">
                      <div 
                        className={`w-full rounded-xl transition-all duration-500 ${isToday ? 'bg-gradient-to-t from-[#7B61FF] to-[#B91C4A]' : 'bg-gray-100'}`}
                        style={{ height: `${Math.max(height, 15)}%` }}
                      />
                      <span className={`text-xs font-medium ${isToday ? 'text-[#7B61FF]' : 'text-gray-400'}`}>
                        {chartDays[i]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {activeTab === 'bookings' && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[#1A1A1A] text-lg">الحجوزات الأخيرة</h3>
              <Link href="/vendor/bookings">
                <span className="text-sm text-[#7B61FF] font-semibold flex items-center gap-1">
                  عرض الكل <ChevronLeft className="w-4 h-4" />
                </span>
              </Link>
            </div>
            
            {bookingsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="bg-white rounded-2xl p-4 shadow-sm animate-pulse">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gray-100 rounded-2xl" />
                      <div className="flex-1">
                        <div className="h-4 bg-gray-100 rounded w-1/2 mb-2" />
                        <div className="h-3 bg-gray-100 rounded w-1/3" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : recentBookings.length > 0 ? (
              <div className="space-y-4">
                {recentBookings.map((booking: any) => (
                  <EnhancedBookingCard key={booking.id} booking={booking} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-10 text-center shadow-sm">
                <div className="w-20 h-20 rounded-3xl bg-gray-50 flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-10 h-10 text-gray-300" />
                </div>
                <h4 className="font-bold text-[#1A1A1A] mb-2">لا توجد حجوزات</h4>
                <p className="text-gray-500 text-sm mb-4">ابدأ بإضافة خدماتك لاستقبال الحجوزات</p>
                <Link href="/vendor/add">
                  <button className="px-6 py-3 bg-gradient-to-r from-[#7B61FF] to-[#4B31CF] text-white rounded-xl font-semibold shadow-lg shadow-[#7B61FF]/30">
                    أضف خدمتك الأولى
                  </button>
                </Link>
              </div>
            )}
          </section>
        )}

        {activeTab === 'quick' && (
          <section className="grid grid-cols-2 gap-4">
            <QuickAction 
              href="/vendor/add" 
              icon={Plus} 
              label="إضافة خدمة" 
              description="أضف خدمة جديدة"
              color="bg-gradient-to-br from-[#FF5F6D] via-[#C471ED] to-[#7B61FF]"
            />
            <QuickAction 
              href="/vendor/customers" 
              icon={UserPlus} 
              label="العملاء" 
              description="إدارة قاعدة العملاء"
              color="bg-gradient-to-br from-blue-500 to-blue-700"
            />
            <QuickAction 
              href="/vendor/invoices" 
              icon={FileText} 
              label="الفواتير" 
              description="إنشاء وإدارة الفواتير"
              color="bg-gradient-to-br from-emerald-500 to-emerald-700"
            />
            <QuickAction 
              href="/vendor/offers" 
              icon={Gift} 
              label="العروض" 
              description="إنشاء عروض وخصومات"
              color="bg-gradient-to-br from-amber-500 to-amber-700"
            />
            <QuickAction 
              href="/vendor/reports" 
              icon={BarChart3} 
              label="التقارير" 
              description="تحليلات وإحصائيات"
              color="bg-gradient-to-br from-purple-500 to-purple-700"
            />
            <QuickAction 
              href="/vendor/settings" 
              icon={Settings} 
              label="الإعدادات" 
              description="إعدادات المنشأة"
              color="bg-gradient-to-br from-gray-600 to-gray-800"
            />
          </section>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
