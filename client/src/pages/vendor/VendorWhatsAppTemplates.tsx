/**
 * VendorWhatsAppTemplates - إدارة قوالب رسائل واتساب للمورد
 */
import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  FileText, Plus, Search, ChevronLeft, Loader2, Pencil, Trash2,
  Eye, Copy, MessageSquare, Smartphone
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const NASAQ_BLUE = "var(--nasaq-primary)";

const CATEGORIES = [
  { value: "booking_confirmation", label: "تأكيد حجز" },
  { value: "booking_reminder", label: "تذكير بحجز" },
  { value: "booking_cancellation", label: "إلغاء حجز" },
  { value: "payment_confirmation", label: "تأكيد دفع" },
  { value: "welcome", label: "ترحيب" },
  { value: "promotion", label: "عرض ترويجي" },
  { value: "follow_up", label: "متابعة" },
  { value: "custom", label: "مخصص" },
];

export default function VendorWhatsAppTemplates() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewContent, setPreviewContent] = useState("");

  // Form state
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("custom");
  const [language, setLanguage] = useState("ar");

  // @ts-expect-error auto-fix
  const { data: facility } = trpc.vendor.getMyFacility.useQuery();
  const facilityId = facility?.id;

  const { data: templates, isLoading, refetch } = trpc.whatsapp.templates.list.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  const { data: variables } = trpc.whatsapp.templates.getVariables.useQuery();

  const createTemplate = trpc.whatsapp.templates.create.useMutation({
    onSuccess: () => {
      toast({ title: "تم إنشاء القالب بنجاح" });
      resetForm();
      refetch();
    },
    onError: (err) => toast({ title: "خطأ", description: err.message, variant: "destructive" }),
  });

  const updateTemplate = trpc.whatsapp.templates.update.useMutation({
    onSuccess: () => {
      toast({ title: "تم تحديث القالب بنجاح" });
      resetForm();
      refetch();
    },
    onError: (err) => toast({ title: "خطأ", description: err.message, variant: "destructive" }),
  });

  const deleteTemplate = trpc.whatsapp.templates.delete.useMutation({
    onSuccess: () => {
      toast({ title: "تم حذف القالب" });
      refetch();
    },
    onError: (err) => toast({ title: "خطأ", description: err.message, variant: "destructive" }),
  });

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setName("");
    setContent("");
    setCategory("custom");
    setLanguage("ar");
  };

  const handleEdit = (template: any) => {
    setEditingId(template.id);
    setName(template.name);
    setContent(template.content);
    setCategory(template.category || "custom");
    setLanguage(template.language || "ar");
    setShowForm(true);
  };

  const handleSave = () => {
    if (!facilityId) return;
    if (editingId) {
      // @ts-expect-error auto-fix
      updateTemplate.mutate({ id: editingId, name, content, category, language });
    } else {
      // @ts-expect-error auto-fix
      createTemplate.mutate({ name, content, category, language, facilityId });
    }
  };

  const handlePreview = (template: any) => {
    let preview = template.content;
    // Replace variables with sample values
    preview = preview.replace(/\{\{customer_name\}\}/g, "أحمد محمد");
    preview = preview.replace(/\{\{booking_date\}\}/g, "2026-02-15");
    preview = preview.replace(/\{\{booking_time\}\}/g, "10:00 ص");
    preview = preview.replace(/\{\{service_name\}\}/g, "جلسة تصوير");
    preview = preview.replace(/\{\{facility_name\}\}/g, facility?.name || "المنشأة");
    preview = preview.replace(/\{\{total_amount\}\}/g, "500 ر.س");
    setPreviewContent(preview);
    setShowPreview(true);
  };

  const insertVariable = (varName: string) => {
    setContent(prev => prev + `{{${varName}}}`);
  };

  const filteredTemplates = (templates || []).filter((t: any) =>
    !searchQuery || t.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.content?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categoryLabel = (cat: string) => CATEGORIES.find(c => c.value === cat)?.label || cat;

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
              <FileText className="h-6 w-6" style={{ color: NASAQ_BLUE }} />
              قوالب الرسائل
            </h1>
            <p className="text-sm nasaq-text-sec mt-1">
              إنشاء وإدارة قوالب رسائل واتساب
            </p>
          </div>
        </div>
        <Button onClick={() => setShowForm(true)} style={{ backgroundColor: NASAQ_BLUE }} className="text-white">
          <Plus className="w-4 h-4 ml-2" />
          قالب جديد
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 nasaq-text-sec" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="بحث في القوالب..."
          className="pr-10"
        />
      </div>

      {/* Templates Grid */}
      {filteredTemplates.length === 0 ? (
        <Card className="border-dashed border-2">
          <CardContent className="p-8 text-center">
            <FileText className="w-12 h-12 mx-auto mb-4 nasaq-text-sec" />
            <h3 className="text-lg font-semibold mb-2">لا توجد قوالب</h3>
            <p className="nasaq-text-sec mb-4">أنشئ قالب رسالة جديد لاستخدامه في الإشعارات والحملات</p>
            <Button onClick={() => setShowForm(true)} style={{ backgroundColor: NASAQ_BLUE }} className="text-white">
              <Plus className="w-4 h-4 ml-2" />
              إنشاء قالب
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTemplates.map((template: any) => (
            <Card key={template.id} className="border hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{template.name}</h3>
                    <Badge variant="outline" className="mt-1 text-xs">{categoryLabel(template.category)}</Badge>
                  </div>
                </div>
                <p className="text-sm nasaq-text-sec line-clamp-3 mb-4 leading-relaxed">
                  {template.content}
                </p>
                <div className="flex items-center gap-2 pt-3 border-t">
                  <Button variant="ghost" size="sm" onClick={() => handlePreview(template)}>
                    <Eye className="w-4 h-4 ml-1" />
                    معاينة
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(template)}>
                    <Pencil className="w-4 h-4 ml-1" />
                    تعديل
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:text-red-700"
                    onClick={() => {
                      if (confirm("هل أنت متأكد من حذف هذا القالب؟")) {
                        deleteTemplate.mutate({ id: template.id });
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4 ml-1" />
                    حذف
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={showForm} onOpenChange={(open) => { if (!open) resetForm(); }}>
        <DialogContent className="sm:max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle>{editingId ? "تعديل القالب" : "قالب جديد"}</DialogTitle>
            <DialogDescription>
              {editingId ? "تعديل قالب الرسالة" : "إنشاء قالب رسالة جديد لاستخدامه في الإشعارات"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>اسم القالب</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: تأكيد الحجز" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>التصنيف</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(c => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>اللغة</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ar">العربية</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>نص الرسالة</Label>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="اكتب نص الرسالة هنا... استخدم {{variable}} للمتغيرات"
                className="min-h-[120px]"
              />
            </div>
            {/* Variables */}
            {variables && (
              <div className="space-y-2">
                <Label className="text-xs nasaq-text-sec">المتغيرات المتاحة (اضغط للإضافة)</Label>
                <div className="flex flex-wrap gap-1.5">
                  {variables.map((v: any) => (
                    <button
                      key={v.key}
                      type="button"
                      onClick={() => insertVariable(v.key)}
                      className="px-2 py-1 text-xs rounded-md border hover:nasaq-bg-light transition-colors"
                    >
                      {`{{${v.key}}}`}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={resetForm}>إلغاء</Button>
            <Button
              onClick={handleSave}
              disabled={!name || !content || createTemplate.isPending || updateTemplate.isPending}
              style={{ backgroundColor: NASAQ_BLUE }}
              className="text-white"
            >
              {(createTemplate.isPending || updateTemplate.isPending) && (
                <Loader2 className="w-4 h-4 animate-spin ml-2" />
              )}
              {editingId ? "حفظ التعديلات" : "إنشاء القالب"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="sm:max-w-sm" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Smartphone className="w-5 h-5" style={{ color: NASAQ_BLUE }} />
              معاينة الرسالة
            </DialogTitle>
          </DialogHeader>
          <div className="bg-[var(--color-bg)] rounded-xl p-4 min-h-[200px]">
            <div className="bg-[var(--color-bg)] rounded-lg p-3 max-w-[85%] mr-auto shadow-sm">
              <p className="text-sm leading-relaxed whitespace-pre-wrap nasaq-text-primary">{previewContent}</p>
              <p className="text-[10px] nasaq-text-sec text-left mt-1">10:30 ص</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
