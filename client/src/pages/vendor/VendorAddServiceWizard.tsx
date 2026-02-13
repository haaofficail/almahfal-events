/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة إضافة خدمة — Wizard مؤسسي فاخر بـ 5 مراحل
 * ═══════════════════════════════════════════════════════════════════════════════
 * الخطوة 1: تعريف الخدمة (الاسم، الوصف، التصنيف، الصور)
 * الخطوة 2: التسعير والباقات (السعر، الباقات، الإضافات)
 * الخطوة 3: التوفر والجدولة (أيام العمل، الأوقات، الحجز المسبق)
 * الخطوة 4: السياسات والشروط (الإلغاء، العربون، الشروط)
 * الخطوة 5: المراجعة والنشر
 * ═══════════════════════════════════════════════════════════════════════════════
 */
import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Check, ChevronLeft, ChevronRight, Upload, Plus, Trash2, X,
  FileText, DollarSign, Calendar, Shield, Eye,
  Package, Clock, MapPin, Star, AlertCircle, Sparkles,
  GripVertical, Image as ImageIcon, Info, Loader2,
} from "lucide-react";

// ─── Types ──────────────────────────────────────────────────────────────────

interface WizardImage {
  data: string;
  preview: string;
  isPrimary: boolean;
}

interface PricingPackage {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  features: string[];
  isPopular: boolean;
  displayOrder: number;
}

interface Addon {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  pricingType: "flat" | "per_unit" | "per_day";
  price: number;
  minQty: number;
  maxQty: number;
  isRequired: boolean;
  displayOrder: number;
}

interface CancellationRule {
  daysBeforeEvent: number;
  refundPercentage: number;
}

interface FormData {
  // Step 1
  title: string;
  titleEn: string;
  description: string;
  categoryId: number;
  serviceTypeId: number;
  images: WizardImage[];
  // Step 2
  pricePerDay: number;
  pricePerHour: number;
  deposit: number;
  depositPercentage: number;
  packages: PricingPackage[];
  addons: Addon[];
  // Step 3
  availabilityType: "always" | "specific_days" | "date_range" | "custom";
  weekDays: number[];
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  minAdvanceBooking: number;
  maxAdvanceBooking: number;
  allowDailyBooking: boolean;
  allowHourlyBooking: boolean;
  allowMultipleDays: boolean;
  minHours: number;
  capacity: number;
  // Step 4
  requiresDeposit: boolean;
  cancellationRules: CancellationRule[];
  cancellationPolicyName: string;
  termsAndConditions: string;
  specialRequirements: string;
  // Step 5
  location: string;
  city: string;
}

const INITIAL_FORM: FormData = {
  title: "", titleEn: "", description: "", categoryId: 0, serviceTypeId: 0, images: [],
  pricePerDay: 0, pricePerHour: 0, deposit: 0, depositPercentage: 20,
  packages: [], addons: [],
  availabilityType: "always", weekDays: [0, 1, 2, 3, 4, 5, 6],
  startDate: "", endDate: "", startTime: "09:00", endTime: "23:00",
  minAdvanceBooking: 1, maxAdvanceBooking: 365,
  allowDailyBooking: true, allowHourlyBooking: false, allowMultipleDays: true, minHours: 2, capacity: 0,
  requiresDeposit: false, cancellationRules: [
    { daysBeforeEvent: 30, refundPercentage: 100 },
    { daysBeforeEvent: 14, refundPercentage: 50 },
    { daysBeforeEvent: 7, refundPercentage: 0 },
  ],
  cancellationPolicyName: "سياسة الإلغاء الافتراضية",
  termsAndConditions: "", specialRequirements: "",
  location: "", city: "",
};

const STEPS = [
  { id: 1, title: "تعريف الخدمة", icon: FileText, desc: "الاسم والوصف والتصنيف" },
  { id: 2, title: "التسعير", icon: DollarSign, desc: "الأسعار والباقات والإضافات" },
  { id: 3, title: "التوفر", icon: Calendar, desc: "الجدولة وأوقات العمل" },
  { id: 4, title: "السياسات", icon: Shield, desc: "الإلغاء والشروط" },
  { id: 5, title: "المراجعة", icon: Eye, desc: "مراجعة ونشر" },
];

const WEEK_DAYS = [
  { id: 0, name: "الأحد", short: "أحد" },
  { id: 1, name: "الاثنين", short: "اثن" },
  { id: 2, name: "الثلاثاء", short: "ثلا" },
  { id: 3, name: "الأربعاء", short: "أرب" },
  { id: 4, name: "الخميس", short: "خمي" },
  { id: 5, name: "الجمعة", short: "جمع" },
  { id: 6, name: "السبت", short: "سبت" },
];

const CITIES = [
  "الرياض", "جدة", "مكة المكرمة", "المدينة المنورة", "الدمام", "الخبر", "الطائف",
  "تبوك", "بريدة", "خميس مشيط", "حائل", "نجران", "الجبيل", "ينبع", "أبها", "الأحساء",
];

// ─── Helper Components ──────────────────────────────────────────────────────

function SectionCard({ title, desc, icon: Icon, children, className = "" }: {
  title: string; desc?: string; icon?: any; children: React.ReactNode; className?: string;
}) {
  return (
    <div className={`nasaq-card-premium rounded-2xl p-5 md:p-6 ${className}`}>
      {title && (
        <div className="flex items-start gap-3 mb-5">
          {Icon && (
            <div className="w-9 h-9 rounded-xl bg-[var(--nasaq-primary)]/10 flex items-center justify-center flex-shrink-0">
              <Icon className="w-4.5 h-4.5 text-[var(--nasaq-primary)]" />
            </div>
          )}
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-[var(--nasaq-text-primary)]">{title}</h3>
            {desc && <p className="text-xs text-[var(--nasaq-text-secondary)] mt-0.5">{desc}</p>}
          </div>
        </div>
      )}
      {children}
    </div>
  );
}

