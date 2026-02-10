import { Package, Calendar, Users, CreditCard, Clock, Star, BarChart3, Eye, EyeOff, Loader2, CheckCircle, AlertCircle, Upload } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useLocation, Link } from "wouter";
import { useState } from "react";

const N = {
  p: "var(--nasaq-primary)",
  pd: "var(--nasaq-primary-dark)",
  g: "var(--nasaq-gradient)",
  s: "var(--nasaq-surface)",
  b: "var(--nasaq-border-light)",
  t: "var(--nasaq-text)",
  ts: "var(--nasaq-text-secondary)",
  tm: "var(--nasaq-muted-text)",
  p50: "var(--nasaq-primary-50)",
  sc: "var(--nasaq-shadow-card)",
};

export default function VendorDashboardEnterprise() {
  const [, setLocation] = useLocation();
  const [showRevenue, setShowRevenue] = useState(true);

  const { data: stats, isLoading: statsLoading } = trpc.vendor.getStats.useQuery({ period: "month" });
  const { data: bookingsData, isLoading: bookingsLoading } = trpc.vendor.getBookings.useQuery({ page: 1, limit: 5 });
  const { data: chartData } = trpc.vendor.getRevenueChart.useQuery({ period: "week" });
  const recentBookings = bookingsData?.bookings || [];

  const kpis = [
    {
      label: "إجمالي الحجوزات",
      value: stats?.totalBookings || 0,
      sub: `${stats?.pendingBookings || 0} معلق`,
      icon: Calendar,
      // @ts-expect-error auto-fix
      color: NASAQ.blue,
    },
    {
      label: "الإيرادات",
      value: showRevenue ? `${(stats?.totalRevenue || 0).toLocaleString()} ر.س` : "••••",
      sub: "هذا الشهر",
      icon: CreditCard,
      color: "var(--nasaq-success)",
      action: () => setShowRevenue(!showRevenue),
      actionIcon: showRevenue ? EyeOff : Eye,
    },
    {
      label: "التقييم",
      value: (stats?.averageRating || 0).toFixed(1),
      sub: "من ٥",
      icon: Star,
      color: "var(--nasaq-warning)",
    },
    {
      label: "العملاء",
      value: stats?.totalCustomers || 0,
      sub: "إجمالي",
      icon: Users,
      color: "var(--nasaq-primary)",
    },
  ];

  const maxRevenue = chartData ? Math.max(...chartData.map((d) => d.revenue), 1) : 1;
  const dayNames = ["أحد", "اثن", "ثلا", "أرب", "خمي", "جمع", "سبت"];

  return (
    <div className="p-5 md:p-6 lg:p-8 space-y-5" dir="rtl" style={{ fontFamily: 'var(--nasaq-font-family-base)' }}>
      {/* Page Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight" style={{ color: N.t, fontFamily: 'var(--nasaq-font-family-heading)' }}>لوحة التحكم</h1>
          <p className="text-[13px] mt-0.5" style={{ color: N.ts }}>نظرة عامة على أداء منشأتك</p>
        </div>
        <Link href="/vendor/add/service">
          <Button size="sm" className="text-xs gap-1.5 text-white rounded-lg nasaq-button" style={{ background: N.g, boxShadow: 'var(--nasaq-shadow-sm)' }}>
            <Package className="w-3.5 h-3.5" /> إضافة خدمة
          </Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((kpi, i) => {
          const Icon = kpi.icon;
          const ActionIcon = kpi.actionIcon;
          return (
            <div key={i} className="rounded-xl p-4 nasaq-card-hover transition-all" style={{ background: N.s, border: `1px solid ${N.b}`, boxShadow: N.sc }}>
              <div className="flex items-center justify-between mb-2">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: N.p50 }}>
                  <Icon className="w-4 h-4" style={{ color: kpi.color }} />
                </div>
                {kpi.action && ActionIcon && (
                  <button onClick={kpi.action} className="w-6 h-6 rounded flex items-center justify-center hover:nasaq-bg-light transition-colors">
                    <ActionIcon className="w-3.5 h-3.5 nasaq-text-sec" />
                  </button>
                )}
              </div>
              <div className="text-xl font-bold" style={{ color: N.t, fontFamily: 'var(--nasaq-font-family-heading)' }}>{kpi.value}</div>
              <div className="text-[10px] mt-0.5" style={{ color: N.tm }}>{kpi.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Charts + Recent Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
        {/* Revenue Chart */}
        <div className="lg:col-span-3 rounded-xl p-5" style={{ background: N.s, border: `1px solid ${N.b}`, boxShadow: N.sc }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: N.t, fontFamily: 'var(--nasaq-font-family-heading)' }}>
              <BarChart3 className="w-4 h-4" style={{ color: N.p }} />
              أداء الأسبوع
            </h3>
            <Link href="/vendor/reports">
              <button className="text-[11px] font-medium px-2.5 py-1 rounded-lg transition-colors" style={{ color: N.p, background: N.p50 }}>
                التفاصيل
              </button>
            </Link>
          </div>
          <div className="flex items-end justify-between gap-2 h-32">
            {(chartData || Array(7).fill({ revenue: 0 })).map((day, i) => {
              const height = maxRevenue > 0 ? (day.revenue / maxRevenue) * 100 : 8;
              const isToday = i === new Date().getDay();
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                  {isToday && day.revenue > 0 && (
                    <span className="text-[9px] font-bold" style={{ color: N.p }}>
                      {day.revenue.toLocaleString()}
                    </span>
                  )}
                  <div
                    className="w-full rounded-lg transition-all duration-300"
                    style={{
                      height: `${Math.max(height, 8)}%`,
                      background: isToday ? N.g : N.p50,
                      boxShadow: isToday ? 'var(--nasaq-shadow-md)' : 'none',
                      borderRadius: '8px',
                    }}
                  />
                  <span className="text-[10px]" style={{ color: isToday ? N.p : N.tm, fontWeight: isToday ? 700 : 400 }}>
                    {dayNames[i]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="lg:col-span-2 rounded-xl p-5" style={{ background: N.s, border: `1px solid ${N.b}`, boxShadow: N.sc }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold" style={{ color: N.t, fontFamily: 'var(--nasaq-font-family-heading)' }}>آخر الحجوزات</h3>
            <Link href="/vendor/bookings">
              <button className="text-[11px] font-medium px-2.5 py-1 rounded-lg transition-colors" style={{ color: N.p, background: N.p50 }}>
                عرض الكل
              </button>
            </Link>
          </div>
          {bookingsLoading ? (
            <div className="flex justify-center py-5">
              <Loader2 className="w-5 h-5 animate-spin" style={{ color: N.p }} />
            </div>
          ) : recentBookings.length === 0 ? (
            <div className="text-center py-5">
              <Calendar className="w-8 h-8 mx-auto mb-2" style={{ color: N.tm, opacity: 0.4 }} />
              <p className="text-xs" style={{ color: N.tm }}>لا توجد حجوزات</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentBookings.slice(0, 4).map((booking: any) => {
                const statusConfig: Record<string, { color: string; icon: any; label: string }> = {
                  confirmed: { color: "var(--nasaq-success)", icon: CheckCircle, label: "مؤكد" },
                  pending: { color: "var(--nasaq-warning)", icon: Clock, label: "معلق" },
                  cancelled: { color: "var(--nasaq-danger)", icon: AlertCircle, label: "ملغي" },
                };
                const st = statusConfig[booking.status] || statusConfig.pending;
                const StIcon = st.icon;
                return (
                  <Link key={booking.id} href={`/vendor/bookings/${booking.id}`}>
                    <div className="flex items-center gap-2.5 p-2 rounded-lg hover:nasaq-bg-light/50 transition-colors cursor-pointer">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: N.p50 }}>
                        <StIcon className="w-3.5 h-3.5" style={{ color: st.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate" style={{ color: N.t }}>{booking.serviceName || booking.customerName}</p>
                        <p className="text-[10px]" style={{ color: N.tm }}>{new Date(booking.createdAt).toLocaleDateString("ar-SA")}</p>
                      </div>
                      <div className="text-xs font-bold" style={{ color: N.p }}>
                        {parseFloat(booking.totalPrice || "0").toLocaleString()} ر.س
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { href: "/vendor/add/service", icon: Package, label: "إضافة خدمة" },
          { href: "/nasaq/bulk-upload", icon: Upload, label: "رفع بيانات جماعي" },
          { href: "/vendor/customers", icon: Users, label: "العملاء" },
          { href: "/vendor/invoices", icon: CreditCard, label: "الفواتير" },
        ].map((action) => (
          <Link key={action.href} href={action.href}>
            <div className="rounded-xl p-3.5 flex items-center gap-3 nasaq-card-hover transition-all cursor-pointer" style={{ background: N.s, border: `1px solid ${N.b}`, boxShadow: N.sc }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: N.p50 }}>
                <action.icon className="w-4 h-4" style={{ color: N.p }} />
              </div>
              <span className="text-xs font-medium" style={{ color: N.t }}>{action.label}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
