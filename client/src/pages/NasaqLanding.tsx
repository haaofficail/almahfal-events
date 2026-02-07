/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نَسق - صفحة الهبوط الرسمية (أفضل من ركاز)
 * Nasaq Official Landing Page - Better than Rekaz.io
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
  Building2, CircleDollarSign, UserPlus, Check, X, ArrowRight,
  Camera, Utensils, Palette, Music, Car, ShoppingBag, Mic2, Lightbulb,
  Cake, Shirt, Gift, Headphones, MapPin, Clock, CreditCard, MessageSquare,
  Settings, PieChart, Receipt, UserCheck, Globe, Smartphone, ChevronDown,
  FileSpreadsheet, Phone, Mail, Clipboard, AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils";

// ═══════════════════════════════════════════════════════════════════════════════
// البيانات - الجهات المستهدفة
// ═══════════════════════════════════════════════════════════════════════════════

const targetIndustries = [
  { icon: Building2, name: "قاعات الأفراح", color: "from-blue-500 to-blue-600" },
  { icon: Camera, name: "استوديوهات التصوير", color: "from-purple-500 to-purple-600" },
  { icon: Utensils, name: "الضيافة والتموين", color: "from-orange-500 to-orange-600" },
  { icon: Palette, name: "الديكور والزهور", color: "from-pink-500 to-pink-600" },
  { icon: Music, name: "الترفيه والإنشاد", color: "from-indigo-500 to-indigo-600" },
  { icon: Car, name: "النقل والليموزين", color: "from-gray-500 to-gray-600" },
  { icon: Cake, name: "الحلويات والكيك", color: "from-yellow-500 to-yellow-600" },
  { icon: Mic2, name: "تنظيم الحفلات", color: "from-green-500 to-green-600" },
];

// ═══════════════════════════════════════════════════════════════════════════════
// البيانات - الإحصائيات
// ═══════════════════════════════════════════════════════════════════════════════

const stats = [
  { value: "500+", label: "مورد نشط", icon: Building2 },
  { value: "10K+", label: "حجز شهري", icon: CalendarCheck },
  { value: "98%", label: "رضا العملاء", icon: Star },
  { value: "5M+", label: "ريال معاملات", icon: CircleDollarSign },
];

// ═══════════════════════════════════════════════════════════════════════════════
// البيانات - المميزات الرئيسية
// ═══════════════════════════════════════════════════════════════════════════════

