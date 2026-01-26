import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  UserPlus,
  LogIn,
  Building2,
  Package,
  Calendar,
  CreditCard,
  Store,
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  Phone,
  MessageSquare,
  Star,
  TrendingUp,
  Shield,
  Zap,
  Home,
} from "lucide-react";

interface Step {
  id: number;
  title: string;
  description: string;
  icon: any;
  details: string[];
  action?: {
    label: string;
    href: string;
  };
}

const providerJourneySteps: Step[] = [
  {
    id: 1,
    title: "التسجيل كمقدم خدمة",
    description: "ابدأ رحلتك بإنشاء حساب جديد",
    icon: UserPlus,
    details: [
      "ادخل رقم جوالك السعودي",
      "استلم رمز التحقق OTP (للتجربة: 1234)",
      "أكمل بياناتك الأساسية",
      "سيتم تحويلك تلقائياً للوحة مقدم الخدمة",
    ],
    action: {
      label: "سجل الآن",
      href: "/auth/login",
    },
  },
  {
    id: 2,
    title: "إعداد المنشأة",
    description: "أنشئ ملف منشأتك الاحترافي",
    icon: Building2,
    details: [
      "أضف اسم المنشأة ووصفها",
      "ارفع الشعار وصور المعرض",
      "حدد الموقع ومعلومات التواصل",
      "أضف السجل التجاري (اختياري للتوثيق)",
    ],
  },
  {
    id: 3,
    title: "إضافة الخدمات",
    description: "اعرض خدماتك للعملاء",
    icon: Package,
    details: [
      "أضف عنوان ووصف الخدمة",
      "حدد الأسعار (يومي/ساعي)",
      "ارفع صور احترافية للخدمة",
      "حدد المدن المتاحة والسعة",
    ],
  },
  {
    id: 4,
    title: "الاشتراك في المنصة",
    description: "فعّل حسابك للظهور للعملاء",
    icon: CreditCard,
    details: [
      "اختر خطة الاشتراك المناسبة",
      "الخطة الأساسية: 99 ر.س/شهر",
      "الخطة الاحترافية: 299 ر.س/شهر",
      "الخطة المتقدمة: 999 ر.س/سنة",
    ],
    action: {
      label: "عرض الخطط",
      href: "/subscriptions",
    },
  },
  {
    id: 5,
    title: "استقبال الحجوزات",
    description: "ابدأ باستقبال طلبات العملاء",
    icon: Calendar,
    details: [
      "استلم إشعارات الحجوزات الجديدة",
      "راجع تفاصيل الحجز والعميل",
      "قبول أو رفض الحجز مع السبب",
      "تواصل مع العميل عبر المنصة",
    ],
  },
  {
    id: 6,
    title: "سوق العروض (اختياري)",
    description: "زد مبيعاتك بعروض مميزة",
    icon: Store,
    details: [
      "اشترك في سوق العروض (99 ر.س/شهر)",
      "أنشئ عروض وخصومات جذابة",
      "ظهور مميز في صفحة العروض",
      "تتبع أداء عروضك",
    ],
    action: {
      label: "سوق العروض",
      href: "/marketplace",
    },
  },
];

const benefits = [
  {
    icon: TrendingUp,
    title: "زيادة المبيعات",
    description: "وصول لآلاف العملاء الباحثين عن خدمات المناسبات",
  },
  {
    icon: Shield,
    title: "حماية وأمان",
    description: "نظام دفع آمن وحماية لحقوق مقدمي الخدمات",
  },
  {
    icon: Zap,
    title: "إدارة سهلة",
    description: "لوحة تحكم متكاملة لإدارة الحجوزات والخدمات",
  },
  {
    icon: Star,
    title: "تقييمات موثوقة",
    description: "نظام تقييم يبني سمعتك ويزيد ثقة العملاء",
  },
];