function FormField({ label, required, hint, error, children, className = "" }: {
  label: string; required?: boolean; hint?: string; error?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <label className="block text-sm font-medium text-[var(--nasaq-text-primary)]">
        {label}
        {required && <span className="text-amber-500 mr-1">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
      {hint && !error && <p className="text-xs text-[var(--nasaq-text-secondary)]">{hint}</p>}
    </div>
  );
}

function StyledInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Input
      {...props}
      className={`nasaq-input-premium h-10 rounded-xl text-sm ${props.className || ""}`}
    />
  );
}

function StyledTextarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Textarea
      {...props}
      className={`nasaq-input-premium rounded-xl text-sm min-h-[100px] ${props.className || ""}`}
    />
  );
}

// ─── Main Component ─────────────────────────────────────────────────────────

export default function VendorAddServiceWizard() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Data
  const utils = trpc.useUtils();
  const { data: wizardData, isLoading } = trpc.serviceWizard.getWizardData.useQuery();
  const createMutation = trpc.serviceWizard.create.useMutation({
    onSuccess: (data) => {
      (utils as any).vendorServices?.listMyServices?.invalidate?.();
      toast({ title: "تم إنشاء الخدمة بنجاح", description: "يمكنك الآن إدارة خدمتك من لوحة التحكم" });
      navigate("/nasaq/services");
    },
    onError: (err) => {
      toast({ title: "خطأ", description: err.message, variant: "destructive" });
    },
  });

  const updateForm = useCallback((updates: Partial<FormData>) => {
    setForm(prev => ({ ...prev, ...updates }));
    // Clear errors for updated fields
    const keys = Object.keys(updates);
    setErrors(prev => {
      const next = { ...prev };
      keys.forEach(k => delete next[k]);
      return next;
    });
  }, []);

  // ─── Validation ─────────────────────────────────────────────────────────
  const validateStep = useCallback((step: number): Record<string, string> => {
    const stepErrors: Record<string, string> = {};
    
    if (step === 1) {
      if (!form.title || form.title.trim().length < 3) stepErrors.title = "اسم الخدمة مطلوب (3 أحرف على الأقل)";
      if (!form.description || form.description.trim().length < 10) stepErrors.description = "الوصف مطلوب (10 أحرف على الأقل)";
      if (!form.categoryId || form.categoryId === 0) stepErrors.categoryId = "يجب اختيار تصنيف";
    }
    if (step === 2) {
      if (form.pricePerDay <= 0 && form.pricePerHour <= 0) stepErrors.pricePerDay = "يجب تحديد سعر يومي أو سعر بالساعة على الأقل";
    }
    // Steps 3, 4, 5 have defaults - no required validation
    return stepErrors;
  }, [form]);

  const validateAndSetErrors = useCallback((step: number): boolean => {
    const stepErrors = validateStep(step);
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  }, [validateStep]);

  const goNext = useCallback(() => {
    if (validateAndSetErrors(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 5));
    } else {
      toast({ title: "يرجى إكمال الحقول المطلوبة", description: "هناك حقول إلزامية غير مكتملة في هذه الخطوة", variant: "destructive" });
    }
  }, [currentStep, validateAndSetErrors, toast]);

  const goPrev = useCallback(() => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  }, []);

  // ─── Image Upload ───────────────────────────────────────────────────────
  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    Array.from(files).forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        toast({ title: "الحجم كبير", description: "الحد الأقصى 5 ميجابايت", variant: "destructive" });
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        setForm(prev => ({
          ...prev,
          images: [...prev.images, { data: base64, preview: base64, isPrimary: prev.images.length === 0 }],
        }));
      };
      reader.readAsDataURL(file);
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [toast]);

  const removeImage = useCallback((index: number) => {
    setForm(prev => {
      const images = prev.images.filter((_, i) => i !== index);
      if (images.length > 0 && !images.some(img => img.isPrimary)) {
        images[0].isPrimary = true;
      }
      return { ...prev, images };
    });
  }, []);

  const setPrimaryImage = useCallback((index: number) => {
    setForm(prev => ({
      ...prev,
      images: prev.images.map((img, i) => ({ ...img, isPrimary: i === index })),
    }));
  }, []);

  // ─── Package Management ─────────────────────────────────────────────────
  const addPackage = useCallback(() => {
    const newPkg: PricingPackage = {
      id: Date.now().toString(),
      name: "", description: "", price: 0, originalPrice: 0,
      features: [], isPopular: false, displayOrder: form.packages.length,
    };
    updateForm({ packages: [...form.packages, newPkg] });
  }, [form.packages, updateForm]);

  const updatePackage = useCallback((id: string, updates: Partial<PricingPackage>) => {
    updateForm({
      packages: form.packages.map(p => p.id === id ? { ...p, ...updates } : p),
    });
  }, [form.packages, updateForm]);

  const removePackage = useCallback((id: string) => {
    updateForm({ packages: form.packages.filter(p => p.id !== id) });
  }, [form.packages, updateForm]);

  // ─── Addon Management ───────────────────────────────────────────────────
  const addAddon = useCallback(() => {
    const newAddon: Addon = {
      id: Date.now().toString(),
      name: "", nameAr: "", description: "",
      pricingType: "flat", price: 0, minQty: 0, maxQty: 100,
      isRequired: false, displayOrder: form.addons.length,
    };
    updateForm({ addons: [...form.addons, newAddon] });
  }, [form.addons, updateForm]);

  const updateAddon = useCallback((id: string, updates: Partial<Addon>) => {
    updateForm({
      addons: form.addons.map(a => a.id === id ? { ...a, ...updates } : a),
    });
  }, [form.addons, updateForm]);

  const removeAddon = useCallback((id: string) => {
    updateForm({ addons: form.addons.filter(a => a.id !== id) });
  }, [form.addons, updateForm]);

  // ─── Cancellation Rules ─────────────────────────────────────────────────
  const addCancellationRule = useCallback(() => {
    updateForm({
      cancellationRules: [...form.cancellationRules, { daysBeforeEvent: 0, refundPercentage: 0 }],
    });
  }, [form.cancellationRules, updateForm]);

  const updateCancellationRule = useCallback((index: number, updates: Partial<CancellationRule>) => {
    updateForm({
      cancellationRules: form.cancellationRules.map((r, i) => i === index ? { ...r, ...updates } : r),
    });
  }, [form.cancellationRules, updateForm]);

  const removeCancellationRule = useCallback((index: number) => {
    updateForm({ cancellationRules: form.cancellationRules.filter((_, i) => i !== index) });
  }, [form.cancellationRules, updateForm]);

  // ─── Submit ─────────────────────────────────────────────────────────────
  const handleSubmit = useCallback(() => {
    // جمع كل الأخطاء من جميع الخطوات
    const allErrors: Record<string, string> = {};
    const step1Errors = validateStep(1);
    const step2Errors = validateStep(2);
    Object.assign(allErrors, step1Errors, step2Errors);
    
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      // الانتقال لأول خطوة بها أخطاء
      if (Object.keys(step1Errors).length > 0) {
        setCurrentStep(1);
        toast({ title: "يرجى إكمال تعريف الخدمة", description: Object.values(step1Errors).join(" | "), variant: "destructive" });
      } else if (Object.keys(step2Errors).length > 0) {
        setCurrentStep(2);
        toast({ title: "يرجى إكمال التسعير", description: Object.values(step2Errors).join(" | "), variant: "destructive" });
      }
      return;
    }
    
    console.log('[ServiceWizard] Submitting service...', { title: form.title, categoryId: form.categoryId, pricePerDay: form.pricePerDay });

    createMutation.mutate({
      title: form.title,
      titleEn: form.titleEn || undefined,
      description: form.description,
      categoryId: form.categoryId,
      serviceTypeId: form.serviceTypeId || undefined,
      images: form.images.map(img => ({ data: img.data, isPrimary: img.isPrimary })),
      pricePerDay: form.pricePerDay,
      pricePerHour: form.pricePerHour || undefined,
      deposit: form.deposit || undefined,
      depositPercentage: form.depositPercentage || undefined,
      packages: form.packages.filter(p => p.name).map(p => ({
        name: p.name, description: p.description || undefined,
        price: p.price, originalPrice: p.originalPrice || undefined,
        features: p.features, isPopular: p.isPopular, displayOrder: p.displayOrder,
      })),
      addons: form.addons.filter(a => a.name).map(a => ({
        name: a.name, nameAr: a.nameAr || undefined, description: a.description || undefined,
        pricingType: a.pricingType, price: a.price,
        minQty: a.minQty, maxQty: a.maxQty,
        isRequired: a.isRequired, displayOrder: a.displayOrder,
      })),
      availability: {
        availabilityType: form.availabilityType,
        weekDays: form.availabilityType === "specific_days" ? form.weekDays : undefined,
        startDate: form.availabilityType === "date_range" ? form.startDate : undefined,
        endDate: form.availabilityType === "date_range" ? form.endDate : undefined,
        startTime: form.startTime || undefined,
        endTime: form.endTime || undefined,
        minAdvanceBooking: form.minAdvanceBooking,
        maxAdvanceBooking: form.maxAdvanceBooking,
      },
      allowDailyBooking: form.allowDailyBooking,
      allowHourlyBooking: form.allowHourlyBooking,
      allowMultipleDays: form.allowMultipleDays,
      minHours: form.minHours,
      capacity: form.capacity || undefined,
      cancellationPolicy: form.cancellationRules.length > 0 ? {
        name: form.cancellationPolicyName,
        rules: form.cancellationRules,
        isDefault: true,
      } : undefined,
      requiresDeposit: form.requiresDeposit,
      termsAndConditions: form.termsAndConditions || undefined,
      specialRequirements: form.specialRequirements || undefined,
      location: form.location || undefined,
      city: form.city || undefined,
    });
  }, [form, createMutation, validateStep, toast, setCurrentStep]);

  // ─── Loading State ──────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" dir="rtl">
        <div className="flex flex-col items-center gap-4">
          <div className="flex gap-2">
            {[0, 150, 300].map(delay => (
              <div key={delay} className="w-2.5 h-2.5 rounded-full bg-[var(--nasaq-primary)] animate-bounce" style={{ animationDelay: `${delay}ms` }} />
            ))}
          </div>
          <p className="text-sm text-[var(--nasaq-text-secondary)]">جاري تحميل بيانات الخدمة...</p>
        </div>
      </div>
    );
  }

  const categories = wizardData?.categories || [];
  const serviceTypesData = wizardData?.serviceTypes || [];
  const facility = wizardData?.facility;

  // ─── Step Progress Bar ──────────────────────────────────────────────────
  const progressPercentage = ((currentStep - 1) / (STEPS.length - 1)) * 100;

  return (
    <div className="min-h-screen nasaq-bg-surface pb-24" dir="rtl">
      {/* ─── Header ──────────────────────────────────────────────────────── */}
      <div className="sticky top-0 z-30 nasaq-card-premium border-b border-[var(--nasaq-border)]">
        <div className="max-w-5xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate("/nasaq/services")}
                className="w-8 h-8 rounded-lg nasaq-bg-surface-alt flex items-center justify-center hover:bg-[var(--nasaq-primary)]/10 transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-[var(--nasaq-text-secondary)]" />
              </button>
              <div>
                <h1 className="text-base font-bold text-[var(--nasaq-text-primary)]">إضافة خدمة جديدة</h1>
                <p className="text-xs text-[var(--nasaq-text-secondary)]">
                  {facility?.name || "المنشأة"} — الخطوة {currentStep} من {STEPS.length}
                </p>
              </div>
            </div>
            <Badge variant="outline" className="text-xs border-[var(--nasaq-primary)]/30 text-[var(--nasaq-primary)]">
              <Sparkles className="w-3 h-3 ml-1" />
              مسودة
            </Badge>
          </div>

          {/* Steps Navigation */}
          <div className="flex items-center gap-1">
            {STEPS.map((step, i) => {
              const isActive = step.id === currentStep;
              const isCompleted = step.id < currentStep;
              const Icon = step.icon;
              return (
                <button
                  key={step.id}
                  onClick={() => {
                    if (step.id < currentStep || (step.id === currentStep + 1 && validateAndSetErrors(currentStep))) {
                      setCurrentStep(step.id);
                    }
                  }}
                  className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-300 ${
                    isActive
                      ? "bg-[var(--nasaq-primary)] text-white shadow-md"
                      : isCompleted
                      ? "bg-[var(--nasaq-primary)]/10 text-[var(--nasaq-primary)]"
                      : "nasaq-bg-surface-alt text-[var(--nasaq-text-secondary)]"
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isCompleted ? "bg-[var(--nasaq-primary)] text-white" : ""
                  }`}>
                    {isCompleted ? <Check className="w-3 h-3" /> : <Icon className="w-3 h-3" />}
                  </div>
                  <span className="hidden sm:inline truncate">{step.title}</span>
                </button>
              );
            })}
          </div>

          {/* Progress Bar */}
          <div className="mt-2 h-1 rounded-full nasaq-bg-surface-alt overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-l from-[var(--nasaq-primary)] to-[var(--nasaq-accent)] transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* ─── Content ─────────────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
        {currentStep === 1 && (
          <Step1_Definition
            form={form} updateForm={updateForm} errors={errors}
            categories={categories} serviceTypes={serviceTypesData}
            images={form.images} onImageUpload={handleImageUpload}
            onRemoveImage={removeImage} onSetPrimary={setPrimaryImage}
            fileInputRef={fileInputRef}
          />
        )}
        {currentStep === 2 && (
          <Step2_Pricing
            form={form} updateForm={updateForm} errors={errors}
            packages={form.packages} addons={form.addons}
            onAddPackage={addPackage} onUpdatePackage={updatePackage} onRemovePackage={removePackage}
            onAddAddon={addAddon} onUpdateAddon={updateAddon} onRemoveAddon={removeAddon}
          />
        )}
        {currentStep === 3 && (
          <Step3_Availability form={form} updateForm={updateForm} />
        )}
        {currentStep === 4 && (
          <Step4_Policies
            form={form} updateForm={updateForm}
            onAddRule={addCancellationRule} onUpdateRule={updateCancellationRule} onRemoveRule={removeCancellationRule}
          />
        )}
        {currentStep === 5 && (
          <Step5_Review form={form} categories={categories} />
        )}
      </div>

      {/* ─── Footer Navigation ───────────────────────────────────────────── */}
      <div className="fixed bottom-0 inset-x-0 z-30 nasaq-card-premium border-t border-[var(--nasaq-border)]">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Button
            variant="outline"
            onClick={goPrev}
            disabled={currentStep === 1}
            className="rounded-xl gap-2 border-[var(--nasaq-border)] text-[var(--nasaq-text-secondary)]"
          >
            <ChevronRight className="w-4 h-4" />
            السابق
          </Button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--nasaq-text-secondary)]">
              {currentStep} / {STEPS.length}
            </span>
          </div>

          {currentStep < 5 ? (
            <Button
              onClick={goNext}
              className="rounded-xl gap-2 bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-hover)] text-white"
            >
              التالي
              <ChevronLeft className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending}
              className="rounded-xl gap-2 bg-gradient-to-l from-[var(--nasaq-primary)] to-[var(--nasaq-accent)] hover:opacity-90 text-white shadow-lg"
            >
              {createMutation.isPending ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> جاري الحفظ...</>
              ) : (
                <><Check className="w-4 h-4" /> نشر الخدمة</>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Step 1: تعريف الخدمة
// ═══════════════════════════════════════════════════════════════════════════════

function Step1_Definition({ form, updateForm, errors, categories, serviceTypes, images, onImageUpload, onRemoveImage, onSetPrimary, fileInputRef }: any) {
  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-left-4 duration-300">
      {/* المعلومات الأساسية */}
      <SectionCard title="المعلومات الأساسية" desc="اسم ووصف الخدمة" icon={FileText}>
        <div className="space-y-4">
          <FormField label="اسم الخدمة" required error={errors.title}>
            <StyledInput
              placeholder="مثال: تصوير فوتوغرافي احترافي"
              value={form.title}
              onChange={e => updateForm({ title: e.target.value })}
            />
          </FormField>

          <FormField label="اسم الخدمة بالإنجليزية" hint="اختياري - يظهر في البحث">
            <StyledInput
              placeholder="e.g. Professional Photography"
              value={form.titleEn}
              onChange={e => updateForm({ titleEn: e.target.value })}
              dir="ltr"
            />
          </FormField>

          <FormField label="وصف الخدمة" required error={errors.description}>
            <StyledTextarea
              placeholder="اكتب وصفاً تفصيلياً للخدمة يشمل ما تقدمه وما يميزها..."
              value={form.description}
              onChange={e => updateForm({ description: e.target.value })}
              rows={4}
            />
            <div className="flex justify-end mt-1">
              <span className={`text-xs ${form.description.length < 10 ? "text-red-400" : "text-[var(--nasaq-text-secondary)]"}`}>
                {form.description.length} حرف
              </span>
            </div>
          </FormField>
        </div>
      </SectionCard>

      {/* التصنيف */}
      <SectionCard title="التصنيف" desc="اختر التصنيف المناسب لخدمتك" icon={Package}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="التصنيف الرئيسي" required error={errors.categoryId}>
            <Select
              value={form.categoryId ? String(form.categoryId) : ""}
              onValueChange={v => updateForm({ categoryId: Number(v) })}
            >
              <SelectTrigger className="nasaq-input-premium h-10 rounded-xl">
                <SelectValue placeholder="اختر التصنيف" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat: any) => (
                  <SelectItem key={cat.id} value={String(cat.id)}>
                    {cat.icon && <span className="ml-2">{cat.icon}</span>}
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="نوع الخدمة" hint="اختياري - لتصنيف أدق">
            <Select
              value={form.serviceTypeId ? String(form.serviceTypeId) : ""}
              onValueChange={v => updateForm({ serviceTypeId: Number(v) })}
            >
              <SelectTrigger className="nasaq-input-premium h-10 rounded-xl">
                <SelectValue placeholder="اختر النوع" />
              </SelectTrigger>
              <SelectContent>
                {serviceTypes.map((st: any) => (
                  <SelectItem key={st.id} value={String(st.id)}>{st.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        </div>
      </SectionCard>

      {/* الصور */}
      <SectionCard title="صور الخدمة" desc="أضف صوراً عالية الجودة (الحد الأقصى 5 ميجابايت لكل صورة)" icon={ImageIcon}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={onImageUpload}
          className="hidden"
        />
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {images.map((img: WizardImage, i: number) => (
            <div key={i} className="relative group aspect-square rounded-xl overflow-hidden border-2 border-[var(--nasaq-border)] hover:border-[var(--nasaq-primary)] transition-colors">
              <img src={img.preview} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button
                  onClick={() => onSetPrimary(i)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                    img.isPrimary ? "bg-[var(--nasaq-primary)] text-white" : "bg-white/80 text-gray-700 hover:bg-white"
                  }`}
                >
                  <Star className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onRemoveImage(i)}
                  className="w-8 h-8 rounded-full bg-red-500/80 text-white flex items-center justify-center hover:bg-red-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              {img.isPrimary && (
                <div className="absolute top-1.5 right-1.5">
                  <Badge className="bg-[var(--nasaq-primary)] text-white text-[10px] px-1.5 py-0">رئيسية</Badge>
                </div>
              )}
            </div>
          ))}

          {/* Upload Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="aspect-square rounded-xl border-2 border-dashed border-[var(--nasaq-border)] hover:border-[var(--nasaq-primary)] flex flex-col items-center justify-center gap-2 transition-colors nasaq-bg-surface-alt"
          >
            <Upload className="w-6 h-6 text-[var(--nasaq-text-secondary)]" />
            <span className="text-xs text-[var(--nasaq-text-secondary)]">إضافة صورة</span>
          </button>
        </div>
      </SectionCard>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Step 2: التسعير والباقات
// ═══════════════════════════════════════════════════════════════════════════════

function Step2_Pricing({ form, updateForm, errors, packages, addons, onAddPackage, onUpdatePackage, onRemovePackage, onAddAddon, onUpdateAddon, onRemoveAddon }: any) {
  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-left-4 duration-300">
      {/* السعر الأساسي */}
      <SectionCard title="السعر الأساسي" desc="حدد سعر الخدمة الأساسي" icon={DollarSign}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField label="السعر لليوم (ر.س)" required error={errors.pricePerDay}>
            <StyledInput
              type="number"
              placeholder="0.00"
              value={form.pricePerDay || ""}
              onChange={e => updateForm({ pricePerDay: Number(e.target.value) })}
              min={0}
            />
          </FormField>

          <FormField label="السعر بالساعة (ر.س)" hint="اختياري">
            <StyledInput
              type="number"
              placeholder="0.00"
              value={form.pricePerHour || ""}
              onChange={e => updateForm({ pricePerHour: Number(e.target.value) })}
              min={0}
            />
          </FormField>

          <FormField label="العربون (ر.س)" hint="اختياري">
            <StyledInput
              type="number"
              placeholder="0.00"
              value={form.deposit || ""}
              onChange={e => updateForm({ deposit: Number(e.target.value) })}
              min={0}
            />
          </FormField>
        </div>
      </SectionCard>

      {/* الباقات */}
      <SectionCard title="باقات التسعير" desc="أضف باقات مختلفة لخدمتك (اختياري)" icon={Package}>
        <div className="space-y-4">
          {packages.map((pkg: PricingPackage, i: number) => (
            <div key={pkg.id} className="nasaq-bg-surface-alt rounded-xl p-4 space-y-3 border border-[var(--nasaq-border)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--nasaq-text-secondary)]">باقة {i + 1}</span>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1.5 text-xs text-[var(--nasaq-text-secondary)]">
                    <Switch
                      checked={pkg.isPopular}
                      onCheckedChange={v => onUpdatePackage(pkg.id, { isPopular: v })}
                      className="scale-75"
                    />
                    الأكثر طلباً
                  </label>
                  <button onClick={() => onRemovePackage(pkg.id)} className="text-red-400 hover:text-red-500">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <StyledInput
                  placeholder="اسم الباقة"
                  value={pkg.name}
                  onChange={e => onUpdatePackage(pkg.id, { name: e.target.value })}
                />
                <StyledInput
                  type="number"
                  placeholder="السعر"
                  value={pkg.price || ""}
                  onChange={e => onUpdatePackage(pkg.id, { price: Number(e.target.value) })}
                />
                <StyledInput
                  type="number"
                  placeholder="السعر الأصلي (قبل الخصم)"
                  value={pkg.originalPrice || ""}
                  onChange={e => onUpdatePackage(pkg.id, { originalPrice: Number(e.target.value) })}
                />
              </div>
              <StyledInput
                placeholder="الوصف"
                value={pkg.description}
                onChange={e => onUpdatePackage(pkg.id, { description: e.target.value })}
              />
              <div>
                <label className="text-xs text-[var(--nasaq-text-secondary)] mb-1 block">المميزات (اكتب ميزة واضغط Enter)</label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {pkg.features.map((f: string, fi: number) => (
                    <Badge key={fi} variant="secondary" className="gap-1 text-xs bg-[var(--nasaq-primary)]/10 text-[var(--nasaq-primary)]">
                      {f}
                      <button onClick={() => onUpdatePackage(pkg.id, { features: pkg.features.filter((_: any, j: number) => j !== fi) })}>
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <StyledInput
                  placeholder="أضف ميزة..."
                  onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const val = (e.target as HTMLInputElement).value.trim();
                      if (val) {
                        onUpdatePackage(pkg.id, { features: [...pkg.features, val] });
                        (e.target as HTMLInputElement).value = "";
                      }
                    }
                  }}
                />
              </div>
            </div>
          ))}
          <Button variant="outline" onClick={onAddPackage} className="w-full rounded-xl border-dashed border-[var(--nasaq-border)] text-[var(--nasaq-text-secondary)] hover:text-[var(--nasaq-primary)] hover:border-[var(--nasaq-primary)]">
            <Plus className="w-4 h-4 ml-2" />
            إضافة باقة
          </Button>
        </div>
      </SectionCard>

      {/* الإضافات */}
      <SectionCard title="الإضافات الاختيارية" desc="خدمات إضافية يمكن للعميل اختيارها" icon={Plus}>
        <div className="space-y-4">
          {addons.map((addon: Addon, i: number) => (
            <div key={addon.id} className="nasaq-bg-surface-alt rounded-xl p-4 space-y-3 border border-[var(--nasaq-border)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--nasaq-text-secondary)]">إضافة {i + 1}</span>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1.5 text-xs text-[var(--nasaq-text-secondary)]">
                    <Switch
                      checked={addon.isRequired}
                      onCheckedChange={v => onUpdateAddon(addon.id, { isRequired: v })}
                      className="scale-75"
                    />
                    إلزامية
                  </label>
                  <button onClick={() => onRemoveAddon(addon.id)} className="text-red-400 hover:text-red-500">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <StyledInput
                  placeholder="اسم الإضافة"
                  value={addon.name}
                  onChange={e => onUpdateAddon(addon.id, { name: e.target.value })}
                />
                <StyledInput
                  type="number"
                  placeholder="السعر (ر.س)"
                  value={addon.price || ""}
                  onChange={e => onUpdateAddon(addon.id, { price: Number(e.target.value) })}
                />
                <Select
                  value={addon.pricingType}
                  onValueChange={v => onUpdateAddon(addon.id, { pricingType: v })}
                >
                  <SelectTrigger className="nasaq-input-premium h-10 rounded-xl">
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
          ))}
          <Button variant="outline" onClick={onAddAddon} className="w-full rounded-xl border-dashed border-[var(--nasaq-border)] text-[var(--nasaq-text-secondary)] hover:text-[var(--nasaq-primary)] hover:border-[var(--nasaq-primary)]">
            <Plus className="w-4 h-4 ml-2" />
            إضافة خدمة إضافية
          </Button>
        </div>
      </SectionCard>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Step 3: التوفر والجدولة
