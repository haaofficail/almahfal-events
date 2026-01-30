/**
 * صفحة إدارة الباقات والصلاحيات للأدمن
 * Admin Plans & Permissions Management
 */

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Building2, 
  Wrench, 
  Users, 
  Megaphone, 
  BarChart3, 
  Code, 
  Store,
  Headphones,
  Crown,
  Settings,
  Save,
  X,
  Infinity
} from "lucide-react";

interface PlanFormData {
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  targetRole: "provider" | "user" | "all";
  price: string;
  yearlyPrice: string;
  currency: string;
  isPopular: boolean;
  isActive: boolean;
  displayOrder: number;
  trialDays: number;
  // الحدود
  maxFacilities: number | null;
  maxServices: number | null;
  maxEmployees: number | null;
  maxOffersPerMonth: number | null;
  // الميزات
  marketplaceAccess: boolean;
  hasAdvancedReports: boolean;
  hasApiAccess: boolean;
  supportLevel: "basic" | "priority" | "vip" | "dedicated";
}

const defaultFormData: PlanFormData = {
  name: "",
  nameAr: "",
  description: "",
  descriptionAr: "",
  targetRole: "provider",
  price: "0",
  yearlyPrice: "0",
  currency: "SAR",
  isPopular: false,
  isActive: true,
  displayOrder: 0,
  trialDays: 0,
  maxFacilities: 1,
  maxServices: 10,
  maxEmployees: 5,
  maxOffersPerMonth: 3,
  marketplaceAccess: false,
  hasAdvancedReports: false,
  hasApiAccess: false,
  supportLevel: "basic",
};

