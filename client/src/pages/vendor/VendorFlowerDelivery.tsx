import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Truck, Plus, ArrowLeft, Loader2, Edit, Trash2, X, MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const toArabicNumber = (num: number): string => {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().replace(/\d/g, (d) => arabicDigits[parseInt(d)]);
};

const ZONE_TYPES = [
  { id: "near", label: "قريب", color: "var(--color-primary)", desc: "داخل المدينة" },
  { id: "medium", label: "متوسط", color: "var(--status-warning)", desc: "أطراف المدينة" },
  { id: "far", label: "بعيد", color: "#F44336", desc: "خارج المدينة" },
];

export default function VendorFlowerDelivery() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  const [formData, setFormData] = useState({
    zoneType: "near", price: "", estimatedMinutes: "",
    noVase: false, noCustomization: false, isActive: true,
  });

  const { data: facilities } = trpc.facilities.getMyFacilities.useQuery(undefined, {
    enabled: !!user && user.role === 'provider',
  });
  const facilityId = facilities?.[0]?.id;

  const { data: zones, isLoading, refetch } = trpc.flowers.delivery.list.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  const addMutation = trpc.flowers.delivery.add.useMutation({
    onSuccess: () => { toast.success("تمت الإضافة"); resetForm(); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = trpc.flowers.delivery.update.useMutation({
    onSuccess: () => { toast.success("تم التحديث"); resetForm(); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = trpc.flowers.delivery.delete.useMutation({
    onSuccess: () => { toast.success("تم الحذف"); refetch(); },
  });

  const resetForm = () => {
    setFormData({ zoneType: "near", price: "", estimatedMinutes: "", noVase: false, noCustomization: false, isActive: true });
    setEditingItem(null);
    setShowAddForm(false);
  };

  const handleSubmit = () => {
    if (!formData.price || !facilityId) { toast.error("يرجى ملء السعر"); return; }
    const payload = {
      facilityId,
      zoneType: formData.zoneType,
      price: parseFloat(formData.price),
      estimatedMinutes: formData.estimatedMinutes ? parseInt(formData.estimatedMinutes) : undefined,
      noVase: formData.noVase,
      noCustomization: formData.noCustomization,
      isActive: formData.isActive,
    };
    if (editingItem) updateMutation.mutate({ id: editingItem.id, ...payload });
    else addMutation.mutate(payload);
  };

  const startEdit = (item: any) => {
    setFormData({
      zoneType: item.zoneType || "near",
      price: String(item.price),
      estimatedMinutes: item.estimatedMinutes ? String(item.estimatedMinutes) : "",
      noVase: !!item.noVase,
      noCustomization: !!item.noCustomization,
      isActive: !!item.isActive,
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
              <h1 className="text-lg font-bold text-foreground">مناطق التوصيل</h1>
              <p className="text-xs text-gray-500">قريب • متوسط • بعيد</p>
            </div>
          </div>
          <Button size="sm" onClick={() => setShowAddForm(true)} className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] text-white">
            <Plus className="w-4 h-4 ml-1" />
            منطقة جديدة
          </Button>
        </div>
      </header>

      <main className="px-5 py-4 space-y-4 pb-24">
        {isLoading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--nasaq-primary)]" /></div>
        ) : !zones || zones.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
            <Truck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="font-bold text-foreground mb-1">لا توجد مناطق توصيل</h3>
            <p className="text-sm text-gray-500 mb-4">حدد مناطق التوصيل وأسعارها</p>
            <Button onClick={() => setShowAddForm(true)} className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] text-white">
              <Plus className="w-4 h-4 ml-1" />
              إضافة منطقة
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {zones.map((item: any) => {
              const zone = ZONE_TYPES.find(z => z.id === item.zoneType);
              return (
                <div key={item.id} className={`bg-white rounded-2xl p-4 shadow-sm border ${!item.isActive ? 'opacity-60' : ''} border-gray-100`}>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${zone?.color || 'var(--nasaq-primary)'}15` }}>
                      <MapPin className="w-6 h-6" style={{ color: zone?.color }} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-foreground">{zone?.label || item.zoneType}</h4>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span className="font-bold" style={{ color: zone?.color }}>{toArabicNumber(item.price)} ر.س</span>
                        {item.estimatedMinutes && (
                          <><span>•</span><span>{toArabicNumber(item.estimatedMinutes)} دقيقة</span></>
                        )}
                      </div>
                      <div className="flex gap-1 mt-1">
                        {item.noVase && <span className="px-2 py-0.5 bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)] text-xs rounded-full">بدون فازة</span>}
                        {item.noCustomization && <span className="px-2 py-0.5 bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)] text-xs rounded-full">بدون تخصيص</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => startEdit(item)} className="p-2 hover:bg-gray-100 rounded-lg"><Edit className="w-4 h-4 text-gray-500" /></button>
                      <button onClick={() => { if (confirm("حذف المنطقة؟")) deleteMutation.mutate({ id: item.id }); }} className="p-2 hover:bg-[var(--nasaq-primary)] rounded-lg"><Trash2 className="w-4 h-4 text-[var(--nasaq-primary)]" /></button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
          <div className="bg-white w-full rounded-t-3xl p-5 max-h-[85vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-foreground">{editingItem ? "تعديل المنطقة" : "منطقة توصيل جديدة"}</h3>
              <button onClick={resetForm} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center"><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">الفئة</label>
                <div className="flex gap-2">
                  {ZONE_TYPES.map((z) => (
                    <button key={z.id} onClick={() => setFormData({ ...formData, zoneType: z.id })}
                      className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all text-center ${formData.zoneType === z.id ? 'text-white shadow-md' : 'bg-gray-100 text-gray-600'}`}
                      style={formData.zoneType === z.id ? { backgroundColor: z.color } : {}}>
                      <div>{z.label}</div>
                      <div className="text-xs opacity-80">{z.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">السعر (ر.س) *</label>
                  <Input type="number" placeholder="٢٠" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="rounded-xl" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">الوقت (دقيقة)</label>
                  <Input type="number" placeholder="٣٠" value={formData.estimatedMinutes} onChange={(e) => setFormData({ ...formData, estimatedMinutes: e.target.value })} className="rounded-xl" />
                </div>
              </div>
              <div className="space-y-3 bg-gray-50 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div><p className="text-sm font-medium text-foreground">بدون فازة</p><p className="text-xs text-gray-500">لا يمكن إضافة فازة لهذه المنطقة</p></div>
                  <Switch checked={formData.noVase} onCheckedChange={(v) => setFormData({ ...formData, noVase: v })} />
                </div>
                <div className="flex items-center justify-between">
                  <div><p className="text-sm font-medium text-foreground">بدون تخصيص</p><p className="text-xs text-gray-500">باقات جاهزة فقط</p></div>
                  <Switch checked={formData.noCustomization} onCheckedChange={(v) => setFormData({ ...formData, noCustomization: v })} />
                </div>
                <div className="flex items-center justify-between">
                  <div><p className="text-sm font-medium text-foreground">مفعّلة</p></div>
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
