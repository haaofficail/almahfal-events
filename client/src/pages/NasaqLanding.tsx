/**
 * صفحة الهبوط لنظام نسق - نظام إدارة الحجوزات والمنتجات للموردين
 * تصميم فاخر وأنيق يجذب للتسجيل والاشتراك
 */

import { useState, useEffect } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft,
  Calendar,
  ChartBar,
  CheckCircle2,
  CreditCard,
  Globe,
  Headphones,
  LayoutDashboard,
  Phone,
  Rocket,
  Shield,
  Star,
  TrendingUp,
  Users,
  Zap,
  Play,
  Sparkles,
  BadgeCheck,
  Bell,
  Store,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Package,
  Wallet,
  FileText,
  Settings,
  BarChart3,
  Loader2,
  Building2,
  CircleDollarSign,
  UserPlus,
  Award,
  Target,
  HandshakeIcon
} from "lucide-react";
import { cn } from "@/lib/utils";

// ============ البيانات ============

// إحصائيات المنصة
const platformStats = [
  { label: "مورد نشط", value: "500+", icon: Building2 },
  { label: "حجز شهرياً", value: "10,000+", icon: CalendarCheck },
  { label: "قيمة المعاملات", value: "5M+ ر.س", icon: CircleDollarSign },
  { label: "نسبة الرضا", value: "98%", icon: Star },
];

// مميزات نسق
const nasaqFeatures = [
  {
    icon: LayoutDashboard,
    title: "لوحة تحكم ذكية",
    description: "واجهة أنيقة وسهلة تمنحك رؤية شاملة لأعمالك في لحظة",
  },
  {
    icon: Calendar,
    title: "إدارة الحجوزات",
    description: "نظام حجز متطور يمنع التضارب ويدير المواعيد تلقائياً",
  },
  {
    icon: Package,
    title: "إدارة المنتجات",
    description: "أضف منتجاتك وخدماتك مع صور وأسعار مرنة",
  },
  {
    icon: Wallet,
    title: "المحفظة والمالية",
    description: "تتبع إيراداتك ومصروفاتك مع تقارير مالية دقيقة",
  },
  {
    icon: FileText,
    title: "الفوترة الإلكترونية",
    description: "فواتير احترافية متوافقة مع هيئة الزكاة والضريبة",
  },
  {
    icon: BarChart3,
    title: "تقارير وتحليلات",
    description: "إحصائيات تفصيلية تساعدك على اتخاذ قرارات ذكية",
  },
  {
    icon: Users,
    title: "إدارة العملاء",
    description: "قاعدة بيانات عملائك مع سجل كامل للتعاملات",
  },
  {
    icon: Bell,
    title: "تنبيهات ذكية",
    description: "إشعارات فورية للحجوزات والمدفوعات والتذكيرات",
  },
];

// خطوات البدء
const steps = [
  {
    number: "01",
    title: "سجّل منشأتك",
    description: "أنشئ حسابك في دقائق معدودة",
    icon: UserPlus,
  },
  {
    number: "02",
    title: "أضف خدماتك",
    description: "حدد خدماتك وأسعارك بسهولة",
    icon: Store,
  },
  {
    number: "03",
    title: "استقبل الحجوزات",
    description: "ابدأ باستقبال العملاء فوراً",
    icon: CalendarCheck,
  },
  {
    number: "04",
    title: "نمِّ أعمالك",
    description: "تابع أداءك وزد عملاءك",
    icon: TrendingUp,
  },
];