export default function ProviderGuide() {
  const [activeStep, setActiveStep] = useState(1);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <Home className="h-4 w-4 ml-2" />
                الرئيسية
              </Button>
            </Link>
            <h1 className="text-xl font-bold text-primary">دليل مقدم الخدمة</h1>
            <Link href="/auth/login">
              <Button size="sm">
                <LogIn className="h-4 w-4 ml-2" />
                تسجيل الدخول
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-br from-primary/5 to-primary/10">
        <div className="container text-center">
          <Badge className="mb-4" variant="secondary">
            انضم لأكثر من 500 مقدم خدمة
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            ابدأ رحلتك مع <span className="text-primary">محفل</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            دليل شامل لمقدمي الخدمات للانضمام للمنصة وبدء استقبال الحجوزات
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/auth/login">
              <Button size="lg">
                <UserPlus className="h-5 w-5 ml-2" />
                سجل كمقدم خدمة
              </Button>
            </Link>
            <Link href="/marketplace">
              <Button size="lg" variant="outline">
                تصفح السوق
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Journey Steps */}
      <section className="py-16">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">رحلة مقدم الخدمة</h2>
            <p className="text-muted-foreground">
              6 خطوات بسيطة للانضمام وبدء العمل
            </p>
          </div>

          {/* Step Navigation */}
          <div className="flex justify-center mb-8 overflow-x-auto pb-4">
            <div className="flex gap-2">
              {providerJourneySteps.map((step) => (
                <Button
                  key={step.id}
                  variant={activeStep === step.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveStep(step.id)}
                  className="whitespace-nowrap"
                >
                  {step.id}. {step.title}
                </Button>
              ))}
            </div>
          </div>

          {/* Active Step Details */}
          <div className="max-w-3xl mx-auto">
            {providerJourneySteps.map((step) => (
              <div
                key={step.id}
                className={`transition-all duration-300 ${
                  activeStep === step.id ? "block" : "hidden"
                }`}
              >
                <Card className="border-2 border-primary/20">
                  <CardHeader className="text-center pb-2">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <step.icon className="h-8 w-8 text-primary" />
                    </div>
                    <Badge variant="secondary" className="mb-2">
                      الخطوة {step.id}
                    </Badge>
                    <CardTitle className="text-2xl">{step.title}</CardTitle>
                    <CardDescription className="text-lg">
                      {step.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {step.details.map((detail, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                    {step.action && (
                      <div className="mt-6 text-center">
                        <Link href={step.action.href}>
                          <Button>
                            {step.action.label}
                            <ArrowLeft className="h-4 w-4 mr-2" />
                          </Button>
                        </Link>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Navigation Buttons */}
                <div className="flex justify-between mt-6">
                  <Button
                    variant="outline"
                    disabled={step.id === 1}
                    onClick={() => setActiveStep(step.id - 1)}
                  >
                    <ArrowRight className="h-4 w-4 ml-2" />
                    السابق
                  </Button>
                  <Button
                    disabled={step.id === providerJourneySteps.length}
                    onClick={() => setActiveStep(step.id + 1)}
                  >
                    التالي
                    <ArrowLeft className="h-4 w-4 mr-2" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 bg-gray-50">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">لماذا تنضم لمحفل؟</h2>
            <p className="text-muted-foreground">
              مزايا حصرية لمقدمي الخدمات
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => (
              <Card key={index} className="text-center">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <benefit.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{benefit.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {benefit.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Accounts */}
      <section className="py-16">
        <div className="container">
          <div className="max-w-2xl mx-auto">
            <Card className="border-2 border-amber-200 bg-amber-50">
              <CardHeader className="text-center">
                <Badge className="mb-2 bg-amber-500">حسابات تجريبية</Badge>
                <CardTitle>جرب المنصة الآن</CardTitle>
                <CardDescription>
                  استخدم هذه الحسابات لاستكشاف المنصة
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-white rounded-lg border">
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="destructive">أدمن</Badge>
                      <span className="font-mono text-sm">0500000001</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      لوحة إدارة كاملة للمنصة
                    </p>
                  </div>
                  <div className="p-4 bg-white rounded-lg border">
                    <div className="flex items-center justify-between mb-2">
                      <Badge className="bg-blue-500">مقدم خدمة</Badge>
                      <span className="font-mono text-sm">0500000002</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      قصر الأفراح الملكي - اشتراك نشط
                    </p>
                  </div>
                  <div className="p-4 bg-white rounded-lg border">
                    <div className="flex items-center justify-between mb-2">
                      <Badge className="bg-green-500">عميل</Badge>
                      <span className="font-mono text-sm">0500000005</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      حساب عميل للحجز والتصفح
                    </p>
                  </div>
                  <div className="p-4 bg-primary/5 rounded-lg border border-primary/20 text-center">
                    <p className="font-semibold text-primary mb-1">
                      رمز OTP التجريبي
                    </p>
                    <p className="text-3xl font-mono font-bold">1234</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary text-white">
        <div className="container text-center">
          <h2 className="text-3xl font-bold mb-4">جاهز للانضمام؟</h2>
          <p className="text-xl opacity-90 mb-8">
            ابدأ الآن واستقبل أول حجز خلال أيام
          </p>
          <Link href="/auth/login">
            <Button size="lg" variant="secondary">
              <UserPlus className="h-5 w-5 ml-2" />
              سجل كمقدم خدمة
            </Button>
          </Link>
        </div>
      </section>

      {/* Contact */}
      <section className="py-8 bg-gray-100">
        <div className="container">
          <div className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
            <a href="tel:+966500000000" className="flex items-center gap-2 hover:text-primary">
              <Phone className="h-4 w-4" />
              الدعم الفني
            </a>
            <a href="#" className="flex items-center gap-2 hover:text-primary">
              <MessageSquare className="h-4 w-4" />
              تواصل معنا
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
