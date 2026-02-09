/**
 * صفحة إضافة باقة جديدة - منصة محفل
 * مثال: باقة 4 جلسات، باقة علاجية
 */

import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ArrowRight, ArrowLeft, Layers, Plus, Trash2, CheckCircle, Search } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface PackageService {
  serviceId: number;
  serviceName: string;
  quantity: number;
  originalPrice: number;
}

interface PackageFormData {
  name: string;
  description: string;
  price: string;
  validityDays: string;
  services: PackageService[];
  maxUsagePerService: string;
  transferable: boolean;
  visibility: 'private' | 'marketplace' | 'all';
}

export default function VendorAddPackage() {
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [formData, setFormData] = useState<PackageFormData>({
    name: "",
    description: "",
    price: "",
    validityDays: "30",
    services: [],
    maxUsagePerService: "",
    transferable: false,
    visibility: 'all',
  });

  // جلب خدمات المورد
  const { data: vendorServicesData } = trpc.catalog.getMyItems.useQuery({});
  const vendorServices = vendorServicesData?.items || [];

  const addService = (service: any) => {
    if (!formData.services.find(s => s.serviceId === service.id)) {
      setFormData(prev => ({
        ...prev,
        services: [...prev.services, {
          serviceId: service.id,
          serviceName: service.title,
          quantity: 1,
          originalPrice: service.pricePerDay
        }]
      }));
    }
    setSearchQuery("");
  };

  const updateServiceQuantity = (serviceId: number, quantity: number) => {
    setFormData(prev => ({
      ...prev,
      services: prev.services.map(s => 
        s.serviceId === serviceId ? { ...s, quantity } : s
      )
    }));
  };

  const removeService = (serviceId: number) => {
    setFormData(prev => ({
      ...prev,
      services: prev.services.filter(s => s.serviceId !== serviceId)
    }));
  };

  const calculateOriginalTotal = () => {
    return formData.services.reduce((total, s) => total + (s.originalPrice * s.quantity), 0);
  };

  const calculateSavings = () => {
    const original = calculateOriginalTotal();
    const packagePrice = parseFloat(formData.price) || 0;
    return original - packagePrice;
  };

  const createPackageMutation = trpc.serviceAdvanced.createPackage.useMutation({
    onSuccess: () => {
      toast.success("تم إنشاء الباقة بنجاح!");
      navigate('/vendor/services');
    },
    onError: (error: any) => {
      toast.error(error.message || "حدث خطأ أثناء إنشاء الباقة");
      setIsSubmitting(false);
    }
  });

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error("يرجى إدخال اسم الباقة");
      setCurrentStep(1);
      return;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      toast.error("يرجى إدخال سعر صحيح");
      setCurrentStep(1);
      return;
    }
    if (formData.services.length === 0) {
      toast.error("يرجى إضافة خدمة واحدة على الأقل للباقة");
      setCurrentStep(2);
      return;
    }

    setIsSubmitting(true);

    try {
      await createPackageMutation.mutateAsync({
        name: formData.name,
        description: formData.description || undefined,
        price: parseFloat(formData.price),
        validityDays: parseInt(formData.validityDays) || 30,
        services: formData.services.map(s => ({
          serviceId: s.serviceId,
          quantity: s.quantity
        })),
        transferable: formData.transferable,
      });
    } catch (error) {
      console.error('Error creating package:', error);
    }
  };

  const filteredServices = vendorServices?.filter((s: any) => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
    !formData.services.find((ps: any) => ps.serviceId === s.id)
  ) || [];

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => navigate('/vendor/add')}>
              <ArrowRight className="w-4 h-4 ml-2" />
              رجوع
            </Button>
            <h1 className="text-xl font-bold">إضافة باقة جديدة</h1>
            <div className="w-20" />
          </div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="container py-4">
        <div className="flex items-center justify-center gap-4 mb-8">
          {[1, 2, 3].map((step) => (
            <div key={step} className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                currentStep >= step 
                  ? 'bg-[var(--nasaq-primary)] text-white' 
                  : 'bg-gray-200 text-gray-500'
              }`}>
                {currentStep > step ? <CheckCircle className="w-5 h-5" /> : step}
              </div>
              {step < 3 && (
                <div className={`w-16 h-1 mx-2 ${
                  currentStep > step ? 'bg-[var(--nasaq-primary)]' : 'bg-gray-200'
                }`} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Basic Info */}
        {currentStep === 1 && (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-[var(--nasaq-primary)]" />
                معلومات الباقة
              </CardTitle>
              <CardDescription>أدخل المعلومات الأساسية للباقة</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>اسم الباقة *</Label>
                <Input
                  placeholder="مثال: باقة VIP للمناسبات"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>وصف الباقة</Label>
                <Textarea
                  placeholder="وصف تفصيلي للباقة ومحتوياتها"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>سعر الباقة (ر.س) *</Label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>صلاحية الباقة (أيام)</Label>
                  <Input
                    type="number"
                    placeholder="30"
                    value={formData.validityDays}
                    onChange={(e) => setFormData({ ...formData, validityDays: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => setCurrentStep(2)} className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]">
                  التالي
                  <ArrowLeft className="w-4 h-4 mr-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Services */}
        {currentStep === 2 && (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>خدمات الباقة</CardTitle>
              <CardDescription>أضف الخدمات التي تتضمنها الباقة</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Search Services */}
              <div className="space-y-2">
                <Label>البحث عن خدمة</Label>
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="ابحث عن خدمة لإضافتها..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pr-10"
                  />
                </div>
                {searchQuery && filteredServices.length > 0 && (
                  <div className="border rounded-lg max-h-48 overflow-y-auto">
                    {filteredServices.map((service: any) => (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => addService(service)}
                        className="w-full p-3 text-right hover:bg-gray-50 border-b last:border-b-0 flex justify-between items-center"
                      >
                        <span>{service.title}</span>
                        <span className="text-sm text-muted-foreground">{service.pricePerDay} ر.س</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Selected Services */}
              {formData.services.length > 0 && (
                <div className="space-y-3">
                  <Label>الخدمات المضافة</Label>
                  {formData.services.map(service => (
                    <div key={service.serviceId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <span className="font-medium">{service.serviceName}</span>
                        <span className="text-sm text-muted-foreground mr-2">
                          ({service.originalPrice} ر.س للوحدة)
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => updateServiceQuantity(service.serviceId, Math.max(1, service.quantity - 1))}
                          >
                            -
                          </Button>
                          <span className="w-8 text-center">{service.quantity}</span>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => updateServiceQuantity(service.serviceId, service.quantity + 1)}
                          >
                            +
                          </Button>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeService(service.serviceId)}
                        >
                          <Trash2 className="w-4 h-4 text-[var(--nasaq-primary)]" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Summary */}
              {formData.services.length > 0 && formData.price && (
                <div className="bg-[var(--nasaq-primary)] border border-[var(--nasaq-primary)] rounded-xl p-4">
                  <div className="flex justify-between mb-2">
                    <span>السعر الأصلي للخدمات</span>
                    <span className="line-through text-muted-foreground">{calculateOriginalTotal()} ر.س</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span>سعر الباقة</span>
                    <span className="font-bold text-[var(--nasaq-primary)]">{formData.price} ر.س</span>
                  </div>
                  {calculateSavings() > 0 && (
                    <div className="flex justify-between text-[var(--nasaq-primary)] font-bold">
                      <span>التوفير</span>
                      <span>{calculateSavings()} ر.س</span>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <Label>قابلة للتحويل</Label>
                  <p className="text-sm text-muted-foreground">السماح بتحويل الباقة لشخص آخر</p>
                </div>
                <Switch
                  checked={formData.transferable}
                  onCheckedChange={(checked) => setFormData({ ...formData, transferable: checked })}
                />
              </div>

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setCurrentStep(1)}>
                  <ArrowRight className="w-4 h-4 ml-2" />
                  السابق
                </Button>
                <Button onClick={() => setCurrentStep(3)} className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]">
                  التالي
                  <ArrowLeft className="w-4 h-4 mr-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Review & Submit */}
        {currentStep === 3 && (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>مراجعة وتأكيد</CardTitle>
              <CardDescription>راجع بيانات الباقة قبل الحفظ</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gradient-to-br from-[var(--nasaq-primary)] to-[var(--nasaq-primary-dark)] rounded-2xl p-5 text-white">
                <div className="flex items-center gap-3 mb-4">
                  <Layers className="w-8 h-8" />
                  <span className="text-2xl font-bold">{formData.name || 'اسم الباقة'}</span>
                </div>
                <p className="opacity-80 text-sm mb-4">{formData.description || 'وصف الباقة'}</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{formData.price || '0'}</span>
                  <span className="text-lg">ر.س</span>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-5 space-y-4">
                <h4 className="font-bold">محتويات الباقة:</h4>
                {formData.services.map(s => (
                  <div key={s.serviceId} className="flex justify-between">
                    <span>{s.serviceName}</span>
                    <span className="font-medium">× {s.quantity}</span>
                  </div>
                ))}
                <div className="border-t pt-4 flex justify-between">
                  <span className="text-muted-foreground">صلاحية الباقة</span>
                  <span className="font-medium">{formData.validityDays} يوم</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">قابلة للتحويل</span>
                  <span className="font-medium">{formData.transferable ? 'نعم' : 'لا'}</span>
                </div>
              </div>

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setCurrentStep(2)}>
                  <ArrowRight className="w-4 h-4 ml-2" />
                  السابق
                </Button>
                <Button 
                  onClick={handleSubmit} 
                  disabled={isSubmitting}
                  className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full ml-2" />
                      جاري الحفظ...
                    </>
                  ) : (
                    'حفظ الباقة'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
