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
    if (editingItem) updateMutation.mutate({ id: editingItem.id, ...payload });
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
    <div className="min-h-screen bg-gray-50/80">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100">
        <div className="px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/vendor/flowers")} className="p-2 hover:bg-gray-100 rounded-xl">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-foreground">كروت الإهداء</h1>
              <p className="text-xs text-gray-500">نص + خلفية + طباعة</p>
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
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-foreground text-sm">السماح برفع صورة</h3>
              <p className="text-xs text-gray-500">العميل يرفع صورة كخلفية للكرت</p>
            </div>
            <Switch
              checked={!!rules?.allowCustomGiftCardImage}
              onCheckedChange={(v) => updateRulesMutation.mutate({ facilityId: facilityId!, allowCustomGiftCardImage: v })}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--nasaq-primary)]" /></div>
        ) : !cards || cards.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
            <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="font-bold text-foreground mb-1">لا توجد كروت</h3>
            <p className="text-sm text-gray-500 mb-4">أنشئ كروت إهداء لعملائك</p>
            <Button onClick={() => setShowAddForm(true)} className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] text-white">
              <Plus className="w-4 h-4 ml-1" />
              إنشاء كرت
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {cards.map((item: any) => (
              <div key={item.id} className={`bg-white rounded-2xl p-4 shadow-sm border ${!item.isActive ? 'opacity-60' : ''} border-gray-100`}>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[var(--nasaq-primary)] flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-[var(--nasaq-primary)]" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-foreground">{item.name}</h4>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span>{CARD_TYPES.find(t => t.id === item.cardType)?.label}</span>
                      {item.price > 0 && <><span>•</span><span className="font-bold text-[var(--nasaq-primary)]">{item.price} ر.س</span></>}
                      {item.price === 0 && <><span>•</span><span className="text-[var(--nasaq-primary)] font-bold">مجاني</span></>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => toggleMutation.mutate({ id: item.id, isActive: !item.isActive })} className="p-2 hover:bg-gray-100 rounded-lg">
                      {item.isActive ? <Eye className="w-4 h-4 text-[var(--nasaq-primary)]" /> : <EyeOff className="w-4 h-4 text-gray-400" />}
                    </button>
                    <button onClick={() => startEdit(item)} className="p-2 hover:bg-gray-100 rounded-lg"><Edit className="w-4 h-4 text-gray-500" /></button>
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
          <div className="bg-white w-full rounded-t-3xl p-5 max-h-[85vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-foreground">{editingItem ? "تعديل الكرت" : "كرت إهداء جديد"}</h3>
              <button onClick={resetForm} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center"><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">اسم الكرت *</label>
                <Input placeholder="مثال: كرت تهنئة" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="rounded-xl" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">نوع الكرت</label>
                <div className="flex gap-2">
                  {CARD_TYPES.map((t) => (
                    <button key={t.id} onClick={() => setFormData({ ...formData, cardType: t.id })}
                      className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${formData.cardType === t.id ? 'bg-[var(--nasaq-primary)] text-white shadow-md' : 'bg-gray-100 text-gray-600'}`}>
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">السعر (ر.س)</label>
                <Input type="number" placeholder="٠ = مجاني" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="rounded-xl" />
              </div>
              <div className="space-y-3 bg-gray-50 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div><p className="text-sm font-medium text-foreground">مفعّل</p></div>
                  <Switch checked={formData.isActive} onCheckedChange={(v) => setFormData({ ...formData, isActive: v })} />
                </div>
                <div className="flex items-center justify-between">
                  <div><p className="text-sm font-medium text-foreground">يقبل صورة مخصصة</p></div>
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
