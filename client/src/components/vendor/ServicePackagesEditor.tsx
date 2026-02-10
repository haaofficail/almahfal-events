/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * ServicePackagesEditor - مكون تحرير باقات الخدمة
 * ═══════════════════════════════════════════════════════════════════════════════
 */
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, Star, Package } from "lucide-react";
import { toast } from "sonner";

interface ServicePackage {
  id?: number;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  features: string[];
  isPopular: boolean;
  isActive: boolean;
}

interface ServicePackagesEditorProps {
  packages: ServicePackage[];
  onChange: (packages: ServicePackage[]) => void;
}

export function ServicePackagesEditor({ packages, onChange }: ServicePackagesEditorProps) {
  const [expandedPackageId, setExpandedPackageId] = useState<number | null>(null);

  const addPackage = () => {
    const newPackage: ServicePackage = {
      name: "",
      description: "",
      price: 0,
      features: [],
      isPopular: false,
      isActive: true,
    };
    onChange([...packages, newPackage]);
  };

  const updatePackage = (index: number, updates: Partial<ServicePackage>) => {
    const updated = [...packages];
    updated[index] = { ...updated[index], ...updates };
    onChange(updated);
  };

  const removePackage = (index: number) => {
    onChange(packages.filter((_, i) => i !== index));
  };

  const addFeature = (packageIndex: number) => {
    const updated = [...packages];
    updated[packageIndex].features.push("");
    onChange(updated);
  };

  const updateFeature = (packageIndex: number, featureIndex: number, value: string) => {
    const updated = [...packages];
    updated[packageIndex].features[featureIndex] = value;
    onChange(updated);
  };

  const removeFeature = (packageIndex: number, featureIndex: number) => {
    const updated = [...packages];
    updated[packageIndex].features.splice(featureIndex, 1);
    onChange(updated);
  };

  // باقات افتراضية مقترحة
  const suggestDefaultPackages = () => {
    const defaults: ServicePackage[] = [
      {
        name: "باقة أساسية",
        description: "مناسبة للمناسبات الصغيرة",
        price: 1000,
        features: ["ميزة 1", "ميزة 2", "ميزة 3"],
        isPopular: false,
        isActive: true,
      },
      {
        name: "باقة متوسطة",
        description: "الأكثر شعبية للمناسبات المتوسطة",
        price: 2000,
        originalPrice: 2500,
        features: ["جميع ميزات الباقة الأساسية", "ميزة إضافية 1", "ميزة إضافية 2"],
        isPopular: true,
        isActive: true,
      },
      {
        name: "باقة VIP",
        description: "للمناسبات الفاخرة",
        price: 5000,
        originalPrice: 6000,
        features: ["جميع ميزات الباقة المتوسطة", "خدمة VIP", "ميزة حصرية"],
        isPopular: false,
        isActive: true,
      },
    ];
    onChange(defaults);
    toast.success("تم إضافة الباقات الافتراضية");
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-lg">باقات الخدمة</h3>
          <p className="text-sm text-muted-foreground">
            أضف باقات تسعير مختلفة لخدمتك
          </p>
        </div>
        <div className="flex gap-2">
          {packages.length === 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={suggestDefaultPackages}
            >
              <Package className="w-4 h-4 ml-2" />
              باقات افتراضية
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addPackage}
          >
            <Plus className="w-4 h-4 ml-2" />
            إضافة باقة
          </Button>
        </div>
      </div>

      {/* Packages List */}
      {packages.length === 0 ? (
        <Card className="p-12 text-center">
          <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <h4 className="font-medium mb-2">لا توجد باقات بعد</h4>
          <p className="text-sm text-muted-foreground mb-4">
            أضف باقات تسعير لخدمتك لتوفير خيارات متعددة للعملاء
          </p>
          <Button onClick={suggestDefaultPackages} variant="outline">
            إضافة باقات افتراضية
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {packages.map((pkg, index) => (
            <Card
              key={index}
              className={`
                relative p-6 transition-all duration-200
                ${pkg.isPopular ? 'ring-2 ring-[var(--nasaq-primary)]' : ''}
              `}
            >
              {/* Popular Badge */}
              {pkg.isPopular && (
                <div className="absolute -top-3 right-6 bg-[var(--nasaq-primary)] text-white px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                  <Star className="w-3 h-3" />
                  الأكثر شعبية
                </div>
              )}

              {/* Package Name */}
              <Input
                placeholder="اسم الباقة"
                value={pkg.name}
                onChange={(e) => updatePackage(index, { name: e.target.value })}
                className="mb-3 font-semibold"
              />

              {/* Description */}
              <Textarea
                placeholder="وصف الباقة"
                value={pkg.description}
                onChange={(e) => updatePackage(index, { description: e.target.value })}
                className="mb-3 text-sm"
                rows={2}
              />

              {/* Pricing */}
              <div className="mb-3 space-y-2">
                <div>
                  <label className="text-xs text-muted-foreground">السعر</label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={pkg.price || ""}
                    onChange={(e) => updatePackage(index, { price: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">السعر الأصلي (اختياري)</label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={pkg.originalPrice || ""}
                    onChange={(e) => updatePackage(index, { originalPrice: parseFloat(e.target.value) || undefined })}
                  />
                </div>
              </div>

              {/* Features */}
              <div className="mb-3">
                <label className="text-xs text-muted-foreground mb-2 block">المميزات</label>
                <div className="space-y-2">
                  {pkg.features.map((feature, fIndex) => (
                    <div key={fIndex} className="flex gap-2">
                      <Input
                        placeholder="ميزة"
                        value={feature}
                        onChange={(e) => updateFeature(index, fIndex, e.target.value)}
                        className="text-sm"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFeature(index, fIndex)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addFeature(index)}
                    className="w-full"
                  >
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة ميزة
                  </Button>
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-2 mb-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm">الأكثر شعبية</label>
                  <Switch
                    checked={pkg.isPopular}
                    onCheckedChange={(checked) => updatePackage(index, { isPopular: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-sm">نشطة</label>
                  <Switch
                    checked={pkg.isActive}
                    onCheckedChange={(checked) => updatePackage(index, { isActive: checked })}
                  />
                </div>
              </div>

              {/* Delete Button */}
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => removePackage(index)}
                className="w-full"
              >
                <Trash2 className="w-4 h-4 ml-2" />
                حذف الباقة
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
