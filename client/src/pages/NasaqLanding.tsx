/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نَسق - صفحة الهبوط الرسمية
 * Nasaq Official Landing Page
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * الهوية البصرية: تدرج بنفسجي (#8B5CF6) ↔ أزرق هادئ (#6366F1)
 * الأسلوب: SaaS حديث | Minimal | راقٍ
 * مستوحى من: Notion, Linear, Vercel
 * 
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
import { Badge } from "@/components/ui/badge";
import "@/styles/nasaq-theme.css";
import { 
  Calendar, CheckCircle2, Globe, Headphones, LayoutDashboard, Phone, Rocket,
  Shield, Star, TrendingUp, Users, Zap, Play, Sparkles, BadgeCheck, Bell,
  Store, CalendarCheck, Package, Wallet, FileText, BarChart3, Loader2,
  Building2, CircleDollarSign, UserPlus, Check, X, ArrowLeft
} from "lucide-react";
import { cn } from "@/lib/utils";

// ═══════════════════════════════════════════════════════════════════════════════
// البيانات الثابتة
// ═══════════════════════════════════════════════════════════════════════════════

const platformStats = [
  { label: "مورد نشط", value: "500+", icon: Building2 },
  { label: "حجز شهرياً", value: "10,000+", icon: CalendarCheck },
  { label: "قيمة المعاملات", value: "5M+ ر.س", icon: CircleDollarSign },
  { label: "نسبة الرضا", value: "98%", icon: Star },
];

const nasaqFeatures = [
  { icon: LayoutDashboard, title: "لوحة تحكم ذكية", description: "واجهة أنيقة وسهلة تمنحك رؤية شاملة لأعمالك" },
  { icon: Calendar, title: "إدارة الحجوزات", description: "نظام حجز متطور يمنع التضارب ويدير المواعيد" },
  { icon: Package, title: "إدارة المنتجات", description: "أضف منتجاتك وخدماتك مع صور وأسعار مرنة" },
  { icon: Wallet, title: "المحفظة والمالية", description: "تتبع إيراداتك ومصروفاتك مع تقارير دقيقة" },
  { icon: FileText, title: "الفوترة الإلكترونية", description: "فواتير متوافقة مع هيئة الزكاة والضريبة" },
  { icon: BarChart3, title: "تقارير وتحليلات", description: "إحصائيات تفصيلية لاتخاذ قرارات ذكية" },
  { icon: Users, title: "إدارة العملاء", description: "قاعدة بيانات عملائك مع سجل كامل" },
  { icon: Bell, title: "تنبيهات ذكية", description: "إشعارات فورية للحجوزات والمدفوعات" },
];

const steps = [
  { number: "01", title: "سجّل منشأتك", description: "أنشئ حسابك في دقائق", icon: UserPlus },
  { number: "02", title: "أضف خدماتك", description: "حدد خدماتك وأسعارك", icon: Store },
  { number: "03", title: "استقبل الحجوزات", description: "ابدأ باستقبال العملاء", icon: CalendarCheck },
  { number: "04", title: "نمِّ أعمالك", description: "تابع أداءك وزد عملاءك", icon: TrendingUp },
];

const plans = [
  { 
    id: "starter", name: "المبتدئ", price: "0", period: "مجاناً للأبد", 
    description: "للبدء واستكشاف النظام",
    features: ["منشأة واحدة", "5 خدمات", "لوحة تحكم أساسية", "استقبال الحجوزات"],
    notIncluded: ["الظهور في السوق", "الفوترة الإلكترونية"], 
    popular: false, cta: "ابدأ مجاناً" 
  },
  { 
    id: "professional", name: "الاحترافي", price: "199", period: "شهرياً", 
    description: "للمنشآت التي تريد النمو",
    features: ["منشأة واحدة", "خدمات غير محدودة", "لوحة تحكم متكاملة", "الظهور في السوق", "الفوترة الإلكترونية", "5 مستخدمين"],
    notIncluded: ["دعم VIP"], 
    popular: true, cta: "اشترك الآن" 
  },
  { 
    id: "enterprise", name: "المؤسسي", price: "499", period: "شهرياً", 
    description: "للمنشآت الكبيرة",
    features: ["منشآت غير محدودة", "خدمات غير محدودة", "الظهور المميز في السوق", "دعم VIP", "مدير حساب مخصص"],
    notIncluded: [], 
    popular: false, cta: "تواصل معنا" 
  },
];

const testimonials = [
  { name: "محمد الشمري", role: "مالك قاعة الماسة", content: "نسق غيّر طريقة إدارتي للحجوزات. زادت حجوزاتي 40%!", rating: 5 },
  { name: "سارة العتيبي", role: "مديرة شركة تنظيم حفلات", content: "النظام سهل والدعم ممتاز. أنصح كل مقدم خدمة بالتسجيل.", rating: 5 },
  { name: "عبدالله القحطاني", role: "صاحب استوديو تصوير", content: "لوحة التحكم شاملة والتقارير تساعدني على فهم أداء عملي.", rating: 5 },
];

const businessTypes = [
  { value: "halls", label: "قاعات ومناسبات" },
  { value: "catering", label: "ضيافة وتموين" },
  { value: "photography", label: "تصوير" },
  { value: "decoration", label: "تنسيق وديكور" },
  { value: "entertainment", label: "ترفيه" },
  { value: "other", label: "أخرى" },
];

const cities = ["الرياض", "جدة", "مكة المكرمة", "المدينة المنورة", "الدمام", "الخبر", "الطائف", "أخرى"];

// ═══════════════════════════════════════════════════════════════════════════════
// المكونات الفرعية
// ═══════════════════════════════════════════════════════════════════════════════

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-1 justify-center">
      {[...Array(5)].map((_, i) => (
        <Star 
          key={i} 
          className={cn(
            "w-4 h-4", 
            i < rating ? "fill-amber-400 text-amber-400" : "text-gray-200"
          )} 
        />
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// المكون الرئيسي
// ═══════════════════════════════════════════════════════════════════════════════

export default function NasaqLanding() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    businessName: "",
    businessType: "" as any,
    city: "",
    ownerName: "",
    phone: "",
    email: "",
    termsAccepted: false,
  });

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const registerMutation = trpc.vendorRegistration.register.useMutation({
    onSuccess: (data) => {
      toast({ 
        title: "تم استلام طلبك بنجاح!", 
        description: `رقم الطلب: #${data.registrationId}` 
      });
      setFormData({ 
        businessName: "", businessType: "", city: "", 
        ownerName: "", phone: "", email: "", termsAccepted: false 
      });
    },
    onError: (error) => {
      toast({ 
        title: "خطأ في التسجيل", 
        description: error.message, 
        variant: "destructive" 
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.businessName || !formData.businessType || !formData.city || 
        !formData.ownerName || !formData.phone || !formData.email) {
      toast({ title: "يرجى ملء جميع الحقول المطلوبة", variant: "destructive" });
      return;
    }
    if (!formData.termsAccepted) {
      toast({ title: "يرجى الموافقة على الشروط", variant: "destructive" });
      return;
    }
    if (!/^05\d{8}$/.test(formData.phone)) {
      toast({ title: "رقم الجوال غير صحيح", variant: "destructive" });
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
    <div className="min-h-screen bg-[#FAFAF9]" dir="rtl">
      {/* ═══════════════════════════════════════════════════════════════════════
          Navigation - الهيدر
          ═══════════════════════════════════════════════════════════════════════ */}
      <nav 
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          isScrolled 
            ? "bg-[#FAFAF9]/90 backdrop-blur-xl shadow-[0_2px_8px_rgba(139,92,246,0.04)] border-b border-[rgba(139,92,246,0.06)]" 
            : "bg-transparent"
        )}
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link href="/">
              <div className="flex items-center gap-3 cursor-pointer group">
                <img 
                  src="/nasaq-logo.png" 
                  alt="نَسق" 
                  className="w-12 h-12 rounded-xl transition-transform group-hover:scale-105" 
                />
                <div>
                  <span className="text-xl font-bold bg-gradient-to-l from-[#8B5CF6] to-[#6366F1] bg-clip-text text-transparent">
                    نَسق
                  </span>
                  <p className="text-[11px] text-[#78716C] -mt-0.5">نظام إدارة الأعمال</p>
                </div>
              </div>
            </Link>

            {/* Navigation Links */}
            <div className="hidden lg:flex items-center gap-10">
              <a href="#features" className="text-[#57534E] hover:text-[#8B5CF6] transition-colors text-[15px] font-medium">
                المميزات
              </a>
              <a href="#how-it-works" className="text-[#57534E] hover:text-[#8B5CF6] transition-colors text-[15px] font-medium">
                كيف يعمل
              </a>
              <a href="#pricing" className="text-[#57534E] hover:text-[#8B5CF6] transition-colors text-[15px] font-medium">
                الباقات
              </a>
            </div>

            {/* CTA Buttons */}
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button 
                  variant="ghost" 
                  className="text-[#57534E] font-medium hover:text-[#8B5CF6] hover:bg-[#FAF5FF]"
                >
                  تسجيل الدخول
                </Button>
              </Link>
              <a href="#register">
                <Button 
                  className="bg-gradient-to-l from-[#8B5CF6] to-[#6366F1] hover:from-[#7C3AED] hover:to-[#4F46E5] text-white px-6 rounded-full shadow-[0_2px_8px_rgba(139,92,246,0.25)] border-0 transition-all hover:shadow-[0_4px_16px_rgba(139,92,246,0.35)]"
                >
                  ابدأ الآن
                </Button>
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* ═══════════════════════════════════════════════════════════════════════
          Hero Section - القسم الرئيسي
          ═══════════════════════════════════════════════════════════════════════ */}
      <section className="pt-32 pb-24 relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-[#FAF5FF] via-[#EEF2FF] to-[#FAFAF9]" />
          <div className="absolute top-20 right-10 w-[500px] h-[500px] bg-[#8B5CF6]/5 rounded-full blur-[100px]" />
          <div className="absolute bottom-20 left-10 w-[400px] h-[400px] bg-[#6366F1]/5 rounded-full blur-[100px]" />
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <Badge 
              className="bg-[#FAF5FF] text-[#7C3AED] px-5 py-2 text-sm font-medium mb-8 border border-[#E9D5FF]/50 rounded-full"
            >
              <Sparkles className="w-4 h-4 ml-2" />
              نظام إدارة متكامل للموردين
            </Badge>

            {/* Title */}
            <h1 className="text-5xl md:text-6xl lg:text-[68px] font-bold leading-[1.15] mb-8 tracking-tight">
              <span className="text-[#1C1917]">أدِر أعمالك</span>
              <br />
              <span className="bg-gradient-to-l from-[#8B5CF6] to-[#6366F1] bg-clip-text text-transparent">
                بذكاء واحترافية
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-xl md:text-[22px] text-[#57534E] leading-relaxed mb-10 max-w-2xl mx-auto">
              نسق هو نظامك المتكامل لإدارة الحجوزات والمنتجات والمبيعات والفوترة
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap justify-center gap-4 mb-14">
              <a href="#register">
                <Button 
                  size="lg" 
                  className="bg-gradient-to-l from-[#8B5CF6] to-[#6366F1] hover:from-[#7C3AED] hover:to-[#4F46E5] text-white text-lg px-10 h-14 rounded-full shadow-[0_4px_16px_rgba(139,92,246,0.3)] border-0 transition-all hover:shadow-[0_8px_24px_rgba(139,92,246,0.4)] hover:-translate-y-0.5"
                >
                  <Rocket className="w-5 h-5 ml-2" />
                  ابدأ مجاناً الآن
                </Button>
              </a>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-2 border-[#E9D5FF] text-[#7C3AED] hover:bg-[#FAF5FF] hover:border-[#C4B5FD] text-lg px-10 h-14 rounded-full transition-all"
              >
                <Play className="w-5 h-5 ml-2" />
                شاهد العرض
              </Button>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap justify-center items-center gap-8">
              <div className="flex items-center gap-2 text-[#78716C]">
                <Shield className="w-5 h-5 text-emerald-500" />
                <span className="text-sm font-medium">آمن ومشفر</span>
              </div>
              <div className="flex items-center gap-2 text-[#78716C]">
                <BadgeCheck className="w-5 h-5 text-[#8B5CF6]" />
                <span className="text-sm font-medium">موثوق ومعتمد</span>
              </div>
              <div className="flex items-center gap-2 text-[#78716C]">
                <Headphones className="w-5 h-5 text-[#6366F1]" />
                <span className="text-sm font-medium">دعم متواصل</span>
              </div>
              <div className="flex items-center gap-2 text-[#78716C]">
                <Zap className="w-5 h-5 text-amber-500" />
                <span className="text-sm font-medium">سريع وسلس</span>
              </div>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="mt-20 max-w-5xl mx-auto">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-t from-[#FAFAF9] via-transparent to-transparent z-10 pointer-events-none" />
              <div className="bg-white rounded-2xl shadow-[0_8px_32px_rgba(139,92,246,0.08)] border border-[rgba(139,92,246,0.06)] overflow-hidden">
                {/* Dashboard Header */}
                <div className="bg-gradient-to-l from-[#8B5CF6] to-[#6366F1] px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <img 
                      src="/nasaq-logo.png" 
                      alt="نسق" 
                      className="w-10 h-10 rounded-xl bg-white/10 p-1" 
                    />
                    <div>
                      <p className="text-white font-semibold">قاعة الماسة للاحتفالات</p>
                      <p className="text-white/70 text-sm">لوحة التحكم</p>
                    </div>
                  </div>
                  <Badge className="bg-white/20 text-white border-0 rounded-full">نشط</Badge>
                </div>

                {/* Dashboard Stats */}
                <div className="p-8">
                  <div className="grid grid-cols-4 gap-6">
                    {[
                      { label: "حجوزات اليوم", value: "12", color: "#8B5CF6" },
                      { label: "الإيرادات", value: "45K", color: "#6366F1" },
                      { label: "العملاء", value: "156", color: "#A855F7" },
                      { label: "التقييم", value: "4.9", color: "#F59E0B" },
                    ].map((stat, i) => (
                      <div 
                        key={i} 
                        className="rounded-xl p-5 border transition-all hover:shadow-md"
                        style={{ 
                          background: `linear-gradient(135deg, ${stat.color}08, ${stat.color}03)`,
                          borderColor: `${stat.color}12`
                        }}
                      >
                        <p className="text-sm mb-1" style={{ color: stat.color }}>{stat.label}</p>
                        <p className="text-3xl font-bold text-[#1C1917]">{stat.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          Stats Section - قسم الإحصائيات
          ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 bg-gradient-to-l from-[#8B5CF6] to-[#6366F1]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {platformStats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                  <stat.icon className="w-8 h-8 text-white" />
                </div>
                <p className="text-4xl font-bold text-white mb-2">{stat.value}</p>
                <p className="text-white/80">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          Features Section - قسم المميزات
          ═══════════════════════════════════════════════════════════════════════ */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="bg-[#FAF5FF] text-[#7C3AED] mb-4 border border-[#E9D5FF]/50 rounded-full">
              المميزات
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-[#1C1917] mb-6">
              كل ما تحتاجه لإدارة أعمالك
            </h2>
            <p className="text-xl text-[#57534E]">
              أدوات متكاملة صُممت لتسهيل عملك وزيادة إنتاجيتك
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {nasaqFeatures.map((feature, index) => (
              <Card 
                key={index} 
                className="border border-[rgba(139,92,246,0.06)] shadow-[0_2px_8px_rgba(139,92,246,0.04)] hover:shadow-[0_8px_24px_rgba(139,92,246,0.08)] transition-all duration-300 bg-white group hover:-translate-y-1 rounded-xl"
              >
                <CardContent className="p-6">
                  <div className="w-14 h-14 bg-gradient-to-br from-[#FAF5FF] to-[#EEF2FF] rounded-xl flex items-center justify-center mb-5 group-hover:from-[#8B5CF6] group-hover:to-[#6366F1] transition-all duration-300">
                    <feature.icon className="w-7 h-7 text-[#8B5CF6] group-hover:text-white transition-colors duration-300" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1C1917] mb-2">{feature.title}</h3>
                  <p className="text-[#78716C] text-sm leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          How It Works Section - كيف يعمل
          ═══════════════════════════════════════════════════════════════════════ */}
      <section id="how-it-works" className="py-24 bg-gradient-to-b from-[#FAFAF9] to-[#FAF5FF]/30">
        <div className="max-w-7xl mx-auto px-6">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="bg-[#FAF5FF] text-[#7C3AED] mb-4 border border-[#E9D5FF]/50 rounded-full">
              كيف يعمل
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-[#1C1917] mb-6">
              ابدأ في 4 خطوات
            </h2>
          </div>

          {/* Steps Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div 
                key={index} 
                className="relative bg-white rounded-2xl p-6 shadow-[0_2px_8px_rgba(139,92,246,0.04)] hover:shadow-[0_8px_24px_rgba(139,92,246,0.08)] transition-all text-center border border-[rgba(139,92,246,0.06)]"
              >
                <div className="w-20 h-20 bg-gradient-to-br from-[#FAF5FF] to-[#EEF2FF] rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold bg-gradient-to-l from-[#8B5CF6] to-[#6366F1] bg-clip-text text-transparent">
                    {step.number}
                  </span>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] rounded-xl flex items-center justify-center mx-auto mb-4 shadow-[0_4px_12px_rgba(139,92,246,0.25)]">
                  <step.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-[#1C1917] mb-2">{step.title}</h3>
                <p className="text-[#78716C]">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          Pricing Section - قسم الباقات
          ═══════════════════════════════════════════════════════════════════════ */}
      <section id="pricing" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="bg-[#FAF5FF] text-[#7C3AED] mb-4 border border-[#E9D5FF]/50 rounded-full">
              الباقات
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-[#1C1917] mb-6">
              اختر الباقة المناسبة لك
            </h2>
          </div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan, index) => (
              <Card 
                key={index} 
                className={cn(
                  "relative overflow-hidden transition-all duration-300 hover:-translate-y-2 rounded-2xl",
                  plan.popular 
                    ? "border-2 border-[#8B5CF6] shadow-[0_8px_32px_rgba(139,92,246,0.15)] scale-105" 
                    : "border border-[rgba(139,92,246,0.08)] shadow-[0_2px_8px_rgba(139,92,246,0.04)]"
                )}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-0 right-0 bg-gradient-to-l from-[#8B5CF6] to-[#6366F1] text-white text-center py-2 text-sm font-medium">
                    الأكثر شيوعاً
                  </div>
                )}
                <CardContent className={cn("p-8", plan.popular && "pt-14")}>
                  <h3 className="text-2xl font-bold text-[#1C1917] mb-2">{plan.name}</h3>
                  <p className="text-[#78716C] mb-6">{plan.description}</p>
                  <div className="mb-8">
                    <span className="text-5xl font-bold bg-gradient-to-l from-[#8B5CF6] to-[#6366F1] bg-clip-text text-transparent">
                      {plan.price}
                    </span>
                    {plan.price !== "0" && <span className="text-[#78716C] mr-2">ر.س</span>}
                    <span className="text-[#A8A29E] block text-sm mt-1">{plan.period}</span>
                  </div>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-3 text-[#44403C]">
                        <Check className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                    {plan.notIncluded.map((feature, i) => (
                      <li key={i} className="flex items-center gap-3 text-[#D6D3D1]">
                        <X className="w-5 h-5 text-[#E7E5E4] flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <a href="#register">
                    <Button 
                      className={cn(
                        "w-full h-12 rounded-full font-medium transition-all",
                        plan.popular 
                          ? "bg-gradient-to-l from-[#8B5CF6] to-[#6366F1] hover:from-[#7C3AED] hover:to-[#4F46E5] text-white border-0 shadow-[0_2px_8px_rgba(139,92,246,0.25)]" 
                          : "bg-[#F5F5F4] hover:bg-[#E7E5E4] text-[#44403C]"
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

      {/* ═══════════════════════════════════════════════════════════════════════
          Testimonials Section - آراء العملاء
          ═══════════════════════════════════════════════════════════════════════ */}
      <section id="testimonials" className="py-24 bg-gradient-to-b from-[#FAFAF9] to-[#FAF5FF]/30">
        <div className="max-w-7xl mx-auto px-6">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="bg-[#FAF5FF] text-[#7C3AED] mb-4 border border-[#E9D5FF]/50 rounded-full">
              آراء العملاء
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-[#1C1917] mb-6">
              ماذا يقول عملاؤنا
            </h2>
          </div>

          {/* Testimonials Slider */}
          <div className="max-w-4xl mx-auto">
            <div className="overflow-hidden">
              <div 
                className="flex transition-transform duration-500" 
                style={{ transform: `translateX(${currentTestimonial * 100}%)` }}
              >
                {testimonials.map((testimonial, index) => (
                  <div key={index} className="w-full flex-shrink-0 px-4">
                    <Card className="border border-[rgba(139,92,246,0.06)] shadow-[0_8px_32px_rgba(139,92,246,0.08)] bg-white rounded-2xl">
                      <CardContent className="p-8 text-center">
                        <div className="w-20 h-20 bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] rounded-full flex items-center justify-center mx-auto mb-6 text-white text-2xl font-bold">
                          {testimonial.name.charAt(0)}
                        </div>
                        <StarRating rating={testimonial.rating} />
                        <p className="text-xl text-[#44403C] leading-relaxed my-6">
                          "{testimonial.content}"
                        </p>
                        <p className="font-bold text-[#1C1917]">{testimonial.name}</p>
                        <p className="text-[#78716C]">{testimonial.role}</p>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            </div>

            {/* Dots */}
            <div className="flex justify-center gap-2 mt-8">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentTestimonial(index)}
                  className={cn(
                    "h-2 rounded-full transition-all",
                    index === currentTestimonial 
                      ? "bg-gradient-to-l from-[#8B5CF6] to-[#6366F1] w-8" 
                      : "bg-[#E7E5E4] hover:bg-[#D6D3D1] w-2"
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          Registration Form Section - نموذج التسجيل
          ═══════════════════════════════════════════════════════════════════════ */}
      <section id="register" className="py-24 bg-gradient-to-br from-[#FAF5FF] via-[#EEF2FF] to-[#FAFAF9]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mx-auto">
            {/* Section Header */}
            <div className="text-center mb-12">
              <Badge className="bg-white text-[#7C3AED] mb-4 border border-[#E9D5FF]/50 rounded-full">
                سجّل الآن
              </Badge>
              <h2 className="text-4xl md:text-5xl font-bold text-[#1C1917] mb-6">
                انضم إلى نَسق اليوم
              </h2>
            </div>

            {/* Form Card */}
            <Card className="border-0 shadow-[0_8px_32px_rgba(139,92,246,0.1)] rounded-2xl">
              <CardContent className="p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="businessName" className="text-[#44403C]">اسم المنشأة *</Label>
                      <Input
                        id="businessName"
                        placeholder="مثال: قاعة الماسة"
                        value={formData.businessName}
                        onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                        className="h-12 rounded-xl border-[#E7E5E4] focus:border-[#8B5CF6] focus:ring-[#8B5CF6]/20"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="businessType" className="text-[#44403C]">نوع النشاط *</Label>
                      <select
                        id="businessType"
                        value={formData.businessType}
                        onChange={(e) => setFormData({ ...formData, businessType: e.target.value })}
                        className="w-full h-12 rounded-xl border border-[#E7E5E4] px-4 focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/20 bg-white text-[#1C1917]"
                      >
                        <option value="">اختر نوع النشاط</option>
                        {businessTypes.map((type) => (
                          <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="ownerName" className="text-[#44403C]">اسم المالك *</Label>
                      <Input
                        id="ownerName"
                        placeholder="الاسم الكامل"
                        value={formData.ownerName}
                        onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                        className="h-12 rounded-xl border-[#E7E5E4] focus:border-[#8B5CF6] focus:ring-[#8B5CF6]/20"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city" className="text-[#44403C]">المدينة *</Label>
                      <select
                        id="city"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className="w-full h-12 rounded-xl border border-[#E7E5E4] px-4 focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/20 bg-white text-[#1C1917]"
                      >
                        <option value="">اختر المدينة</option>
                        {cities.map((city) => (
                          <option key={city} value={city}>{city}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-[#44403C]">رقم الجوال *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="05xxxxxxxx"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="h-12 rounded-xl border-[#E7E5E4] focus:border-[#8B5CF6] focus:ring-[#8B5CF6]/20"
                        dir="ltr"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-[#44403C]">البريد الإلكتروني *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="example@domain.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="h-12 rounded-xl border-[#E7E5E4] focus:border-[#8B5CF6] focus:ring-[#8B5CF6]/20"
                        dir="ltr"
                      />
                    </div>
                  </div>

                  {/* Terms */}
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="terms"
                      checked={formData.termsAccepted}
                      onChange={(e) => setFormData({ ...formData, termsAccepted: e.target.checked })}
                      className="mt-1 w-5 h-5 rounded border-[#E7E5E4] text-[#8B5CF6] focus:ring-[#8B5CF6]/20"
                    />
                    <Label htmlFor="terms" className="text-sm text-[#78716C] leading-relaxed cursor-pointer">
                      أوافق على{" "}
                      <a href="#" className="text-[#8B5CF6] hover:underline">الشروط والأحكام</a>
                      {" "}و{" "}
                      <a href="#" className="text-[#8B5CF6] hover:underline">سياسة الخصوصية</a>
                    </Label>
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={registerMutation.isPending}
                    className="w-full h-14 bg-gradient-to-l from-[#8B5CF6] to-[#6366F1] hover:from-[#7C3AED] hover:to-[#4F46E5] text-white text-lg rounded-full shadow-[0_4px_16px_rgba(139,92,246,0.3)] border-0 transition-all hover:shadow-[0_8px_24px_rgba(139,92,246,0.4)]"
                  >
                    {registerMutation.isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                        جاري التسجيل...
                      </>
                    ) : (
                      <>
                        <Rocket className="w-5 h-5 ml-2" />
                        سجّل منشأتك الآن
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          Footer - التذييل
          ═══════════════════════════════════════════════════════════════════════ */}
      <footer className="py-16 bg-[#1C1917]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            {/* Logo & Description */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <img 
                  src="/nasaq-logo.png" 
                  alt="نَسق" 
                  className="w-12 h-12 rounded-xl" 
                />
                <span className="text-2xl font-bold text-white">نَسق</span>
              </div>
              <p className="text-[#A8A29E] leading-relaxed mb-6 max-w-md">
                نظام إدارة متكامل للموردين ومقدمي الخدمات. أدِر حجوزاتك ومنتجاتك ومبيعاتك من مكان واحد.
              </p>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-white hover:bg-[#8B5CF6] transition-colors">
                  <Globe className="w-5 h-5" />
                </a>
                <a href="#" className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-white hover:bg-[#8B5CF6] transition-colors">
                  <Phone className="w-5 h-5" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-white font-bold mb-6">روابط سريعة</h4>
              <ul className="space-y-3">
                <li><a href="#features" className="text-[#A8A29E] hover:text-white transition-colors">المميزات</a></li>
                <li><a href="#pricing" className="text-[#A8A29E] hover:text-white transition-colors">الباقات</a></li>
                <li><a href="#register" className="text-[#A8A29E] hover:text-white transition-colors">التسجيل</a></li>
                <li><Link href="/login" className="text-[#A8A29E] hover:text-white transition-colors">تسجيل الدخول</Link></li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h4 className="text-white font-bold mb-6">الدعم</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-[#A8A29E] hover:text-white transition-colors">مركز المساعدة</a></li>
                <li><a href="#" className="text-[#A8A29E] hover:text-white transition-colors">الأسئلة الشائعة</a></li>
                <li><a href="#" className="text-[#A8A29E] hover:text-white transition-colors">تواصل معنا</a></li>
                <li><a href="#" className="text-[#A8A29E] hover:text-white transition-colors">الشروط والأحكام</a></li>
              </ul>
            </div>
          </div>

          {/* Copyright */}
          <div className="pt-8 border-t border-white/10 text-center">
            <p className="text-[#78716C] text-sm">
              © {new Date().getFullYear()} نَسق. جميع الحقوق محفوظة.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
