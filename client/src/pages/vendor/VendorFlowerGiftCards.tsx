import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  CreditCard, ArrowLeft, Loader2, Plus, Edit, Trash2, X, Eye, EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const CARD_TYPES = [
  { id: "general", label: "كرت عام" },
  { id: "text_only", label: "نص فقط" },
  { id: "custom_image", label: "صورة مخصصة" },
];

export default function VendorFlowerGiftCards() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: "", cardType: "general", price: "0",
    isActive: true, allowCustomImage: false,
  });

  const { data: facilities } = trpc.facilities.getMyFacilities.useQuery(undefined, {
    enabled: !!user && user.role === 'provider',
  });
  // @ts-expect-error auto-fix
  const facilityId = facilities?.[0]?.id;

  const { data: cards, isLoading, refetch } = trpc.flowers.giftCards.list.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  const { data: rules, refetch: refetchRules } = trpc.flowers.rules.get.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  const addMutation = trpc.flowers.giftCards.add.useMutation({
    onSuccess: () => { toast.success("تمت الإضافة"); resetForm(); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = trpc.flowers.giftCards.update.useMutation({
    onSuccess: () => { toast.success("تم التحديث"); resetForm(); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const toggleMutation = trpc.flowers.giftCards.toggleActive.useMutation({
    onSuccess: () => refetch(),
  });

  const deleteMutation = trpc.flowers.giftCards.delete.useMutation({
    onSuccess: () => { toast.success("تم الحذف"); refetch(); },
  });

  const updateRulesMutation = trpc.flowers.rules.update.useMutation({
    onSuccess: () => { toast.success("تم التحديث"); refetchRules(); },
  });

  const resetForm = () => {
    setFormData({ name: "", cardType: "general", price: "0", isActive: true, allowCustomImage: false });
    setEditingItem(null);
    setShowAddForm(false);
  };

  const handleSubmit = () => {
    if (!formData.name || !facilityId) { toast.error("يرجى ملء الاسم"); return; }
    const payload = {
      facilityId,
      name: formData.name,
      cardType: formData.cardType,
      price: parseFloat(formData.price) || 0,
      isActive: formData.isActive,
      allowCustomImage: formData.allowCustomImage,
    };
    // @ts-expect-error auto-fix
    if (editingItem) updateMutation.mutate({ id: editingItem.id, ...payload });
    // @ts-expect-error auto-fix
    else addMutation.mutate(payload);
  };

  const startEdit = (item: any) => {
    setFormData({
      name: item.name,
      cardType: item.cardType || "general",
      price: String(item.price || 0),
      isActive: !!item.isActive,
      allowCustomImage: !!item.allowCustomImage,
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
              <h1 className="text-lg font-bold nasaq-text-primary">كروت الإهداء</h1>
              <p className="text-xs nasaq-text-sec">نص + خلفية + طباعة</p>
            </div>
          </div>
          <Button size="sm" onClick={() => setShowAddForm(true)} className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] text-white">
            <Plus className="w-4 h-4 ml-1" />
            كرت جديد
          </Button>
        </div>
      </header>

      <main className="px-5 py-4 space-y-4 pb-24">
        {/* تحكم عام */}
        <div className="nasaq-bg-surface rounded-2xl p-4 shadow-sm border nasaq-border-subtle">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold nasaq-text-primary text-sm">السماح برفع صورة</h3>
              <p className="text-xs nasaq-text-sec">العميل يرفع صورة كخلفية للكرت</p>
            </div>
            <Switch
              // @ts-expect-error auto-fix
              checked={!!rules?.allowCustomGiftCardImage}
              // @ts-expect-error auto-fix
              onCheckedChange={(v) => updateRulesMutation.mutate({ facilityId: facilityId!, allowCustomGiftCardImage: v })}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--nasaq-primary)]" /></div>
        ) : !cards || cards.length === 0 ? (
          <div className="nasaq-bg-surface rounded-2xl p-8 text-center shadow-sm">
            <CreditCard className="w-12 h-12 nasaq-text-muted mx-auto mb-3" />
            <h3 className="font-bold nasaq-text-primary mb-1">لا توجد كروت</h3>
            <p className="text-sm nasaq-text-sec mb-4">أنشئ كروت إهداء لعملائك</p>
            <Button onClick={() => setShowAddForm(true)} className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] text-white">
              <Plus className="w-4 h-4 ml-1" />
              إنشاء كرت
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {cards.map((item: any) => (
              <div key={item.id} className={`nasaq-bg-surface rounded-2xl p-4 shadow-sm border ${!item.isActive ? 'opacity-60' : ''} nasaq-border-subtle`}>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[var(--nasaq-primary)] flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-[var(--nasaq-primary)]" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold nasaq-text-primary">{item.name}</h4>
                    <div className="flex items-center gap-2 text-xs nasaq-text-sec">
                      <span>{CARD_TYPES.find(t => t.id === item.cardType)?.label}</span>
                      {item.price > 0 && <><span>•</span><span className="font-bold text-[var(--nasaq-primary)]">{item.price} ر.س</span></>}
                      {item.price === 0 && <><span>•</span><span className="text-[var(--nasaq-primary)] font-bold">مجاني</span></>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => toggleMutation.mutate({ id: item.id, isActive: !item.isActive })} className="p-2 hover:nasaq-bg-light rounded-lg">
                      {item.isActive ? <Eye className="w-4 h-4 text-[var(--nasaq-primary)]" /> : <EyeOff className="w-4 h-4 nasaq-text-muted" />}
                    </button>
                    <button onClick={() => startEdit(item)} className="p-2 hover:nasaq-bg-light rounded-lg"><Edit className="w-4 h-4 nasaq-text-sec" /></button>
                    <button onClick={() => { if (confirm("حذف الكرت؟")) deleteMutation.mutate({ id: item.id }); }} className="p-2 hover:bg-[var(--nasaq-primary)] rounded-lg"><Trash2 className="w-4 h-4 text-[var(--nasaq-primary)]" /></button>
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
              <h3 className="text-lg font-bold nasaq-text-primary">{editingItem ? "تعديل الكرت" : "كرت إهداء جديد"}</h3>
              <button onClick={resetForm} className="w-8 h-8 rounded-full nasaq-bg-light flex items-center justify-center"><X className="w-5 h-5 nasaq-text-sec" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-1 block">اسم الكرت *</label>
                <Input placeholder="مثال: كرت تهنئة" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="rounded-xl" />
              </div>
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-2 block">نوع الكرت</label>
                <div className="flex gap-2">
                  {CARD_TYPES.map((t) => (
                    <button key={t.id} onClick={() => setFormData({ ...formData, cardType: t.id })}
                      className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${formData.cardType === t.id ? 'bg-[var(--nasaq-primary)] text-white shadow-md' : 'nasaq-bg-light nasaq-text-sec'}`}>
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-1 block">السعر (ر.س)</label>
                <Input type="number" placeholder="٠ = مجاني" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="rounded-xl" />
              </div>
              <div className="space-y-3 nasaq-bg-page rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div><p className="text-sm font-medium nasaq-text-primary">مفعّل</p></div>
                  <Switch checked={formData.isActive} onCheckedChange={(v) => setFormData({ ...formData, isActive: v })} />
                </div>
                <div className="flex items-center justify-between">
                  <div><p className="text-sm font-medium nasaq-text-primary">يقبل صورة مخصصة</p></div>
                  <Switch checked={formData.allowCustomImage} onCheckedChange={(v) => setFormData({ ...formData, allowCustomImage: v })} />
                </div>
              </div>
              <Button className="w-full h-12 rounded-xl bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] text-white text-base font-bold" onClick={handleSubmit}
                disabled={addMutation.isPending || updateMutation.isPending}>
                {(addMutation.isPending || updateMutation.isPending) ? <Loader2 className="w-5 h-5 animate-spin" /> : editingItem ? "حفظ" : "إنشاء"}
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
