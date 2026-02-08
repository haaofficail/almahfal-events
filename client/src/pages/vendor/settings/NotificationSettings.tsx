
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Bell, Loader2 } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";
import { useEffect, useState } from "react";

// Define the shape of the notification settings state
interface NotificationSettingsState {
  newBookingNotifications: boolean;
  cancellationNotifications: boolean;
  reviewNotifications: boolean;
  messageNotifications: boolean;
  paymentNotifications: boolean;
}

const NotificationSettings = () => {
  const { toast } = useToast();
  const [settings, setSettings] = useState<NotificationSettingsState>({ 
    newBookingNotifications: false,
    cancellationNotifications: false,
    reviewNotifications: false,
    messageNotifications: false,
    paymentNotifications: false,
  });

  // 1. Fetch vendor profile data
  const { data: profile, isLoading, error } = trpc.vendor.getProfile.useQuery();

  // 2. Setup mutation for updating the profile
  const updateProfileMutation = trpc.vendor.updateProfile.useMutation({
    onSuccess: () => {
      toast({
        title: "تم الحفظ بنجاح",
        description: "تم تحديث إعدادات الإشعارات الخاصة بك.",
      });
    },
    onError: (error) => {
      toast({
        title: "خطأ في الحفظ",
        description: error.message || "لم نتمكن من حفظ التغييرات. يرجى المحاولة مرة أخرى.",
        variant: "destructive",
      });
    },
  });

  // Effect to populate local state once data is fetched
  useEffect(() => {
    if (profile?.socialMedia) {
      try {
        const parsed = typeof profile.socialMedia === 'string' ? JSON.parse(profile.socialMedia) : profile.socialMedia;
        if (parsed?.notificationSettings) {
          const ns = parsed.notificationSettings;
          setSettings({
            newBookingNotifications: !!ns.newBookingNotifications,
            cancellationNotifications: !!ns.cancellationNotifications,
            reviewNotifications: !!ns.reviewNotifications,
            messageNotifications: !!ns.messageNotifications,
            paymentNotifications: !!ns.paymentNotifications,
          });
        }
      } catch { /* ignore parse errors */ }
    }
  }, [profile]);

  const handleSwitchChange = (key: keyof NotificationSettingsState, value: boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Store notification settings inside socialMedia JSON
    const existingSocial = profile?.socialMedia ? (typeof profile.socialMedia === 'string' ? JSON.parse(profile.socialMedia) : profile.socialMedia) : {};
    updateProfileMutation.mutate({ socialMedia: JSON.stringify({ ...existingSocial, notificationSettings: settings }) });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mr-4 text-muted-foreground">جاري تحميل الإعدادات...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 bg-destructive/10 rounded-lg">
        <Bell className="h-8 w-8 text-destructive" />
        <p className="mt-4 text-destructive font-semibold">حدث خطأ أثناء جلب الإعدادات</p>
        <p className="text-muted-foreground">{error.message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>إعدادات الإشعارات</CardTitle>
          <CardDescription>
            تحكم في الإشعارات التي تصلك عبر البريد الإلكتر الإلكتروني والتنبيهات داخل المنصة.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h4 className="font-medium">إشعارات الحجوزات الجديدة</h4>
              <p className="text-sm text-muted-foreground">تلقي إشعار عند وصول حجز جديد.</p>
            </div>
            <Switch
              checked={settings.newBookingNotifications}
              onCheckedChange={(value) => handleSwitchChange("newBookingNotifications", value)}
              aria-label="إشعارات الحجوزات الجديدة"
            />
          </div>
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h4 className="font-medium">إشعارات الإلغاء</h4>
              <p className="text-sm text-muted-foreground">تلقي إشعار عند إلغاء العميل للحجز.</p>
            </div>
            <Switch
              checked={settings.cancellationNotifications}
              onCheckedChange={(value) => handleSwitchChange("cancellationNotifications", value)}
              aria-label="إشعارات الإلغاء"
            />
          </div>
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h4 className="font-medium">إشعارات التقييمات الجديدة</h4>
              <p className="text-sm text-muted-foreground">تلقي إشعار عند إضافة تقييم جديد من عميل.</p>
            </div>
            <Switch
              checked={settings.reviewNotifications}
              onCheckedChange={(value) => handleSwitchChange("reviewNotifications", value)}
              aria-label="إشعارات التقييمات الجديدة"
            />
          </div>
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h4 className="font-medium">إشعارات الرسائل الجديدة</h4>
              <p className="text-sm text-muted-foreground">تلقي إشعار عند وصول رسالة جديدة من عميل.</p>
            </div>
            <Switch
              checked={settings.messageNotifications}
              onCheckedChange={(value) => handleSwitchChange("messageNotifications", value)}
              aria-label="إشعارات الرسائل الجديدة"
            />
          </div>
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h4 className="font-medium">إشعارات عمليات الدفع</h4>
              <p className="text-sm text-muted-foreground">تلقي إشعار عند إتمام عمليات الدفع واستلام الأموال.</p>
            </div>
            <Switch
              checked={settings.paymentNotifications}
              onCheckedChange={(value) => handleSwitchChange("paymentNotifications", value)}
              aria-label="إشعارات عمليات الدفع"
            />
          </div>
        </CardContent>
        <CardFooter className="border-t px-5 py-4">
          <Button type="submit" disabled={updateProfileMutation.isPending}>
            {updateProfileMutation.isPending ? (
              <><Loader2 className="ml-2 h-4 w-4 animate-spin" /> جاري الحفظ...</>
            ) : (
              "حفظ التغييرات"
            )}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
};

export default NotificationSettings;
