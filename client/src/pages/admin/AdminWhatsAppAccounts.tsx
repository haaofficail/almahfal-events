/**
 * ═══════════════════════════════════════════════════════════════
 * 🔗 إدارة حسابات واتساب — الأدمن
 * ═══════════════════════════════════════════════════════════════
 */
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import {
  Phone, Plus, Settings2, Trash2, RefreshCw, CheckCircle2,
  XCircle, AlertCircle, Wifi, WifiOff, Link2, Unlink
} from "lucide-react";
import { toast } from "sonner";

const PROVIDERS = [
  { value: "green_api", label: "Green API", desc: "ربط عبر QR Code" },
  { value: "ultramsg", label: "UltraMsg", desc: "ربط عبر QR Code" },
  { value: "whatsapp_cloud", label: "WhatsApp Cloud API", desc: "API رسمي من Meta" },
  { value: "360dialog", label: "360dialog", desc: "شريك Meta رسمي" },
  { value: "twilio", label: "Twilio", desc: "منصة اتصالات عالمية" },
  { value: "wati", label: "WATI", desc: "WhatsApp Business API" },
  { value: "custom", label: "مخصص", desc: "مزود خدمة مخصص" },
] as const;

type ProviderValue = typeof PROVIDERS[number]["value"];

export default function AdminWhatsAppAccounts() {
  const utils = trpc.useUtils();
  const { data: accounts = [], isLoading } = trpc.whatsapp.accounts.list.useQuery();
  const createMutation = trpc.whatsapp.accounts.create.useMutation({
    onSuccess: () => { utils.whatsapp.accounts.list.invalidate(); toast.success("تم إنشاء الحساب بنجاح"); setShowCreate(false); resetForm(); },
    onError: (e) => toast.error(e.message),
  });
  const deleteMutation = trpc.whatsapp.accounts.delete.useMutation({
    onSuccess: () => { utils.whatsapp.accounts.list.invalidate(); toast.success("تم حذف الحساب"); },
  });
  const testMutation = trpc.whatsapp.accounts.testConnection.useMutation({
    onSuccess: (r) => { r.success ? toast.success(r.message) : toast.error(r.message); utils.whatsapp.accounts.list.invalidate(); },
  });
  const updateMutation = trpc.whatsapp.accounts.update.useMutation({
    onSuccess: () => { utils.whatsapp.accounts.list.invalidate(); toast.success("تم التحديث"); },
  });

  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    accountName: "", phoneNumber: "", countryCode: "+966",
    provider: "green_api" as ProviderValue,
    apiKey: "", apiSecret: "", accessToken: "",
    businessAccountId: "", phoneNumberId: "", instanceId: "", apiBaseUrl: "",
    isDefault: false, dailyLimit: 1000,
  });

  const resetForm = () => setForm({
    accountName: "", phoneNumber: "", countryCode: "+966",
    provider: "green_api", apiKey: "", apiSecret: "", accessToken: "",
    businessAccountId: "", phoneNumberId: "", instanceId: "", apiBaseUrl: "",
    isDefault: false, dailyLimit: 1000,
  });

  const handleCreate = () => {
    if (!form.accountName || !form.phoneNumber) { toast.error("يرجى تعبئة الحقول المطلوبة"); return; }
    createMutation.mutate({
      accountName: form.accountName,
      phoneNumber: form.phoneNumber,
      countryCode: form.countryCode,
      provider: form.provider,
      apiKey: form.apiKey || undefined,
      apiSecret: form.apiSecret || undefined,
      accessToken: form.accessToken || undefined,
      businessAccountId: form.businessAccountId || undefined,
      phoneNumberId: form.phoneNumberId || undefined,
      instanceId: form.instanceId || undefined,
      apiBaseUrl: form.apiBaseUrl || undefined,
      isDefault: form.isDefault,
      dailyLimit: form.dailyLimit,
    });
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; icon: any; color: string }> = {
      active: { label: "نشط", icon: CheckCircle2, color: "bg-emerald-100 text-emerald-700" },
      inactive: { label: "غير نشط", icon: WifiOff, color: "bg-gray-100 text-gray-700" },
      pending: { label: "في الانتظار", icon: AlertCircle, color: "bg-amber-100 text-amber-700" },
      error: { label: "خطأ", icon: XCircle, color: "bg-red-100 text-red-700" },
      suspended: { label: "معلق", icon: AlertCircle, color: "bg-orange-100 text-orange-700" },
    };
    const s = map[status] || { label: status, icon: AlertCircle, color: "bg-gray-100 text-gray-700" };
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${s.color}`}>
        <s.icon className="w-3 h-3" />
        {s.label}
      </span>
    );
  };

  const getProviderLabel = (p: string) => PROVIDERS.find(pr => pr.value === p)?.label || p;

  // حقول API حسب المزود
  const renderProviderFields = () => {
    switch (form.provider) {
      case "green_api":
        return (
          <>
            <div className="space-y-2">
              <Label>Instance ID</Label>
              <Input value={form.instanceId} onChange={e => setForm(p => ({ ...p, instanceId: e.target.value }))} placeholder="مثال: 1101234567" dir="ltr" />
            </div>
            <div className="space-y-2">
              <Label>API Token</Label>
              <Input value={form.accessToken} onChange={e => setForm(p => ({ ...p, accessToken: e.target.value }))} placeholder="مثال: abc123..." dir="ltr" type="password" />
            </div>
          </>
        );
      case "ultramsg":
        return (
          <>
            <div className="space-y-2">
              <Label>Instance ID</Label>
              <Input value={form.instanceId} onChange={e => setForm(p => ({ ...p, instanceId: e.target.value }))} placeholder="Instance ID" dir="ltr" />
            </div>
            <div className="space-y-2">
              <Label>Token</Label>
              <Input value={form.accessToken} onChange={e => setForm(p => ({ ...p, accessToken: e.target.value }))} placeholder="Token" dir="ltr" type="password" />
            </div>
          </>
        );
      case "whatsapp_cloud":
        return (
          <>
            <div className="space-y-2">
              <Label>Access Token</Label>
              <Input value={form.accessToken} onChange={e => setForm(p => ({ ...p, accessToken: e.target.value }))} placeholder="Access Token" dir="ltr" type="password" />
            </div>
            <div className="space-y-2">
              <Label>Phone Number ID</Label>
              <Input value={form.phoneNumberId} onChange={e => setForm(p => ({ ...p, phoneNumberId: e.target.value }))} placeholder="Phone Number ID" dir="ltr" />
            </div>
            <div className="space-y-2">
              <Label>Business Account ID</Label>
              <Input value={form.businessAccountId} onChange={e => setForm(p => ({ ...p, businessAccountId: e.target.value }))} placeholder="Business Account ID" dir="ltr" />
            </div>
          </>
        );
      default:
        return (
          <>
            <div className="space-y-2">
              <Label>API Key</Label>
              <Input value={form.apiKey} onChange={e => setForm(p => ({ ...p, apiKey: e.target.value }))} placeholder="API Key" dir="ltr" type="password" />
            </div>
            <div className="space-y-2">
              <Label>API Secret</Label>
              <Input value={form.apiSecret} onChange={e => setForm(p => ({ ...p, apiSecret: e.target.value }))} placeholder="API Secret" dir="ltr" type="password" />
            </div>
            <div className="space-y-2">
              <Label>API Base URL (اختياري)</Label>
              <Input value={form.apiBaseUrl} onChange={e => setForm(p => ({ ...p, apiBaseUrl: e.target.value }))} placeholder="https://api.example.com" dir="ltr" />
            </div>
          </>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        {[1,2,3].map(i => <div key={i} className="admin-card p-6 animate-pulse"><div className="h-6 bg-[var(--admin-border)] rounded w-48 mb-2"></div><div className="h-4 bg-[var(--admin-border)] rounded w-32"></div></div>)}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--admin-text)]">حسابات واتساب</h1>
          <p className="text-sm text-[var(--admin-text-muted)] mt-1">إدارة حسابات واتساب المربوطة بالنظام</p>
        </div>
        <Dialog open={showCreate} onOpenChange={setShowCreate}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white">
              <Plus className="w-4 h-4" />
              ربط حساب جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto" dir="rtl">
            <DialogHeader>
              <DialogTitle>ربط حساب واتساب جديد</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>اسم الحساب *</Label>
                <Input value={form.accountName} onChange={e => setForm(p => ({ ...p, accountName: e.target.value }))} placeholder="مثال: خدمة حجوزات محفل" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-2">
                  <Label>كود الدولة</Label>
                  <Input value={form.countryCode} onChange={e => setForm(p => ({ ...p, countryCode: e.target.value }))} dir="ltr" />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>رقم الواتساب *</Label>
                  <Input value={form.phoneNumber} onChange={e => setForm(p => ({ ...p, phoneNumber: e.target.value }))} placeholder="5XXXXXXXX" dir="ltr" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>مقدم الخدمة (API Provider)</Label>
                <Select value={form.provider} onValueChange={(v: ProviderValue) => setForm(p => ({ ...p, provider: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PROVIDERS.map(p => (
                      <SelectItem key={p.value} value={p.value}>
                        <div className="flex items-center gap-2">
                          <span>{p.label}</span>
                          <span className="text-xs text-muted-foreground">— {p.desc}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="border-t border-[var(--admin-border)] pt-4">
                <h3 className="text-sm font-semibold text-[var(--admin-text)] mb-3">بيانات الربط</h3>
                {renderProviderFields()}
              </div>

              <div className="border-t border-[var(--admin-border)] pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <Label>حساب افتراضي</Label>
                  <Switch checked={form.isDefault} onCheckedChange={v => setForm(p => ({ ...p, isDefault: v }))} />
                </div>
                <div className="space-y-2">
                  <Label>حد الرسائل اليومي</Label>
                  <Input type="number" value={form.dailyLimit} onChange={e => setForm(p => ({ ...p, dailyLimit: parseInt(e.target.value) || 1000 }))} />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCreate(false)}>إلغاء</Button>
              <Button onClick={handleCreate} disabled={createMutation.isPending} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                {createMutation.isPending ? "جاري الإنشاء..." : "ربط الحساب"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Accounts List */}
      {accounts.length === 0 ? (
        <div className="admin-card p-12 text-center">
          <Phone className="w-16 h-16 mx-auto mb-4 text-[var(--admin-text-muted)] opacity-30" />
          <h3 className="text-lg font-semibold text-[var(--admin-text)] mb-2">لا توجد حسابات مربوطة</h3>
          <p className="text-sm text-[var(--admin-text-muted)] mb-4">ابدأ بربط حساب واتساب لإرسال الرسائل والإشعارات</p>
          <Button onClick={() => setShowCreate(true)} className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white">
            <Plus className="w-4 h-4" />
            ربط حساب جديد
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {accounts.map((account) => (
            <div key={account.id} className="admin-card p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${account.status === "active" ? "bg-emerald-50" : "bg-gray-50"}`}>
                    <Phone className={`w-6 h-6 ${account.status === "active" ? "text-emerald-600" : "text-gray-400"}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-[var(--admin-text)]">{account.accountName}</h3>
                      {getStatusBadge(account.status)}
                      {account.isDefault && <Badge variant="outline" className="text-xs">افتراضي</Badge>}
                    </div>
                    <div className="text-sm text-[var(--admin-text-muted)] mt-1 flex items-center gap-3" dir="ltr">
                      <span>{account.countryCode}{account.phoneNumber}</span>
                      <span className="text-[var(--admin-border)]">|</span>
                      <span>{getProviderLabel(account.provider)}</span>
                    </div>
                    <div className="text-xs text-[var(--admin-text-muted)] mt-1 flex items-center gap-3">
                      {account.lastSyncAt && <span>آخر مزامنة: {new Date(account.lastSyncAt).toLocaleDateString("ar-SA")}</span>}
                      <span>الحد اليومي: {account.messagesSentToday}/{account.dailyLimit}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" className="gap-1" onClick={() => testMutation.mutate({ id: account.id })} disabled={testMutation.isPending}>
                    <Wifi className="w-3.5 h-3.5" />
                    اختبار
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1" onClick={() => updateMutation.mutate({ id: account.id, status: account.status === "active" ? "inactive" : "active" })}>
                    {account.status === "active" ? <><Unlink className="w-3.5 h-3.5" />إيقاف</> : <><Link2 className="w-3.5 h-3.5" />تفعيل</>}
                  </Button>
                  <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700" onClick={() => { if (confirm("هل تريد حذف هذا الحساب؟")) deleteMutation.mutate({ id: account.id }); }}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
