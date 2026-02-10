/**
 * صفحة إضافة قسيمة هدية جديدة - منصة محفل
 * أنشئ قسائم هدايا بمبالغ ثابتة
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
import { ArrowRight, ArrowLeft, Gift, Plus, Trash2, CheckCircle } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface GiftCardFormData {
  name: string;
  description: string;
  amounts: string[];
  customAmount: boolean;
  minAmount: string;
  maxAmount: string;
  expiryDays: string;
  design: string;
  visibility: 'private' | 'marketplace' | 'all';
}

export default function VendorAddGiftCard() {
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newAmount, setNewAmount] = useState("");
  
  const [formData, setFormData] = useState<GiftCardFormData>({
    name: "",
    description: "",
    amounts: ["50", "100", "200", "500"],
    customAmount: false,
    minAmount: "10",
    maxAmount: "5000",
    expiryDays: "365",
    design: "classic",
    visibility: 'all',
  });

  const designs = [
    { value: 'classic', label: 'كلاسيكي', color: "var(--nasaq-primary)" },
    { value: 'modern', label: 'عصري', color: "var(--nasaq-primary)" },
    { value: 'elegant', label: 'أنيق', color: "var(--nasaq-primary)" },
    { value: 'festive', label: 'احتفالي', color: 'var(--status-success)' },
  ];

  const addAmount = () => {
    if (newAmount && !formData.amounts.includes(newAmount)) {
      setFormData(prev => ({
        ...prev,
        amounts: [...prev.amounts, newAmount].sort((a, b) => parseFloat(a) - parseFloat(b))
      }));
      setNewAmount("");
    }
  };

  const removeAmount = (amount: string) => {
    setFormData(prev => ({
      ...prev,
      amounts: prev.amounts.filter(a => a !== amount)
    }));
  };

  const createGiftCardMutation = trpc.serviceAdvanced.createGiftCard.useMutation({
    onSuccess: () => {
      toast.success("تم إنشاء قسيمة الهدية بنجاح!");
      navigate('/vendor/services');
    },
    onError: (error: any) => {
      toast.error(error.message || "حدث خطأ أثناء إنشاء قسيمة الهدية");
      setIsSubmitting(false);
    }
  });

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error("يرجى إدخال اسم قسيمة الهدية");
      setCurrentStep(1);
      return;
    }
    if (formData.amounts.length === 0 && !formData.customAmount) {
      toast.error("يرجى إضافة مبالغ للقسيمة أو تفعيل المبلغ المخصص");
      setCurrentStep(2);
      return;
    }

    setIsSubmitting(true);

    try {
      await createGiftCardMutation.mutateAsync({
        name: formData.name,
        description: formData.description || undefined,
        amounts: formData.amounts.map(a => parseFloat(a)),
        customAmount: formData.customAmount,
        minAmount: formData.customAmount ? parseFloat(formData.minAmount) : undefined,
        maxAmount: formData.customAmount ? parseFloat(formData.maxAmount) : undefined,
        expiryDays: parseInt(formData.expiryDays) || 365,
      });
    } catch (error) {
      console.error('Error creating gift card:', error);
    }
  };

  return (
    <div className="min-h-screen nasaq-bg-page pb-32">
      {/* Header */}
      <header className="nasaq-bg-surface border-b sticky top-0 z-10">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => navigate('/vendor/add')}>
              <ArrowRight className="w-4 h-4 ml-2" />
              رجوع
            </Button>
            <h1 className="text-xl font-bold">إضافة قسيمة هدية</h1>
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
                  : 'nasaq-nasaq-bg-light nasaq-text-sec'
              }`}>
                {currentStep > step ? <CheckCircle className="w-5 h-5" /> : step}
              </div>
              {step < 3 && (
                <div className={`w-16 h-1 mx-2 ${
                  currentStep > step ? 'bg-[var(--nasaq-primary)]' : 'nasaq-nasaq-bg-light'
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
                <Gift className="w-5 h-5 text-[var(--nasaq-primary)]" />
                معلومات قسيمة الهدية
              </CardTitle>
              <CardDescription>أدخل المعلومات الأساسية لقسيمة الهدية</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>اسم قسيمة الهدية *</Label>
                <Input
                  placeholder="مثال: قسيمة هدية محفل"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>وصف القسيمة</Label>
                <Textarea
                  placeholder="وصف قسيمة الهدية وكيفية استخدامها"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label>تصميم القسيمة</Label>
                <div className="grid grid-cols-2 gap-3">
                  {designs.map(design => (
                    <button
                      key={design.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, design: design.value })}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        formData.design === design.value 
                          ? 'border-[var(--nasaq-primary)] bg-[var(--nasaq-primary)]/5' 
                          : 'nasaq-border-default hover:nasaq-border-default'
                      }`}
                    >
                      <div 
                        className="w-full h-16 rounded-lg mb-2"
                        style={{ backgroundColor: design.color }}
                      />
                      <span className="font-medium">{design.label}</span>
                    </button>
                  ))}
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

        {/* Step 2: Amounts & Settings */}
        {currentStep === 2 && (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>المبالغ والإعدادات</CardTitle>
              <CardDescription>حدد المبالغ المتاحة لقسيمة الهدية</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>المبالغ المتاحة (ر.س)</Label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {formData.amounts.map(amount => (
                    <div 
                      key={amount}
                      className="flex items-center gap-2 bg-[var(--nasaq-primary)]/10 text-[var(--nasaq-primary)] px-4 py-2 rounded-full"
                    >
                      <span className="font-bold">{amount} ر.س</span>
                      <button
                        type="button"
                        onClick={() => removeAmount(amount)}
                        className="hover:bg-[var(--nasaq-primary)]/20 rounded-full p-1"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="أضف مبلغ جديد"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addAmount()}
                  />
                  <Button type="button" onClick={addAmount} variant="outline">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 nasaq-bg-page rounded-lg">
                <div>
                  <Label>السماح بمبلغ مخصص</Label>
                  <p className="text-sm nasaq-text-sec">السماح للعميل بإدخال مبلغ مخصص</p>
                </div>
                <Switch
                  checked={formData.customAmount}
                  onCheckedChange={(checked) => setFormData({ ...formData, customAmount: checked })}
                />
              </div>

              {formData.customAmount && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>الحد الأدنى (ر.س)</Label>
                    <Input
                      type="number"
                      value={formData.minAmount}
                      onChange={(e) => setFormData({ ...formData, minAmount: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>الحد الأقصى (ر.س)</Label>
                    <Input
                      type="number"
                      value={formData.maxAmount}
                      onChange={(e) => setFormData({ ...formData, maxAmount: e.target.value })}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label>صلاحية القسيمة (أيام)</Label>
                <Input
                  type="number"
                  value={formData.expiryDays}
                  onChange={(e) => setFormData({ ...formData, expiryDays: e.target.value })}
                />
                <p className="text-sm nasaq-text-sec">
                  القسيمة صالحة لمدة {formData.expiryDays} يوم من تاريخ الشراء
                </p>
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
              <CardDescription>راجع بيانات قسيمة الهدية قبل الحفظ</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Preview Card */}
              <div 
                className="rounded-2xl p-5 text-white"
                style={{ backgroundColor: designs.find(d => d.value === formData.design)?.color || "var(--nasaq-primary)" }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <Gift className="w-8 h-8" />
                  <span className="text-2xl font-bold">قسيمة هدية</span>
                </div>
                <h3 className="text-xl font-bold mb-2">{formData.name || 'اسم القسيمة'}</h3>
                <p className="opacity-80 text-sm">{formData.description || 'وصف القسيمة'}</p>
              </div>

              <div className="nasaq-bg-page rounded-xl p-5 space-y-4">
                <div className="flex justify-between">
                  <span className="nasaq-text-sec">المبالغ المتاحة</span>
                  <span className="font-medium">{formData.amounts.join('، ')} ر.س</span>
                </div>
                <div className="flex justify-between">
                  <span className="nasaq-text-sec">مبلغ مخصص</span>
                  <span className="font-medium">{formData.customAmount ? `نعم (${formData.minAmount} - ${formData.maxAmount} ر.س)` : 'لا'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="nasaq-text-sec">الصلاحية</span>
                  <span className="font-medium">{formData.expiryDays} يوم</span>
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
                    'حفظ قسيمة الهدية'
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
