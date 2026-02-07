import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Settings, Clock, Calendar, Ban, AlertTriangle, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Slider } from "@/components/ui/slider";

export default function BookingSettings() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  const [settings, setSettings] = useState({
    // الحد الأدنى للحجز
    minBookingHours: 2,
    minBookingDays: 1,
    
    // وقت الإلغاء
    cancellationHours: 24,
    cancellationPenalty: 20,
    
    // الحجز المسبق
    advanceBookingDays: 90,
    minAdvanceHours: 4,
    
    // إعدادات إضافية
    autoConfirm: false,
    allowSameDay: true,
    requireDeposit: true,
    depositPercentage: 25,
    
    // الفترات
    slotDuration: 60,
    bufferTime: 15,
  });

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast({
        title: "تم الحفظ",
        description: "تم تحديث إعدادات الحجز بنجاح",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-slate-50" dir="rtl">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-purple-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/nasaq/dashboard">
                <button className="p-2 hover:bg-purple-50 rounded-xl transition-colors">
                  <ArrowRight className="w-5 h-5 text-[var(--nasaq-primary)]" />
                </button>
              </Link>
              <div>
                <h1 className="text-xl font-bold text-gray-900">إعدادات الحجز</h1>
                <p className="text-sm text-gray-500">الحد الأدنى للحجز، وقت الإلغاء، والمزيد</p>
              </div>
            </div>
            <Button 
              onClick={handleSave} 
              disabled={isLoading}
              className="bg-[var(--nasaq-primary)] hover:bg-purple-700"
            >
              {isLoading ? "جاري الحفظ..." : "حفظ التغييرات"}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Minimum Booking */}
        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-[var(--nasaq-primary)]" />
              الحد الأدنى للحجز
            </CardTitle>
            <CardDescription>حدد أقل مدة يمكن للعميل حجزها</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label>الحد الأدنى بالساعات</Label>
                <div className="flex items-center gap-4">
                  <Slider
                    value={[settings.minBookingHours]}
                    onValueChange={([value]) => setSettings(s => ({ ...s, minBookingHours: value }))}
                    min={1}
                    max={12}
                    step={1}
                    className="flex-1"
                  />
                  <span className="w-16 text-center font-semibold text-[var(--nasaq-primary)]">
                    {settings.minBookingHours} ساعة
                  </span>
                </div>
              </div>
              <div className="space-y-3">
                <Label>الحد الأدنى بالأيام (للفعاليات)</Label>
                <div className="flex items-center gap-4">
                  <Slider
                    value={[settings.minBookingDays]}
                    onValueChange={([value]) => setSettings(s => ({ ...s, minBookingDays: value }))}
                    min={1}
                    max={7}
                    step={1}
                    className="flex-1"
                  />
                  <span className="w-16 text-center font-semibold text-[var(--nasaq-primary)]">
                    {settings.minBookingDays} يوم
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cancellation Policy */}
        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Ban className="w-5 h-5 text-[var(--nasaq-primary)]" />
              سياسة الإلغاء
            </CardTitle>
            <CardDescription>حدد شروط إلغاء الحجوزات</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label>مهلة الإلغاء المجاني (بالساعات)</Label>
                <Select 
                  value={settings.cancellationHours.toString()}
                  onValueChange={(value) => setSettings(s => ({ ...s, cancellationHours: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="12">12 ساعة</SelectItem>
                    <SelectItem value="24">24 ساعة</SelectItem>
                    <SelectItem value="48">48 ساعة</SelectItem>
                    <SelectItem value="72">72 ساعة</SelectItem>
                    <SelectItem value="168">أسبوع</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500">
                  يمكن للعميل الإلغاء مجاناً قبل {settings.cancellationHours} ساعة من موعد الحجز
                </p>
              </div>
              <div className="space-y-3">
                <Label>نسبة الخصم عند الإلغاء المتأخر</Label>
                <div className="flex items-center gap-4">
                  <Slider
                    value={[settings.cancellationPenalty]}
                    onValueChange={([value]) => setSettings(s => ({ ...s, cancellationPenalty: value }))}
                    min={0}
                    max={100}
                    step={5}
                    className="flex-1"
                  />
                  <span className="w-16 text-center font-semibold text-red-600">
                    {settings.cancellationPenalty}%
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
              <div className="flex gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                <div className="text-sm text-amber-800">
                  <p className="font-medium mb-1">مثال على سياسة الإلغاء</p>
                  <p>
                    إذا ألغى العميل قبل {settings.cancellationHours} ساعة: استرداد كامل المبلغ.
                    بعد ذلك: يُخصم {settings.cancellationPenalty}% من قيمة الحجز.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Advance Booking */}
        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[var(--nasaq-primary)]" />
              الحجز المسبق
            </CardTitle>
            <CardDescription>حدد نطاق الحجز المسموح</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label>أقصى فترة للحجز المسبق</Label>
                <Select 
                  value={settings.advanceBookingDays.toString()}
                  onValueChange={(value) => setSettings(s => ({ ...s, advanceBookingDays: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">شهر واحد</SelectItem>
                    <SelectItem value="60">شهرين</SelectItem>
                    <SelectItem value="90">3 أشهر</SelectItem>
                    <SelectItem value="180">6 أشهر</SelectItem>
                    <SelectItem value="365">سنة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-3">
                <Label>الحد الأدنى للحجز المسبق (بالساعات)</Label>
                <Select 
                  value={settings.minAdvanceHours.toString()}
                  onValueChange={(value) => setSettings(s => ({ ...s, minAdvanceHours: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">ساعة واحدة</SelectItem>
                    <SelectItem value="2">ساعتين</SelectItem>
                    <SelectItem value="4">4 ساعات</SelectItem>
                    <SelectItem value="12">12 ساعة</SelectItem>
                    <SelectItem value="24">24 ساعة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-gray-100">
              <div>
                <h4 className="font-medium text-gray-900">السماح بالحجز في نفس اليوم</h4>
                <p className="text-sm text-gray-500">يمكن للعملاء الحجز لنفس اليوم</p>
              </div>
              <Switch
                checked={settings.allowSameDay}
                onCheckedChange={(checked) => setSettings(s => ({ ...s, allowSameDay: checked }))}
              />
            </div>
          </CardContent>
        </Card>

        {/* Additional Settings */}
        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Settings className="w-5 h-5 text-[var(--nasaq-primary)]" />
              إعدادات إضافية
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl border border-gray-100">
              <div>
                <h4 className="font-medium text-gray-900">التأكيد التلقائي</h4>
                <p className="text-sm text-gray-500">تأكيد الحجوزات تلقائياً بدون مراجعة</p>
              </div>
              <Switch
                checked={settings.autoConfirm}
                onCheckedChange={(checked) => setSettings(s => ({ ...s, autoConfirm: checked }))}
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-gray-100">
              <div>
                <h4 className="font-medium text-gray-900">طلب عربون</h4>
                <p className="text-sm text-gray-500">طلب دفع مقدم عند الحجز</p>
              </div>
              <Switch
                checked={settings.requireDeposit}
                onCheckedChange={(checked) => setSettings(s => ({ ...s, requireDeposit: checked }))}
              />
            </div>

            {settings.requireDeposit && (
              <div className="mr-4 p-4 bg-purple-50 rounded-xl">
                <Label className="mb-3 block">نسبة العربون</Label>
                <div className="flex items-center gap-4">
                  <Slider
                    value={[settings.depositPercentage]}
                    onValueChange={([value]) => setSettings(s => ({ ...s, depositPercentage: value }))}
                    min={10}
                    max={100}
                    step={5}
                    className="flex-1"
                  />
                  <span className="w-16 text-center font-semibold text-[var(--nasaq-primary)]">
                    {settings.depositPercentage}%
                  </span>
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-4 pt-4">
              <div className="space-y-3">
                <Label>مدة الفترة الواحدة (بالدقائق)</Label>
                <Select 
                  value={settings.slotDuration.toString()}
                  onValueChange={(value) => setSettings(s => ({ ...s, slotDuration: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 دقيقة</SelectItem>
                    <SelectItem value="60">ساعة</SelectItem>
                    <SelectItem value="90">ساعة ونصف</SelectItem>
                    <SelectItem value="120">ساعتين</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-3">
                <Label>وقت الفاصل بين الحجوزات</Label>
                <Select 
                  value={settings.bufferTime.toString()}
                  onValueChange={(value) => setSettings(s => ({ ...s, bufferTime: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">بدون فاصل</SelectItem>
                    <SelectItem value="15">15 دقيقة</SelectItem>
                    <SelectItem value="30">30 دقيقة</SelectItem>
                    <SelectItem value="60">ساعة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Info Note */}
        <Card className="border-blue-200 bg-blue-50/50">
          <CardContent className="p-4">
            <div className="flex gap-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">ملاحظة</p>
                <p className="text-blue-700">
                  هذه الإعدادات تنطبق على جميع خدماتك. يمكنك تخصيص إعدادات مختلفة لكل خدمة من صفحة تعديل الخدمة.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
