import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";
import { 
  ArrowRight, 
  Percent, 
  Clock, 
  CreditCard, 
  Banknote, 
  Building2,
  RefreshCw,
  Bell,
  FileText,
  Save,
  Loader2
} from "lucide-react";

export default function DepositSettings() {
  const [, setLocation] = useLocation();
  
  // جلب الإعدادات الحالية
  const { data: settings, isLoading } = trpc.depositSettings.get.useQuery();
  
  // حالة النموذج
  const [formData, setFormData] = useState({
    isEnabled: false,
    depositPercentage: 25,
    allowCustomPercentage: false,
    minPercentage: 10,
    maxPercentage: 50,
    remainingDueType: "before_event" as "before_event" | "on_arrival" | "after_event" | "custom",
    remainingDueDays: 3,
    allowOnlinePayment: true,
    allowCashPayment: true,
    allowBankTransfer: true,
    refundPolicy: "partial_refund" as "full_refund" | "partial_refund" | "no_refund",
    refundPercentage: 50,
    refundDeadlineDays: 7,
    sendReminderBeforeDue: true,
    reminderDaysBefore: 2,
    depositTerms: "",
  });
  
  // تحديث البيانات عند تحميل الإعدادات
  useState(() => {
    if (settings) {
      setFormData({
        isEnabled: settings.isEnabled,
        depositPercentage: settings.depositPercentage,
        allowCustomPercentage: settings.allowCustomPercentage || false,
        minPercentage: settings.minPercentage || 10,
        maxPercentage: settings.maxPercentage || 50,
        remainingDueType: settings.remainingDueType,
        remainingDueDays: settings.remainingDueDays || 3,
        allowOnlinePayment: settings.allowOnlinePayment ?? true,
        allowCashPayment: settings.allowCashPayment ?? true,
        allowBankTransfer: settings.allowBankTransfer ?? true,
        refundPolicy: settings.refundPolicy,
        refundPercentage: settings.refundPercentage || 50,
        refundDeadlineDays: settings.refundDeadlineDays || 7,
        sendReminderBeforeDue: settings.sendReminderBeforeDue ?? true,
        reminderDaysBefore: settings.reminderDaysBefore || 2,
        depositTerms: settings.depositTerms || "",
      });
    }
  });
  
  // حفظ الإعدادات
  const updateMutation = trpc.depositSettings.update.useMutation({
    onSuccess: () => {
      toast.success("تم حفظ إعدادات العربون بنجاح");
    },
    onError: (error) => {
      toast.error("فشل في حفظ الإعدادات: " + error.message);
    },
  });
  
  const handleSave = () => {
    updateMutation.mutate(formData);
  };
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-background pb-20" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b">
        <div className="container flex items-center gap-4 h-14">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/vendor/more")}>
            <ArrowRight className="h-5 w-5" />
          </Button>
          <h1 className="font-semibold">إعدادات العربون</h1>
        </div>
      </header>
      
      <div className="container py-4 space-y-4">
        {/* تفعيل العربون */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">تفعيل نظام العربون</CardTitle>
                <CardDescription>
                  السماح للعملاء بدفع جزء من المبلغ مقدماً
                </CardDescription>
              </div>
              <Switch
                checked={formData.isEnabled}
                onCheckedChange={(checked) => setFormData({ ...formData, isEnabled: checked })}
              />
            </div>
          </CardHeader>
        </Card>
        
        {formData.isEnabled && (
          <>
            {/* نسبة العربون */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Percent className="h-5 w-5" />
                  نسبة العربون
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>النسبة الافتراضية</Label>
                    <span className="text-2xl font-bold text-primary">
                      {formData.depositPercentage}%
                    </span>
                  </div>
                  <Slider
                    value={[formData.depositPercentage]}
                    onValueChange={([value]) => setFormData({ ...formData, depositPercentage: value })}
                    min={10}
                    max={100}
                    step={5}
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>10%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-4 border-t">
                  <div>
                    <Label>السماح للعميل باختيار النسبة</Label>
                    <p className="text-sm text-muted-foreground">
                      يمكن للعميل اختيار نسبة عربون مختلفة
                    </p>
                  </div>
                  <Switch
                    checked={formData.allowCustomPercentage}
                    onCheckedChange={(checked) => setFormData({ ...formData, allowCustomPercentage: checked })}
                  />
                </div>
                
                {formData.allowCustomPercentage && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>الحد الأدنى</Label>
                      <Input
                        type="number"
                        value={formData.minPercentage}
                        onChange={(e) => setFormData({ ...formData, minPercentage: Number(e.target.value) })}
                        min={5}
                        max={100}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>الحد الأقصى</Label>
                      <Input
                        type="number"
                        value={formData.maxPercentage}
                        onChange={(e) => setFormData({ ...formData, maxPercentage: Number(e.target.value) })}
                        min={5}
                        max={100}
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* موعد سداد المتبقي */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  موعد سداد المتبقي
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>متى يجب سداد المبلغ المتبقي؟</Label>
                  <Select
                    value={formData.remainingDueType}
                    onValueChange={(value: typeof formData.remainingDueType) => 
                      setFormData({ ...formData, remainingDueType: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="before_event">قبل الموعد بأيام</SelectItem>
                      <SelectItem value="on_arrival">عند الحضور</SelectItem>
                      <SelectItem value="after_event">بعد الموعد</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                {formData.remainingDueType === "before_event" && (
                  <div className="space-y-2">
                    <Label>عدد الأيام قبل الموعد</Label>
                    <Input
                      type="number"
                      value={formData.remainingDueDays}
                      onChange={(e) => setFormData({ ...formData, remainingDueDays: Number(e.target.value) })}
                      min={1}
                      max={30}
                    />
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* طرق دفع المتبقي */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">طرق دفع المتبقي المسموحة</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-5 w-5 text-muted-foreground" />
                    <Label>الدفع الإلكتروني</Label>
                  </div>
                  <Switch
                    checked={formData.allowOnlinePayment}
                    onCheckedChange={(checked) => setFormData({ ...formData, allowOnlinePayment: checked })}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Banknote className="h-5 w-5 text-muted-foreground" />
                    <Label>الدفع النقدي</Label>
                  </div>
                  <Switch
                    checked={formData.allowCashPayment}
                    onCheckedChange={(checked) => setFormData({ ...formData, allowCashPayment: checked })}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Building2 className="h-5 w-5 text-muted-foreground" />
                    <Label>التحويل البنكي</Label>
                  </div>
                  <Switch
                    checked={formData.allowBankTransfer}
                    onCheckedChange={(checked) => setFormData({ ...formData, allowBankTransfer: checked })}
                  />
                </div>
              </CardContent>
            </Card>
            
            {/* سياسة الاسترداد */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <RefreshCw className="h-5 w-5" />
                  سياسة استرداد العربون
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>سياسة الاسترداد</Label>
                  <Select
                    value={formData.refundPolicy}
                    onValueChange={(value: typeof formData.refundPolicy) => 
                      setFormData({ ...formData, refundPolicy: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full_refund">استرداد كامل</SelectItem>
                      <SelectItem value="partial_refund">استرداد جزئي</SelectItem>
                      <SelectItem value="no_refund">بدون استرداد</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                {formData.refundPolicy === "partial_refund" && (
                  <div className="space-y-2">
                    <Label>نسبة الاسترداد</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={formData.refundPercentage}
                        onChange={(e) => setFormData({ ...formData, refundPercentage: Number(e.target.value) })}
                        min={0}
                        max={100}
                      />
                      <span className="text-muted-foreground">%</span>
                    </div>
                  </div>
                )}
                
                <div className="space-y-2">
                  <Label>آخر موعد للاسترداد (قبل الحدث بأيام)</Label>
                  <Input
                    type="number"
                    value={formData.refundDeadlineDays}
                    onChange={(e) => setFormData({ ...formData, refundDeadlineDays: Number(e.target.value) })}
                    min={0}
                    max={30}
                  />
                </div>
              </CardContent>
            </Card>
            
            {/* التذكيرات */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  تذكيرات الدفع
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>إرسال تذكير قبل موعد السداد</Label>
                    <p className="text-sm text-muted-foreground">
                      تذكير العميل بموعد سداد المتبقي
                    </p>
                  </div>
                  <Switch
                    checked={formData.sendReminderBeforeDue}
                    onCheckedChange={(checked) => setFormData({ ...formData, sendReminderBeforeDue: checked })}
                  />
                </div>
                
                {formData.sendReminderBeforeDue && (
                  <div className="space-y-2">
                    <Label>إرسال التذكير قبل الموعد بـ</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={formData.reminderDaysBefore}
                        onChange={(e) => setFormData({ ...formData, reminderDaysBefore: Number(e.target.value) })}
                        min={1}
                        max={7}
                      />
                      <span className="text-muted-foreground">أيام</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* شروط العربون */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  شروط وأحكام العربون
                </CardTitle>
                <CardDescription>
                  تظهر للعميل عند اختيار الدفع بالعربون
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={formData.depositTerms}
                  onChange={(e) => setFormData({ ...formData, depositTerms: e.target.value })}
                  placeholder="أدخل شروط وأحكام العربون..."
                  rows={4}
                />
              </CardContent>
            </Card>
          </>
        )}
        
        {/* زر الحفظ */}
        <Button 
          className="w-full" 
          size="lg"
          onClick={handleSave}
          disabled={updateMutation.isPending}
        >
          {updateMutation.isPending ? (
            <Loader2 className="h-5 w-5 animate-spin ml-2" />
          ) : (
            <Save className="h-5 w-5 ml-2" />
          )}
          حفظ الإعدادات
        </Button>
      </div>
    </div>
  );
}