// الباقات
const plans = [
  {
    id: "starter",
    name: "المبتدئ",
    price: "0",
    period: "مجاناً للأبد",
    description: "للبدء واستكشاف النظام",
    features: [
      "منشأة واحدة",
      "5 خدمات",
      "لوحة تحكم أساسية",
      "استقبال الحجوزات",
      "تقارير أساسية",
    ],
    notIncluded: [
      "الظهور في السوق",
      "الفوترة الإلكترونية",
      "الدعم المتقدم",
    ],
    popular: false,
    cta: "ابدأ مجاناً",
  },
  {
    id: "professional",
    name: "الاحترافي",
    price: "199",
    period: "شهرياً",
    description: "للمنشآت التي تريد النمو",
    features: [
      "منشأة واحدة",
      "خدمات غير محدودة",
      "لوحة تحكم متكاملة",
      "الظهور في السوق",
      "الفوترة الإلكترونية",
      "تقارير متقدمة",
      "5 مستخدمين",
    ],
    notIncluded: [
      "دعم VIP",
    ],
    popular: true,
    cta: "اشترك الآن",
  },
  {
    id: "enterprise",
    name: "المؤسسي",
    price: "499",
    period: "شهرياً",
    description: "للمنشآت الكبيرة والمتعددة",
    features: [
      "منشآت غير محدودة",
      "خدمات غير محدودة",
      "لوحة تحكم متكاملة",
      "الظهور المميز في السوق",
      "الفوترة الإلكترونية",
      "تقارير وتحليلات متقدمة",
      "مستخدمين غير محدودين",
      "دعم VIP على مدار الساعة",
      "مدير حساب مخصص",
    ],
    notIncluded: [],
    popular: false,
    cta: "تواصل معنا",
  },
];

// شهادات العملاء
const testimonials = [
  {
    name: "محمد الشمري",
    role: "مالك قاعة الماسة",
    content: "نسق غيّر طريقة إدارتي للحجوزات. كل شيء منظم وواضح، وزادت حجوزاتي 40% خلال 3 أشهر!",
    rating: 5,
  },
  {
    name: "سارة العتيبي",
    role: "مديرة شركة تنظيم حفلات",
    content: "أفضل قرار اتخذته هو استخدام نسق. النظام سهل والدعم ممتاز. أنصح كل مقدم خدمة بالتسجيل.",
    rating: 5,
  },
  {
    name: "عبدالله القحطاني",
    role: "صاحب استوديو تصوير",
    content: "لوحة التحكم شاملة ومريحة، والتقارير تساعدني على فهم أداء عملي بشكل أفضل.",
    rating: 5,
  },
];

// ============ المكونات ============

// مكون النجوم
function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-1">
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          className={cn(
            "w-4 h-4",
            i < rating ? "fill-amber-400 text-amber-400" : "text-gray-300"
          )}
        />
      ))}
    </div>
  );
}

// ============ الصفحة الرئيسية ============

