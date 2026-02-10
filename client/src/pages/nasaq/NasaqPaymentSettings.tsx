import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CreditCard, CheckCircle2 } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";

/**
 * صفحة إعدادات طرق الدفع في نسق
 * يتيح للمورد تفعيل/تعطيل طرق الدفع المختلفة
 */
export default function NasaqPaymentSettings() {
  const { toast } = useToast();
  
  // الحصول على بيانات المنشأة
  const { data: facility, isLoading: loadingFacility } = trpc.vendor.getFacility.useQuery();
  
  // حالة طرق الدفع
  const [paymentMethods, setPaymentMethods] = useState({
    supportsMada: true,
    supportsVisa: true,
    supportsMastercard: true,
    supportsApplePay: true,
    supportsTabby: false,
    supportsTamara: false,
  });

  // تحديث الحالة عند تحميل البيانات
  useEffect(() => {
    if (facility) {
      setPaymentMethods({
        supportsMada: facility.supportsMada ?? true,
        supportsVisa: facility.supportsVisa ?? true,
        supportsMastercard: facility.supportsMastercard ?? true,
        supportsApplePay: facility.supportsApplePay ?? true,
        supportsTabby: facility.supportsTabby ?? false,
        supportsTamara: facility.supportsTamara ?? false,
      });
    }
  }, [facility]);

  // حفظ الإعدادات
  const updatePaymentMethods = trpc.vendor.updatePaymentMethods.useMutation({
    onSuccess: () => {
      toast({
        title: "تم الحفظ",
        description: "تم تحديث إعدادات طرق الدفع بنجاح",
      });
    },
    onError: (error) => {
      toast({
        title: "خطأ",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    updatePaymentMethods.mutate(paymentMethods);
  };

  if (loadingFacility) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container max-w-4xl py-5">
      <div className="mb-8">
        <h1 className="text-2xl font-bold nasaq-text-primary mb-2">طرق الدفع</h1>
        <p className="nasaq-text-sec">
          إدارة طرق الدفع المتاحة لعملائك في السوق
        </p>
      </div>

      <Card className="p-5">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <CreditCard className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold nasaq-text-primary">طرق الدفع المدعومة</h2>
            <p className="text-sm nasaq-text-sec">
              فعّل طرق الدفع التي تريد عرضها للعملاء
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {/* طرق الدفع الأساسية (دائماً مفعلة) */}
          <div className="border-b nasaq-border-default pb-6">
            <h3 className="text-lg font-semibold nasaq-text-primary mb-4">
              طرق الدفع الأساسية (مفعلة دائماً)
            </h3>
            <div className="space-y-4">
              {/* مدى */}
              <div className="flex items-center justify-between p-4 nasaq-bg-light/30 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-purple-100 flex items-center justify-center">
                    <span className="text-sm font-bold text-purple-700">مدى</span>
                  </div>
                  <div>
                    <p className="font-semibold nasaq-text-primary">مدى</p>
                    <p className="text-sm nasaq-text-sec">بطاقات مدى السعودية</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-medium text-green-600">مفعل</span>
                </div>
              </div>

              {/* فيزا */}
              <div className="flex items-center justify-between p-4 nasaq-bg-light/30 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-[background-color:var(--nasaq-bg-light)] flex items-center justify-center">
                    <span className="text-xs font-bold text-[color:var(--nasaq-primary-dark)]">VISA</span>
                  </div>
                  <div>
                    <p className="font-semibold nasaq-text-primary">فيزا</p>
                    <p className="text-sm nasaq-text-sec">بطاقات فيزا العالمية</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-medium text-green-600">مفعل</span>
                </div>
              </div>

              {/* ماستركارد */}
              <div className="flex items-center justify-between p-4 nasaq-bg-light/30 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-red-100 flex items-center justify-center">
                    <span className="text-xs font-bold text-red-600">MC</span>
                  </div>
                  <div>
                    <p className="font-semibold nasaq-text-primary">ماستركارد</p>
                    <p className="text-sm nasaq-text-sec">بطاقات ماستركارد العالمية</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-medium text-green-600">مفعل</span>
                </div>
              </div>

              {/* Apple Pay */}
              <div className="flex items-center justify-between p-4 nasaq-bg-light/30 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-black flex items-center justify-center">
                    <span className="text-xs font-bold text-white">🍎</span>
                  </div>
                  <div>
                    <p className="font-semibold nasaq-text-primary">Apple Pay</p>
                    <p className="text-sm nasaq-text-sec">الدفع عبر Apple Pay</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-medium text-green-600">مفعل</span>
                </div>
              </div>
            </div>
          </div>

          {/* طرق الدفع الاختيارية */}
          <div>
            <h3 className="text-lg font-semibold nasaq-text-primary mb-4">
              طرق الدفع الاختيارية (التقسيط)
            </h3>
            <div className="space-y-4">
              {/* تابي */}
              <div className="flex items-center justify-between p-4 border nasaq-border-default rounded-lg hover:border-primary/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-teal-100 flex items-center justify-center">
                    <span className="text-xs font-bold text-teal-700">تابي</span>
                  </div>
                  <div>
                    <p className="font-semibold nasaq-text-primary">تابي</p>
                    <p className="text-sm nasaq-text-sec">التقسيط بدون فوائد - ادفع على 4 دفعات</p>
                  </div>
                </div>
                <Switch
                  checked={paymentMethods.supportsTabby}
                  onCheckedChange={(checked) =>
                    setPaymentMethods({ ...paymentMethods, supportsTabby: checked })
                  }
                />
              </div>

              {/* تمارا */}
              <div className="flex items-center justify-between p-4 border nasaq-border-default rounded-lg hover:border-primary/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-green-100 flex items-center justify-center">
                    <span className="text-xs font-bold text-green-700">تمارا</span>
                  </div>
                  <div>
                    <p className="font-semibold nasaq-text-primary">تمارا</p>
                    <p className="text-sm nasaq-text-sec">التقسيط بدون فوائد - ادفع على 3 أو 4 دفعات</p>
                  </div>
                </div>
                <Switch
                  checked={paymentMethods.supportsTamara}
                  onCheckedChange={(checked) =>
                    setPaymentMethods({ ...paymentMethods, supportsTamara: checked })
                  }
                />
              </div>
            </div>
          </div>
        </div>

        {/* زر الحفظ */}
        <div className="mt-8 flex justify-end">
          <Button
            onClick={handleSave}
            disabled={updatePaymentMethods.isPending}
            size="lg"
          >
            {updatePaymentMethods.isPending && (
              <Loader2 className="w-4 h-4 ml-2 animate-spin" />
            )}
            حفظ الإعدادات
          </Button>
        </div>
      </Card>

      {/* ملاحظة */}
      <Card className="p-4 mt-6 bg-[background-color:var(--nasaq-bg-light)] border-blue-200">
        <div className="flex gap-3">
          <div className="text-[color:var(--nasaq-primary)]">ℹ️</div>
          <div>
            <p className="text-sm font-medium text-nasaq-text-primary mb-1">ملاحظة مهمة</p>
            <p className="text-sm text-[color:var(--nasaq-primary-dark)]">
              طرق الدفع الأساسية (مدى، فيزا، ماستركارد، Apple Pay) مفعلة دائماً لجميع المنشآت.
              يمكنك تفعيل طرق الدفع الاختيارية (تابي، تمارا) حسب رغبتك.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
