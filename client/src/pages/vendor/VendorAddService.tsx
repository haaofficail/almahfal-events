/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة إضافة خدمة حجز — الصفحة المرجعية للنموذج المؤسسي
 * Reference: InstitutionalPageModel.md
 * ═══════════════════════════════════════════════════════════════════════════════
 */
import { useState, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  Plus, X, GripVertical, Upload,
  Image as ImageIcon, Settings2, Trash2,
  AlignLeft, Hash, CalendarDays, List, MapPin,
  CheckSquare, FileImage, FileText, Percent,
  Eye, EyeOff, Users, Calendar, Check,
  ChevronDown, Package
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toArabicNumber } from "@/lib/arabicNumbers";
import {
  InstitutionalPage,
  InstitutionalHeader,
  StepProgress,
  StickyFooterAction,
  SectionCard,
  FormField,
  PageLoading,
  PageEmpty,
  PageError,
} from "@/components/institutional";

// ─── أنواع الأسئلة المخصصة ─────────────────────────────────────────────────

const questionTypes = [
  { id: "text", label: "نصّي", icon: AlignLeft },
  { id: "number", label: "أرقام", icon: Hash },
  { id: "date", label: "تاريخ", icon: CalendarDays },
  { id: "select", label: "قائمة منسدلة", icon: List },
  { id: "multiselect", label: "اختيار متعدد", icon: CheckSquare },
  { id: "location", label: "موقع", icon: MapPin },
  { id: "image", label: "صورة", icon: FileImage },
  { id: "file", label: "ملف", icon: FileText },
];

// ─── مكون السؤال المخصص ────────────────────────────────────────────────────

function CustomQuestion({
  question,
  onDelete,
}: {
  question: any;
  onDelete: () => void;
}) {
  const typeInfo = questionTypes.find((t) => t.id === question.type);
  const TypeIcon = typeInfo?.icon || AlignLeft;

  return (
    <div className="nasaq-bg-page rounded-xl p-4">
      <div className="flex items-start gap-3">
        <div className="cursor-grab nasaq-text-sec/40 mt-1">
          <GripVertical className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <TypeIcon className="w-3.5 h-3.5 nasaq-text-sec" />
            <span className="font-medium text-sm nasaq-text-primary truncate">
              {question.label || "سؤال بدون عنوان"}
            </span>
            {question.required && (
              <span className="px-1.5 py-0.5 bg-[var(--nasaq-primary)]/10 text-[var(--nasaq-primary)] text-[10px] rounded-md shrink-0">
                إجباري
              </span>
            )}
          </div>
          <p className="text-xs nasaq-text-sec">{typeInfo?.label}</p>
        </div>
        <button
          onClick={onDelete}
          className="p-1.5 hover:nasaq-nasaq-bg-light rounded-lg transition-colors shrink-0"
        >
          <Trash2 className="w-3.5 h-3.5 nasaq-text-sec" />
        </button>
      </div>
    </div>
  );
}

// ─── مكون الإضافة الاختيارية ────────────────────────────────────────────────

