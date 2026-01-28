import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  ArrowLeft, Check, ChevronDown, X, GripVertical,
  Image as ImageIcon, Upload, Trash2, Settings2,
  Hash, AlignLeft, CalendarDays, List, MapPin,
  CheckSquare, FileImage, FileText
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
                  <div className="w-14 h-14 rounded-full bg-[#8B1538] flex items-center justify-center shadow-lg">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-xs text-[#8B1538] font-medium mt-1">{item.label}</span>
                </div>
              </Link>
            );
          }
          
          return (
            <Link key={item.path} href={item.path}>
              <div className="flex flex-col items-center py-2 px-4">
                <Icon className={`w-6 h-6 ${isActive ? 'text-[#8B1538]' : 'text-gray-400'}`} />
                <span className={`text-xs mt-1 ${isActive ? 'text-[#8B1538] font-medium' : 'text-gray-400'}`}>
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
              step === currentStep ? 'bg-[#8B1538] text-white ring-4 ring-[#8B1538]/20' : 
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
              <span className="px-2 py-0.5 bg-[#8B1538]/10 text-[#8B1538] text-xs rounded-full">إجباري</span>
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

export default function VendorAddService() {
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [showQuestionTypes, setShowQuestionTypes] = useState(false);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  
  // بيانات النموذج
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    duration: '1',
    durationType: 'day',
    discount: '',
    images: [] as string[],
    addons: [] as any[],
    questions: [] as any[],
    providers: [] as any[],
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

  // مقدمي الخدمة التجريبيين
  const availableProviders = [
    { id: 1, name: 'القيروان أحمد', availability: 'الخميس و الجمعة ١١:٥٩ م - ١١:٥٩ م' },
    { id: 2, name: 'خالد - شرق الرياض', availability: 'الخميس و الجمعة ١١:٥٩ م - ١١:٥٩ م' },
    { id: 3, name: 'صهيب', availability: 'يومياً ١٢:٠٠ ص - ١٢:٠٠ ص' },
    { id: 4, name: 'خيمة شعبية', availability: 'يومياً ١٢:٠٠ ص - ١٢:٠٠ ص' },
    { id: 5, name: 'عبدالعزيز القيروان كامب', availability: 'يومياً ١٢:٠٠ ص - ١٢:٠٠ ص' },
    { id: 6, name: 'يوسف الاسد', availability: 'يومياً ١٢:٠٠ ص - ١٢:٠٠ ص' },
  ];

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

  const handleSubmit = () => {
    console.log('Form Data:', formData);
    navigate('/vendor');
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
      {/* Header */}
      <header className="bg-white sticky top-0 z-40 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/vendor">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                  <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
                </div>
              </Link>
              <h1 className="text-xl font-bold text-[#1A1A1A]">إضافة خدمة جديدة</h1>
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
                className="bg-[#1A1A1A] hover:bg-[#333] rounded-xl"
              >
                {currentStep === 3 ? 'تحديث' : 'التالي'}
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

              {/* أزرار إضافية */}
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
                  className="flex items-center justify-center gap-2 py-3 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  <Settings2 className="w-4 h-4" />
                  <span>اعدادات متقدمة</span>
                </button>
                <button className="flex items-center justify-center gap-2 py-3 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                  <span>٪</span>
                  <span>إضافة خصم</span>
                </button>
              </div>

              {/* زر إضافة اختيارات للعميل */}
              <button className="mt-4 flex items-center gap-2 py-2 px-4 bg-[#1A1A1A] text-white rounded-xl">
                <Plus className="w-4 h-4" />
                <span>اضف اختيارات للعميل</span>
              </button>
            </section>

            {/* إضافات اختيارية */}
            <section className="bg-[#F5F5F5] rounded-2xl p-5">
              <h3 className="font-bold text-[#1A1A1A] mb-4">اضافات اختيارية مع الحجز</h3>
              <div className="bg-white rounded-xl p-6 border-2 border-dashed border-gray-200 text-center">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                  <Plus className="w-6 h-6 text-gray-400" />
                </div>
                <p className="text-gray-600 mb-1">اضف اضافات اختيارية للعميل مع الحجز (مدفوعة او مجانية)</p>
                <p className="text-sm text-gray-400 mb-4">مثلاً: منشفة، جلسة تمدد، معدات إضافية</p>
                <Button className="bg-[#1A1A1A] hover:bg-[#333] rounded-xl">
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة
                </Button>
              </div>
            </section>

            {/* معرض الصور */}
            <section className="bg-[#F5F5F5] rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-[#1A1A1A]">معرض الصور</h3>
                <button className="text-sm text-gray-500 flex items-center gap-1">
                  <Trash2 className="w-4 h-4" />
                  مسح الكل
                </button>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2">
                <div className="w-24 h-24 rounded-xl bg-white border-2 border-dashed border-gray-200 flex flex-col items-center justify-center flex-shrink-0 cursor-pointer hover:border-[#8B1538] transition-colors">
                  <Plus className="w-6 h-6 text-gray-400" />
                  <span className="text-xs text-gray-400 mt-1">إضافة المزيد</span>
                </div>
              </div>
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
                <Button size="sm" className="bg-[#1A1A1A] hover:bg-[#333] rounded-xl">
                  <Plus className="w-4 h-4 ml-1" />
                  إضافة مقدم خدمة
                </Button>
              </div>
              
              {/* البحث */}
              <div className="relative mb-4">
                <Input
                  placeholder="ابحث عن مقدم خدمة بالاسم..."
                  className="rounded-xl pr-10"
                />
              </div>

              {/* قائمة مقدمي الخدمة */}
              <div className="grid grid-cols-2 gap-3">
                {availableProviders.map((provider) => {
                  const isSelected = formData.providers.includes(provider.id);
                  return (
                    <button
                      key={provider.id}
                      onClick={() => toggleProvider(provider.id)}
                      className={`
                        p-4 rounded-xl border-2 text-right transition-all
                        ${isSelected ? 'border-[#8B1538] bg-[#8B1538]/5' : 'border-gray-200 hover:border-gray-300'}
                      `}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-[#1A1A1A]">{provider.name}</span>
                        <span className="text-sm text-[#8B1538]">تعديل</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <Calendar className="w-3 h-3" />
                        <span>{provider.availability}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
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
                  <p className="text-xs text-gray-400">خصص الوقت الفاصل بين الحجوزات مثلاً حلاقة ١٥ دقيقة، صالون متنقل ٣٠ دقيقة</p>
                </div>

                {/* تخصيص عدد الحجوزات المتزامنة */}
                <div className="bg-white rounded-xl p-4 border-r-4 border-[#8B1538]">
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
                  <p className="text-xs text-gray-400 mt-2">مقدمي الخدمة المحددين يمكنهم خدمة عميلين كحد أقصى</p>
                </div>

                {/* تخصيص عدد الأشخاص */}
                <div className="bg-white rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-medium text-[#1A1A1A]">تخصيص عدد الاشخاص المسموح اضافتهم لكل حجز</p>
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
                  <p className="text-xs text-gray-400">مثال: العميل يستطيع الحجز حتى ٥ اشخاص</p>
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
                <span className="text-sm text-gray-500">الحقول</span>
                <span className="text-sm text-gray-500">ترتيب ↕</span>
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
                            <TypeIcon className="w-6 h-6 text-[#8B1538]" />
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
    </div>
  );
}
