import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Calendar, Plus, ArrowLeft, Loader2, Edit, Trash2,
  Eye, EyeOff, X, Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const toArabicNumber = (num: number): string => {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().replace(/\d/g, (d) => arabicDigits[parseInt(d)]);
};

export default function VendorFlowerSeasonal() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: "", seasonName: "", description: "", price: "",
    components: "", isActive: true,
    startDate: "", endDate: "",
  });

  const { data: facilities } = trpc.facilities.getMyFacilities.useQuery(undefined, {
    enabled: !!user && user.role === 'provider',
  });
  // @ts-expect-error auto-fix
  const facilityId = facilities?.[0]?.id;

  const { data: packages, isLoading, refetch } = trpc.flowers.seasonal.list.useQuery(
    { facilityId: facilityId! },
    { enabled: !!facilityId }
  );

  const addMutation = trpc.flowers.seasonal.add.useMutation({
    onSuccess: () => { toast.success("تمت الإضافة"); resetForm(); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = trpc.flowers.seasonal.update.useMutation({
    onSuccess: () => { toast.success("تم التحديث"); resetForm(); refetch(); },
    onError: (err) => toast.error(err.message),
  });

  const toggleMutation = trpc.flowers.seasonal.toggleActive.useMutation({
    onSuccess: () => refetch(),
  });

  const deleteMutation = trpc.flowers.seasonal.delete.useMutation({
    onSuccess: () => { toast.success("تم الحذف"); refetch(); },
  });

  const resetForm = () => {
    setFormData({ name: "", seasonName: "", description: "", price: "", components: "", isActive: true, startDate: "", endDate: "" });
    setEditingItem(null);
    setShowAddForm(false);
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.price || !facilityId) { toast.error("يرجى ملء الحقول المطلوبة"); return; }
    const payload = {
      facilityId,
      name: formData.name,
      seasonName: formData.seasonName || undefined,
      description: formData.description || undefined,
      price: parseFloat(formData.price),
      components: formData.components || undefined,
      isActive: formData.isActive,
      startDate: formData.startDate ? new Date(formData.startDate).getTime() : undefined,
      endDate: formData.endDate ? new Date(formData.endDate).getTime() : undefined,
    };
    // @ts-expect-error auto-fix
    if (editingItem) updateMutation.mutate({ id: editingItem.id, ...payload });
    // @ts-expect-error auto-fix
    else addMutation.mutate(payload);
  };

  const startEdit = (item: any) => {
    setFormData({
      name: item.name,
      seasonName: item.seasonName || "",
      description: item.description || "",
      price: String(item.price),
      components: item.components || "",
      isActive: !!item.isActive,
      startDate: item.startDate ? new Date(item.startDate).toISOString().slice(0, 10) : "",
      endDate: item.endDate ? new Date(item.endDate).toISOString().slice(0, 10) : "",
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
              <h1 className="text-lg font-bold nasaq-text-primary">الباقات الموسمية</h1>
              <p className="text-xs nasaq-text-sec">بكجات المواسم والمناسبات</p>
            </div>
          </div>
          <Button size="sm" onClick={() => setShowAddForm(true)} className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] text-white">
            <Plus className="w-4 h-4 ml-1" />
            بكج جديد
          </Button>
        </div>
      </header>

      <main className="px-5 py-4 space-y-4 pb-24">
        <div className="bg-[var(--nasaq-primary)] border border-[var(--nasaq-primary)] rounded-xl p-3 text-sm text-[var(--nasaq-primary)]">
          <strong>المحل يختار موسمه بنفسه.</strong> لا يوجد موسم إجباري — أنشئ بكجات لأي مناسبة (رمضان، يوم الأم، عيد الحب...).
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[var(--nasaq-primary)]" /></div>
        ) : !packages || packages.length === 0 ? (
          <div className="nasaq-bg-surface rounded-2xl p-8 text-center shadow-sm">
            <Calendar className="w-12 h-12 nasaq-text-muted mx-auto mb-3" />
            <h3 className="font-bold nasaq-text-primary mb-1">لا توجد بكجات موسمية</h3>
            <p className="text-sm nasaq-text-sec mb-4">أنشئ بكج لأي موسم أو مناسبة</p>
            <Button onClick={() => setShowAddForm(true)} className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] text-white">
              <Plus className="w-4 h-4 ml-1" />
              إنشاء بكج
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {packages.map((item: any) => (
              <div key={item.id} className={`nasaq-bg-surface rounded-2xl p-4 shadow-sm border ${!item.isActive ? 'opacity-60' : ''} nasaq-border-subtle`}>
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[var(--nasaq-primary)] flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-[var(--nasaq-primary)]" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold nasaq-text-primary">{item.name}</h4>
                      {item.seasonName && <span className="px-2 py-0.5 bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)] text-xs rounded-full">{item.seasonName}</span>}
                    </div>
                    {item.description && <p className="text-xs nasaq-text-sec mb-1">{item.description}</p>}
                    <div className="flex items-center gap-3 text-xs nasaq-text-sec">
                      <span className="font-bold text-[var(--nasaq-primary)]">{toArabicNumber(item.price)} ر.س</span>
                      {item.startDate && item.endDate && (
                        <><span>•</span><span>{new Date(item.startDate).toLocaleDateString('ar-SA')} — {new Date(item.endDate).toLocaleDateString('ar-SA')}</span></>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => toggleMutation.mutate({ id: item.id, isActive: !item.isActive })} className="p-2 hover:nasaq-bg-light rounded-lg">
                      {item.isActive ? <Eye className="w-4 h-4 text-[var(--nasaq-primary)]" /> : <EyeOff className="w-4 h-4 nasaq-text-muted" />}
                    </button>
                    <button onClick={() => startEdit(item)} className="p-2 hover:nasaq-bg-light rounded-lg"><Edit className="w-4 h-4 nasaq-text-sec" /></button>
                    <button onClick={() => { if (confirm("حذف البكج؟")) deleteMutation.mutate({ id: item.id }); }} className="p-2 hover:bg-[var(--nasaq-primary)] rounded-lg"><Trash2 className="w-4 h-4 text-[var(--nasaq-primary)]" /></button>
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
              <h3 className="text-lg font-bold nasaq-text-primary">{editingItem ? "تعديل البكج" : "بكج موسمي جديد"}</h3>
              <button onClick={resetForm} className="w-8 h-8 rounded-full nasaq-bg-light flex items-center justify-center"><X className="w-5 h-5 nasaq-text-sec" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-1 block">اسم البكج *</label>
                <Input placeholder="مثال: بكج رمضان الفاخر" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="rounded-xl" />
              </div>
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-1 block">اسم الموسم</label>
                <Input placeholder="مثال: رمضان ١٤٤٧" value={formData.seasonName} onChange={(e) => setFormData({ ...formData, seasonName: e.target.value })} className="rounded-xl" />
              </div>
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-1 block">الوصف</label>
                <textarea placeholder="وصف البكج..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 nasaq-bg-surface border nasaq-border-default rounded-xl focus:outline-none focus:ring-2 focus:ring-green-200 text-sm resize-none" rows={2} />
              </div>
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-1 block">السعر (ر.س) *</label>
                <Input type="number" placeholder="٢٥٠" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="rounded-xl" />
              </div>
              <div>
                <label className="text-sm font-medium nasaq-text-primary mb-1 block">المكونات</label>
                <textarea placeholder="مثال: باقة ورد + شوكولاتة + كرت رمضاني" value={formData.components} onChange={(e) => setFormData({ ...formData, components: e.target.value })}
                  className="w-full px-4 py-3 nasaq-bg-surface border nasaq-border-default rounded-xl focus:outline-none focus:ring-2 focus:ring-green-200 text-sm resize-none" rows={2} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium nasaq-text-primary mb-1 block">تاريخ البداية</label>
                  <Input type="date" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} className="rounded-xl" />
                </div>
                <div>
                  <label className="text-sm font-medium nasaq-text-primary mb-1 block">تاريخ النهاية</label>
                  <Input type="date" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} className="rounded-xl" />
                </div>
              </div>
              <div className="nasaq-bg-page rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div><p className="text-sm font-medium nasaq-text-primary">مفعّل</p></div>
                  <Switch checked={formData.isActive} onCheckedChange={(v) => setFormData({ ...formData, isActive: v })} />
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
