import { useState, useMemo } from "react";
import { useLocation, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Flower2, Plus, ArrowLeft, Search, Filter, Loader2,
  AlertTriangle, CheckCircle, Clock, Trash2, Eye, EyeOff,
  Edit, MoreVertical, Package, X, ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const toArabicNumber = (num: number): string => {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().replace(/\d/g, (d) => arabicDigits[parseInt(d)]);
};

const SOURCES = [
  { id: "kenyan", label: "كيني" },
  { id: "dutch", label: "هولندي" },
  { id: "local", label: "محلي" },
  { id: "imported", label: "مستورد" },
];

const COLORS = [
  { id: "red", label: "أحمر", hex: "#E53935" },
  { id: "white", label: "أبيض", hex: "#FAFAFA" },
  { id: "pink", label: "وردي", hex: "#EC407A" },
  { id: "yellow", label: "أصفر", hex: "#FDD835" },
  { id: "purple", label: "بنفسجي", hex: "#AB47BC" },
  { id: "orange", label: "برتقالي", hex: "#FF7043" },
  { id: "blue", label: "أزرق", hex: "var(--color-primary)" },
  { id: "mixed", label: "مخلوط", hex: "var(--color-primary-hover)" },
];

function getAgeStatus(arrivedAt: string | number) {
  const hours = (Date.now() - new Date(arrivedAt).getTime()) / (1000 * 60 * 60);
  if (hours >= 48) return { label: "منتهي", color: "bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]", dot: "bg-[var(--nasaq-primary)]" };
  if (hours >= 24) return { label: "تحذير", color: "bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]", dot: "bg-[var(--nasaq-primary)]" };
  return { label: "طازج", color: "bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]", dot: "bg-[var(--nasaq-primary)]" };
}

export default function VendorFlowerInventory() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSource, setFilterSource] = useState<string>("all");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: "", source: "kenyan", color: "red", quantity: "",
    unitPrice: "", arrivedAt: new Date().toISOString().slice(0, 16),
    isActive: true, showToCustomer: false, notes: "",
  });

  const { data: facilities } = trpc.facilities.getMyFacilities.useQuery(undefined, {
    enabled: !!user && user.role === 'provider',
  });
  // @ts-expect-error auto-fix
  const facilityId = facilities?.[0]?.id;

  const { data: inventory, isLoading, refetch } = trpc.flowers.inventory.list.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  const addMutation = trpc.flowers.inventory.add.useMutation({
    onSuccess: () => {
      toast.success("تمت إضافة الورد بنجاح");
      resetForm();
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = trpc.flowers.inventory.update.useMutation({
    onSuccess: () => {
      toast.success("تم التحديث بنجاح");
      resetForm();
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const toggleMutation = trpc.flowers.inventory.toggleActive.useMutation({
    onSuccess: () => refetch(),
  });

  const deleteMutation = trpc.flowers.inventory.delete.useMutation({
    onSuccess: () => {
      toast.success("تم الحذف/الأرشفة بنجاح");
      refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const resetForm = () => {
    setFormData({
      name: "", source: "kenyan", color: "red", quantity: "",
      unitPrice: "", arrivedAt: new Date().toISOString().slice(0, 16),
      isActive: true, showToCustomer: false, notes: "",
    });
    setEditingItem(null);
    setShowAddForm(false);
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.quantity || !facilityId) {
      toast.error("يرجى ملء الحقول المطلوبة");
      return;
    }
    const payload = {
      facilityId,
      name: formData.name,
      source: formData.source,
      color: formData.color,
      quantity: parseInt(formData.quantity),
      unitPrice: formData.unitPrice ? parseFloat(formData.unitPrice) : undefined,
      arrivedAt: new Date(formData.arrivedAt).getTime(),
      isActive: formData.isActive,
      showToCustomer: formData.showToCustomer,
      notes: formData.notes || undefined,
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
      source: item.source || "kenyan",
      color: item.color || "red",
      quantity: String(item.quantity),
      unitPrice: item.unitPrice ? String(item.unitPrice) : "",
      arrivedAt: new Date(item.arrivedAt).toISOString().slice(0, 16),
      isActive: !!item.isActive,
      showToCustomer: !!item.showToCustomer,
      notes: item.notes || "",
    });
    setEditingItem(item);
    setShowAddForm(true);
  };

  const filtered = useMemo(() => {
    if (!inventory) return [];
    return inventory.filter((item: any) => {
      const matchSearch = !searchQuery || item.name.includes(searchQuery);
      const matchSource = filterSource === "all" || item.source === filterSource;
      return matchSearch && matchSource;
    });
  }, [inventory, searchQuery, filterSource]);

  return (
    <div className="min-h-screen nasaq-bg-page/80">
      {/* Header */}
      <header className="sticky top-0 z-40 nasaq-bg-surface/95 backdrop-blur-md border-b nasaq-border-subtle">
        <div className="px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/vendor/flowers")} className="p-2 hover:nasaq-bg-light rounded-xl">
              <ArrowLeft className="w-5 h-5 nasaq-text-sec" />
            </button>
            <div>
              <h1 className="text-lg font-bold nasaq-text-primary">مخزون الورد</h1>
              <p className="text-xs nasaq-text-sec">{inventory ? `${toArabicNumber(inventory.length)} نوع` : "جاري التحميل..."}</p>
            </div>
          </div>
          <Button size="sm" onClick={() => setShowAddForm(true)} className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] text-white">
            <Plus className="w-4 h-4 ml-1" />
            إضافة
          </Button>
        </div>
      </header>

      <main className="px-5 py-4 space-y-4 pb-24">
        {/* بحث وفلتر */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 nasaq-text-muted" />
            <Input
              placeholder="بحث عن نوع الورد..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 rounded-xl"
            />
          </div>
          <select
            value={filterSource}
            onChange={(e) => setFilterSource(e.target.value)}
            className="px-3 py-2 nasaq-bg-surface border nasaq-border-default rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-200"
          >
            <option value="all">الكل</option>
            {SOURCES.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>

        {/* القائمة */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[var(--nasaq-primary)]" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="nasaq-bg-surface rounded-2xl p-8 text-center shadow-sm">
            <Flower2 className="w-12 h-12 nasaq-text-muted mx-auto mb-3" />
            <h3 className="font-bold nasaq-text-primary mb-1">لا يوجد ورد في المخزون</h3>
            <p className="text-sm nasaq-text-sec mb-4">ابدأ بإضافة أنواع الورد المتوفرة لديك</p>
            <Button onClick={() => setShowAddForm(true)} className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] text-white">
              <Plus className="w-4 h-4 ml-1" />
              إضافة ورد
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item: any) => {
              const age = getAgeStatus(item.arrivedAt);
              const colorInfo = COLORS.find(c => c.id === item.color);
              return (
                <div key={item.id} className={`nasaq-bg-surface rounded-2xl p-4 shadow-sm border ${!item.isActive ? 'opacity-60 nasaq-border-default' : 'nasaq-border-subtle'}`}>
                  <div className="flex items-start gap-3">
                    {/* Color dot */}
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: colorInfo?.hex || 'var(--nasaq-primary)', opacity: 0.15 }}>
                      <Flower2 className="w-5 h-5" style={{ color: colorInfo?.hex || 'var(--nasaq-primary)' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold nasaq-text-primary truncate">{item.name}</h4>
                        <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${age.color}`}>
                          {age.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs nasaq-text-sec">
                        <span>{SOURCES.find(s => s.id === item.source)?.label || item.source}</span>
                        <span>•</span>
                        <span>الكمية: {toArabicNumber(item.quantity)}</span>
                        {item.unitPrice && (
                          <>
                            <span>•</span>
                            <span>{toArabicNumber(item.unitPrice)} ر.س</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => toggleMutation.mutate({ id: item.id, status: item.isActive ? 'archived' as const : 'active' as const })} className="p-2 hover:nasaq-bg-light rounded-lg">
                        {item.isActive ? <Eye className="w-4 h-4 text-[var(--nasaq-primary)]" /> : <EyeOff className="w-4 h-4 nasaq-text-muted" />}
                      </button>
                      <button onClick={() => startEdit(item)} className="p-2 hover:nasaq-bg-light rounded-lg">
                        <Edit className="w-4 h-4 nasaq-text-sec" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm("هل أنت متأكد؟ سيتم الأرشفة إذا كان مرتبطاً بطلبات.")) {
                            deleteMutation.mutate({ id: item.id });
                          }
                        }}
                        className="p-2 hover:bg-[var(--nasaq-primary)] rounded-lg"
                      >
                        <Trash2 className="w-4 h-4 text-[var(--nasaq-primary)]" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* نموذج الإضافة/التعديل */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
          <div className="nasaq-bg-surface w-full rounded-t-3xl p-5 max-h-[85vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold nasaq-text-primary">
                {editingItem ? "تعديل الورد" : "إضافة ورد جديد"}
              </h3>
              <button onClick={resetForm} className="w-8 h-8 rounded-full nasaq-bg-light flex items-center justify-center">
                <X className="w-5 h-5 nasaq-text-sec" />
              </button>
            </div>

            <div className="space-y-4">
              {/* اسم الورد */}
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-1 block">اسم الورد *</label>
                <Input
                  placeholder="مثال: ورد جوري أحمر"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="rounded-xl"
                />
              </div>

              {/* المصدر */}
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-2 block">المصدر</label>
                <div className="flex gap-2 flex-wrap">
                  {SOURCES.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setFormData({ ...formData, source: s.id })}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                        formData.source === s.id
                          ? 'bg-[var(--nasaq-primary)] text-white shadow-md'
                          : 'nasaq-bg-light nasaq-text-sec hover:nasaq-nasaq-bg-light'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* اللون */}
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-2 block">اللون</label>
                <div className="flex gap-2 flex-wrap">
                  {COLORS.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setFormData({ ...formData, color: c.id })}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                        formData.color === c.id
                          ? 'ring-2 ring-pink-400 nasaq-bg-surface shadow-md'
                          : 'nasaq-bg-light hover:nasaq-nasaq-bg-light'
                      }`}
                    >
                      <div className="w-4 h-4 rounded-full border nasaq-border-default" style={{ backgroundColor: c.hex }} />
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* الكمية والسعر */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium nasaq-text-primary mb-1 block">الكمية *</label>
                  <Input
                    type="number"
                    placeholder="٥٠"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    className="rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium nasaq-text-primary mb-1 block">سعر الوحدة (ر.س)</label>
                  <Input
                    type="number"
                    placeholder="٥"
                    value={formData.unitPrice}
                    onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
                    className="rounded-xl"
                  />
                </div>
              </div>

              {/* تاريخ الوصول */}
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-1 block">تاريخ الوصول</label>
                <Input
                  type="datetime-local"
                  value={formData.arrivedAt}
                  onChange={(e) => setFormData({ ...formData, arrivedAt: e.target.value })}
                  className="rounded-xl"
                />
              </div>

              {/* التبديلات */}
              <div className="space-y-3 nasaq-bg-page rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium nasaq-text-primary">مفعّل</p>
                    <p className="text-xs nasaq-text-sec">يظهر في الباقات والعروض</p>
                  </div>
                  <Switch
                    checked={formData.isActive}
                    onCheckedChange={(v) => setFormData({ ...formData, isActive: v })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium nasaq-text-primary">إظهار تفاصيل الورد للعميل</p>
                    <p className="text-xs nasaq-text-sec">المصدر واللون والنوع</p>
                  </div>
                  <Switch
                    checked={formData.showToCustomer}
                    onCheckedChange={(v) => setFormData({ ...formData, showToCustomer: v })}
                  />
                </div>
              </div>

              {/* ملاحظات */}
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-1 block">ملاحظات</label>
                <textarea
                  placeholder="ملاحظات إضافية..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-3 nasaq-bg-surface border nasaq-border-default rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-200 text-sm resize-none"
                  rows={3}
                />
              </div>

              {/* زر الحفظ */}
              <Button
                className="w-full h-12 rounded-xl bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] text-white text-base font-bold"
                onClick={handleSubmit}
                disabled={addMutation.isPending || updateMutation.isPending}
              >
                {(addMutation.isPending || updateMutation.isPending) ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : editingItem ? "حفظ التعديلات" : "إضافة الورد"}
              </Button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slide-up {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-slide-up { animation: slide-up 0.3s ease-out; }
      `}</style>
    </div>
  );
}
