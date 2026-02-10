import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Box, Plus, ArrowLeft, Search, Loader2, Edit, Trash2,
  Eye, EyeOff, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const toArabicNumber = (num: number): string => {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().replace(/\d/g, (d) => arabicDigits[parseInt(d)]);
};

const CAPACITIES = [
  { id: "small", label: "صغيرة" },
  { id: "medium", label: "متوسطة" },
  { id: "large", label: "كبيرة" },
];

const VASE_SOURCES = [
  { id: "shop", label: "المحل" },
  { id: "supplier", label: "مندوب" },
];

export default function VendorFlowerVases() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  const [formData, setFormData] = useState({
    capacity: "medium", source: "shop", price: "",
    isAvailableToday: true, isActive: true,
    substitutionPolicy: "", compensationPolicy: "",
  });

  const { data: facilities } = trpc.facilities.getMyFacilities.useQuery(undefined, {
    enabled: !!user && user.role === 'provider',
  });
  // @ts-expect-error auto-fix
  const facilityId = facilities?.[0]?.id;

  const { data: vases, isLoading, refetch } = trpc.flowers.vases.list.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  const addMutation = trpc.flowers.vases.add.useMutation({
    onSuccess: () => { toast.success("تمت إضافة الفازة"); resetForm(); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = trpc.flowers.vases.update.useMutation({
    onSuccess: () => { toast.success("تم التحديث"); resetForm(); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const toggleAvailability = trpc.flowers.vases.toggleAvailability.useMutation({
    onSuccess: () => refetch(),
  });

  const deleteMutation = trpc.flowers.vases.delete.useMutation({
    onSuccess: () => { toast.success("تم الحذف"); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const resetForm = () => {
    setFormData({ capacity: "medium", source: "shop", price: "", isAvailableToday: true, isActive: true, substitutionPolicy: "", compensationPolicy: "" });
    setEditingItem(null);
    setShowAddForm(false);
  };

  const handleSubmit = () => {
    if (!formData.price || !facilityId) { toast.error("يرجى ملء السعر"); return; }
    const payload = {
      facilityId,
      capacity: formData.capacity,
      source: formData.source,
      price: parseFloat(formData.price),
      isAvailableToday: formData.isAvailableToday,
      isActive: formData.isActive,
      substitutionPolicy: formData.substitutionPolicy || undefined,
      compensationPolicy: formData.compensationPolicy || undefined,
    };
    // @ts-expect-error auto-fix
    if (editingItem) updateMutation.mutate({ id: editingItem.id, ...payload });
    // @ts-expect-error auto-fix
    else addMutation.mutate(payload);
  };

  const startEdit = (item: any) => {
    setFormData({
      capacity: item.capacity || "medium",
      source: item.source || "shop",
      price: String(item.price),
      isAvailableToday: !!item.isAvailableToday,
      isActive: !!item.isActive,
      substitutionPolicy: item.substitutionPolicy || "",
      compensationPolicy: item.compensationPolicy || "",
    });
    setEditingItem(item);
    setShowAddForm(true);
  };

  return (
    <div className="min-h-screen nasaq-bg-page/80">
      <header className="sticky top-0 z-40 nasaq-bg-surface/95 backdrop-blur-md border-b nasaq-border-subtle">
        <div className="px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/vendor/flowers")} className="p-2 hover:nasaq-bg-light rounded-xl">
              <ArrowLeft className="w-5 h-5 nasaq-text-sec" />
            </button>
            <div>
              <h1 className="text-lg font-bold nasaq-text-primary">الفازات</h1>
              <p className="text-xs nasaq-text-sec">لا أسماء ولا صور — فقط سعة ومصدر</p>
            </div>
          </div>
          <Button size="sm" onClick={() => setShowAddForm(true)} className="nasaq-bg-dark hover:nasaq-bg-dark text-white">
            <Plus className="w-4 h-4 ml-1" />
            فازة جديدة
          </Button>
        </div>
      </header>

      <main className="px-5 py-4 space-y-4 pb-24">
        {/* ملاحظة */}
        <div className="bg-[var(--nasaq-primary)] border border-[var(--nasaq-primary)] rounded-xl p-3 text-sm text-[var(--nasaq-primary)]">
          <strong>النظام يختار الفازة المتاحة اليوم تلقائياً.</strong> لا حاجة لأسماء أو صور — فقط حدد السعة والمصدر والسعر.
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="w-8 h-8 animate-spin nasaq-text-muted" /></div>
        ) : !vases || vases.length === 0 ? (
          <div className="nasaq-bg-surface rounded-2xl p-8 text-center shadow-sm">
            <Box className="w-12 h-12 nasaq-text-muted mx-auto mb-3" />
            <h3 className="font-bold nasaq-text-primary mb-1">لا توجد فازات</h3>
            <p className="text-sm nasaq-text-sec mb-4">أضف الفازات المتوفرة لديك</p>
            <Button onClick={() => setShowAddForm(true)} className="nasaq-bg-dark hover:nasaq-bg-dark text-white">
              <Plus className="w-4 h-4 ml-1" />
              إضافة فازة
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {vases.map((item: any) => (
              <div key={item.id} className={`nasaq-bg-surface rounded-2xl p-4 shadow-sm border ${!item.isActive ? 'opacity-60 nasaq-border-default' : 'nasaq-border-subtle'}`}>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl nasaq-bg-light flex items-center justify-center">
                    <Box className="w-6 h-6 nasaq-text-sec" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold nasaq-text-primary">
                        فازة {CAPACITIES.find(c => c.id === item.capacity)?.label}
                      </h4>
                      <span className={`px-2 py-0.5 text-xs rounded-full ${item.isAvailableToday ? 'bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]' : 'nasaq-bg-light nasaq-text-sec'}`}>
                        {item.isAvailableToday ? "متاحة اليوم" : "غير متاحة"}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs nasaq-text-sec">
                      <span>{VASE_SOURCES.find(s => s.id === item.source)?.label}</span>
                      <span>•</span>
                      <span className="font-bold nasaq-text-primary">{toArabicNumber(item.price)} ر.س</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => toggleAvailability.mutate({ id: item.id, isAvailableToday: !item.isAvailableToday })} className="p-2 hover:nasaq-bg-light rounded-lg">
                      {item.isAvailableToday ? <Eye className="w-4 h-4 text-[var(--nasaq-primary)]" /> : <EyeOff className="w-4 h-4 nasaq-text-muted" />}
                    </button>
                    <button onClick={() => startEdit(item)} className="p-2 hover:nasaq-bg-light rounded-lg">
                      <Edit className="w-4 h-4 nasaq-text-sec" />
                    </button>
                    <button onClick={() => { if (confirm("حذف الفازة؟")) deleteMutation.mutate({ id: item.id }); }} className="p-2 hover:bg-[var(--nasaq-primary)] rounded-lg">
                      <Trash2 className="w-4 h-4 text-[var(--nasaq-primary)]" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
          <div className="nasaq-bg-surface w-full rounded-t-3xl p-5 max-h-[85vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold nasaq-text-primary">{editingItem ? "تعديل الفازة" : "فازة جديدة"}</h3>
              <button onClick={resetForm} className="w-8 h-8 rounded-full nasaq-bg-light flex items-center justify-center"><X className="w-5 h-5 nasaq-text-sec" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-2 block">السعة</label>
                <div className="flex gap-2">
                  {CAPACITIES.map((c) => (
                    <button key={c.id} onClick={() => setFormData({ ...formData, capacity: c.id })}
                      className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${formData.capacity === c.id ? 'nasaq-bg-dark text-white shadow-md' : 'nasaq-bg-light nasaq-text-sec'}`}>
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-2 block">المصدر</label>
                <div className="flex gap-2">
                  {VASE_SOURCES.map((s) => (
                    <button key={s.id} onClick={() => setFormData({ ...formData, source: s.id })}
                      className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${formData.source === s.id ? 'nasaq-bg-dark text-white shadow-md' : 'nasaq-bg-light nasaq-text-sec'}`}>
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-1 block">السعر (ر.س) *</label>
                <Input type="number" placeholder="٣٠" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="rounded-xl" />
              </div>
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-1 block">سياسة البدائل</label>
                <textarea placeholder="مثال: إذا نفذت يتم توفير فازة مشابهة" value={formData.substitutionPolicy} onChange={(e) => setFormData({ ...formData, substitutionPolicy: e.target.value })}
                  className="w-full px-4 py-3 nasaq-bg-surface border nasaq-border-default rounded-xl focus:outline-none focus:ring-2 focus:nasaq-ring text-sm resize-none" rows={2} />
              </div>
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-1 block">سياسة التعويض</label>
                <textarea placeholder="مثال: خصم ١٠ ر.س إذا لم تتوفر فازة" value={formData.compensationPolicy} onChange={(e) => setFormData({ ...formData, compensationPolicy: e.target.value })}
                  className="w-full px-4 py-3 nasaq-bg-surface border nasaq-border-default rounded-xl focus:outline-none focus:ring-2 focus:nasaq-ring text-sm resize-none" rows={2} />
              </div>
              <div className="space-y-3 nasaq-bg-page rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div><p className="text-sm font-medium nasaq-text-primary">متاحة اليوم</p></div>
                  <Switch checked={formData.isAvailableToday} onCheckedChange={(v) => setFormData({ ...formData, isAvailableToday: v })} />
                </div>
                <div className="flex items-center justify-between">
                  <div><p className="text-sm font-medium nasaq-text-primary">مفعّلة</p></div>
                  <Switch checked={formData.isActive} onCheckedChange={(v) => setFormData({ ...formData, isActive: v })} />
                </div>
              </div>
              <Button className="w-full h-12 rounded-xl nasaq-bg-dark hover:nasaq-bg-dark text-white text-base font-bold" onClick={handleSubmit}
                disabled={addMutation.isPending || updateMutation.isPending}>
                {(addMutation.isPending || updateMutation.isPending) ? <Loader2 className="w-5 h-5 animate-spin" /> : editingItem ? "حفظ" : "إضافة"}
              </Button>
            </div>
          </div>
        </div>
      )}
      <style>{`
        @keyframes slide-up { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .animate-slide-up { animation: slide-up 0.3s ease-out; }
      `}</style>
    </div>
  );
}
