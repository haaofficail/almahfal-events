/**
 * صفحة الهبوط لنظام نسق - نظام إدارة الحجوزات والمنتجات للموردين
 * تصميم فاخر وأنيق بالتدرج الوردي-البنفسجي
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
  Building2, CircleDollarSign, UserPlus, Check, X
} from "lucide-react";
import { cn } from "@/lib/utils";

// ============ البيانات ============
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
  { id: "starter", name: "المبتدئ", price: "0", period: "مجاناً للأبد", description: "للبدء واستكشاف النظام",
    features: ["منشأة واحدة", "5 خدمات", "لوحة تحكم أساسية", "استقبال الحجوزات"],
    notIncluded: ["الظهور في السوق", "الفوترة الإلكترونية"], popular: false, cta: "ابدأ مجاناً" },
  { id: "professional", name: "الاحترافي", price: "199", period: "شهرياً", description: "للمنشآت التي تريد النمو",
    features: ["منشأة واحدة", "خدمات غير محدودة", "لوحة تحكم متكاملة", "الظهور في السوق", "الفوترة الإلكترونية", "5 مستخدمين"],
    notIncluded: ["دعم VIP"], popular: true, cta: "اشترك الآن" },
  { id: "enterprise", name: "المؤسسي", price: "499", period: "شهرياً", description: "للمنشآت الكبيرة",
    features: ["منشآت غير محدودة", "خدمات غير محدودة", "الظهور المميز في السوق", "دعم VIP", "مدير حساب مخصص"],
    notIncluded: [], popular: false, cta: "تواصل معنا" },
];

const testimonials = [
  { name: "محمد الشمري", role: "مالك قاعة الماسة", content: "نسق غيّر طريقة إدارتي للحجوزات. زادت حجوزاتي 40%!", rating: 5 },
  { name: "سارة العتيبي", role: "مديرة شركة تنظيم حفلات", content: "النظام سهل والدعم ممتاز. أنصح كل مقدم خدمة بالتسجيل.", rating: 5 },
  { name: "عبدالله القحطاني", role: "صاحب استوديو تصوير", content: "لوحة التحكم شاملة والتقارير تساعدني على فهم أداء عملي.", rating: 5 },
];

const businessTypes = [
  { value: "halls", label: "قاعات ومناسبات" }, { value: "catering", label: "ضيافة وتموين" },
  { value: "photography", label: "تصوير" }, { value: "decoration", label: "تنسيق وديكور" },
  { value: "entertainment", label: "ترفيه" }, { value: "other", label: "أخرى" },
];

const cities = ["الرياض", "جدة", "مكة المكرمة", "المدينة المنورة", "الدمام", "الخبر", "الطائف", "أخرى"];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-1 justify-center">
      {[...Array(5)].map((_, i) => (
        <Star key={i} className={cn("w-4 h-4", i < rating ? "fill-amber-400 text-amber-400" : "text-gray-300")} />
      ))}
    </div>
  );
}

export default function NasaqLanding() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    businessName: "", businessType: "" as any, city: "", ownerName: "", phone: "", email: "", termsAccepted: false,
  });

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setCurrentTestimonial((prev) => (prev + 1) % testimonials.length), 5000);
    return () => clearInterval(interval);
  }, []);

  const registerMutation = trpc.vendorRegistration.register.useMutation({
    onSuccess: (data) => {
      toast({ title: "تم استلام طلبك بنجاح!", description: `رقم الطلب: #${data.registrationId}` });
      setFormData({ businessName: "", businessType: "", city: "", ownerName: "", phone: "", email: "", termsAccepted: false });
    },
    onError: (error) => toast({ title: "خطأ في التسجيل", description: error.message, variant: "destructive" }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.businessName || !formData.businessType || !formData.city || !formData.ownerName || !formData.phone || !formData.email) {
      toast({ title: "يرجى ملء جميع الحقول المطلوبة", variant: "destructive" }); return;
    }
    if (!formData.termsAccepted) { toast({ title: "يرجى الموافقة على الشروط", variant: "destructive" }); return; }
    if (!/^05\d{8}$/.test(formData.phone)) { toast({ title: "رقم الجوال غير صحيح", variant: "destructive" }); return; }
    registerMutation.mutate({ businessName: formData.businessName, businessType: formData.businessType, city: formData.city, ownerName: formData.ownerName, phone: formData.phone, email: formData.email, selectedPlan: "basic" });
  };

  return (
    <div className="min-h-screen bg-[#FAFBFC]" dir="rtl">
      {/* Navigation */}
      <nav className={cn("fixed top-0 left-0 right-0 z-50 transition-all duration-300", isScrolled ? "bg-white/95 backdrop-blur-md shadow-sm" : "bg-transparent")}>
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between h-20">
            <Link href="/"><div className="flex items-center gap-3 cursor-pointer group">
              <img src="/nasaq-logo.png" alt="نسق" className="w-14 h-14 rounded-2xl shadow-lg group-hover:shadow-xl transition-all group-hover:scale-105" />
              <div><span className="text-2xl font-bold bg-gradient-to-l from-[#FF5F6D] to-[#7B61FF] bg-clip-text text-transparent">نسق</span>
                <p className="text-xs text-gray-500 -mt-1">نظام إدارة الأعمال</p></div>
            </div></Link>
            <div className="hidden lg:flex items-center gap-10">
              <a href="#features" className="text-gray-600 hover:text-[#7B61FF] transition-colors font-medium">المميزات</a>
              <a href="#how-it-works" className="text-gray-600 hover:text-[#7B61FF] transition-colors font-medium">كيف يعمل</a>
              <a href="#pricing" className="text-gray-600 hover:text-[#7B61FF] transition-colors font-medium">الباقات</a>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/login"><Button variant="ghost" className="text-gray-700 font-medium hover:text-[#7B61FF]">تسجيل الدخول</Button></Link>
              <a href="#register"><Button className="bg-gradient-to-l from-[#FF5F6D] via-[#C471ED] to-[#7B61FF] hover:opacity-90 text-white px-6 rounded-xl shadow-lg border-0">ابدأ الآن</Button></a>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-24 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#FF5F6D]/5 via-[#C471ED]/5 to-[#7B61FF]/5" />
          <div className="absolute top-20 left-10 w-72 h-72 bg-[#FF5F6D]/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#7B61FF]/10 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="bg-gradient-to-l from-[#FF5F6D]/10 to-[#7B61FF]/10 text-[#7B61FF] px-5 py-2 text-sm font-medium mb-8 border-0">
              <Sparkles className="w-4 h-4 ml-2" />نظام إدارة متكامل للموردين
            </Badge>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-8">
              <span className="text-gray-900">أدِر أعمالك</span><br />
              <span className="bg-gradient-to-l from-[#FF5F6D] via-[#C471ED] to-[#7B61FF] bg-clip-text text-transparent">بذكاء واحترافية</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 leading-relaxed mb-10 max-w-2xl mx-auto">
              نسق هو نظامك المتكامل لإدارة الحجوزات والمنتجات والمبيعات والفوترة.
            </p>
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              <a href="#register"><Button size="lg" className="bg-gradient-to-l from-[#FF5F6D] via-[#C471ED] to-[#7B61FF] hover:opacity-90 text-white text-lg px-10 h-16 rounded-2xl shadow-xl border-0">
                <Rocket className="w-5 h-5 ml-2" />ابدأ مجاناً الآن
              </Button></a>
              <Button size="lg" variant="outline" className="border-2 border-[#7B61FF]/30 text-[#7B61FF] hover:bg-[#7B61FF]/5 text-lg px-10 h-16 rounded-2xl">
                <Play className="w-5 h-5 ml-2" />شاهد العرض
              </Button>
            </div>
            <div className="flex flex-wrap justify-center items-center gap-8">
              <div className="flex items-center gap-2 text-gray-500"><Shield className="w-5 h-5 text-green-600" /><span className="font-medium">آمن ومشفر</span></div>
              <div className="flex items-center gap-2 text-gray-500"><BadgeCheck className="w-5 h-5 text-[#7B61FF]" /><span className="font-medium">موثوق ومعتمد</span></div>
              <div className="flex items-center gap-2 text-gray-500"><Headphones className="w-5 h-5 text-[#C471ED]" /><span className="font-medium">دعم متواصل</span></div>
              <div className="flex items-center gap-2 text-gray-500"><Zap className="w-5 h-5 text-[#FF5F6D]" /><span className="font-medium">سريع وسلس</span></div>
            </div>
          </div>
          {/* Dashboard Preview */}
          <div className="mt-20 max-w-5xl mx-auto">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-t from-[#FAFBFC] via-transparent to-transparent z-10 pointer-events-none" />
              <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-l from-[#FF5F6D] via-[#C471ED] to-[#7B61FF] px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <img src="/nasaq-logo.png" alt="نسق" className="w-10 h-10 rounded-xl bg-white/10 p-1" />
                    <div><p className="text-white font-semibold">قاعة الماسة للاحتفالات</p><p className="text-white/70 text-sm">لوحة التحكم</p></div>
                  </div>
                  <Badge className="bg-white/20 text-white border-0">نشط</Badge>
                </div>
                <div className="p-8">
                  <div className="grid grid-cols-4 gap-6 mb-8">
                    {[{ label: "حجوزات اليوم", value: "12", color: "#FF5F6D" }, { label: "الإيرادات", value: "45K", color: "#7B61FF" },
                      { label: "العملاء", value: "156", color: "#C471ED" }, { label: "التقييم", value: "4.9", color: "#F59E0B" }].map((stat, i) => (
                      <div key={i} className="rounded-2xl p-5 border" style={{ background: `linear-gradient(135deg, ${stat.color}10, ${stat.color}05)`, borderColor: `${stat.color}15` }}>
                        <p className="text-sm mb-1" style={{ color: stat.color }}>{stat.label}</p>
                        <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-l from-[#FF5F6D] via-[#C471ED] to-[#7B61FF]">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {platformStats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                  <stat.icon className="w-8 h-8 text-white" />
                </div>
                <p className="text-4xl font-bold text-white mb-2">{stat.value}</p>
                <p className="text-white/80">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="bg-gradient-to-l from-[#FF5F6D]/10 to-[#7B61FF]/10 text-[#7B61FF] mb-4 border-0">المميزات</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">كل ما تحتاجه لإدارة أعمالك</h2>
            <p className="text-xl text-gray-600">أدوات متكاملة صُممت لتسهيل عملك وزيادة إنتاجيتك</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {nasaqFeatures.map((feature, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white group hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="w-14 h-14 bg-gradient-to-br from-[#FF5F6D]/10 to-[#7B61FF]/10 rounded-2xl flex items-center justify-center mb-5 group-hover:from-[#FF5F6D] group-hover:to-[#7B61FF] transition-all">
                    <feature.icon className="w-7 h-7 text-[#7B61FF] group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 bg-[#FAFBFC]">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="bg-gradient-to-l from-[#FF5F6D]/10 to-[#7B61FF]/10 text-[#7B61FF] mb-4 border-0">كيف يعمل</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">ابدأ في 4 خطوات</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-[#FF5F6D]/10 to-[#7B61FF]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl font-bold bg-gradient-to-l from-[#FF5F6D] to-[#7B61FF] bg-clip-text text-transparent">{step.number}</span>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-[#FF5F6D] to-[#7B61FF] rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <step.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="bg-gradient-to-l from-[#FF5F6D]/10 to-[#7B61FF]/10 text-[#7B61FF] mb-4 border-0">الباقات</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">اختر الباقة المناسبة لك</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan, index) => (
              <Card key={index} className={cn("relative overflow-hidden transition-all duration-300 hover:-translate-y-2",
                plan.popular ? "border-2 border-[#7B61FF] shadow-xl scale-105" : "border border-gray-200 shadow-lg")}>
                {plan.popular && <div className="absolute top-0 left-0 right-0 bg-gradient-to-l from-[#FF5F6D] to-[#7B61FF] text-white text-center py-2 text-sm font-medium">الأكثر شيوعاً</div>}
                <CardContent className={cn("p-8", plan.popular && "pt-14")}>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <p className="text-gray-600 mb-6">{plan.description}</p>
                  <div className="mb-8">
                    <span className="text-5xl font-bold bg-gradient-to-l from-[#FF5F6D] to-[#7B61FF] bg-clip-text text-transparent">{plan.price}</span>
                    {plan.price !== "0" && <span className="text-gray-500 mr-2">ر.س</span>}
                    <span className="text-gray-500 block text-sm mt-1">{plan.period}</span>
                  </div>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, i) => <li key={i} className="flex items-center gap-3 text-gray-700"><Check className="w-5 h-5 text-green-500 flex-shrink-0" /><span>{feature}</span></li>)}
                    {plan.notIncluded.map((feature, i) => <li key={i} className="flex items-center gap-3 text-gray-400"><X className="w-5 h-5 text-gray-300 flex-shrink-0" /><span>{feature}</span></li>)}
                  </ul>
                  <a href="#register"><Button className={cn("w-full h-12 rounded-xl font-medium",
                    plan.popular ? "bg-gradient-to-l from-[#FF5F6D] to-[#7B61FF] hover:opacity-90 text-white border-0" : "bg-gray-100 hover:bg-gray-200 text-gray-700")}>{plan.cta}</Button></a>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-24 bg-[#FAFBFC]">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="bg-gradient-to-l from-[#FF5F6D]/10 to-[#7B61FF]/10 text-[#7B61FF] mb-4 border-0">آراء العملاء</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">ماذا يقول عملاؤنا</h2>
          </div>
          <div className="max-w-4xl mx-auto">
            <div className="overflow-hidden">
              <div className="flex transition-transform duration-500" style={{ transform: `translateX(${currentTestimonial * 100}%)` }}>
                {testimonials.map((testimonial, index) => (
                  <div key={index} className="w-full flex-shrink-0 px-4">
                    <Card className="border-0 shadow-xl bg-white">
                      <CardContent className="p-8 text-center">
                        <div className="w-20 h-20 bg-gradient-to-br from-[#FF5F6D] to-[#7B61FF] rounded-full flex items-center justify-center mx-auto mb-6 text-white text-2xl font-bold">{testimonial.name.charAt(0)}</div>
                        <StarRating rating={testimonial.rating} />
                        <p className="text-xl text-gray-700 leading-relaxed my-6">"{testimonial.content}"</p>
                        <p className="font-bold text-gray-900">{testimonial.name}</p>
                        <p className="text-gray-500">{testimonial.role}</p>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-center gap-2 mt-8">
              {testimonials.map((_, index) => (
                <button key={index} onClick={() => setCurrentTestimonial(index)}
                  className={cn("w-3 h-3 rounded-full transition-all", index === currentTestimonial ? "bg-gradient-to-l from-[#FF5F6D] to-[#7B61FF] w-8" : "bg-gray-300 hover:bg-gray-400")} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Registration Form Section */}
      <section id="register" className="py-24 bg-gradient-to-br from-[#FF5F6D]/5 via-[#C471ED]/5 to-[#7B61FF]/5">
        <div className="container mx-auto px-6">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-12">
              <Badge className="bg-gradient-to-l from-[#FF5F6D]/10 to-[#7B61FF]/10 text-[#7B61FF] mb-4 border-0">سجّل الآن</Badge>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">انضم إلى نسق اليوم</h2>
            </div>
            <Card className="border-0 shadow-2xl">
              <CardContent className="p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2"><Label htmlFor="businessName">اسم المنشأة *</Label>
                      <Input id="businessName" placeholder="مثال: قاعة الماسة" value={formData.businessName} onChange={(e) => setFormData({ ...formData, businessName: e.target.value })} className="h-12 rounded-xl border-gray-200 focus:border-[#7B61FF]" /></div>
                    <div className="space-y-2"><Label htmlFor="businessType">نوع النشاط *</Label>
                      <select id="businessType" value={formData.businessType} onChange={(e) => setFormData({ ...formData, businessType: e.target.value })} className="w-full h-12 rounded-xl border border-gray-200 px-4 focus:border-[#7B61FF] focus:outline-none">
                        <option value="">اختر نوع النشاط</option>
                        {businessTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
                      </select></div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2"><Label htmlFor="ownerName">اسم المالك *</Label>
                      <Input id="ownerName" placeholder="الاسم الكامل" value={formData.ownerName} onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })} className="h-12 rounded-xl border-gray-200 focus:border-[#7B61FF]" /></div>
                    <div className="space-y-2"><Label htmlFor="city">المدينة *</Label>
                      <select id="city" value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} className="w-full h-12 rounded-xl border border-gray-200 px-4 focus:border-[#7B61FF] focus:outline-none">
                        <option value="">اختر المدينة</option>
                        {cities.map((city) => <option key={city} value={city}>{city}</option>)}
                      </select></div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2"><Label htmlFor="phone">رقم الجوال *</Label>
                      <Input id="phone" type="tel" placeholder="05xxxxxxxx" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="h-12 rounded-xl border-gray-200 focus:border-[#7B61FF]" dir="ltr" /></div>
                    <div className="space-y-2"><Label htmlFor="email">البريد الإلكتروني *</Label>
                      <Input id="email" type="email" placeholder="example@email.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="h-12 rounded-xl border-gray-200 focus:border-[#7B61FF]" dir="ltr" /></div>
                  </div>
                  <div className="flex items-center gap-3">
                    <input type="checkbox" id="terms" checked={formData.termsAccepted} onChange={(e) => setFormData({ ...formData, termsAccepted: e.target.checked })} className="w-5 h-5 rounded border-gray-300 text-[#7B61FF] focus:ring-[#7B61FF]" />
                    <Label htmlFor="terms" className="text-gray-600 cursor-pointer">أوافق على <a href="#" className="text-[#7B61FF] hover:underline">الشروط والأحكام</a></Label>
                  </div>
                  <Button type="submit" disabled={registerMutation.isPending} className="w-full h-14 bg-gradient-to-l from-[#FF5F6D] via-[#C471ED] to-[#7B61FF] hover:opacity-90 text-white text-lg rounded-xl shadow-xl border-0">
                    {registerMutation.isPending ? <><Loader2 className="w-5 h-5 ml-2 animate-spin" />جاري التسجيل...</> : <><Rocket className="w-5 h-5 ml-2" />سجّل منشأتك الآن</>}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-6"><img src="/nasaq-logo.png" alt="نسق" className="w-12 h-12 rounded-xl" /><span className="text-2xl font-bold">نسق</span></div>
              <p className="text-gray-400 leading-relaxed">نظام إدارة متكامل للموردين ومقدمي الخدمات.</p>
            </div>
            <div><h4 className="font-bold text-lg mb-4">روابط سريعة</h4>
              <ul className="space-y-3 text-gray-400">
                <li><a href="#features" className="hover:text-white transition-colors">المميزات</a></li>
                <li><a href="#pricing" className="hover:text-white transition-colors">الباقات</a></li>
                <li><a href="#register" className="hover:text-white transition-colors">سجّل الآن</a></li>
              </ul>
            </div>
            <div><h4 className="font-bold text-lg mb-4">الدعم</h4>
              <ul className="space-y-3 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">مركز المساعدة</a></li>
                <li><a href="#" className="hover:text-white transition-colors">الأسئلة الشائعة</a></li>
                <li><a href="#" className="hover:text-white transition-colors">تواصل معنا</a></li>
              </ul>
            </div>
            <div><h4 className="font-bold text-lg mb-4">تواصل معنا</h4>
              <ul className="space-y-3 text-gray-400">
                <li className="flex items-center gap-2"><Phone className="w-4 h-4" /><span dir="ltr">+966 50 000 0000</span></li>
                <li className="flex items-center gap-2"><Globe className="w-4 h-4" /><span>info@nasaq.sa</span></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-500">
            <p>© {new Date().getFullYear()} نسق. جميع الحقوق محفوظة.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
