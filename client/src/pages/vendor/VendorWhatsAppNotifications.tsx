/**
 * VendorWhatsAppNotifications - إعدادات الإشعارات التلقائية واتساب للمورد
 * يتيح للمورد تفعيل/تعطيل إشعارات واتساب لأحداث الحجوزات
 */
import { useState, useEffect } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  Bell, ChevronLeft, Loader2, Save, CheckCircle2,
  Calendar, CreditCard, XCircle, Clock, Star,
  MessageSquare, Settings, Smartphone, ToggleLeft, ToggleRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const NASAQ_BLUE = "var(--nasaq-primary)";

// Event types with their metadata
const EVENT_TYPES = [
  { key: "booking_created", label: "حجز جديد", desc: "عند إنشاء حجز جديد", icon: Calendar, group: "الحجوزات" },
  { key: "booking_confirmed", label: "تأكيد الحجز", desc: "عند تأكيد الحجز من المورد", icon: CheckCircle2, group: "الحجوزات" },
  { key: "booking_cancelled", label: "إلغاء الحجز", desc: "عند إلغاء الحجز", icon: XCircle, group: "الحجوزات" },
  { key: "booking_reminder", label: "تذكير بالحجز", desc: "تذكير قبل موعد الحجز", icon: Clock, group: "الحجوزات" },
  { key: "booking_completed", label: "اكتمال الحجز", desc: "عند اكتمال الخدمة", icon: Star, group: "الحجوزات" },
  { key: "payment_received", label: "استلام دفعة", desc: "عند استلام دفعة من العميل", icon: CreditCard, group: "المدفوعات" },
  { key: "payment_refunded", label: "استرداد مبلغ", desc: "عند استرداد مبلغ للعميل", icon: CreditCard, group: "المدفوعات" },
  { key: "review_received", label: "تقييم جديد", desc: "عند استلام تقييم من العميل", icon: Star, group: "التقييمات" },
];

const RECIPIENT_TYPES = [
  { value: "customer", label: "العميل" },
  { value: "vendor", label: "المورد (أنت)" },
  { value: "both", label: "العميل والمورد" },
];

interface NotifSetting {
  eventType: string;
  isActive: boolean;
  recipientType: string;
  templateId?: number | null;
}