const mainFeatures = [
  {
    icon: Calendar,
    title: "حجوزات ذكية",
    desc: "نظام حجز متقدم مع تقويم تفاعلي يمنع التضارب تلقائياً",
    color: "from-blue-500 to-blue-600"
  },
  {
    icon: CreditCard,
    title: "دفع آمن",
    desc: "بوابات دفع متعددة مع حماية كاملة لبيانات العملاء",
    color: "from-green-500 to-green-600"
  },
  {
    icon: BarChart3,
    title: "تقارير شاملة",
    desc: "تحليلات وإحصائيات فورية لفهم أداء أعمالك",
    color: "from-purple-500 to-purple-600"
  },
  {
    icon: Bell,
    title: "تذكير تلقائي",
    desc: "إشعارات WhatsApp تلقائية للعملاء والموردين",
    color: "from-orange-500 to-orange-600"
  },
  {
    icon: Users,
    title: "إدارة العملاء",
    desc: "قاعدة بيانات كاملة مع سجل المعاملات والتفضيلات",
    color: "from-pink-500 to-pink-600"
  },
  {
    icon: Headphones,
    title: "دعم فني 24/7",
    desc: "فريق دعم متاح على مدار الساعة لمساعدتك",
    color: "from-indigo-500 to-indigo-600"
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
// البيانات - الشهادات
// ═══════════════════════════════════════════════════════════════════════════════

const testimonials = [
  {
    name: "محمد الشمري",
    role: "قاعة الماسة للأفراح",
    content: "نسق غيّر طريقة إدارتي للحجوزات بالكامل. زادت حجوزاتي 40% في أول شهرين!",
    rating: 5,
    avatar: "MS"
  },
  {
    name: "سارة العتيبي",
    role: "شركة تنظيم الحفلات",
    content: "النظام سهل جداً والدعم الفني ممتاز. أنصح كل مقدم خدمة باستخدامه.",
    rating: 5,
    avatar: "SA"
  },
  {
    name: "عبدالله القحطاني",
    role: "استوديو النور للتصوير",
    content: "لوحة التحكم شاملة والتقارير تساعدني على فهم أدائي واتخاذ قرارات صحيحة.",
    rating: 5,
    avatar: "AQ"
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
// البيانات - الأسئلة الشائعة
// ═══════════════════════════════════════════════════════════════════════════════

const faqs = [
  {
    q: "كيف أبدأ مع نسق؟",
    a: "سجل منشأتك مجاناً، أضف خدماتك وأسعارك، وابدأ باستقبال الحجوزات فوراً. العملية تستغرق أقل من 10 دقائق."
  },
  {
    q: "ما هي تكلفة الاشتراك؟",
    a: "نقدم باقة مجانية للبدء، والباقة الاحترافية 199 ريال شهرياً، والباقة المؤسسية 499 ريال شهرياً."
  },
  {
    q: "هل يوجد دعم فني؟",
    a: "نعم، فريق الدعم الفني متاح 24/7 عبر الدردشة المباشرة والهاتف والبريد الإلكتروني."
  },
  {
    q: "كيف أربط بوابة الدفع؟",
    a: "نوفر تكامل مباشر مع جميع بوابات الدفع السعودية. فريقنا يساعدك في الربط خطوة بخطوة."
  },
  {
    q: "هل يدعم نسق الفواتير الإلكترونية؟",
    a: "نعم، نسق متوافق 100% مع متطلبات هيئة الزكاة والضريبة والجمارك للفوترة الإلكترونية."
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
// المكون الرئيسي
// ═══════════════════════════════════════════════════════════════════════════════

export default function NasaqLanding() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    businessName: "",
    businessType: "",
    city: "",
    ownerName: "",
    phone: "",
    email: "",
  });

  const registerMutation = trpc.vendorRegistration.register.useMutation({
    onSuccess: (data) => {
      toast({
        title: "تم استلام طلبك بنجاح!",
        description: `سنتواصل معك قريباً. رقم الطلب: #${data.registrationId}`,
      });
      setFormData({
        businessName: "",
        businessType: "",
        city: "",
        ownerName: "",
        phone: "",
        email: "",
      });
    },
    onError: (error) => {
      toast({
        title: "حدث خطأ",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.businessName || !formData.businessType || !formData.city || !formData.ownerName || !formData.phone || !formData.email) {
      toast({
        title: "يرجى ملء جميع الحقول",
        variant: "destructive",
      });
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
    <div className="min-h-screen bg-white" dir="rtl">
      
      {/* ═══════════════════════════════════════════════════════════════════════
          Hero Section - القسم الرئيسي
          ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden bg-gradient-to-br from-blue-50 via-white to-blue-50">
        {/* خلفية ديناميكية */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(91,155,213,0.1),transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(91,155,213,0.08),transparent_50%)]"></div>
        
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 bg-[#5B9BD5]/10 backdrop-blur-sm text-[#5B9BD5] text-sm px-4 py-2 rounded-full mb-6 border border-[#5B9BD5]/20">
              <Sparkles className="w-4 h-4" />
              نظام إدارة أعمال متكامل
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              أدِر أعمالك بـ<span className="bg-gradient-to-l from-[#5B9BD5] to-[#4A8BC2] bg-clip-text text-transparent">ذكاء</span>
            </h1>
            <p className="text-gray-600 text-lg md:text-xl max-w-2xl mx-auto mb-8 leading-relaxed">
              نظام متكامل لإدارة الحجوزات والمبيعات والعملاء. كل ما تحتاجه في مكان واحد.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="#register">
                <Button size="lg" className="bg-gradient-to-l from-[#5B9BD5] to-[#4A8BC2] hover:shadow-xl transition-all duration-300 text-lg px-8 py-6 rounded-xl">
                  <Zap className="w-5 h-5 ml-2" />
                  ابدأ مجاناً
                </Button>
              </a>
              <a href="#features">
                <Button size="lg" variant="outline" className="border-2 border-[#5B9BD5] text-[#5B9BD5] hover:bg-[#5B9BD5]/5 text-lg px-8 py-6 rounded-xl">
                  <Calendar className="w-5 h-5 ml-2" />
                  احجز عرض توضيحي
                </Button>
              </a>
            </div>
          </div>

          {/* صورة توضيحية (placeholder) */}
          <div className="mt-16 relative">
            <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100">
              <div className="aspect-video bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl flex items-center justify-center">
                <LayoutDashboard className="w-24 h-24 text-[#5B9BD5]/30" />
              </div>
            </div>
            {/* تأثيرات ظل */}
            <div className="absolute -bottom-4 -right-4 w-72 h-72 bg-[#5B9BD5]/10 rounded-full blur-3xl -z-10"></div>
            <div className="absolute -top-4 -left-4 w-72 h-72 bg-blue-200/20 rounded-full blur-3xl -z-10"></div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          الجهات المستهدفة
          ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              من يستفيد من نسق؟
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              نخدم جميع مقدمي الخدمات في قطاع الحفلات والمناسبات
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {targetIndustries.map((industry, idx) => (
              <Card
                key={idx}
                className="group hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 cursor-pointer border-gray-100"
              >
                <CardContent className="p-6 text-center">
                  <div className={cn(
                    "w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br flex items-center justify-center",
                    "group-hover:scale-110 transition-transform duration-300",
                    industry.color
                  )}>
                    <industry.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-semibold text-gray-900 text-sm md:text-base">
                    {industry.name}
                  </h3>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          قسم "قبل نسق / بعد نسق"
          ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 px-4 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              كيف يغير نسق أعمالك؟
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              من الإدارة اليدوية المعقدة إلى النظام الذكي المتكامل
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* قبل نسق */}
            <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl p-8 border border-gray-300">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gray-400 flex items-center justify-center">
                  <X className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800">قبل نسق</h3>
              </div>
              <div className="space-y-4">
                {[
                  { icon: FileSpreadsheet, text: "دفاتر ورقية وExcel معقد" },
                  { icon: Clipboard, text: "حسابات يدوية وأخطاء متكررة" },
                  { icon: Phone, text: "اتصالات متكررة وضياع وقت" },
                  { icon: AlertCircle, text: "ضياع الحجوزات والتضارب" },
                  { icon: BarChart3, text: "صعوبة المتابعة والتقارير" },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 bg-white/50 p-3 rounded-lg">
                    <item.icon className="w-5 h-5 text-gray-600 flex-shrink-0" />
                    <span className="text-gray-700">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* بعد نسق */}
            <div className="bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl p-8 border border-[#5B9BD5]/30 shadow-xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-[#5B9BD5] flex items-center justify-center">
                  <Check className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800">بعد نسق</h3>
              </div>
              <div className="space-y-4">
                {[
                  { icon: Calendar, text: "حجوزات إلكترونية ذكية" },
                  { icon: CreditCard, text: "دفع أونلاين آمن وسريع" },
                  { icon: Bell, text: "تذكير تلقائي عبر WhatsApp" },
                  { icon: BarChart3, text: "تقارير فورية ودقيقة" },
                  { icon: LayoutDashboard, text: "إدارة ذكية من مكان واحد" },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 bg-white/70 p-3 rounded-lg">
                    <item.icon className="w-5 h-5 text-[#5B9BD5] flex-shrink-0" />
                    <span className="text-gray-800 font-medium">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          المميزات الرئيسية
          ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              لماذا نسق؟
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              مميزات قوية تساعدك على تنمية أعمالك
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {mainFeatures.map((feature, idx) => (
              <Card
                key={idx}
                className="group hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-gray-100"
              >
                <CardContent className="p-6">
                  <div className={cn(
                    "w-14 h-14 mb-4 rounded-xl bg-gradient-to-br flex items-center justify-center",
                    "group-hover:scale-110 transition-transform duration-300",
                    feature.color
                  )}>
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {feature.desc}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          الإحصائيات
          ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 px-4 bg-gradient-to-br from-[#5B9BD5] to-[#4A8BC2]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              نسق بالأرقام
            </h2>
            <p className="text-blue-100 text-lg max-w-2xl mx-auto">
              أرقام حقيقية تعكس ثقة عملائنا
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, idx) => (
              <div key={idx} className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <stat.icon className="w-8 h-8 text-white" />
                </div>
                <div className="text-4xl md:text-5xl font-bold text-white mb-2">
                  {stat.value}
                </div>
                <div className="text-blue-100 text-sm md:text-base">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          الشهادات
          ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              ماذا يقول عملاؤنا؟
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              آراء حقيقية من موردين يستخدمون نسق
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, idx) => (
              <Card key={idx} className="border-[#5B9BD5]/20 hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#5B9BD5] to-[#4A8BC2] flex items-center justify-center text-white font-bold">
                      {testimonial.avatar}
                    </div>
                    <div>
                      <div className="font-bold text-gray-900">{testimonial.name}</div>
                      <div className="text-sm text-gray-600">{testimonial.role}</div>
                    </div>
                  </div>
                  <div className="flex gap-1 mb-3">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    "{testimonial.content}"
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          الأسئلة الشائعة
          ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 px-4 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              الأسئلة الشائعة
            </h2>
            <p className="text-gray-600 text-lg">
              إجابات على أكثر الأسئلة شيوعاً
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <Card key={idx} className="border-gray-200 overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full p-6 text-right flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <span className="font-semibold text-gray-900 text-lg">{faq.q}</span>
                  <ChevronDown
                    className={cn(
                      "w-5 h-5 text-[#5B9BD5] transition-transform duration-300",
                      openFaq === idx && "rotate-180"
                    )}
                  />
                </button>
                <div
                  className={cn(
                    "overflow-hidden transition-all duration-300",
                    openFaq === idx ? "max-h-96" : "max-h-0"
                  )}
                >
                  <div className="p-6 pt-0 text-gray-700 leading-relaxed">
                    {faq.a}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          نموذج التسجيل
          ═══════════════════════════════════════════════════════════════════════ */}
      <section id="register" className="py-20 px-4 bg-white">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              جاهز لتنمية أعمالك؟
            </h2>
            <p className="text-gray-600 text-lg">
              ابدأ الآن واحصل على شهر مجاني
            </p>
          </div>

          <Card className="border-gray-200 shadow-xl">
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="businessName" className="text-gray-900 font-semibold">
                    اسم المنشأة *
                  </Label>
                  <Input
                    id="businessName"
                    value={formData.businessName}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                    placeholder="مثال: قاعة الماسة"
                    className="mt-2"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="businessType" className="text-gray-900 font-semibold">
                    نوع النشاط *
                  </Label>
                  <select
                    id="businessType"
                    value={formData.businessType}
                    onChange={(e) => setFormData({ ...formData, businessType: e.target.value })}
                    className="mt-2 w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#5B9BD5]"
                    required
                  >
                    <option value="">اختر نوع النشاط</option>
                    <option value="halls">قاعات ومناسبات</option>
                    <option value="photography">تصوير</option>
                    <option value="catering">ضيافة وتموين</option>
                    <option value="decoration">ديكور وزهور</option>
                    <option value="entertainment">ترفيه</option>
                    <option value="other">أخرى</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="city" className="text-gray-900 font-semibold">
                    المدينة *
                  </Label>
                  <select
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="mt-2 w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#5B9BD5]"
                    required
                  >
                    <option value="">اختر المدينة</option>
                    <option value="الرياض">الرياض</option>
                    <option value="جدة">جدة</option>
                    <option value="مكة">مكة</option>
                    <option value="المدينة">المدينة</option>
                    <option value="الدمام">الدمام</option>
                    <option value="أخرى">أخرى</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="ownerName" className="text-gray-900 font-semibold">
                    اسم المالك *
                  </Label>
                  <Input
                    id="ownerName"
                    value={formData.ownerName}
                    onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                    placeholder="الاسم الكامل"
                    className="mt-2"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="phone" className="text-gray-900 font-semibold">
                    رقم الجوال *
                  </Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="05xxxxxxxx"
                    className="mt-2"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="email" className="text-gray-900 font-semibold">
                    البريد الإلكتروني *
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="example@email.com"
                    className="mt-2"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full bg-gradient-to-l from-[#5B9BD5] to-[#4A8BC2] hover:shadow-xl transition-all duration-300 text-lg py-6"
                  disabled={registerMutation.isPending}
                >
                  {registerMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                      جاري التسجيل...
                    </>
                  ) : (
                    <>
                      <ArrowRight className="w-5 h-5 ml-2" />
                      ابدأ مجاناً الآن
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          Footer
          ═══════════════════════════════════════════════════════════════════════ */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <div className="mb-6">
            <h3 className="text-2xl font-bold mb-2">نسق</h3>
            <p className="text-gray-400">نظام إدارة أعمال متكامل</p>
          </div>
          <div className="flex flex-wrap justify-center gap-6 mb-6 text-sm">
            <Link href="/about" className="hover:text-[#5B9BD5] transition-colors">
              من نحن
            </Link>
            <Link href="/terms" className="hover:text-[#5B9BD5] transition-colors">
              الشروط والأحكام
            </Link>
            <Link href="/privacy" className="hover:text-[#5B9BD5] transition-colors">
              سياسة الخصوصية
            </Link>
            <Link href="/contact" className="hover:text-[#5B9BD5] transition-colors">
              تواصل معنا
            </Link>
          </div>
          <div className="text-gray-500 text-sm">
            © 2026 نسق. جميع الحقوق محفوظة.
          </div>
        </div>
      </footer>
    </div>
  );
}
