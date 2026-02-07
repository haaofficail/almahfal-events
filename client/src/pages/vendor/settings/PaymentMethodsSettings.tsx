import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, CreditCard, Wallet, Banknote, Check, X, Smartphone, Building2, QrCode } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

export default function PaymentMethodsSettings() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  const [paymentMethods, setPaymentMethods] = useState({
    mada: true,
    visa: true,
    mastercard: true,
    applePay: true,
    stcPay: false,
    bankTransfer: true,
    cash: true,
    tabby: false,
    tamara: false,
  });

  const handleToggle = (method: keyof typeof paymentMethods) => {
    setPaymentMethods(prev => ({
      ...prev,
      [method]: !prev[method]
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // TODO: حفظ في قاعدة البيانات
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast({
        title: "تم الحفظ",
        description: "تم تحديث طرق الدفع المقبولة بنجاح",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const paymentMethodsList = [
    {
      id: "mada",
      name: "مدى",
      description: "بطاقات مدى المحلية",
      icon: <CreditCard className="w-5 h-5" />,
      color: "bg-green-100 text-green-600",
      popular: true,
    },
    {
      id: "visa",
      name: "Visa",
      description: "بطاقات فيزا الائتمانية",
      icon: <CreditCard className="w-5 h-5" />,
      color: "bg-blue-100 text-blue-600",
      popular: true,
    },
    {
      id: "mastercard",
      name: "Mastercard",
      description: "بطاقات ماستركارد",
      icon: <CreditCard className="w-5 h-5" />,
      color: "bg-orange-100 text-orange-600",
      popular: true,
    },
    {
      id: "applePay",
      name: "Apple Pay",
      description: "الدفع عبر أبل باي",
      icon: <Smartphone className="w-5 h-5" />,
      color: "bg-gray-100 text-gray-600",
      popular: true,
    },
    {
      id: "stcPay",
      name: "STC Pay",
      description: "محفظة STC Pay",
      icon: <Wallet className="w-5 h-5" />,
      color: "bg-[var(--nasaq-bg-light)] text-[var(--nasaq-primary)]",
      popular: false,
    },
    {
      id: "bankTransfer",
      name: "تحويل بنكي",
      description: "التحويل المباشر للحساب",
      icon: <Building2 className="w-5 h-5" />,
      color: "bg-teal-100 text-teal-600",
      popular: false,
    },
    {
      id: "cash",
      name: "نقداً",
      description: "الدفع عند الاستلام",
      icon: <Banknote className="w-5 h-5" />,
      color: "bg-emerald-100 text-emerald-600",
      popular: false,
    },
  ];

  const bnplMethods = [
    {
      id: "tabby",
      name: "Tabby",
      description: "قسّمها على 4 دفعات",
      icon: <QrCode className="w-5 h-5" />,
      color: "bg-teal-100 text-teal-600",
      badge: "قريباً",
    },
    {
      id: "tamara",
      name: "Tamara",
      description: "اشترِ الآن وادفع لاحقاً",
      icon: <QrCode className="w-5 h-5" />,
      color: "bg-pink-100 text-pink-600",
      badge: "قريباً",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-slate-50" dir="rtl">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-purple-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/nasaq/dashboard">
                <button className="p-2 hover:bg-purple-50 rounded-xl transition-colors">
                  <ArrowRight className="w-5 h-5 text-[var(--nasaq-primary)]" />
                </button>
              </Link>
              <div>
                <h1 className="text-xl font-bold text-gray-900">طرق الدفع المقبولة</h1>
                <p className="text-sm text-gray-500">إدارة طرق الدفع التي تقبلها في منشأتك</p>
              </div>
            </div>
            <Button 
              onClick={handleSave} 
              disabled={isLoading}
              className="bg-[var(--nasaq-primary)] hover:bg-purple-700"
            >
              {isLoading ? "جاري الحفظ..." : "حفظ التغييرات"}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Main Payment Methods */}
        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[var(--nasaq-primary)]" />
              طرق الدفع الأساسية
            </CardTitle>
            <CardDescription>اختر طرق الدفع التي تريد قبولها من عملائك</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {paymentMethodsList.map((method) => (
              <div 
                key={method.id}
                className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-purple-200 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${method.color}`}>
                    {method.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900">{method.name}</h3>
                      {method.popular && (
                        <Badge variant="secondary" className="text-xs bg-[var(--nasaq-bg-light)] text-purple-700">
                          شائع
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">{method.description}</p>
                  </div>
                </div>
                <Switch
                  checked={paymentMethods[method.id as keyof typeof paymentMethods]}
                  onCheckedChange={() => handleToggle(method.id as keyof typeof paymentMethods)}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Buy Now Pay Later */}
        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Wallet className="w-5 h-5 text-[var(--nasaq-primary)]" />
              اشترِ الآن وادفع لاحقاً
            </CardTitle>
            <CardDescription>خيارات التقسيط والدفع الآجل</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {bnplMethods.map((method) => (
              <div 
                key={method.id}
                className="flex items-center justify-between p-4 rounded-xl border border-gray-100 bg-gray-50/50"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${method.color}`}>
                    {method.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900">{method.name}</h3>
                      <Badge variant="outline" className="text-xs">
                        {method.badge}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500">{method.description}</p>
                  </div>
                </div>
                <Switch disabled />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Active Methods Summary */}
        <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-violet-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">طرق الدفع المفعّلة</p>
                <div className="flex items-center gap-2 flex-wrap">
                  {Object.entries(paymentMethods)
                    .filter(([_, enabled]) => enabled)
                    .map(([method]) => {
                      const methodInfo = paymentMethodsList.find(m => m.id === method);
                      return methodInfo ? (
                        <Badge key={method} variant="secondary" className="bg-white">
                          <Check className="w-3 h-3 ml-1 text-green-600" />
                          {methodInfo.name}
                        </Badge>
                      ) : null;
                    })}
                </div>
              </div>
              <div className="text-left">
                <p className="text-3xl font-bold text-purple-700">
                  {Object.values(paymentMethods).filter(Boolean).length}
                </p>
                <p className="text-sm text-gray-500">طريقة مفعّلة</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
