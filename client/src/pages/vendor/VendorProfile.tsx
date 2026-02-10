/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نَسق - بروفايل المورد الاحترافي
 * Nasaq - Professional Vendor Profile
 * ═══════════════════════════════════════════════════════════════════════════════
 * تصميم احترافي شامل مع ثيم نسق البنفسجي
 */

import { useState, useEffect } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { 
  Building2, FileText, CreditCard, Link2, Receipt, Upload, Plus, Trash2,
  CheckCircle2, AlertCircle, Clock, ExternalLink, ChevronRight, ArrowLeft,
  User, Phone, Mail, Globe, MapPin, Shield, Camera, Edit3, Save, X,
  Briefcase, Hash, Calendar, Star, Award, TrendingUp, Eye, EyeOff,
  Lock, Bell, Smartphone, Wallet, Percent, Settings, HelpCircle,
  ChevronDown, ChevronUp, Check, AlertTriangle, Info, Sparkles
} from "lucide-react";
import { toArabicNumber } from "@/lib/arabicNumbers";

// ═══════════════════════════════════════════════════════════════════════════════
// الثوابت والبيانات
// ═══════════════════════════════════════════════════════════════════════════════

const BUSINESS_TYPES = [
  { value: "individual", label: "فرد / مستقل", icon: User },
  { value: "establishment", label: "مؤسسة فردية", icon: Briefcase },
  { value: "company", label: "شركة", icon: Building2 },
  { value: "nonprofit", label: "منظمة غير ربحية", icon: Award },
];

const SAUDI_BANKS = [
  { code: "RJHI", name: "مصرف الراجحي", nameEn: "Al Rajhi Bank", color: "var(--nasaq-primary)" },
  { code: "ALBI", name: "البنك الأهلي", nameEn: "SNB", color: "var(--nasaq-primary)" },
  { code: "SABB", name: "البنك السعودي البريطاني", nameEn: "SABB", color: "var(--nasaq-primary)" },
  { code: "RIBL", name: "بنك الرياض", nameEn: "Riyad Bank", color: "var(--nasaq-primary)" },
  { code: "ARNB", name: "البنك العربي الوطني", nameEn: "ANB", color: "var(--nasaq-primary)" },
  { code: "BSFR", name: "بنك البلاد", nameEn: "Bank Albilad", color: "var(--nasaq-primary)" },
  { code: "ALIN", name: "بنك الإنماء", nameEn: "Alinma Bank", color: "var(--nasaq-primary)" },
  { code: "BJAZ", name: "بنك الجزيرة", nameEn: "Bank AlJazira", color: "var(--nasaq-primary)" },
  { code: "SIBC", name: "البنك السعودي للاستثمار", nameEn: "SAIB", color: "var(--nasaq-primary)" },
  { code: "FRAB", name: "البنك الفرنسي", nameEn: "Banque Saudi Fransi", color: "var(--nasaq-primary)" },
];

const DOCUMENT_TYPES = [
  { value: "commercial_register", label: "السجل التجاري", icon: FileText, required: true },
  { value: "municipal_license", label: "رخصة البلدية", icon: Building2, required: false },
  { value: "vat_certificate", label: "شهادة ضريبة القيمة المضافة", icon: Receipt, required: true },
  { value: "national_id", label: "الهوية الوطنية", icon: User, required: true },
  { value: "freelance_certificate", label: "وثيقة العمل الحر", icon: Briefcase, required: false },
  { value: "insurance_certificate", label: "شهادة التأمين", icon: Shield, required: false },
];

const PROFILE_SECTIONS = [
  { id: "personal", label: "البيانات الشخصية", icon: User, color: "var(--nasaq-primary)" },
  { id: "business", label: "بيانات المنشأة", icon: Building2, color: "var(--nasaq-primary-dark)" },
  { id: "contact", label: "معلومات التواصل", icon: Phone, color: "var(--nasaq-danger)" },
  { id: "address", label: "العنوان", icon: MapPin, color: "var(--green-500)" },
  { id: "tax", label: "الضريبة", icon: Receipt, color: "var(--yellow-500)" },
  { id: "bank", label: "الحساب البنكي", icon: CreditCard, color: "var(--nasaq-primary)" },
  { id: "documents", label: "الوثائق", icon: FileText, color: "var(--red-500)" },
  { id: "security", label: "الأمان", icon: Shield, color: "var(--color-success-alt)" },
];

// ═══════════════════════════════════════════════════════════════════════════════
// المكون الرئيسي
// ═══════════════════════════════════════════════════════════════════════════════

