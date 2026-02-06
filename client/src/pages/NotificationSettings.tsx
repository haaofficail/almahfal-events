import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/contexts/ToastContext";
import { useState, useEffect } from "react";
import { Link } from "wouter";
import { ArrowRight, Bell, Mail, MessageCircle, Save, Smartphone, MessageSquare, Clock } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function NotificationSettings() {
  const { user } = useAuth();
  const { success, error } = useToast();
  const utils = trpc.useUtils();
  
  const { data: preferences, isLoading } = trpc.notifications.getMyPreferences.useQuery(undefined, {
    enabled: !!user
  });
  
  const updatePreferences = trpc.notifications.updateMyPreferences.useMutation({
    onSuccess: () => {
      success('تم الحفظ', 'تم حفظ إعدادات الإشعارات بنجاح');
      utils.notifications.getMyPreferences.invalidate();
    },
    onError: () => {
      error('خطأ', 'فشل حفظ الإعدادات');
    },
  });

  const [localPrefs, setLocalPrefs] = useState(preferences);

  useEffect(() => {
    if (preferences && !localPrefs) {
      setLocalPrefs(preferences);
    }
  }, [preferences]);

  const handleToggle = (key: string, value: boolean) => {
    setLocalPrefs((prev: any) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    if (!localPrefs) return;
    const { id, userId, createdAt, updatedAt, ...updateData } = localPrefs as any;
    updatePreferences.mutate(updateData);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-64"></div>
          <div className="h-32 bg-muted rounded w-96"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-lg text-muted-foreground mb-4">يجب تسجيل الدخول لعرض الإعدادات</p>
            <Link href="/api/oauth/login">
              <Button>تسجيل الدخول</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-saudi">
        <div className="container py-4">
          <div className="flex items-center gap-4">
            <Link href="/mahfal/dashboard">
              <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
                <ArrowRight className="w-4 h-4 ml-2" />
                رجوع
              </Button>
            </Link>
            <h1 className="text-2xl font-bold">إعدادات الإشعارات</h1>
          </div>
        </div>
      </header>

      <div className="container py-8 max-w-3xl">
        {/* قنوات الإشعارات */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              قنوات الإشعارات
            </CardTitle>
            <CardDescription>
              اختر كيف تريد استلام الإشعارات
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* داخل التطبيق */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="in-app-notifications" className="text-base font-medium">
                    داخل التطبيق
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    الإشعارات التي تظهر في أيقونة الجرس
                  </p>
                </div>
              </div>
              <Switch
                id="in-app-notifications"
                checked={localPrefs?.inAppEnabled}
                onCheckedChange={(checked) => handleToggle('inAppEnabled', checked)}
              />
            </div>

            {/* البريد الإلكتروني */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="email-notifications" className="text-base font-medium">
                    البريد الإلكتروني
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    استلام الإشعارات عبر البريد الإلكتروني
                  </p>
                </div>
              </div>
              <Switch
                id="email-notifications"
                checked={localPrefs?.emailEnabled}
                onCheckedChange={(checked) => handleToggle('emailEnabled', checked)}
              />
            </div>

            {/* الواتساب */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MessageCircle className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="whatsapp-notifications" className="text-base font-medium">
                    الواتساب
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    استلام الإشعارات عبر الواتساب
                  </p>
                </div>
              </div>
              <Switch
                id="whatsapp-notifications"
                checked={localPrefs?.whatsappEnabled}
                onCheckedChange={(checked) => handleToggle('whatsappEnabled', checked)}
              />
            </div>

            {/* Push Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Smartphone className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="push-notifications" className="text-base font-medium">
                    إشعارات المتصفح
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    استلام الإشعارات حتى عند إغلاق التطبيق
                  </p>
                </div>
              </div>
              <Switch
                id="push-notifications"
                checked={localPrefs?.pushEnabled}
                onCheckedChange={(checked) => handleToggle('pushEnabled', checked)}
              />
            </div>

            {/* SMS */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="sms-notifications" className="text-base font-medium">
                    الرسائل النصية (SMS)
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    استلام الإشعارات عبر الرسائل النصية
                  </p>
                </div>
              </div>
              <Switch
                id="sms-notifications"
                checked={localPrefs?.smsEnabled}
                onCheckedChange={(checked) => handleToggle('smsEnabled', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* أنواع الإشعارات */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>أنواع الإشعارات</CardTitle>
            <CardDescription>
              اختر أنواع الإشعارات التي تريد استلامها
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="booking-notifications" className="text-base font-medium">
                  إشعارات الحجوزات
                </Label>
                <p className="text-sm text-muted-foreground">
                  تأكيدات الحجز، التحديثات، والإلغاءات
                </p>
              </div>
              <Switch
                id="booking-notifications"
                checked={localPrefs?.emailBookings}
                onCheckedChange={(checked) => handleToggle('emailBookings', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="payment-notifications" className="text-base font-medium">
                  إشعارات المدفوعات
                </Label>
                <p className="text-sm text-muted-foreground">
                  تأكيدات الدفع والفواتير
                </p>
              </div>
              <Switch
                id="payment-notifications"
                checked={localPrefs?.emailPayments}
                onCheckedChange={(checked) => handleToggle('emailPayments', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="reminder-notifications" className="text-base font-medium">
                  التذكيرات
                </Label>
                <p className="text-sm text-muted-foreground">
                  تذكيرات قبل موعد الحجز
                </p>
              </div>
              <Switch
                id="reminder-notifications"
                checked={localPrefs?.emailReminders}
                onCheckedChange={(checked) => handleToggle('emailReminders', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="marketing-notifications" className="text-base font-medium">
                  العروض والتسويق
                </Label>
                <p className="text-sm text-muted-foreground">
                  عروض خاصة وأخبار المنصة
                </p>
              </div>
              <Switch
                id="marketing-notifications"
                checked={localPrefs?.emailPromotions}
                onCheckedChange={(checked) => handleToggle('emailPromotions', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* معلومات إضافية */}
        <Card className="mb-6 bg-muted/50">
          <CardContent className="p-6">
            <h3 className="font-bold mb-2">💡 نصيحة</h3>
            <p className="text-sm text-muted-foreground">
              لضمان عدم تفويت أي تحديثات مهمة، ننصح بتفعيل إشعارات الحجوزات والمدفوعات على الأقل.
              يمكنك تعطيل إشعارات التسويق إذا كنت لا ترغب في استلام العروض الترويجية.
            </p>
          </CardContent>
        </Card>

        {/* زر الحفظ */}
        <div className="flex justify-end gap-3">
          <Button 
            variant="outline" 
            onClick={() => setLocalPrefs(preferences)}
          >
            إلغاء
          </Button>
          <Button 
            onClick={handleSave} 
            size="lg"
            disabled={updatePreferences.isPending}
          >
            <Save className="w-4 h-4 ml-2" />
            {updatePreferences.isPending ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
          </Button>
        </div>
      </div>
    </div>
  );
}
