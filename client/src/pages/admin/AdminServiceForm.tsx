import { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { 
  ArrowLeft, Upload, X, Plus, Trash2, 
  Package, DollarSign, Clock, Image as ImageIcon,
  AlignLeft, Tag, Building2, Loader2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toArabicNumber } from "@/lib/arabicNumbers";

// الفئات المتاحة
const categories = [
  { id: 'venue', label: 'قاعات وصالات' },
  { id: 'catering', label: 'ضيافة وطعام' },
  { id: 'decoration', label: 'تزيين وديكور' },
  { id: 'photography', label: 'تصوير وفيديو' },
  { id: 'entertainment', label: 'ترفيه وفعاليات' },
  { id: 'flowers', label: 'ورود وهدايا' },
  { id: 'sound', label: 'صوتيات وإضاءة' },
  { id: 'transport', label: 'نقل ومواصلات' },
  { id: 'other', label: 'أخرى' },
];

export default function AdminServiceForm() {
  const [, navigate] = useLocation();
  const [, params] = useRoute("/admin/services/:action/:id?");
  const isEdit = params?.action === 'edit';
  const serviceId = params?.id ? parseInt(params.id) : undefined;

  // حالات النموذج
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [facilityId, setFacilityId] = useState<string>("");
  const [basePrice, setBasePrice] = useState("");
  const [duration, setDuration] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [images, setImages] = useState<string[]>([]);
  const [addons, setAddons] = useState<Array<{ name: string; price: number; description?: string }>>([]);
  const [customQuestions, setCustomQuestions] = useState<Array<{ label: string; type: string; required: boolean }>>([]);

  // جلب المنشآت
  const { data: facilitiesData } = trpc.facilities.getAll.useQuery({
    limit: 1000,
    offset: 0,
  });

  const facilities = facilitiesData?.facilities || [];

  // جلب بيانات الخدمة للتعديل
  const { data: serviceData, isLoading: isLoadingService } = trpc.services.getById.useQuery(
    { id: serviceId! },
    { enabled: isEdit && !!serviceId }
  );

  // ملء النموذج عند التعديل
  useEffect(() => {
    if (serviceData) {
      setName(serviceData.title || "");
      setDescription(serviceData.description || "");
      setCategory(serviceData.categoryId?.toString() || "");
      setFacilityId(serviceData.facilityId?.toString() || "");
      setBasePrice(serviceData.pricePerDay?.toString() || "");
      setDuration("60"); // قيمة افتراضية
      setIsActive(serviceData.isAvailable || true);
      // الصور والإضافات سيتم تحميلها من serviceData.images إذا كانت موجودة
      if (serviceData.images && Array.isArray(serviceData.images)) {
        setImages(serviceData.images.map((img: any) => img.imageUrl));
      }
    }
  }, [serviceData]);

  // إنشاء/تعديل الخدمة
  const createMutation = trpc.services.create.useMutation({
    onSuccess: () => {
      toast.success('تم إضافة الخدمة بنجاح');
      navigate('/admin/services');
    },
    onError: (error) => {
      toast.error(error.message || 'فشل إضافة الخدمة');
    },
  });

  const updateMutation = trpc.services.update.useMutation({
    onSuccess: () => {
      toast.success('تم تحديث الخدمة بنجاح');
      navigate('/admin/services');
    },
    onError: (error) => {
      toast.error(error.message || 'فشل تحديث الخدمة');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('يرجى إدخال اسم الخدمة');
      return;
    }

    if (!facilityId) {
      toast.error('يرجى اختيار المنشأة');
      return;
    }

    if (!basePrice || parseFloat(basePrice) <= 0) {
      toast.error('يرجى إدخال سعر صحيح');
      return;
    }

    const serviceData = {
      title: name.trim(),
      description: description.trim(),
      categoryId: parseInt(category),
      facilityId: parseInt(facilityId),
      pricePerDay: basePrice,
      supplierName: "Admin",
      supplierPhone: "0000000000",
      location: "N/A",
      city: "N/A",
    };

    if (isEdit && serviceId) {
      updateMutation.mutate({ id: serviceId, ...serviceData });
    } else {
      createMutation.mutate(serviceData);
    }
  };

  // إضافة صورة
  const handleAddImage = () => {
    const url = prompt('أدخل رابط الصورة:');
    if (url) {
      setImages([...images, url]);
    }
  };

  // حذف صورة
  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  // إضافة إضافة اختيارية
  const handleAddAddon = () => {
    setAddons([...addons, { name: '', price: 0, description: '' }]);
  };

  // تحديث إضافة
  const handleUpdateAddon = (index: number, field: string, value: any) => {
    const newAddons = [...addons];
    newAddons[index] = { ...newAddons[index], [field]: value };
    setAddons(newAddons);
  };

  // حذف إضافة
  const handleRemoveAddon = (index: number) => {
    setAddons(addons.filter((_, i) => i !== index));
  };

  if (isLoadingService) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center" dir="rtl">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--mahfal-primary)]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5]" dir="rtl">
      {/* الهيدر */}
      <header className="bg-white sticky top-0 z-30 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/admin/services')} className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-[#1A1A1A]">
                {isEdit ? 'تعديل الخدمة' : 'إضافة خدمة جديدة'}
              </h1>
              <p className="text-sm text-gray-500">املأ جميع الحقول المطلوبة</p>
            </div>
          </div>
        </div>
      </header>

      {/* النموذج */}
      <main className="p-5 max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* المعلومات الأساسية */}
          <div className="bg-white rounded-xl p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-[#1A1A1A] flex items-center gap-2">
              <Package className="w-5 h-5 text-[var(--mahfal-primary)]" />
              المعلومات الأساسية
            </h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                اسم الخدمة <span className="text-red-500">*</span>
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: تصوير احترافي للمناسبات"
                className="rounded-lg"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                الوصف
              </label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="وصف تفصيلي للخدمة..."
                className="rounded-lg min-h-[100px]"
                rows={4}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الفئة <span className="text-red-500">*</span>
                </label>
                <Select value={category} onValueChange={setCategory} required>
                  <SelectTrigger className="rounded-lg">
                    <SelectValue placeholder="اختر الفئة" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  المنشأة <span className="text-red-500">*</span>
                </label>
                <Select value={facilityId} onValueChange={setFacilityId} required>
                  <SelectTrigger className="rounded-lg">
                    <SelectValue placeholder="اختر المنشأة" />
                  </SelectTrigger>
                  <SelectContent>
                    {facilities.map((facility: any) => (
                      <SelectItem key={facility.id} value={facility.id.toString()}>
                        {facility.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  السعر الأساسي (ريال) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <DollarSign className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    type="number"
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                    placeholder="0"
                    className="rounded-lg pr-10"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  المدة (دقيقة)
                </label>
                <div className="relative">
                  <Clock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="60"
                    className="rounded-lg pr-10"
                    min="0"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="text-sm font-medium text-gray-700">حالة الخدمة</label>
                <p className="text-xs text-gray-500">تفعيل أو إيقاف الخدمة</p>
              </div>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>
          </div>

          {/* الصور */}
          <div className="bg-white rounded-xl p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-[#1A1A1A] flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-[var(--mahfal-primary)]" />
              صور الخدمة
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {images.map((img, idx) => (
                <div key={idx} className="relative group">
                  <img src={img} alt={`صورة ${idx + 1}`} className="w-full h-32 object-cover rounded-lg" />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute top-2 left-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              
              <button
                type="button"
                onClick={handleAddImage}
                className="h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center gap-2 hover:border-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary)]/5 transition-colors"
              >
                <Upload className="w-6 h-6 text-gray-400" />
                <span className="text-sm text-gray-500">إضافة صورة</span>
              </button>
            </div>
          </div>

          {/* الإضافات الاختيارية */}
          <div className="bg-white rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1A1A1A] flex items-center gap-2">
                <Plus className="w-5 h-5 text-[var(--mahfal-primary)]" />
                الإضافات الاختيارية
              </h2>
              <Button type="button" onClick={handleAddAddon} variant="outline" size="sm" className="rounded-lg">
                <Plus className="w-4 h-4 ml-1" />
                إضافة
              </Button>
            </div>

            {addons.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">لا توجد إضافات. اضغط "إضافة" لإضافة إضافة اختيارية</p>
            ) : (
              <div className="space-y-3">
                {addons.map((addon, idx) => (
                  <div key={idx} className="p-4 border border-gray-200 rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">إضافة {toArabicNumber(idx + 1)}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveAddon(idx)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Input
                        value={addon.name}
                        onChange={(e) => handleUpdateAddon(idx, 'name', e.target.value)}
                        placeholder="اسم الإضافة"
                        className="rounded-lg"
                      />
                      <Input
                        type="number"
                        value={addon.price}
                        onChange={(e) => handleUpdateAddon(idx, 'price', parseFloat(e.target.value) || 0)}
                        placeholder="السعر"
                        className="rounded-lg"
                        min="0"
                        step="0.01"
                      />
                    </div>
                    
                    <Input
                      value={addon.description || ''}
                      onChange={(e) => handleUpdateAddon(idx, 'description', e.target.value)}
                      placeholder="وصف الإضافة (اختياري)"
                      className="rounded-lg"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* أزرار الحفظ */}
          <div className="flex items-center gap-3">
            <Button
              type="submit"
              className="flex-1 bg-[var(--mahfal-primary)] hover:bg-[#6B1028] text-white rounded-lg py-6"
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {createMutation.isPending || updateMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin ml-2" />
                  جاري الحفظ...
                </>
              ) : (
                <>
                  {isEdit ? 'تحديث الخدمة' : 'إضافة الخدمة'}
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/admin/services')}
              className="rounded-lg py-6"
            >
              إلغاء
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
