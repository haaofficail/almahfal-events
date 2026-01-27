/**
 * VendorProfile.tsx
 * صفحة بروفايل المورد الاحترافي
 */

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { 
  Building2, 
  FileText, 
  CreditCard, 
  Link2, 
  Receipt, 
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  ExternalLink,
  ChevronRight,
  ArrowRight
} from "lucide-react";

// أنواع الأعمال
const BUSINESS_TYPES = [
  { value: "individual", label: "فرد / مستقل" },
  { value: "establishment", label: "مؤسسة فردية" },
  { value: "company", label: "شركة" },
  { value: "nonprofit", label: "منظمة غير ربحية" },
];

// البنوك السعودية
const SAUDI_BANKS = [
  { code: "RJHI", name: "مصرف الراجحي", nameEn: "Al Rajhi Bank" },
  { code: "ALBI", name: "البنك الأهلي", nameEn: "SNB" },
  { code: "SABB", name: "البنك السعودي البريطاني", nameEn: "SABB" },
  { code: "RIBL", name: "بنك الرياض", nameEn: "Riyad Bank" },
  { code: "ARNB", name: "البنك العربي الوطني", nameEn: "ANB" },
  { code: "BSFR", name: "بنك البلاد", nameEn: "Bank Albilad" },
  { code: "ALIN", name: "بنك الإنماء", nameEn: "Alinma Bank" },
  { code: "BJAZ", name: "بنك الجزيرة", nameEn: "Bank AlJazira" },
  { code: "SIBC", name: "البنك السعودي للاستثمار", nameEn: "SAIB" },
  { code: "FRAB", name: "البنك الفرنسي", nameEn: "Banque Saudi Fransi" },
];

// أنواع الوثائق
const DOCUMENT_TYPES = [
  { value: "commercial_register", label: "السجل التجاري" },
  { value: "municipal_license", label: "رخصة البلدية" },
  { value: "vat_certificate", label: "شهادة ضريبة القيمة المضافة" },
  { value: "national_id", label: "الهوية الوطنية" },
  { value: "freelance_certificate", label: "وثيقة العمل الحر" },
  { value: "insurance_certificate", label: "شهادة التأمين" },
  { value: "health_certificate", label: "الشهادة الصحية" },
  { value: "civil_defense_certificate", label: "شهادة الدفاع المدني" },
  { value: "other", label: "أخرى" },
];

// أنواع التكاملات
const INTEGRATION_TYPES = [
  { value: "accounting_qoyod", label: "قيود", category: "accounting", logo: "🧾" },
  { value: "accounting_daftra", label: "دفترة", category: "accounting", logo: "📒" },
  { value: "accounting_wafeq", label: "وافق", category: "accounting", logo: "✅" },
  { value: "payment_moyasar", label: "ميسر", category: "payment", logo: "💳" },
  { value: "payment_tap", label: "تاب", category: "payment", logo: "💰" },
  { value: "payment_hyperpay", label: "هايبرباي", category: "payment", logo: "💵" },
  { value: "sms_unifonic", label: "يونيفونك", category: "communication", logo: "📱" },
  { value: "whatsapp_business", label: "واتساب بزنس", category: "communication", logo: "💬" },
  { value: "google_calendar", label: "تقويم جوجل", category: "calendar", logo: "📅" },
  { value: "zapier", label: "زابير", category: "automation", logo: "⚡" },
];

