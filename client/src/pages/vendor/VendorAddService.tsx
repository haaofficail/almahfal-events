import { useState, useRef } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  ArrowLeft, Check, ChevronDown, X, GripVertical,
  Image as ImageIcon, Upload, Trash2, Settings2,
  Hash, AlignLeft, CalendarDays, List, MapPin,
  CheckSquare, FileImage, FileText, Percent, Tag,
  DollarSign, Clock, Eye, EyeOff, ToggleLeft, ToggleRight
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toArabicNumber } from "@/lib/arabicNumbers";

// مكون التنقل السفلي
function BottomNav() {
  const [location] = useLocation();
  
  const navItems = [
    { path: "/vendor", icon: Home, label: "الرئيسية" },
    { path: "/vendor/customers", icon: Users, label: "العملاء" },
    { path: "/vendor/add", icon: Plus, label: "إضافة", isMain: true },
    { path: "/vendor/bookings", icon: Calendar, label: "الحجوزات" },
    { path: "/vendor/more", icon: MoreHorizontal, label: "المزيد" },
  ];
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50 safe-area-bottom">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const isActive = location === item.path || 
            (item.path !== "/vendor" && location.startsWith(item.path));
          const Icon = item.icon;
          
          if (item.isMain) {
            return (
              <Link key={item.path} href={item.path}>
                <div className="flex flex-col items-center -mt-6">
                  <div className="w-14 h-14 rounded-full bg-[#7B61FF] flex items-center justify-center shadow-lg">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-xs text-[#7B61FF] font-medium mt-1">{item.label}</span>
                </div>
              </Link>
            );
          }
          
          return (
            <Link key={item.path} href={item.path}>
              <div className="flex flex-col items-center py-2 px-4">
                <Icon className={`w-6 h-6 ${isActive ? 'text-[#7B61FF]' : 'text-gray-400'}`} />
                <span className={`text-xs mt-1 ${isActive ? 'text-[#7B61FF] font-medium' : 'text-gray-400'}`}>
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

// أنواع الأسئلة المخصصة
const questionTypes = [
  { id: 'text', label: 'سؤال جوابه نصّي', icon: AlignLeft },
  { id: 'number', label: 'سؤال جوابه أرقام', icon: Hash },
  { id: 'date', label: 'سؤال جوابه تاريخ', icon: CalendarDays },
  { id: 'select', label: 'سؤال جوابه في قائمة منسدلة', icon: List },
  { id: 'multiselect', label: 'اختيار متعدد', icon: CheckSquare },
  { id: 'location', label: 'سؤال جوابه موقع على الخريطة', icon: MapPin },
  { id: 'image', label: 'صورة', icon: FileImage },
  { id: 'file', label: 'ملف', icon: FileText },
];

// مكون مؤشر الخطوات
function StepIndicator({ currentStep, totalSteps }: { currentStep: number; totalSteps: number }) {
  return (
    <div className="flex items-center justify-center gap-2 py-4">
      {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => (
        <div key={step} className="flex items-center">
          <div className={`
            w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all
            ${step < currentStep ? 'bg-green-500 text-white' : 
              step === currentStep ? 'bg-[#7B61FF] text-white ring-4 ring-[#7B61FF]/20' : 
              'bg-gray-200 text-gray-500'}
          `}>
            {step < currentStep ? <Check className="w-4 h-4" /> : toArabicNumber(step)}
          </div>
          {step < totalSteps && (
            <div className={`w-8 h-0.5 ${step < currentStep ? 'bg-green-500' : 'bg-gray-200'}`} />
          )}
        </div>
      ))}
    </div>
  );
}

// مكون السؤال المخصص
function CustomQuestion({ question, onEdit, onDelete }: { question: any; onEdit: () => void; onDelete: () => void }) {
  const typeInfo = questionTypes.find(t => t.id === question.type);
  const TypeIcon = typeInfo?.icon || AlignLeft;
  
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-start gap-3">
        <div className="cursor-grab text-gray-400 hover:text-gray-600 mt-1">
          <GripVertical className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <TypeIcon className="w-4 h-4 text-gray-400" />
            <span className="font-medium text-[#1A1A1A]">{question.label}:</span>
            {question.required && (
              <span className="px-2 py-0.5 bg-[#7B61FF]/10 text-[#7B61FF] text-xs rounded-full">إجباري</span>
            )}
          </div>
          <p className="text-sm text-gray-500">{typeInfo?.label}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onEdit} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Settings2 className="w-4 h-4 text-gray-500" />
          </button>
          <button onClick={onDelete} className="p-2 hover:bg-red-50 rounded-lg transition-colors">
            <Trash2 className="w-4 h-4 text-red-500" />
          </button>
        </div>
      </div>
    </div>
  );
}

