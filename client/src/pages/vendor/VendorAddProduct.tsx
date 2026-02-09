/**
 * صفحة إضافة منتج جديد - منصة محفل
 * مثال: تيشيرت، مجموعة منتجات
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
import { ArrowRight, ArrowLeft, Package, Plus, Trash2, CheckCircle, Upload, Image } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface ProductVariant {
  name: string;
  sku: string;
  price: string;
  stock: string;
}

interface ProductFormData {
  name: string;
  description: string;
  price: string;
  compareAtPrice: string;
  sku: string;
  barcode: string;
  stock: string;
  trackInventory: boolean;
  category: string;
  images: string[];
  variants: ProductVariant[];
  hasVariants: boolean;
  visibility: 'private' | 'marketplace' | 'all';
}

export default function VendorAddProduct() {
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState<ProductFormData>({
    name: "",
    description: "",
    price: "",
    compareAtPrice: "",
    sku: "",
    barcode: "",
    stock: "",
    trackInventory: true,
    category: "",
    images: [],
    variants: [],
    hasVariants: false,
    visibility: 'all',
  });

  const categories = [
    { value: 'clothing', label: 'ملابس' },
    { value: 'accessories', label: 'إكسسوارات' },
    { value: 'gifts', label: 'هدايا' },
    { value: 'decorations', label: 'ديكورات' },
    { value: 'food', label: 'أطعمة ومشروبات' },
    { value: 'other', label: 'أخرى' },
  ];

  const addVariant = () => {
    setFormData(prev => ({
      ...prev,
      variants: [...prev.variants, { name: '', sku: '', price: '', stock: '' }]
    }));
  };

  const updateVariant = (index: number, field: keyof ProductVariant, value: string) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.map((v, i) => 
        i === index ? { ...v, [field]: value } : v
      )
    }));
  };

  const removeVariant = (index: number) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index)
    }));
  };

  const createProductMutation = trpc.catalog.create.useMutation({
    onSuccess: () => {
      toast.success("تم إضافة المنتج بنجاح!");
      navigate('/vendor/services');
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء إضافة المنتج");
      setIsSubmitting(false);
    }
  });

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error("يرجى إدخال اسم المنتج");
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
      await createProductMutation.mutateAsync({
        type: "product",
        title: formData.name,
        description: formData.description || undefined,
        categoryId: 1,
        pricePerDay: parseFloat(formData.price),
        location: "الرياض",
        city: "الرياض",
        supplierName: "مقدم الخدمة",
        supplierPhone: "0500000000",
        isAvailable: true,
        images: formData.images,
        features: [
          ...(formData.sku ? [`SKU: ${formData.sku}`] : []),
          ...(formData.stock ? [`المخزون: ${formData.stock}`] : []),
          ...(formData.compareAtPrice ? [`السعر قبل الخصم: ${formData.compareAtPrice} ر.س`] : []),
        ]
      });
    } catch (error) {
      console.error('Error creating product:', error);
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
            <h1 className="text-xl font-bold">إضافة منتج جديد</h1>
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
                <Package className="w-5 h-5 text-[var(--nasaq-primary)]" />
                معلومات المنتج
              </CardTitle>
              <CardDescription>أدخل المعلومات الأساسية للمنتج</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>اسم المنتج *</Label>
                <Input
                  placeholder="مثال: تيشيرت قطني"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>وصف المنتج</Label>
                <Textarea
                  placeholder="وصف تفصيلي للمنتج"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label>التصنيف</Label>
                <Select
                  value={formData.category}
                  onValueChange={(val) => setFormData({ ...formData, category: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر التصنيف" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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

        {/* Step 2: Pricing & Inventory */}
        {currentStep === 2 && (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>التسعير والمخزون</CardTitle>
              <CardDescription>حدد سعر المنتج وكمية المخزون</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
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
                  <Label>السعر قبل الخصم (ر.س)</Label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={formData.compareAtPrice}
                    onChange={(e) => setFormData({ ...formData, compareAtPrice: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>رمز SKU</Label>
                  <Input
                    placeholder="مثال: PROD-001"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>الباركود</Label>
                  <Input
                    placeholder="مثال: 123456789"
                    value={formData.barcode}
                    onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <Label>تتبع المخزون</Label>
                  <p className="text-sm text-muted-foreground">تتبع كمية المخزون تلقائياً</p>
                </div>
                <Switch
                  checked={formData.trackInventory}
                  onCheckedChange={(checked) => setFormData({ ...formData, trackInventory: checked })}
                />
              </div>

              {formData.trackInventory && (
                <div className="space-y-2">
                  <Label>الكمية المتاحة</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  />
                </div>
              )}

              {/* Variants Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>متغيرات المنتج</Label>
                    <p className="text-sm text-muted-foreground">مثل: مقاسات، ألوان</p>
                  </div>
                  <Switch
                    checked={formData.hasVariants}
                    onCheckedChange={(checked) => setFormData({ ...formData, hasVariants: checked })}
                  />
                </div>

                {formData.hasVariants && (
                  <div className="space-y-4">
                    {formData.variants.map((variant, index) => (
                      <div key={index} className="p-4 border rounded-lg space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">متغير {index + 1}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeVariant(index)}
                          >
                            <Trash2 className="w-4 h-4 text-[var(--nasaq-primary)]" />
                          </Button>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <Input
                            placeholder="الاسم (مثال: أحمر - كبير)"
                            value={variant.name}
                            onChange={(e) => updateVariant(index, 'name', e.target.value)}
                          />
                          <Input
                            placeholder="SKU"
                            value={variant.sku}
                            onChange={(e) => updateVariant(index, 'sku', e.target.value)}
                          />
                          <Input
                            type="number"
                            placeholder="السعر"
                            value={variant.price}
                            onChange={(e) => updateVariant(index, 'price', e.target.value)}
                          />
                          <Input
                            type="number"
                            placeholder="المخزون"
                            value={variant.stock}
                            onChange={(e) => updateVariant(index, 'stock', e.target.value)}
                          />
                        </div>
                      </div>
                    ))}
                    <Button type="button" variant="outline" onClick={addVariant} className="w-full">
                      <Plus className="w-4 h-4 ml-2" />
                      إضافة متغير
                    </Button>
                  </div>
                )}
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
              <CardDescription>راجع بيانات المنتج قبل الحفظ</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gray-50 rounded-xl p-5 space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">اسم المنتج</span>
                  <span className="font-medium">{formData.name || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">السعر</span>
                  <span className="font-medium">{formData.price} ر.س</span>
                </div>
                {formData.compareAtPrice && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">السعر قبل الخصم</span>
                    <span className="font-medium line-through text-[var(--nasaq-primary)]">{formData.compareAtPrice} ر.س</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">SKU</span>
                  <span className="font-medium">{formData.sku || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">المخزون</span>
                  <span className="font-medium">{formData.stock || 'غير محدد'}</span>
                </div>
                {formData.variants.length > 0 && (
                  <div>
                    <span className="text-muted-foreground">المتغيرات:</span>
                    <ul className="mt-2 space-y-1">
                      {formData.variants.map((v, i) => (
                        <li key={i} className="text-sm">
                          {v.name} - {v.price} ر.س ({v.stock} قطعة)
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
                    'حفظ المنتج'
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
