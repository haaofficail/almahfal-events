/**
 * صفحة إنشاء منشأة جديدة للمورد
 * Vendor Create Facility Page
 */

import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { 
  ArrowRight, 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  Save,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Crown,
  Infinity,
  Plus
} from "lucide-react";

// ألوان نسق الرسمية
export default function CreateFacility() {
  const [, navigate] = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // بيانات المنشأة الجديدة
  const [facilityData, setFacilityData] = useState({
    name: "",
    nameEn: "",
    description: "",
    phone: "",
    email: "",
    website: "",
    address: "",
    city: "",
    commercialRegister: "",
    taxNumber: "",
  });

  // جلب حدود المستخدم
  const { data: limitsData, isLoading: limitsLoading } = trpc.facilities.getMyLimits.useQuery();

  // إنشاء المنشأة
  const createFacility = trpc.facilities.create.useMutation({
    onSuccess: (data) => {
      toast.success("تم إنشاء المنشأة بنجاح!");
      navigate("/vendor/facilities");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!facilityData.name.trim()) {
      toast.error("يرجى إدخال اسم المنشأة");
      return;
    }

    setIsSubmitting(true);
    try {
      await createFacility.mutateAsync(facilityData);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFacilityData(prev => ({ ...prev, [field]: value }));
  };

  // حساب نسبة الاستخدام
  const getUsagePercentage = (current: number, limit: number | null) => {
    if (limit === null) return 0; // غير محدود
    if (limit === 0) return 100;
    return Math.min((current / limit) * 100, 100);
  };

  const canCreate = limitsData?.permissions?.canCreateFacility?.allowed ?? false;

  if (limitsLoading) {
    return (
      <div className="min-h-screen nasaq-bg-page flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--nasaq-primary)]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen nasaq-bg-page" dir="rtl">
      {/* Header */}
      <div 
        className="py-5 px-4"
        style={{ background: `linear-gradient(135deg, ${"var(--nasaq-primary)"} 0%, ${"var(--nasaq-primary-dark)"} 100%)` }}
      >
        <div className="container max-w-4xl mx-auto">
          <Button 
            variant="ghost" 
            className="text-white/80 hover:text-white hover:nasaq-bg-surface/10 mb-4"
            onClick={() => navigate("/vendor/facilities")}
          >
            <ArrowRight className="ml-2 h-4 w-4" />
            العودة للمنشآت
          </Button>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Plus className="h-7 w-7" />
            إنشاء منشأة جديدة
          </h1>
          <p className="text-white/80 mt-2">أضف منشأة جديدة لتقديم خدماتك</p>
        </div>
      </div>

      <div className="container max-w-4xl mx-auto py-5 px-4">
        {/* بطاقة الحدود والاستخدام */}
        <Card className="mb-6 border-[var(--nasaq-primary)] bg-[var(--nasaq-primary)]/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Crown className="h-5 w-5 text-[var(--nasaq-primary)]" />
              حدود باقتك الحالية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {/* المنشآت */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="nasaq-text-sec">المنشآت</span>
                  <span className="font-medium">
                    {limitsData?.usage?.facilitiesCount || 0}
                    {limitsData?.limits?.maxFacilities !== null ? (
                      <span className="nasaq-text-muted">/{limitsData?.limits?.maxFacilities}</span>
                    ) : (
                      <Infinity className="inline h-4 w-4 mr-1 text-[var(--nasaq-primary)]" />
                    )}
                  </span>
                </div>
                <Progress 
                  value={getUsagePercentage(
                    limitsData?.usage?.facilitiesCount || 0,
                    limitsData?.limits?.maxFacilities ?? null
                  )} 
                  className="h-2"
                />
              </div>

              {/* الخدمات */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="nasaq-text-sec">الخدمات</span>
                  <span className="font-medium">
                    {limitsData?.usage?.servicesCount || 0}
                    {limitsData?.limits?.maxServices !== null ? (
                      <span className="nasaq-text-muted">/{limitsData?.limits?.maxServices}</span>
                    ) : (
                      <Infinity className="inline h-4 w-4 mr-1 text-[var(--nasaq-primary)]" />
                    )}
                  </span>
                </div>
                <Progress 
                  value={getUsagePercentage(
                    limitsData?.usage?.servicesCount || 0,
                    limitsData?.limits?.maxServices ?? null
                  )} 
                  className="h-2"
                />
              </div>

              {/* الموظفين */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="nasaq-text-sec">الموظفين</span>
                  <span className="font-medium">
                    {limitsData?.usage?.employeesCount || 0}
                    {limitsData?.limits?.maxEmployees !== null ? (
                      <span className="nasaq-text-muted">/{limitsData?.limits?.maxEmployees}</span>
                    ) : (
                      <Infinity className="inline h-4 w-4 mr-1 text-[var(--nasaq-primary)]" />
                    )}
                  </span>
                </div>
                <Progress 
                  value={getUsagePercentage(
                    limitsData?.usage?.employeesCount || 0,
                    limitsData?.limits?.maxEmployees ?? null
                  )} 
                  className="h-2"
                />
              </div>

              {/* العروض */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="nasaq-text-sec">العروض/شهر</span>
                  <span className="font-medium">
                    {limitsData?.usage?.offersThisMonth || 0}
                    {limitsData?.limits?.maxOffersPerMonth !== null ? (
                      <span className="nasaq-text-muted">/{limitsData?.limits?.maxOffersPerMonth}</span>
                    ) : (
                      <Infinity className="inline h-4 w-4 mr-1 text-[var(--nasaq-primary)]" />
                    )}
                  </span>
                </div>
                <Progress 
                  value={getUsagePercentage(
                    limitsData?.usage?.offersThisMonth || 0,
                    limitsData?.limits?.maxOffersPerMonth ?? null
                  )} 
                  className="h-2"
                />
              </div>
            </div>

            {/* الميزات */}
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t">
              <Badge variant={limitsData?.limits?.marketplaceAccess ? "default" : "secondary"}>
                {limitsData?.limits?.marketplaceAccess ? "✓" : "✗"} السوق
              </Badge>
              <Badge variant={limitsData?.limits?.hasAdvancedReports ? "default" : "secondary"}>
                {limitsData?.limits?.hasAdvancedReports ? "✓" : "✗"} التقارير المتقدمة
              </Badge>
              <Badge variant={limitsData?.limits?.hasApiAccess ? "default" : "secondary"}>
                {limitsData?.limits?.hasApiAccess ? "✓" : "✗"} API
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* تنبيه إذا وصل للحد */}
        {!canCreate && (
          <Alert variant="destructive" className="mb-6">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>لا يمكنك إنشاء منشأة جديدة</AlertTitle>
            <AlertDescription>
              {limitsData?.permissions?.canCreateFacility?.reason || "وصلت للحد الأقصى من المنشآت في باقتك الحالية."}
              <Button variant="link" className="p-0 h-auto mr-2" onClick={() => navigate("/vendor/subscription")}>
                ترقية الباقة
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* نموذج إنشاء المنشأة */}
        <form onSubmit={handleSubmit}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-[var(--nasaq-primary)]" />
                بيانات المنشأة
              </CardTitle>
              <CardDescription>أدخل المعلومات الأساسية للمنشأة</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* الاسم */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">اسم المنشأة (عربي) *</Label>
                  <Input
                    id="name"
                    value={facilityData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    placeholder="مثال: قاعة الأفراح الملكية"
                    disabled={!canCreate}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nameEn">اسم المنشأة (إنجليزي)</Label>
                  <Input
                    id="nameEn"
                    value={facilityData.nameEn}
                    onChange={(e) => handleChange("nameEn", e.target.value)}
                    placeholder="e.g., Royal Events Hall"
                    dir="ltr"
                    disabled={!canCreate}
                  />
                </div>
              </div>

              {/* الوصف */}
              <div className="space-y-2">
                <Label htmlFor="description">وصف المنشأة</Label>
                <Textarea
                  id="description"
                  value={facilityData.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  placeholder="وصف تفصيلي للمنشأة والخدمات المقدمة..."
                  rows={4}
                  disabled={!canCreate}
                />
              </div>

              {/* معلومات التواصل */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    رقم الهاتف
                  </Label>
                  <Input
                    id="phone"
                    value={facilityData.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    placeholder="05xxxxxxxx"
                    dir="ltr"
                    disabled={!canCreate}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    البريد الإلكتروني
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={facilityData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    placeholder="info@example.com"
                    dir="ltr"
                    disabled={!canCreate}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="website" className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  الموقع الإلكتروني
                </Label>
                <Input
                  id="website"
                  value={facilityData.website}
                  onChange={(e) => handleChange("website", e.target.value)}
                  placeholder="https://www.example.com"
                  dir="ltr"
                  disabled={!canCreate}
                />
              </div>

              {/* العنوان */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city" className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    المدينة
                  </Label>
                  <Input
                    id="city"
                    value={facilityData.city}
                    onChange={(e) => handleChange("city", e.target.value)}
                    placeholder="الرياض"
                    disabled={!canCreate}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">العنوان التفصيلي</Label>
                  <Input
                    id="address"
                    value={facilityData.address}
                    onChange={(e) => handleChange("address", e.target.value)}
                    placeholder="الحي، الشارع، رقم المبنى"
                    disabled={!canCreate}
                  />
                </div>
              </div>

              {/* البيانات التجارية */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="commercialRegister">السجل التجاري</Label>
                  <Input
                    id="commercialRegister"
                    value={facilityData.commercialRegister}
                    onChange={(e) => handleChange("commercialRegister", e.target.value)}
                    placeholder="رقم السجل التجاري"
                    dir="ltr"
                    disabled={!canCreate}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="taxNumber">الرقم الضريبي</Label>
                  <Input
                    id="taxNumber"
                    value={facilityData.taxNumber}
                    onChange={(e) => handleChange("taxNumber", e.target.value)}
                    placeholder="رقم التسجيل الضريبي"
                    dir="ltr"
                    disabled={!canCreate}
                  />
                </div>
              </div>

              {/* زر الإنشاء */}
              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => navigate("/vendor/facilities")}
                >
                  إلغاء
                </Button>
                <Button 
                  type="submit"
                  disabled={!canCreate || isSubmitting}
                  style={{ backgroundColor: "var(--nasaq-primary)" }}
                  className="hover:opacity-90"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                      جاري الإنشاء...
                    </>
                  ) : (
                    <>
                      <Save className="ml-2 h-4 w-4" />
                      إنشاء المنشأة
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  );
}
