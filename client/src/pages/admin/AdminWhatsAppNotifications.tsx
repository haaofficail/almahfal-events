/**
 * ═══════════════════════════════════════════════════════════════
 * 🔔 إعدادات إشعارات واتساب التلقائية
 * 
 * تكوين الإشعارات التلقائية لكل حدث في دورة حياة الحجز:
 * - إشعارات العملاء (تأكيد، تذكير، إلغاء...)
 * - إشعارات مقدمي الخدمة (حجز جديد، تذكير...)
 * - إشعارات الأدمن (تنبيهات النظام)
 * ═══════════════════════════════════════════════════════════════
 */
import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  Bell, BellOff, Users, UserCheck, Shield, Calendar,
  CheckCircle2, XCircle, Clock, AlertTriangle, Zap,
  MessageSquare, Save, RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

/* ─── Event Types Configuration ─── */
interface EventConfig {
  key: string;
  label: string;
  description: string;
  targetRole: "client" | "provider" | "admin";
  icon: any;
  hasReminder?: boolean;
}

const EVENT_CONFIGS: EventConfig[] = [
  // Client Events
  { key: "client_booking_created", label: "حجز جديد (عميل)", description: "إشعار العميل عند إنشاء حجز جديد", targetRole: "client", icon: Calendar },
  { key: "client_booking_confirmed", label: "تأكيد حجز (عميل)", description: "إشعار العميل عند تأكيد الحجز", targetRole: "client", icon: CheckCircle2 },
  { key: "client_booking_cancelled", label: "إلغاء حجز (عميل)", description: "إشعار العميل عند إلغاء الحجز", targetRole: "client", icon: XCircle },
  { key: "client_booking_completed", label: "اكتمال حجز (عميل)", description: "إشعار العميل عند اكتمال الحجز", targetRole: "client", icon: CheckCircle2 },
  { key: "client_booking_reminder", label: "تذكير بحجز (عميل)", description: "تذكير العميل قبل موعد الحجز", targetRole: "client", icon: Clock, hasReminder: true },
  { key: "client_cancellation_rejected", label: "رفض إلغاء (عميل)", description: "إشعار العميل عند رفض طلب الإلغاء", targetRole: "client", icon: AlertTriangle },
  { key: "client_multi_booking_confirmed", label: "تأكيد حجوزات متعددة", description: "إشعار العميل عند تأكيد حجوزات متعددة", targetRole: "client", icon: Zap },
  // Provider Events
  { key: "provider_booking_created", label: "حجز جديد (مقدم خدمة)", description: "إشعار مقدم الخدمة بحجز جديد", targetRole: "provider", icon: Calendar },
  { key: "provider_booking_confirmed", label: "تأكيد حجز (مقدم خدمة)", description: "إشعار مقدم الخدمة بتأكيد حجز", targetRole: "provider", icon: CheckCircle2 },
  { key: "provider_booking_completed", label: "اكتمال حجز (مقدم خدمة)", description: "إشعار مقدم الخدمة باكتمال حجز", targetRole: "provider", icon: CheckCircle2 },
  { key: "provider_booking_cancelled", label: "إلغاء حجز (مقدم خدمة)", description: "إشعار مقدم الخدمة بإلغاء حجز", targetRole: "provider", icon: XCircle },
  { key: "provider_booking_reminder", label: "تذكير بحجز (مقدم خدمة)", description: "تذكير مقدم الخدمة قبل موعد الحجز", targetRole: "provider", icon: Clock, hasReminder: true },
  // Admin Events
  { key: "admin_booking_created", label: "حجز جديد (أدمن)", description: "تنبيه الأدمن بحجز جديد", targetRole: "admin", icon: Calendar },
  { key: "admin_booking_confirmed", label: "تأكيد حجز (أدمن)", description: "تنبيه الأدمن بتأكيد حجز", targetRole: "admin", icon: CheckCircle2 },
  { key: "admin_booking_completed", label: "اكتمال حجز (أدمن)", description: "تنبيه الأدمن باكتمال حجز", targetRole: "admin", icon: CheckCircle2 },
  { key: "admin_booking_cancelled", label: "إلغاء حجز (أدمن)", description: "تنبيه الأدمن بإلغاء حجز", targetRole: "admin", icon: XCircle },
  { key: "admin_cancellation_request", label: "طلب إلغاء (أدمن)", description: "تنبيه الأدمن بطلب إلغاء جديد", targetRole: "admin", icon: AlertTriangle },
];

