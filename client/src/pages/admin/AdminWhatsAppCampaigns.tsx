/**
 * ═══════════════════════════════════════════════════════════════
 * 📢 حملات واتساب — إنشاء وإدارة وجدولة الحملات
 * ═══════════════════════════════════════════════════════════════
 */
import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Send, Plus, Search, Play, Pause, Trash2, Calendar, Users,
  BarChart3, CheckCircle2, XCircle, Clock, AlertTriangle,
  Megaphone, Target, FileText, Zap, Eye,
} from "lucide-react";
import { toast } from "sonner";

const STATUS_MAP: Record<string, { label: string; color: string; icon: any }> = {
  draft: { label: "مسودة", color: "bg-gray-100 text-gray-600 border-gray-200", icon: FileText },
  scheduled: { label: "مجدولة", color: "bg-blue-100 text-blue-600 border-blue-200", icon: Calendar },
  sending: { label: "جاري الإرسال", color: "bg-amber-100 text-amber-600 border-amber-200", icon: Zap },
  sent: { label: "تم الإرسال", color: "bg-emerald-100 text-emerald-600 border-emerald-200", icon: CheckCircle2 },
  failed: { label: "فشلت", color: "bg-red-100 text-red-600 border-red-200", icon: XCircle },
  cancelled: { label: "ملغاة", color: "bg-gray-100 text-gray-500 border-gray-200", icon: Pause },
};

const AUDIENCE_MAP: Record<string, string> = {
  all: "الجميع",
  customers: "العملاء",
  vendors: "الموردين",
  custom: "مخصص",
  group: "مجموعة",
};

