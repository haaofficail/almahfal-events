import { useState, useMemo } from "react";
import { useLocation, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Package, Plus, ArrowLeft, Search, Loader2, Edit, Trash2,
  Eye, EyeOff, X, Flower2, Star, Zap, CheckCircle,
  Box, Gift, Settings2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const toArabicNumber = (num: number): string => {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().replace(/\d/g, (d) => arabicDigits[parseInt(d)]);
};

const SIZES = [
  { id: "small", label: "صغير" },
  { id: "medium", label: "وسط" },
  { id: "large", label: "كبير" },
  { id: "xl", label: "كبير جداً" },
];

const MOODS = [
  { id: "romantic", label: "رومانسي" },
  { id: "elegant", label: "أنيق" },
  { id: "cheerful", label: "مبهج" },
  { id: "classic", label: "كلاسيكي" },
  { id: "modern", label: "عصري" },
  { id: "natural", label: "طبيعي" },
];

export default function VendorFlowerBouquets() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: "", size: "medium", mood: "elegant", basePrice: "",
    description: "", components: "", substitutes: "",
    isActive: true, showInServices: true, allowCustomization: false,
    allowVase: true, suitableForRush: false,
  });

  const { data: facilities } = trpc.facilities.getMyFacilities.useQuery(undefined, {
    enabled: !!user && user.role === 'provider',
  });
  // @ts-expect-error auto-fix
  const facilityId = facilities?.[0]?.id;

  const { data: bouquets, isLoading, refetch } = trpc.flowers.bouquets.list.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  const addMutation = trpc.flowers.bouquets.add.useMutation({
    onSuccess: () => { toast.success("تمت إضافة الباقة بنجاح"); resetForm(); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = trpc.flowers.bouquets.update.useMutation({
    onSuccess: () => { toast.success("تم التحديث بنجاح"); resetForm(); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const toggleMutation = trpc.flowers.bouquets.toggleActive.useMutation({
    onSuccess: () => refetch(),
  });

  const deleteMutation = trpc.flowers.bouquets.delete.useMutation({
    onSuccess: () => { toast.success("تم الحذف/الأرشفة بنجاح"); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const resetForm = () => {
    setFormData({
      name: "", size: "medium", mood: "elegant", basePrice: "",
      description: "", components: "", substitutes: "",
      isActive: true, showInServices: true, allowCustomization: false,
      allowVase: true, suitableForRush: false,
    });
    setEditingItem(null);
    setShowAddForm(false);
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.basePrice || !facilityId) {
      toast.error("يرجى ملء الحقول المطلوبة");
      return;
    }
    const payload = {
      facilityId,
      name: formData.name,
      size: formData.size,
      mood: formData.mood,
      basePrice: parseFloat(formData.basePrice),
      description: formData.description || undefined,
      components: formData.components || undefined,
      substitutes: formData.substitutes || undefined,
      isActive: formData.isActive,
      showInServices: formData.showInServices,
      allowCustomization: formData.allowCustomization,
      allowVase: formData.allowVase,
      suitableForRush: formData.suitableForRush,
    };

    if (editingItem) {
      // @ts-expect-error auto-fix
      updateMutation.mutate({ id: editingItem.id, ...payload });
    } else {
      // @ts-expect-error auto-fix
      addMutation.mutate(payload);
    }
  };

  const startEdit = (item: any) => {
    setFormData({
      name: item.name,
      size: item.size || "medium",
      mood: item.mood || "elegant",
      basePrice: String(item.basePrice),
      description: item.description || "",
      components: item.components || "",
      substitutes: item.substitutes || "",
      isActive: !!item.isActive,
      showInServices: !!item.showInServices,
      allowCustomization: !!item.allowCustomization,
      allowVase: !!item.allowVase,
      suitableForRush: !!item.suitableForRush,
    });
    setEditingItem(item);
    setShowAddForm(true);
  };

  const filtered = useMemo(() => {
    if (!bouquets) return [];
    return bouquets.filter((item: any) => !searchQuery || item.name.includes(searchQuery));
  }, [bouquets, searchQuery]);

  return (
    <div className="min-h-screen nasaq-bg-page/80">
      <header className="sticky top-0 z-40 nasaq-bg-surface/95 backdrop-blur-md border-b nasaq-border-subtle">
        <div className="px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/vendor/flowers")} className="p-2 hover:nasaq-bg-light rounded-xl">
              <ArrowLeft className="w-5 h-5 nasaq-text-sec" />
            </button>
            <div>
              <h1 className="text-lg font-bold nasaq-text-primary">الباقات</h1>
              <p className="text-xs nasaq-text-sec">{bouquets ? `${toArabicNumber(bouquets.length)} باقة` : "..."}</p>
            </div>
          </div>
          <Button size="sm" onClick={() => setShowAddForm(true)} className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] text-white">
            <Plus className="w-4 h-4 ml-1" />
            باقة جديدة
          </Button>
        </div>
      </header>

      <main className="px-5 py-4 space-y-4 pb-24">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 nasaq-text-muted" />
          <Input placeholder="بحث عن باقة..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pr-10 rounded-xl" />
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[var(--nasaq-primary)]" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="nasaq-bg-surface rounded-2xl p-8 text-center shadow-sm">
            <Package className="w-12 h-12 nasaq-text-muted mx-auto mb-3" />
            <h3 className="font-bold nasaq-text-primary mb-1">لا توجد باقات</h3>
            <p className="text-sm nasaq-text-sec mb-4">أنشئ باقتك الأولى</p>
            <Button onClick={() => setShowAddForm(true)} className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] text-white">
              <Plus className="w-4 h-4 ml-1" />
              إنشاء باقة
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item: any) => (
              <div key={item.id} className={`nasaq-bg-surface rounded-2xl p-4 shadow-sm border ${!item.isActive ? 'opacity-60 nasaq-border-default' : 'nasaq-border-subtle'}`}>
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[var(--nasaq-primary)] flex items-center justify-center">
                    <Package className="w-6 h-6 text-[var(--nasaq-primary)]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold nasaq-text-primary truncate">{item.name}</h4>
                      {item.suitableForRush && (
                        <span className="px-2 py-0.5 bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)] text-xs rounded-full flex items-center gap-1">
                          <Zap className="w-3 h-3" />
                          زحمة
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs nasaq-text-sec mb-2">
                      <span>{SIZES.find(s => s.id === item.size)?.label || item.size}</span>
                      <span>•</span>
                      <span>{MOODS.find(m => m.id === item.mood)?.label || item.mood}</span>
                      <span>•</span>
                      <span className="font-bold text-[var(--nasaq-primary)]">{toArabicNumber(item.basePrice)} ر.س</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {item.allowCustomization && (
                        <span className="px-2 py-0.5 bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)] text-xs rounded-full">تخصيص</span>
                      )}
                      {item.allowVase && (
                        <span className="px-2 py-0.5 nasaq-bg-light nasaq-text-sec text-xs rounded-full">فازة</span>
                      )}
                      {item.showInServices && (
                        <span className="px-2 py-0.5 bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)] text-xs rounded-full">معروضة</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => toggleMutation.mutate({ id: item.id, isActive: !item.isActive })} className="p-2 hover:nasaq-bg-light rounded-lg">
                      {item.isActive ? <Eye className="w-4 h-4 text-[var(--nasaq-primary)]" /> : <EyeOff className="w-4 h-4 nasaq-text-muted" />}
                    </button>
                    <button onClick={() => startEdit(item)} className="p-2 hover:nasaq-bg-light rounded-lg">
                      <Edit className="w-4 h-4 nasaq-text-sec" />
                    </button>
                    <button onClick={() => { if (confirm("هل أنت متأكد؟")) deleteMutation.mutate({ id: item.id }); }} className="p-2 hover:bg-[var(--nasaq-primary)] rounded-lg">
                      <Trash2 className="w-4 h-4 text-[var(--nasaq-primary)]" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* نموذج الإضافة */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
          <div className="nasaq-bg-surface w-full rounded-t-3xl p-5 max-h-[85vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold nasaq-text-primary">{editingItem ? "تعديل الباقة" : "باقة جديدة"}</h3>
              <button onClick={resetForm} className="w-8 h-8 rounded-full nasaq-bg-light flex items-center justify-center">
                <X className="w-5 h-5 nasaq-text-sec" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-1 block">اسم الباقة *</label>
                <Input placeholder="مثال: باقة الأناقة" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="rounded-xl" />
              </div>

              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-2 block">الحجم</label>
                <div className="flex gap-2 flex-wrap">
                  {SIZES.map((s) => (
                    <button key={s.id} onClick={() => setFormData({ ...formData, size: s.id })}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${formData.size === s.id ? 'bg-[var(--nasaq-primary)] text-white shadow-md' : 'nasaq-bg-light nasaq-text-sec hover:nasaq-nasaq-bg-light'}`}>
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-2 block">الطابع</label>
                <div className="flex gap-2 flex-wrap">
                  {MOODS.map((m) => (
                    <button key={m.id} onClick={() => setFormData({ ...formData, mood: m.id })}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${formData.mood === m.id ? 'bg-[var(--nasaq-primary)] text-white shadow-md' : 'nasaq-bg-light nasaq-text-sec hover:nasaq-nasaq-bg-light'}`}>
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-1 block">السعر الأساسي (ر.س) *</label>
                <Input type="number" placeholder="١٥٠" value={formData.basePrice} onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })} className="rounded-xl" />
              </div>

              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-1 block">الوصف</label>
                <textarea placeholder="وصف الباقة..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 nasaq-bg-surface border nasaq-border-default rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-200 text-sm resize-none" rows={2} />
              </div>

              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-1 block">المكونات</label>
                <textarea placeholder="مثال: ١٠ ورد جوري أحمر + ٥ ورد أبيض + خضار" value={formData.components} onChange={(e) => setFormData({ ...formData, components: e.target.value })}
                  className="w-full px-4 py-3 nasaq-bg-surface border nasaq-border-default rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-200 text-sm resize-none" rows={2} />
              </div>

              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-1 block">البدائل</label>
                <textarea placeholder="مثال: يمكن استبدال الأحمر بالوردي" value={formData.substitutes} onChange={(e) => setFormData({ ...formData, substitutes: e.target.value })}
                  className="w-full px-4 py-3 nasaq-bg-surface border nasaq-border-default rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-200 text-sm resize-none" rows={2} />
              </div>

              <div className="space-y-3 nasaq-bg-page rounded-xl p-4">
                {[
                  { key: "isActive", label: "مفعّلة", desc: "الباقة متاحة للطلب" },
                  { key: "showInServices", label: "تظهر في الخدمات", desc: "تظهر للعملاء في صفحة المحل" },
                  { key: "allowCustomization", label: "تقبل تخصيص", desc: "العميل يختار ألوان أو أنواع" },
                  { key: "allowVase", label: "تقبل فازة", desc: "يمكن إضافة فازة" },
                  { key: "suitableForRush", label: "مناسبة للزحمة", desc: "تظهر في وضع الزحمة" },
                ].map((toggle) => (
                  <div key={toggle.key} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium nasaq-text-primary">{toggle.label}</p>
                      <p className="text-xs nasaq-text-sec">{toggle.desc}</p>
                    </div>
                    <Switch
                      checked={(formData as any)[toggle.key]}
                      onCheckedChange={(v) => setFormData({ ...formData, [toggle.key]: v })}
                    />
                  </div>
                ))}
              </div>

              <Button className="w-full h-12 rounded-xl bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] text-white text-base font-bold" onClick={handleSubmit}
                disabled={addMutation.isPending || updateMutation.isPending}>
                {(addMutation.isPending || updateMutation.isPending) ? <Loader2 className="w-5 h-5 animate-spin" /> : editingItem ? "حفظ التعديلات" : "إنشاء الباقة"}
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
