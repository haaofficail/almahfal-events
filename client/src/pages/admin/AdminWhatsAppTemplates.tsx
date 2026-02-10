/**
 * ═══════════════════════════════════════════════════════════════
 * 📝 قوالب رسائل واتساب — إنشاء وتعديل وإدارة القوالب
 * 
 * - محرر قوالب مع متغيرات ديناميكية (drag & drop)
 * - معاينة فورية بأسلوب فقاعة واتساب
 * - تثبيت القوالب الافتراضية
 * - تصنيف حسب نوع الحدث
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
  FileText, Plus, Search, Edit2, Trash2, Eye, Copy, Download,
  CheckCircle2, XCircle, Sparkles, MessageSquare, Variable,
  BookTemplate, Tag, Zap,
} from "lucide-react";
import { toast } from "sonner";

/* ─── Category Labels ─── */
const CATEGORY_LABELS: Record<string, string> = {
  booking_created: "حجز جديد",
  booking_confirmed: "تأكيد حجز",
  booking_cancelled: "إلغاء حجز",
  booking_completed: "اكتمال حجز",
  booking_reminder: "تذكير بحجز",
  payment_received: "استلام دفعة",
  payment_reminder: "تذكير بدفعة",
  welcome: "ترحيب",
  follow_up: "متابعة",
  promotion: "ترويج",
  custom: "مخصص",
  review_request: "طلب تقييم",
};

const CATEGORY_COLORS: Record<string, string> = {
  booking_created: "bg-blue-100 text-blue-700 border-blue-200",
  booking_confirmed: "bg-emerald-100 text-emerald-700 border-emerald-200",
  booking_cancelled: "bg-red-100 text-red-700 border-red-200",
  booking_completed: "bg-violet-100 text-violet-700 border-violet-200",
  booking_reminder: "bg-amber-100 text-amber-700 border-amber-200",
  payment_received: "bg-green-100 text-green-700 border-green-200",
  payment_reminder: "bg-orange-100 text-orange-700 border-orange-200",
  welcome: "bg-cyan-100 text-cyan-700 border-cyan-200",
  follow_up: "bg-indigo-100 text-indigo-700 border-indigo-200",
  promotion: "bg-pink-100 text-pink-700 border-pink-200",
  custom: "bg-gray-100 text-gray-700 border-gray-200",
  review_request: "bg-yellow-100 text-yellow-700 border-yellow-200",
};

