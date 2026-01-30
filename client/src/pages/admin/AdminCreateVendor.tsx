/**
 * صفحة إنشاء مورد جديد للأدمن
 * Admin Create Vendor Page
 */

import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { 
  ArrowRight,
  Save,
  Building2, 
  Wrench, 
  Users, 
  Megaphone, 
  BarChart3, 
  Code, 
  Store,
  Headphones,
  Crown,
  User,
  Phone,
  Mail,
  Infinity,
  FileText
} from "lucide-react";

export default function AdminCreateVendor() {
  const [, navigate] = useLocation();
  
  // البيانات الأساسية
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [adminNotes, setAdminNotes] = useState("");
  
  // الباقة والاشتراك
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [subscriptionMonths, setSubscriptionMonths] = useState(12);
  
  // الحدود المخصصة
  const [customMaxFacilities, setCustomMaxFacilities] = useState<number | null>(null);
  const [customMaxServices, setCustomMaxServices] = useState<number | null>(null);
  const [customMaxEmployees, setCustomMaxEmployees] = useState<number | null>(null);
  const [unlimitedFacilities, setUnlimitedFacilities] = useState(false);
  const [unlimitedServices, setUnlimitedServices] = useState(false);
  const [unlimitedEmployees, setUnlimitedEmployees] = useState(false);
  
  // الميزات المخصصة
  const [marketplaceAccess, setMarketplaceAccess] = useState(true);
  const [hasAdvancedReports, setHasAdvancedReports] = useState(true);
  const [hasApiAccess, setHasApiAccess] = useState(false);
  const [supportLevel, setSupportLevel] = useState<"basic" | "priority" | "vip" | "dedicated">("vip");
  
  // جلب الباقات
  const { data: plans } = trpc.adminPermissions.getAllPlans.useQuery();
  
  // إنشاء المورد
  const createVendor = trpc.adminPermissions.createVendor.useMutation({
    onSuccess: (data) => {
      toast.success(data.message || "تم إنشاء المورد بنجاح");
      navigate("/admin/vendors");
    },
    onError: (error) => {
      toast.error(error.message || "فشل في إنشاء المورد");
    },
  });
  
  const handleSubmit = () => {
    if (!name.trim()) {
      toast.error("يرجى إدخال اسم المورد");
      return;
    }
    if (!phone.trim() || phone.length < 10) {
      toast.error("يرجى إدخال رقم جوال صحيح");
      return;
    }
    
    createVendor.mutate({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      planId: selectedPlanId || undefined,
      subscriptionMonths,
      customMaxFacilities: unlimitedFacilities ? null : customMaxFacilities,
      customMaxServices: unlimitedServices ? null : customMaxServices,
      customMaxEmployees: unlimitedEmployees ? null : customMaxEmployees,
      marketplaceAccess,
      hasAdvancedReports,
      hasApiAccess,
      supportLevel,
      adminNotes: adminNotes.trim() || undefined,
    });
  };
  
  const getSupportLevelLabel = (level: string) => {
    const labels: Record<string, string> = {
      basic: "عادي",
      priority: "أولوية",
      vip: "VIP",
      dedicated: "مخصص",
    };
    return labels[level] || level;
  };

  // مكون حقل الحد
  const LimitField = ({
    label,
    icon: Icon,
    value,
    onChange,
    unlimited,
    onUnlimitedChange,
    placeholder,
  }: {
    label: string;
    icon: React.ElementType;
    value: number | null;
    onChange: (value: number | null) => void;
    unlimited: boolean;
    onUnlimitedChange: (unlimited: boolean) => void;
    placeholder?: string;
  }) => (
    <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50 border">
      <div className="flex items-center gap-2 min-w-[120px]">
        <Icon className="h-5 w-5 text-primary" />
        <span className="font-medium">{label}</span>
      </div>
      
      <div className="flex items-center gap-4 flex-1">
        <Input
          type="number"
          min={0}
          value={unlimited ? "" : (value ?? "")}
          onChange={(e) => onChange(e.target.value ? parseInt(e.target.value) : null)}
          disabled={unlimited}
          className="w-28 text-center"
          placeholder={placeholder || "0"}
        />
        
        <div className="flex items-center gap-2">
          <Checkbox
            id={`unlimited-${label}`}
            checked={unlimited}
            onCheckedChange={(checked) => {
              onUnlimitedChange(checked as boolean);
              if (checked) onChange(null);
            }}
          />
          <Label htmlFor={`unlimited-${label}`} className="flex items-center gap-1 cursor-pointer">
            <Infinity className="h-4 w-4" />
            غير محدود
          </Label>
        </div>
      </div>
    </div>
  );

  // مكون حقل الميزة
  const FeatureField = ({
    label,
    icon: Icon,
    checked,
    onChange,
    description,
  }: {
    label: string;
    icon: React.ElementType;
    checked: boolean;
    onChange: (checked: boolean) => void;
    description?: string;
  }) => (
    <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50 border">
      <Checkbox
        id={`feature-${label}`}
        checked={checked}
        onCheckedChange={(c) => onChange(c as boolean)}
        className="h-5 w-5"
      />
      <Label htmlFor={`feature-${label}`} className="flex items-center gap-3 cursor-pointer flex-1">
        <Icon className="h-5 w-5 text-primary" />
        <div>
          <span className="font-medium">{label}</span>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
      </Label>
    </div>
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* العنوان */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/admin/vendors")}>
          <ArrowRight className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">إنشاء مورد جديد</h1>
          <p className="text-muted-foreground">إنشاء حساب مورد مع تحديد الصلاحيات والباقة</p>
        </div>
      </div>

      {/* البيانات الأساسية */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <User className="h-5 w-5 text-primary" />
            البيانات الأساسية
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <User className="h-4 w-4" />
                اسم المورد *
              </Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="أدخل اسم المورد"
              />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                رقم الجوال *
              </Label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="05xxxxxxxx"
                dir="ltr"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              البريد الإلكتروني (اختياري)
            </Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@example.com"
              dir="ltr"
            />
          </div>
        </CardContent>
      </Card>

      {/* الباقة والاشتراك */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Crown className="h-5 w-5 text-primary" />
            الباقة والاشتراك
          </CardTitle>
          <CardDescription>اختر الباقة الأساسية ومدة الاشتراك</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>الباقة</Label>
              <Select
                value={selectedPlanId?.toString() || "auto"}
                onValueChange={(v) => setSelectedPlanId(v === "auto" ? null : parseInt(v))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر الباقة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">أعلى باقة تلقائياً</SelectItem>
                  {plans?.map((plan: any) => (
                    <SelectItem key={plan.id} value={plan.id.toString()}>
                      {plan.name_ar || plan.nameAr || plan.name} - {plan.price} ر.س
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>مدة الاشتراك (بالأشهر)</Label>
              <Input
                type="number"
                min={1}
                value={subscriptionMonths}
                onChange={(e) => setSubscriptionMonths(parseInt(e.target.value) || 12)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* الحدود المخصصة */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Building2 className="h-5 w-5 text-primary" />
            الحدود المخصصة
          </CardTitle>
          <CardDescription>
            تخصيص الحدود يتجاوز حدود الباقة الأساسية. اتركها فارغة لاستخدام حدود الباقة.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <LimitField
            label="المنشآت"
            icon={Building2}
            value={customMaxFacilities}
            onChange={setCustomMaxFacilities}
            unlimited={unlimitedFacilities}
            onUnlimitedChange={setUnlimitedFacilities}
            placeholder="حسب الباقة"
          />
          
          <LimitField
            label="الخدمات"
            icon={Wrench}
            value={customMaxServices}
            onChange={setCustomMaxServices}
            unlimited={unlimitedServices}
            onUnlimitedChange={setUnlimitedServices}
            placeholder="حسب الباقة"
          />
          
          <LimitField
            label="الموظفين"
            icon={Users}
            value={customMaxEmployees}
            onChange={setCustomMaxEmployees}
            unlimited={unlimitedEmployees}
            onUnlimitedChange={setUnlimitedEmployees}
            placeholder="حسب الباقة"
          />
        </CardContent>
      </Card>

      {/* الميزات */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Store className="h-5 w-5 text-primary" />
            الميزات
          </CardTitle>
          <CardDescription>فعّل أو عطّل الميزات المتاحة لهذا المورد</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <FeatureField
            label="الظهور في السوق"
            icon={Store}
            checked={marketplaceAccess}
            onChange={setMarketplaceAccess}
            description="عرض المنشأة والخدمات في سوق محفل"
          />
          
          <FeatureField
            label="التقارير المتقدمة"
            icon={BarChart3}
            checked={hasAdvancedReports}
            onChange={setHasAdvancedReports}
            description="تقارير تفصيلية وتحليلات متقدمة"
          />
          
          <FeatureField
            label="الوصول للـ API"
            icon={Code}
            checked={hasApiAccess}
            onChange={setHasApiAccess}
            description="التكامل مع أنظمة خارجية عبر API"
          />
          
          {/* مستوى الدعم */}
          <div className="p-4 rounded-lg bg-muted/50 border">
            <div className="flex items-center gap-2 mb-3">
              <Headphones className="h-5 w-5 text-primary" />
              <Label className="font-medium">مستوى الدعم الفني</Label>
            </div>
            <div className="flex gap-2 flex-wrap">
              {(["basic", "priority", "vip", "dedicated"] as const).map((level) => (
                <Button
                  key={level}
                  type="button"
                  variant={supportLevel === level ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSupportLevel(level)}
                >
                  {getSupportLevelLabel(level)}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ملاحظات الأدمن */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <FileText className="h-5 w-5 text-primary" />
            ملاحظات الأدمن
          </CardTitle>
          <CardDescription>ملاحظات داخلية (لا تظهر للمورد)</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            placeholder="أضف ملاحظات خاصة بهذا المورد..."
            rows={3}
          />
        </CardContent>
      </Card>

      {/* زر الإنشاء */}
      <div className="flex justify-end gap-4 pb-8">
        <Button variant="outline" onClick={() => navigate("/admin/vendors")}>
          إلغاء
        </Button>
        <Button 
          onClick={handleSubmit}
          disabled={createVendor.isPending}
          className="min-w-[150px]"
        >
          <Save className="h-4 w-4 ml-2" />
          {createVendor.isPending ? "جاري الإنشاء..." : "إنشاء المورد"}
        </Button>
      </div>
    </div>
  );
}
