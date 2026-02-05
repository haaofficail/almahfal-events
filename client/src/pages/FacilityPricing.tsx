import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { 
  ArrowRight, Plus, Calendar, Clock, Sun, Trash2, Edit2, 
  DollarSign, Percent, TrendingUp
} from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

const weekdayNames = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

export default function FacilityPricing() {
  const { id } = useParams<{ id: string }>();
  const facilityId = parseInt(id || "0");
  const { showToast } = useToast();
  
  const [activeTab, setActiveTab] = useState<"seasonal" | "weekday" | "peak">("seasonal");
  const [isAddSeasonalOpen, setIsAddSeasonalOpen] = useState(false);
  const [isAddPeakOpen, setIsAddPeakOpen] = useState(false);
  
  // بيانات النموذج
  const [seasonalForm, setSeasonalForm] = useState({
    name: "",
    startDate: "",
    endDate: "",
    priceType: "multiplier" as "multiplier" | "fixed",
    priceMultiplier: "1.5",
    fixedPrice: "",
  });
  
  const [peakForm, setPeakForm] = useState({
    startTime: "18:00",
    endTime: "22:00",
    priceType: "multiplier" as "multiplier" | "fixed",
    priceMultiplier: "1.3",
    fixedPrice: "",
  });
  
  const [weekdaySettings, setWeekdaySettings] = useState<Array<{
    dayOfWeek: number;
    isActive: boolean;
    priceMultiplier: string;
  }>>(
    weekdayNames.map((_, i) => ({
      dayOfWeek: i,
      isActive: i === 4 || i === 5, // الخميس والجمعة افتراضياً
      priceMultiplier: i === 4 || i === 5 ? "1.25" : "1.00",
    }))
  );

  // جلب البيانات
  const { data: seasonalPricing, refetch: refetchSeasonal } = trpc.pricing.getSeasonalPricing.useQuery({ facilityId });
  const { data: weekdayPricing, refetch: refetchWeekday } = trpc.pricing.getWeekdayPricing.useQuery({ facilityId });
  const { data: peakPricing, refetch: refetchPeak } = trpc.pricing.getPeakPricing.useQuery({ facilityId });

  // تحديث إعدادات أيام الأسبوع من البيانات
  useEffect(() => {
    if (weekdayPricing && weekdayPricing.length > 0) {
      const newSettings = weekdayNames.map((_, i) => {
        const existing = weekdayPricing.find(w => w.dayOfWeek === i);
        return {
          dayOfWeek: i,
          isActive: existing?.isActive ?? false,
          priceMultiplier: existing?.priceMultiplier || "1.00",
        };
      });
      setWeekdaySettings(newSettings);
    }
  }, [weekdayPricing]);

  // Mutations
  const createSeasonal = trpc.pricing.createSeasonalPricing.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تم إضافة السعر الموسمي" });
      setIsAddSeasonalOpen(false);
      setSeasonalForm({ name: "", startDate: "", endDate: "", priceType: "multiplier", priceMultiplier: "1.5", fixedPrice: "" });
      refetchSeasonal();
    },
    onError: (error) => showToast({ type: "error", title: "خطأ", message: error.message }),
  });

  const deleteSeasonal = trpc.pricing.deleteSeasonalPricing.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تم حذف السعر الموسمي" });
      refetchSeasonal();
    },
  });

  const updateWeekday = trpc.pricing.updateWeekdayPricing.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تم حفظ أسعار أيام الأسبوع" });
      refetchWeekday();
    },
  });

  const createPeak = trpc.pricing.createPeakPricing.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تم إضافة سعر وقت الذروة" });
      setIsAddPeakOpen(false);
      setPeakForm({ startTime: "18:00", endTime: "22:00", priceType: "multiplier", priceMultiplier: "1.3", fixedPrice: "" });
      refetchPeak();
    },
  });

  const deletePeak = trpc.pricing.deletePeakPricing.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تم حذف سعر وقت الذروة" });
      refetchPeak();
    },
  });

  const handleAddSeasonal = () => {
    if (!seasonalForm.name || !seasonalForm.startDate || !seasonalForm.endDate) {
      showToast({ type: "error", title: "خطأ", message: "يرجى ملء جميع الحقول" });
      return;
    }
    createSeasonal.mutate({
      facilityId,
      name: seasonalForm.name,
      startDate: new Date(seasonalForm.startDate),
      endDate: new Date(seasonalForm.endDate),
      priceMultiplier: seasonalForm.priceType === "multiplier" ? parseFloat(seasonalForm.priceMultiplier) : undefined,
      fixedPrice: seasonalForm.priceType === "fixed" ? parseFloat(seasonalForm.fixedPrice) : undefined,
    });
  };

  const handleSaveWeekday = () => {
    updateWeekday.mutate({
      facilityId,
      days: weekdaySettings.map(d => ({
        dayOfWeek: d.dayOfWeek,
        priceMultiplier: parseFloat(d.priceMultiplier),
        isActive: d.isActive,
      })),
    });
  };

  const handleAddPeak = () => {
    createPeak.mutate({
      facilityId,
      startTime: peakForm.startTime,
      endTime: peakForm.endTime,
      priceMultiplier: peakForm.priceType === "multiplier" ? parseFloat(peakForm.priceMultiplier) : undefined,
      fixedPrice: peakForm.priceType === "fixed" ? parseFloat(peakForm.fixedPrice) : undefined,
    });
  };

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b border-border/50 sticky top-0 z-50">
        <div className="container">
          <div className="flex items-center justify-between h-12">
            <Link href={`/facility/dashboard`}>
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowRight className="w-4 h-4" />
                رجوع
              </Button>
            </Link>
            <h1 className="font-bold">إدارة الأسعار</h1>
            <div className="w-20" />
          </div>
        </div>
      </header>

      <div className="container py-4">
        <div className="max-w-3xl mx-auto">
          {/* التبويبات */}
          <div className="flex gap-2 mb-6 p-1 bg-muted/50 rounded-lg">
            <button
              onClick={() => setActiveTab("seasonal")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === "seasonal" ? "bg-white shadow-sm" : "hover:bg-white/50"
              }`}
            >
              <Calendar className="w-4 h-4" />
              موسمية
            </button>
            <button
              onClick={() => setActiveTab("weekday")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === "weekday" ? "bg-white shadow-sm" : "hover:bg-white/50"
              }`}
            >
              <Sun className="w-4 h-4" />
              أيام الأسبوع
            </button>
            <button
              onClick={() => setActiveTab("peak")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === "peak" ? "bg-white shadow-sm" : "hover:bg-white/50"
              }`}
            >
              <Clock className="w-4 h-4" />
              وقت الذروة
            </button>
          </div>

          {/* محتوى التبويبات */}
          {activeTab === "seasonal" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-semibold">الأسعار الموسمية</h2>
                  <p className="text-sm text-muted-foreground">أسعار خاصة لفترات معينة مثل رمضان أو الصيف</p>
                </div>
                <Button onClick={() => setIsAddSeasonalOpen(true)} size="sm" className="gap-2">
                  <Plus className="w-4 h-4" />
                  إضافة
                </Button>
              </div>

              {seasonalPricing && seasonalPricing.length > 0 ? (
                <div className="space-y-3">
                  {seasonalPricing.map((item) => (
                    <div key={item.id} className="bg-white border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium">{item.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {new Date(item.startDate!).toLocaleDateString('ar-SA')} - {new Date(item.endDate!).toLocaleDateString('ar-SA')}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-left">
                            {item.fixedPrice ? (
                              <span className="font-semibold">{Number(item.fixedPrice).toLocaleString()} ر.س</span>
                            ) : (
                              <span className="font-semibold text-primary">×{Number(item.priceMultiplier).toFixed(2)}</span>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteSeasonal.mutate({ id: item.id })}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>لا توجد أسعار موسمية</p>
                </div>
              )}
            </div>
          )}

          {activeTab === "weekday" && (
            <div className="space-y-4">
              <div>
                <h2 className="font-semibold">أسعار أيام الأسبوع</h2>
                <p className="text-sm text-muted-foreground">تعديل الأسعار حسب اليوم (مثل نهاية الأسبوع)</p>
              </div>

              <div className="bg-white border rounded-lg divide-y">
                {weekdaySettings.map((day, index) => (
                  <div key={day.dayOfWeek} className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <Switch
                        checked={day.isActive}
                        onCheckedChange={(checked) => {
                          const newSettings = [...weekdaySettings];
                          newSettings[index].isActive = checked;
                          setWeekdaySettings(newSettings);
                        }}
                      />
                      <span className={day.isActive ? "font-medium" : "text-muted-foreground"}>
                        {weekdayNames[day.dayOfWeek]}
                      </span>
                    </div>
                    {day.isActive && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">×</span>
                        <Input
                          type="number"
                          step="0.05"
                          min="0.5"
                          max="3"
                          value={day.priceMultiplier}
                          onChange={(e) => {
                            const newSettings = [...weekdaySettings];
                            newSettings[index].priceMultiplier = e.target.value;
                            setWeekdaySettings(newSettings);
                          }}
                          className="w-20 text-center"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <Button onClick={handleSaveWeekday} className="w-full" disabled={updateWeekday.isPending}>
                {updateWeekday.isPending ? "جاري الحفظ..." : "حفظ التغييرات"}
              </Button>
            </div>
          )}

          {activeTab === "peak" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-semibold">أسعار وقت الذروة</h2>
                  <p className="text-sm text-muted-foreground">أسعار خاصة لأوقات معينة من اليوم</p>
                </div>
                <Button onClick={() => setIsAddPeakOpen(true)} size="sm" className="gap-2">
                  <Plus className="w-4 h-4" />
                  إضافة
                </Button>
              </div>

              {peakPricing && peakPricing.length > 0 ? (
                <div className="space-y-3">
                  {peakPricing.map((item) => (
                    <div key={item.id} className="bg-white border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Clock className="w-5 h-5 text-muted-foreground" />
                          <span className="font-medium">{item.startTime} - {item.endTime}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          {item.fixedPrice ? (
                            <span className="font-semibold">{Number(item.fixedPrice).toLocaleString()} ر.س</span>
                          ) : (
                            <span className="font-semibold text-primary">×{Number(item.priceMultiplier).toFixed(2)}</span>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deletePeak.mutate({ id: item.id })}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>لا توجد أسعار وقت الذروة</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* نافذة إضافة سعر موسمي */}
      <Dialog open={isAddSeasonalOpen} onOpenChange={setIsAddSeasonalOpen}>
        <DialogContent className="max-w-sm" dir="rtl">
          <DialogHeader>
            <DialogTitle>إضافة سعر موسمي</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">اسم الموسم</label>
              <Input
                placeholder="مثال: موسم رمضان"
                value={seasonalForm.name}
                onChange={(e) => setSeasonalForm({ ...seasonalForm, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">من تاريخ</label>
                <Input
                  type="date"
                  value={seasonalForm.startDate}
                  onChange={(e) => setSeasonalForm({ ...seasonalForm, startDate: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">إلى تاريخ</label>
                <Input
                  type="date"
                  value={seasonalForm.endDate}
                  onChange={(e) => setSeasonalForm({ ...seasonalForm, endDate: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">نوع التسعير</label>
              <Select
                value={seasonalForm.priceType}
                onValueChange={(v: "multiplier" | "fixed") => setSeasonalForm({ ...seasonalForm, priceType: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="multiplier">مضاعف (نسبة)</SelectItem>
                  <SelectItem value="fixed">سعر ثابت</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {seasonalForm.priceType === "multiplier" ? (
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">المضاعف</label>
                <Input
                  type="number"
                  step="0.1"
                  min="0.5"
                  max="5"
                  value={seasonalForm.priceMultiplier}
                  onChange={(e) => setSeasonalForm({ ...seasonalForm, priceMultiplier: e.target.value })}
                />
                <p className="text-xs text-muted-foreground mt-1">1.5 = زيادة 50%</p>
              </div>
            ) : (
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">السعر الثابت</label>
                <Input
                  type="number"
                  value={seasonalForm.fixedPrice}
                  onChange={(e) => setSeasonalForm({ ...seasonalForm, fixedPrice: e.target.value })}
                />
              </div>
            )}
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setIsAddSeasonalOpen(false)}>إلغاء</Button>
              <Button onClick={handleAddSeasonal} disabled={createSeasonal.isPending}>
                {createSeasonal.isPending ? "جاري الإضافة..." : "إضافة"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* نافذة إضافة سعر وقت الذروة */}
      <Dialog open={isAddPeakOpen} onOpenChange={setIsAddPeakOpen}>
        <DialogContent className="max-w-sm" dir="rtl">
          <DialogHeader>
            <DialogTitle>إضافة سعر وقت الذروة</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">من الساعة</label>
                <Input
                  type="time"
                  value={peakForm.startTime}
                  onChange={(e) => setPeakForm({ ...peakForm, startTime: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">إلى الساعة</label>
                <Input
                  type="time"
                  value={peakForm.endTime}
                  onChange={(e) => setPeakForm({ ...peakForm, endTime: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">نوع التسعير</label>
              <Select
                value={peakForm.priceType}
                onValueChange={(v: "multiplier" | "fixed") => setPeakForm({ ...peakForm, priceType: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="multiplier">مضاعف (نسبة)</SelectItem>
                  <SelectItem value="fixed">سعر ثابت</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {peakForm.priceType === "multiplier" ? (
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">المضاعف</label>
                <Input
                  type="number"
                  step="0.1"
                  min="0.5"
                  max="5"
                  value={peakForm.priceMultiplier}
                  onChange={(e) => setPeakForm({ ...peakForm, priceMultiplier: e.target.value })}
                />
              </div>
            ) : (
              <div>
                <label className="text-sm text-muted-foreground mb-1.5 block">السعر الثابت</label>
                <Input
                  type="number"
                  value={peakForm.fixedPrice}
                  onChange={(e) => setPeakForm({ ...peakForm, fixedPrice: e.target.value })}
                />
              </div>
            )}
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setIsAddPeakOpen(false)}>إلغاء</Button>
              <Button onClick={handleAddPeak} disabled={createPeak.isPending}>
                {createPeak.isPending ? "جاري الإضافة..." : "إضافة"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
