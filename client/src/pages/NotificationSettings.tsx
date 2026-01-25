import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Bell, Mail, MessageCircle, Save } from "lucide-react";

export default function NotificationSettings() {
  const { user } = useAuth();
  const [settings, setSettings] = useState({
    emailNotifications: true,
    whatsappNotifications: false,
    bookingNotifications: true,
    paymentNotifications: true,
    reminderNotifications: true,
    marketingNotifications: false,
    whatsappNumber: '',
  });

  const handleSave = () => {
    // TODO: حفظ الإعدادات في قاعدة البيانات
    toast.success("تم حفظ إعدادات الإشعارات بنجاح");
  };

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
            <Link href="/dashboard">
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
                checked={settings.emailNotifications}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, emailNotifications: checked })
                }
              />
            </div>

            {/* الواتساب */}
            <div className="space-y-3">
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
                  checked={settings.whatsappNotifications}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, whatsappNotifications: checked })
                  }
                />
              </div>
              
              {settings.whatsappNotifications && (
                <div className="mr-8 space-y-2">
                  <Label htmlFor="whatsapp-number">رقم الواتساب</Label>
                  <Input
                    id="whatsapp-number"
                    type="tel"
                    placeholder="+966 5X XXX XXXX"
                    value={settings.whatsappNumber}
                    onChange={(e) =>
                      setSettings({ ...settings, whatsappNumber: e.target.value })
                    }
                    dir="ltr"
                  />
                  <p className="text-xs text-muted-foreground">
                    يرجى إدخال رقم الواتساب بصيغة دولية (مثال: +966501234567)
                  </p>
                </div>
              )}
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
                checked={settings.bookingNotifications}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, bookingNotifications: checked })
                }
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
                checked={settings.paymentNotifications}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, paymentNotifications: checked })
                }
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
                checked={settings.reminderNotifications}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, reminderNotifications: checked })
                }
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
                checked={settings.marketingNotifications}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, marketingNotifications: checked })
                }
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
        <div className="flex justify-end">
          <Button onClick={handleSave} size="lg">
            <Save className="w-4 h-4 ml-2" />
            حفظ الإعدادات
          </Button>
        </div>
      </div>
    </div>
  );
}