// مكون حقل الحد مع Checkbox وحقل رقمي
function LimitField({
  label,
  icon: Icon,
  value,
  onChange,
  unlimited,
  onUnlimitedChange,
}: {
  label: string;
  icon: React.ElementType;
  value: number | null;
  onChange: (value: number | null) => void;
  unlimited: boolean;
  onUnlimitedChange: (unlimited: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50 border">
      <div className="flex items-center gap-2 min-w-[140px]">
        <Icon className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium">{label}</span>
      </div>
      
      <div className="flex items-center gap-3 flex-1">
        <Input
          type="number"
          min={0}
          value={unlimited ? "" : (value ?? "")}
          onChange={(e) => onChange(e.target.value ? parseInt(e.target.value) : null)}
          disabled={unlimited}
          className="w-24 text-center"
          placeholder="0"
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
          <Label htmlFor={`unlimited-${label}`} className="text-sm flex items-center gap-1 cursor-pointer">
            <Infinity className="h-3 w-3" />
            غير محدود
          </Label>
        </div>
      </div>
    </div>
  );
}

// مكون حقل الميزة مع Checkbox
function FeatureField({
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
}) {
  return (
    <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50 border">
      <Checkbox
        id={`feature-${label}`}
        checked={checked}
        onCheckedChange={(c) => onChange(c as boolean)}
      />
      <Label htmlFor={`feature-${label}`} className="flex items-center gap-2 cursor-pointer flex-1">
        <Icon className="h-4 w-4 text-primary" />
        <div>
          <span className="font-medium">{label}</span>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
      </Label>
    </div>
  );
}

export default function AdminPlansManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<any>(null);
  const [formData, setFormData] = useState<PlanFormData>(defaultFormData);
  
  // جلب الباقات
  const { data: plans, isLoading, refetch } = trpc.adminPermissions.getAllPlans.useQuery();
  
  // إنشاء باقة
  const createPlan = trpc.adminPermissions.createPlan.useMutation({
    onSuccess: () => {
      toast.success("تم إنشاء الباقة بنجاح");
      setIsDialogOpen(false);
      resetForm();
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل في إنشاء الباقة");
    },
  });
  
  // تحديث باقة
  const updatePlan = trpc.adminPermissions.updatePlan.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث الباقة بنجاح");
      setIsDialogOpen(false);
      resetForm();
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل في تحديث الباقة");
    },
  });
  
  // حذف باقة
  const deletePlan = trpc.adminPermissions.deletePlan.useMutation({
    onSuccess: () => {
      toast.success("تم تعطيل الباقة بنجاح");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل في تعطيل الباقة");
    },
  });
  
  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingPlan(null);
  };
  
  const openEditDialog = (plan: any) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name || "",
      nameAr: plan.nameAr || plan.name_ar || "",
      description: plan.description || "",
      descriptionAr: plan.descriptionAr || plan.description_ar || "",
      targetRole: plan.targetRole || plan.target_role || "provider",
      price: plan.price || "0",
      yearlyPrice: plan.yearlyPrice || plan.yearly_price || "0",
      currency: plan.currency || "SAR",
      isPopular: plan.isPopular || plan.is_popular || false,
      isActive: plan.isActive ?? plan.is_active ?? true,
      displayOrder: plan.displayOrder || plan.display_order || 0,
      trialDays: plan.trialDays || plan.trial_days || 0,
      maxFacilities: plan.maxFacilities ?? plan.max_facilities ?? 1,
      maxServices: plan.maxServices ?? plan.max_services ?? 10,
      maxEmployees: plan.maxEmployees ?? plan.max_employees ?? 5,
      maxOffersPerMonth: plan.maxOffersPerMonth ?? plan.max_offers_per_month ?? 3,
      marketplaceAccess: plan.marketplaceAccess || plan.marketplace_access || false,
      hasAdvancedReports: plan.hasAdvancedReports || plan.has_advanced_reports || false,
      hasApiAccess: plan.hasApiAccess || plan.has_api_access || false,
      supportLevel: plan.supportLevel || plan.support_level || "basic",
    });
    setIsDialogOpen(true);
  };
  
  const handleSubmit = () => {
    if (!formData.name || !formData.nameAr) {
      toast.error("يرجى إدخال اسم الباقة");
      return;
    }
    
    if (editingPlan) {
      updatePlan.mutate({ id: editingPlan.id, ...formData });
    } else {
      createPlan.mutate(formData);
    }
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
  
  const getTargetRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      provider: "موردين",
      user: "عملاء",
      all: "الجميع",
    };
    return labels[role] || role;
  };

  return (
    <div className="space-y-6">
      {/* العنوان */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">إدارة الباقات والصلاحيات</h1>
          <p className="text-muted-foreground">إنشاء وتعديل باقات الاشتراك وتحديد الصلاحيات</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              إنشاء باقة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Crown className="h-5 w-5 text-primary" />
                {editingPlan ? "تعديل الباقة" : "إنشاء باقة جديدة"}
              </DialogTitle>
            </DialogHeader>
            
            <Tabs defaultValue="basic" className="mt-4">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic">المعلومات الأساسية</TabsTrigger>
                <TabsTrigger value="limits">الحدود</TabsTrigger>
                <TabsTrigger value="features">الميزات</TabsTrigger>
              </TabsList>
              
              {/* المعلومات الأساسية */}
              <TabsContent value="basic" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>اسم الباقة (إنجليزي)</Label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Premium"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>اسم الباقة (عربي)</Label>
                    <Input
                      value={formData.nameAr}
                      onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })}
                      placeholder="مميزة"
                      dir="rtl"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>الوصف (إنجليزي)</Label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Plan description..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>الوصف (عربي)</Label>
                    <Textarea
                      value={formData.descriptionAr}
                      onChange={(e) => setFormData({ ...formData, descriptionAr: e.target.value })}
                      placeholder="وصف الباقة..."
                      dir="rtl"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>الفئة المستهدفة</Label>
                    <Select
                      value={formData.targetRole}
                      onValueChange={(v) => setFormData({ ...formData, targetRole: v as any })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="provider">موردين</SelectItem>
                        <SelectItem value="user">عملاء</SelectItem>
                        <SelectItem value="all">الجميع</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>السعر الشهري (ر.س)</Label>
                    <Input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>السعر السنوي (ر.س)</Label>
                    <Input
                      type="number"
                      value={formData.yearlyPrice}
                      onChange={(e) => setFormData({ ...formData, yearlyPrice: e.target.value })}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>ترتيب العرض</Label>
                    <Input
                      type="number"
                      value={formData.displayOrder}
                      onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>أيام التجربة</Label>
                    <Input
                      type="number"
                      value={formData.trialDays}
                      onChange={(e) => setFormData({ ...formData, trialDays: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2 flex flex-col justify-end">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="isPopular"
                          checked={formData.isPopular}
                          onCheckedChange={(c) => setFormData({ ...formData, isPopular: c as boolean })}
                        />
                        <Label htmlFor="isPopular">مميزة</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="isActive"
                          checked={formData.isActive}
                          onCheckedChange={(c) => setFormData({ ...formData, isActive: c as boolean })}
                        />
                        <Label htmlFor="isActive">نشطة</Label>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              {/* الحدود */}
              <TabsContent value="limits" className="space-y-3 mt-4">
                <p className="text-sm text-muted-foreground mb-4">
                  حدد الحد الأقصى لكل ميزة، أو اختر "غير محدود" لإزالة الحد
                </p>
                
                <LimitField
                  label="المنشآت"
                  icon={Building2}
                  value={formData.maxFacilities}
                  onChange={(v) => setFormData({ ...formData, maxFacilities: v })}
                  unlimited={formData.maxFacilities === null}
                  onUnlimitedChange={(u) => setFormData({ ...formData, maxFacilities: u ? null : 1 })}
                />
                
                <LimitField
                  label="الخدمات"
                  icon={Wrench}
                  value={formData.maxServices}
                  onChange={(v) => setFormData({ ...formData, maxServices: v })}
                  unlimited={formData.maxServices === null}
                  onUnlimitedChange={(u) => setFormData({ ...formData, maxServices: u ? null : 10 })}
                />
                
                <LimitField
                  label="الموظفين"
                  icon={Users}
                  value={formData.maxEmployees}
                  onChange={(v) => setFormData({ ...formData, maxEmployees: v })}
                  unlimited={formData.maxEmployees === null}
                  onUnlimitedChange={(u) => setFormData({ ...formData, maxEmployees: u ? null : 5 })}
                />
                
                <LimitField
                  label="العروض/شهر"
                  icon={Megaphone}
                  value={formData.maxOffersPerMonth}
                  onChange={(v) => setFormData({ ...formData, maxOffersPerMonth: v })}
                  unlimited={formData.maxOffersPerMonth === null}
                  onUnlimitedChange={(u) => setFormData({ ...formData, maxOffersPerMonth: u ? null : 3 })}
                />
              </TabsContent>
              
              {/* الميزات */}
              <TabsContent value="features" className="space-y-3 mt-4">
                <p className="text-sm text-muted-foreground mb-4">
                  فعّل أو عطّل الميزات المتاحة في هذه الباقة
                </p>
                
                <FeatureField
                  label="الظهور في السوق"
                  icon={Store}
                  checked={formData.marketplaceAccess}
                  onChange={(c) => setFormData({ ...formData, marketplaceAccess: c })}
                  description="عرض المنشأة والخدمات في سوق محفل"
                />
                
                <FeatureField
                  label="التقارير المتقدمة"
                  icon={BarChart3}
                  checked={formData.hasAdvancedReports}
                  onChange={(c) => setFormData({ ...formData, hasAdvancedReports: c })}
                  description="تقارير تفصيلية وتحليلات متقدمة"
                />
                
                <FeatureField
                  label="الوصول للـ API"
                  icon={Code}
                  checked={formData.hasApiAccess}
                  onChange={(c) => setFormData({ ...formData, hasApiAccess: c })}
                  description="التكامل مع أنظمة خارجية عبر API"
                />
                
                <div className="p-3 rounded-lg bg-muted/50 border">
                  <div className="flex items-center gap-2 mb-3">
                    <Headphones className="h-4 w-4 text-primary" />
                    <Label className="font-medium">مستوى الدعم الفني</Label>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {(["basic", "priority", "vip", "dedicated"] as const).map((level) => (
                      <Button
                        key={level}
                        type="button"
                        variant={formData.supportLevel === level ? "default" : "outline"}
                        size="sm"
                        onClick={() => setFormData({ ...formData, supportLevel: level })}
                      >
                        {getSupportLevelLabel(level)}
                      </Button>
                    ))}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
            
            <DialogFooter className="mt-6">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                <X className="h-4 w-4 ml-2" />
                إلغاء
              </Button>
              <Button 
                onClick={handleSubmit}
                disabled={createPlan.isPending || updatePlan.isPending}
              >
                <Save className="h-4 w-4 ml-2" />
                {editingPlan ? "حفظ التغييرات" : "إنشاء الباقة"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      
      {/* قائمة الباقات */}
      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">جاري التحميل...</div>
      ) : !plans?.length ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Crown className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">لا توجد باقات حالياً</p>
            <Button className="mt-4" onClick={() => setIsDialogOpen(true)}>
              <Plus className="h-4 w-4 ml-2" />
              إنشاء أول باقة
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan: any) => (
            <Card key={plan.id} className={`relative ${!plan.is_active && !plan.isActive ? "opacity-60" : ""}`}>
              {(plan.is_popular || plan.isPopular) && (
                <Badge className="absolute -top-2 -right-2 bg-primary">مميزة</Badge>
              )}
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{plan.name_ar || plan.nameAr || plan.name}</CardTitle>
                  <Badge variant="outline">{getTargetRoleLabel(plan.target_role || plan.targetRole)}</Badge>
                </div>
                <CardDescription>{plan.description_ar || plan.descriptionAr || plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* السعر */}
                <div className="text-center py-2 bg-muted rounded-lg">
                  <span className="text-2xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground"> ر.س/شهر</span>
                </div>
                
                {/* الحدود */}
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1"><Building2 className="h-3 w-3" /> المنشآت</span>
                    <span className="font-medium">
                      {(plan.max_facilities ?? plan.maxFacilities) === null ? "∞" : (plan.max_facilities ?? plan.maxFacilities)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1"><Wrench className="h-3 w-3" /> الخدمات</span>
                    <span className="font-medium">
                      {(plan.max_services ?? plan.maxServices) === null ? "∞" : (plan.max_services ?? plan.maxServices)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" /> الموظفين</span>
                    <span className="font-medium">
                      {(plan.max_employees ?? plan.maxEmployees) === null ? "∞" : (plan.max_employees ?? plan.maxEmployees)}
                    </span>
                  </div>
                </div>
                
                {/* الميزات */}
                <div className="flex flex-wrap gap-1">
                  {(plan.marketplace_access || plan.marketplaceAccess) && (
                    <Badge variant="secondary" className="text-xs"><Store className="h-3 w-3 ml-1" />السوق</Badge>
                  )}
                  {(plan.has_advanced_reports || plan.hasAdvancedReports) && (
                    <Badge variant="secondary" className="text-xs"><BarChart3 className="h-3 w-3 ml-1" />تقارير</Badge>
                  )}
                  {(plan.has_api_access || plan.hasApiAccess) && (
                    <Badge variant="secondary" className="text-xs"><Code className="h-3 w-3 ml-1" />API</Badge>
                  )}
                </div>
                
                {/* الأزرار */}
                <div className="flex gap-2 pt-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => openEditDialog(plan)}
                  >
                    <Edit className="h-4 w-4 ml-1" />
                    تعديل
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      if (confirm("هل تريد تعطيل هذه الباقة؟")) {
                        deletePlan.mutate({ id: plan.id });
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