export default function VendorProfile() {
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState("personal");
  const [isEditing, setIsEditing] = useState(false);
  
  // جلب البيانات
  const { data: profile, isLoading: profileLoading, refetch: refetchProfile } = trpc.vendorProfile.getProfile.useQuery();
  const { data: taxSettings, refetch: refetchTax } = trpc.vendorProfile.getTaxSettings.useQuery();
  const { data: bankAccounts, refetch: refetchBanks } = trpc.vendorProfile.getBankAccounts.useQuery();
  const { data: documents, refetch: refetchDocs } = trpc.vendorProfile.getDocuments.useQuery();
  const { data: myFacilities } = trpc.facilities.getMyFacilities.useQuery();

  // حساب نسبة الاكتمال
  const calculateCompletion = () => {
    let score = 0;
    let total = 100;
    
    // البيانات الشخصية (15%)
    if (user?.name) score += 8;
    if (user?.phone) score += 7;
    
    // بيانات المنشأة (25%)
    if (profile?.businessNameAr) score += 10;
    if (profile?.businessType) score += 5;
    if (profile?.commercialRegNumber) score += 10;
    
    // معلومات التواصل (15%)
    if (profile?.businessPhone) score += 5;
    if (profile?.businessEmail) score += 5;
    if (profile?.businessWebsite) score += 5;
    
    // العنوان (10%)
    if (profile?.businessCity) score += 5;
    if (profile?.businessAddress) score += 5;
    
    // الضريبة (15%)
    if (taxSettings?.vatNumber) score += 15;
    
    // الحساب البنكي (10%)
    if (bankAccounts && bankAccounts.length > 0) score += 10;
    
    // الوثائق (10%)
    if (documents && documents.length >= 2) score += 10;
    else if (documents && documents.length === 1) score += 5;
    
    return Math.min(score, 100);
  };

  const completionPercentage = calculateCompletion();
  const facilities = myFacilities ? [...(myFacilities.owned || []), ...(myFacilities.employed || [])] : [];
  const currentFacility = facilities[0];

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[var(--nasaq-primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="nasaq-text-sec">جاري تحميل البروفايل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-32" dir="rtl">
      {/* ═══════════════════════════════════════════════════════════════════════
          Header - الهيدر
          ═══════════════════════════════════════════════════════════════════════ */}
      <header className="sticky top-0 z-40">
        <div 
          className="px-5 py-4"
          style={{ background: 'linear-gradient(to left, var(--nasaq-primary), var(--nasaq-primary-dark))' }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/nasaq/dashboard">
                <button className="w-10 h-10 rounded-xl nasaq-bg-surface/20 flex items-center justify-center backdrop-blur-sm hover:nasaq-bg-surface/30 transition-colors">
                  <ArrowLeft className="w-5 h-5 text-white" />
                </button>
              </Link>
              <div>
                <h1 className="font-bold text-white text-lg">البروفايل</h1>
                <p className="text-sm text-white/80">إدارة بياناتك الشخصية والمنشأة</p>
              </div>
            </div>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                isEditing 
                  ? 'nasaq-bg-surface text-[var(--nasaq-primary)]' 
                  : 'nasaq-bg-surface/20 text-white hover:nasaq-bg-surface/30'
              }`}
            >
              {isEditing ? (
                <span className="flex items-center gap-2">
                  <X className="w-4 h-4" />
                  إلغاء
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Edit3 className="w-4 h-4" />
                  تعديل
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════════════════
          Profile Card - بطاقة البروفايل
          ═══════════════════════════════════════════════════════════════════════ */}
      <div className="px-5 -mt-4">
        <div className="nasaq-bg-surface rounded-2xl shadow-lg overflow-hidden">
          {/* صورة الغلاف */}
          <div 
            className="h-24 relative"
            style={{ background: 'linear-gradient(135deg, var(--nasaq-primary) 0%, var(--nasaq-primary-dark) 50%, var(--nasaq-danger) 100%)' }}
          >
            <div className="absolute inset-0 bg-[url('/pattern.svg')] opacity-10" />
          </div>
          
          {/* معلومات المستخدم */}
          <div className="px-5 pb-5 -mt-12 relative">
            {/* صورة البروفايل */}
            <div className="relative inline-block">
              <div className="w-24 h-24 rounded-2xl nasaq-bg-surface shadow-lg flex items-center justify-center border-4 border-white overflow-hidden">
                {currentFacility?.logo ? (
                  <img src={currentFacility.logo} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div 
                    className="w-full h-full flex items-center justify-center text-2xl font-bold text-white"
                    style={{ background: 'linear-gradient(135deg, var(--nasaq-primary), var(--nasaq-primary-dark))' }}
                  >
                    {(currentFacility?.name || user?.name || 'م').charAt(0)}
                  </div>
                )}
              </div>
              {isEditing && (
                <button className="absolute -bottom-1 -left-1 w-8 h-8 rounded-full bg-[var(--nasaq-primary)] text-white flex items-center justify-center shadow-lg hover:bg-[var(--nasaq-primary-dark)] transition-colors">
                  <Camera className="w-4 h-4" />
                </button>
              )}
            </div>
            
            {/* الاسم والمعلومات */}
            <div className="mt-3">
              <h2 className="text-xl font-bold nasaq-text-primary">
                {currentFacility?.name || user?.name || 'اسم المنشأة'}
              </h2>
              <p className="nasaq-text-sec text-sm mt-1">
                {profile?.businessType ? BUSINESS_TYPES.find(t => t.value === profile.businessType)?.label : 'نوع المنشأة'}
              </p>
              
              {/* شارات */}
              <div className="flex flex-wrap gap-2 mt-3">
                {taxSettings?.vatNumber && (
                  <Badge className="bg-[var(--green-500)]/10 text-[var(--green-500)] border-0">
                    <CheckCircle2 className="w-3 h-3 ml-1" />
                    مسجل في الضريبة
                  </Badge>
                )}
                {bankAccounts && bankAccounts.length > 0 && (
                  <Badge className="bg-[var(--nasaq-primary)]/10 text-[var(--nasaq-primary)] border-0">
                    <CreditCard className="w-3 h-3 ml-1" />
                    حساب بنكي مفعل
                  </Badge>
                )}
                {documents && documents.length >= 2 && (
                  <Badge className="bg-[var(--nasaq-primary)]/10 text-[var(--nasaq-primary)] border-0">
                    <FileText className="w-3 h-3 ml-1" />
                    وثائق مكتملة
                  </Badge>
                )}
              </div>
            </div>
            
            {/* شريط الاكتمال */}
            <div className="mt-4 p-4 rounded-xl bg-[var(--nasaq-primary-lighter)] border border-[var(--nasaq-bg-light)]/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium nasaq-text-primary">اكتمال البروفايل</span>
                <span className="text-sm font-bold text-[var(--nasaq-primary)]">{toArabicNumber(completionPercentage)}٪</span>
              </div>
              <div className="h-2 bg-[var(--nasaq-bg-light)]/50 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-500"
                  style={{ 
                    width: `${completionPercentage}%`,
                    background: completionPercentage === 100 
                      ? 'linear-gradient(to left, var(--nasaq-success), var(--color-success-dark))' 
                      : 'linear-gradient(to left, var(--nasaq-primary), var(--nasaq-primary-dark))'
                  }}
                />
              </div>
              {completionPercentage < 100 && (
                <p className="text-xs nasaq-text-sec mt-2 flex items-center gap-1">
                  <Info className="w-3 h-3" />
                  أكمل بياناتك لزيادة ثقة العملاء وتفعيل جميع المميزات
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          Navigation - التنقل بين الأقسام
          ═══════════════════════════════════════════════════════════════════════ */}
      <div className="px-5 mt-5">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {PROFILE_SECTIONS.map((section) => {
            const Icon = section.icon;
            const isActive = activeSection === section.id;
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl whitespace-nowrap transition-all ${
                  isActive 
                    ? 'nasaq-bg-surface shadow-md border border-[var(--nasaq-bg-light)]' 
                    : 'nasaq-bg-surface/50 border border-transparent hover:nasaq-bg-surface hover:border-[var(--color-bg-subtle)]'
                }`}
              >
                <div 
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                    isActive ? '' : 'opacity-60'
                  }`}
                  style={{ background: isActive ? `${section.color}15` : "var(--nasaq-bg-light)" }}
                >
                  <Icon className="w-4 h-4" style={{ color: isActive ? section.color : "var(--nasaq-text-secondary)" }} />
                </div>
                <span className={`text-sm font-medium ${isActive ? 'nasaq-text-primary' : 'nasaq-text-sec'}`}>
                  {section.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          Content - المحتوى
          ═══════════════════════════════════════════════════════════════════════ */}
      <div className="px-5 mt-5">
        {activeSection === "personal" && (
          <PersonalSection user={user} isEditing={isEditing} />
        )}
        {activeSection === "business" && (
          <BusinessSection profile={profile} isEditing={isEditing} onRefetch={refetchProfile} />
        )}
        {activeSection === "contact" && (
          <ContactSection profile={profile} isEditing={isEditing} onRefetch={refetchProfile} />
        )}
        {activeSection === "address" && (
          <AddressSection profile={profile} isEditing={isEditing} onRefetch={refetchProfile} />
        )}
        {activeSection === "tax" && (
          <TaxSection settings={taxSettings} isEditing={isEditing} onRefetch={refetchTax} />
        )}
        {activeSection === "bank" && (
          <BankSection accounts={bankAccounts || []} isEditing={isEditing} onRefetch={refetchBanks} />
        )}
        {activeSection === "documents" && (
          <DocumentsSection documents={documents || []} isEditing={isEditing} onRefetch={refetchDocs} />
        )}
        {activeSection === "security" && (
          <SecuritySection user={user} isEditing={isEditing} />
        )}
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          Bottom Navigation
          ═══════════════════════════════════════════════════════════════════════ */}
</div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// قسم البيانات الشخصية
// ═══════════════════════════════════════════════════════════════════════════════

function PersonalSection({ user, isEditing }: { user: any; isEditing: boolean }) {
  return (
    <div className="space-y-4">
      <SectionCard 
        title="البيانات الشخصية" 
        description="معلوماتك الأساسية كمالك للمنشأة"
        icon={User}
        color="var(--nasaq-primary)"
      >
        <div className="space-y-4">
          <InfoRow 
            label="الاسم الكامل" 
            value={user?.name || 'غير محدد'} 
            icon={User}
            isEditing={isEditing}
          />
          <InfoRow 
            label="رقم الجوال" 
            value={user?.phone || 'غير محدد'} 
            icon={Phone}
            isEditing={isEditing}
            dir="ltr"
          />
          <InfoRow 
            label="البريد الإلكتروني" 
            value={user?.email || 'غير محدد'} 
            icon={Mail}
            isEditing={isEditing}
            dir="ltr"
          />
          <InfoRow 
            label="تاريخ الانضمام" 
            value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString('ar-SA') : 'غير محدد'} 
            icon={Calendar}
            readonly
          />
        </div>
      </SectionCard>
      
      <SectionCard 
        title="حالة الحساب" 
        description="معلومات التحقق والتفعيل"
        icon={Shield}
        color="var(--green-500)"
      >
        <div className="space-y-3">
          <StatusRow 
            label="تحقق رقم الجوال" 
            status={user?.phone ? 'verified' : 'pending'}
          />
          <StatusRow 
            label="تحقق البريد الإلكتروني" 
            status={user?.email ? 'verified' : 'pending'}
          />
          <StatusRow 
            label="حالة الحساب" 
            status="active"
          />
        </div>
      </SectionCard>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// قسم بيانات المنشأة
// ═══════════════════════════════════════════════════════════════════════════════

function BusinessSection({ profile, isEditing, onRefetch }: { profile: any; isEditing: boolean; onRefetch: () => void }) {
  const [formData, setFormData] = useState({
    businessNameAr: profile?.businessNameAr || "",
    businessNameEn: profile?.businessNameEn || "",
    businessType: profile?.businessType || "individual",
    commercialRegNumber: profile?.commercialRegNumber || "",
  });

  const upsertProfile = trpc.vendorProfile.upsertProfile.useMutation({
    onSuccess: () => {
      toast.success("تم حفظ بيانات المنشأة");
      onRefetch();
    },
    onError: (err) => toast.error(err.message),
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        businessNameAr: profile.businessNameAr || "",
        businessNameEn: profile.businessNameEn || "",
        businessType: profile.businessType || "individual",
        commercialRegNumber: profile.commercialRegNumber || "",
      });
    }
  }, [profile]);

  const handleSave = () => {
    upsertProfile.mutate(formData);
  };

  return (
    <div className="space-y-4">
      <SectionCard 
        title="بيانات المنشأة" 
        description="المعلومات الرسمية لمنشأتك"
        icon={Building2}
        color="var(--nasaq-primary-dark)"
        onSave={isEditing ? handleSave : undefined}
        isSaving={upsertProfile.isPending}
      >
        <div className="space-y-4">
          {isEditing ? (
            <>
              <div>
                <Label className="text-[var(--color-text-muted)] text-sm mb-2 block">اسم المنشأة (عربي) *</Label>
                <Input 
                  value={formData.businessNameAr}
                  onChange={(e) => setFormData({ ...formData, businessNameAr: e.target.value })}
                  placeholder="مثال: شركة الفعاليات المتميزة"
                  className="bg-background nasaq-border-default focus:border-[var(--nasaq-primary)] focus:ring-[var(--nasaq-primary)]/20"
                />
              </div>
              <div>
                <Label className="text-[var(--color-text-muted)] text-sm mb-2 block">اسم المنشأة (إنجليزي)</Label>
                <Input 
                  value={formData.businessNameEn}
                  onChange={(e) => setFormData({ ...formData, businessNameEn: e.target.value })}
                  placeholder="e.g. Premium Events Co."
                  dir="ltr"
                  className="bg-background nasaq-border-default focus:border-[var(--nasaq-primary)] focus:ring-[var(--nasaq-primary)]/20"
                />
              </div>
              <div>
                <Label className="text-[var(--color-text-muted)] text-sm mb-2 block">نوع المنشأة *</Label>
                <Select 
                  value={formData.businessType}
                  onValueChange={(value) => setFormData({ ...formData, businessType: value })}
                >
                  <SelectTrigger className="bg-background nasaq-border-default">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BUSINESS_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center gap-2">
                          <type.icon className="w-4 h-4" />
                          {type.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-[var(--color-text-muted)] text-sm mb-2 block">رقم السجل التجاري</Label>
                <Input 
                  value={formData.commercialRegNumber}
                  onChange={(e) => setFormData({ ...formData, commercialRegNumber: e.target.value })}
                  placeholder="1010XXXXXX"
                  dir="ltr"
                  className="bg-background nasaq-border-default focus:border-[var(--nasaq-primary)] focus:ring-[var(--nasaq-primary)]/20"
                />
              </div>
            </>
          ) : (
            <>
              <InfoRow 
                label="اسم المنشأة (عربي)" 
                value={profile?.businessNameAr || 'غير محدد'} 
                icon={Building2}
              />
              <InfoRow 
                label="اسم المنشأة (إنجليزي)" 
                value={profile?.businessNameEn || 'غير محدد'} 
                icon={Globe}
                dir="ltr"
              />
              <InfoRow 
                label="نوع المنشأة" 
                value={BUSINESS_TYPES.find(t => t.value === profile?.businessType)?.label || 'غير محدد'} 
                icon={Briefcase}
              />
              <InfoRow 
                label="رقم السجل التجاري" 
                value={profile?.commercialRegNumber || 'غير محدد'} 
                icon={Hash}
                dir="ltr"
              />
            </>
          )}
        </div>
      </SectionCard>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// قسم معلومات التواصل
// ═══════════════════════════════════════════════════════════════════════════════

function ContactSection({ profile, isEditing, onRefetch }: { profile: any; isEditing: boolean; onRefetch: () => void }) {
  const [formData, setFormData] = useState({
    businessPhone: profile?.businessPhone || "",
    businessEmail: profile?.businessEmail || "",
    businessWebsite: profile?.businessWebsite || "",
  });

  const upsertProfile = trpc.vendorProfile.upsertProfile.useMutation({
    onSuccess: () => {
      toast.success("تم حفظ معلومات التواصل");
      onRefetch();
    },
    onError: (err) => toast.error(err.message),
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        businessPhone: profile.businessPhone || "",
        businessEmail: profile.businessEmail || "",
        businessWebsite: profile.businessWebsite || "",
      });
    }
  }, [profile]);

  const handleSave = () => {
    // إرسال جميع الحقول المطلوبة مع الحفاظ على البيانات الموجودة
    upsertProfile.mutate({
      businessNameAr: profile?.businessNameAr || "منشأتي",
      businessType: profile?.businessType || "individual",
      ...formData,
    });
  };

  return (
    <SectionCard 
      title="معلومات التواصل" 
      description="طرق التواصل مع منشأتك"
      icon={Phone}
      color="var(--nasaq-danger)"
      onSave={isEditing ? handleSave : undefined}
      isSaving={upsertProfile.isPending}
    >
      <div className="space-y-4">
        {isEditing ? (
          <>
            <div>
              <Label className="text-[var(--color-text-muted)] text-sm mb-2 block">رقم الجوال / الهاتف</Label>
              <Input 
                value={formData.businessPhone}
                onChange={(e) => setFormData({ ...formData, businessPhone: e.target.value })}
                placeholder="05XXXXXXXX"
                dir="ltr"
                className="bg-background nasaq-border-default focus:border-[var(--nasaq-danger)] focus:ring-[var(--nasaq-danger)]/20"
              />
            </div>
            <div>
              <Label className="text-[var(--color-text-muted)] text-sm mb-2 block">البريد الإلكتروني</Label>
              <Input 
                type="email"
                value={formData.businessEmail}
                onChange={(e) => setFormData({ ...formData, businessEmail: e.target.value })}
                placeholder="info@example.com"
                dir="ltr"
                className="bg-background nasaq-border-default focus:border-[var(--nasaq-danger)] focus:ring-[var(--nasaq-danger)]/20"
              />
            </div>
            <div>
              <Label className="text-[var(--color-text-muted)] text-sm mb-2 block">الموقع الإلكتروني</Label>
              <Input 
                value={formData.businessWebsite}
                onChange={(e) => setFormData({ ...formData, businessWebsite: e.target.value })}
                placeholder="https://example.com"
                dir="ltr"
                className="bg-background nasaq-border-default focus:border-[var(--nasaq-danger)] focus:ring-[var(--nasaq-danger)]/20"
              />
            </div>
          </>
        ) : (
          <>
            <InfoRow 
              label="رقم الجوال / الهاتف" 
              value={profile?.businessPhone || 'غير محدد'} 
              icon={Phone}
              dir="ltr"
            />
            <InfoRow 
              label="البريد الإلكتروني" 
              value={profile?.businessEmail || 'غير محدد'} 
              icon={Mail}
              dir="ltr"
            />
            <InfoRow 
              label="الموقع الإلكتروني" 
              value={profile?.businessWebsite || 'غير محدد'} 
              icon={Globe}
              dir="ltr"
              isLink={!!profile?.businessWebsite}
            />
          </>
        )}
      </div>
    </SectionCard>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// قسم العنوان
// ═══════════════════════════════════════════════════════════════════════════════

function AddressSection({ profile, isEditing, onRefetch }: { profile: any; isEditing: boolean; onRefetch: () => void }) {
  const [formData, setFormData] = useState({
    businessNameAr: profile?.businessNameAr || "",
    businessType: profile?.businessType || "individual" as const,
    businessCity: profile?.businessCity || "",
    businessDistrict: profile?.businessDistrict || "",
    businessAddress: profile?.businessAddress || "",
    businessPostalCode: profile?.businessPostalCode || "",
  });

  const upsertProfile = trpc.vendorProfile.upsertProfile.useMutation({
    onSuccess: () => {
      toast.success("تم حفظ العنوان");
      onRefetch();
    },
    onError: (err) => toast.error(err.message),
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        businessNameAr: profile.businessNameAr || "",
        businessType: profile.businessType || "individual",
        businessCity: profile.businessCity || "",
        businessDistrict: profile.businessDistrict || "",
        businessAddress: profile.businessAddress || "",
        businessPostalCode: profile.businessPostalCode || "",
      });
    }
  }, [profile]);

  const handleSave = () => {
    upsertProfile.mutate(formData);
  };

  return (
    <SectionCard 
      title="العنوان" 
      description="موقع منشأتك"
      icon={MapPin}
      color="var(--green-500)"
      onSave={isEditing ? handleSave : undefined}
      isSaving={upsertProfile.isPending}
    >
      <div className="space-y-4">
        {isEditing ? (
          <>
            <div>
              <Label className="text-[var(--color-text-muted)] text-sm mb-2 block">المدينة</Label>
              <Input 
                value={formData.businessCity}
                onChange={(e) => setFormData({ ...formData, businessCity: e.target.value })}
                placeholder="الرياض"
                className="bg-background nasaq-border-default focus:border-[var(--green-500)] focus:ring-[var(--green-500)]/20"
              />
            </div>
            <div>
              <Label className="text-[var(--color-text-muted)] text-sm mb-2 block">الحي</Label>
              <Input 
                value={formData.businessDistrict}
                onChange={(e) => setFormData({ ...formData, businessDistrict: e.target.value })}
                placeholder="حي العليا"
                className="bg-background nasaq-border-default focus:border-[var(--green-500)] focus:ring-[var(--green-500)]/20"
              />
            </div>
            <div>
              <Label className="text-[var(--color-text-muted)] text-sm mb-2 block">العنوان التفصيلي</Label>
              <Textarea 
                value={formData.businessAddress}
                onChange={(e) => setFormData({ ...formData, businessAddress: e.target.value })}
                placeholder="شارع العليا، مبنى رقم 123"
                className="bg-background nasaq-border-default focus:border-[var(--green-500)] focus:ring-[var(--green-500)]/20"
              />
            </div>
            <div>
              <Label className="text-[var(--color-text-muted)] text-sm mb-2 block">الرمز البريدي</Label>
              <Input 
                value={formData.businessPostalCode}
                onChange={(e) => setFormData({ ...formData, businessPostalCode: e.target.value })}
                placeholder="12345"
                dir="ltr"
                className="bg-background nasaq-border-default focus:border-[var(--green-500)] focus:ring-[var(--green-500)]/20"
              />
            </div>
          </>
        ) : (
          <>
            <InfoRow label="المدينة" value={profile?.businessCity || 'غير محدد'} icon={MapPin} />
            <InfoRow label="الحي" value={profile?.businessDistrict || 'غير محدد'} icon={MapPin} />
            <InfoRow label="العنوان التفصيلي" value={profile?.businessAddress || 'غير محدد'} icon={MapPin} />
            <InfoRow label="الرمز البريدي" value={profile?.businessPostalCode || 'غير محدد'} icon={Hash} dir="ltr" />
          </>
        )}
      </div>
    </SectionCard>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// قسم الضريبة
// ═══════════════════════════════════════════════════════════════════════════════

function TaxSection({ settings, isEditing, onRefetch }: { settings: any; isEditing: boolean; onRefetch: () => void }) {
  const [formData, setFormData] = useState({
    isVatRegistered: settings?.isVatRegistered || false,
    vatNumber: settings?.vatNumber || "",
    vatRate: settings?.vatRate || 15,
    isVatExempt: settings?.isVatExempt || false,
  });

  const updateTaxSettings = trpc.vendorProfile.updateTaxSettings.useMutation({
    onSuccess: () => {
      toast.success("تم حفظ إعدادات الضريبة");
      onRefetch();
    },
    onError: (err) => toast.error(err.message),
  });

  useEffect(() => {
    if (settings) {
      setFormData({
        isVatRegistered: settings.isVatRegistered || false,
        vatNumber: settings.vatNumber || "",
        vatRate: settings.vatRate || 15,
        isVatExempt: settings.isVatExempt || false,
      });
    }
  }, [settings]);

  const handleSave = () => {
    updateTaxSettings.mutate(formData);
  };

  return (
    <SectionCard 
      title="إعدادات الضريبة" 
      description="بيانات ضريبة القيمة المضافة"
      icon={Receipt}
      color="var(--yellow-500)"
      onSave={isEditing ? handleSave : undefined}
      isSaving={updateTaxSettings.isPending}
    >
      <div className="space-y-4">
        {isEditing ? (
          <>
            <div>
              <Label className="text-[var(--color-text-muted)] text-sm mb-2 block">الرقم الضريبي</Label>
              <Input 
                value={formData.vatNumber}
                onChange={(e) => setFormData({ ...formData, vatNumber: e.target.value })}
                placeholder="300XXXXXXXXX003"
                dir="ltr"
                className="bg-background nasaq-border-default focus:border-[var(--yellow-500)] focus:ring-[var(--yellow-500)]/20"
              />
              <p className="text-xs nasaq-text-sec mt-1">الرقم الضريبي المكون من 15 رقم</p>
            </div>
            <div>
              <Label className="text-[var(--color-text-muted)] text-sm mb-2 block">نسبة الضريبة (%)</Label>
              <Input 
                type="number"
                value={formData.vatRate}
                onChange={(e) => setFormData({ ...formData, vatRate: Number(e.target.value) })}
                min={0}
                max={100}
                dir="ltr"
                className="bg-background nasaq-border-default focus:border-[var(--yellow-500)] focus:ring-[var(--yellow-500)]/20"
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-background">
              <div>
                <p className="font-medium nasaq-text-primary">معفى من الضريبة</p>
                <p className="text-xs nasaq-text-sec">تفعيل هذا الخيار إذا كانت منشأتك معفاة</p>
              </div>
              <Switch 
                checked={formData.isVatExempt}
                onCheckedChange={(checked) => setFormData({ ...formData, isVatExempt: checked })}
              />
            </div>
          </>
        ) : (
          <>
            <InfoRow 
              label="الرقم الضريبي" 
              value={settings?.vatNumber || 'غير مسجل'} 
              icon={Hash}
              dir="ltr"
            />
            <InfoRow 
              label="نسبة الضريبة" 
              value={settings?.vatRate ? `${settings.vatRate}%` : '15%'} 
              icon={Percent}
            />
            <InfoRow 
              label="حالة التسجيل" 
              value={settings?.vatNumber ? 'مسجل في الضريبة' : 'غير مسجل'} 
              icon={settings?.vatNumber ? CheckCircle2 : AlertCircle}
              valueColor={settings?.vatNumber ? "var(--green-500)" : "var(--yellow-500)"}
            />
          </>
        )}
      </div>
    </SectionCard>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// قسم الحساب البنكي
// ═══════════════════════════════════════════════════════════════════════════════

function BankSection({ accounts, isEditing, onRefetch }: { accounts: any[]; isEditing: boolean; onRefetch: () => void }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAccount, setNewAccount] = useState({
    bankName: "",
    bankCode: "",
    accountHolderName: "",
    iban: "",
    isPrimary: accounts.length === 0,
  });

  const addBankAccount = trpc.vendorProfile.addBankAccount.useMutation({
    onSuccess: () => {
      toast.success("تم إضافة الحساب البنكي");
      setShowAddForm(false);
      setNewAccount({ bankName: "", bankCode: "", accountHolderName: "", iban: "", isPrimary: false });
      onRefetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteBankAccount = trpc.vendorProfile.deleteBankAccount.useMutation({
    onSuccess: () => {
      toast.success("تم حذف الحساب البنكي");
      onRefetch();
    },
  });

  return (
    <div className="space-y-4">
      <SectionCard 
        title="الحسابات البنكية" 
        description="حسابات استقبال المدفوعات"
        icon={CreditCard}
        color="var(--nasaq-primary)"
      >
        {accounts.length === 0 ? (
          <div className="text-center py-5">
            <div className="w-16 h-14 rounded-2xl bg-[var(--nasaq-primary)]/10 flex items-center justify-center mx-auto mb-4">
              <CreditCard className="w-8 h-8 text-[var(--nasaq-primary)]" />
            </div>
            <h3 className="font-medium nasaq-text-primary mb-1">لا توجد حسابات بنكية</h3>
            <p className="text-sm nasaq-text-sec mb-4">أضف حسابك البنكي لاستقبال المدفوعات</p>
            {isEditing && (
              <Button 
                onClick={() => setShowAddForm(true)}
                className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]"
              >
                <Plus className="w-4 h-4 ml-2" />
                إضافة حساب بنكي
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {accounts.map((account) => {
              const bank = SAUDI_BANKS.find(b => b.code === account.bankCode);
              return (
                <div 
                  key={account.id}
                  className="flex items-center justify-between p-4 rounded-xl bg-background border border-[var(--color-bg-subtle)]"
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold"
                      style={{ background: bank?.color || "var(--nasaq-primary)" }}
                    >
                      {bank?.code?.substring(0, 2) || 'BK'}
                    </div>
                    <div>
                      <p className="font-medium nasaq-text-primary">{bank?.name || account.bankCode}</p>
                      <p className="text-sm nasaq-text-sec font-mono" dir="ltr">{account.iban}</p>
                      {account.isPrimary && (
                        <Badge className="mt-1 bg-[var(--nasaq-primary)]/10 text-[var(--nasaq-primary)] border-0">
                          الحساب الرئيسي
                        </Badge>
                      )}
                    </div>
                  </div>
                  {isEditing && (
                    <Button 
                      variant="ghost" 
                      size="icon"
                      className="text-[var(--nasaq-primary)] hover:text-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)]"
                      onClick={() => deleteBankAccount.mutate({ id: account.id })}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              );
            })}
            {isEditing && (
              <Button 
                variant="outline" 
                className="w-full mt-3 border-dashed"
                onClick={() => setShowAddForm(true)}
              >
                <Plus className="w-4 h-4 ml-2" />
                إضافة حساب آخر
              </Button>
            )}
          </div>
        )}
      </SectionCard>

      {/* نموذج إضافة حساب */}
      {showAddForm && (
        <SectionCard 
          title="إضافة حساب بنكي" 
          description="أدخل بيانات الحساب البنكي"
          icon={Plus}
          color="var(--nasaq-primary)"
        >
          <div className="space-y-4">
            <div>
              <Label className="text-[var(--color-text-muted)] text-sm mb-2 block">البنك *</Label>
              <Select 
                value={newAccount.bankCode}
                onValueChange={(value) => {
                  const bank = SAUDI_BANKS.find(b => b.code === value);
                  setNewAccount({ ...newAccount, bankCode: value, bankName: bank?.name || value });
                }}
              >
                <SelectTrigger className="bg-background nasaq-border-default">
                  <SelectValue placeholder="اختر البنك" />
                </SelectTrigger>
                <SelectContent>
                  {SAUDI_BANKS.map((bank) => (
                    <SelectItem key={bank.code} value={bank.code}>
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-6 h-6 rounded flex items-center justify-center text-white text-xs font-bold"
                          style={{ background: bank.color }}
                        >
                          {bank.code.substring(0, 2)}
                        </div>
                        {bank.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-[var(--color-text-muted)] text-sm mb-2 block">اسم صاحب الحساب *</Label>
              <Input 
                value={newAccount.accountHolderName}
                onChange={(e) => setNewAccount({ ...newAccount, accountHolderName: e.target.value })}
                placeholder="الاسم كما هو في البنك"
                className="bg-background nasaq-border-default"
              />
            </div>
            <div>
              <Label className="text-[var(--color-text-muted)] text-sm mb-2 block">رقم الآيبان (IBAN) *</Label>
              <Input 
                value={newAccount.iban}
                onChange={(e) => setNewAccount({ ...newAccount, iban: e.target.value.toUpperCase() })}
                placeholder="SA0000000000000000000000"
                dir="ltr"
                className="bg-background nasaq-border-default font-mono"
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-background">
              <div>
                <p className="font-medium nasaq-text-primary">حساب رئيسي</p>
                <p className="text-xs nasaq-text-sec">استخدم هذا الحساب لاستقبال المدفوعات</p>
              </div>
              <Switch 
                checked={newAccount.isPrimary}
                onCheckedChange={(checked) => setNewAccount({ ...newAccount, isPrimary: checked })}
              />
            </div>
            <div className="flex gap-3">
              <Button 
                className="flex-1 bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]"
                onClick={() => addBankAccount.mutate(newAccount)}
                disabled={addBankAccount.isPending || !newAccount.bankCode || !newAccount.iban}
              >
                {addBankAccount.isPending ? 'جاري الحفظ...' : 'حفظ الحساب'}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowAddForm(false)}
              >
                إلغاء
              </Button>
            </div>
          </div>
        </SectionCard>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// قسم الوثائق
// ═══════════════════════════════════════════════════════════════════════════════

function DocumentsSection({ documents, isEditing, onRefetch }: { documents: any[]; isEditing: boolean; onRefetch: () => void }) {
  return (
    <SectionCard 
      title="الوثائق والمستندات" 
      description="الوثائق الرسمية لمنشأتك"
      icon={FileText}
      color="var(--red-500)"
    >
      <div className="space-y-3">
        {DOCUMENT_TYPES.map((docType) => {
          const uploadedDoc = documents.find(d => d.documentType === docType.value);
          const Icon = docType.icon;
          
          return (
            <div 
              key={docType.value}
              className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                uploadedDoc 
                  ? 'bg-[var(--green-500)]/5 border-[var(--green-500)]/20' 
                  : 'bg-background border-[var(--color-bg-subtle)]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div 
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    uploadedDoc ? 'bg-[var(--green-500)]/10' : 'bg-[var(--color-bg-subtle)]'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${uploadedDoc ? 'text-[var(--green-500)]' : 'nasaq-text-sec'}`} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium nasaq-text-primary">{docType.label}</p>
                    {docType.required && (
                      <Badge variant="outline" className="text-xs border-[var(--red-500)]/30 text-[var(--red-500)]">
                        مطلوب
                      </Badge>
                    )}
                  </div>
                  {uploadedDoc ? (
                    <p className="text-xs text-[var(--green-500)] flex items-center gap-1 mt-1">
                      <CheckCircle2 className="w-3 h-3" />
                      تم الرفع
                    </p>
                  ) : (
                    <p className="text-xs nasaq-text-sec mt-1">لم يتم الرفع بعد</p>
                  )}
                </div>
              </div>
              {isEditing && (
                <Button 
                  variant={uploadedDoc ? "outline" : "default"}
                  size="sm"
                  className={uploadedDoc ? '' : 'bg-[var(--red-500)] hover:bg-[var(--nasaq-danger)]'}
                >
                  <Upload className="w-4 h-4 ml-1" />
                  {uploadedDoc ? 'تحديث' : 'رفع'}
                </Button>
              )}
            </div>
          );
        })}
      </div>
      
      {/* ملاحظة */}
      <div className="mt-4 p-4 rounded-xl bg-[var(--color-warning-light)] border border-[var(--status-warning)]/30">
        <div className="flex gap-3">
          <AlertTriangle className="w-5 h-5 text-[var(--yellow-500)] flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-[var(--nasaq-text)]">ملاحظة مهمة</p>
            <p className="text-sm text-[var(--nasaq-text-secondary)] mt-1">
              رفع الوثائق المطلوبة يساعد في تفعيل حسابك بشكل كامل وزيادة ثقة العملاء في منشأتك.
            </p>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// قسم الأمان
