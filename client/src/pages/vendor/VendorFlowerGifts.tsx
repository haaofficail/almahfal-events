import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Gift, Plus, ArrowLeft, Loader2, Edit, Trash2,
  Eye, EyeOff, X, AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const toArabicNumber = (num: number): string => {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().replace(/\d/g, (d) => arabicDigits[parseInt(d)]);
};

export default function VendorFlowerGifts() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: "", price: "", quantity: "", isAvailableToday: true, isActive: true,
  });

  const { data: facilities } = trpc.facilities.getMyFacilities.useQuery(undefined, {
    enabled: !!user && user.role === 'provider',
  });
  // @ts-expect-error auto-fix
  const facilityId = facilities?.[0]?.id;

  const { data: gifts, isLoading, refetch } = trpc.flowers.gifts.list.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  const { data: rules } = trpc.flowers.rules.get.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  const addMutation = trpc.flowers.gifts.add.useMutation({
    onSuccess: () => { toast.success("تمت الإضافة"); resetForm(); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = trpc.flowers.gifts.update.useMutation({
    onSuccess: () => { toast.success("تم التحديث"); resetForm(); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const toggleAvailability = trpc.flowers.gifts.toggleAvailability.useMutation({
    onSuccess: () => refetch(),
  });

  const deleteMutation = trpc.flowers.gifts.delete.useMutation({
    onSuccess: () => { toast.success("تم الحذف"); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const resetForm = () => {
    setFormData({ name: "", price: "", quantity: "", isAvailableToday: true, isActive: true });
    setEditingItem(null);
    setShowAddForm(false);
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.price || !facilityId) { toast.error("يرجى ملء الحقول المطلوبة"); return; }
    const payload = {
      facilityId,
      name: formData.name,
      price: parseFloat(formData.price),
      quantity: formData.quantity ? parseInt(formData.quantity) : undefined,
      isAvailableToday: formData.isAvailableToday,
      isActive: formData.isActive,
    };
    // @ts-expect-error auto-fix
    if (editingItem) updateMutation.mutate({ id: editingItem.id, ...payload });
    // @ts-expect-error auto-fix
    else addMutation.mutate(payload);
  };

  const startEdit = (item: any) => {
    setFormData({
      name: item.name,
      price: String(item.price),
      quantity: item.quantity ? String(item.quantity) : "",
      isAvailableToday: !!item.isAvailableToday,
      isActive: !!item.isActive,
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
              <h1 className="text-lg font-bold nasaq-text-primary">الهدايا والإضافات</h1>
              <p className="text-xs nasaq-text-sec">Addons مع الباقة</p>
            </div>
          </div>
          <Button size="sm" onClick={() => setShowAddForm(true)} className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] text-white">
            <Plus className="w-4 h-4 ml-1" />
            هدية جديدة
          </Button>
        </div>
      </header>

      <main className="px-5 py-4 space-y-4 pb-24">
        {/* تحذير وضع الزحمة */}
        {rules?.rushModeEnabled && (
          <div className="bg-[var(--nasaq-primary)] border border-[var(--nasaq-primary)] rounded-xl p-3 flex items-center gap-2 text-sm text-[var(--nasaq-primary)]">
            <AlertCircle className="w-5 h-5 text-[var(--nasaq-primary)] shrink-0" />
            <span><strong>وضع الزحمة مفعّل</strong> — إضافة الهدايا معطلة للعملاء حالياً</span>
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--nasaq-primary)]" /></div>
        ) : !gifts || gifts.length === 0 ? (
          <div className="nasaq-bg-surface rounded-2xl p-8 text-center shadow-sm">
            <Gift className="w-12 h-12 nasaq-text-muted mx-auto mb-3" />
            <h3 className="font-bold nasaq-text-primary mb-1">لا توجد هدايا</h3>
            <p className="text-sm nasaq-text-sec mb-4">أضف الهدايا المتوفرة لديك (شوكولاتة، تمر، بخور...)</p>
            <Button onClick={() => setShowAddForm(true)} className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] text-white">
              <Plus className="w-4 h-4 ml-1" />
              إضافة هدية
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {gifts.map((item: any) => (
              <div key={item.id} className={`nasaq-bg-surface rounded-2xl p-4 shadow-sm border ${!item.isActive ? 'opacity-60 nasaq-border-default' : 'nasaq-border-subtle'}`}>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[var(--nasaq-primary)] flex items-center justify-center">
                    <Gift className="w-6 h-6 text-[var(--nasaq-primary)]" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold nasaq-text-primary">{item.name}</h4>
                      <span className={`px-2 py-0.5 text-xs rounded-full ${item.isAvailableToday ? 'bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]' : 'nasaq-bg-light nasaq-text-sec'}`}>
                        {item.isAvailableToday ? "متوفرة اليوم" : "غير متوفرة"}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs nasaq-text-sec">
                      <span className="font-bold text-[var(--nasaq-primary)]">{toArabicNumber(item.price)} ر.س</span>
                      {item.quantity != null && (
                        <>
                          <span>•</span>
                          <span>الكمية: {toArabicNumber(item.quantity)}</span>
                          {item.quantity === 0 && <span className="text-[var(--nasaq-primary)] font-bold">نفذت!</span>}
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => toggleAvailability.mutate({ id: item.id, isAvailableToday: !item.isAvailableToday })} className="p-2 hover:nasaq-bg-light rounded-lg">
                      {item.isAvailableToday ? <Eye className="w-4 h-4 text-[var(--nasaq-primary)]" /> : <EyeOff className="w-4 h-4 nasaq-text-muted" />}
                    </button>
                    <button onClick={() => startEdit(item)} className="p-2 hover:nasaq-bg-light rounded-lg">
                      <Edit className="w-4 h-4 nasaq-text-sec" />
                    </button>
                    <button onClick={() => { if (confirm("حذف الهدية؟")) deleteMutation.mutate({ id: item.id }); }} className="p-2 hover:bg-[var(--nasaq-primary)] rounded-lg">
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
              <h3 className="text-lg font-bold nasaq-text-primary">{editingItem ? "تعديل الهدية" : "هدية جديدة"}</h3>
              <button onClick={resetForm} className="w-8 h-8 rounded-full nasaq-bg-light flex items-center justify-center"><X className="w-5 h-5 nasaq-text-sec" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-1 block">اسم الهدية *</label>
                <Input placeholder="مثال: شوكولاتة فاخرة" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium nasaq-text-primary mb-1 block">السعر (ر.س) *</label>
                  <Input type="number" placeholder="٢٥" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="rounded-xl" />
                </div>
                <div>
                  <label className="text-sm font-medium nasaq-text-primary mb-1 block">الكمية (اختياري)</label>
                  <Input type="number" placeholder="١٠" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} className="rounded-xl" />
                </div>
              </div>
              <p className="text-xs nasaq-text-sec">إذا حددت الكمية، ستختفي الهدية تلقائياً عند نفاذها</p>
              <div className="space-y-3 nasaq-bg-page rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div><p className="text-sm font-medium nasaq-text-primary">متوفرة اليوم</p></div>
                  <Switch checked={formData.isAvailableToday} onCheckedChange={(v) => setFormData({ ...formData, isAvailableToday: v })} />
                </div>
                <div className="flex items-center justify-between">
                  <div><p className="text-sm font-medium nasaq-text-primary">مفعّلة</p></div>
                  <Switch checked={formData.isActive} onCheckedChange={(v) => setFormData({ ...formData, isActive: v })} />
                </div>
              </div>
              <Button className="w-full h-12 rounded-xl bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] text-white text-base font-bold" onClick={handleSubmit}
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