// ═══════════════════════════════════════════════════════════════════════════════

function Step3_Availability({ form, updateForm }: { form: FormData; updateForm: (u: Partial<FormData>) => void }) {
  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-left-4 duration-300">
      {/* نوع التوفر */}
      <SectionCard title="نوع التوفر" desc="حدد متى تكون خدمتك متاحة" icon={Calendar}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          {[
            { value: "always", label: "متاح دائماً", desc: "كل الأيام" },
            { value: "specific_days", label: "أيام محددة", desc: "اختر الأيام" },
            { value: "date_range", label: "فترة محددة", desc: "من - إلى" },
            { value: "custom", label: "مخصص", desc: "إعداد خاص" },
          ].map(opt => (
            <button
              key={opt.value}
              onClick={() => updateForm({ availabilityType: opt.value as any })}
              className={`p-3 rounded-xl border-2 text-right transition-all ${
                form.availabilityType === opt.value
                  ? "border-[var(--nasaq-primary)] bg-[var(--nasaq-primary)]/5"
                  : "border-[var(--nasaq-border)] nasaq-bg-surface-alt hover:border-[var(--nasaq-primary)]/30"
              }`}
            >
              <p className="text-sm font-medium text-[var(--nasaq-text-primary)]">{opt.label}</p>
              <p className="text-xs text-[var(--nasaq-text-secondary)]">{opt.desc}</p>
            </button>
          ))}
        </div>

        {/* أيام الأسبوع */}
        {form.availabilityType === "specific_days" && (
          <div className="mt-4">
            <label className="text-sm font-medium text-[var(--nasaq-text-primary)] mb-2 block">اختر أيام العمل</label>
            <div className="flex flex-wrap gap-2">
              {WEEK_DAYS.map(day => {
                const isSelected = form.weekDays.includes(day.id);
                return (
                  <button
                    key={day.id}
                    onClick={() => {
                      const newDays = isSelected
                        ? form.weekDays.filter((d: number) => d !== day.id)
                        : [...form.weekDays, day.id];
                      updateForm({ weekDays: newDays });
                    }}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                      isSelected
                        ? "bg-[var(--nasaq-primary)] text-white"
                        : "nasaq-bg-surface-alt text-[var(--nasaq-text-secondary)] hover:bg-[var(--nasaq-primary)]/10"
                    }`}
                  >
                    {day.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* فترة محددة */}
        {form.availabilityType === "date_range" && (
          <div className="grid grid-cols-2 gap-4 mt-4">
            <FormField label="من تاريخ">
              <StyledInput type="date" value={form.startDate} onChange={e => updateForm({ startDate: e.target.value })} />
            </FormField>
            <FormField label="إلى تاريخ">
              <StyledInput type="date" value={form.endDate} onChange={e => updateForm({ endDate: e.target.value })} />
            </FormField>
          </div>
        )}

        {/* الأوقات */}
        <div className="grid grid-cols-2 gap-4 mt-4">
          <FormField label="وقت البداية">
            <StyledInput type="time" value={form.startTime} onChange={e => updateForm({ startTime: e.target.value })} />
          </FormField>
          <FormField label="وقت النهاية">
            <StyledInput type="time" value={form.endTime} onChange={e => updateForm({ endTime: e.target.value })} />
          </FormField>
        </div>
      </SectionCard>

      {/* إعدادات الحجز */}
      <SectionCard title="إعدادات الحجز" desc="تحكم في طريقة الحجز" icon={Clock}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-3 rounded-xl nasaq-bg-surface-alt">
              <div>
                <p className="text-sm font-medium text-[var(--nasaq-text-primary)]">حجز يومي</p>
                <p className="text-xs text-[var(--nasaq-text-secondary)]">السماح بالحجز لأيام كاملة</p>
              </div>
              <Switch checked={form.allowDailyBooking} onCheckedChange={v => updateForm({ allowDailyBooking: v })} />
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl nasaq-bg-surface-alt">
              <div>
                <p className="text-sm font-medium text-[var(--nasaq-text-primary)]">حجز بالساعة</p>
                <p className="text-xs text-[var(--nasaq-text-secondary)]">السماح بالحجز بالساعات</p>
              </div>
              <Switch checked={form.allowHourlyBooking} onCheckedChange={v => updateForm({ allowHourlyBooking: v })} />
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl nasaq-bg-surface-alt">
              <div>
                <p className="text-sm font-medium text-[var(--nasaq-text-primary)]">حجز متعدد الأيام</p>
                <p className="text-xs text-[var(--nasaq-text-secondary)]">السماح بحجز عدة أيام</p>
              </div>
              <Switch checked={form.allowMultipleDays} onCheckedChange={v => updateForm({ allowMultipleDays: v })} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField label="الحد الأدنى للحجز المسبق (أيام)">
              <StyledInput
                type="number"
                value={form.minAdvanceBooking}
                onChange={e => updateForm({ minAdvanceBooking: Number(e.target.value) })}
                min={0}
              />
            </FormField>
            <FormField label="الحد الأقصى للحجز المسبق (أيام)">
              <StyledInput
                type="number"
                value={form.maxAdvanceBooking}
                onChange={e => updateForm({ maxAdvanceBooking: Number(e.target.value) })}
                min={1}
              />
            </FormField>
            <FormField label="السعة القصوى (أشخاص)" hint="اتركه فارغاً إذا لا يوجد حد">
              <StyledInput
                type="number"
                value={form.capacity || ""}
                onChange={e => updateForm({ capacity: Number(e.target.value) })}
                min={0}
              />
            </FormField>
          </div>

          {form.allowHourlyBooking && (
            <FormField label="الحد الأدنى للساعات">
              <StyledInput
                type="number"
                value={form.minHours}
                onChange={e => updateForm({ minHours: Number(e.target.value) })}
                min={1}
              />
            </FormField>
          )}
        </div>
      </SectionCard>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Step 4: السياسات والشروط
// ═══════════════════════════════════════════════════════════════════════════════

function Step4_Policies({ form, updateForm, onAddRule, onUpdateRule, onRemoveRule }: any) {
  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-left-4 duration-300">
      {/* سياسة الإلغاء */}
      <SectionCard title="سياسة الإلغاء" desc="حدد قواعد الاسترداد عند الإلغاء" icon={Shield}>
        <div className="space-y-4">
          <FormField label="اسم السياسة">
            <StyledInput
              value={form.cancellationPolicyName}
              onChange={e => updateForm({ cancellationPolicyName: e.target.value })}
            />
          </FormField>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-[var(--nasaq-text-primary)]">قواعد الاسترداد</label>
              <Button variant="ghost" size="sm" onClick={onAddRule} className="text-xs text-[var(--nasaq-primary)]">
                <Plus className="w-3 h-3 ml-1" /> إضافة قاعدة
              </Button>
            </div>

            {form.cancellationRules.map((rule: CancellationRule, i: number) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl nasaq-bg-surface-alt">
                <div className="flex-1 grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-[var(--nasaq-text-secondary)] mb-1 block">قبل الحدث بـ (أيام)</label>
                    <StyledInput
                      type="number"
                      value={rule.daysBeforeEvent}
                      onChange={e => onUpdateRule(i, { daysBeforeEvent: Number(e.target.value) })}
                      min={0}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[var(--nasaq-text-secondary)] mb-1 block">نسبة الاسترداد %</label>
                    <StyledInput
                      type="number"
                      value={rule.refundPercentage}
                      onChange={e => onUpdateRule(i, { refundPercentage: Number(e.target.value) })}
                      min={0} max={100}
                    />
                  </div>
                </div>
                <button onClick={() => onRemoveRule(i)} className="text-red-400 hover:text-red-500 mt-5">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            {form.cancellationRules.length > 0 && (
              <div className="p-3 rounded-xl bg-[var(--nasaq-primary)]/5 border border-[var(--nasaq-primary)]/20">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-[var(--nasaq-primary)] mt-0.5 flex-shrink-0" />
                  <div className="text-xs text-[var(--nasaq-text-secondary)]">
                    <p className="font-medium text-[var(--nasaq-primary)] mb-1">ملخص السياسة:</p>
                    {form.cancellationRules
                      .sort((a: CancellationRule, b: CancellationRule) => b.daysBeforeEvent - a.daysBeforeEvent)
                      .map((r: CancellationRule, i: number) => (
                        <p key={i}>
                          {r.daysBeforeEvent > 0
                            ? `قبل ${r.daysBeforeEvent} يوم: استرداد ${r.refundPercentage}%`
                            : `أقل من يوم: استرداد ${r.refundPercentage}%`}
                        </p>
                      ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </SectionCard>

      {/* العربون */}
      <SectionCard title="إعدادات العربون" desc="هل تتطلب الخدمة عربوناً مسبقاً؟" icon={DollarSign}>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-xl nasaq-bg-surface-alt">
            <div>
              <p className="text-sm font-medium text-[var(--nasaq-text-primary)]">طلب عربون</p>
              <p className="text-xs text-[var(--nasaq-text-secondary)]">يجب على العميل دفع عربون لتأكيد الحجز</p>
            </div>
            <Switch checked={form.requiresDeposit} onCheckedChange={v => updateForm({ requiresDeposit: v })} />
          </div>

          {form.requiresDeposit && (
            <div className="grid grid-cols-2 gap-4">
              <FormField label="مبلغ العربون (ر.س)">
                <StyledInput
                  type="number"
                  value={form.deposit || ""}
                  onChange={e => updateForm({ deposit: Number(e.target.value) })}
                />
              </FormField>
              <FormField label="أو نسبة من السعر %">
                <StyledInput
                  type="number"
                  value={form.depositPercentage}
                  onChange={e => updateForm({ depositPercentage: Number(e.target.value) })}
                  min={0} max={100}
                />
              </FormField>
            </div>
          )}
        </div>
      </SectionCard>

      {/* الشروط */}
      <SectionCard title="الشروط والأحكام" desc="اختياري - أضف شروطاً خاصة بالخدمة" icon={FileText}>
        <div className="space-y-4">
          <FormField label="الشروط والأحكام">
            <StyledTextarea
              placeholder="اكتب الشروط والأحكام الخاصة بهذه الخدمة..."
              value={form.termsAndConditions}
              onChange={e => updateForm({ termsAndConditions: e.target.value })}
              rows={3}
            />
          </FormField>
          <FormField label="متطلبات خاصة" hint="مثل: يجب توفير مكان مناسب للتصوير">
            <StyledTextarea
              placeholder="أي متطلبات خاصة يجب على العميل توفيرها..."
              value={form.specialRequirements}
              onChange={e => updateForm({ specialRequirements: e.target.value })}
              rows={3}
            />
          </FormField>
        </div>
      </SectionCard>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Step 5: المراجعة والنشر
// ═══════════════════════════════════════════════════════════════════════════════

function Step5_Review({ form, categories }: { form: FormData; categories: any[] }) {
  const categoryName = categories.find((c: any) => c.id === form.categoryId)?.name || "غير محدد";

  const ReviewRow = ({ label, value, highlight }: { label: string; value: string | number; highlight?: boolean }) => (
    <div className="flex items-center justify-between py-2 border-b border-[var(--nasaq-border)]/50 last:border-0">
      <span className="text-sm text-[var(--nasaq-text-secondary)]">{label}</span>
      <span className={`text-sm font-medium ${highlight ? "text-[var(--nasaq-primary)]" : "text-[var(--nasaq-text-primary)]"}`}>
        {value || "—"}
      </span>
    </div>
  );

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-left-4 duration-300">
      {/* ملخص */}
      <div className="p-4 rounded-2xl bg-gradient-to-l from-[var(--nasaq-primary)]/10 to-[var(--nasaq-accent)]/10 border border-[var(--nasaq-primary)]/20">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--nasaq-primary)] flex items-center justify-center flex-shrink-0">
            <Eye className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[var(--nasaq-text-primary)]">مراجعة الخدمة</h3>
            <p className="text-xs text-[var(--nasaq-text-secondary)] mt-0.5">
              راجع جميع التفاصيل قبل النشر. يمكنك العودة لأي خطوة للتعديل.
            </p>
          </div>
        </div>
      </div>

      {/* تعريف الخدمة */}
      <SectionCard title="تعريف الخدمة" icon={FileText}>
        <ReviewRow label="اسم الخدمة" value={form.title} />
        {form.titleEn && <ReviewRow label="الاسم بالإنجليزية" value={form.titleEn} />}
        <ReviewRow label="التصنيف" value={categoryName} />
        <ReviewRow label="الصور" value={`${form.images.length} صورة`} />
        <div className="mt-3">
          <p className="text-xs text-[var(--nasaq-text-secondary)] mb-1">الوصف:</p>
          <p className="text-sm text-[var(--nasaq-text-primary)] bg-[var(--nasaq-surface-alt)] p-3 rounded-xl">
            {form.description || "—"}
          </p>
        </div>
      </SectionCard>

      {/* التسعير */}
      <SectionCard title="التسعير" icon={DollarSign}>
        <ReviewRow label="السعر لليوم" value={`${form.pricePerDay} ر.س`} highlight />
        {form.pricePerHour > 0 && <ReviewRow label="السعر بالساعة" value={`${form.pricePerHour} ر.س`} />}
        {form.deposit > 0 && <ReviewRow label="العربون" value={`${form.deposit} ر.س`} />}
        <ReviewRow label="عدد الباقات" value={form.packages.filter((p: PricingPackage) => p.name).length} />
        <ReviewRow label="عدد الإضافات" value={form.addons.filter((a: Addon) => a.name).length} />
      </SectionCard>

      {/* التوفر */}
      <SectionCard title="التوفر" icon={Calendar}>
        <ReviewRow label="نوع التوفر" value={
          form.availabilityType === "always" ? "متاح دائماً" :
          form.availabilityType === "specific_days" ? "أيام محددة" :
          form.availabilityType === "date_range" ? "فترة محددة" : "مخصص"
        } />
        {form.startTime && <ReviewRow label="الأوقات" value={`${form.startTime} - ${form.endTime}`} />}
        <ReviewRow label="حجز يومي" value={form.allowDailyBooking ? "نعم" : "لا"} />
        <ReviewRow label="حجز بالساعة" value={form.allowHourlyBooking ? "نعم" : "لا"} />
      </SectionCard>

      {/* السياسات */}
      <SectionCard title="السياسات" icon={Shield}>
        <ReviewRow label="يتطلب عربون" value={form.requiresDeposit ? "نعم" : "لا"} />
        <ReviewRow label="قواعد الإلغاء" value={`${form.cancellationRules.length} قاعدة`} />
        <ReviewRow label="الموقع" value={form.city || form.location || "غير محدد"} />
      </SectionCard>

      {/* تحذير */}
      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
        <div className="flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-amber-700">
            بعد النشر، ستكون الخدمة متاحة للعملاء فوراً. يمكنك تعديلها أو إيقافها في أي وقت من صفحة إدارة الخدمات.
          </p>
        </div>
      </div>
    </div>
  );
}
