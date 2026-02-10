import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Clock, ArrowLeft, Loader2, Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const DAYS = [
  { id: 0, name: "الأحد" },
  { id: 1, name: "الإثنين" },
  { id: 2, name: "الثلاثاء" },
  { id: 3, name: "الأربعاء" },
  { id: 4, name: "الخميس" },
  { id: 5, name: "الجمعة" },
  { id: 6, name: "السبت" },
];

interface DaySchedule {
  dayOfWeek: number;
  isOpen: boolean;
  acceptFutureOrders: boolean;
  openTime: string;
  closeTime: string;
}

export default function VendorFlowerSchedule() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [schedule, setSchedule] = useState<DaySchedule[]>(
    DAYS.map(d => ({ dayOfWeek: d.id, isOpen: d.id !== 5, acceptFutureOrders: true, openTime: "09:00", closeTime: "22:00" }))
  );

  const { data: facilities } = trpc.facilities.getMyFacilities.useQuery(undefined, {
    enabled: !!user && user.role === 'provider',
  });
  // @ts-expect-error auto-fix
  const facilityId = facilities?.[0]?.id;

  const { data: existingSchedule, isLoading } = trpc.flowers.schedule.get.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  useEffect(() => {
    if (existingSchedule && existingSchedule.length > 0) {
      setSchedule(existingSchedule.map((s: any) => ({
        dayOfWeek: s.dayOfWeek,
        isOpen: !!s.isOpen,
        acceptFutureOrders: !!s.acceptFutureOrders,
        openTime: s.openTime || "09:00",
        closeTime: s.closeTime || "22:00",
      })));
    }
  }, [existingSchedule]);

  const saveMutation = trpc.flowers.schedule.save.useMutation({
    onSuccess: () => toast.success("تم حفظ جدول الدوام"),
    onError: (err) => toast.error(err.message),
  });

  const updateDay = (dayOfWeek: number, field: string, value: any) => {
    setSchedule(prev => prev.map(d => d.dayOfWeek === dayOfWeek ? { ...d, [field]: value } : d));
  };

  const handleSave = () => {
    if (!facilityId) return;
    // @ts-expect-error auto-fix
    saveMutation.mutate({ facilityId, schedule });
  };

  return (
    <div className="min-h-screen nasaq-bg-page/80">
      <header className="sticky top-0 z-40 nasaq-bg-surface/95 backdrop-blur-md border-b nasaq-border-subtle">
        <div className="px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/vendor/flowers")} className="p-2 hover:nasaq-bg-light rounded-xl">
              <ArrowLeft className="w-5 h-5 nasaq-text-sec" />
            </button>
            <div>
              <h1 className="text-lg font-bold nasaq-text-primary">أوقات الدوام</h1>
              <p className="text-xs nasaq-text-sec">جدول الأيام والأوقات</p>
            </div>
          </div>
          <Button size="sm" onClick={handleSave} disabled={saveMutation.isPending} className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] text-white">
            {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 ml-1" />}
            حفظ
          </Button>
        </div>
      </header>

      <main className="px-5 py-4 space-y-3 pb-24">
        <div className="bg-[var(--nasaq-primary)] border border-[var(--nasaq-primary)] rounded-xl p-3 text-sm text-[var(--nasaq-primary)]">
          يتغير الجدول حسب الموسم — عدّله من الآيباد في أي وقت.
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="w-8 h-8 animate-spin nasaq-text-muted" /></div>
        ) : (
          <div className="space-y-3">
            {schedule.map((day) => {
              const dayInfo = DAYS.find(d => d.id === day.dayOfWeek);
              return (
                <div key={day.dayOfWeek} className={`nasaq-bg-surface rounded-2xl p-4 shadow-sm border transition-all ${day.isOpen ? 'border-[var(--nasaq-primary)]' : 'nasaq-border-default opacity-60'}`}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${day.isOpen ? 'bg-[var(--nasaq-primary)]' : 'nasaq-bg-light'}`}>
                        <Clock className={`w-5 h-5 ${day.isOpen ? 'text-[var(--nasaq-primary)]' : 'nasaq-text-muted'}`} />
                      </div>
                      <div>
                        <h4 className="font-bold nasaq-text-primary">{dayInfo?.name}</h4>
                        <p className="text-xs nasaq-text-sec">{day.isOpen ? "مفتوح" : "مغلق"}</p>
                      </div>
                    </div>
                    <Switch checked={day.isOpen} onCheckedChange={(v) => updateDay(day.dayOfWeek, "isOpen", v)} />
                  </div>

                  {day.isOpen && (
                    <div className="space-y-3 pt-2 border-t nasaq-border-subtle">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs nasaq-text-sec mb-1 block">من</label>
                          <Input type="time" value={day.openTime} onChange={(e) => updateDay(day.dayOfWeek, "openTime", e.target.value)} className="rounded-xl text-center" />
                        </div>
                        <div>
                          <label className="text-xs nasaq-text-sec mb-1 block">إلى</label>
                          <Input type="time" value={day.closeTime} onChange={(e) => updateDay(day.dayOfWeek, "closeTime", e.target.value)} className="rounded-xl text-center" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-xs nasaq-text-sec">استقبال طلبات مستقبلية</p>
                        <Switch checked={day.acceptFutureOrders} onCheckedChange={(v) => updateDay(day.dayOfWeek, "acceptFutureOrders", v)} />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
