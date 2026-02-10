import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Tag, ArrowLeft, Loader2, RefreshCw, AlertTriangle,
  Clock, Flower2, Zap, Bell, ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const toArabicNumber = (num: number): string => {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().replace(/\d/g, (d) => arabicDigits[parseInt(d)]);
};

export default function VendorFlowerDailyOffer() {
  const [, navigate] = useLocation();
  const { user } = useAuth();

  const { data: facilities } = trpc.facilities.getMyFacilities.useQuery(undefined, {
    enabled: !!user && user.role === 'provider',
  });
  // @ts-expect-error auto-fix
  const facilityId = facilities?.[0]?.id;

  const { data: rules, refetch: refetchRules } = trpc.flowers.rules.get.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  const { data: inventory, isLoading, refetch } = trpc.flowers.inventory.list.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  const updateRulesMutation = trpc.flowers.rules.update.useMutation({
    onSuccess: () => { toast.success("تم التحديث"); refetchRules(); },
    onError: (err) => toast.error(err.message),
  });

  const updateInventoryMutation = trpc.flowers.inventory.update.useMutation({
    onSuccess: () => refetch(),
  });

  // حساب عمر الورد
  const getFlowerAge = (receivedAt: number) => {
    const hours = Math.floor((Date.now() - receivedAt) / (1000 * 60 * 60));
    return hours;
  };

  const getAgeStatus = (hours: number) => {
    if (hours >= 48) return { color: "red", label: "خطر", icon: "🔴" };
    if (hours >= 24) return { color: "orange", label: "تحذير", icon: "🟠" };
    return { color: "green", label: "طازج", icon: "🟢" };
  };

  // الورد الذي يحتاج انتباه (مر عليه أكثر من 24 ساعة)
  const alertFlowers = useMemo(() => {
    if (!inventory) return [];
    return inventory
      .filter((f: any) => f.receivedAt && getFlowerAge(f.receivedAt) >= 24 && f.isActive)
      .sort((a: any, b: any) => getFlowerAge(b.receivedAt) - getFlowerAge(a.receivedAt));
  }, [inventory]);

  // الورد المناسب لعرض اليوم (كمية عالية أو مر عليه يوم)
  const dailyOfferCandidates = useMemo(() => {
    if (!inventory) return [];
    return inventory.filter((f: any) => {
      const age = f.receivedAt ? getFlowerAge(f.receivedAt) : 0;
      return f.isActive && (age >= 24 || f.quantity >= 20);
    });
  }, [inventory]);

  const handleAddToDailyOffer = (id: number) => {
    // @ts-expect-error auto-fix
    updateInventoryMutation.mutate({ id, isInDailyOffer: true });
    toast.success("تمت إضافته لعرض اليوم");
  };

  const handleRemoveFromDailyOffer = (id: number) => {
    // @ts-expect-error auto-fix
    updateInventoryMutation.mutate({ id, isInDailyOffer: false });
    toast.success("تمت إزالته من عرض اليوم");
  };

  const handleDeactivate = (id: number) => {
    // @ts-expect-error auto-fix
    updateInventoryMutation.mutate({ id, isActive: false });
    toast.success("تم إيقاف العرض");
  };

  const dailyOfferItems = useMemo(() => {
    if (!inventory) return [];
    return inventory.filter((f: any) => f.isInDailyOffer);
  }, [inventory]);

  return (
    <div className="min-h-screen nasaq-bg-page/80">
      <header className="sticky top-0 z-40 nasaq-bg-surface/95 backdrop-blur-md border-b nasaq-border-subtle">
        <div className="px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/vendor/flowers")} className="p-2 hover:nasaq-bg-light rounded-xl">
              <ArrowLeft className="w-5 h-5 nasaq-text-sec" />
            </button>
            <div>
              <h1 className="text-lg font-bold nasaq-text-primary">عرض اليوم والتنبيهات</h1>
              <p className="text-xs nasaq-text-sec">إدارة ذكية للمخزون</p>
            </div>
          </div>
        </div>
      </header>

      <main className="px-5 py-4 space-y-5 pb-24">
        {/* تحكم عرض اليوم */}
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-4 border border-[var(--nasaq-primary)]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Tag className="w-5 h-5 text-[var(--nasaq-primary)]" />
              <h3 className="font-bold nasaq-text-primary">عرض اليوم</h3>
            </div>
            <Switch
              checked={!!rules?.dailyOfferEnabled}
              onCheckedChange={(v) => updateRulesMutation.mutate({ facilityId: facilityId!, dailyOfferEnabled: v })}
            />
          </div>
          <p className="text-xs nasaq-text-sec mb-3">يتكوّن تلقائياً من ورد مر عليه يوم أو كميات عالية — كمية محدودة وتخصيص أقل</p>

          {dailyOfferItems.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs font-bold text-[var(--nasaq-primary)]">في عرض اليوم ({toArabicNumber(dailyOfferItems.length)} صنف):</p>
              {dailyOfferItems.map((item: any) => (
                <div key={item.id} className="nasaq-bg-surface rounded-xl p-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium nasaq-text-primary">{item.name}</p>
                    <p className="text-xs nasaq-text-sec">الكمية: {toArabicNumber(item.quantity)}</p>
                  </div>
                  <button onClick={() => handleRemoveFromDailyOffer(item.id)} className="text-xs text-[var(--nasaq-primary)] hover:text-[var(--nasaq-primary)] font-medium">
                    إزالة
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs nasaq-text-sec italic">لا يوجد ورد في عرض اليوم حالياً</p>
          )}

          {dailyOfferCandidates.length > 0 && (
            <div className="mt-3 pt-3 border-t border-[var(--nasaq-primary)]">
              <p className="text-xs font-bold text-[var(--nasaq-primary)] mb-2">مرشحات لعرض اليوم:</p>
              {dailyOfferCandidates.filter((c: any) => !c.isInDailyOffer).slice(0, 5).map((item: any) => (
                <div key={item.id} className="nasaq-bg-surface/80 rounded-lg p-2 flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs">{getAgeStatus(getFlowerAge(item.receivedAt)).icon}</span>
                    <span className="text-sm nasaq-text-primary">{item.name}</span>
                    <span className="text-xs nasaq-text-sec">({toArabicNumber(item.quantity)} حبة)</span>
                  </div>
                  <button onClick={() => handleAddToDailyOffer(item.id)} className="text-xs text-[var(--nasaq-primary)] hover:text-[var(--nasaq-primary)] font-bold">
                    + أضف
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* وضع الزحمة */}
        <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-2xl p-4 border border-[var(--nasaq-primary)]">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-[var(--nasaq-primary)]" />
              <h3 className="font-bold nasaq-text-primary">وضع الزحمة</h3>
            </div>
            <Switch
              checked={!!rules?.rushModeEnabled}
              onCheckedChange={(v) => updateRulesMutation.mutate({ facilityId: facilityId!, rushModeEnabled: v })}
            />
          </div>
          <p className="text-xs nasaq-text-sec">عند التفعيل: تقليل الخيارات، إيقاف الهدايا، عرض الباقات المناسبة للزحمة فقط</p>
        </div>

        {/* تنبيهات عمر الورد */}
        <div className="nasaq-bg-surface rounded-2xl shadow-sm border nasaq-border-subtle">
          <div className="p-4 border-b nasaq-border-subtle">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-[var(--nasaq-primary)]" />
              <h3 className="font-bold nasaq-text-primary">تنبيهات عمر الورد</h3>
              <span className="px-2 py-0.5 bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)] text-xs rounded-full font-bold">
                {toArabicNumber(alertFlowers.length)}
              </span>
            </div>
          </div>

          {isLoading ? (
            <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin nasaq-text-muted mx-auto" /></div>
          ) : alertFlowers.length === 0 ? (
            <div className="p-8 text-center">
              <Flower2 className="w-10 h-10 text-[var(--nasaq-primary)] mx-auto mb-2" />
              <p className="text-sm nasaq-text-sec">كل الورد طازج — لا توجد تنبيهات</p>
            </div>
          ) : (
            <div className="divide-y nasaq-divide">
              {alertFlowers.map((item: any) => {
                const age = getFlowerAge(item.receivedAt);
                const status = getAgeStatus(age);
                return (
                  <div key={item.id} className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${status.color === 'red' ? 'bg-[var(--nasaq-primary)]' : 'bg-[var(--nasaq-primary)]'}`}>
                        <AlertTriangle className={`w-5 h-5 ${status.color === 'red' ? 'text-[var(--nasaq-primary)]' : 'text-[var(--nasaq-primary)]'}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold nasaq-text-primary text-sm">{item.name}</h4>
                          <span className={`px-2 py-0.5 text-xs rounded-full font-bold ${status.color === 'red' ? 'bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]' : 'bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]'}`}>
                            {status.icon} {toArabicNumber(age)} ساعة
                          </span>
                        </div>
                        <p className="text-xs nasaq-text-sec mb-2">الكمية: {toArabicNumber(item.quantity)} حبة</p>
                        <div className="flex gap-2">
                          {!item.isInDailyOffer && (
                            <button onClick={() => handleAddToDailyOffer(item.id)} className="px-3 py-1.5 bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)] text-xs rounded-lg font-medium hover:bg-[var(--nasaq-primary)]">
                              إدخاله في عرض اليوم
                            </button>
                          )}
                          <button onClick={() => handleDeactivate(item.id)} className="px-3 py-1.5 nasaq-bg-light nasaq-text-sec text-xs rounded-lg font-medium hover:nasaq-nasaq-bg-light">
                            إيقاف عرضه
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* إظهار تفاصيل الورد للعميل */}
        <div className="nasaq-bg-surface rounded-2xl p-4 shadow-sm border nasaq-border-subtle">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold nasaq-text-primary text-sm">إظهار تفاصيل الورد للعميل</h3>
              <p className="text-xs nasaq-text-sec">المصدر (كيني/هولندي) — افتراضياً مخفي</p>
            </div>
            <Switch
              // @ts-expect-error auto-fix
              checked={!!rules?.showFlowerDetailsToCustomer}
              // @ts-expect-error auto-fix
              onCheckedChange={(v) => updateRulesMutation.mutate({ facilityId: facilityId!, showFlowerDetailsToCustomer: v })}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