export default function AdminWhatsAppCampaigns() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showCreate, setShowCreate] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<any>(null);

  // ─── Data ───
  const { data: campaigns = [], isLoading, refetch } = trpc.whatsapp.campaigns.list.useQuery();
  const { data: templates = [] } = trpc.whatsapp.templates.list.useQuery();
  const { data: accounts = [] } = trpc.whatsapp.accounts.list.useQuery();
  const { data: groups = [] } = trpc.whatsapp.contactGroups.list.useQuery();

  const createMutation = trpc.whatsapp.campaigns.create.useMutation({
    onSuccess: () => { toast.success("تم إنشاء الحملة بنجاح"); refetch(); setShowCreate(false); },
    onError: (e) => toast.error(e.message),
  });
  const sendMutation = trpc.whatsapp.campaigns.send.useMutation({
    onSuccess: (data) => { toast.success(`تم إرسال ${data.sent} رسالة (فشل: ${data.failed})`); refetch(); },
    onError: (e) => toast.error(e.message),
  });
  const deleteMutation = trpc.whatsapp.campaigns.delete.useMutation({
    onSuccess: () => { toast.success("تم حذف الحملة"); refetch(); },
    onError: (e) => toast.error(e.message),
  });

  // ─── Form State ───
  const [formName, setFormName] = useState("");
  const [formBody, setFormBody] = useState("");
  const [formTemplateId, setFormTemplateId] = useState<string>("");
  const [formAccountId, setFormAccountId] = useState<string>("");
  const [formAudience, setFormAudience] = useState("all");
  const [formGroupId, setFormGroupId] = useState<string>("");
  const [formScheduled, setFormScheduled] = useState("");

  // ─── Filtered ───
  const filtered = useMemo(() => {
    return campaigns.filter((c: any) => {
      const matchSearch = !search || c.name.includes(search) || c.messageBody.includes(search);
      const matchStatus = statusFilter === "all" || c.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [campaigns, search, statusFilter]);

  // ─── Stats ───
  const stats = useMemo(() => {
    const total = campaigns.length;
    const sent = campaigns.filter((c: any) => c.status === "sent").length;
    const scheduled = campaigns.filter((c: any) => c.status === "scheduled").length;
    const totalRecipients = campaigns.reduce((acc: number, c: any) => acc + (c.totalRecipients || 0), 0);
    const totalSent = campaigns.reduce((acc: number, c: any) => acc + (c.sentCount || 0), 0);
    return { total, sent, scheduled, totalRecipients, totalSent };
  }, [campaigns]);

  const handleCreate = () => {
    if (!formName || !formBody) {
      toast.error("يرجى ملء اسم الحملة ونص الرسالة");
      return;
    }
    createMutation.mutate({
      name: formName,
      messageBody: formBody,
      templateId: formTemplateId ? parseInt(formTemplateId) : undefined,
      accountId: formAccountId ? parseInt(formAccountId) : undefined,
      targetAudience: formAudience as any,
      targetGroupId: formGroupId ? parseInt(formGroupId) : undefined,
      scheduledAt: formScheduled ? new Date(formScheduled) : undefined,
    });
  };

  const openCreate = () => {
    setFormName(""); setFormBody(""); setFormTemplateId(""); setFormAccountId("");
    setFormAudience("all"); setFormGroupId(""); setFormScheduled("");
    setShowCreate(true);
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-8 w-48 bg-[var(--admin-surface)] rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="h-48 bg-[var(--admin-surface)] rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" dir="rtl">
      {/* ═══ Header ═══ */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--admin-text)]">حملات واتساب</h1>
          <p className="text-sm text-[var(--admin-text-muted)] mt-1">
            إنشاء وإدارة حملات الرسائل الجماعية مع جدولة ذكية
          </p>
        </div>
        <Button onClick={openCreate} size="sm" className="bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)] text-white">
          <Plus className="w-4 h-4 ml-1.5" />
          حملة جديدة
        </Button>
      </div>

      {/* ═══ Stats ═══ */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "إجمالي الحملات", value: stats.total, icon: Megaphone, color: "text-[var(--admin-primary)]" },
          { label: "تم إرسالها", value: stats.sent, icon: CheckCircle2, color: "text-emerald-600" },
          { label: "مجدولة", value: stats.scheduled, icon: Calendar, color: "text-blue-600" },
          { label: "إجمالي المستلمين", value: stats.totalRecipients, icon: Users, color: "text-violet-600" },
          { label: "رسائل مرسلة", value: stats.totalSent, icon: Send, color: "text-amber-600" },
        ].map((s, i) => (
          <div key={i} className="admin-card p-3 text-center">
            <s.icon className={`w-5 h-5 mx-auto mb-1 ${s.color}`} />
            <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-[10px] text-[var(--admin-text-muted)]">{s.label}</div>
          </div>
        ))}
      </div>

      {/* ═══ Filters ═══ */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--admin-text-muted)]" />
          <Input
            placeholder="بحث في الحملات..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pr-9 bg-[var(--admin-bg)] border-[var(--admin-border)]"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px] bg-[var(--admin-bg)] border-[var(--admin-border)]">
            <SelectValue placeholder="جميع الحالات" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الحالات</SelectItem>
            {Object.entries(STATUS_MAP).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* ═══ Campaigns List ═══ */}
      {filtered.length === 0 ? (
        <Card className="admin-card">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[var(--admin-surface)] flex items-center justify-center mb-4">
              <Megaphone className="w-8 h-8 text-[var(--admin-text-muted)]" />
            </div>
            <h3 className="text-lg font-semibold text-[var(--admin-text)] mb-2">لا توجد حملات</h3>
            <p className="text-sm text-[var(--admin-text-muted)] mb-4">أنشئ حملتك الأولى للتواصل مع عملائك</p>
            <Button onClick={openCreate} size="sm" className="bg-[var(--admin-primary)] text-white">
              <Plus className="w-4 h-4 ml-1.5" />
              حملة جديدة
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((campaign: any) => {
            const status = STATUS_MAP[campaign.status] || STATUS_MAP.draft;
            const StatusIcon = status.icon;
            return (
              <Card key={campaign.id} className="admin-card hover:shadow-md transition-all duration-200">
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    {/* Status Icon */}
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${status.color}`}>
                      <StatusIcon className="w-5 h-5" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-[var(--admin-text)] truncate">{campaign.name}</h3>
                        <Badge variant="outline" className={`text-[10px] shrink-0 ${status.color}`}>
                          {status.label}
                        </Badge>
                        <Badge variant="outline" className="text-[10px] shrink-0">
                          <Target className="w-2.5 h-2.5 ml-0.5" />
                          {AUDIENCE_MAP[campaign.targetAudience] || campaign.targetAudience}
                        </Badge>
                      </div>
                      <p className="text-xs text-[var(--admin-text-muted)] line-clamp-1 mb-2">
                        {campaign.messageBody}
                      </p>
                      <div className="flex items-center gap-4 text-[11px] text-[var(--admin-text-muted)]">
                        {campaign.totalRecipients > 0 && (
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {campaign.totalRecipients} مستلم
                          </span>
                        )}
                        {campaign.sentCount > 0 && (
                          <span className="flex items-center gap-1 text-emerald-600">
                            <CheckCircle2 className="w-3 h-3" />
                            {campaign.sentCount} نجحت
                          </span>
                        )}
                        {campaign.failedCount > 0 && (
                          <span className="flex items-center gap-1 text-red-500">
                            <XCircle className="w-3 h-3" />
                            {campaign.failedCount} فشلت
                          </span>
                        )}
                        {campaign.scheduledAt && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(campaign.scheduledAt).toLocaleDateString("ar-SA")}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(campaign.createdAt).toLocaleDateString("ar-SA")}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      {(campaign.status === "draft" || campaign.status === "scheduled") && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 text-xs text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                          onClick={() => {
                            if (confirm("هل تريد إرسال هذه الحملة الآن؟")) {
                              sendMutation.mutate({ id: campaign.id });
                            }
                          }}
                          disabled={sendMutation.isPending}
                        >
                          <Play className="w-3.5 h-3.5 ml-1" />
                          إرسال
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 text-xs text-[var(--admin-text-muted)] hover:text-[var(--admin-primary)]"
                        onClick={() => { setSelectedCampaign(campaign); setShowDetails(true); }}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 text-xs text-[var(--admin-text-muted)] hover:text-red-600"
                        onClick={() => {
                          if (confirm("هل تريد حذف هذه الحملة؟")) {
                            deleteMutation.mutate({ id: campaign.id });
                          }
                        }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* ═══ Create Campaign Dialog ═══ */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle>إنشاء حملة جديدة</DialogTitle>
            <DialogDescription>أنشئ حملة رسائل واتساب جماعية لعملائك</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div>
              <Label>اسم الحملة *</Label>
              <Input value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="مثال: عروض رمضان 2026" className="mt-1" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>حساب الإرسال</Label>
                <Select value={formAccountId} onValueChange={setFormAccountId}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="اختر حساب" /></SelectTrigger>
                  <SelectContent>
                    {accounts.map((a: any) => (
                      <SelectItem key={a.id} value={a.id.toString()}>{a.accountName} ({a.phoneNumber})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>قالب الرسالة</Label>
                <Select value={formTemplateId} onValueChange={(v) => {
                  setFormTemplateId(v);
                  const tmpl = templates.find((t: any) => t.id === parseInt(v));
                  if (tmpl) setFormBody((tmpl as any).bodyTemplate);
                }}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="اختر قالب (اختياري)" /></SelectTrigger>
                  <SelectContent>
                    {templates.map((t: any) => (
                      <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>نص الرسالة *</Label>
              <Textarea
                value={formBody}
                onChange={(e) => setFormBody(e.target.value)}
                placeholder="اكتب نص الرسالة هنا..."
                className="mt-1 min-h-[120px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>الفئة المستهدفة</Label>
                <Select value={formAudience} onValueChange={setFormAudience}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(AUDIENCE_MAP).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {formAudience === "group" && (
                <div>
                  <Label>المجموعة</Label>
                  <Select value={formGroupId} onValueChange={setFormGroupId}>
                    <SelectTrigger className="mt-1"><SelectValue placeholder="اختر مجموعة" /></SelectTrigger>
                    <SelectContent>
                      {groups.map((g: any) => (
                        <SelectItem key={g.id} value={g.id.toString()}>{g.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div>
              <Label>جدولة الإرسال (اختياري)</Label>
              <Input
                type="datetime-local"
                value={formScheduled}
                onChange={(e) => setFormScheduled(e.target.value)}
                className="mt-1"
                dir="ltr"
              />
              <p className="text-xs text-[var(--admin-text-muted)] mt-1">
                اتركه فارغًا لحفظ كمسودة
              </p>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowCreate(false)}>إلغاء</Button>
            <Button
              onClick={handleCreate}
              className="bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)] text-white"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? "جاري الإنشاء..." : "إنشاء الحملة"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ═══ Campaign Details Dialog ═══ */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle>تفاصيل الحملة</DialogTitle>
            <DialogDescription>{selectedCampaign?.name}</DialogDescription>
          </DialogHeader>
          {selectedCampaign && (
            <div className="space-y-4 mt-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="admin-card p-3 text-center">
                  <div className="text-lg font-bold text-[var(--admin-primary)]">{selectedCampaign.totalRecipients || 0}</div>
                  <div className="text-xs text-[var(--admin-text-muted)]">مستلمين</div>
                </div>
                <div className="admin-card p-3 text-center">
                  <div className="text-lg font-bold text-emerald-600">{selectedCampaign.sentCount || 0}</div>
                  <div className="text-xs text-[var(--admin-text-muted)]">نجحت</div>
                </div>
              </div>
              <div className="p-4 bg-[var(--admin-surface)] rounded-xl border border-[var(--admin-border)]">
                <div className="flex justify-end">
                  <div className="bg-emerald-50 rounded-lg rounded-tr-none p-3 max-w-[90%] shadow-sm border border-emerald-100">
                    <div className="text-sm text-gray-800 whitespace-pre-wrap">{selectedCampaign.messageBody}</div>
                    <div className="text-[10px] text-gray-400 text-left mt-1" dir="ltr">
                      {selectedCampaign.sentAt ? new Date(selectedCampaign.sentAt).toLocaleTimeString("ar-SA") : "—"} ✓✓
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