export default function NasaqLanding() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const { toast } = useToast();

  // حالة النموذج
  const [formData, setFormData] = useState({
    businessName: "",
    businessType: "" as "halls" | "catering" | "photography" | "decoration" | "entertainment" | "other" | "",
    city: "",
    ownerName: "",
    phone: "",
    email: "",
    termsAccepted: false,
  });

  // تأثير التمرير
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // تغيير الشهادة تلقائياً
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Mutation للتسجيل
  const registerMutation = trpc.vendorRegistration.register.useMutation({
    onSuccess: (data) => {
      toast({
        title: "تم استلام طلبك بنجاح! 🎉",
        description: `رقم الطلب: #${data.registrationId}. سنتواصل معك قريباً.`,
      });
      setFormData({
        businessName: "",
        businessType: "",
        city: "",
        ownerName: "",
        phone: "",
        email: "",
        termsAccepted: false,
      });
    },
    onError: (error) => {
      toast({
        title: "خطأ في التسجيل",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.businessName || !formData.businessType || !formData.city || 
        !formData.ownerName || !formData.phone || !formData.email) {
      toast({
        title: "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive",
      });
      return;
    }
    
    if (!formData.termsAccepted) {
      toast({
        title: "يرجى الموافقة على الشروط والأحكام",
        variant: "destructive",
      });
      return;
    }
    
    if (!/^05\d{8}$/.test(formData.phone)) {
      toast({
        title: "رقم الجوال غير صحيح",
        description: "يجب أن يبدأ بـ 05 ويتكون من 10 أرقام",
        variant: "destructive",
      });
      return;
    }
    
    registerMutation.mutate({
      businessName: formData.businessName,
      businessType: formData.businessType,
      city: formData.city,
      ownerName: formData.ownerName,
      phone: formData.phone,
      email: formData.email,
      selectedPlan: "basic",
    });
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]" dir="rtl">
      {/* ============ Navigation ============ */}
      <nav className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled 
          ? "bg-white/95 backdrop-blur-md shadow-sm" 
          : "bg-transparent"
      )}>
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link href="/">
              <div className="flex items-center gap-3 cursor-pointer group">
                <div className="w-12 h-12 bg-gradient-to-br from-[#1A1A2E] to-[#16213E] rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                  <span className="text-white font-bold text-2xl">ن</span>
                </div>
                <div>
                  <span className="text-2xl font-bold text-[#1A1A2E]">نسق</span>
                  <p className="text-xs text-gray-500 -mt-1">نظام إدارة الأعمال</p>
                </div>
              </div>
            </Link>
            
            {/* Navigation Links */}
            <div className="hidden lg:flex items-center gap-10">
              <a href="#features" className="text-gray-600 hover:text-[#1A1A2E] transition-colors font-medium">المميزات</a>
              <a href="#how-it-works" className="text-gray-600 hover:text-[#1A1A2E] transition-colors font-medium">كيف يعمل</a>
              <a href="#pricing" className="text-gray-600 hover:text-[#1A1A2E] transition-colors font-medium">الباقات</a>
              <a href="#testimonials" className="text-gray-600 hover:text-[#1A1A2E] transition-colors font-medium">آراء العملاء</a>
            </div>

            {/* CTA Buttons */}
            <div className="flex items-center gap-4">
              <Link href="/login">
                <Button variant="ghost" className="text-[#1A1A2E] font-medium">
                  تسجيل الدخول
                </Button>
              </Link>
              <a href="#register">
                <Button className="bg-[#1A1A2E] hover:bg-[#16213E] text-white px-6 rounded-xl shadow-lg hover:shadow-xl transition-all">
                  ابدأ الآن
                </Button>
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* ============ Hero Section ============ */}
      <section className="pt-32 pb-24 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1A1A2E]/5 to-transparent" />
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-20 left-10 w-72 h-72 bg-[#1A1A2E]/5 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#8B1538]/5 rounded-full blur-3xl" />
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <Badge className="bg-[#1A1A2E]/10 text-[#1A1A2E] hover:bg-[#1A1A2E]/15 px-5 py-2 text-sm font-medium mb-8">
              <Sparkles className="w-4 h-4 ml-2" />
              نظام إدارة متكامل للموردين ومقدمي الخدمات
            </Badge>
            
            {/* Main Heading */}
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-[#1A1A2E] leading-tight mb-8">
              أدِر أعمالك
              <br />
              <span className="bg-gradient-to-l from-[#8B1538] to-[#1A1A2E] bg-clip-text text-transparent">
                بذكاء واحترافية
              </span>
            </h1>
            
            {/* Subtitle */}
            <p className="text-xl md:text-2xl text-gray-600 leading-relaxed mb-10 max-w-2xl mx-auto">
              نسق هو نظامك المتكامل لإدارة الحجوزات والمنتجات والمبيعات والفوترة. 
              كل ما تحتاجه في مكان واحد.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              <a href="#register">
                <Button size="lg" className="bg-[#1A1A2E] hover:bg-[#16213E] text-white text-lg px-10 h-16 rounded-2xl shadow-xl hover:shadow-2xl transition-all">
                  <Rocket className="w-5 h-5 ml-2" />
                  ابدأ مجاناً الآن
                </Button>
              </a>
              <Button size="lg" variant="outline" className="border-2 border-[#1A1A2E] text-[#1A1A2E] hover:bg-[#1A1A2E]/5 text-lg px-10 h-16 rounded-2xl">
                <Play className="w-5 h-5 ml-2" />
                شاهد العرض التوضيحي
              </Button>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap justify-center items-center gap-8">
              <div className="flex items-center gap-2 text-gray-500">
                <Shield className="w-5 h-5 text-green-600" />
                <span className="font-medium">آمن ومشفر</span>
              </div>
              <div className="flex items-center gap-2 text-gray-500">
                <BadgeCheck className="w-5 h-5 text-blue-600" />
                <span className="font-medium">موثوق ومعتمد</span>
              </div>
              <div className="flex items-center gap-2 text-gray-500">
                <Headphones className="w-5 h-5 text-purple-600" />
                <span className="font-medium">دعم متواصل</span>
              </div>
              <div className="flex items-center gap-2 text-gray-500">
                <Zap className="w-5 h-5 text-amber-600" />
                <span className="font-medium">سريع وسلس</span>
              </div>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="mt-20 max-w-5xl mx-auto">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-t from-[#FAFAFA] via-transparent to-transparent z-10 pointer-events-none" />
              <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
                {/* Mock Dashboard Header */}
                <div className="bg-[#1A1A2E] px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                      <span className="text-white font-bold">ن</span>
                    </div>
                    <div>
                      <p className="text-white font-semibold">قاعة الماسة للاحتفالات</p>
                      <p className="text-white/60 text-sm">لوحة التحكم</p>
                    </div>
                  </div>
                  <Badge className="bg-green-500/20 text-green-300 border-0">نشط</Badge>
                </div>
                
                {/* Mock Dashboard Content */}
                <div className="p-8">
                  <div className="grid grid-cols-4 gap-6 mb-8">
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-2xl p-5">
                      <p className="text-blue-600 text-sm mb-1">حجوزات اليوم</p>
                      <p className="text-3xl font-bold text-blue-700">12</p>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-green-100/50 rounded-2xl p-5">
                      <p className="text-green-600 text-sm mb-1">الإيرادات</p>
                      <p className="text-3xl font-bold text-green-700">45K</p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-2xl p-5">
                      <p className="text-purple-600 text-sm mb-1">العملاء</p>
                      <p className="text-3xl font-bold text-purple-700">156</p>
                    </div>
                    <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-2xl p-5">
                      <p className="text-amber-600 text-sm mb-1">التقييم</p>
                      <p className="text-3xl font-bold text-amber-700">4.9</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <p className="text-gray-500 text-sm font-medium">آخر الحجوزات</p>
                      {[
                        { name: "حفل زفاف - الخالدي", status: "جديد", color: "green" },
                        { name: "حفل تخرج - العتيبي", status: "مؤكد", color: "blue" },
                        { name: "اجتماع شركة - الراشد", status: "قيد المراجعة", color: "amber" },
                      ].map((booking, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-[#1A1A2E]/10 rounded-lg flex items-center justify-center">
                              <Calendar className="w-5 h-5 text-[#1A1A2E]" />
                            </div>
                            <span className="text-gray-700 font-medium">{booking.name}</span>
                          </div>
                          <Badge variant="outline" className={`text-${booking.color}-600 border-${booking.color}-200`}>
                            {booking.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                    <div className="bg-gray-50 rounded-2xl p-5">
                      <p className="text-gray-500 text-sm font-medium mb-4">إيرادات الأسبوع</p>
                      <div className="flex items-end justify-between h-32 gap-2">
                        {[40, 65, 45, 80, 55, 90, 70].map((height, i) => (
                          <div key={i} className="flex-1 flex flex-col items-center gap-2">
                            <div 
                              className="w-full bg-[#1A1A2E] rounded-t-lg transition-all"
                              style={{ height: `${height}%` }}
                            />
                            <span className="text-xs text-gray-400">
                              {["س", "أ", "ث", "ر", "خ", "ج", "ح"][i]}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ Stats Section ============ */}
      <section className="py-20 bg-[#1A1A2E]">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {platformStats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="w-8 h-8 text-white" />
                </div>
                <p className="text-4xl font-bold text-white mb-2">{stat.value}</p>
                <p className="text-white/70">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Features Section ============ */}
      <section id="features" className="py-24 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="bg-[#1A1A2E]/10 text-[#1A1A2E] mb-4">المميزات</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-[#1A1A2E] mb-6">
              كل ما تحتاجه لإدارة أعمالك
            </h2>
            <p className="text-xl text-gray-600">
              أدوات متكاملة صُممت لتسهيل عملك وزيادة إنتاجيتك
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {nasaqFeatures.map((feature, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white group hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="w-14 h-14 bg-[#1A1A2E]/10 rounded-2xl flex items-center justify-center mb-5 group-hover:bg-[#1A1A2E] transition-colors">
                    <feature.icon className="w-7 h-7 text-[#1A1A2E] group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1A1A2E] mb-2">{feature.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ============ How It Works Section ============ */}
      <section id="how-it-works" className="py-24 bg-[#FAFAFA]">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="bg-[#1A1A2E]/10 text-[#1A1A2E] mb-4">كيف يعمل</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-[#1A1A2E] mb-6">
              ابدأ في 4 خطوات
            </h2>
            <p className="text-xl text-gray-600">
              انضم لنسق وابدأ بإدارة أعمالك في دقائق
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8 max-w-5xl mx-auto">
            {steps.map((step, index) => (
              <div key={index} className="relative text-center">
                {/* Connector */}
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-12 left-0 w-full h-0.5 bg-gradient-to-l from-[#1A1A2E]/10 to-[#1A1A2E]/30" style={{ transform: 'translateX(-50%)' }} />
                )}
                
                <div className="relative z-10">
                  <div className="w-24 h-24 bg-[#1A1A2E] rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl">
                    <step.icon className="w-10 h-10 text-white" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg border-2 border-[#1A1A2E] text-[#1A1A2E] font-bold text-sm">
                    {step.number}
                  </span>
                  <h3 className="text-xl font-bold text-[#1A1A2E] mb-2">{step.title}</h3>
                  <p className="text-gray-600">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Pricing Section ============ */}
      <section id="pricing" className="py-24 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="bg-[#1A1A2E]/10 text-[#1A1A2E] mb-4">الباقات</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-[#1A1A2E] mb-6">
              اختر الباقة المناسبة
            </h2>
            <p className="text-xl text-gray-600">
              باقات مرنة تناسب جميع أحجام الأعمال
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map((plan) => (
              <Card 
                key={plan.id} 
                className={cn(
                  "relative border-2 transition-all duration-300 hover:-translate-y-2",
                  plan.popular 
                    ? "border-[#1A1A2E] shadow-2xl scale-105" 
                    : "border-gray-100 shadow-lg hover:border-[#1A1A2E]/30"
                )}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <Badge className="bg-[#1A1A2E] text-white px-4 py-1">
                      <Star className="w-3 h-3 ml-1 fill-white" />
                      الأكثر طلباً
                    </Badge>
                  </div>
                )}
                
                <CardContent className="p-8">
                  <div className="text-center mb-8">
                    <h3 className="text-2xl font-bold text-[#1A1A2E] mb-2">{plan.name}</h3>
                    <p className="text-gray-500 mb-4">{plan.description}</p>
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-5xl font-bold text-[#1A1A2E]">{plan.price}</span>
                      {plan.price !== "0" && <span className="text-gray-500">ر.س</span>}
                    </div>
                    <p className="text-gray-400 text-sm">{plan.period}</p>
                  </div>
                  
                  <div className="space-y-4 mb-8">
                    {plan.features.map((feature, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                        <span className="text-gray-700">{feature}</span>
                      </div>
                    ))}
                    {plan.notIncluded.map((feature, i) => (
                      <div key={i} className="flex items-center gap-3 opacity-50">
                        <div className="w-5 h-5 rounded-full border-2 border-gray-300 flex-shrink-0" />
                        <span className="text-gray-500">{feature}</span>
                      </div>
                    ))}
                  </div>
                  
                  <a href="#register">
                    <Button 
                      className={cn(
                        "w-full h-14 text-lg rounded-xl",
                        plan.popular 
                          ? "bg-[#1A1A2E] hover:bg-[#16213E] text-white" 
                          : "bg-gray-100 hover:bg-gray-200 text-[#1A1A2E]"
                      )}
                    >
                      {plan.cta}
                    </Button>
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Testimonials Section ============ */}
      <section id="testimonials" className="py-24 bg-[#FAFAFA]">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="bg-[#1A1A2E]/10 text-[#1A1A2E] mb-4">آراء العملاء</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-[#1A1A2E] mb-6">
              ماذا يقول عملاؤنا
            </h2>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="relative">
              {/* Testimonial Card */}
              <Card className="border-0 shadow-xl bg-white">
                <CardContent className="p-12 text-center">
                  <div className="mb-6">
                    <StarRating rating={testimonials[currentTestimonial].rating} />
                  </div>
                  <p className="text-2xl text-gray-700 leading-relaxed mb-8">
                    "{testimonials[currentTestimonial].content}"
                  </p>
                  <div>
                    <p className="text-xl font-bold text-[#1A1A2E]">
                      {testimonials[currentTestimonial].name}
                    </p>
                    <p className="text-gray-500">
                      {testimonials[currentTestimonial].role}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Navigation */}
              <div className="flex justify-center gap-4 mt-8">
                <Button
                  variant="outline"
                  size="icon"
                  className="rounded-full"
                  onClick={() => setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length)}
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
                <div className="flex items-center gap-2">
                  {testimonials.map((_, i) => (
                    <button
                      key={i}
                      className={cn(
                        "w-2 h-2 rounded-full transition-all",
                        i === currentTestimonial ? "w-8 bg-[#1A1A2E]" : "bg-gray-300"
                      )}
                      onClick={() => setCurrentTestimonial(i)}
                    />
                  ))}
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  className="rounded-full"
                  onClick={() => setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)}
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ Registration Section ============ */}
      <section id="register" className="py-24 bg-[#1A1A2E]">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                ابدأ رحلتك مع نسق
              </h2>
              <p className="text-xl text-white/70">
                سجّل الآن واحصل على تجربة مجانية كاملة
              </p>
            </div>

            <Card className="border-0 shadow-2xl">
              <CardContent className="p-8 md:p-12">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="businessName">اسم المنشأة *</Label>
                      <Input
                        id="businessName"
                        placeholder="مثال: قاعة الماسة"
                        value={formData.businessName}
                        onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                        className="h-12 rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="businessType">نوع النشاط *</Label>
                      <select
                        id="businessType"
                        value={formData.businessType}
                        onChange={(e) => setFormData({ ...formData, businessType: e.target.value as any })}
                        className="w-full h-12 rounded-xl border border-gray-200 px-4 bg-white"
                      >
                        <option value="">اختر نوع النشاط</option>
                        <option value="halls">قاعات ومناسبات</option>
                        <option value="catering">ضيافة وتموين</option>
                        <option value="photography">تصوير</option>
                        <option value="decoration">تنسيق وديكور</option>
                        <option value="entertainment">ترفيه</option>
                        <option value="other">أخرى</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ownerName">اسم المالك *</Label>
                      <Input
                        id="ownerName"
                        placeholder="الاسم الكامل"
                        value={formData.ownerName}
                        onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                        className="h-12 rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city">المدينة *</Label>
                      <Input
                        id="city"
                        placeholder="مثال: الرياض"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className="h-12 rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">رقم الجوال *</Label>
                      <Input
                        id="phone"
                        placeholder="05xxxxxxxx"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="h-12 rounded-xl"
                        dir="ltr"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">البريد الإلكتروني *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="example@domain.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="h-12 rounded-xl"
                        dir="ltr"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="terms"
                      checked={formData.termsAccepted}
                      onChange={(e) => setFormData({ ...formData, termsAccepted: e.target.checked })}
                      className="w-5 h-5 rounded"
                    />
                    <Label htmlFor="terms" className="text-gray-600">
                      أوافق على <a href="#" className="text-[#1A1A2E] underline">الشروط والأحكام</a> و <a href="#" className="text-[#1A1A2E] underline">سياسة الخصوصية</a>
                    </Label>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-14 text-lg bg-[#1A1A2E] hover:bg-[#16213E] rounded-xl"
                    disabled={registerMutation.isPending}
                  >
                    {registerMutation.isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                        جاري التسجيل...
                      </>
                    ) : (
                      <>
                        <Rocket className="w-5 h-5 ml-2" />
                        سجّل الآن مجاناً
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ============ Footer ============ */}
      <footer className="py-12 bg-[#0F0F1A]">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">ن</span>
              </div>
              <span className="text-xl font-bold text-white">نسق</span>
            </div>
            
            <p className="text-white/50 text-sm">
              © 2026 نسق. جميع الحقوق محفوظة.
            </p>
            
            <div className="flex items-center gap-6">
              <a href="#" className="text-white/50 hover:text-white transition-colors text-sm">الشروط والأحكام</a>
              <a href="#" className="text-white/50 hover:text-white transition-colors text-sm">سياسة الخصوصية</a>
              <a href="#" className="text-white/50 hover:text-white transition-colors text-sm">تواصل معنا</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