// ═══════════════════════════════════════════════════════════════════════════════

function SecuritySection({ user, isEditing }: { user: any; isEditing: boolean }) {
  return (
    <div className="space-y-4">
      <SectionCard 
        title="إعدادات الأمان" 
        description="حماية حسابك"
        icon={Shield}
        color="var(--color-success-alt)"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl bg-background border border-[var(--color-bg-subtle)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[var(--color-success-alt)]/10 flex items-center justify-center">
                <Lock className="w-5 h-5 text-[var(--color-success-alt)]" />
              </div>
              <div>
                <p className="font-medium nasaq-text-primary">تغيير كلمة المرور</p>
                <p className="text-xs nasaq-text-sec">قم بتغيير كلمة المرور بشكل دوري</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 nasaq-text-sec" />
          </div>
          
          <div className="flex items-center justify-between p-4 rounded-xl bg-background border border-[var(--color-bg-subtle)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[var(--color-success-alt)]/10 flex items-center justify-center">
                <Smartphone className="w-5 h-5 text-[var(--color-success-alt)]" />
              </div>
              <div>
                <p className="font-medium nasaq-text-primary">التحقق بخطوتين</p>
                <p className="text-xs nasaq-text-sec">أضف طبقة حماية إضافية</p>
              </div>
            </div>
            <Switch />
          </div>
          
          <div className="flex items-center justify-between p-4 rounded-xl bg-background border border-[var(--color-bg-subtle)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[var(--color-success-alt)]/10 flex items-center justify-center">
                <Bell className="w-5 h-5 text-[var(--color-success-alt)]" />
              </div>
              <div>
                <p className="font-medium nasaq-text-primary">إشعارات تسجيل الدخول</p>
                <p className="text-xs nasaq-text-sec">تنبيهك عند تسجيل دخول جديد</p>
              </div>
            </div>
            <Switch defaultChecked />
          </div>
        </div>
      </SectionCard>
      
      <SectionCard 
        title="سجل النشاط" 
        description="آخر عمليات تسجيل الدخول"
        icon={Clock}
        color="var(--nasaq-primary-dark)"
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-lg bg-background">
            <div>
              <p className="text-sm font-medium nasaq-text-primary">تسجيل دخول ناجح</p>
              <p className="text-xs nasaq-text-sec">الآن - الرياض، السعودية</p>
            </div>
            <Badge className="bg-[var(--green-500)]/10 text-[var(--green-500)] border-0">نشط</Badge>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// المكونات المساعدة
// ═══════════════════════════════════════════════════════════════════════════════

function SectionCard({ 
  title, 
  description, 
  icon: Icon, 
  color, 
  children,
  onSave,
  isSaving
}: { 
  title: string; 
  description: string; 
  icon: any; 
  color: string; 
  children: React.ReactNode;
  onSave?: () => void;
  isSaving?: boolean;
}) {
  return (
    <div className="nasaq-bg-surface rounded-2xl shadow-sm border border-[var(--color-bg-subtle)] overflow-hidden">
      <div className="p-5 border-b border-[var(--color-bg-subtle)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: `${color}15` }}
            >
              <Icon className="w-5 h-5" style={{ color }} />
            </div>
            <div>
              <h3 className="font-bold nasaq-text-primary">{title}</h3>
              <p className="text-xs nasaq-text-sec">{description}</p>
            </div>
          </div>
          {onSave && (
            <Button 
              size="sm"
              onClick={onSave}
              disabled={isSaving}
              className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]"
            >
              {isSaving ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  جاري الحفظ
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Save className="w-4 h-4" />
                  حفظ
                </span>
              )}
            </Button>
          )}
        </div>
      </div>
      <div className="p-5">
        {children}
      </div>
    </div>
  );
}

function InfoRow({ 
  label, 
  value, 
  icon: Icon, 
  dir = 'rtl',
  isEditing = false,
  readonly = false,
  isLink = false,
  valueColor
}: { 
  label: string; 
  value: string; 
  icon: any; 
  dir?: 'rtl' | 'ltr';
  isEditing?: boolean;
  readonly?: boolean;
  isLink?: boolean;
  valueColor?: string;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-[var(--color-bg-subtle)] last:border-0">
      <div className="flex items-center gap-2 nasaq-text-sec">
        <Icon className="w-4 h-4" />
        <span className="text-sm">{label}</span>
      </div>
      {isLink && value !== 'غير محدد' ? (
        <a 
          href={value.startsWith('http') ? value : `https://${value}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-[var(--nasaq-primary)] hover:underline flex items-center gap-1"
          dir={dir}
        >
          {value}
          <ExternalLink className="w-3 h-3" />
        </a>
      ) : (
        <span 
          className="text-sm font-medium" 
          dir={dir}
          style={{ color: valueColor || (value === 'غير محدد' ? "var(--nasaq-text-secondary)" : "var(--nasaq-text)") }}
        >
          {value}
        </span>
      )}
    </div>
  );
}

function StatusRow({ label, status }: { label: string; status: 'verified' | 'pending' | 'active' }) {
  const statusConfig = {
    verified: { label: 'تم التحقق', color: "var(--green-500)", bg: 'var(--nasaq-success)/10', icon: CheckCircle2 },
    pending: { label: 'قيد الانتظار', color: "var(--yellow-500)", bg: 'var(--nasaq-warning)/10', icon: Clock },
    active: { label: 'نشط', color: "var(--green-500)", bg: 'var(--nasaq-success)/10', icon: CheckCircle2 },
  };
  
  const config = statusConfig[status];
  const Icon = config.icon;
  
  return (
    <div className="flex items-center justify-between py-3 border-b border-[var(--color-bg-subtle)] last:border-0">
      <span className="text-sm nasaq-text-sec">{label}</span>
      <Badge 
        className="border-0"
        style={{ background: `${config.color}15`, color: config.color }}
      >
        <Icon className="w-3 h-3 ml-1" />
        {config.label}
      </Badge>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// التنقل السفلي
// ═══════════════════════════════════════════════════════════════════════════════

