/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نَسق - صفحة الهبوط الرسمية
 * Nasaq Official Landing Page - Professional World-Class Design
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState, useEffect } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Calendar, CheckCircle2, LayoutDashboard, 
  Shield, Star, TrendingUp, Users, Zap, Sparkles, Bell,
  Store, CalendarCheck, Package, Wallet, FileText, BarChart3, Loader2,
  Building2, CircleDollarSign, UserPlus, Check, X, ArrowLeft,
  Camera, Utensils, Palette, Music, Car, ShoppingBag, Mic2, Lightbulb,
  Cake, Shirt, Gift, Headphones, MapPin, Clock, CreditCard, MessageSquare,
  Settings, PieChart, Receipt, UserCheck, Globe, Smartphone, ChevronLeft
} from "lucide-react";
import { cn } from "@/lib/utils";

// ═══════════════════════════════════════════════════════════════════════════════
// البيانات - أنواع الأنشطة
// ═══════════════════════════════════════════════════════════════════════════════

const businessCategories = [
  { icon: Building2, name: "قاعات الأفراح", desc: "قاعات ومناسبات" },
  { icon: Camera, name: "استوديوهات التصوير", desc: "تصوير فوتو وفيديو" },
  { icon: Utensils, name: "الضيافة والتموين", desc: "بوفيهات وطعام" },
  { icon: Palette, name: "الديكور والزهور", desc: "تنسيق وتزيين" },
  { icon: Music, name: "الترفيه والإنشاد", desc: "فرق وفنانين" },
  { icon: Shirt, name: "الأزياء والعبايات", desc: "تصميم وتأجير" },
  { icon: Cake, name: "الحلويات والكيك", desc: "كيك ومعجنات" },
  { icon: Car, name: "النقل والليموزين", desc: "سيارات فاخرة" },
  { icon: Lightbulb, name: "الصوت والإضاءة", desc: "تجهيزات تقنية" },
  { icon: ShoppingBag, name: "المتاجر الإلكترونية", desc: "بيع أونلاين" },
  { icon: Gift, name: "الهدايا والتغليف", desc: "تغليف وتوزيعات" },
  { icon: Mic2, name: "تنظيم الحفلات", desc: "إدارة فعاليات" },
];

// ═══════════════════════════════════════════════════════════════════════════════
// البيانات - الإحصائيات
// ═══════════════════════════════════════════════════════════════════════════════

const stats = [
  { value: "500+", label: "مورد نشط", icon: Building2 },
  { value: "10K+", label: "حجز شهري", icon: CalendarCheck },
  { value: "5M+", label: "ريال معاملات", icon: CircleDollarSign },
  { value: "98%", label: "رضا العملاء", icon: Star },
];

// ═══════════════════════════════════════════════════════════════════════════════
// البيانات - المميزات الكاملة
// ═══════════════════════════════════════════════════════════════════════════════

const allFeatures = [
  { icon: LayoutDashboard, title: "لوحة تحكم ذكية", desc: "واجهة سهلة مع رؤية شاملة لكل أعمالك" },
  { icon: Calendar, title: "إدارة الحجوزات", desc: "نظام حجز متطور يمنع التضارب تلقائياً" },
  { icon: Package, title: "إدارة المنتجات", desc: "أضف منتجاتك وخدماتك مع صور وأسعار" },
  { icon: Wallet, title: "المحفظة المالية", desc: "تتبع إيراداتك ومصروفاتك بدقة" },
  { icon: Receipt, title: "الفوترة الإلكترونية", desc: "فواتير متوافقة مع هيئة الزكاة" },
  { icon: BarChart3, title: "تقارير وتحليلات", desc: "إحصائيات تفصيلية لقرارات ذكية" },
  { icon: Users, title: "إدارة العملاء", desc: "قاعدة بيانات عملائك مع سجل كامل" },
  { icon: Bell, title: "تنبيهات فورية", desc: "إشعارات للحجوزات والمدفوعات" },
  { icon: Store, title: "متجر إلكتروني", desc: "واجهة عرض احترافية لعملائك" },
  { icon: CreditCard, title: "الدفع الإلكتروني", desc: "استقبل المدفوعات أونلاين" },
  { icon: MessageSquare, title: "التواصل المباشر", desc: "دردشة مع العملاء من النظام" },
  { icon: Settings, title: "إعدادات مرنة", desc: "خصص النظام حسب احتياجاتك" },
  { icon: Globe, title: "رابط مخصص", desc: "رابط خاص لمنشأتك" },
  { icon: Smartphone, title: "متوافق مع الجوال", desc: "يعمل على جميع الأجهزة" },
  { icon: Shield, title: "حماية وأمان", desc: "بياناتك محمية بأعلى المعايير" },
  { icon: Headphones, title: "دعم فني", desc: "فريق دعم جاهز لمساعدتك" },
];

