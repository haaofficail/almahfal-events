import { useState } from "react";
import { useLocation, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Flower2, Package, Box, Gift, Truck, Clock, Bell, Settings,
  Plus, ArrowLeft, AlertTriangle, AlertCircle, CheckCircle,
  Sparkles, Calendar, BarChart3, Loader2, ChevronLeft,
  Zap, Tag, Star, ShoppingBag, TrendingUp, Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";
import { toast } from "sonner";

const toArabicNumber = (num: number): string => {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().replace(/\d/g, (d) => arabicDigits[parseInt(d)]);
};

export default function VendorFlowerDashboard() {
  const theme = useNasaqTheme();
  const [, navigate] = useLocation();
  const { user } = useAuth();

  // جلب المنشآت
  const { data: facilities } = trpc.facilities.getMyFacilities.useQuery(undefined, {
    enabled: !!user && user.role === 'provider',
  });
  // @ts-expect-error auto-fix
  const facilityId = facilities?.[0]?.id;

  // جلب الإحصائيات
  const { data: stats, isLoading: statsLoading } = trpc.flowers.stats.get.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  // جلب التنبيهات
  const { data: alerts } = trpc.flowers.alerts.list.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  // جلب قواعد المحل
  const { data: rules } = trpc.flowers.rules.get.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  // فحص عمر الورد
  const checkAges = trpc.flowers.alerts.check.useMutation({
    onSuccess: (data) => {
      if (data.length > 0) {
        toast.warning(`تم اكتشاف ${data.length} تنبيه جديد`);
      } else {
        toast.success("لا توجد تنبيهات جديدة");
      }
    },
  });

  // توليد عرض اليوم
  const generateOffer = trpc.flowers.dailyOffer.generate.useMutation({
    onSuccess: (data) => {
      toast.success(`تم تحديث عرض اليوم — ${data.updatedCount} باقات`);
    },
  });

  const statCards = [
    { label: "المخزون", value: stats?.inventoryCount || 0, icon: Flower2, color: "var(--nasaq-primary)", path: "/vendor/flowers/inventory" },
    { label: "الباقات", value: stats?.bouquetCount || 0, icon: Package, color: "var(--nasaq-primary)", path: "/vendor/flowers/bouquets" },
    { label: "الطلبات", value: stats?.orderCount || 0, icon: ShoppingBag, color: "var(--nasaq-primary)", path: "/vendor/flowers/orders" },
    { label: "التنبيهات", value: stats?.alertCount || 0, icon: Bell, color: "var(--status-warning)", path: "/vendor/flowers/alerts" },
  ];

  const menuSections = [
    {
      title: "إدارة المنتجات",
      items: [
        { label: "مخزون الورد", icon: Flower2, path: "/vendor/flowers/inventory", color: "var(--nasaq-primary)", desc: "إضافة وتعديل أنواع الورد" },
        { label: "الباقات", icon: Package, path: "/vendor/flowers/bouquets", color: "var(--nasaq-primary)", desc: "إنشاء وتعديل الباقات" },
        { label: "الفازات", icon: Box, path: "/vendor/flowers/vases", color: "var(--nasaq-text-secondary)", desc: "إدارة الفازات المتاحة" },
        { label: "الهدايا", icon: Gift, path: "/vendor/flowers/gifts", color: "var(--status-error)", desc: "إضافات وهدايا مع الباقة" },
      ]
    },
    {
      title: "العمليات",
      items: [
        { label: "عرض اليوم", icon: Zap, path: "/vendor/flowers/daily-offer", color: "#F44336", desc: "عروض يومية تلقائية" },
        { label: "الباقات الموسمية", icon: Calendar, path: "/vendor/flowers/seasonal", color: "var(--color-primary)", desc: "بكجات المواسم والمناسبات" },
        { label: "كروت الإهداء", icon: Tag, path: "/vendor/flowers/gift-cards", color: "var(--nasaq-primary)", desc: "كروت مع رسائل وصور" },
        { label: "التوصيل", icon: Truck, path: "/vendor/flowers/delivery", color: "var(--nasaq-primary)", desc: "مناطق وأسعار التوصيل" },
      ]
    },
    {
      title: "الإعدادات",
      items: [
        { label: "أوقات الدوام", icon: Clock, path: "/vendor/flowers/hours", color: "var(--color-primary-hover)", desc: "جدول العمل الأسبوعي" },
        { label: "قواعد المحل", icon: Settings, path: "/vendor/flowers/rules", color: "var(--color-primary)", desc: "وضع الزحمة والتخصيص" },
        { label: "التنبيهات", icon: Bell, path: "/vendor/flowers/alerts", color: "var(--status-warning)", desc: "تنبيهات عمر الورد" },
        { label: "الطلبات", icon: ShoppingBag, path: "/vendor/flowers/orders", color: "#3F51B5", desc: "إدارة طلبات العملاء" },
      ]
    },
  ];

  return (
    <div className="min-h-screen nasaq-bg-page/80">
      {/* Header */}
      <header className="sticky top-0 z-40 nasaq-bg-surface/95 backdrop-blur-md border-b nasaq-border-subtle">
        <div className="px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/vendor/add")} className="p-2 hover:nasaq-bg-light rounded-xl transition-colors">
              <ArrowLeft className="w-5 h-5 nasaq-text-sec" />
            </button>
            <div>
              <h1 className="text-lg font-bold nasaq-text-primary flex items-center gap-2">
                <Flower2 className="w-5 h-5 text-[var(--nasaq-primary)]" />
                إدارة محل الورد
              </h1>
              <p className="text-xs nasaq-text-sec">لوحة التحكم الرئيسية</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => facilityId && checkAges.mutate({ facilityId })}
              disabled={checkAges.isPending || !facilityId}
              className="text-xs"
            >
              {checkAges.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <AlertTriangle className="w-4 h-4" />}
              <span className="mr-1">فحص المخزون</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="px-5 py-4 space-y-5 pb-24">
        {/* بطاقات الإحصائيات */}
        <div className="grid grid-cols-2 gap-3">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link key={card.label} href={card.path}>
                <div className="nasaq-bg-surface rounded-2xl p-4 shadow-sm border nasaq-border-subtle hover:shadow-md transition-all cursor-pointer">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${card.color}12` }}>
                      <Icon className="w-5 h-5" style={{ color: card.color }} />
                    </div>
                    {card.label === "التنبيهات" && (stats?.alertCount || 0) > 0 && (
                      <span className="px-2 py-0.5 bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)] text-xs font-bold rounded-full">
                        {toArabicNumber(stats?.alertCount || 0)}
                      </span>
                    )}
                  </div>
                  <p className="text-2xl font-bold nasaq-text-primary">{statsLoading ? "..." : toArabicNumber(card.value)}</p>
                  <p className="text-xs nasaq-text-sec mt-1">{card.label}</p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* أزرار سريعة */}
        <div className="flex gap-3">
          <Button
            className="flex-1 h-12 rounded-xl text-white"
            style={{ backgroundColor: "var(--nasaq-primary)" }}
            onClick={() => facilityId && generateOffer.mutate({ facilityId })}
            disabled={generateOffer.isPending || !facilityId}
          >
            {generateOffer.isPending ? <Loader2 className="w-4 h-4 animate-spin ml-2" /> : <Zap className="w-4 h-4 ml-2" />}
            تحديث عرض اليوم
          </Button>
          <Button
            variant="outline"
            className="flex-1 h-12 rounded-xl"
            onClick={() => navigate("/vendor/flowers/inventory")}
          >
            <Plus className="w-4 h-4 ml-2" />
            إضافة ورد
          </Button>
        </div>

        {/* وضع الزحمة */}
        {rules?.rushModeEnabled && (
          <div className="bg-[var(--nasaq-primary)] border border-[var(--nasaq-primary)] rounded-2xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[var(--nasaq-primary)] flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-[var(--nasaq-primary)]" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-[var(--nasaq-primary)] text-sm">وضع الزحمة مفعّل</p>
              <p className="text-xs text-[var(--nasaq-primary)]">الهدايا والتخصيص معطلة — باقات سريعة فقط</p>
            </div>
          </div>
        )}

        {/* التنبيهات الأخيرة */}
        {alerts && alerts.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-bold nasaq-text-primary flex items-center gap-2">
              <Bell className="w-4 h-4 text-[var(--nasaq-primary)]" />
              تنبيهات حديثة
            </h3>
            {alerts.slice(0, 3).map((alert: any) => (
              <div key={alert.id} className={`rounded-xl p-3 flex items-center gap-3 ${
                alert.alertType === 'expired' ? 'bg-[var(--nasaq-primary)] border border-[var(--nasaq-primary)]' :
                alert.alertType === 'critical_48h' ? 'bg-[var(--nasaq-primary)] border border-[var(--nasaq-primary)]' :
                'bg-[var(--nasaq-primary)] border border-[var(--nasaq-primary)]'
              }`}>
                <div className={`w-2 h-2 rounded-full ${
                  alert.alertType === 'expired' ? 'bg-[var(--nasaq-primary)]' :
                  alert.alertType === 'critical_48h' ? 'bg-[var(--nasaq-primary)]' :
                  'bg-[var(--nasaq-primary)]'
                }`} />
                <p className="text-sm nasaq-text-primary flex-1">{alert.message}</p>
              </div>
            ))}
            {alerts.length > 3 && (
              <Link href="/vendor/flowers/alerts">
                <button className="text-sm text-[var(--nasaq-primary)] font-medium">
                  عرض الكل ({toArabicNumber(alerts.length)})
                </button>
              </Link>
            )}
          </div>
        )}

        {/* أقسام القائمة */}
        {menuSections.map((section) => (
          <div key={section.title} className="space-y-2">
            <h3 className="text-sm font-bold nasaq-text-primary">{section.title}</h3>
            <div className="grid grid-cols-2 gap-3">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.label} href={item.path}>
                    <div className="nasaq-bg-surface rounded-2xl p-4 shadow-sm border nasaq-border-subtle hover:shadow-md transition-all cursor-pointer group">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: `${item.color}12` }}>
                        <Icon className="w-5 h-5" style={{ color: item.color }} />
                      </div>
                      <p className="font-bold text-sm nasaq-text-primary">{item.label}</p>
                      <p className="text-xs nasaq-text-sec mt-1">{item.desc}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </main>
    </div>
  );
}
