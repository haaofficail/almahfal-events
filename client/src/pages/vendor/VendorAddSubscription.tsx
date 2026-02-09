/**
 * صفحة إضافة اشتراك جديد - منصة محفل
 * مثال: اشتراك شهري، اشتراك سنوي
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
import { ArrowRight, ArrowLeft, RefreshCw, Plus, Trash2, CheckCircle } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface SubscriptionFormData {
  name: string;
  description: string;
  price: string;
  billingCycle: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  trialDays: string;
  features: string[];
  maxUsage: string;
  autoRenew: boolean;
  visibility: 'private' | 'marketplace' | 'all';
}

export default function VendorAddSubscription() {
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newFeature, setNewFeature] = useState("");
  
  const [formData, setFormData] = useState<SubscriptionFormData>({
    name: "",
    description: "",
    price: "",
    billingCycle: 'monthly',
    trialDays: "0",
    features: [],
    maxUsage: "",
    autoRenew: true,
    visibility: 'all',
  });

  const billingCycleOptions = [
    { value: 'weekly', label: 'أسبوعي', description: 'يتجدد كل أسبوع' },
    { value: 'monthly', label: 'شهري', description: 'يتجدد كل شهر' },
    { value: 'quarterly', label: 'ربع سنوي', description: 'يتجدد كل 3 أشهر' },
    { value: 'yearly', label: 'سنوي', description: 'يتجدد كل سنة' },
  ];

  const addFeature = () => {
    if (newFeature.trim()) {
      setFormData(prev => ({
        ...prev,
        features: [...prev.features, newFeature.trim()]
      }));
      setNewFeature("");
    }
  };

  const removeFeature = (index: number) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index)
    }));
  };

  const createSubscriptionMutation = trpc.serviceAdvanced.createSubscription.useMutation({
    onSuccess: () => {
      toast.success("تم إنشاء الاشتراك بنجاح!");
      navigate('/vendor/services');
    },
    onError: (error: any) => {
      toast.error(error.message || "حدث خطأ أثناء إنشاء الاشتراك");
      setIsSubmitting(false);
    }
  });

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error("يرجى إدخال اسم الاشتراك");
      setCurrentStep(1);
      return;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      toast.error("يرجى إدخال سعر صحيح");
      setCurrentStep(1);
      return;
    }

    setIsSubmitting(true);

    try {
      await createSubscriptionMutation.mutateAsync({
        name: formData.name,
        description: formData.description || undefined,
        price: parseFloat(formData.price),
        billingCycle: formData.billingCycle,
        trialDays: parseInt(formData.trialDays) || 0,
        features: formData.features,
        autoRenew: formData.autoRenew,
      });
    } catch (error) {
      console.error('Error creating subscription:', error);
    }
  };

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
            <h1 className="text-xl font-bold">إضافة اشتراك جديد</h1>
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
                <RefreshCw className="w-5 h-5 text-[var(--nasaq-primary)]" />
                معلومات الاشتراك
              </CardTitle>
              <CardDescription>أدخل المعلومات الأساسية للاشتراك</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>اسم الاشتراك *</Label>
                <Input
                  placeholder="مثال: اشتراك VIP الشهري"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>وصف الاشتراك</Label>
                <Textarea
                  placeholder="وصف تفصيلي للاشتراك ومميزاته"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>السعر (ر.س) *</Label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>دورة الفوترة *</Label>
                  <Select
                    value={formData.billingCycle}
                    onValueChange={(val: any) => setFormData({ ...formData, billingCycle: val })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {billingCycleOptions.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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

        {/* Step 2: Features & Settings */}
        {currentStep === 2 && (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>مميزات الاشتراك</CardTitle>
              <CardDescription>أضف المميزات التي يحصل عليها المشترك</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>إضافة ميزة</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="مثال: دخول غير محدود للقاعة"
                    value={newFeature}
                    onChange={(e) => setNewFeature(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addFeature()}
                  />
                  <Button type="button" onClick={addFeature} variant="outline">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {formData.features.length > 0 && (
                <div className="space-y-2">
                  <Label>المميزات المضافة</Label>
                  <div className="space-y-2">
                    {formData.features.map((feature, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span>{feature}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFeature(index)}
                        >
                          <Trash2 className="w-4 h-4 text-[var(--nasaq-primary)]" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>فترة التجربة (أيام)</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={formData.trialDays}
                    onChange={(e) => setFormData({ ...formData, trialDays: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>الحد الأقصى للاستخدام</Label>
                  <Input
                    type="number"
                    placeholder="غير محدود"
                    value={formData.maxUsage}
                    onChange={(e) => setFormData({ ...formData, maxUsage: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <Label>التجديد التلقائي</Label>
                  <p className="text-sm text-muted-foreground">تجديد الاشتراك تلقائياً عند انتهائه</p>
                </div>
                <Switch
                  checked={formData.autoRenew}
                  onCheckedChange={(checked) => setFormData({ ...formData, autoRenew: checked })}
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
              <CardDescription>راجع بيانات الاشتراك قبل الحفظ</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gray-50 rounded-xl p-5 space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">اسم الاشتراك</span>
                  <span className="font-medium">{formData.name || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">السعر</span>
                  <span className="font-medium">{formData.price} ر.س / {billingCycleOptions.find(o => o.value === formData.billingCycle)?.label}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">فترة التجربة</span>
                  <span className="font-medium">{formData.trialDays} يوم</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">التجديد التلقائي</span>
                  <span className="font-medium">{formData.autoRenew ? 'نعم' : 'لا'}</span>
                </div>
                {formData.features.length > 0 && (
                  <div>
                    <span className="text-muted-foreground">المميزات:</span>
                    <ul className="mt-2 space-y-1">
                      {formData.features.map((f, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-[var(--nasaq-primary)]" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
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
                    'حفظ الاشتراك'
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