// ═══════════════════════════════════════════════════════════════════════════════
// البيانات - الباقات
// ═══════════════════════════════════════════════════════════════════════════════

const plans = [
  { 
    id: "starter", 
    name: "المبتدئ", 
    price: "0", 
    period: "مجاناً",
    features: ["منشأة واحدة", "5 خدمات", "لوحة تحكم أساسية", "استقبال الحجوزات", "تنبيهات أساسية"],
    notIncluded: ["الظهور في السوق", "الفوترة الإلكترونية", "الدعم المميز"],
    popular: false,
    cta: "ابدأ مجاناً"
  },
  { 
    id: "professional", 
    name: "الاحترافي", 
    price: "199", 
    period: "شهرياً",
    features: ["منشأة واحدة", "خدمات غير محدودة", "لوحة تحكم متكاملة", "الظهور في السوق", "الفوترة الإلكترونية", "5 مستخدمين", "تقارير متقدمة", "دعم أولوية"],
    notIncluded: ["مدير حساب مخصص"],
    popular: true,
    cta: "اشترك الآن"
  },
  { 
    id: "enterprise", 
    name: "المؤسسي", 
    price: "499", 
    period: "شهرياً",
    features: ["منشآت غير محدودة", "خدمات غير محدودة", "الظهور المميز", "دعم VIP", "مدير حساب مخصص", "تكامل API", "تقارير مخصصة", "تدريب الفريق"],
    notIncluded: [],
    popular: false,
    cta: "تواصل معنا"
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
// البيانات - آراء العملاء
// ═══════════════════════════════════════════════════════════════════════════════

const testimonials = [
  { name: "محمد الشمري", role: "قاعة الماسة", content: "نسق غيّر طريقة إدارتي للحجوزات. زادت حجوزاتي 40%!", rating: 5 },
  { name: "سارة العتيبي", role: "شركة تنظيم حفلات", content: "النظام سهل والدعم ممتاز. أنصح كل مقدم خدمة.", rating: 5 },
  { name: "عبدالله القحطاني", role: "استوديو تصوير", content: "لوحة التحكم شاملة والتقارير تساعدني على فهم أدائي.", rating: 5 },
];

// ═══════════════════════════════════════════════════════════════════════════════
// البيانات - خطوات البدء
// ═══════════════════════════════════════════════════════════════════════════════

const steps = [
  { num: "1", title: "سجّل منشأتك", desc: "في دقائق معدودة" },
  { num: "2", title: "أضف خدماتك", desc: "حدد أسعارك وتفاصيلك" },
  { num: "3", title: "استقبل الحجوزات", desc: "ابدأ العمل فوراً" },
  { num: "4", title: "نمِّ أعمالك", desc: "تابع وطوّر" },
];

// ═══════════════════════════════════════════════════════════════════════════════
// البيانات - نموذج التسجيل
// ═══════════════════════════════════════════════════════════════════════════════

const businessTypes = [
  { value: "halls", label: "قاعات ومناسبات" },
  { value: "photography", label: "تصوير" },
  { value: "catering", label: "ضيافة وتموين" },
  { value: "decoration", label: "ديكور وزهور" },
  { value: "entertainment", label: "ترفيه" },
  { value: "fashion", label: "أزياء وعبايات" },
  { value: "sweets", label: "حلويات وكيك" },
  { value: "transport", label: "نقل وليموزين" },
  { value: "ecommerce", label: "متجر إلكتروني" },
  { value: "other", label: "أخرى" },
];

const cities = ["الرياض", "جدة", "مكة", "المدينة", "الدمام", "الخبر", "الطائف", "أخرى"];

// ═══════════════════════════════════════════════════════════════════════════════
// المكون الرئيسي
// ═══════════════════════════════════════════════════════════════════════════════

export default function NasaqLanding() {
  const [isScrolled, setIsScrolled] = useState(false);
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    businessName: "", businessType: "", city: "",
    ownerName: "", phone: "", email: "", termsAccepted: false,
  });

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const registerMutation = trpc.vendorRegistration.register.useMutation({
    onSuccess: (data) => {
      toast({ title: "تم استلام طلبك!", description: `رقم الطلب: #${data.registrationId}` });
      setFormData({ businessName: "", businessType: "", city: "", ownerName: "", phone: "", email: "", termsAccepted: false });
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.businessName || !formData.businessType || !formData.city || !formData.ownerName || !formData.phone || !formData.email) {
      toast({ title: "يرجى ملء جميع الحقول", variant: "destructive" });
      return;
    }
    if (!formData.termsAccepted) {
      toast({ title: "يرجى الموافقة على الشروط", variant: "destructive" });
      return;
    }
    registerMutation.mutate({
      businessName: formData.businessName,
      businessType: formData.businessType as "halls" | "photography" | "catering" | "decoration" | "entertainment" | "other",
      city: formData.city,
      ownerName: formData.ownerName,
      phone: formData.phone,
      email: formData.email,
      selectedPlan: "basic",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-blue-50" dir="rtl">
      
      {/* ═══════════════════════════════════════════════════════════════════════
          Header - الهيدر
          ═══════════════════════════════════════════════════════════════════════ */}
      <header className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled ? "bg-[#5B9BD5] backdrop-blur-md shadow-lg" : "bg-transparent"
      )}>
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between h-12">
            {/* Logo - شعار نسق الرسمي */}
            <Link href="/nasaq">
              <div className="flex items-center gap-2 cursor-pointer">
                <img 
                  src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/qPHqAErzgXHSQpCO.png" 
                  alt="نَسق" 
                  className="h-12 w-auto object-contain"
                />
              </div>
            </Link>

            {/* Nav Links */}
            <nav className="hidden md:flex items-center gap-4">
              <a href="#features" className="text-sm text-white/80 hover:text-white transition-colors font-medium">المميزات</a>
              <a href="#pricing" className="text-sm text-white/80 hover:text-white transition-colors font-medium">الباقات</a>
              <a href="#register" className="text-sm text-white/80 hover:text-white transition-colors font-medium">التسجيل</a>
            </nav>

            {/* CTA */}
            <div className="flex items-center gap-2">
              <Link href="/vendor/login">
                <Button variant="ghost" size="sm" className="text-white/90 hover:text-white hover:bg-white/10 text-sm font-medium">
                  دخول
                </Button>
              </Link>
              <a href="#register">
                <Button size="sm" className="bg-white text-[#5B9BD5] hover:bg-blue-50 text-sm px-5 py-2 rounded-lg font-semibold shadow-md hover:shadow-lg transition-all">
                  سجّل الآن
                </Button>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════════════════
          Hero Section - القسم الرئيسي
          ═══════════════════════════════════════════════════════════════════════ */}
      <section className="pt-24 pb-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <div className="inline-flex items-center gap-1.5 bg-[#5B9BD5]/20 backdrop-blur-sm text-white/90 text-xs px-3 py-1.5 rounded-full mb-4 border border-[#5B9BD5]/30">
              <Sparkles className="w-3.5 h-3.5" />
              نظام إدارة أعمال متكامل
            </div>
            <h1 className="text-2xl md:text-3xl lg:text-5xl font-bold text-white mb-4 leading-tight">
              أدِر أعمالك بـ<span className="bg-gradient-to-l from-[var(--nasaq-primary)] to-[var(--nasaq-primary-dark)] bg-clip-text text-transparent">ذكاء</span>
            </h1>
            <p className="text-blue-100 text-base md:text-lg max-w-xl mx-auto mb-6">
              نظام متكامل لإدارة الحجوزات والمبيعات والعملاء. كل ما تحتاجه في مكان واحد.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a href="#register">
                <Button className="bg-white text-blue-900 hover:bg-blue-50 px-6 h-11 rounded-full border-0 shadow-md hover:shadow-lg transition-shadow">
                  ابدأ مجاناً
                  <ChevronLeft className="w-4 h-4 mr-1" />
                </Button>
              </a>
              <a href="#features">
                <Button variant="outline" className="px-6 h-11 rounded-full border-blue-300 text-white hover:bg-blue-800/50">
                  اكتشف المميزات
                </Button>
              </a>
            </div>
          </div>

          {/* Stats - إحصائيات مضغوطة */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-2xl mx-auto">
            {stats.map((stat, i) => (
              <div key={i} className="bg-blue-800/20 backdrop-blur-sm rounded-xl p-3 text-center border border-[#5B9BD5]/30 shadow-sm">
                <div className="text-xl md:text-xl font-bold text-white">
                  {stat.value}
                </div>
                <div className="text-xs text-white/90">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          Business Types - أنواع الأنشطة
          ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-12 px-4 bg-blue-900/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-xl md:text-2xl font-bold text-white mb-2">
              لكل نشاط تجاري
            </h2>
            <p className="text-white/90 text-sm">نسق يخدم جميع أنواع الأنشطة</p>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 md:gap-3">
            {businessCategories.map((cat, i) => (
              <div key={i} className="bg-blue-800/20 backdrop-blur-sm rounded-xl p-3 text-center border border-[#5B9BD5]/30 hover:bg-[#5B9BD5]/20 transition-all cursor-default group">
                <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-blue-700/30 flex items-center justify-center group-hover:bg-blue-600/40 transition-all">
                  <cat.icon className="w-5 h-5 text-blue-300 group-hover:text-white transition-colors" />
                </div>
                <div className="text-xs font-medium text-white leading-tight">{cat.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          Features - المميزات الكاملة
          ═══════════════════════════════════════════════════════════════════════ */}
      <section id="features" className="py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-1.5 bg-[#5B9BD5]/20 backdrop-blur-sm text-white/90 text-xs px-3 py-1.5 rounded-full mb-3 border border-[#5B9BD5]/30">
              <Zap className="w-3.5 h-3.5" />
              مميزات شاملة
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-white mb-2">
              كل ما تحتاجه لإدارة أعمالك
            </h2>
            <p className="text-white/90 text-sm max-w-lg mx-auto">
              نظام متكامل يغطي جميع جوانب عملك من الحجوزات إلى التقارير
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {allFeatures.map((feature, i) => (
              <div key={i} className="bg-background rounded-xl p-4 border border-[#F5F5F4] hover:border-[#E9D5FF] hover:bg-white transition-all group">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#FAF5FF] to-[#EEF2FF] flex items-center justify-center mb-3 group-hover:from-[var(--nasaq-primary)] group-hover:to-[var(--nasaq-primary-dark)] transition-all">
                  <feature.icon className="w-4.5 h-4.5 text-[var(--nasaq-primary)] group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-sm font-semibold text-foreground mb-1">{feature.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          How it Works - كيف يعمل
          ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-12 px-4 bg-gradient-to-b from-white to-[#FAF5FF]/30">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-xl md:text-2xl font-bold text-white mb-2">
              ابدأ في 4 خطوات
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {steps.map((step, i) => (
              <div key={i} className="text-center">
                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gradient-to-br from-[var(--nasaq-primary)] to-[var(--nasaq-primary-dark)] flex items-center justify-center text-white font-bold text-lg shadow-md">
                  {step.num}
                </div>
                <h3 className="text-sm font-semibold text-foreground mb-1">{step.title}</h3>
                <p className="text-xs text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          Pricing - الباقات (جنب بعض)
          ═══════════════════════════════════════════════════════════════════════ */}
      <section id="pricing" className="py-12 px-4 bg-background">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-1.5 bg-[#5B9BD5]/20 backdrop-blur-sm text-white/90 text-xs px-3 py-1.5 rounded-full mb-3 border border-[#5B9BD5]/30">
              <CreditCard className="w-3.5 h-3.5" />
              الباقات والأسعار
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-white mb-2">
              اختر الباقة المناسبة
            </h2>
          </div>

          {/* الباقات جنب بعض */}
          <div className="grid md:grid-cols-3 gap-4">
            {plans.map((plan, i) => (
              <div 
                key={i} 
                className={cn(
                  "bg-blue-800/20 backdrop-blur-sm rounded-2xl p-5 border transition-all relative",
                  plan.popular 
                    ? "border-blue-500 shadow-lg scale-[1.02]" 
                    : "border-[#5B9BD5]/30 hover:border-blue-600 hover:shadow-sm"
                )}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-l from-[var(--nasaq-primary)] to-[var(--nasaq-primary-dark)] text-white text-xs px-3 py-1 rounded-full">
                    الأكثر شيوعاً
                  </div>
                )}
                
                <div className="text-center mb-4">
                  <h3 className="text-lg font-bold text-white mb-1">{plan.name}</h3>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-2xl font-bold text-white">
                      {plan.price}
                    </span>
                    {plan.price !== "0" && <span className="text-sm text-white/90">ر.س</span>}
                  </div>
                  <span className="text-xs text-blue-300">{plan.period}</span>
                </div>

                <ul className="space-y-2 mb-5">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-xs text-blue-100">
                      <Check className="w-4 h-4 text-blue-300 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                  {plan.notIncluded.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-xs text-blue-400/50">
                      <X className="w-4 h-4 text-blue-400/50 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>

                <a href="#register">
                  <Button 
                    className={cn(
                      "w-full h-10 rounded-full text-sm font-medium transition-all",
                      plan.popular 
                        ? "bg-white text-blue-900 hover:bg-blue-50 border-0 shadow-md" 
                        : "bg-blue-700/30 text-white hover:bg-blue-700/50"
                    )}
                  >
                    {plan.cta}
                  </Button>
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          Testimonials - آراء العملاء
          ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-xl md:text-2xl font-bold text-white mb-2">
              ماذا يقول عملاؤنا
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-blue-800/20 backdrop-blur-sm rounded-xl p-4 border border-[#5B9BD5]/30">
                <div className="flex gap-0.5 mb-3">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-blue-100 mb-3 leading-relaxed">"{t.content}"</p>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--nasaq-primary)] to-[var(--nasaq-primary-dark)] flex items-center justify-center text-white text-xs font-bold">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white">{t.name}</div>
                    <div className="text-[10px] text-white/90">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          Registration Form - نموذج التسجيل
          ═══════════════════════════════════════════════════════════════════════ */}
      <section id="register" className="py-12 px-4 bg-blue-900/20">
        <div className="max-w-lg mx-auto">
          <div className="text-center mb-6">
            <h2 className="text-xl md:text-2xl font-bold text-white mb-2">
              سجّل منشأتك الآن
            </h2>
            <p className="text-sm text-white/90">ابدأ مجاناً وطوّر أعمالك</p>
          </div>

          <Card className="border-0 shadow-lg rounded-2xl">
            <CardContent className="p-4">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-white/90 mb-1 block">اسم المنشأة *</Label>
                    <Input
                      placeholder="مثال: قاعة الماسة"
                      value={formData.businessName}
                      onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                      className="h-10 text-sm rounded-lg border-[#5B9BD5]/30 focus:border-blue-500 bg-blue-800/20 text-white placeholder:text-blue-400"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-white/90 mb-1 block">نوع النشاط *</Label>
                    <select
                      value={formData.businessType}
                      onChange={(e) => setFormData({ ...formData, businessType: e.target.value })}
                      className="w-full h-10 text-sm rounded-lg border border-[#5B9BD5]/30 px-3 focus:border-blue-500 focus:outline-none bg-blue-800/20 text-white"
                    >
                      <option value="">اختر</option>
                      {businessTypes.map((t) => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-white/90 mb-1 block">اسم المالك *</Label>
                    <Input
                      placeholder="الاسم الكامل"
                      value={formData.ownerName}
                      onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                      className="h-10 text-sm rounded-lg border-[#5B9BD5]/30 focus:border-blue-500 bg-blue-800/20 text-white placeholder:text-blue-400"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-white/90 mb-1 block">المدينة *</Label>
                    <select
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full h-10 text-sm rounded-lg border border-[#5B9BD5]/30 px-3 focus:border-blue-500 focus:outline-none bg-blue-800/20 text-white"
                    >
                      <option value="">اختر</option>
                      {cities.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-white/90 mb-1 block">رقم الجوال *</Label>
                    <Input
                      type="tel"
                      placeholder="05xxxxxxxx"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="h-10 text-sm rounded-lg border-[#5B9BD5]/30 focus:border-blue-500 bg-blue-800/20 text-white placeholder:text-blue-400"
                      dir="ltr"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-white/90 mb-1 block">البريد الإلكتروني *</Label>
                    <Input
                      type="email"
                      placeholder="email@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="h-10 text-sm rounded-lg border-[#5B9BD5]/30 focus:border-blue-500 bg-blue-800/20 text-white placeholder:text-blue-400"
                      dir="ltr"
                    />
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    id="terms"
                    checked={formData.termsAccepted}
                    onChange={(e) => setFormData({ ...formData, termsAccepted: e.target.checked })}
                    className="mt-0.5 w-4 h-4 rounded border-border text-[var(--nasaq-primary)]"
                  />
                  <label htmlFor="terms" className="text-xs text-muted-foreground">
                    أوافق على <a href="#" className="text-[var(--nasaq-primary)] hover:underline">الشروط والأحكام</a>
                  </label>
                </div>

                <Button 
                  type="submit" 
                  disabled={registerMutation.isPending}
                  className="w-full h-11 bg-gradient-to-l from-[var(--nasaq-primary)] to-[var(--nasaq-primary-dark)] text-white rounded-full border-0 shadow-md text-sm font-medium"
                >
                  {registerMutation.isPending ? (
                    <><Loader2 className="w-4 h-4 animate-spin ml-2" /> جاري التسجيل...</>
                  ) : (
                    "سجّل الآن"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          Footer - الفوتر
          ═══════════════════════════════════════════════════════════════════════ */}
      <footer className="py-5 px-4 bg-[#1C1917] text-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col items-center gap-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 w-full">
              <div className="flex items-center gap-2">
                <img src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/DhjbjPuChFLHkgLs.png" alt="نَسق" className="w-9 h-9" />
                <span className="font-bold">نَسق</span>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <a href="#" className="hover:text-white transition-colors">الشروط</a>
                <a href="#" className="hover:text-white transition-colors">الخصوصية</a>
                <a href="#" className="hover:text-white transition-colors">الدعم</a>
              </div>
              <div className="text-xs text-muted-foreground">
                © 2026 نَسق®. جميع الحقوق محفوظة
              </div>
            </div>
            {/* عبارة نسق كمشغل */}
            <div className="text-xs text-[#57534E] pt-3 border-t border-[#292524] w-full text-center">
              <span className="text-[var(--souq-accent)] font-medium">نَسق®</span>
              <span> - المشغل الرسمي لمنصة </span>
              <span className="text-muted-foreground">محفل®</span>
              <span> وجميع الأنظمة التابعة</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
