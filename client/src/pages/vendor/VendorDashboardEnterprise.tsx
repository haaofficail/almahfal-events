import { Package, Calendar, Users, CreditCard, Clock, Star, BarChart3, Eye, EyeOff, Loader2, CheckCircle, AlertCircle, Upload } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useLocation, Link } from "wouter";
import { useState } from "react";

const NASAQ = {
  blue: "var(--nasaq-primary)",
  blueDark: "var(--nasaq-primary-dark)",
  blueLight: "var(--nasaq-border)",
  gradient: "var(--nasaq-gradient)",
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
      color: NASAQ.blue,
    },
    {
      label: "الإيرادات",
      value: showRevenue ? `${(stats?.totalRevenue || 0).toLocaleString()} ر.س` : "••••",
      sub: "هذا الشهر",
      icon: CreditCard,
      color: "var(--color-success)",
      action: () => setShowRevenue(!showRevenue),
      actionIcon: showRevenue ? EyeOff : Eye,
    },
    {
      label: "التقييم",
      value: (stats?.averageRating || 0).toFixed(1),
      sub: "من ٥",
      icon: Star,
      color: "var(--color-warning)",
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
    <div className="p-4 md:p-5 space-y-4" dir="rtl">
      {/* Page Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-foreground">لوحة التحكم</h1>
          <p className="text-xs text-muted-foreground">نظرة عامة على أداء منشأتك</p>
        </div>
        <Link href="/vendor/add/service">
          <Button size="sm" className="text-xs gap-1 text-white" style={{ background: NASAQ.gradient }}>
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
            <div key={i} className="bg-card rounded-xl border border-border p-3.5 hover:shadow-sm transition-all">
              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${kpi.color}15` }}>
                  <Icon className="w-4 h-4" style={{ color: kpi.color }} />
                </div>
                {kpi.action && ActionIcon && (
                  <button onClick={kpi.action} className="w-6 h-6 rounded flex items-center justify-center hover:bg-muted transition-colors">
                    <ActionIcon className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                )}
              </div>
              <div className="text-xl font-bold text-foreground">{kpi.value}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">{kpi.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Charts + Recent Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
        {/* Revenue Chart */}
        <div className="lg:col-span-3 bg-card rounded-xl border border-border p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4" style={{ color: NASAQ.blue }} />
              أداء الأسبوع
            </h3>
            <Link href="/vendor/reports">
              <button className="text-[11px] font-medium px-2 py-1 rounded-md transition-colors hover:bg-muted" style={{ color: NASAQ.blue }}>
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
                    <span className="text-[9px] font-bold" style={{ color: NASAQ.blue }}>
                      {day.revenue.toLocaleString()}
                    </span>
                  )}
                  <div
                    className="w-full rounded-lg transition-all duration-300"
                    style={{
                      height: `${Math.max(height, 8)}%`,
                      background: isToday ? NASAQ.gradient : `${NASAQ.blue}20`,
                      boxShadow: isToday ? `0 2px 8px ${NASAQ.blue}40` : "none",
                    }}
                  />
                  <span className={`text-[10px] ${isToday ? "font-bold" : "text-muted-foreground"}`} style={isToday ? { color: NASAQ.blue } : {}}>
                    {dayNames[i]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="lg:col-span-2 bg-card rounded-xl border border-border p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-foreground">آخر الحجوزات</h3>
            <Link href="/vendor/bookings">
              <button className="text-[11px] font-medium px-2 py-1 rounded-md transition-colors hover:bg-muted" style={{ color: NASAQ.blue }}>
                عرض الكل
              </button>
            </Link>
          </div>
          {bookingsLoading ? (
            <div className="flex justify-center py-5">
              <Loader2 className="w-5 h-5 animate-spin" style={{ color: NASAQ.blue }} />
            </div>
          ) : recentBookings.length === 0 ? (
            <div className="text-center py-5">
              <Calendar className="w-8 h-8 mx-auto mb-2 text-muted-foreground/30" />
              <p className="text-xs text-muted-foreground">لا توجد حجوزات</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentBookings.slice(0, 4).map((booking: any) => {
                const statusConfig: Record<string, { color: string; icon: any; label: string }> = {
                  confirmed: { color: "var(--color-success)", icon: CheckCircle, label: "مؤكد" },
                  pending: { color: "var(--color-warning)", icon: Clock, label: "معلق" },
                  cancelled: { color: "var(--color-danger)", icon: AlertCircle, label: "ملغي" },
                };
                const st = statusConfig[booking.status] || statusConfig.pending;
                const StIcon = st.icon;
                return (
                  <Link key={booking.id} href={`/vendor/bookings/${booking.id}`}>
                    <div className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${st.color}15` }}>
                        <StIcon className="w-3.5 h-3.5" style={{ color: st.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-foreground truncate">{booking.serviceName || booking.customerName}</p>
                        <p className="text-[10px] text-muted-foreground">{new Date(booking.createdAt).toLocaleDateString("ar-SA")}</p>
                      </div>
                      <div className="text-xs font-bold" style={{ color: NASAQ.blue }}>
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
            <div className="bg-card rounded-xl border border-border p-3 flex items-center gap-2.5 hover:shadow-sm hover:border-[var(--nasaq-primary)]/30 transition-all cursor-pointer">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${NASAQ.blue}10` }}>
                <action.icon className="w-4 h-4" style={{ color: NASAQ.blue }} />
              </div>
              <span className="text-xs font-medium text-foreground">{action.label}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
