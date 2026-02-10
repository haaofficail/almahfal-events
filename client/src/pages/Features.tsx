// Header handled by AutoAppShell

import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import {
  Check,
  X,
  Crown,
  Sparkles,
  Zap,
  Calendar,
  Mail,
  Users,
  BarChart3,
  MessageSquare,
} from "lucide-react";

export function Features() {
  const plans = [
    {
      id: "free",
      name: "مجاني",
      price: 0,
      period: "للأبد",
      description: "مثالي للتجربة والاستكشاف",
      icon: Sparkles,
      features: [
        { name: "إنشاء حتى 3 مناسبات", included: true },
        { name: "إرسال حتى 50 دعوة", included: true },
        { name: "تصفح السوق", included: true },
        { name: "الدعم الأساسي", included: true },
        { name: "تقارير متقدمة", included: false },
        { name: "تخصيص الدعوات", included: false },
      ],
    },
    {
      id: "premium",
      name: "بريميوم",
      price: 99,
      period: "شهرياً",
      description: "الأفضل للأفراد والعائلات",
      icon: Crown,
      popular: true,
      features: [
        { name: "مناسبات غير محدودة", included: true },
        { name: "دعوات غير محدودة", included: true },
        { name: "تصفح السوق", included: true },
        { name: "تخصيص الدعوات", included: true },
        { name: "تقارير متقدمة", included: true },
        { name: "الدعم المميز", included: true },
      ],
    },
    {
      id: "enterprise",
      name: "المؤسسات",
      price: 299,
      period: "شهرياً",
      description: "للشركات ومنظمي الفعاليات",
      icon: Zap,
      features: [
        { name: "كل مميزات بريميوم", included: true },
        { name: "إدارة الموردين", included: true },
        { name: "API للمطورين", included: true },
        { name: "تقارير مخصصة", included: true },
        { name: "دعم فوري 24/7", included: true },
        { name: "مدير حساب مخصص", included: true },
      ],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-white to-slate-100">


      <main className="flex-1 container py-8">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-[var(--mahfal-primary-dark)] mb-4">
            اكتشف مميزات محفل
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            منصة متكاملة لتنظيم مناسباتك بأناقة واحترافية
          </p>
        </div>

        <section className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-[var(--mahfal-primary-dark)] mb-2">
              خطط الاشتراك
            </h2>
            <p className="text-gray-600">اختر الخطة المناسبة لاحتياجاتك</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {plans.map((plan) => {
              const Icon = plan.icon;
              return (
                <Card
                  key={plan.id}
                  className={`p-8 relative ${
                    plan.popular
                      ? "border-2 border-[var(--mahfal-primary-dark)] shadow-xl scale-105"
                      : ""
                  }`}
                >
                  {plan.popular && (
                    <Badge className="absolute top-4 left-4 bg-[var(--mahfal-primary-dark)] text-white">
                      الأكثر شعبية
                    </Badge>
                  )}

                  <div className="text-center mb-6">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--mahfal-primary-dark)]/10 flex items-center justify-center">
                      <Icon className="w-8 h-8 text-[var(--mahfal-primary-dark)]" />
                    </div>
                    <h3 className="text-2xl font-bold text-[var(--mahfal-primary-dark)] mb-2">
                      {plan.name}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4">
                      {plan.description}
                    </p>
                    <div className="flex items-baseline justify-center gap-2">
                      <span className="text-5xl font-bold text-[var(--mahfal-primary-dark)]">
                        {plan.price}
                      </span>
                      {plan.price > 0 && (
                        <span className="text-gray-600">ر.س</span>
                      )}
                    </div>
                    <p className="text-gray-500 text-sm mt-1">{plan.period}</p>
                  </div>

                  <div className="space-y-3 mb-6">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-center gap-3">
                        {feature.included ? (
                          <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                        ) : (
                          <X className="w-5 h-5 text-gray-300 flex-shrink-0" />
                        )}
                        <span
                          className={
                            feature.included ? "text-gray-700" : "text-gray-400"
                          }
                        >
                          {feature.name}
                        </span>
                      </div>
                    ))}
                  </div>

                  <Button
                    className={`w-full ${
                      plan.popular
                        ? "bg-[var(--mahfal-primary-dark)] hover:bg-[var(--color-primary)] text-white"
                        : "bg-white border-2 border-[var(--mahfal-primary-dark)] text-[var(--mahfal-primary-dark)] hover:bg-[var(--mahfal-primary-dark)] hover:text-white"
                    }`}
                  >
                    {plan.price === 0 ? "ابدأ مجاناً" : "اشترك الآن"}
                  </Button>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="text-center py-16 bg-gradient-to-r from-[var(--mahfal-primary-dark)] to-[var(--color-primary)] rounded-2xl text-white">
          <Crown className="w-16 h-16 mx-auto mb-6" />
          <h2 className="text-4xl font-bold mb-4">
            جاهز لتنظيم مناسبتك القادمة؟
          </h2>
          <p className="text-xl mb-8 opacity-90">
            ابدأ الآن واستمتع بتجربة تنظيم فريدة
          </p>
          <div className="flex gap-4 justify-center">
            <Button
              size="lg"
              className="bg-white text-[var(--mahfal-primary-dark)] hover:bg-gray-100"
            >
              ابدأ مجاناً
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-2 border-white text-white hover:bg-white hover:text-[var(--mahfal-primary-dark)]"
            >
              تواصل معنا
            </Button>
          </div>
        </section>
      </main>


    </div>
  );
}
