import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { 
  ArrowRight, 
  Bell, 
  MessageSquare, 
  Calendar,
  CreditCard,
  Star,
  Users,
  Save,
  Loader2,
  Smartphone,
  Mail,
  Volume2
} from "lucide-react";

// ألوان نسق الرسمية
const nasaqColors = {
  primary: "var(--souq-primary)",
  primaryLight: "var(--souq-primary-light)",
  primaryDark: "var(--souq-primary-dark)",
  gradient: "linear-gradient(135deg, var(--souq-primary) 0%, #5B21B6 100%)",
};

interface NotificationSetting {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  email: boolean;
  push: boolean;
  sms: boolean;
}

export default function VendorNotificationSettings() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  const [settings, setSettings] = useState<NotificationSetting[]>([
    {
      id: "new_booking",
      title: "حجز جديد",
      description: "عند استلام طلب حجز جديد",
      icon: <Calendar className="w-5 h-5" />,
      email: true,
      push: true,
      sms: true,
    },
    {
      id: "booking_cancelled",
      title: "إلغاء حجز",
      description: "عند إلغاء حجز من قبل العميل",
      icon: <Calendar className="w-5 h-5" />,
      email: true,
      push: true,
      sms: false,
    },
    {
      id: "new_message",
      title: "رسالة جديدة",
      description: "عند استلام رسالة من عميل",
      icon: <MessageSquare className="w-5 h-5" />,
      email: true,
      push: true,
      sms: false,
    },
    {
      id: "payment_received",
      title: "دفعة مستلمة",
      description: "عند استلام دفعة من عميل",
      icon: <CreditCard className="w-5 h-5" />,
      email: true,
      push: true,
      sms: true,
    },
    {
      id: "payout_sent",
      title: "تحويل للحساب",
      description: "عند تحويل مستحقاتك للحساب البنكي",
      icon: <CreditCard className="w-5 h-5" />,
      email: true,
      push: true,
      sms: true,
    },
    {
      id: "new_review",
      title: "تقييم جديد",
      description: "عند استلام تقييم من عميل",
      icon: <Star className="w-5 h-5" />,
      email: true,
      push: true,
      sms: false,
    },
    {
      id: "new_follower",
      title: "متابع جديد",
      description: "عند متابعة عميل لمنشأتك",
      icon: <Users className="w-5 h-5" />,
      email: false,
      push: true,
      sms: false,
    },
    {
      id: "booking_reminder",
      title: "تذكير بالحجوزات",
      description: "تذكير يومي بحجوزات اليوم",
      icon: <Bell className="w-5 h-5" />,
      email: true,
      push: true,
      sms: false,
    },
  ]);

  const [globalSettings, setGlobalSettings] = useState({
    soundEnabled: true,
    quietHoursEnabled: false,
    quietHoursStart: "22:00",
    quietHoursEnd: "08:00",
  });

  const toggleSetting = (id: string, channel: "email" | "push" | "sms") => {
    setSettings(prev => prev.map(setting => {
      if (setting.id === id) {
        return { ...setting, [channel]: !setting[channel] };
      }
      return setting;
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // حفظ الإعدادات في localStorage مؤقتاً
      localStorage.setItem("vendor_notification_settings", JSON.stringify({
        settings,
        globalSettings,
      }));
      
      toast({
        title: "تم الحفظ",
        description: "تم تحديث إعدادات الإشعارات بنجاح",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // تحميل الإعدادات المحفوظة
  useEffect(() => {
    const saved = localStorage.getItem("vendor_notification_settings");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.settings) setSettings(parsed.settings);
        if (parsed.globalSettings) setGlobalSettings(parsed.globalSettings);
      } catch (e) {
        console.error("Error loading notification settings:", e);
      }
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white" dir="rtl">
      {/* الهيدر */}
      <div 
        className="sticky top-0 z-50 px-4 py-3 text-white"
        style={{ background: nasaqColors.gradient }}
      >
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <button 
            onClick={() => navigate("/vendor")}
            className="p-2 hover:bg-white/20 rounded-full transition-colors"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold">الإشعارات</h1>
            <p className="text-sm text-white/80">إدارة تفضيلات الإشعارات</p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-6 pb-24">
        {/* الإعدادات العامة */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Volume2 className="w-5 h-5" style={{ color: nasaqColors.primary }} />
              الإعدادات العامة
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Volume2 className="w-5 h-5 text-gray-600" />
                <div>
                  <p className="font-medium">صوت الإشعارات</p>
                  <p className="text-sm text-gray-500">تشغيل صوت عند وصول إشعار</p>
                </div>
              </div>
              <Switch
                checked={globalSettings.soundEnabled}
                onCheckedChange={(checked) => setGlobalSettings({ ...globalSettings, soundEnabled: checked })}
              />
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-gray-600" />
                <div>
                  <p className="font-medium">وضع الهدوء</p>
                  <p className="text-sm text-gray-500">إيقاف الإشعارات في أوقات محددة</p>
                </div>
              </div>
              <Switch
                checked={globalSettings.quietHoursEnabled}
                onCheckedChange={(checked) => setGlobalSettings({ ...globalSettings, quietHoursEnabled: checked })}
              />
            </div>

            {globalSettings.quietHoursEnabled && (
              <div className="grid grid-cols-2 gap-4 p-3 bg-purple-50 rounded-lg">
                <div className="space-y-1">
                  <Label className="text-sm">من الساعة</Label>
                  <input
                    type="time"
                    value={globalSettings.quietHoursStart}
                    onChange={(e) => setGlobalSettings({ ...globalSettings, quietHoursStart: e.target.value })}
                    className="w-full p-2 border rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-sm">إلى الساعة</Label>
                  <input
                    type="time"
                    value={globalSettings.quietHoursEnd}
                    onChange={(e) => setGlobalSettings({ ...globalSettings, quietHoursEnd: e.target.value })}
                    className="w-full p-2 border rounded-lg"
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* قنوات الإشعارات */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">قنوات الإشعارات</CardTitle>
            <CardDescription>اختر كيف تريد استلام كل نوع من الإشعارات</CardDescription>
          </CardHeader>
          <CardContent>
            {/* رأس الجدول */}
            <div className="grid grid-cols-4 gap-4 pb-3 border-b mb-4">
              <div className="col-span-1"></div>
              <div className="flex flex-col items-center">
                <Mail className="w-4 h-4 text-gray-500 mb-1" />
                <span className="text-xs text-gray-500">بريد</span>
              </div>
              <div className="flex flex-col items-center">
                <Smartphone className="w-4 h-4 text-gray-500 mb-1" />
                <span className="text-xs text-gray-500">تطبيق</span>
              </div>
              <div className="flex flex-col items-center">
                <MessageSquare className="w-4 h-4 text-gray-500 mb-1" />
                <span className="text-xs text-gray-500">SMS</span>
              </div>
            </div>

            {/* قائمة الإشعارات */}
            <div className="space-y-3">
              {settings.map((setting) => (
                <div 
                  key={setting.id}
                  className="grid grid-cols-4 gap-4 items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="col-span-1 flex items-center gap-2">
                    <div className="p-1.5 bg-purple-100 rounded-lg" style={{ color: nasaqColors.primary }}>
                      {setting.icon}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{setting.title}</p>
                      <p className="text-xs text-gray-500 hidden sm:block">{setting.description}</p>
                    </div>
                  </div>
                  <div className="flex justify-center">
                    <Switch
                      checked={setting.email}
                      onCheckedChange={() => toggleSetting(setting.id, "email")}
                    />
                  </div>
                  <div className="flex justify-center">
                    <Switch
                      checked={setting.push}
                      onCheckedChange={() => toggleSetting(setting.id, "push")}
                    />
                  </div>
                  <div className="flex justify-center">
                    <Switch
                      checked={setting.sms}
                      onCheckedChange={() => toggleSetting(setting.id, "sms")}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* ملاحظة */}
        <Card className="border-0 shadow-lg bg-blue-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Bell className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <h3 className="font-semibold text-blue-900">ملاحظة</h3>
                <p className="text-sm text-blue-800 mt-1">
                  إشعارات SMS قد تكون مدفوعة حسب باقتك. تأكد من تفعيل الإشعارات في متصفحك لاستلام إشعارات التطبيق.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* زر الحفظ الثابت */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t shadow-lg">
        <div className="max-w-4xl mx-auto">
          <Button
            onClick={handleSave}
            disabled={isLoading}
            className="w-full h-12 text-lg font-semibold text-white"
            style={{ background: nasaqColors.gradient }}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                جاري الحفظ...
              </>
            ) : (
              <>
                <Save className="w-5 h-5 ml-2" />
                حفظ الإعدادات
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
