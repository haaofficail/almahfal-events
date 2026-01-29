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
import "@/styles/nasaq-theme.css";

// تحويل الأرقام للعربية
const toArabicNumber = (num: number): string => {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().replace(/\d/g, (d) => arabicDigits[parseInt(d)]);
};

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
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--nasaq-bg)' }}>
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3" style={{ background: 'var(--nasaq-primary)' }}>
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <p style={{ color: 'var(--nasaq-text-muted)' }}>جاري التحميل...</p>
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
    <div className="min-h-screen pb-24" style={{ background: 'var(--nasaq-bg)' }} dir="rtl">
      {/* Header */}
      <header className="px-4 pt-4 pb-3" style={{ background: 'var(--nasaq-surface)' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'var(--nasaq-primary-light)' }}>
              <Store className="w-5 h-5" style={{ color: 'var(--nasaq-primary)' }} />
            </div>
            <div>
              <h1 className="font-bold text-sm" style={{ color: 'var(--nasaq-text)' }}>
                {currentFacility?.name || 'منشأتي'}
              </h1>
              <p className="text-xs" style={{ color: 'var(--nasaq-text-muted)' }}>
                مرحباً {user?.name?.split(' ')[0]}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="w-9 h-9 rounded-lg" style={{ background: 'var(--nasaq-bg)' }}>
              <Bell className="w-4 h-4" style={{ color: 'var(--nasaq-text-muted)' }} />
            </Button>
            <Button variant="ghost" size="icon" className="w-9 h-9 rounded-lg" style={{ background: 'var(--nasaq-bg)' }}>
              <Settings className="w-4 h-4" style={{ color: 'var(--nasaq-text-muted)' }} />
            </Button>
          </div>
        </div>

        {/* التبويبات */}
        <div className="flex gap-1 mt-3 p-1 rounded-lg" style={{ background: 'var(--nasaq-bg)' }}>
          {[
            { id: "overview", label: "نظرة عامة" },
            { id: "bookings", label: "الحجوزات" },
            { id: "quick", label: "إجراءات" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "flex-1 py-2 px-3 rounded-md text-xs font-medium transition-all",
                activeTab === tab.id ? "shadow-sm" : ""
              )}
              style={{
                background: activeTab === tab.id ? 'var(--nasaq-surface)' : 'transparent',
                color: activeTab === tab.id ? 'var(--nasaq-primary)' : 'var(--nasaq-text-muted)',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* المحتوى */}
      <main className="px-4 py-3 space-y-3">
        {activeTab === "overview" && (
          <>
            {/* شبكة الإحصائيات - 2x2 مضغوطة */}
            <div className="grid grid-cols-2 gap-2">
              {/* الحجوزات */}
              <div className="nasaq-card-sm">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-md flex items-center justify-center" style={{ background: 'var(--nasaq-info-light)' }}>
                    <Calendar className="w-3.5 h-3.5" style={{ color: 'var(--nasaq-info)' }} />
                  </div>
                  <span className="text-xs" style={{ color: 'var(--nasaq-text-muted)' }}>الحجوزات</span>
                </div>
                <div className="text-xl font-bold" style={{ color: 'var(--nasaq-text)' }}>
                  {toArabicNumber(todayBookings)}
                </div>
                <div className="text-xs" style={{ color: 'var(--nasaq-text-muted)' }}>
                  {toArabicNumber(pendingBookings)} معلق
                </div>
              </div>

              {/* الإيرادات */}
              <div className="nasaq-card-sm">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md flex items-center justify-center" style={{ background: 'var(--nasaq-success-light)' }}>
                      <CreditCard className="w-3.5 h-3.5" style={{ color: 'var(--nasaq-success)' }} />
                    </div>
                    <span className="text-xs" style={{ color: 'var(--nasaq-text-muted)' }}>الإيرادات</span>
                  </div>
                  <button onClick={() => setShowRevenue(!showRevenue)} className="p-1">
                    {showRevenue ? (
                      <Eye className="w-3.5 h-3.5" style={{ color: 'var(--nasaq-text-muted)' }} />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" style={{ color: 'var(--nasaq-text-muted)' }} />
                    )}
                  </button>
                </div>
                <div className="text-xl font-bold" style={{ color: 'var(--nasaq-text)' }}>
                  {showRevenue ? `${toArabicNumber(monthlyRevenue)} ر.س` : '••••'}
                </div>
                <div className="text-xs" style={{ color: 'var(--nasaq-text-muted)' }}>هذا الشهر</div>
              </div>

              {/* التقييم */}
              <div className="nasaq-card-sm">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-md flex items-center justify-center" style={{ background: 'var(--nasaq-warning-light)' }}>
                    <Star className="w-3.5 h-3.5" style={{ color: 'var(--nasaq-warning)' }} />
                  </div>
                  <span className="text-xs" style={{ color: 'var(--nasaq-text-muted)' }}>التقييم</span>
                </div>
                <div className="text-xl font-bold" style={{ color: 'var(--nasaq-text)' }}>
                  {rating.toFixed(1)}
                </div>
                <div className="text-xs" style={{ color: 'var(--nasaq-text-muted)' }}>من ٥</div>
              </div>

              {/* العملاء */}
              <div className="nasaq-card-sm">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 rounded-md flex items-center justify-center" style={{ background: 'var(--nasaq-primary-light)' }}>
                    <Users className="w-3.5 h-3.5" style={{ color: 'var(--nasaq-primary)' }} />
                  </div>
                  <span className="text-xs" style={{ color: 'var(--nasaq-text-muted)' }}>العملاء</span>
                </div>
                <div className="text-xl font-bold" style={{ color: 'var(--nasaq-text)' }}>
                  {toArabicNumber(totalCustomers)}
                </div>
                <div className="text-xs" style={{ color: 'var(--nasaq-text-muted)' }}>إجمالي</div>
              </div>
            </div>

            {/* الرسم البياني */}
            <div className="nasaq-card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold" style={{ color: 'var(--nasaq-text)' }}>أداء الأسبوع</h3>
                <BarChart3 className="w-4 h-4" style={{ color: 'var(--nasaq-text-muted)' }} />
              </div>
              <div className="flex items-end justify-between gap-1 h-20">
                {(chartData || Array(7).fill({ revenue: 0 })).map((day, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className="w-full rounded-t transition-all"
                      style={{
                        height: `${Math.max((day.revenue / maxRevenue) * 100, 5)}%`,
                        background: i === 6 ? 'var(--nasaq-primary)' : 'var(--nasaq-border)',
                      }}
                    />
                    <span className="text-[10px]" style={{ color: 'var(--nasaq-text-muted)' }}>
                      {chartDays[i]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* آخر الحجوزات */}
            <div className="nasaq-card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold" style={{ color: 'var(--nasaq-text)' }}>آخر الحجوزات</h3>
                <Link href="/vendor/bookings">
                  <span className="text-xs" style={{ color: 'var(--nasaq-primary)' }}>عرض الكل</span>
                </Link>
              </div>
              {bookingsLoading ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="w-5 h-5 animate-spin" style={{ color: 'var(--nasaq-primary)' }} />
                </div>
              ) : recentBookings.length === 0 ? (
                <div className="text-center py-4">
                  <Calendar className="w-8 h-8 mx-auto mb-2" style={{ color: 'var(--nasaq-text-muted)' }} />
                  <p className="text-xs" style={{ color: 'var(--nasaq-text-muted)' }}>لا توجد حجوزات</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {recentBookings.slice(0, 3).map((booking: any) => (
                    <Link key={booking.id} href={`/vendor/bookings/${booking.id}`}>
                      <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="w-8 h-8 rounded-md flex items-center justify-center" style={{ 
                          background: booking.status === 'confirmed' ? 'var(--nasaq-success-light)' : 
                                     booking.status === 'pending' ? 'var(--nasaq-warning-light)' : 
                                     'var(--nasaq-bg)' 
                        }}>
                          {booking.status === 'confirmed' ? (
                            <CheckCircle className="w-4 h-4" style={{ color: 'var(--nasaq-success)' }} />
                          ) : booking.status === 'pending' ? (
                            <Clock className="w-4 h-4" style={{ color: 'var(--nasaq-warning)' }} />
                          ) : (
                            <AlertCircle className="w-4 h-4" style={{ color: 'var(--nasaq-text-muted)' }} />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium truncate" style={{ color: 'var(--nasaq-text)' }}>
                            {booking.serviceName || booking.customerName}
                          </p>
                          <p className="text-[10px]" style={{ color: 'var(--nasaq-text-muted)' }}>
                            {new Date(booking.createdAt).toLocaleDateString('ar-SA')}
                          </p>
                        </div>
                        <div className="text-xs font-bold" style={{ color: 'var(--nasaq-primary)' }}>
                          {toArabicNumber(parseFloat(booking.totalPrice || '0'))} ر.س
                        </div>
                        <ChevronLeft className="w-4 h-4" style={{ color: 'var(--nasaq-text-muted)' }} />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === "bookings" && (
          <div className="nasaq-card">
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--nasaq-text-muted)' }} />
              <h3 className="font-semibold mb-1" style={{ color: 'var(--nasaq-text)' }}>إدارة الحجوزات</h3>
              <p className="text-sm mb-4" style={{ color: 'var(--nasaq-text-muted)' }}>عرض وإدارة جميع حجوزاتك</p>
              <Link href="/vendor/bookings">
                <Button style={{ background: 'var(--nasaq-primary)', color: 'white' }}>
                  عرض الحجوزات
                </Button>
              </Link>
            </div>
          </div>
        )}

        {activeTab === "quick" && (
          <div className="grid grid-cols-2 gap-2">
            {[
              { href: "/vendor/add/service", icon: Package, label: "إضافة خدمة", color: 'var(--nasaq-info)' },
              { href: "/vendor/customers", icon: Users, label: "العملاء", color: 'var(--nasaq-success)' },
              { href: "/vendor/invoices", icon: CreditCard, label: "الفواتير", color: 'var(--nasaq-warning)' },
              { href: "/vendor/reports", icon: BarChart3, label: "التقارير", color: 'var(--nasaq-primary)' },
            ].map((action) => (
              <Link key={action.href} href={action.href}>
                <div className="nasaq-card-sm flex flex-col items-center gap-2 py-4 hover:shadow-md transition-shadow">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${action.color}15` }}>
                    <action.icon className="w-5 h-5" style={{ color: action.color }} />
                  </div>
                  <span className="text-xs font-medium" style={{ color: 'var(--nasaq-text)' }}>{action.label}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      {/* شريط التنقل السفلي */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t" style={{ background: 'var(--nasaq-surface)', borderColor: 'var(--nasaq-border)' }}>
        <div className="flex items-center justify-around py-2 px-2">
          {[
            { path: "/vendor", icon: Home, label: "الرئيسية" },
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
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg" style={{ background: 'var(--nasaq-primary)' }}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-[10px] mt-1 font-medium" style={{ color: 'var(--nasaq-primary)' }}>{item.label}</span>
                  </div>
                </Link>
              );
            }
            
            return (
              <Link key={item.path} href={item.path}>
                <div className="flex flex-col items-center py-1 px-3">
                  <Icon className="w-5 h-5" style={{ color: 'var(--nasaq-text-muted)' }} />
                  <span className="text-[10px] mt-1" style={{ color: 'var(--nasaq-text-muted)' }}>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