export default function VendorWhatsAppNotifications() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<Record<string, NotifSetting>>({});
  const [hasChanges, setHasChanges] = useState(false);

  // @ts-expect-error auto-fix
  const { data: facility } = trpc.vendor.getMyFacility.useQuery();
  const facilityId = facility?.id;

  const { data: notifSettings, isLoading } = trpc.whatsapp.notificationSettings.list.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  const { data: templates } = trpc.whatsapp.templates.list.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  const upsertSetting = trpc.whatsapp.notificationSettings.upsert.useMutation({
    onSuccess: () => {
      toast({ title: "تم حفظ الإعدادات بنجاح" });
      setHasChanges(false);
    },
    onError: (err) => toast({ title: "خطأ", description: err.message, variant: "destructive" }),
  });

  // Initialize settings from server data
  useEffect(() => {
    if (notifSettings) {
      const map: Record<string, NotifSetting> = {};
      notifSettings.forEach((s: any) => {
        map[s.eventType] = {
          eventType: s.eventType,
          isActive: s.isActive,
          recipientType: s.recipientType || "customer",
          templateId: s.templateId,
        };
      });
      // Fill defaults for missing events
      EVENT_TYPES.forEach(evt => {
        if (!map[evt.key]) {
          map[evt.key] = {
            eventType: evt.key,
            isActive: false,
            recipientType: "customer",
            templateId: null,
          };
        }
      });
      setSettings(map);
    }
  }, [notifSettings]);

  const updateSetting = (eventType: string, field: keyof NotifSetting, value: any) => {
    setSettings(prev => ({
      ...prev,
      [eventType]: { ...prev[eventType], [field]: value },
    }));
    setHasChanges(true);
  };

  const handleSaveAll = async () => {
    if (!facilityId) return;
    // Save each changed setting
    for (const [eventType, setting] of Object.entries(settings)) {
      await upsertSetting.mutateAsync({
        facilityId,
        // @ts-expect-error auto-fix
        eventType,
        isActive: setting.isActive,
        recipientType: setting.recipientType,
        templateId: setting.templateId || undefined,
      });
    }
  };

  // Group events
  const groups = EVENT_TYPES.reduce<Record<string, typeof EVENT_TYPES>>((acc, evt) => {
    if (!acc[evt.group]) acc[evt.group] = [];
    acc[evt.group].push(evt);
    return acc;
  }, {});

  const activeCount = Object.values(settings).filter(s => s.isActive).length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: NASAQ_BLUE }} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/vendor/whatsapp">
            <Button variant="ghost" size="icon">
              <ChevronLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold nasaq-text-primary flex items-center gap-2">
              <Bell className="h-6 w-6" style={{ color: NASAQ_BLUE }} />
              إشعارات واتساب التلقائية
            </h1>
            <p className="text-sm nasaq-text-sec mt-1">
              إعداد الإشعارات التلقائية لأحداث الحجوزات والمدفوعات
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="text-sm">
            {activeCount} إشعار مفعّل
          </Badge>
          <Button
            onClick={handleSaveAll}
            disabled={!hasChanges || upsertSetting.isPending}
            style={{ backgroundColor: NASAQ_BLUE }}
            className="text-white"
          >
            {upsertSetting.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin ml-2" />
            ) : (
              <Save className="w-4 h-4 ml-2" />
            )}
            حفظ الإعدادات
          </Button>
        </div>
      </div>

      {/* Info Banner */}
      <Card className="border" style={{ borderColor: `color-mix(in oklch, ${NASAQ_BLUE} 30%, transparent)` }}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `color-mix(in oklch, ${NASAQ_BLUE} 15%, transparent)` }}>
              <Smartphone className="w-5 h-5" style={{ color: NASAQ_BLUE }} />
            </div>
            <div>
              <p className="text-sm font-medium">كيف تعمل الإشعارات التلقائية؟</p>
              <p className="text-xs nasaq-text-sec mt-1">
                عند تفعيل إشعار لحدث معين، سيتم إرسال رسالة واتساب تلقائياً للمستلم المحدد عند حدوث هذا الحدث.
                يمكنك ربط كل إشعار بقالب رسالة مخصص من صفحة القوالب.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings by Group */}
      {Object.entries(groups).map(([groupName, events]) => (
        <Card key={groupName} className="border">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">{groupName}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 p-0">
            {events.map((evt) => {
              const setting = settings[evt.key];
              if (!setting) return null;
              const Icon = evt.icon;
              return (
                <div
                  key={evt.key}
                  className={`flex items-center justify-between px-6 py-4 border-t transition-colors ${
                    setting.isActive ? "nasaq-bg-light/30" : ""
                  }`}
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{
                      backgroundColor: setting.isActive
                        ? `color-mix(in oklch, ${NASAQ_BLUE} 15%, transparent)`
                        : "var(--nasaq-bg-light)"
                    }}>
                      <Icon className="w-5 h-5" style={{ color: setting.isActive ? NASAQ_BLUE : "var(--nasaq-text-secondary)" }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{evt.label}</p>
                      <p className="text-xs nasaq-text-sec">{evt.desc}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Recipient Type */}
                    <Select
                      value={setting.recipientType}
                      onValueChange={(v) => updateSetting(evt.key, "recipientType", v)}
                      disabled={!setting.isActive}
                    >
                      <SelectTrigger className="w-[140px] h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {RECIPIENT_TYPES.map(r => (
                          <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {/* Template */}
                    <Select
                      value={setting.templateId?.toString() || "none"}
                      onValueChange={(v) => updateSetting(evt.key, "templateId", v === "none" ? null : parseInt(v))}
                      disabled={!setting.isActive}
                    >
                      <SelectTrigger className="w-[160px] h-8 text-xs">
                        <SelectValue placeholder="قالب افتراضي" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">قالب افتراضي</SelectItem>
                        {(templates || []).map((t: any) => (
                          <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {/* Toggle */}
                    <Switch
                      checked={setting.isActive}
                      onCheckedChange={(v) => updateSetting(evt.key, "isActive", v)}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      ))}

      {/* Link to Templates */}
      <Card className="border">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MessageSquare className="w-5 h-5" style={{ color: NASAQ_BLUE }} />
              <div>
                <p className="font-medium text-sm">تخصيص قوالب الرسائل</p>
                <p className="text-xs nasaq-text-sec">أنشئ قوالب مخصصة لكل نوع إشعار</p>
              </div>
            </div>
            <Link href="/vendor/whatsapp/templates">
              <Button variant="outline" size="sm">
                إدارة القوالب
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