export default function AdminWhatsAppTemplates() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [showEditor, setShowEditor] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<any>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewBody, setPreviewBody] = useState("");

  // ─── Data ───
  const { data: templates = [], isLoading, refetch } = trpc.whatsapp.templates.list.useQuery();
  const { data: variables = [] } = trpc.whatsapp.templates.getVariables.useQuery();
  const createMutation = trpc.whatsapp.templates.create.useMutation({
    onSuccess: () => { toast.success("تم إنشاء القالب بنجاح"); refetch(); setShowEditor(false); },
    onError: (e) => toast.error(e.message),
  });
  const updateMutation = trpc.whatsapp.templates.update.useMutation({
    onSuccess: () => { toast.success("تم تحديث القالب"); refetch(); setShowEditor(false); },
    onError: (e) => toast.error(e.message),
  });
  const deleteMutation = trpc.whatsapp.templates.delete.useMutation({
    onSuccess: () => { toast.success("تم حذف القالب"); refetch(); },
    onError: (e) => toast.error(e.message),
  });
  const installDefaultsMutation = trpc.whatsapp.templates.installDefaults.useMutation({
    onSuccess: (data) => { toast.success(`تم تثبيت ${data.installed} قالب افتراضي`); refetch(); },
    onError: (e) => toast.error(e.message),
  });
  const previewMutation = trpc.whatsapp.templates.preview.useMutation({
    onSuccess: (data) => { setPreviewBody(data.preview); setShowPreview(true); },
  });

  // ─── Form State ───
  const [formName, setFormName] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formCategory, setFormCategory] = useState("custom");
  const [formBody, setFormBody] = useState("");
  const [formHeader, setFormHeader] = useState("");
  const [formFooter, setFormFooter] = useState("");

  // ─── Filtered Templates ───
  const filtered = useMemo(() => {
    return templates.filter((t: any) => {
      const matchSearch = !search || t.name.includes(search) || t.bodyTemplate.includes(search);
      const matchCategory = categoryFilter === "all" || t.category === categoryFilter;
      return matchSearch && matchCategory;
    });
  }, [templates, search, categoryFilter]);

  // ─── Variable Groups ───
  const variableGroups = useMemo(() => {
    const groups: Record<string, typeof variables> = {};
    variables.forEach((v: any) => {
      if (!groups[v.category]) groups[v.category] = [];
      groups[v.category].push(v);
    });
    return groups;
  }, [variables]);

  // ─── Handlers ───
  const openCreate = () => {
    setEditingTemplate(null);
    setFormName(""); setFormSlug(""); setFormCategory("custom");
    setFormBody(""); setFormHeader(""); setFormFooter("");
    setShowEditor(true);
  };

  const openEdit = (t: any) => {
    setEditingTemplate(t);
    setFormName(t.name); setFormSlug(t.slug); setFormCategory(t.category);
    setFormBody(t.bodyTemplate); setFormHeader(t.headerTemplate || ""); setFormFooter(t.footerTemplate || "");
    setShowEditor(true);
  };

  const handleSave = () => {
    if (!formName || !formSlug || !formBody) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }
    if (editingTemplate) {
      updateMutation.mutate({
        id: editingTemplate.id,
        name: formName,
        category: formCategory as any,
        bodyTemplate: formBody,
        headerTemplate: formHeader || undefined,
        footerTemplate: formFooter || undefined,
      });
    } else {
      createMutation.mutate({
        name: formName,
        slug: formSlug,
        category: formCategory as any,
        bodyTemplate: formBody,
        headerTemplate: formHeader || undefined,
        footerTemplate: formFooter || undefined,
      });
    }
  };

  const insertVariable = (key: string) => {
    setFormBody(prev => prev + `{{${key}}}`);
  };

  const extractVars = (body: string) => {
    return (body.match(/\{\{(\w+)\}\}/g) || []).map(v => v.replace(/\{\{|\}\}/g, ""));
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-8 w-48 bg-[var(--admin-surface)] rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => (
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
          <h1 className="text-2xl font-bold text-[var(--admin-text)]">قوالب الرسائل</h1>
          <p className="text-sm text-[var(--admin-text-muted)] mt-1">
            إنشاء وإدارة قوالب رسائل واتساب مع متغيرات ديناميكية
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => installDefaultsMutation.mutate()}
            variant="outline"
            size="sm"
            className="border-[var(--admin-border)] text-[var(--admin-text-muted)] hover:bg-[var(--admin-surface)]"
            disabled={installDefaultsMutation.isPending}
          >
            <Download className="w-4 h-4 ml-1.5" />
            تثبيت الافتراضية
          </Button>
          <Button
            onClick={openCreate}
            size="sm"
            className="bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)] text-white"
          >
            <Plus className="w-4 h-4 ml-1.5" />
            قالب جديد
          </Button>
        </div>
      </div>

      {/* ═══ Filters ═══ */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--admin-text-muted)]" />
          <Input
            placeholder="بحث في القوالب..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pr-9 bg-[var(--admin-bg)] border-[var(--admin-border)]"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[200px] bg-[var(--admin-bg)] border-[var(--admin-border)]">
            <SelectValue placeholder="جميع التصنيفات" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع التصنيفات</SelectItem>
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* ═══ Stats Bar ═══ */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="admin-card p-3 text-center">
          <div className="text-2xl font-bold text-[var(--admin-primary)]">{templates.length}</div>
          <div className="text-xs text-[var(--admin-text-muted)]">إجمالي القوالب</div>
        </div>
        <div className="admin-card p-3 text-center">
          <div className="text-2xl font-bold text-emerald-600">{templates.filter((t: any) => t.isSystem).length}</div>
          <div className="text-xs text-[var(--admin-text-muted)]">قوالب النظام</div>
        </div>
        <div className="admin-card p-3 text-center">
          <div className="text-2xl font-bold text-blue-600">{templates.filter((t: any) => t.isActive).length}</div>
          <div className="text-xs text-[var(--admin-text-muted)]">قوالب نشطة</div>
        </div>
        <div className="admin-card p-3 text-center">
          <div className="text-2xl font-bold text-amber-600">
            {new Set(templates.map((t: any) => t.category)).size}
          </div>
          <div className="text-xs text-[var(--admin-text-muted)]">تصنيفات</div>
        </div>
      </div>

      {/* ═══ Templates Grid ═══ */}
      {filtered.length === 0 ? (
        <Card className="admin-card">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[var(--admin-surface)] flex items-center justify-center mb-4">
              <BookTemplate className="w-8 h-8 text-[var(--admin-text-muted)]" />
            </div>
            <h3 className="text-lg font-semibold text-[var(--admin-text)] mb-2">لا توجد قوالب</h3>
            <p className="text-sm text-[var(--admin-text-muted)] mb-4">
              ابدأ بتثبيت القوالب الافتراضية أو أنشئ قالبًا جديدًا
            </p>
            <div className="flex gap-2">
              <Button
                onClick={() => installDefaultsMutation.mutate()}
                variant="outline"
                size="sm"
                className="border-[var(--admin-border)]"
              >
                <Download className="w-4 h-4 ml-1.5" />
                تثبيت الافتراضية
              </Button>
              <Button onClick={openCreate} size="sm" className="bg-[var(--admin-primary)] text-white">
                <Plus className="w-4 h-4 ml-1.5" />
                قالب جديد
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((template: any) => {
            const usedVars = extractVars(template.bodyTemplate);
            return (
              <Card key={template.id} className="admin-card group hover:shadow-lg transition-all duration-300">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base font-semibold text-[var(--admin-text)] truncate">
                        {template.name}
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-1.5">
                        <Badge
                          variant="outline"
                          className={`text-[10px] ${CATEGORY_COLORS[template.category] || CATEGORY_COLORS.custom}`}
                        >
                          {CATEGORY_LABELS[template.category] || template.category}
                        </Badge>
                        {template.isSystem && (
                          <Badge variant="outline" className="text-[10px] bg-slate-100 text-slate-600 border-slate-200">
                            نظام
                          </Badge>
                        )}
                        {template.isActive ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-red-400" />
                        )}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* WhatsApp-style preview */}
                  <div className="bg-emerald-50 rounded-lg rounded-tr-none p-3 text-sm text-[var(--admin-text)] leading-relaxed max-h-24 overflow-hidden relative">
                    <div className="whitespace-pre-wrap text-xs">
                      {template.bodyTemplate.slice(0, 150)}
                      {template.bodyTemplate.length > 150 && "..."}
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-emerald-50 to-transparent" />
                  </div>

                  {/* Variables */}
                  {usedVars.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {usedVars.slice(0, 4).map(v => (
                        <span key={v} className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-[var(--admin-surface)] text-[var(--admin-text-muted)] border border-[var(--admin-border)]">
                          <Variable className="w-2.5 h-2.5 ml-0.5" />
                          {v}
                        </span>
                      ))}
                      {usedVars.length > 4 && (
                        <span className="text-[10px] text-[var(--admin-text-muted)]">+{usedVars.length - 4}</span>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 pt-2 border-t border-[var(--admin-border)]">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1 h-8 text-xs text-[var(--admin-text-muted)] hover:text-[var(--admin-primary)]"
                      onClick={() => previewMutation.mutate({ bodyTemplate: template.bodyTemplate })}
                    >
                      <Eye className="w-3.5 h-3.5 ml-1" />
                      معاينة
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1 h-8 text-xs text-[var(--admin-text-muted)] hover:text-blue-600"
                      onClick={() => openEdit(template)}
                    >
                      <Edit2 className="w-3.5 h-3.5 ml-1" />
                      تعديل
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 text-xs text-[var(--admin-text-muted)] hover:text-red-600"
                      onClick={() => {
                        if (confirm("هل تريد حذف هذا القالب؟")) {
                          deleteMutation.mutate({ id: template.id });
                        }
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* ═══ Template Editor Dialog ═══ */}
      <Dialog open={showEditor} onOpenChange={setShowEditor}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">
              {editingTemplate ? "تعديل القالب" : "إنشاء قالب جديد"}
            </DialogTitle>
            <DialogDescription>
              أنشئ قالب رسالة واتساب مع متغيرات ديناميكية يتم استبدالها تلقائيًا
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mt-4">
            {/* ─── Form (3 cols) ─── */}
            <div className="lg:col-span-3 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-sm font-medium">اسم القالب *</Label>
                  <Input
                    value={formName}
                    onChange={(e) => {
                      setFormName(e.target.value);
                      if (!editingTemplate) {
                        setFormSlug(e.target.value.replace(/\s+/g, "_").toLowerCase());
                      }
                    }}
                    placeholder="مثال: تأكيد حجز"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium">المعرّف (slug) *</Label>
                  <Input
                    value={formSlug}
                    onChange={(e) => setFormSlug(e.target.value)}
                    placeholder="booking_confirmation"
                    className="mt-1 font-mono text-xs"
                    dir="ltr"
                    disabled={!!editingTemplate}
                  />
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">التصنيف *</Label>
                <Select value={formCategory} onValueChange={setFormCategory}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium">ترويسة (اختياري)</Label>
                <Input
                  value={formHeader}
                  onChange={(e) => setFormHeader(e.target.value)}
                  placeholder="مثال: محفل — تأكيد حجز"
                  className="mt-1"
                />
              </div>

              <div>
                <Label className="text-sm font-medium">نص الرسالة *</Label>
                <Textarea
                  value={formBody}
                  onChange={(e) => setFormBody(e.target.value)}
                  placeholder="اكتب نص الرسالة هنا... استخدم {{اسم_المتغير}} لإدراج بيانات ديناميكية"
                  className="mt-1 min-h-[160px] font-mono text-sm leading-relaxed"
                  dir="rtl"
                />
                <p className="text-xs text-[var(--admin-text-muted)] mt-1">
                  المتغيرات المستخدمة: {extractVars(formBody).length > 0
                    ? extractVars(formBody).map(v => `{{${v}}}`).join(" · ")
                    : "لا يوجد"}
                </p>
              </div>

              <div>
                <Label className="text-sm font-medium">تذييل (اختياري)</Label>
                <Input
                  value={formFooter}
                  onChange={(e) => setFormFooter(e.target.value)}
                  placeholder="مثال: شكراً لاختيارك محفل"
                  className="mt-1"
                />
              </div>
            </div>

            {/* ─── Variables Panel (2 cols) ─── */}
            <div className="lg:col-span-2 space-y-3">
              <div className="sticky top-0">
                <h3 className="text-sm font-semibold text-[var(--admin-text)] mb-2 flex items-center gap-1.5">
                  <Variable className="w-4 h-4" />
                  المتغيرات المتاحة
                </h3>
                <p className="text-xs text-[var(--admin-text-muted)] mb-3">
                  اضغط على أي متغير لإدراجه في نص الرسالة
                </p>
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                  {Object.entries(variableGroups).map(([group, vars]) => (
                    <div key={group}>
                      <div className="text-xs font-medium text-[var(--admin-text-muted)] mb-1.5 flex items-center gap-1">
                        <Tag className="w-3 h-3" />
                        {group}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {(vars as any[]).map((v: any) => (
                          <button
                            key={v.key}
                            onClick={() => insertVariable(v.key)}
                            className="inline-flex items-center px-2 py-1 rounded-md text-[11px] bg-[var(--admin-surface)] text-[var(--admin-text)] border border-[var(--admin-border)] hover:bg-[var(--admin-accent)] hover:text-white hover:border-[var(--admin-accent)] transition-colors cursor-pointer"
                            title={`${v.label} — مثال: ${v.example}`}
                          >
                            {v.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ─── Live Preview ─── */}
          {formBody && (
            <div className="mt-4 p-4 bg-[var(--admin-surface)] rounded-xl border border-[var(--admin-border)]">
              <h4 className="text-xs font-medium text-gray-500 mb-2">معاينة فورية</h4>
              <div className="flex justify-end">
                <div className="bg-emerald-50 rounded-lg rounded-tr-none p-3 max-w-[80%] shadow-sm border border-emerald-100">
                  {formHeader && (
                    <div className="text-xs font-bold text-gray-700 mb-1">{formHeader}</div>
                  )}
                  <div className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
                    {formBody.replace(/\{\{(\w+)\}\}/g, (_, key) => {
                      const v = variables.find((vr: any) => vr.key === key);
                      return v ? `[${(v as any).example}]` : `[${key}]`;
                    })}
                  </div>
                  {formFooter && (
                    <div className="text-[10px] text-gray-500 mt-1.5 pt-1.5 border-t border-gray-200/50">
                      {formFooter}
                    </div>
                  )}
                  <div className="text-[10px] text-gray-400 text-left mt-1" dir="ltr">
                    12:00 PM ✓✓
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowEditor(false)}>إلغاء</Button>
            <Button
              onClick={handleSave}
              className="bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)] text-white"
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {(createMutation.isPending || updateMutation.isPending) ? "جاري الحفظ..." : "حفظ القالب"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ═══ Preview Dialog ═══ */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>معاينة الرسالة</DialogTitle>
            <DialogDescription>هذه معاينة للرسالة بالبيانات التجريبية</DialogDescription>
          </DialogHeader>
          <div className="p-4 bg-[var(--admin-surface)] rounded-xl border border-[var(--admin-border)]">
            <div className="flex justify-end">
              <div className="bg-emerald-50 rounded-lg rounded-tr-none p-3 max-w-[90%] shadow-sm border border-emerald-100">
                <div className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
                  {previewBody}
                </div>
                <div className="text-[10px] text-gray-400 text-left mt-1" dir="ltr">
                  12:00 PM ✓✓
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