// مكون الإضافة الاختيارية
function AddonItem({ addon, onEdit, onDelete }: { addon: any; onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center gap-3">
        {addon.image ? (
          <img src={addon.image} alt={addon.name} className="w-16 h-16 rounded-lg object-cover" />
        ) : (
          <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center">
            <ImageIcon className="w-6 h-6 text-gray-400" />
          </div>
        )}
        <div className="flex-1">
          <h4 className="font-medium text-[#1A1A1A]">{addon.name}</h4>
          <p className="text-sm text-[#7B61FF]">
            {addon.price > 0 ? `${addon.price} ر.س` : 'مجاني'}
          </p>
          <div className="flex items-center gap-2 mt-1">
            {addon.showOnWebsite && (
              <span className="text-xs text-green-600 flex items-center gap-1">
                <Eye className="w-3 h-3" /> يظهر على الموقع
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onEdit} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Settings2 className="w-4 h-4 text-gray-500" />
          </button>
          <button onClick={onDelete} className="p-2 hover:bg-red-50 rounded-lg transition-colors">
            <Trash2 className="w-4 h-4 text-red-500" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function VendorAddService() {
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [showQuestionTypes, setShowQuestionTypes] = useState(false);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [showDiscountSettings, setShowDiscountSettings] = useState(false);
  const [showAddonForm, setShowAddonForm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addonImageRef = useRef<HTMLInputElement>(null);
  
  // بيانات النموذج الكاملة
  const [formData, setFormData] = useState({
    // المعلومات الأساسية
    name: '',
    description: '',
    price: '',
    duration: '1',
    durationType: 'day',
    
    // الإعدادات المتقدمة
    advancedSettings: {
      deposit: {
        enabled: false,
        type: 'percentage', // 'percentage' | 'fixed'
        value: '',
      },
      sku: '',
      pricingTerms: '',
      visibility: 'both', // 'private' | 'marketplace' | 'both'
    },
    
    // الخصم
    discount: {
      enabled: false,
      discountedPrice: '',
      expiryDate: '',
    },
    
    // الإضافات الاختيارية
    addons: [] as {
      id: number;
      name: string;
      price: number;
      image: string;
      showOnWebsite: boolean;
    }[],
    
    // معرض الصور
    images: [] as string[],
    
    // الأسئلة المخصصة
    questions: [] as any[],
    
    // مقدمي الخدمة
    providers: [] as number[],
    
    // إعدادات الحجز
    settings: {
      allowProviderSelection: false,
      restPeriod: false,
      restPeriodMinutes: 30,
      maxConcurrentBookings: false,
      maxConcurrentCount: 1,
      maxPersonsPerBooking: false,
      maxPersonsCount: 5,
    }
  });

  // نموذج الإضافة الجديدة
  const [newAddon, setNewAddon] = useState({
    name: '',
    price: '',
    image: '',
    showOnWebsite: true,
  });

  // جلب مقدمي الخدمة من قاعدة البيانات
  const { data: providersData, isLoading: providersLoading } = trpc.providers.list.useQuery({});
  const availableProviders = (providersData as any[] || []).map((p: any) => ({
    id: p.id,
    name: p.name,
    nameEn: p.name_en,
    color: p.color || "var(--souq-primary-light)",
    availability: 'الأحد - الخميس',
    isActive: p.is_active,
  }));

  const addQuestion = (type: string) => {
    const newQuestion = {
      id: Date.now(),
      type,
      label: '',
      required: false,
      options: type === 'select' || type === 'multiselect' ? [] : undefined,
    };
    setFormData(prev => ({
      ...prev,
      questions: [...prev.questions, newQuestion]
    }));
    setShowQuestionTypes(false);
  };

  const removeQuestion = (id: number) => {
    setFormData(prev => ({
      ...prev,
      questions: prev.questions.filter(q => q.id !== id)
    }));
  };

  const toggleProvider = (providerId: number) => {
    setFormData(prev => {
      const exists = prev.providers.includes(providerId);
      return {
        ...prev,
        providers: exists 
          ? prev.providers.filter(id => id !== providerId)
          : [...prev.providers, providerId]
      };
    });
  };

  const addAddon = () => {
    if (!newAddon.name.trim()) {
      toast.error("يرجى إدخال اسم الإضافة");
      return;
    }
    
    const addon = {
      id: Date.now(),
      name: newAddon.name,
      price: parseFloat(newAddon.price) || 0,
      image: newAddon.image,
      showOnWebsite: newAddon.showOnWebsite,
    };
    
    setFormData(prev => ({
      ...prev,
      addons: [...prev.addons, addon]
    }));
    
    setNewAddon({ name: '', price: '', image: '', showOnWebsite: true });
    setShowAddonForm(false);
    toast.success("تم إضافة الإضافة بنجاح");
  };

  const removeAddon = (id: number) => {
    setFormData(prev => ({
      ...prev,
      addons: prev.addons.filter(a => a.id !== id)
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      // في الإنتاج، سيتم رفع الصور إلى S3
      // حالياً نستخدم URL مؤقت للعرض
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFormData(prev => ({
            ...prev,
            images: [...prev.images, reader.result as string]
          }));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  // mutation لإنشاء الخدمة
  const createServiceMutation = trpc.catalog.create.useMutation({
    onSuccess: () => {
      toast.success("تم إضافة الخدمة بنجاح!");
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء إضافة الخدمة");
    }
  });

  // mutation لحفظ الإعدادات المتقدمة
  const saveAdvancedSettingsMutation = trpc.serviceAdvanced.saveAllAdvancedSettings.useMutation({
    onSuccess: () => {
      toast.success("تم حفظ الإعدادات المتقدمة!");
      navigate('/vendor/services');
    },
    onError: (error) => {
      console.error('Error saving advanced settings:', error);
      // الانتقال حتى لو فشل حفظ الإعدادات المتقدمة
      navigate('/vendor/services');
    }
  });

  const handleSubmit = async () => {
    // التحقق من الحقول المطلوبة
    if (!formData.name.trim()) {
      toast.error("يرجى إدخال اسم الخدمة");
      setCurrentStep(1);
      return;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      toast.error("يرجى إدخال سعر صحيح");
      setCurrentStep(1);
      return;
    }

    try {
      // الخطوة 1: إنشاء الخدمة الأساسية
      const result = await createServiceMutation.mutateAsync({
        type: "service",
        title: formData.name,
        description: formData.description || undefined,
        categoryId: 1,
        pricePerDay: parseFloat(formData.price),
        pricePerHour: formData.durationType === 'hour' ? parseFloat(formData.price) : undefined,
        location: "الرياض",
        city: "الرياض",
        supplierName: "مقدم الخدمة",
        supplierPhone: "0500000000",
        isAvailable: true,
        images: formData.images,
        features: [
          ...(formData.advancedSettings.deposit.enabled ? [`عربون: ${formData.advancedSettings.deposit.value}${formData.advancedSettings.deposit.type === 'percentage' ? '%' : ' ر.س'}`] : []),
          ...(formData.advancedSettings.sku ? [`SKU: ${formData.advancedSettings.sku}`] : []),
          ...(formData.discount.enabled ? [`خصم: ${formData.discount.discountedPrice} ر.س`] : []),
        ]
      });

      // الخطوة 2: حفظ الإعدادات المتقدمة إذا تم إنشاء الخدمة بنجاح
      if (result?.id) {
        const serviceId = result.id;

        // تجهيز الإعدادات المتقدمة
        const advancedSettings: any = {
          serviceId,
        };

        // إعدادات العربون
        if (formData.advancedSettings.deposit.enabled) {
          advancedSettings.deposit = {
            enabled: true,
            type: formData.advancedSettings.deposit.type as 'percentage' | 'fixed',
            value: parseFloat(formData.advancedSettings.deposit.value) || 0,
          };
        }

        // إعدادات الظهور
        advancedSettings.visibility = {
          visibility: formData.advancedSettings.visibility === 'both' ? 'all' : 
                      formData.advancedSettings.visibility as 'private' | 'marketplace' | 'all',
          showPrice: true,
          showAvailability: true,
          showReviews: true,
        };

        // البيانات الوصفية (SKU)
        if (formData.advancedSettings.sku || formData.advancedSettings.pricingTerms) {
          advancedSettings.metadata = {
            sku: formData.advancedSettings.sku || undefined,
            pricingTerms: formData.advancedSettings.pricingTerms || undefined,
          };
        }

        // الخصومات
        if (formData.discount.enabled && formData.discount.discountedPrice) {
          const originalPrice = parseFloat(formData.price);
          const discountedPrice = parseFloat(formData.discount.discountedPrice);
          const discountValue = originalPrice - discountedPrice;
          
          advancedSettings.discounts = [{
            discountType: 'fixed' as const,
            discountValue: discountValue,
            discountName: 'خصم خاص',
            endDate: formData.discount.expiryDate || undefined,
          }];
        }

        // الأسئلة المخصصة
        if (formData.questions.length > 0) {
          advancedSettings.questions = formData.questions.map(q => ({
            questionType: q.type as any,
            questionText: q.label,
            isRequired: q.required,
            options: q.options,
          }));
        }

        // الإضافات
        if (formData.addons.length > 0) {
          advancedSettings.addons = formData.addons.map(addon => ({
            name: addon.name,
            price: addon.price,
            isFree: addon.price === 0,
          }));
        }

        // حفظ الإعدادات المتقدمة
        await saveAdvancedSettingsMutation.mutateAsync(advancedSettings);
      } else {
        navigate('/vendor/services');
      }
    } catch (error) {
      console.error('Error creating service:', error);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
      {/* Header */}
      <header className="bg-white sticky top-0 z-40 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/vendor/add">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                  <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
                </div>
              </Link>
              <h1 className="text-xl font-bold text-[#1A1A1A]">إضافة خدمة حجز</h1>
            </div>
            <div className="flex items-center gap-2">
              {currentStep > 1 && (
                <Button 
                  variant="outline" 
                  onClick={() => setCurrentStep(prev => prev - 1)}
                  className="rounded-xl"
                >
                  السابق
                </Button>
              )}
              <Button 
                onClick={() => {
                  if (currentStep < 3) {
                    setCurrentStep(prev => prev + 1);
                  } else {
                    handleSubmit();
                  }
                }}
                disabled={createServiceMutation.isPending}
                className="bg-[#1A1A1A] hover:bg-[#333] rounded-xl"
              >
                {createServiceMutation.isPending ? 'جاري الحفظ...' : currentStep === 3 ? 'حفظ' : 'التالي'}
              </Button>
            </div>
          </div>
          
          {/* مؤشر الخطوات */}
          <StepIndicator currentStep={currentStep} totalSteps={3} />
        </div>
      </header>

      <main className="px-5 py-6">
        {/* الخطوة 1: معلومات الحجز */}
        {currentStep === 1 && (
          <div className="space-y-6">
            {/* معلومات الحجز الأساسية */}
            <section className="bg-white rounded-2xl p-5 shadow-sm">
              <h2 className="font-bold text-[#1A1A1A] mb-4">معلومات الحجز</h2>
              
              {/* اسم الحجز */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  اسم الحجز <span className="text-red-500">*</span>
                </label>
                <Input
                  placeholder="مثال: تنسيق حفل زفاف كامل، تصوير فوتوغرافي احترافي"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="rounded-xl"
                />
              </div>

              {/* وصف الحجز */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">وصف الحجز</label>
                <Textarea
                  placeholder="اكتب وصفاً جذاباً يشمل: ما تقدمه، المميزات، ما يحصل عليه العميل..."
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="rounded-xl min-h-[120px]"
                />
              </div>

              {/* المبلغ ومدة الحجز */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    المبلغ <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Input
                      type="number"
                      placeholder="مثال: 2500"
                      value={formData.price}
                      onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                      className="rounded-xl pl-12"
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">ر.س</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    مدّة الحجز <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={formData.duration}
                      onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                      className="rounded-xl w-20"
                    />
                    <select 
                      value={formData.durationType}
                      onChange={(e) => setFormData(prev => ({ ...prev, durationType: e.target.value }))}
                      className="flex-1 rounded-xl border border-gray-200 px-3"
                    >
                      <option value="hour">ساعة</option>
                      <option value="day">يوم</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* أزرار الإعدادات المتقدمة والخصم */}
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
                  className={`flex items-center justify-center gap-2 py-3 px-4 border rounded-xl transition-colors ${
                    showAdvancedSettings ? 'border-[#7B61FF] bg-[#7B61FF]/5 text-[#7B61FF]' : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <Settings2 className="w-4 h-4" />
                  <span>اعدادات متقدمة</span>
                </button>
                <button 
                  onClick={() => setShowDiscountSettings(!showDiscountSettings)}
                  className={`flex items-center justify-center gap-2 py-3 px-4 border rounded-xl transition-colors ${
                    showDiscountSettings ? 'border-[#7B61FF] bg-[#7B61FF]/5 text-[#7B61FF]' : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <Percent className="w-4 h-4" />
                  <span>إضافة خصم</span>
                </button>
              </div>
            </section>

            {/* الإعدادات المتقدمة */}
            {showAdvancedSettings && (
              <section className="bg-white rounded-2xl p-5 shadow-sm border-2 border-[#7B61FF]/20">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-[#1A1A1A] flex items-center gap-2">
                    <Settings2 className="w-5 h-5 text-[#7B61FF]" />
                    إعدادات متقدمة
                  </h3>
                  <button onClick={() => setShowAdvancedSettings(false)}>
                    <X className="w-5 h-5 text-gray-400" />
                  </button>
                </div>

                {/* العربون/الدفعة المقدمة */}
                <div className="mb-4 p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-medium text-[#1A1A1A]">العربون (الدفعة المقدمة)</p>
                      <p className="text-sm text-gray-500">تحديد مبلغ مقدم يدفعه العميل عند الحجز</p>
                    </div>
                    <Switch
                      checked={formData.advancedSettings.deposit.enabled}
                      onCheckedChange={(checked) => setFormData(prev => ({
                        ...prev,
                        advancedSettings: {
                          ...prev.advancedSettings,
                          deposit: { ...prev.advancedSettings.deposit, enabled: checked }
                        }
                      }))}
                    />
                  </div>
                  
                  {formData.advancedSettings.deposit.enabled && (
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setFormData(prev => ({
                            ...prev,
                            advancedSettings: {
                              ...prev.advancedSettings,
                              deposit: { ...prev.advancedSettings.deposit, type: 'percentage' }
                            }
                          }))}
                          className={`flex-1 py-2 px-4 rounded-lg border ${
                            formData.advancedSettings.deposit.type === 'percentage' 
                              ? 'border-[#7B61FF] bg-[#7B61FF]/10 text-[#7B61FF]' 
                              : 'border-gray-200'
                          }`}
                        >
                          نسبة مئوية %
                        </button>
                        <button
                          onClick={() => setFormData(prev => ({
                            ...prev,
                            advancedSettings: {
                              ...prev.advancedSettings,
                              deposit: { ...prev.advancedSettings.deposit, type: 'fixed' }
                            }
                          }))}
                          className={`flex-1 py-2 px-4 rounded-lg border ${
                            formData.advancedSettings.deposit.type === 'fixed' 
                              ? 'border-[#7B61FF] bg-[#7B61FF]/10 text-[#7B61FF]' 
                              : 'border-gray-200'
                          }`}
                        >
                          مبلغ ثابت
                        </button>
                      </div>
                      <div className="relative">
                        <Input
                          type="number"
                          placeholder={formData.advancedSettings.deposit.type === 'percentage' ? 'مثال: 25' : 'مثال: 500'}
                          value={formData.advancedSettings.deposit.value}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            advancedSettings: {
                              ...prev.advancedSettings,
                              deposit: { ...prev.advancedSettings.deposit, value: e.target.value }
                            }
                          }))}
                          className="rounded-xl pl-12"
                        />
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                          {formData.advancedSettings.deposit.type === 'percentage' ? '%' : 'ر.س'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* رمز SKU */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Tag className="w-4 h-4 inline ml-1" />
                    رمز SKU (اختياري)
                  </label>
                  <Input
                    placeholder="مثال: SRV-001"
                    value={formData.advancedSettings.sku}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      advancedSettings: { ...prev.advancedSettings, sku: e.target.value }
                    }))}
                    className="rounded-xl"
                  />
                  <p className="text-xs text-gray-400 mt-1">رمز فريد للخدمة لتسهيل التتبع والإدارة</p>
                </div>

                {/* شروط التسعير */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <DollarSign className="w-4 h-4 inline ml-1" />
                    شروط التسعير (اختياري)
                  </label>
                  <Textarea
                    placeholder="مثال: السعر يشمل التنقل داخل الرياض، رسوم إضافية للمناطق البعيدة..."
                    value={formData.advancedSettings.pricingTerms}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      advancedSettings: { ...prev.advancedSettings, pricingTerms: e.target.value }
                    }))}
                    className="rounded-xl min-h-[80px]"
                  />
                </div>

                {/* الرؤية */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Eye className="w-4 h-4 inline ml-1" />
                    ظهور الخدمة
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: 'private', label: 'خاص', icon: EyeOff },
                      { value: 'marketplace', label: 'السوق فقط', icon: Eye },
                      { value: 'both', label: 'الكل', icon: Eye },
                    ].map((option) => {
                      const Icon = option.icon;
                      return (
                        <button
                          key={option.value}
                          onClick={() => setFormData(prev => ({
                            ...prev,
                            advancedSettings: { ...prev.advancedSettings, visibility: option.value }
                          }))}
                          className={`flex flex-col items-center gap-1 py-3 px-2 rounded-xl border transition-colors ${
                            formData.advancedSettings.visibility === option.value
                              ? 'border-[#7B61FF] bg-[#7B61FF]/10 text-[#7B61FF]'
                              : 'border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                          <span className="text-sm">{option.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}

            {/* إعدادات الخصم */}
            {showDiscountSettings && (
              <section className="bg-white rounded-2xl p-5 shadow-sm border-2 border-green-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-[#1A1A1A] flex items-center gap-2">
                    <Percent className="w-5 h-5 text-green-600" />
                    إضافة خصم
                  </h3>
                  <button onClick={() => setShowDiscountSettings(false)}>
                    <X className="w-5 h-5 text-gray-400" />
                  </button>
                </div>

                <div className="space-y-4">
                  {/* السعر بعد الخصم */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      السعر بعد الخصم <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Input
                        type="number"
                        placeholder="مثال: 2000"
                        value={formData.discount.discountedPrice}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          discount: { ...prev.discount, discountedPrice: e.target.value, enabled: true }
                        }))}
                        className="rounded-xl pl-12"
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">ر.س</span>
                    </div>
                    {formData.price && formData.discount.discountedPrice && (
                      <p className="text-sm text-green-600 mt-1">
                        نسبة الخصم: {Math.round((1 - parseFloat(formData.discount.discountedPrice) / parseFloat(formData.price)) * 100)}%
                      </p>
                    )}
                  </div>

                  {/* تاريخ انتهاء الخصم */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      تاريخ انتهاء الخصم (اختياري)
                    </label>
                    <Input
                      type="date"
                      value={formData.discount.expiryDate}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        discount: { ...prev.discount, expiryDate: e.target.value }
                      }))}
                      className="rounded-xl"
                    />
                    <p className="text-xs text-gray-400 mt-1">اتركه فارغاً إذا كان الخصم دائم</p>
                  </div>
                </div>
              </section>
            )}

            {/* إضافات اختيارية مع الحجز */}
            <section className="bg-[#F5F5F5] rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-[#1A1A1A]">إضافات اختيارية مع الحجز</h3>
                {formData.addons.length > 0 && (
                  <span className="text-sm text-gray-500">{formData.addons.length} إضافة</span>
                )}
              </div>

              {/* قائمة الإضافات */}
              {formData.addons.length > 0 && (
                <div className="space-y-3 mb-4">
                  {formData.addons.map((addon) => (
                    <AddonItem
                      key={addon.id}
                      addon={addon}
                      onEdit={() => {}}
                      onDelete={() => removeAddon(addon.id)}
                    />
                  ))}
                </div>
              )}

              {/* نموذج إضافة جديدة */}
              {showAddonForm ? (
                <div className="bg-white rounded-xl p-4 border-2 border-[#7B61FF]/20">
                  <h4 className="font-medium text-[#1A1A1A] mb-3">إضافة جديدة</h4>
                  <div className="space-y-3">
                    <Input
                      placeholder="اسم الإضافة (مثال: منشفة، معدات إضافية)"
                      value={newAddon.name}
                      onChange={(e) => setNewAddon(prev => ({ ...prev, name: e.target.value }))}
                      className="rounded-xl"
                    />
                    <div className="relative">
                      <Input
                        type="number"
                        placeholder="السعر (اتركه 0 للمجاني)"
                        value={newAddon.price}
                        onChange={(e) => setNewAddon(prev => ({ ...prev, price: e.target.value }))}
                        className="rounded-xl pl-12"
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">ر.س</span>
                    </div>
                    
                    {/* رفع صورة الإضافة */}
                    <div>
                      <label className="block text-sm text-gray-600 mb-2">صورة الإضافة (اختياري)</label>
                      <input
                        type="file"
                        ref={addonImageRef}
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setNewAddon(prev => ({ ...prev, image: reader.result as string }));
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                      {newAddon.image ? (
                        <div className="relative w-20 h-20">
                          <img src={newAddon.image} alt="صورة الإضافة" className="w-full h-full rounded-lg object-cover" />
                          <button
                            onClick={() => setNewAddon(prev => ({ ...prev, image: '' }))}
                            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => addonImageRef.current?.click()}
                          className="w-20 h-20 rounded-lg border-2 border-dashed border-gray-200 flex flex-col items-center justify-center hover:border-[#7B61FF] transition-colors"
                        >
                          <ImageIcon className="w-6 h-6 text-gray-400" />
                          <span className="text-xs text-gray-400 mt-1">رفع</span>
                        </button>
                      )}
                    </div>

                    {/* إظهار على الموقع */}
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-700">إظهار على الموقع</span>
                      <Switch
                        checked={newAddon.showOnWebsite}
                        onCheckedChange={(checked) => setNewAddon(prev => ({ ...prev, showOnWebsite: checked }))}
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button onClick={addAddon} className="flex-1 bg-[#7B61FF] hover:bg-[#5B41DF] rounded-xl">
                        إضافة
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => {
                          setShowAddonForm(false);
                          setNewAddon({ name: '', price: '', image: '', showOnWebsite: true });
                        }}
                        className="rounded-xl"
                      >
                        إلغاء
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div 
                  onClick={() => setShowAddonForm(true)}
                  className="bg-white rounded-xl p-6 border-2 border-dashed border-gray-200 text-center cursor-pointer hover:border-[#7B61FF] transition-colors"
                >
                  <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                    <Plus className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-gray-600 mb-1">أضف إضافات اختيارية للعميل مع الحجز (مدفوعة أو مجانية)</p>
                  <p className="text-sm text-gray-400">مثلاً: منشفة، جلسة تمدد، معدات إضافية</p>
                </div>
              )}
            </section>

            {/* معرض الصور */}
            <section className="bg-[#F5F5F5] rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-[#1A1A1A]">معرض الصور</h3>
                {formData.images.length > 0 && (
                  <button 
                    onClick={() => setFormData(prev => ({ ...prev, images: [] }))}
                    className="text-sm text-red-500 flex items-center gap-1 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                    مسح الكل
                  </button>
                )}
              </div>
              
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleImageUpload}
              />
              
              <div className="flex gap-3 overflow-x-auto pb-2">
                {/* الصور المرفوعة */}
                {formData.images.map((image, index) => (
                  <div key={index} className="relative w-24 h-24 flex-shrink-0">
                    <img 
                      src={image} 
                      alt={`صورة ${index + 1}`} 
                      className="w-full h-full rounded-xl object-cover"
                    />
                    <button
                      onClick={() => removeImage(index)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    {index === 0 && (
                      <span className="absolute bottom-1 right-1 text-xs bg-[#7B61FF] text-white px-2 py-0.5 rounded">
                        رئيسية
                      </span>
                    )}
                  </div>
                ))}
                
                {/* زر إضافة صورة */}
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-24 h-24 rounded-xl bg-white border-2 border-dashed border-gray-200 flex flex-col items-center justify-center flex-shrink-0 cursor-pointer hover:border-[#7B61FF] transition-colors"
                >
                  <Plus className="w-6 h-6 text-gray-400" />
                  <span className="text-xs text-gray-400 mt-1">إضافة المزيد</span>
                </div>
              </div>
              
              <p className="text-xs text-gray-400 mt-2">
                الصورة الأولى ستكون الصورة الرئيسية للخدمة
              </p>
            </section>
          </div>
        )}

        {/* الخطوة 2: مقدمي الخدمة والإعدادات */}
        {currentStep === 2 && (
          <div className="space-y-6">
            {/* اختيار مقدمي الخدمة */}
            <section className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-[#1A1A1A]">اختر مقدمي الخدمة <span className="text-red-500">*</span></h2>
                <Link href="/vendor/providers">
                  <Button size="sm" className="bg-[#1A1A1A] hover:bg-[#333] rounded-xl">
                    <Plus className="w-4 h-4 ml-1" />
                    إدارة مقدمي الخدمة
                  </Button>
                </Link>
              </div>
              
              {/* حالة التحميل */}
              {providersLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin h-8 w-8 border-4 border-[#7B61FF] border-t-transparent rounded-full mx-auto"></div>
                  <p className="mt-4 text-gray-500">جاري تحميل مقدمي الخدمة...</p>
                </div>
              ) : availableProviders.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-xl">
                  <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center mx-auto mb-4">
                    <Users className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="font-medium text-gray-900 mb-2">لا يوجد مقدمي خدمة</h3>
                  <p className="text-sm text-gray-500 mb-4">أضف مقدمي خدمة لربطهم بالخدمات ومنع التدبيل</p>
                  <Link href="/vendor/providers">
                    <Button className="bg-[#7B61FF] hover:bg-[#5B41DF]">
                      <Plus className="w-4 h-4 ml-1" />
                      إضافة مقدم خدمة
                    </Button>
                  </Link>
                </div>
              ) : (
                <>
                  {/* البحث */}
                  <div className="relative mb-4">
                    <Input
                      placeholder="ابحث عن مقدم خدمة بالاسم..."
                      className="rounded-xl pr-10"
                    />
                  </div>

                  {/* قائمة مقدمي الخدمة */}
                  <div className="grid grid-cols-2 gap-3">
                    {availableProviders.filter((p: any) => p.isActive !== false).map((provider: any) => {
                      const isSelected = formData.providers.includes(provider.id);
                      return (
                        <button
                          key={provider.id}
                          onClick={() => toggleProvider(provider.id)}
                          className={`
                            p-4 rounded-xl border-2 text-right transition-all relative overflow-hidden
                            ${isSelected ? 'border-[#7B61FF] bg-[#7B61FF]/5' : 'border-gray-200 hover:border-gray-300'}
                          `}
                        >
                          <div 
                            className="absolute top-0 left-0 right-0 h-1"
                            style={{ backgroundColor: provider.color }}
                          />
                          <div className="flex items-center gap-3 mb-2">
                            <div 
                              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                              style={{ backgroundColor: provider.color }}
                            >
                              {provider.name?.charAt(0)}
                            </div>
                            <div className="flex-1">
                              <span className="font-medium text-[#1A1A1A] block">{provider.name}</span>
                              {provider.nameEn && (
                                <span className="text-xs text-gray-400">{provider.nameEn}</span>
                              )}
                            </div>
                            {isSelected && (
                              <div className="w-6 h-6 rounded-full bg-[#7B61FF] flex items-center justify-center">
                                <Check className="w-4 h-4 text-white" />
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Calendar className="w-3 h-3" />
                            <span>{provider.availability}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  
                  {formData.providers.length > 0 && (
                    <div className="mt-4 p-3 bg-green-50 rounded-xl border border-green-200">
                      <p className="text-sm text-green-700">
                        تم اختيار <strong>{formData.providers.length}</strong> مقدم خدمة
                      </p>
                    </div>
                  )}
                </>
              )}
            </section>

            {/* إعدادات الحجز */}
            <section className="bg-[#F5F5F5] rounded-2xl p-5">
              <h3 className="font-bold text-[#1A1A1A] mb-4">اعدادات الحجز</h3>
              <div className="space-y-4">
                {/* السماح للعميل باختيار مقدم الخدمة */}
                <div className="bg-white rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-[#1A1A1A]">السماح للعميل باختيار مقدم الخدمة</p>
                      <p className="text-sm text-gray-500">(اختياري)</p>
                    </div>
                    <Switch
                      checked={formData.settings.allowProviderSelection}
                      onCheckedChange={(checked) => setFormData(prev => ({
                        ...prev,
                        settings: { ...prev.settings, allowProviderSelection: checked }
                      }))}
                    />
                  </div>
                </div>

                {/* تخصيص فترة الراحة */}
                <div className="bg-white rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-medium text-[#1A1A1A]">تخصيص فترة الراحة بين الحجوزات</p>
                      <p className="text-sm text-gray-500">(اختياري)</p>
                    </div>
                    <Switch
                      checked={formData.settings.restPeriod}
                      onCheckedChange={(checked) => setFormData(prev => ({
                        ...prev,
                        settings: { ...prev.settings, restPeriod: checked }
                      }))}
                    />
                  </div>
                  {formData.settings.restPeriod && (
                    <div className="mt-3">
                      <Input
                        type="number"
                        placeholder="عدد الدقائق"
                        value={formData.settings.restPeriodMinutes}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          settings: { ...prev.settings, restPeriodMinutes: parseInt(e.target.value) || 30 }
                        }))}
                        className="rounded-xl"
                      />
                    </div>
                  )}
                  <p className="text-xs text-gray-400 mt-2">خصص الوقت الفاصل بين الحجوزات مثلاً حلاقة ١٥ دقيقة، صالون متنقل ٣٠ دقيقة</p>
                </div>

                {/* تخصيص عدد الحجوزات المتزامنة */}
                <div className="bg-white rounded-xl p-4 border-r-4 border-[#7B61FF]">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-medium text-[#1A1A1A]">تخصيص عدد الحجوزات المسموح بها في نفس الوقت</p>
                      <p className="text-sm text-gray-500">(اختياري)</p>
                    </div>
                    <Switch
                      checked={formData.settings.maxConcurrentBookings}
                      onCheckedChange={(checked) => setFormData(prev => ({
                        ...prev,
                        settings: { ...prev.settings, maxConcurrentBookings: checked }
                      }))}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mb-3">مثال: يمكن لثلاثة عملاء الحجز في الساعة ١ ظهرًا بنفس الوقت</p>
                  {formData.settings.maxConcurrentBookings && (
                    <Input
                      type="number"
                      value={formData.settings.maxConcurrentCount}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        settings: { ...prev.settings, maxConcurrentCount: parseInt(e.target.value) || 1 }
                      }))}
                      className="rounded-xl"
                    />
                  )}
                </div>

                {/* تخصيص عدد الأشخاص */}
                <div className="bg-white rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-medium text-[#1A1A1A]">تخصيص عدد الأشخاص المسموح إضافتهم لكل حجز</p>
                      <p className="text-sm text-gray-500">(اختياري)</p>
                    </div>
                    <Switch
                      checked={formData.settings.maxPersonsPerBooking}
                      onCheckedChange={(checked) => setFormData(prev => ({
                        ...prev,
                        settings: { ...prev.settings, maxPersonsPerBooking: checked }
                      }))}
                    />
                  </div>
                  {formData.settings.maxPersonsPerBooking && (
                    <div className="mt-3">
                      <Input
                        type="number"
                        value={formData.settings.maxPersonsCount}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          settings: { ...prev.settings, maxPersonsCount: parseInt(e.target.value) || 5 }
                        }))}
                        className="rounded-xl"
                      />
                    </div>
                  )}
                  <p className="text-xs text-gray-400 mt-2">مثال: العميل يستطيع الحجز حتى ٥ أشخاص</p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* الخطوة 3: الأسئلة المخصصة */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <section className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-[#1A1A1A]">الأسئلة المخصصة</h2>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500">الحقول</span>
                  <span className="text-sm text-gray-500">ترتيب ↕</span>
                </div>
              </div>

              {/* قائمة الأسئلة */}
              <div className="space-y-3 mb-4">
                {formData.questions.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>لا توجد أسئلة مخصصة</p>
                    <p className="text-sm">أضف أسئلة لجمع معلومات إضافية من العميل</p>
                  </div>
                ) : (
                  formData.questions.map((question) => (
                    <CustomQuestion
                      key={question.id}
                      question={question}
                      onEdit={() => {}}
                      onDelete={() => removeQuestion(question.id)}
                    />
                  ))
                )}
              </div>

              {/* زر إضافة سؤال */}
              <Button 
                onClick={() => setShowQuestionTypes(true)}
                className="w-full bg-[#1A1A1A] hover:bg-[#333] rounded-xl"
              >
                <Plus className="w-4 h-4 ml-2" />
                إضافة سؤال مخصص
              </Button>
            </section>

            {/* ملخص الخدمة */}
            <section className="bg-[#7B61FF]/5 rounded-2xl p-5 border border-[#7B61FF]/20">
              <h3 className="font-bold text-[#7B61FF] mb-4">ملخص الخدمة</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">اسم الخدمة:</span>
                  <span className="font-medium">{formData.name || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">السعر:</span>
                  <span className="font-medium">{formData.price ? `${formData.price} ر.س` : '-'}</span>
                </div>
                {formData.discount.enabled && formData.discount.discountedPrice && (
                  <div className="flex justify-between text-green-600">
                    <span>السعر بعد الخصم:</span>
                    <span className="font-medium">{formData.discount.discountedPrice} ر.س</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">المدة:</span>
                  <span className="font-medium">{formData.duration} {formData.durationType === 'hour' ? 'ساعة' : 'يوم'}</span>
                </div>
                {formData.advancedSettings.deposit.enabled && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">العربون:</span>
                    <span className="font-medium">
                      {formData.advancedSettings.deposit.value}
                      {formData.advancedSettings.deposit.type === 'percentage' ? '%' : ' ر.س'}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">الإضافات:</span>
                  <span className="font-medium">{formData.addons.length} إضافة</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">الصور:</span>
                  <span className="font-medium">{formData.images.length} صورة</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">مقدمي الخدمة:</span>
                  <span className="font-medium">{formData.providers.length} مقدم</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">الأسئلة:</span>
                  <span className="font-medium">{formData.questions.length} سؤال</span>
                </div>
              </div>
            </section>

            {/* نافذة اختيار نوع السؤال */}
            {showQuestionTypes && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
                <div className="bg-white w-full rounded-t-3xl p-5 animate-slide-up">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-[#1A1A1A]">اختر نوع السؤال</h3>
                    <button onClick={() => setShowQuestionTypes(false)}>
                      <X className="w-6 h-6 text-gray-500" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {questionTypes.map((type) => {
                      const TypeIcon = type.icon;
                      return (
                        <button
                          key={type.id}
                          onClick={() => addQuestion(type.id)}
                          className="flex flex-col items-center gap-3 p-6 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                        >
                          <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm">
                            <TypeIcon className="w-6 h-6 text-[#7B61FF]" />
                          </div>
                          <span className="text-sm text-[#1A1A1A] text-center">{type.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* التنقل السفلي */}
      <BottomNav />

      <style>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
