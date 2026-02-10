import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Plus,
  Edit2,
  Trash2,
  Package,
  DollarSign,
  Loader2,
  ChevronLeft,
  GripVertical,
  Image as ImageIcon,
  Check,
  X,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// تحويل الأرقام للعربية
const toArabicNumber = (num: number): string => {
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().replace(/\d/g, (d) => arabicDigits[parseInt(d)]);
};

interface AddonFormData {
  name: string;
  nameAr: string;
  description: string;
  image: string;
  pricingType: 'flat' | 'per_unit' | 'per_day';
  price: string;
  minQty: number;
  maxQty: number;
  defaultQty: number;
  isRequired: boolean;
  isAvailable: boolean;
  serviceId?: number;
}

const defaultFormData: AddonFormData = {
  name: '',
  nameAr: '',
  description: '',
  image: '',
  pricingType: 'flat',
  price: '0',
  minQty: 0,
  maxQty: 100,
  defaultQty: 0,
  isRequired: false,
  isAvailable: true,
};

export default function VendorAddons() {
  const [, navigate] = useLocation();
  const { user, loading: authLoading } = useAuth();
  const [showDialog, setShowDialog] = useState(false);
  const [editingAddon, setEditingAddon] = useState<any>(null);
  const [formData, setFormData] = useState<AddonFormData>(defaultFormData);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);

  // جلب بيانات المنشأة
  const { data: myFacilities, isLoading: facilitiesLoading } = trpc.facilities.getMyFacilities.useQuery(undefined, {
    enabled: !!user && user.role === 'provider',
  });

  const facility = myFacilities?.owned?.[0];

  // جلب الخدمات
  const { data: services } = trpc.vendor.getServices.useQuery(undefined, {
    enabled: !!user && user.role === 'provider' && !!facility,
  });

  // جلب الإضافات
  const { data: addons, isLoading: addonsLoading, refetch: refetchAddons } = trpc.addons.getByFacility.useQuery(
    { facilityId: facility?.id || 0 },
    { enabled: !!facility }
  );

  // Mutations
  const createAddon = trpc.addons.create.useMutation({
    onSuccess: () => {
      toast.success('تم إنشاء الإضافة بنجاح');
      setShowDialog(false);
      setFormData(defaultFormData);
      refetchAddons();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء إنشاء الإضافة');
    },
  });

  const updateAddon = trpc.addons.update.useMutation({
    onSuccess: () => {
      toast.success('تم تحديث الإضافة بنجاح');
      setShowDialog(false);
      setEditingAddon(null);
      setFormData(defaultFormData);
      refetchAddons();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء تحديث الإضافة');
    },
  });

  const deleteAddon = trpc.addons.delete.useMutation({
    onSuccess: () => {
      toast.success('تم حذف الإضافة بنجاح');
      refetchAddons();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء حذف الإضافة');
    },
  });

  const handleOpenCreate = () => {
    setEditingAddon(null);
    setFormData(defaultFormData);
    setShowDialog(true);
  };

  const handleOpenEdit = (addon: any) => {
    setEditingAddon(addon);
    setFormData({
      name: addon.name || '',
      nameAr: addon.nameAr || '',
      description: addon.description || '',
      image: addon.image || '',
      pricingType: addon.pricingType || 'flat',
      price: addon.price || '0',
      minQty: addon.minQty || 0,
      maxQty: addon.maxQty || 100,
      defaultQty: addon.defaultQty || 0,
      isRequired: addon.isRequired || false,
      isAvailable: addon.isAvailable ?? true,
      serviceId: addon.serviceId,
    });
    setShowDialog(true);
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      toast.error('يرجى إدخال اسم الإضافة');
      return;
    }
    if (!formData.price || parseFloat(formData.price) < 0) {
      toast.error('يرجى إدخال سعر صحيح');
      return;
    }

    if (editingAddon) {
      updateAddon.mutate({
        id: editingAddon.id,
        ...formData,
      });
    } else {
      createAddon.mutate({
        ...formData,
        facilityId: facility!.id,
        serviceId: selectedServiceId || undefined,
      });
    }
  };

  const handleDelete = (addonId: number) => {
    if (confirm('هل أنت متأكد من حذف هذه الإضافة؟')) {
      deleteAddon.mutate({ id: addonId });
    }
  };

  const getPricingTypeLabel = (type: string) => {
    switch (type) {
      case 'flat': return 'سعر ثابت';
      case 'per_unit': return 'لكل وحدة';
      case 'per_day': return 'لكل يوم';
      default: return type;
    }
  };

  if (authLoading || facilitiesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg nasaq-gradient-primary">
            <Sparkles className="w-7 h-7 text-white" />
          </div>
          <p className="nasaq-text-sec font-medium">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'provider') {
    navigate('/vendor/login');
    return null;
  }

  if (!facility) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <AlertCircle className="w-16 h-14 text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold nasaq-text-primary mb-2">لا توجد منشأة</h2>
          <p className="nasaq-text-sec mb-4">يجب إنشاء منشأة أولاً لإدارة الإضافات</p>
          <Button onClick={() => navigate('/vendor/dashboard')}>
            العودة للوحة التحكم
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 nasaq-bg-surface/80 backdrop-blur-xl border-b nasaq-border-subtle">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/vendor/dashboard')}
                className="w-10 h-10 rounded-xl nasaq-bg-light flex items-center justify-center hover:nasaq-nasaq-bg-light transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-xl font-bold nasaq-text-primary">الإضافات الاختيارية</h1>
                <p className="text-sm nasaq-text-sec">إدارة الإضافات والخدمات الإضافية</p>
              </div>
            </div>
            <Button
              onClick={handleOpenCreate}
              className="nasaq-gradient-primary text-white rounded-xl"
            >
              <Plus className="w-4 h-4 ml-2" />
              إضافة جديدة
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-4">
        {/* Filter by Service */}
        <div className="nasaq-bg-surface rounded-2xl p-4 mb-6 shadow-sm border nasaq-border-subtle">
          <Label className="text-sm nasaq-text-sec mb-2 block">تصفية حسب الخدمة</Label>
          <Select
            value={selectedServiceId?.toString() || 'all'}
            onValueChange={(value) => setSelectedServiceId(value === 'all' ? null : parseInt(value))}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="جميع الخدمات" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الخدمات (على مستوى المنشأة)</SelectItem>
              {services?.map((service: any) => (
                <SelectItem key={service.id} value={service.id.toString()}>
                  {service.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Addons List */}
        {addonsLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[var(--nasaq-primary)]" />
          </div>
        ) : !addons || addons.length === 0 ? (
          <div className="nasaq-bg-surface rounded-2xl p-12 text-center shadow-sm border nasaq-border-subtle">
            <Package className="w-16 h-14 nasaq-text-muted mx-auto mb-4" />
            <h3 className="text-lg font-semibold nasaq-text-primary mb-2">لا توجد إضافات</h3>
            <p className="nasaq-text-sec mb-6">أضف إضافات اختيارية لخدماتك لزيادة الإيرادات</p>
            <Button onClick={handleOpenCreate} className="nasaq-gradient-primary text-white rounded-xl">
              <Plus className="w-4 h-4 ml-2" />
              إضافة أولى
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {addons.map((addon: any) => (
              <div
                key={addon.id}
                className={cn(
                  "nasaq-bg-surface rounded-2xl p-5 shadow-sm border nasaq-border-subtle hover:shadow-md transition-all",
                  !addon.isAvailable && "opacity-60"
                )}
              >
                <div className="flex items-start gap-4">
                  {/* Drag Handle */}
                  <div className="pt-2 cursor-grab">
                    <GripVertical className="w-5 h-5 nasaq-text-muted" />
                  </div>

                  {/* Image */}
                  <div className="w-16 h-14 rounded-xl bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center flex-shrink-0">
                    {addon.image ? (
                      <img src={addon.image} alt={addon.name} className="w-full h-full object-cover rounded-xl" />
                    ) : (
                      <Package className="w-8 h-8 text-[var(--nasaq-primary)]" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-semibold nasaq-text-primary">{addon.nameAr || addon.name}</h3>
                        {addon.description && (
                          <p className="text-sm nasaq-text-sec mt-1 line-clamp-2">{addon.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEdit(addon)}
                          className="h-9 w-9 rounded-lg"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(addon.id)}
                          className="h-9 w-9 rounded-lg text-[var(--nasaq-primary)] hover:text-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Meta */}
                    <div className="flex flex-wrap items-center gap-3 mt-3">
                      <div className="flex items-center gap-1.5 text-sm">
                        <DollarSign className="w-4 h-4 text-[var(--nasaq-primary)]" />
                        <span className="font-medium nasaq-text-primary">{addon.price} ر.س</span>
                        <span className="nasaq-text-muted">({getPricingTypeLabel(addon.pricingType)})</span>
                      </div>
                      
                      {addon.isRequired && (
                        <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-full">
                          إلزامي
                        </span>
                      )}
                      
                      <span className={cn(
                        "px-2 py-0.5 text-xs rounded-full",
                        addon.isAvailable 
                          ? "bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]" 
                          : "nasaq-bg-light nasaq-text-sec"
                      )}>
                        {addon.isAvailable ? 'متاح' : 'غير متاح'}
                      </span>

                      {addon.serviceId && (
                        <span className="px-2 py-0.5 bg-[var(--nasaq-bg-light)] text-[var(--nasaq-primary)] text-xs rounded-full">
                          خدمة محددة
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingAddon ? 'تعديل الإضافة' : 'إضافة جديدة'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Name */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>الاسم بالعربية *</Label>
                <Input
                  value={formData.nameAr}
                  onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })}
                  placeholder="مثال: كراسي إضافية"
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label>الاسم بالإنجليزية</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Extra Chairs"
                  className="mt-1.5"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <Label>الوصف</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="وصف مختصر للإضافة..."
                className="mt-1.5"
                rows={3}
              />
            </div>

            {/* Pricing */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>السعر (ر.س) *</Label>
                <Input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="0"
                  className="mt-1.5"
                  min="0"
                  step="0.01"
                />
              </div>
              <div>
                <Label>نوع التسعير</Label>
                <Select
                  value={formData.pricingType}
                  onValueChange={(value: 'flat' | 'per_unit' | 'per_day') => 
                    setFormData({ ...formData, pricingType: value })
                  }
                >
                  <SelectTrigger className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="flat">سعر ثابت</SelectItem>
                    <SelectItem value="per_unit">لكل وحدة</SelectItem>
                    <SelectItem value="per_day">لكل يوم</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Quantity Limits */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>الحد الأدنى</Label>
                <Input
                  type="number"
                  value={formData.minQty}
                  onChange={(e) => setFormData({ ...formData, minQty: parseInt(e.target.value) || 0 })}
                  className="mt-1.5"
                  min="0"
                />
              </div>
              <div>
                <Label>الحد الأقصى</Label>
                <Input
                  type="number"
                  value={formData.maxQty}
                  onChange={(e) => setFormData({ ...formData, maxQty: parseInt(e.target.value) || 100 })}
                  className="mt-1.5"
                  min="1"
                />
              </div>
              <div>
                <Label>الكمية الافتراضية</Label>
                <Input
                  type="number"
                  value={formData.defaultQty}
                  onChange={(e) => setFormData({ ...formData, defaultQty: parseInt(e.target.value) || 0 })}
                  className="mt-1.5"
                  min="0"
                />
              </div>
            </div>

            {/* Service Selection */}
            {!editingAddon && (
              <div>
                <Label>ربط بخدمة (اختياري)</Label>
                <Select
                  value={formData.serviceId?.toString() || 'none'}
                  onValueChange={(value) => 
                    setFormData({ ...formData, serviceId: value === 'none' ? undefined : parseInt(value) })
                  }
                >
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="على مستوى المنشأة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">على مستوى المنشأة (جميع الخدمات)</SelectItem>
                    {services?.map((service: any) => (
                      <SelectItem key={service.id} value={service.id.toString()}>
                        {service.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs nasaq-text-sec mt-1">
                  اتركه فارغاً لتطبيق الإضافة على جميع خدمات المنشأة
                </p>
              </div>
            )}

            {/* Toggles */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <div>
                  <Label>إلزامي</Label>
                  <p className="text-xs nasaq-text-sec">يجب على العميل اختيار هذه الإضافة</p>
                </div>
                <Switch
                  checked={formData.isRequired}
                  onCheckedChange={(checked) => setFormData({ ...formData, isRequired: checked })}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <Label>متاح</Label>
                  <p className="text-xs nasaq-text-sec">إظهار الإضافة للعملاء</p>
                </div>
                <Switch
                  checked={formData.isAvailable}
                  onCheckedChange={(checked) => setFormData({ ...formData, isAvailable: checked })}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              إلغاء
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createAddon.isPending || updateAddon.isPending}
              className="nasaq-gradient-primary text-white"
            >
              {(createAddon.isPending || updateAddon.isPending) && (
                <Loader2 className="w-4 h-4 ml-2 animate-spin" />
              )}
              {editingAddon ? 'حفظ التغييرات' : 'إنشاء الإضافة'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
