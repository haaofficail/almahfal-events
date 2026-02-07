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
  FileSpreadsheet, Phone, Mail, Clipboard, AlertCircle, CheckCircle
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
  {
    icon: Gift,
    title: "نظام الولاء للعملاء",
    desc: "نقاط ومكافآت تلقائية، برامج ولاء قابلة للتخصيص، زيادة عودة العملاء 60%",
    color: "from-amber-500 to-amber-600"
  },
  {
    icon: CheckCircle,
    title: "تأكيد الحضور الذكي",
    desc: "تذكيرات تلقائية قبل الموعد، تأكيد بضغطة واحدة، تقليل نسبة الغياب 70%",
    color: "from-emerald-500 to-emerald-600"
  },
  {
    icon: FileText,
    title: "الفوترة الإلكترونية",
    desc: "فواتير احترافية متوافقة مع هيئة الزكاة، إرسال تلقائي عبر WhatsApp/Email، أرشفة إلكترونية كاملة",
    color: "from-cyan-500 to-cyan-600"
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
  const [activeIndustry, setActiveIndustry] = useState<string>("flowers");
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

          {/* Mockups للأجهزة (جوال، تابلت، كمبيوتر) */}
          <div className="mt-16 relative">
            <div className="relative flex items-center justify-center gap-8 perspective-1000">
              
              {/* شاشة الكمبيوتر (في الخلف) */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[420px] z-0 transform hover:scale-105 transition-all duration-500">
                <div className="bg-gray-900 rounded-t-2xl p-2 shadow-2xl">
                  <div className="bg-white rounded-t-xl overflow-hidden">
                    {/* شريط العنوان */}
                    <div className="bg-gray-100 px-4 py-2 flex items-center gap-2 border-b">
                      <div className="flex gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-400"></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
                      </div>
                      <div className="flex-1 bg-white rounded px-3 py-1 text-xs text-gray-500">nasaq.app/dashboard</div>
                    </div>
                    {/* محتوى لوحة التحكم */}
                    <div className="bg-gradient-to-br from-blue-50 via-white to-blue-50 p-6 h-[360px]">
                      <div className="grid grid-cols-4 gap-4 mb-4">
                        <div className="bg-white rounded-lg p-3 shadow-sm">
                          <div className="w-8 h-8 rounded-lg bg-blue-100 mb-2"></div>
                          <div className="h-2 bg-gray-200 rounded w-16 mb-1"></div>
                          <div className="h-4 bg-gray-300 rounded w-12"></div>
                        </div>
                        <div className="bg-white rounded-lg p-3 shadow-sm">
                          <div className="w-8 h-8 rounded-lg bg-green-100 mb-2"></div>
                          <div className="h-2 bg-gray-200 rounded w-16 mb-1"></div>
                          <div className="h-4 bg-gray-300 rounded w-12"></div>
                        </div>
                        <div className="bg-white rounded-lg p-3 shadow-sm">
                          <div className="w-8 h-8 rounded-lg bg-purple-100 mb-2"></div>
                          <div className="h-2 bg-gray-200 rounded w-16 mb-1"></div>
                          <div className="h-4 bg-gray-300 rounded w-12"></div>
                        </div>
                        <div className="bg-white rounded-lg p-3 shadow-sm">
                          <div className="w-8 h-8 rounded-lg bg-orange-100 mb-2"></div>
                          <div className="h-2 bg-gray-200 rounded w-16 mb-1"></div>
                          <div className="h-4 bg-gray-300 rounded w-12"></div>
                        </div>
                      </div>
                      <div className="bg-white rounded-xl p-4 shadow-sm">
                        <div className="h-3 bg-gray-200 rounded w-32 mb-3"></div>
                        <div className="space-y-2">
                          <div className="h-2 bg-gray-100 rounded"></div>
                          <div className="h-2 bg-gray-100 rounded w-5/6"></div>
                          <div className="h-2 bg-gray-100 rounded w-4/6"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-800 h-6 rounded-b-2xl"></div>
              </div>

              {/* شاشة التابلت (في الوسط يسار) */}
              <div className="relative z-10 w-[380px] h-[520px] transform -rotate-6 hover:rotate-0 transition-all duration-500 mr-[-100px] mt-12">
                <div className="bg-gray-900 rounded-3xl p-3 shadow-2xl">
                  <div className="bg-white rounded-2xl overflow-hidden h-full">
                    <div className="bg-gradient-to-br from-purple-50 via-white to-purple-50 p-4 h-full">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#5B9BD5] to-[#4A8BC2]"></div>
                        <div className="h-2 bg-gray-200 rounded w-24"></div>
                      </div>
                      <div className="space-y-3">
                        <div className="bg-white rounded-xl p-3 shadow-sm">
                          <div className="h-2 bg-gray-200 rounded w-20 mb-2"></div>
                          <div className="h-3 bg-gray-300 rounded w-32"></div>
                        </div>
                        <div className="bg-white rounded-xl p-3 shadow-sm">
                          <div className="h-2 bg-gray-200 rounded w-20 mb-2"></div>
                          <div className="h-3 bg-gray-300 rounded w-32"></div>
                        </div>
                        <div className="bg-white rounded-xl p-3 shadow-sm">
                          <div className="h-2 bg-gray-200 rounded w-20 mb-2"></div>
                          <div className="h-3 bg-gray-300 rounded w-32"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* شاشة الجوال (في الوسط يمين) */}
              <div className="relative z-20 w-[280px] h-[560px] transform rotate-6 hover:rotate-0 transition-all duration-500 ml-[-100px] mt-8">
                <div className="bg-gray-900 rounded-[3rem] p-3 shadow-2xl">
                  <div className="bg-white rounded-[2.5rem] overflow-hidden h-full relative">
                    {/* نوتش */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-gray-900 rounded-b-3xl z-10"></div>
                    <div className="bg-gradient-to-br from-blue-50 via-white to-blue-50 p-6 h-full pt-10">
                      <div className="text-center mb-6">
                        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-[#5B9BD5] to-[#4A8BC2] mb-3"></div>
                        <div className="h-2 bg-gray-200 rounded w-24 mx-auto mb-1"></div>
                        <div className="h-2 bg-gray-100 rounded w-32 mx-auto"></div>
                      </div>
                      <div className="space-y-3">
                        <div className="bg-white rounded-2xl p-4 shadow-sm">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-100"></div>
                            <div className="flex-1">
                              <div className="h-2 bg-gray-200 rounded w-20 mb-1"></div>
                              <div className="h-2 bg-gray-100 rounded w-16"></div>
                            </div>
                          </div>
                        </div>
                        <div className="bg-white rounded-2xl p-4 shadow-sm">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-green-100"></div>
                            <div className="flex-1">
                              <div className="h-2 bg-gray-200 rounded w-20 mb-1"></div>
                              <div className="h-2 bg-gray-100 rounded w-16"></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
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
          قسم "كيف يخدمك نسق؟" - Tabs للأنشطة المختلفة
          ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 px-4 bg-gradient-to-br from-white to-blue-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              كيف يخدمك نسق؟
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              اختر نشاطك لتعرف كيف يحل نسق مشاكلك اليومية
            </p>
          </div>

          {/* Tabs للأنشطة */}
          <div className="mb-8">
            <div className="flex flex-wrap justify-center gap-3">
              {[
                { id: "flowers", label: "🌹 محل ورد", emoji: "🌹" },
                { id: "salon", label: "💆 صالون تجميل", emoji: "💆" },
                { id: "hall", label: "🎊 قاعة أفراح", emoji: "🎊" },
                { id: "chalet", label: "🏖️ شاليه", emoji: "🏖️" },
                { id: "perfume", label: "🌸 عطور", emoji: "🌸" },
                { id: "dress", label: "👗 فساتين", emoji: "👗" },
                { id: "photo", label: "📸 تصوير", emoji: "📸" },
                { id: "sweets", label: "🍰 حلويات", emoji: "🍰" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveIndustry(tab.id)}
                  className={cn(
                    "px-6 py-3 rounded-xl font-medium transition-all duration-300",
                    "hover:scale-105 hover:shadow-lg",
                    activeIndustry === tab.id
                      ? "bg-gradient-to-r from-[#5B9BD5] to-blue-600 text-white shadow-xl"
                      : "bg-white text-gray-700 border-2 border-gray-200 hover:border-[#5B9BD5]"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* محتوى كل نشاط */}
          <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 border border-gray-100">
            {activeIndustry === "flowers" && (
              <div className="space-y-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-3xl">
                    🌹
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">محل ورد وهدايا</h3>
                    <p className="text-gray-600">كيف يخدمك نسق في إدارة طلبات الورد والهدايا</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {/* المشاكل */}
                  <div className="bg-red-50 rounded-xl p-6 border border-red-100">
                    <h4 className="text-lg font-bold text-red-900 mb-4 flex items-center gap-2">
                      <X className="w-5 h-5" /> المشاكل التي تواجهك
                    </h4>
                    <ul className="space-y-3 text-red-800">
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>طلبات كثيرة عبر الهاتف ونسيان التفاصيل</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>صعوبة تتبع الطلبات والتسليمات</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>تضارب في مواعيد التوصيل</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>حسابات يدوية معقدة للفواتير</span>
                      </li>
                    </ul>
                  </div>

                  {/* الحلول */}
                  <div className="bg-green-50 rounded-xl p-6 border border-green-100">
                    <h4 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
                      <Check className="w-5 h-5" /> كيف يحلها نسق
                    </h4>
                    <ul className="space-y-3 text-green-800">
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>نظام حجز إلكتروني يحفظ كل التفاصيل</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>تتبع حالة كل طلب (قيد التحضير، جاهز، تم التوصيل)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>تقويم ذكي لجدولة التوصيلات بدون تضارب</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>فواتير تلقائية مع حساب الضريبة</span>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* مثال عملي */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                  <h4 className="text-lg font-bold text-blue-900 mb-3 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" /> مثال عملي
                  </h4>
                  <p className="text-blue-800 leading-relaxed">
                    <strong>محل ورد الياسمين</strong> كان يستقبل 50+ طلب يومياً عبر الهاتف، مما يسبب نسيان التفاصيل وتأخير التوصيل. 
                    بعد استخدام نسق، أصبح العملاء يحجزون مباشرة عبر الموقع مع اختيار موعد التوصيل، وزادت الطلبات 35% في شهرين!
                  </p>
                </div>
              </div>
            )}

            {activeIndustry === "salon" && (
              <div className="space-y-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-3xl">
                    💆
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">صالون تجميل / مساج</h3>
                    <p className="text-gray-600">كيف يخدمك نسق في إدارة المواعيد والعملاء</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-red-50 rounded-xl p-6 border border-red-100">
                    <h4 className="text-lg font-bold text-red-900 mb-4 flex items-center gap-2">
                      <X className="w-5 h-5" /> المشاكل التي تواجهك
                    </h4>
                    <ul className="space-y-3 text-red-800">
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>تضارب المواعيد وازدحام غير متوقع</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>عدم حضور العملاء بدون إشعار مسبق</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>صعوبة تتبع تفضيلات كل عميلة</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>إدارة يدوية لمواعيد عدة موظفات</span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-green-50 rounded-xl p-6 border border-green-100">
                    <h4 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
                      <Check className="w-5 h-5" /> كيف يحلها نسق
                    </h4>
                    <ul className="space-y-3 text-green-800">
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>تقويم ذكي يمنع التضارب تلقائياً</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>تذكير تلقائي للعميلات عبر WhatsApp</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>ملف شامل لكل عميلة (الخدمات السابقة، التفضيلات)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>جدولة متعددة لكل موظفة بشكل منفصل</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                  <h4 className="text-lg font-bold text-blue-900 mb-3 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" /> مثال عملي
                  </h4>
                  <p className="text-blue-800 leading-relaxed">
                    <strong>صالون الأناقة</strong> كان يعاني من 30% نسبة عدم حضور بدون إلغاء. 
                    بعد استخدام نسق والتذكير التلقائي عبر WhatsApp، انخفضت النسبة إلى 5% فقط، وزادت الإيرادات 25%!
                  </p>
                </div>
              </div>
            )}

            {activeIndustry === "hall" && (
              <div className="space-y-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-3xl">
                    🎊
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">قاعة أفراح ومناسبات</h3>
                    <p className="text-gray-600">كيف يخدمك نسق في إدارة الحجوزات والمدفوعات</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-red-50 rounded-xl p-6 border border-red-100">
                    <h4 className="text-lg font-bold text-red-900 mb-4 flex items-center gap-2">
                      <X className="w-5 h-5" /> المشاكل التي تواجهك
                    </h4>
                    <ul className="space-y-3 text-red-800">
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>حجوزات متضاربة في نفس التاريخ</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>صعوبة تتبع المدفوعات والمبالغ المتبقية</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>عقود ورقية معقدة وسهلة الضياع</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>اتصالات متكررة للتأكيد والمتابعة</span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-green-50 rounded-xl p-6 border border-green-100">
                    <h4 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
                      <Check className="w-5 h-5" /> كيف يحلها نسق
                    </h4>
                    <ul className="space-y-3 text-green-800">
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>تقويم يمنع الحجز المزدوج تلقائياً</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>نظام دفع آمن مع تتبع المبالغ المدفوعة</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>عقود إلكترونية محفوظة في السحابة</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>تذكير تلقائي للعملاء قبل الموعد</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                  <h4 className="text-lg font-bold text-blue-900 mb-3 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" /> مثال عملي
                  </h4>
                  <p className="text-blue-800 leading-relaxed">
                    <strong>قاعة الماسة</strong> كانت تواجه 3-4 حالات حجز مزدوج شهرياً مما يسبب إحراج وخسائر. 
                    بعد استخدام نسق، أصبح التقويم يمنع أي تضارب، وزادت ثقة العملاء والحجوزات 40%!
                  </p>
                </div>
              </div>
            )}

            {activeIndustry === "chalet" && (
              <div className="space-y-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center text-3xl">
                    🏖️
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">شاليه / استراحة</h3>
                    <p className="text-gray-600">كيف يخدمك نسق في إدارة الحجوزات الموسمية</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-red-50 rounded-xl p-6 border border-red-100">
                    <h4 className="text-lg font-bold text-red-900 mb-4 flex items-center gap-2">
                      <X className="w-5 h-5" /> المشاكل التي تواجهك
                    </h4>
                    <ul className="space-y-3 text-red-800">
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>حجوزات متداخلة في المواسم</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>صعوبة إدارة الأسعار حسب الموسم</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>تأخر في استلام المدفوعات</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>عدم معرفة الأيام الشاغرة بسرعة</span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-green-50 rounded-xl p-6 border border-green-100">
                    <h4 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
                      <Check className="w-5 h-5" /> كيف يحلها نسق
                    </h4>
                    <ul className="space-y-3 text-green-800">
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>تقويم سنوي يمنع التداخل</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>تسعير ديناميكي حسب الموسم والعطلات</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>دفع فوري عبر بوابات الدفع الإلكترونية</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>عرض الأيام المتاحة مباشرة للعملاء</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                  <h4 className="text-lg font-bold text-blue-900 mb-3 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" /> مثال عملي
                  </h4>
                  <p className="text-blue-800 leading-relaxed">
                    <strong>شاليهات الواحة</strong> كانت تخسر 20% من الحجوزات بسبب عدم معرفة العملاء بالأيام المتاحة. 
                    بعد استخدام نسق، أصبح التقويم متاحاً مباشرة، وزادت الحجوزات 50% في موسم الصيف!
                  </p>
                </div>
              </div>
            )}

            {activeIndustry === "perfume" && (
              <div className="space-y-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-3xl">
                    🌸
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">عطور ومستحضرات</h3>
                    <p className="text-gray-600">كيف يخدمك نسق في إدارة المبيعات والمخزون</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-red-50 rounded-xl p-6 border border-red-100">
                    <h4 className="text-lg font-bold text-red-900 mb-4 flex items-center gap-2">
                      <X className="w-5 h-5" /> المشاكل التي تواجهك
                    </h4>
                    <ul className="space-y-3 text-red-800">
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>صعوبة تتبع المخزون والكميات</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>طلبات عبر الهاتف وإنستغرام بدون تنظيم</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>فواتير يدوية معقدة</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>عدم معرفة المنتجات الأكثر مبيعاً</span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-green-50 rounded-xl p-6 border border-green-100">
                    <h4 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
                      <Check className="w-5 h-5" /> كيف يحلها نسق
                    </h4>
                    <ul className="space-y-3 text-green-800">
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>نظام مخزون ذكي مع تنبيهات عند النقص</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>متجر إلكتروني متكامل للطلبات المباشرة</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>فواتير إلكترونية تلقائية مع الضريبة</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>تقارير مبيعات تفصيلية لكل منتج</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                  <h4 className="text-lg font-bold text-blue-900 mb-3 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" /> مثال عملي
                  </h4>
                  <p className="text-blue-800 leading-relaxed">
                    <strong>عطور الفخامة</strong> كانت تفقد 15% من المبيعات بسبب نفاذ المنتجات الشهيرة دون علم مسبق. 
                    بعد استخدام نسق وتفعيل التنبيهات، أصبح المخزون منظماً وزادت المبيعات 30%!
                  </p>
                </div>
              </div>
            )}

            {activeIndustry === "dress" && (
              <div className="space-y-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center text-3xl">
                    👗
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">فساتين سهرة / تأجير</h3>
                    <p className="text-gray-600">كيف يخدمك نسق في إدارة التأجير والحجوزات</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-red-50 rounded-xl p-6 border border-red-100">
                    <h4 className="text-lg font-bold text-red-900 mb-4 flex items-center gap-2">
                      <X className="w-5 h-5" /> المشاكل التي تواجهك
                    </h4>
                    <ul className="space-y-3 text-red-800">
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>حجز نفس الفستان لأكثر من عميلة</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>صعوبة تتبع الفساتين المؤجرة والمرتجعة</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>تأخر في استلام المبالغ والتأمينات</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>عدم معرفة الفساتين المتاحة بسرعة</span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-green-50 rounded-xl p-6 border border-green-100">
                    <h4 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
                      <Check className="w-5 h-5" /> كيف يحلها نسق
                    </h4>
                    <ul className="space-y-3 text-green-800">
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>تقويم لكل فستان يمنع الحجز المزدوج</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>نظام تتبع شامل (مؤجر، مرتجع، قيد التنظيف)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>دفع فوري مع احتساب التأمين تلقائياً</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>معرض صور للفساتين المتاحة مع الحجز المباشر</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                  <h4 className="text-lg font-bold text-blue-900 mb-3 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" /> مثال عملي
                  </h4>
                  <p className="text-blue-800 leading-relaxed">
                    <strong>فساتين الأميرات</strong> كانت تواجه 5-6 حالات حجز مزدوج شهرياً مما يسبب إحراج. 
                    بعد استخدام نسق، أصبح كل فستان له تقويم خاص، وانخفضت المشاكل إلى صفر!
                  </p>
                </div>
              </div>
            )}

            {activeIndustry === "photo" && (
              <div className="space-y-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-3xl">
                    📸
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">استوديو تصوير</h3>
                    <p className="text-gray-600">كيف يخدمك نسق في إدارة الجلسات والمواعيد</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-red-50 rounded-xl p-6 border border-red-100">
                    <h4 className="text-lg font-bold text-red-900 mb-4 flex items-center gap-2">
                      <X className="w-5 h-5" /> المشاكل التي تواجهك
                    </h4>
                    <ul className="space-y-3 text-red-800">
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>تضارب مواعيد الجلسات</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>صعوبة تتبع الباقات والخدمات المقدمة</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>تأخر في تسليم الصور والألبومات</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>عدم حضور العملاء بدون إشعار</span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-green-50 rounded-xl p-6 border border-green-100">
                    <h4 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
                      <Check className="w-5 h-5" /> كيف يحلها نسق
                    </h4>
                    <ul className="space-y-3 text-green-800">
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>تقويم ذكي يمنع التضارب تلقائياً</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>نظام باقات متكامل مع تتبع الخدمات</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>تذكير تلقائي بمواعيد التسليم</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>تذكير WhatsApp قبل الموعد بـ 24 ساعة</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                  <h4 className="text-lg font-bold text-blue-900 mb-3 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" /> مثال عملي
                  </h4>
                  <p className="text-blue-800 leading-relaxed">
                    <strong>استوديو النور</strong> كان يعاني من 25% نسبة عدم حضور. 
                    بعد استخدام نسق والتذكير التلقائي، انخفضت النسبة إلى 8%، وزادت الجلسات الشهرية 35%!
                  </p>
                </div>
              </div>
            )}

            {activeIndustry === "sweets" && (
              <div className="space-y-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-3xl">
                    🍰
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">حلويات وكيك</h3>
                    <p className="text-gray-600">كيف يخدمك نسق في إدارة الطلبات والتوصيل</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-red-50 rounded-xl p-6 border border-red-100">
                    <h4 className="text-lg font-bold text-red-900 mb-4 flex items-center gap-2">
                      <X className="w-5 h-5" /> المشاكل التي تواجهك
                    </h4>
                    <ul className="space-y-3 text-red-800">
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>طلبات كثيرة عبر الهاتف ونسيان التفاصيل</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>صعوبة تتبع الطلبات الخاصة (تصاميم مخصصة)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>تضارب في مواعيد التسليم</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>حسابات يدوية معقدة للفواتير</span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-green-50 rounded-xl p-6 border border-green-100">
                    <h4 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
                      <Check className="w-5 h-5" /> كيف يحلها نسق
                    </h4>
                    <ul className="space-y-3 text-green-800">
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>نظام حجز إلكتروني يحفظ كل التفاصيل والصور</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>تتبع حالة كل طلب (قيد التحضير، جاهز، تم التسليم)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>تقويم ذكي لجدولة التسليمات بدون تضارب</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span>فواتير تلقائية مع حساب الضريبة</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                  <h4 className="text-lg font-bold text-blue-900 mb-3 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" /> مثال عملي
                  </h4>
                  <p className="text-blue-800 leading-relaxed">
                    <strong>حلويات السعادة</strong> كانت تستقبل 40+ طلب يومياً عبر الهاتف، مما يسبب نسيان التفاصيل. 
                    بعد استخدام نسق، أصبح العملاء يحجزون مباشرة مع رفع صور التصميم، وزادت الطلبات 45%!
                  </p>
                </div>
              </div>
            )}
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