function AddonItem({
  addon,
  onDelete,
}: {
  addon: any;
  onDelete: () => void;
}) {
  return (
    <div className="nasaq-bg-page rounded-xl p-4">
      <div className="flex items-center gap-3">
        {addon.image ? (
          <img
            src={addon.image}
            alt={addon.name}
            className="w-12 h-12 rounded-lg object-cover shrink-0"
          />
        ) : (
          <div className="w-12 h-12 rounded-lg nasaq-nasaq-bg-light flex items-center justify-center shrink-0">
            <Package className="w-5 h-5 nasaq-text-sec/40" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm nasaq-text-primary truncate">{addon.name}</p>
          <p className="text-xs text-[var(--nasaq-primary)]">
            {addon.price > 0 ? `${addon.price} ر.س` : "مجاني"}
          </p>
        </div>
        <button
          onClick={onDelete}
          className="p-1.5 hover:nasaq-nasaq-bg-light rounded-lg transition-colors shrink-0"
        >
          <Trash2 className="w-3.5 h-3.5 nasaq-text-sec" />
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// الصفحة الرئيسية
// ═══════════════════════════════════════════════════════════════════════════════

export default function VendorAddService() {
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;

  // ─── حالة التفاعل (Touched) ────────────────────────────────────────────
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const markTouched = (field: string) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  // ─── UI State ──────────────────────────────────────────────────────────
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showDiscount, setShowDiscount] = useState(false);
  const [showAddonForm, setShowAddonForm] = useState(false);
  const [showQuestionTypes, setShowQuestionTypes] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addonImageRef = useRef<HTMLInputElement>(null);

  // ─── بيانات النموذج ────────────────────────────────────────────────────
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    duration: "1",
    durationType: "day",
    advancedSettings: {
      deposit: { enabled: false, type: "percentage" as "percentage" | "fixed", value: "" },
      sku: "",
      pricingTerms: "",
      visibility: "both",
    },
    discount: { enabled: false, discountedPrice: "", expiryDate: "" },
    addons: [] as { id: number; name: string; price: number; image: string; showOnWebsite: boolean }[],
    images: [] as string[],
    questions: [] as any[],
    providers: [] as number[],
    settings: {
      allowProviderSelection: false,
      restPeriod: false,
      restPeriodMinutes: 30,
      maxConcurrentBookings: false,
      maxConcurrentCount: 1,
      maxPersonsPerBooking: false,
      maxPersonsCount: 5,
    },
  });

  // ─── نموذج الإضافة الجديدة ────────────────────────────────────────────
  const [newAddon, setNewAddon] = useState({
    name: "",
    price: "",
    image: "",
    showOnWebsite: true,
  });

  // ─── جلب مقدمي الخدمة ─────────────────────────────────────────────────
  const { data: providersData, isLoading: providersLoading } = trpc.providers.list.useQuery({});
  const availableProviders = (providersData as any[] || []).map((p: any) => ({
    id: p.id,
    name: p.name,
    nameEn: p.name_en,
    color: p.color || "var(--nasaq-primary-light)",
    isActive: p.is_active,
  }));

  // ─── Mutations ─────────────────────────────────────────────────────────
  const utils = trpc.useUtils();
  const createServiceMutation = trpc.catalog.create.useMutation({
    onSuccess: () => {
      (utils as any).vendorServices?.listMyServices?.invalidate?.();
      toast.success("تم إضافة الخدمة بنجاح");
    },
    onError: (error) => toast.error(error.message || "حدث خطأ أثناء إضافة الخدمة"),
  });

  const saveAdvancedSettingsMutation = trpc.serviceAdvanced.saveAllAdvancedSettings.useMutation({
    onSuccess: () => {
      toast.success("تم حفظ الإعدادات");
    },
    onError: (error) => {
      console.error("[Advanced Settings] Failed:", error);
      toast.error(error.message || "تعذر حفظ الإعدادات المتقدمة");
    },
  });

const createOfferMutation = trpc.serviceOffers.createOffer.useMutation({
    onSuccess: () => toast.success("تم نشر الخدمة في السوق"),
    onError: (error) => {
      console.error("[Offer Export] Failed:", error);
      toast.error(error.message || "تعذر نشر الخدمة في السوق");
    },
  });



  // ─── Validation ────────────────────────────────────────────────────────
  const getFieldError = useCallback(
    (field: string): string | undefined => {
      switch (field) {
        case "name":
          return !formData.name.trim() ? "اسم الخدمة مطلوب" : undefined;
        case "price":
          if (!formData.price) return "المبلغ مطلوب";
          if (parseFloat(formData.price) <= 0) return "أدخل مبلغاً صحيحاً";
          return undefined;
        default:
          return undefined;
      }
    },
    [formData.name, formData.price]
  );

  const isStep1Valid = !getFieldError("name") && !getFieldError("price");

  // ─── Actions ───────────────────────────────────────────────────────────
  const addQuestion = (type: string) => {
    setFormData((prev) => ({
      ...prev,
      questions: [
        ...prev.questions,
        {
          id: Date.now(),
          type,
          label: "",
          required: false,
          options: type === "select" || type === "multiselect" ? [] : undefined,
        },
      ],
    }));
    setShowQuestionTypes(false);
  };

  const removeQuestion = (id: number) =>
    setFormData((prev) => ({ ...prev, questions: prev.questions.filter((q) => q.id !== id) }));

  const toggleProvider = (providerId: number) =>
    setFormData((prev) => ({
      ...prev,
      providers: prev.providers.includes(providerId)
        ? prev.providers.filter((id) => id !== providerId)
        : [...prev.providers, providerId],
    }));

  const addAddon = () => {
    if (!newAddon.name.trim()) {
      toast.error("يرجى إدخال اسم الإضافة");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      addons: [
        ...prev.addons,
        {
          id: Date.now(),
          name: newAddon.name,
          price: parseFloat(newAddon.price) || 0,
          image: newAddon.image,
          showOnWebsite: newAddon.showOnWebsite,
        },
      ],
    }));
    setNewAddon({ name: "", price: "", image: "", showOnWebsite: true });
    setShowAddonForm(false);
  };

  const removeAddon = (id: number) =>
    setFormData((prev) => ({ ...prev, addons: prev.addons.filter((a) => a.id !== id) }));

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () =>
          setFormData((prev) => ({ ...prev, images: [...prev.images, reader.result as string] }));
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) =>
    setFormData((prev) => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));

  // ─── التنقل بين الخطوات ────────────────────────────────────────────────
  const handleNext = () => {
    if (currentStep === 1) {
      // تحقق ذكي: علّم الحقول المطلوبة كـ touched
      setTouched({ name: true, price: true });
      if (!isStep1Valid) {
        // تمرير لأول حقل خاطئ
        const firstError = document.querySelector("[data-field-error]");
        firstError?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
    }
    if (currentStep < totalSteps) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      navigate("/vendor/services");
    }
  };

  // ─── الحفظ النهائي ─────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setTouched({ name: true, price: true });
    if (!isStep1Valid) {
      setCurrentStep(1);
      return;
    }

    try {
      const result = await createServiceMutation.mutateAsync({
        type: "service",
        title: formData.name,
        description: formData.description || undefined,
        categoryId: 1,
        pricePerDay: parseFloat(formData.price),
        pricePerHour: formData.durationType === "hour" ? parseFloat(formData.price) : undefined,
        location: "الرياض",
        city: "الرياض",
        supplierName: "مقدم الخدمة",
        supplierPhone: "0500000000",
        isAvailable: true,
        images: formData.images,
        features: [
          ...(formData.advancedSettings.deposit.enabled
            ? [`عربون: ${formData.advancedSettings.deposit.value}${formData.advancedSettings.deposit.type === "percentage" ? "%" : " ر.س"}`]
            : []),
          ...(formData.advancedSettings.sku ? [`SKU: ${formData.advancedSettings.sku}`] : []),
          ...(formData.discount.enabled ? [`خصم: ${formData.discount.discountedPrice} ر.س`] : []),
        ],
      });

      if (result?.id) {
        const serviceId = result.id;
        const advancedSettings: any = { serviceId };

        if (formData.advancedSettings.deposit.enabled) {
          advancedSettings.deposit = {
            enabled: true,
            type: formData.advancedSettings.deposit.type,
            value: parseFloat(formData.advancedSettings.deposit.value) || 0,
          };
        }

        advancedSettings.visibility = {
          visibility: formData.advancedSettings.visibility === "both" ? "all" : formData.advancedSettings.visibility,
          showPrice: true,
          showAvailability: true,
          showReviews: true,
        };

        if (formData.advancedSettings.sku || formData.advancedSettings.pricingTerms) {
          advancedSettings.metadata = {
            sku: formData.advancedSettings.sku || undefined,
            pricingTerms: formData.advancedSettings.pricingTerms || undefined,
          };
        }

        if (formData.discount.enabled && formData.discount.discountedPrice) {
          const originalPrice = parseFloat(formData.price);
          const discountedPrice = parseFloat(formData.discount.discountedPrice);
          advancedSettings.discounts = [
            {
              discountType: "fixed" as const,
              discountValue: originalPrice - discountedPrice,
              discountName: "خصم خاص",
              endDate: formData.discount.expiryDate || undefined,
            },
          ];
        }

        if (formData.questions.length > 0) {
          advancedSettings.questions = formData.questions.map((q) => ({
            questionType: q.type,
            questionText: q.label,
            isRequired: q.required,
            options: q.options,
          }));
        }

        if (formData.addons.length > 0) {
          advancedSettings.addons = formData.addons.map((addon) => ({
            name: addon.name,
            price: addon.price,
            isFree: addon.price === 0,
          }));
        }

        await saveAdvancedSettingsMutation.mutateAsync(advancedSettings);
        // ─── Export to marketplace as an Offer (Souq) ─────────────────────
        const wantsMarketplace =
          formData.advancedSettings.visibility === "marketplace" ||
          formData.advancedSettings.visibility === "both";

        if (wantsMarketplace) {
          const facilityId = (result as any).facilityId as number | undefined;
          if (facilityId) {
            await createOfferMutation.mutateAsync({
              serviceId: result.id,
              facilityId,
              title: (result as any).name,
              description: result.description || undefined,
              originalPrice: String(result.pricePerDay),
              offerPrice: String(result.pricePerDay),
              isActive: true,
              saleType: "inside_mahfal",
            } as any);
          } else {
            console.warn("[Offer Export] Missing facilityId on created service:", result);
            toast.error("تم إنشاء الخدمة لكن تعذر نشرها في السوق (لا توجد منشأة مرتبطة)");
          }
        }

        navigate("/vendor/services");

      } else {
        navigate("/vendor/services");
      }
    } catch (error) {
      console.error("Error creating service:", error);
    }
  };

  const isSubmitting = createServiceMutation.isPending || saveAdvancedSettingsMutation.isPending || createOfferMutation.isPending;

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════════════

  return (
    <InstitutionalPage currentStep={currentStep} totalSteps={totalSteps} isSubmitting={isSubmitting}>
      {/* ① الهيدر الثابت */}
      <InstitutionalHeader title="إضافة خدمة حجز" onBack={handleBack} />

      {/* ② شريط التقدم */}
      <StepProgress
        currentStep={currentStep}
        totalSteps={totalSteps}
        labels={["المعلومات الأساسية", "مقدمي الخدمة", "التخصيص"]}
      />

      {/* ③ المحتوى */}
      <main className="px-5 py-6 space-y-6">
        {/* ──────────────────────────────────────────────────────────────── */}
        {/* الخطوة 1: المعلومات الأساسية                                    */}
        {/* ──────────────────────────────────────────────────────────────── */}
        {currentStep === 1 && (
          <>
            {/* القسم الأساسي */}
            <SectionCard title="معلومات الخدمة" description="أدخل البيانات الأساسية لخدمتك">
              <div className="space-y-5">
                {/* اسم الخدمة */}
                <FormField
                  label="اسم الخدمة"
                  required
                  error={getFieldError("name")}
                  touched={touched.name}
                  hint="اختر اسماً واضحاً يصف خدمتك بدقة"
                >
                  <div data-field-error={touched.name && getFieldError("name") ? "" : undefined}>
                    <Input
                      placeholder="مثال: تنسيق حفل زفاف كامل"
                      value={formData.name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                      onBlur={() => markTouched("name")}
                      className={`rounded-xl ${
                        touched.name && getFieldError("name")
                          ? "border-amber-400 focus:border-amber-400 focus:ring-amber-400/10"
                          : ""
                      }`}
                    />
                  </div>
                </FormField>

                {/* الوصف */}
                <FormField label="وصف الخدمة" hint="اكتب وصفاً جذاباً يشمل ما تقدمه ومميزاتك">
                  <Textarea
                    placeholder="ما الذي يحصل عليه العميل عند حجز هذه الخدمة؟"
                    value={formData.description}
                    onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                    className="rounded-xl min-h-[100px] resize-none"
                  />
                </FormField>

                {/* السعر والمدة */}
                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    label="المبلغ"
                    required
                    error={getFieldError("price")}
                    touched={touched.price}
                  >
                    <div
                      className="relative"
                      data-field-error={touched.price && getFieldError("price") ? "" : undefined}
                    >
                      <Input
                        type="number"
                        placeholder="2500"
                        value={formData.price}
                        onChange={(e) => setFormData((prev) => ({ ...prev, price: e.target.value }))}
                        onBlur={() => markTouched("price")}
                        className={`rounded-xl pl-12 ${
                          touched.price && getFieldError("price")
                            ? "border-amber-400 focus:border-amber-400 focus:ring-amber-400/10"
                            : ""
                        }`}
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 nasaq-text-sec text-xs">
                        ر.س
                      </span>
                    </div>
                  </FormField>

                  <FormField label="مدة الحجز" required>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        value={formData.duration}
                        onChange={(e) => setFormData((prev) => ({ ...prev, duration: e.target.value }))}
                        className="rounded-xl w-20"
                      />
                      <select
                        value={formData.durationType}
                        onChange={(e) => setFormData((prev) => ({ ...prev, durationType: e.target.value }))}
                        className="flex-1 rounded-xl border nasaq-border-default px-3 text-sm nasaq-bg-surface"
                      >
                        <option value="hour">ساعة</option>
                        <option value="day">يوم</option>
                      </select>
                    </div>
                  </FormField>
                </div>
              </div>
            </SectionCard>

            {/* معرض الصور */}
            <SectionCard title="معرض الصور" description="أضف صوراً لخدمتك لجذب العملاء">
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleImageUpload}
              />

              <div className="flex gap-3 overflow-x-auto pb-2">
                {formData.images.map((image, index) => (
                  <div key={index} className="relative w-20 h-20 flex-shrink-0">
                    <img src={image} alt={`صورة ${index + 1}`} className="w-full h-full rounded-xl object-cover" />
                    <button
                      onClick={() => removeImage(index)}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-foreground/80 text-white rounded-full flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    {index === 0 && (
                      <span className="absolute bottom-0.5 right-0.5 text-[10px] bg-[var(--nasaq-primary)] text-white px-1.5 py-0.5 rounded-md">
                        رئيسية
                      </span>
                    )}
                  </div>
                ))}

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="w-20 h-20 rounded-xl border-2 border-dashed nasaq-border-default flex flex-col items-center justify-center flex-shrink-0 cursor-pointer hover:border-[var(--nasaq-primary)] transition-colors"
                >
                  <Upload className="w-5 h-5 nasaq-text-sec/40" />
                  <span className="text-[10px] nasaq-text-sec mt-1">رفع صورة</span>
                </div>
              </div>

              {formData.images.length === 0 && (
                <p className="text-xs nasaq-text-sec/70 mt-2">الصورة الأولى ستكون الصورة الرئيسية</p>
              )}
            </SectionCard>

            {/* إضافات اختيارية */}
            <SectionCard title="إضافات اختيارية" description="أضف خيارات إضافية يمكن للعميل اختيارها مع الحجز">
              {formData.addons.length > 0 && (
                <div className="space-y-3 mb-5">
                  {formData.addons.map((addon) => (
                    <AddonItem key={addon.id} addon={addon} onDelete={() => removeAddon(addon.id)} />
                  ))}
                </div>
              )}

              {showAddonForm ? (
                <div className="nasaq-bg-page rounded-xl p-5 space-y-4">
                  <Input
                    placeholder="اسم الإضافة (مثال: منشفة إضافية)"
                    value={newAddon.name}
                    onChange={(e) => setNewAddon((prev) => ({ ...prev, name: e.target.value }))}
                    className="rounded-xl"
                  />
                  <div className="relative">
                    <Input
                      type="number"
                      placeholder="السعر (0 = مجاني)"
                      value={newAddon.price}
                      onChange={(e) => setNewAddon((prev) => ({ ...prev, price: e.target.value }))}
                      className="rounded-xl pl-12"
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 nasaq-text-sec text-xs">ر.س</span>
                  </div>

                  <input
                    type="file"
                    ref={addonImageRef}
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => setNewAddon((prev) => ({ ...prev, image: reader.result as string }));
                        reader.readAsDataURL(file);
                      }
                    }}
                  />

                  {newAddon.image ? (
                    <div className="relative w-16 h-16 inline-block">
                      <img src={newAddon.image} alt="" className="w-full h-full rounded-lg object-cover" />
                      <button
                        onClick={() => setNewAddon((prev) => ({ ...prev, image: "" }))}
                        className="absolute -top-1 -right-1 w-4 h-4 bg-foreground/80 text-white rounded-full flex items-center justify-center"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => addonImageRef.current?.click()}
                      className="w-16 h-16 rounded-lg border-2 border-dashed nasaq-border-default flex flex-col items-center justify-center hover:border-[var(--nasaq-primary)] transition-colors"
                    >
                      <ImageIcon className="w-4 h-4 nasaq-text-sec/40" />
                      <span className="text-[10px] nasaq-text-sec mt-0.5">صورة</span>
                    </button>
                  )}

                  <div className="flex gap-2 pt-1">
                    <Button
                      onClick={addAddon}
                      className="flex-1 rounded-xl bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)] text-white"
                    >
                      إضافة
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowAddonForm(false);
                        setNewAddon({ name: "", price: "", image: "", showOnWebsite: true });
                      }}
                      className="rounded-xl nasaq-text-sec"
                    >
                      إلغاء
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowAddonForm(true)}
                  className="w-full py-5 rounded-xl border-2 border-dashed nasaq-border-default text-center hover:border-[var(--nasaq-primary)] transition-colors group"
                >
                  <Plus className="w-5 h-5 nasaq-text-sec/40 mx-auto mb-1 group-hover:text-[var(--nasaq-primary)]" />
                  <p className="text-sm nasaq-text-sec">إضافة خيار جديد</p>
                </button>
              )}
            </SectionCard>

            {/* الإعدادات المتقدمة — مخفية افتراضياً */}
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full flex items-center justify-center gap-2 py-3 text-sm nasaq-text-sec hover:nasaq-text-primary transition-colors"
            >
              <Settings2 className="w-4 h-4" />
              <span>{showAdvanced ? "إخفاء الإعدادات المتقدمة" : "إعدادات متقدمة"}</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showAdvanced ? "rotate-180" : ""}`} />
            </button>

            {showAdvanced && (
              <SectionCard>
                <div className="space-y-5">
                  {/* العربون */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <FormField label="تفعيل العربون" className="!space-y-0">
                        <span />
                      </FormField>
                      <Switch
                        checked={formData.advancedSettings.deposit.enabled}
                        onCheckedChange={(checked) =>
                          setFormData((prev) => ({
                            ...prev,
                            advancedSettings: {
                              ...prev.advancedSettings,
                              deposit: { ...prev.advancedSettings.deposit, enabled: checked },
                            },
                          }))
                        }
                      />
                    </div>
                    {formData.advancedSettings.deposit.enabled && (
                      <div className="grid grid-cols-2 gap-3">
                        <select
                          value={formData.advancedSettings.deposit.type}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              advancedSettings: {
                                ...prev.advancedSettings,
                                deposit: { ...prev.advancedSettings.deposit, type: e.target.value as "percentage" | "fixed" },
                              },
                            }))
                          }
                          className="rounded-xl border nasaq-border-default px-3 py-2 text-sm nasaq-bg-surface"
                        >
                          <option value="percentage">نسبة مئوية</option>
                          <option value="fixed">مبلغ ثابت</option>
                        </select>
                        <div className="relative">
                          <Input
                            type="number"
                            placeholder={formData.advancedSettings.deposit.type === "percentage" ? "25" : "500"}
                            value={formData.advancedSettings.deposit.value}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                advancedSettings: {
                                  ...prev.advancedSettings,
                                  deposit: { ...prev.advancedSettings.deposit, value: e.target.value },
                                },
                              }))
                            }
                            className="rounded-xl pl-10"
                          />
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 nasaq-text-sec text-xs">
                            {formData.advancedSettings.deposit.type === "percentage" ? "%" : "ر.س"}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* رمز المنتج */}
                  <FormField label="رمز المنتج (SKU)" hint="رمز داخلي لتتبع الخدمة">
                    <Input
                      placeholder="مثال: SVC-001"
                      value={formData.advancedSettings.sku}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          advancedSettings: { ...prev.advancedSettings, sku: e.target.value },
                        }))
                      }
                      className="rounded-xl"
                    />
                  </FormField>

                  {/* شروط التسعير */}
                  <FormField label="شروط التسعير" hint="شروط إضافية تظهر للعميل">
                    <Textarea
                      placeholder="مثال: السعر لا يشمل ضريبة القيمة المضافة"
                      value={formData.advancedSettings.pricingTerms}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          advancedSettings: { ...prev.advancedSettings, pricingTerms: e.target.value },
                        }))
                      }
                      className="rounded-xl min-h-[70px] resize-none"
                    />
                  </FormField>

                  {/* ظهور الخدمة */}
                  <div>
                    <label className="block text-sm font-medium nasaq-text-primary mb-2">ظهور الخدمة</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { value: "private", label: "خاص", icon: EyeOff },
                        { value: "marketplace", label: "السوق", icon: Eye },
                        { value: "both", label: "الكل", icon: Eye },
                      ].map((option) => {
                        const Icon = option.icon;
                        const isActive = formData.advancedSettings.visibility === option.value;
                        return (
                          <button
                            key={option.value}
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                advancedSettings: { ...prev.advancedSettings, visibility: option.value },
                              }))
                            }
                            className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border transition-colors ${
                              isActive
                                ? "border-[var(--nasaq-primary)] bg-[var(--nasaq-primary)]/5 text-[var(--nasaq-primary)]"
                                : "nasaq-border-default nasaq-text-sec hover:nasaq-bg-page"
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                            <span className="text-xs">{option.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* الخصم */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="text-sm font-medium nasaq-text-primary flex items-center gap-2">
                        <Percent className="w-4 h-4 nasaq-text-sec" />
                        إضافة خصم
                      </label>
                      <Switch
                        checked={showDiscount}
                        onCheckedChange={setShowDiscount}
                      />
                    </div>
                    {showDiscount && (
                      <div className="space-y-3 nasaq-bg-page rounded-xl p-4">
                        <FormField label="السعر بعد الخصم">
                          <div className="relative">
                            <Input
                              type="number"
                              placeholder="2000"
                              value={formData.discount.discountedPrice}
                              onChange={(e) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  discount: { ...prev.discount, discountedPrice: e.target.value, enabled: true },
                                }))
                              }
                              className="rounded-xl pl-12"
                            />
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 nasaq-text-sec text-xs">ر.س</span>
                          </div>
                        </FormField>
                        {formData.price && formData.discount.discountedPrice && (
                          <p className="text-xs text-[var(--nasaq-primary)]">
                            نسبة الخصم:{" "}
                            {Math.round(
                              (1 - parseFloat(formData.discount.discountedPrice) / parseFloat(formData.price)) * 100
                            )}
                            %
                          </p>
                        )}
                        <FormField label="تاريخ انتهاء الخصم" hint="اتركه فارغاً للخصم الدائم">
                          <Input
                            type="date"
                            value={formData.discount.expiryDate}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                discount: { ...prev.discount, expiryDate: e.target.value },
                              }))
                            }
                            className="rounded-xl"
                          />
                        </FormField>
                      </div>
                    )}
                  </div>
                </div>
              </SectionCard>
            )}
          </>
        )}

        {/* ──────────────────────────────────────────────────────────────── */}
        {/* الخطوة 2: مقدمي الخدمة والإعدادات                              */}
        {/* ──────────────────────────────────────────────────────────────── */}
        {currentStep === 2 && (
          <>
            <SectionCard title="مقدمي الخدمة" description="اختر من سيقدم هذه الخدمة للعملاء">
              {providersLoading ? (
                <PageLoading message="جاري تحميل مقدمي الخدمة..." />
              ) : availableProviders.length === 0 ? (
                <PageEmpty
                  icon={<Users className="w-12 h-12" />}
                  title="لا يوجد مقدمي خدمة"
                  description="أضف مقدمي خدمة أولاً لربطهم بالخدمات"
                  actionLabel="إضافة مقدم خدمة"
                  onAction={() => navigate("/vendor/providers")}
                />
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    {availableProviders
                      .filter((p: any) => p.isActive !== false)
                      .map((provider: any) => {
                        const isSelected = formData.providers.includes(provider.id);
                        return (
                          <button
                            key={provider.id}
                            onClick={() => toggleProvider(provider.id)}
                            className={`p-3 rounded-xl border-2 text-right transition-all ${
                              isSelected
                                ? "border-[var(--nasaq-primary)] bg-[var(--nasaq-primary)]/5"
                                : "nasaq-border-default hover:nasaq-border-default"
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <div
                                className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                                style={{ backgroundColor: provider.color }}
                              >
                                {provider.name?.charAt(0)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className="font-medium text-sm nasaq-text-primary block truncate">
                                  {provider.name}
                                </span>
                                {provider.nameEn && (
                                  <span className="text-[10px] nasaq-text-sec">{provider.nameEn}</span>
                                )}
                              </div>
                              {isSelected && (
                                <div className="w-5 h-5 rounded-full bg-[var(--nasaq-primary)] flex items-center justify-center shrink-0">
                                  <Check className="w-3 h-3 text-white" />
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                  </div>

                  {formData.providers.length > 0 && (
                    <p className="text-xs text-[var(--nasaq-primary)] text-center pt-1">
                      تم اختيار {toArabicNumber(formData.providers.length)} مقدم خدمة
                    </p>
                  )}
                </div>
              )}
            </SectionCard>

            {/* إعدادات الحجز */}
            <SectionCard title="إعدادات الحجز" description="تحكم في طريقة استقبال الحجوزات">
              <div className="space-y-4">
                {/* السماح باختيار مقدم الخدمة */}
                <div className="flex items-center justify-between p-4 nasaq-bg-page rounded-xl">
                  <div>
                    <p className="text-sm font-medium nasaq-text-primary">السماح للعميل باختيار مقدم الخدمة</p>
                  </div>
                  <Switch
                    checked={formData.settings.allowProviderSelection}
                    onCheckedChange={(checked) =>
                      setFormData((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, allowProviderSelection: checked },
                      }))
                    }
                  />
                </div>

                {/* فترة الراحة */}
                <div className="p-4 nasaq-bg-page rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium nasaq-text-primary">فترة راحة بين الحجوزات</p>
                      <p className="text-xs nasaq-text-sec mt-0.5">الوقت الفاصل بين كل حجز والذي يليه</p>
                    </div>
                    <Switch
                      checked={formData.settings.restPeriod}
                      onCheckedChange={(checked) =>
                        setFormData((prev) => ({
                          ...prev,
                          settings: { ...prev.settings, restPeriod: checked },
                        }))
                      }
                    />
                  </div>
                  {formData.settings.restPeriod && (
                    <div className="mt-3">
                      <Input
                        type="number"
                        placeholder="عدد الدقائق"
                        value={formData.settings.restPeriodMinutes}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, restPeriodMinutes: parseInt(e.target.value) || 30 },
                          }))
                        }
                        className="rounded-xl"
                      />
                    </div>
                  )}
                </div>

                {/* الحجوزات المتزامنة */}
                <div className="p-4 nasaq-bg-page rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium nasaq-text-primary">حجوزات متزامنة</p>
                      <p className="text-xs nasaq-text-sec mt-0.5">عدد الحجوزات المسموح بها في نفس الوقت</p>
                    </div>
                    <Switch
                      checked={formData.settings.maxConcurrentBookings}
                      onCheckedChange={(checked) =>
                        setFormData((prev) => ({
                          ...prev,
                          settings: { ...prev.settings, maxConcurrentBookings: checked },
                        }))
                      }
                    />
                  </div>
                  {formData.settings.maxConcurrentBookings && (
                    <div className="mt-3">
                      <Input
                        type="number"
                        value={formData.settings.maxConcurrentCount}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, maxConcurrentCount: parseInt(e.target.value) || 1 },
                          }))
                        }
                        className="rounded-xl"
                      />
                    </div>
                  )}
                </div>

                {/* عدد الأشخاص */}
                <div className="p-4 nasaq-bg-page rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium nasaq-text-primary">حد أقصى للأشخاص</p>
                      <p className="text-xs nasaq-text-sec mt-0.5">العدد الأقصى المسموح إضافته لكل حجز</p>
                    </div>
                    <Switch
                      checked={formData.settings.maxPersonsPerBooking}
                      onCheckedChange={(checked) =>
                        setFormData((prev) => ({
                          ...prev,
                          settings: { ...prev.settings, maxPersonsPerBooking: checked },
                        }))
                      }
                    />
                  </div>
                  {formData.settings.maxPersonsPerBooking && (
                    <div className="mt-3">
                      <Input
                        type="number"
                        value={formData.settings.maxPersonsCount}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            settings: { ...prev.settings, maxPersonsCount: parseInt(e.target.value) || 5 },
                          }))
                        }
                        className="rounded-xl"
                      />
                    </div>
                  )}
                </div>
              </div>
            </SectionCard>
          </>
        )}

        {/* ──────────────────────────────────────────────────────────────── */}
        {/* الخطوة 3: التخصيص (أسئلة + ملخص)                               */}
        {/* ──────────────────────────────────────────────────────────────── */}
        {currentStep === 3 && (
          <>
            <SectionCard title="أسئلة مخصصة" description="أضف أسئلة لجمع معلومات إضافية من العميل عند الحجز">
              {formData.questions.length > 0 && (
                <div className="space-y-3 mb-5">
                  {formData.questions.map((question) => (
                    <CustomQuestion key={question.id} question={question} onDelete={() => removeQuestion(question.id)} />
                  ))}
                </div>
              )}

              <button
                onClick={() => setShowQuestionTypes(true)}
                className="w-full py-5 rounded-xl border-2 border-dashed nasaq-border-default text-center hover:border-[var(--nasaq-primary)] transition-colors group"
              >
                <Plus className="w-5 h-5 nasaq-text-sec/40 mx-auto mb-1 group-hover:text-[var(--nasaq-primary)]" />
                <p className="text-sm nasaq-text-sec">إضافة سؤال مخصص</p>
              </button>
            </SectionCard>

            {/* ملخص الخدمة */}
            <SectionCard className="bg-[var(--nasaq-primary)]/5 border border-[var(--nasaq-primary)]/10">
              <h3 className="text-base font-bold text-[var(--nasaq-primary)] mb-4">ملخص الخدمة</h3>
              <div className="space-y-3">
                {[
                  { label: "اسم الخدمة", value: formData.name || "—" },
                  { label: "السعر", value: formData.price ? `${formData.price} ر.س` : "—" },
                  ...(formData.discount.enabled && formData.discount.discountedPrice
                    ? [{ label: "بعد الخصم", value: `${formData.discount.discountedPrice} ر.س` }]
                    : []),
                  { label: "المدة", value: `${formData.duration} ${formData.durationType === "hour" ? "ساعة" : "يوم"}` },
                  { label: "مقدمي الخدمة", value: `${toArabicNumber(formData.providers.length)} مقدم` },
                  { label: "الصور", value: `${toArabicNumber(formData.images.length)} صورة` },
                  { label: "الإضافات", value: `${toArabicNumber(formData.addons.length)} إضافة` },
                  { label: "الأسئلة", value: `${toArabicNumber(formData.questions.length)} سؤال` },
                ].map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="nasaq-text-sec">{item.label}</span>
                    <span className="font-medium nasaq-text-primary">{item.value}</span>
                  </div>
                ))}
              </div>
            </SectionCard>
          </>
        )}
      </main>

      {/* ④ الفوتر الثابت */}
      <StickyFooterAction
        label={currentStep === totalSteps ? "حفظ الخدمة" : "التالي"}
        loadingLabel="جاري الحفظ..."
        onClick={handleNext}
        isLoading={isSubmitting}
        secondaryLabel={currentStep > 1 ? "السابق" : undefined}
        onSecondary={currentStep > 1 ? () => { setCurrentStep((p) => p - 1); window.scrollTo({ top: 0, behavior: "smooth" }); } : undefined}
      />

      {/* نافذة اختيار نوع السؤال — Bottom Sheet */}
      {showQuestionTypes && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-end" onClick={() => setShowQuestionTypes(false)}>
          <div
            className="nasaq-bg-surface w-full rounded-t-2xl p-5 animate-in slide-in-from-bottom duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-semibold nasaq-text-primary">اختر نوع السؤال</h3>
              <button onClick={() => setShowQuestionTypes(false)} className="p-1">
                <X className="w-5 h-5 nasaq-text-sec" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {questionTypes.map((type) => {
                const TypeIcon = type.icon;
                return (
                  <button
                    key={type.id}
                    onClick={() => addQuestion(type.id)}
                    className="flex flex-col items-center gap-2 py-3 rounded-xl hover:nasaq-bg-page transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full nasaq-bg-light flex items-center justify-center">
                      <TypeIcon className="w-5 h-5 nasaq-text-sec" />
                    </div>
                    <span className="text-[11px] nasaq-text-primary text-center leading-tight">{type.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </InstitutionalPage>
  );
}