const ROLE_CONFIG = {
  client: { label: "العملاء", icon: Users, color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-200" },
  provider: { label: "مقدمو الخدمة", icon: UserCheck, color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200" },
  admin: { label: "مدير النظام", icon: Shield, color: "text-violet-600", bg: "bg-violet-50", border: "border-violet-200" },
};

export default function AdminWhatsAppNotifications() {
  const [activeTab, setActiveTab] = useState<"client" | "provider" | "admin">("client");

  // ─── Data ───
  const { data: settings = [], isLoading, refetch } = trpc.whatsapp.notificationSettings.list.useQuery();
  const { data: templates = [] } = trpc.whatsapp.templates.list.useQuery();
  const { data: accounts = [] } = trpc.whatsapp.accounts.list.useQuery();

  const upsertMutation = trpc.whatsapp.notificationSettings.upsert.useMutation({
    onSuccess: () => { toast.success("تم حفظ الإعداد"); refetch(); },
    onError: (e) => toast.error(e.message),
  });

  // ─── Get setting for an event ───
  const getSetting = (eventType: string, targetRole: string) => {
    return settings.find((s: any) => s.eventType === eventType && s.targetRole === targetRole);
  };

  // ─── Stats ───
  const enabledCount = settings.filter((s: any) => s.isEnabled).length;
  const totalEvents = EVENT_CONFIGS.length;

  // ─── Handle Toggle ───
  const handleToggle = (event: EventConfig, enabled: boolean) => {
    const existing = getSetting(event.key, event.targetRole);
    upsertMutation.mutate({
      eventType: event.key as any,
      targetRole: event.targetRole,
      isEnabled: enabled,
      templateId: existing?.templateId || undefined,
      accountId: existing?.accountId || undefined,
      reminderHours: existing?.reminderHours || (event.hasReminder ? 24 : undefined),
    });
  };

  const handleTemplateChange = (event: EventConfig, templateId: string) => {
    const existing = getSetting(event.key, event.targetRole);
    upsertMutation.mutate({
      eventType: event.key as any,
      targetRole: event.targetRole,
      isEnabled: existing?.isEnabled ?? false,
      templateId: templateId ? parseInt(templateId) : undefined,
      accountId: existing?.accountId || undefined,
      reminderHours: existing?.reminderHours || undefined,
    });
  };

  const handleAccountChange = (event: EventConfig, accountId: string) => {
    const existing = getSetting(event.key, event.targetRole);
    upsertMutation.mutate({
      eventType: event.key as any,
      targetRole: event.targetRole,
      isEnabled: existing?.isEnabled ?? false,
      templateId: existing?.templateId || undefined,
      accountId: accountId ? parseInt(accountId) : undefined,
      reminderHours: existing?.reminderHours || undefined,
    });
  };

  const handleReminderHoursChange = (event: EventConfig, hours: number) => {
    const existing = getSetting(event.key, event.targetRole);
    upsertMutation.mutate({
      eventType: event.key as any,
      targetRole: event.targetRole,
      isEnabled: existing?.isEnabled ?? false,
      templateId: existing?.templateId || undefined,
      accountId: existing?.accountId || undefined,
      reminderHours: hours,
    });
  };

  const filteredEvents = EVENT_CONFIGS.filter(e => e.targetRole === activeTab);

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-8 w-64 bg-[var(--admin-surface)] rounded animate-pulse" />
        {[1,2,3,4,5].map(i => (
          <div key={i} className="h-20 bg-[var(--admin-surface)] rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" dir="rtl">
      {/* ═══ Header ═══ */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--admin-text)]">إعدادات الإشعارات التلقائية</h1>
          <p className="text-sm text-[var(--admin-text-muted)] mt-1">
            تكوين إشعارات واتساب التلقائية لأحداث الحجوزات
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="admin-card px-3 py-1.5 flex items-center gap-2">
            <Bell className="w-4 h-4 text-emerald-500" />
            <span className="text-sm font-medium text-[var(--admin-text)]">{enabledCount}</span>
            <span className="text-xs text-[var(--admin-text-muted)]">/ {totalEvents} مفعّل</span>
          </div>
        </div>
      </div>

      {/* ═══ Role Tabs ═══ */}
      <div className="flex gap-2">
        {(["client", "provider", "admin"] as const).map(role => {
          const config = ROLE_CONFIG[role];
          const Icon = config.icon;
          const count = EVENT_CONFIGS.filter(e => e.targetRole === role).length;
          const enabled = settings.filter((s: any) => s.targetRole === role && s.isEnabled).length;
          return (
            <button
              key={role}
              onClick={() => setActiveTab(role)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeTab === role
                  ? `${config.bg} ${config.color} ${config.border} border shadow-sm`
                  : "bg-[var(--admin-bg)] text-[var(--admin-text-muted)] border border-transparent hover:bg-[var(--admin-surface)]"
              }`}
            >
              <Icon className="w-4 h-4" />
              {config.label}
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                activeTab === role ? "bg-white/60" : "bg-[var(--admin-surface)]"
              }`}>
                {enabled}/{count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ═══ Events List ═══ */}
      <div className="space-y-3">
        {filteredEvents.map(event => {
          const setting = getSetting(event.key, event.targetRole);
          const isEnabled = setting?.isEnabled ?? false;
          const Icon = event.icon;
          return (
            <Card key={event.key} className={`admin-card transition-all duration-200 ${isEnabled ? "ring-1 ring-emerald-200" : ""}`}>
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    isEnabled ? "bg-emerald-50 text-emerald-600" : "bg-[var(--admin-surface)] text-[var(--admin-text-muted)]"
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <div>
                        <h3 className="font-semibold text-sm text-[var(--admin-text)]">{event.label}</h3>
                        <p className="text-xs text-[var(--admin-text-muted)]">{event.description}</p>
                      </div>
                      <Switch
                        checked={isEnabled}
                        onCheckedChange={(checked) => handleToggle(event, checked)}
                        disabled={upsertMutation.isPending}
                      />
                    </div>

                    {/* Settings (shown when enabled) */}
                    {isEnabled && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3 pt-3 border-t border-[var(--admin-border)]">
                        <div>
                          <Label className="text-xs text-[var(--admin-text-muted)]">القالب</Label>
                          <Select
                            value={setting?.templateId?.toString() || ""}
                            onValueChange={(v) => handleTemplateChange(event, v)}
                          >
                            <SelectTrigger className="mt-1 h-8 text-xs">
                              <SelectValue placeholder="اختر قالب" />
                            </SelectTrigger>
                            <SelectContent>
                              {templates.map((t: any) => (
                                <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs text-[var(--admin-text-muted)]">حساب الإرسال</Label>
                          <Select
                            value={setting?.accountId?.toString() || ""}
                            onValueChange={(v) => handleAccountChange(event, v)}
                          >
                            <SelectTrigger className="mt-1 h-8 text-xs">
                              <SelectValue placeholder="الافتراضي" />
                            </SelectTrigger>
                            <SelectContent>
                              {accounts.map((a: any) => (
                                <SelectItem key={a.id} value={a.id.toString()}>{a.accountName}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        {event.hasReminder && (
                          <div>
                            <Label className="text-xs text-[var(--admin-text-muted)]">التذكير قبل (ساعات)</Label>
                            <Input
                              type="number"
                              min={1}
                              max={168}
                              value={setting?.reminderHours || 24}
                              onChange={(e) => handleReminderHoursChange(event, parseInt(e.target.value) || 24)}
                              className="mt-1 h-8 text-xs"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