export default function VendorProfile() {
  const [activeTab, setActiveTab] = useState("business");
  
  // جلب البيانات
  const { data: profile, isLoading: profileLoading, refetch: refetchProfile } = trpc.vendorProfile.getProfile.useQuery();
  const { data: taxSettings, refetch: refetchTax } = trpc.vendorProfile.getTaxSettings.useQuery();
  const { data: bankAccounts, refetch: refetchBanks } = trpc.vendorProfile.getBankAccounts.useQuery();
  const { data: documents, refetch: refetchDocs } = trpc.vendorProfile.getDocuments.useQuery();
  const { data: integrations, refetch: refetchIntegrations } = trpc.vendorProfile.getIntegrations.useQuery();

  // Mutations
  const upsertProfile = trpc.vendorProfile.upsertProfile.useMutation({
    onSuccess: () => {
      toast.success("تم حفظ بيانات المنشأة");
      refetchProfile();
    },
    onError: (err) => toast.error(err.message),
  });

  const updateTaxSettings = trpc.vendorProfile.updateTaxSettings.useMutation({
    onSuccess: () => {
      toast.success("تم حفظ إعدادات الضريبة");
      refetchTax();
    },
    onError: (err) => toast.error(err.message),
  });

  const addBankAccount = trpc.vendorProfile.addBankAccount.useMutation({
    onSuccess: () => {
      toast.success("تم إضافة الحساب البنكي");
      refetchBanks();
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteBankAccount = trpc.vendorProfile.deleteBankAccount.useMutation({
    onSuccess: () => {
      toast.success("تم حذف الحساب البنكي");
      refetchBanks();
    },
  });

  // حساب نسبة الاكتمال الإجمالية
  const calculateOverallCompletion = () => {
    let total = 0;
    let completed = 0;

    // بيانات المنشأة (40%)
    if (profile) {
      total += 40;
      completed += (profile.completionPercentage || 0) * 0.4;
    } else {
      total += 40;
    }

    // إعدادات الضريبة (20%)
    total += 20;
    if (taxSettings?.vatNumber) completed += 20;

    // الحسابات البنكية (20%)
    total += 20;
    if (bankAccounts && bankAccounts.length > 0) completed += 20;

    // الوثائق (20%)
    total += 20;
    if (documents && documents.length >= 2) completed += 20;
    else if (documents && documents.length === 1) completed += 10;

    return Math.round((completed / total) * 100);
  };

  const overallCompletion = calculateOverallCompletion();

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-background p-6">
        <h1 className="text-2xl font-bold">بروفايل المنشأة</h1>
        <p className="text-muted-foreground mt-1">أكمل بياناتك للحصول على أفضل تجربة</p>
        
        {/* Progress */}
        <div className="mt-4 bg-card rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">اكتمال البروفايل</span>
            <span className="text-sm font-bold text-primary">{overallCompletion}%</span>
          </div>
          <Progress value={overallCompletion} className="h-2" />
          
          {overallCompletion < 100 && (
            <div className="mt-3 flex items-center gap-2 text-sm text-amber-600">
              <AlertCircle className="w-4 h-4" />
              <span>أكمل بياناتك لزيادة ثقة العملاء</span>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="px-4 -mt-2">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full grid grid-cols-5 h-auto p-1">
            <TabsTrigger value="business" className="flex flex-col gap-1 py-2">
              <Building2 className="w-4 h-4" />
              <span className="text-xs">المنشأة</span>
            </TabsTrigger>
            <TabsTrigger value="tax" className="flex flex-col gap-1 py-2">
              <Receipt className="w-4 h-4" />
              <span className="text-xs">الضريبة</span>
            </TabsTrigger>
            <TabsTrigger value="bank" className="flex flex-col gap-1 py-2">
              <CreditCard className="w-4 h-4" />
              <span className="text-xs">البنك</span>
            </TabsTrigger>
            <TabsTrigger value="documents" className="flex flex-col gap-1 py-2">
              <FileText className="w-4 h-4" />
              <span className="text-xs">الوثائق</span>
            </TabsTrigger>
            <TabsTrigger value="integrations" className="flex flex-col gap-1 py-2">
              <Link2 className="w-4 h-4" />
              <span className="text-xs">التكاملات</span>
            </TabsTrigger>
          </TabsList>

          {/* بيانات المنشأة */}
          <TabsContent value="business" className="mt-4">
            <BusinessInfoTab 
              profile={profile} 
              onSave={(data) => upsertProfile.mutate(data)}
              isLoading={upsertProfile.isPending}
            />
          </TabsContent>

          {/* إعدادات الضريبة */}
          <TabsContent value="tax" className="mt-4">
            <TaxSettingsTab 
              settings={taxSettings} 
              onSave={(data) => updateTaxSettings.mutate(data)}
              isLoading={updateTaxSettings.isPending}
            />
          </TabsContent>

          {/* الحسابات البنكية */}
          <TabsContent value="bank" className="mt-4">
            <BankAccountsTab 
              accounts={bankAccounts || []} 
              onAdd={(data) => addBankAccount.mutate(data)}
              onDelete={(id) => deleteBankAccount.mutate({ id })}
              isLoading={addBankAccount.isPending}
            />
          </TabsContent>

          {/* الوثائق */}
          <TabsContent value="documents" className="mt-4">
            <DocumentsTab 
              documents={documents || []} 
              onRefetch={refetchDocs}
            />
          </TabsContent>

          {/* التكاملات */}
          <TabsContent value="integrations" className="mt-4">
            <IntegrationsTab 
              integrations={integrations || []} 
              onRefetch={refetchIntegrations}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// ============================================
// تبويب بيانات المنشأة
// ============================================

function BusinessInfoTab({ profile, onSave, isLoading }: { 
  profile: any; 
  onSave: (data: any) => void;
  isLoading: boolean;
}) {
  const [formData, setFormData] = useState({
    businessNameAr: profile?.businessNameAr || "",
    businessNameEn: profile?.businessNameEn || "",
    businessType: profile?.businessType || "individual",
    commercialRegNumber: profile?.commercialRegNumber || "",
    businessPhone: profile?.businessPhone || "",
    businessEmail: profile?.businessEmail || "",
    businessWebsite: profile?.businessWebsite || "",
    businessAddress: profile?.businessAddress || "",
    businessCity: profile?.businessCity || "",
    businessDistrict: profile?.businessDistrict || "",
    businessPostalCode: profile?.businessPostalCode || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">معلومات المنشأة الأساسية</CardTitle>
          <CardDescription>بيانات منشأتك التي ستظهر للعملاء</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <Label>اسم المنشأة (عربي) *</Label>
              <Input 
                value={formData.businessNameAr}
                onChange={(e) => setFormData({ ...formData, businessNameAr: e.target.value })}
                placeholder="مثال: شركة الفعاليات المتميزة"
                required
              />
            </div>
            
            <div>
              <Label>اسم المنشأة (إنجليزي)</Label>
              <Input 
                value={formData.businessNameEn}
                onChange={(e) => setFormData({ ...formData, businessNameEn: e.target.value })}
                placeholder="e.g. Premium Events Co."
                dir="ltr"
              />
            </div>

            <div>
              <Label>نوع المنشأة *</Label>
              <Select 
                value={formData.businessType}
                onValueChange={(value) => setFormData({ ...formData, businessType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BUSINESS_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>رقم السجل التجاري</Label>
              <Input 
                value={formData.commercialRegNumber}
                onChange={(e) => setFormData({ ...formData, commercialRegNumber: e.target.value })}
                placeholder="1010XXXXXX"
                dir="ltr"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">معلومات التواصل</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>رقم الجوال / الهاتف</Label>
            <Input 
              value={formData.businessPhone}
              onChange={(e) => setFormData({ ...formData, businessPhone: e.target.value })}
              placeholder="05XXXXXXXX"
              dir="ltr"
            />
          </div>

          <div>
            <Label>البريد الإلكتروني</Label>
            <Input 
              type="email"
              value={formData.businessEmail}
              onChange={(e) => setFormData({ ...formData, businessEmail: e.target.value })}
              placeholder="info@example.com"
              dir="ltr"
            />
          </div>

          <div>
            <Label>الموقع الإلكتروني</Label>
            <Input 
              value={formData.businessWebsite}
              onChange={(e) => setFormData({ ...formData, businessWebsite: e.target.value })}
              placeholder="https://example.com"
              dir="ltr"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">العنوان</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>المدينة</Label>
            <Input 
              value={formData.businessCity}
              onChange={(e) => setFormData({ ...formData, businessCity: e.target.value })}
              placeholder="الرياض"
            />
          </div>

          <div>
            <Label>الحي</Label>
            <Input 
              value={formData.businessDistrict}
              onChange={(e) => setFormData({ ...formData, businessDistrict: e.target.value })}
              placeholder="حي العليا"
            />
          </div>

          <div>
            <Label>العنوان التفصيلي</Label>
            <Textarea 
              value={formData.businessAddress}
              onChange={(e) => setFormData({ ...formData, businessAddress: e.target.value })}
              placeholder="شارع العليا، مبنى رقم 123"
            />
          </div>

          <div>
            <Label>الرمز البريدي</Label>
            <Input 
              value={formData.businessPostalCode}
              onChange={(e) => setFormData({ ...formData, businessPostalCode: e.target.value })}
              placeholder="12345"
              dir="ltr"
            />
          </div>
        </CardContent>
      </Card>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "جاري الحفظ..." : "حفظ البيانات"}
      </Button>
    </form>
  );
}

// ============================================
// تبويب إعدادات الضريبة
// ============================================

function TaxSettingsTab({ settings, onSave, isLoading }: {
  settings: any;
  onSave: (data: any) => void;
  isLoading: boolean;
}) {
  const [formData, setFormData] = useState({
    isVatRegistered: settings?.isVatRegistered || false,
    vatNumber: settings?.vatNumber || "",
    vatRate: parseFloat(settings?.vatRate || "15"),
    pricesIncludeVat: settings?.pricesIncludeVat ?? true,
    invoicePrefix: settings?.invoicePrefix || "INV",
    invoiceNotes: settings?.invoiceNotes || "",
    invoiceTerms: settings?.invoiceTerms || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">التسجيل في ضريبة القيمة المضافة</CardTitle>
          <CardDescription>
            إذا كانت إيراداتك السنوية تتجاوز 375,000 ريال، يجب التسجيل في ضريبة القيمة المضافة
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>مسجل في ضريبة القيمة المضافة</Label>
              <p className="text-sm text-muted-foreground">هل منشأتك مسجلة في هيئة الزكاة والضريبة؟</p>
            </div>
            <Switch 
              checked={formData.isVatRegistered}
              onCheckedChange={(checked) => setFormData({ ...formData, isVatRegistered: checked })}
            />
          </div>

          {formData.isVatRegistered && (
            <>
              <Separator />
              
              <div>
                <Label>الرقم الضريبي *</Label>
                <Input 
                  value={formData.vatNumber}
                  onChange={(e) => setFormData({ ...formData, vatNumber: e.target.value })}
                  placeholder="3XXXXXXXXXXXXX3"
                  maxLength={15}
                  dir="ltr"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  الرقم الضريبي يتكون من 15 رقم ويبدأ وينتهي بـ 3
                </p>
              </div>

              <div>
                <Label>نسبة الضريبة (%)</Label>
                <Input 
                  type="number"
                  value={formData.vatRate}
                  onChange={(e) => setFormData({ ...formData, vatRate: parseFloat(e.target.value) })}
                  min={0}
                  max={100}
                  step={0.01}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>الأسعار شاملة الضريبة</Label>
                  <p className="text-sm text-muted-foreground">هل أسعارك المعروضة تشمل الضريبة؟</p>
                </div>
                <Switch 
                  checked={formData.pricesIncludeVat}
                  onCheckedChange={(checked) => setFormData({ ...formData, pricesIncludeVat: checked })}
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">إعدادات الفواتير</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>بادئة رقم الفاتورة</Label>
            <Input 
              value={formData.invoicePrefix}
              onChange={(e) => setFormData({ ...formData, invoicePrefix: e.target.value })}
              placeholder="INV"
              maxLength={10}
              dir="ltr"
            />
            <p className="text-xs text-muted-foreground mt-1">
              مثال: INV-0001، FAT-0001
            </p>
          </div>

          <div>
            <Label>ملاحظات الفاتورة الافتراضية</Label>
            <Textarea 
              value={formData.invoiceNotes}
              onChange={(e) => setFormData({ ...formData, invoiceNotes: e.target.value })}
              placeholder="ملاحظات تظهر في أسفل الفاتورة..."
              rows={3}
            />
          </div>

          <div>
            <Label>شروط وأحكام الفاتورة</Label>
            <Textarea 
              value={formData.invoiceTerms}
              onChange={(e) => setFormData({ ...formData, invoiceTerms: e.target.value })}
              placeholder="شروط الدفع والإلغاء..."
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* ZATCA Info */}
      <Card className="border-blue-200 bg-blue-50/50">
        <CardContent className="pt-4">
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <Receipt className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h4 className="font-medium text-blue-900">الفوترة الإلكترونية (فاتورة)</h4>
              <p className="text-sm text-blue-700 mt-1">
                نظام محفل متوافق مع متطلبات هيئة الزكاة والضريبة والجمارك للفوترة الإلكترونية.
                سيتم إنشاء رمز QR تلقائياً لكل فاتورة.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "جاري الحفظ..." : "حفظ الإعدادات"}
      </Button>
    </form>
  );
}

// ============================================
// تبويب الحسابات البنكية
// ============================================

function BankAccountsTab({ accounts, onAdd, onDelete, isLoading }: {
  accounts: any[];
  onAdd: (data: any) => void;
  onDelete: (id: number) => void;
  isLoading: boolean;
}) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    bankName: "",
    bankNameEn: "",
    bankCode: "",
    accountHolderName: "",
    accountNumber: "",
    iban: "",
    isPrimary: false,
  });

  const handleBankSelect = (code: string) => {
    const bank = SAUDI_BANKS.find(b => b.code === code);
    if (bank) {
      setFormData({
        ...formData,
        bankCode: code,
        bankName: bank.name,
        bankNameEn: bank.nameEn,
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(formData);
    setShowForm(false);
    setFormData({
      bankName: "",
      bankNameEn: "",
      bankCode: "",
      accountHolderName: "",
      accountNumber: "",
      iban: "",
      isPrimary: false,
    });
  };

  return (
    <div className="space-y-4">
      {/* الحسابات الموجودة */}
      {accounts.map((account) => (
        <Card key={account.id}>
          <CardContent className="pt-4">
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{account.bankName}</h4>
                    {account.isPrimary && (
                      <Badge variant="secondary" className="text-xs">أساسي</Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{account.accountHolderName}</p>
                  <p className="text-sm font-mono text-muted-foreground mt-1" dir="ltr">
                    {account.iban}
                  </p>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => onDelete(account.id)}
              >
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* نموذج إضافة حساب جديد */}
      {showForm ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">إضافة حساب بنكي</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>البنك *</Label>
                <Select 
                  value={formData.bankCode}
                  onValueChange={handleBankSelect}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر البنك" />
                  </SelectTrigger>
                  <SelectContent>
                    {SAUDI_BANKS.map((bank) => (
                      <SelectItem key={bank.code} value={bank.code}>
                        {bank.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>اسم صاحب الحساب *</Label>
                <Input 
                  value={formData.accountHolderName}
                  onChange={(e) => setFormData({ ...formData, accountHolderName: e.target.value })}
                  placeholder="كما هو مسجل في البنك"
                  required
                />
              </div>

              <div>
                <Label>رقم الآيبان (IBAN) *</Label>
                <Input 
                  value={formData.iban}
                  onChange={(e) => setFormData({ ...formData, iban: e.target.value.toUpperCase() })}
                  placeholder="SA0000000000000000000000"
                  maxLength={24}
                  dir="ltr"
                  required
                />
              </div>

              <div>
                <Label>رقم الحساب (اختياري)</Label>
                <Input 
                  value={formData.accountNumber}
                  onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                  placeholder="رقم الحساب بدون الآيبان"
                  dir="ltr"
                />
              </div>

              <div className="flex items-center gap-2">
                <Switch 
                  checked={formData.isPrimary}
                  onCheckedChange={(checked) => setFormData({ ...formData, isPrimary: checked })}
                />
                <Label>تعيين كحساب أساسي</Label>
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={isLoading} className="flex-1">
                  {isLoading ? "جاري الإضافة..." : "إضافة الحساب"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  إلغاء
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : (
        <Button 
          variant="outline" 
          className="w-full h-14 border-dashed"
          onClick={() => setShowForm(true)}
        >
          <Plus className="w-5 h-5 ml-2" />
          إضافة حساب بنكي
        </Button>
      )}
    </div>
  );
}

// ============================================
// تبويب الوثائق
// ============================================

function DocumentsTab({ documents, onRefetch }: {
  documents: any[];
  onRefetch: () => void;
}) {
  const uploadDocument = trpc.vendorProfile.uploadDocument.useMutation({
    onSuccess: () => {
      toast.success("تم رفع الوثيقة");
      onRefetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteDocument = trpc.vendorProfile.deleteDocument.useMutation({
    onSuccess: () => {
      toast.success("تم حذف الوثيقة");
      onRefetch();
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-green-100 text-green-700"><CheckCircle2 className="w-3 h-3 ml-1" />معتمدة</Badge>;
      case "rejected":
        return <Badge variant="destructive"><AlertCircle className="w-3 h-3 ml-1" />مرفوضة</Badge>;
      case "expired":
        return <Badge variant="secondary"><Clock className="w-3 h-3 ml-1" />منتهية</Badge>;
      default:
        return <Badge variant="outline"><Clock className="w-3 h-3 ml-1" />قيد المراجعة</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      {/* الوثائق المطلوبة */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">الوثائق المطلوبة</CardTitle>
          <CardDescription>ارفع وثائقك لتوثيق منشأتك وزيادة ثقة العملاء</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {DOCUMENT_TYPES.slice(0, 4).map((docType) => {
            const existingDoc = documents.find(d => d.documentType === docType.value);
            return (
              <div 
                key={docType.value}
                className="flex items-center justify-between p-3 rounded-lg border bg-card"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    existingDoc ? 'bg-green-100' : 'bg-muted'
                  }`}>
                    <FileText className={`w-5 h-5 ${existingDoc ? 'text-green-600' : 'text-muted-foreground'}`} />
                  </div>
                  <div>
                    <p className="font-medium">{docType.label}</p>
                    {existingDoc && (
                      <div className="flex items-center gap-2 mt-1">
                        {getStatusBadge(existingDoc.status)}
                      </div>
                    )}
                  </div>
                </div>
                {existingDoc ? (
                  <Button variant="ghost" size="sm" asChild>
                    <a href={existingDoc.fileUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </Button>
                ) : (
                  <Button variant="outline" size="sm">
                    <Upload className="w-4 h-4 ml-1" />
                    رفع
                  </Button>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* الوثائق المرفوعة */}
      {documents.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">الوثائق المرفوعة</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {documents.map((doc) => (
              <div 
                key={doc.id}
                className="flex items-center justify-between p-3 rounded-lg border"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{doc.documentName}</p>
                    <div className="flex items-center gap-2 mt-1">
                      {getStatusBadge(doc.status)}
                      {doc.expiryDate && (
                        <span className="text-xs text-muted-foreground">
                          تنتهي: {new Date(doc.expiryDate).toLocaleDateString('ar-SA')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" asChild>
                    <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => deleteDocument.mutate({ id: doc.id })}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ============================================
// تبويب التكاملات
// ============================================

function IntegrationsTab({ integrations, onRefetch }: {
  integrations: any[];
  onRefetch: () => void;
}) {
  const upsertIntegration = trpc.vendorProfile.upsertIntegration.useMutation({
    onSuccess: () => {
      toast.success("تم حفظ التكامل");
      onRefetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteIntegration = trpc.vendorProfile.deleteIntegration.useMutation({
    onSuccess: () => {
      toast.success("تم حذف التكامل");
      onRefetch();
    },
  });

  const categories = [
    { key: "accounting", label: "برامج المحاسبة", description: "ربط الفواتير مع برنامج المحاسبة" },
    { key: "payment", label: "بوابات الدفع", description: "استقبال المدفوعات الإلكترونية" },
    { key: "communication", label: "التواصل", description: "إرسال الرسائل والإشعارات" },
    { key: "calendar", label: "التقويم", description: "مزامنة المواعيد والحجوزات" },
    { key: "automation", label: "الأتمتة", description: "ربط مع تطبيقات أخرى" },
  ];

  return (
    <div className="space-y-4">
      {categories.map((category) => {
        const categoryIntegrations = INTEGRATION_TYPES.filter(i => i.category === category.key);
        const activeIntegrations = integrations.filter(i => 
          categoryIntegrations.some(ci => ci.value === i.integrationType)
        );

        return (
          <Card key={category.key}>
            <CardHeader>
              <CardTitle className="text-lg">{category.label}</CardTitle>
              <CardDescription>{category.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {categoryIntegrations.map((integration) => {
                const active = activeIntegrations.find(a => a.integrationType === integration.value);
                return (
                  <div 
                    key={integration.value}
                    className="flex items-center justify-between p-3 rounded-lg border"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-xl">
                        {integration.logo}
                      </div>
                      <div>
                        <p className="font-medium">{integration.label}</p>
                        {active && (
                          <Badge variant="secondary" className="mt-1">
                            <CheckCircle2 className="w-3 h-3 ml-1" />
                            متصل
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Button 
                      variant={active ? "outline" : "default"}
                      size="sm"
                      onClick={() => {
                        if (active) {
                          // حذف التكامل
                          if (confirm('هل تريد إلغاء ربط ' + integration.label + '؟')) {
                            deleteIntegration.mutate({ id: active.id });
                          }
                        } else {
                          // ربط التكامل
                          upsertIntegration.mutate({
                            integrationType: integration.value as any,
                            integrationName: integration.label,
                            isActive: true,
                          });
                        }
                      }}
                      disabled={upsertIntegration.isPending || deleteIntegration.isPending}
                    >
                      {active ? "إلغاء الربط" : "ربط"}
                      <ChevronRight className="w-4 h-4 mr-1" />
                    </Button>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        );
      })}

      {/* معلومات إضافية */}
      <Card className="border-amber-200 bg-amber-50/50">
        <CardContent className="pt-4">
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
              <Link2 className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h4 className="font-medium text-amber-900">تكاملات قادمة</h4>
              <p className="text-sm text-amber-700 mt-1">
                نعمل على إضافة المزيد من التكاملات مع المنصات السعودية والعالمية.
                إذا كنت تحتاج تكامل معين، تواصل معنا.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
