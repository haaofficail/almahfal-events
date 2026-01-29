import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  Building2, 
  Calendar, 
  ChartBar, 
  CheckCircle2, 
  Clock, 
  CreditCard, 
  Globe, 
  Headphones, 
  LayoutDashboard, 
  MessageSquare, 
  Phone, 
  Rocket, 
  Shield, 
  Star, 
  TrendingUp, 
  Users, 
  Zap,
  ArrowLeft,
  Play,
  Award,
  Target,
  Sparkles,
  BadgeCheck,
  CircleDollarSign,
  Bell,
  FileText,
  Settings,
  BarChart3,
  Wallet,
  UserPlus,
  Store,
  CalendarCheck,
  HandshakeIcon,
  ChevronLeft,
  ChevronRight,
  Quote
} from "lucide-react";
import { cn } from "@/lib/utils";

// إحصائيات المنصة
const platformStats = [
  { label: "مورد مسجل", value: "500+", icon: Building2 },
  { label: "حجز مكتمل", value: "10,000+", icon: CalendarCheck },
  { label: "قيمة المعاملات", value: "5M+ ر.س", icon: CircleDollarSign },
  { label: "نسبة الرضا", value: "98%", icon: Star },
];

// مميزات المنصة
const features = [
  {
    icon: LayoutDashboard,
    title: "لوحة تحكم متكاملة",
    description: "إدارة كاملة لمنشأتك وخدماتك وحجوزاتك من مكان واحد بتصميم سهل وبديهي",
    color: "bg-blue-500/10 text-blue-600"
  },
  {
    icon: Calendar,
    title: "نظام حجوزات ذكي",
    description: "استقبل الحجوزات تلقائياً مع منع التضارب وإدارة التواريخ بكفاءة عالية",
    color: "bg-green-500/10 text-green-600"
  },
  {
    icon: CreditCard,
    title: "مدفوعات آمنة",
    description: "نظام دفع متكامل مع بوابات دفع موثوقة وتحويل سريع للأرباح",
    color: "bg-purple-500/10 text-purple-600"
  },
  {
    icon: ChartBar,
    title: "تقارير وإحصائيات",
    description: "تحليلات تفصيلية لأداء منشأتك وتقارير مالية شاملة",
    color: "bg-orange-500/10 text-orange-600"
  },
  {
    icon: Globe,
    title: "تسويق وظهور",
    description: "اعرض خدماتك في سوق محفل واحصل على عملاء جدد باستمرار",
    color: "bg-pink-500/10 text-pink-600"
  },
  {
    icon: Users,
    title: "إدارة مقدمي الخدمة",
    description: "أضف فريقك وحدد جداول عملهم وتابع أداءهم بسهولة",
    color: "bg-cyan-500/10 text-cyan-600"
  },
  {
    icon: Bell,
    title: "تنبيهات ذكية",
    description: "إشعارات فورية للحجوزات الجديدة والتذكيرات والتحديثات المهمة",
    color: "bg-yellow-500/10 text-yellow-600"
  },
  {
    icon: Headphones,
    title: "دعم فني متواصل",
    description: "فريق دعم متخصص جاهز لمساعدتك على مدار الساعة",
    color: "bg-red-500/10 text-red-600"
  },
];

// خطوات العمل
const howItWorks = [
  {
    step: 1,
    title: "سجّل منشأتك",
    description: "أنشئ حسابك وأضف معلومات منشأتك الأساسية في دقائق معدودة",
    icon: UserPlus,
  },
  {
    step: 2,
    title: "أضف خدماتك",
    description: "حدد خدماتك وأسعارك وأوقات التوفر مع صور جذابة",
    icon: Store,
  },
  {
    step: 3,
    title: "استقبل الحجوزات",
    description: "ابدأ باستقبال طلبات الحجز من العملاء وقم بتأكيدها",
    icon: CalendarCheck,
  },
  {
    step: 4,
    title: "نمِّ أعمالك",
    description: "تابع أداءك واستفد من أدوات التسويق لزيادة عملائك",
    icon: TrendingUp,
  },
];

// الباقات
const pricingPlans = [
  {
    id: "basic",
    name: "الباقة الأساسية",
    description: "مثالية للبدء واستكشاف المنصة",
    price: "0",
    period: "مجاناً",
    popular: false,
    features: [
      { text: "منشأة واحدة", included: true },
      { text: "3 خدمات كحد أقصى", included: true },
      { text: "لوحة تحكم أساسية", included: true },
      { text: "استقبال الحجوزات", included: true },
      { text: "الظهور في السوق", included: false },
      { text: "التقارير المتقدمة", included: false },
      { text: "مقدمي خدمة متعددين", included: false },
      { text: "الدعم الفني المتقدم", included: false },
    ],
    cta: "ابدأ مجاناً",
    ctaVariant: "outline" as const,
  },
  {
    id: "professional",
    name: "الباقة الاحترافية",
    description: "للمنشآت التي تريد النمو والتوسع",
    price: "199",
    period: "شهرياً",
    popular: true,
    features: [
      { text: "منشأة واحدة", included: true },
      { text: "خدمات غير محدودة", included: true },
      { text: "لوحة تحكم متكاملة", included: true },
      { text: "استقبال الحجوزات", included: true },
      { text: "الظهور في السوق", included: true },
      { text: "التقارير المتقدمة", included: true },
      { text: "حتى 5 مقدمي خدمة", included: true },
      { text: "الدعم الفني المتقدم", included: false },
    ],
    cta: "اشترك الآن",
    ctaVariant: "default" as const,
  },
  {
    id: "enterprise",
    name: "الباقة المميزة",
    description: "للمنشآت الكبيرة والمتعددة الفروع",
    price: "499",
    period: "شهرياً",
    popular: false,
    features: [
      { text: "منشآت متعددة", included: true },
      { text: "خدمات غير محدودة", included: true },
      { text: "لوحة تحكم متكاملة", included: true },
      { text: "استقبال الحجوزات", included: true },
      { text: "الظهور المميز في السوق", included: true },
      { text: "تقارير وتحليلات متقدمة", included: true },
      { text: "مقدمي خدمة غير محدودين", included: true },
      { text: "دعم فني VIP على مدار الساعة", included: true },
    ],
    cta: "تواصل معنا",
    ctaVariant: "outline" as const,
  },
];

// شهادات العملاء
const testimonials = [
  {
    name: "محمد الشمري",
    role: "مالك قاعة الماسة للاحتفالات",
    content: "منصة محفل غيرت طريقة إدارتي للحجوزات بشكل كامل. أصبح كل شيء منظم وواضح، وزادت حجوزاتي بنسبة 40% خلال 3 أشهر فقط!",
    rating: 5,
    image: null,
  },
  {
    name: "سارة العتيبي",
    role: "مديرة شركة تنظيم حفلات",
    content: "أفضل قرار اتخذته هو الانضمام لمحفل. النظام سهل جداً والدعم الفني ممتاز. أنصح كل مقدم خدمة بالتسجيل.",
    rating: 5,
    image: null,
  },
  {
    name: "عبدالله القحطاني",
    role: "صاحب استوديو تصوير",
    content: "لوحة التحكم شاملة ومريحة، والتقارير تساعدني على فهم أداء عملي بشكل أفضل. شكراً محفل!",
    rating: 5,
    image: null,
  },
];

// الأسئلة الشائعة
const faqs = [
  {
    question: "كيف أسجل كمورد في منصة محفل؟",
    answer: "التسجيل سهل وسريع! اضغط على زر 'سجل الآن' واملأ بيانات منشأتك الأساسية. يمكنك البدء بالباقة المجانية لاستكشاف المنصة، ثم الترقية لاحقاً حسب احتياجاتك."
  },
  {
    question: "ما هي نسبة العمولة على الحجوزات؟",
    answer: "نسبة العمولة تعتمد على الباقة المختارة. الباقة الأساسية المجانية تتضمن عمولة 10% على كل حجز، بينما الباقات المدفوعة تتمتع بعمولات أقل تصل إلى 3% فقط."
  },
  {
    question: "كيف أستلم أرباحي من الحجوزات؟",
    answer: "يتم تحويل أرباحك تلقائياً إلى حسابك البنكي المسجل. التحويلات تتم أسبوعياً للباقة الأساسية، وفورياً للباقات المدفوعة بعد إتمام كل حجز."
  },
  {
    question: "هل يمكنني إلغاء اشتراكي في أي وقت؟",
    answer: "نعم، يمكنك إلغاء اشتراكك في أي وقت دون أي رسوم إضافية. ستستمر في الوصول للمنصة حتى نهاية فترة الاشتراك الحالية."
  },
  {
    question: "هل بياناتي وبيانات عملائي آمنة؟",
    answer: "نعم، نستخدم أحدث تقنيات التشفير والحماية لضمان أمان جميع البيانات. المنصة متوافقة مع معايير الأمان العالمية ونظام حماية البيانات."
  },
  {
    question: "هل يمكنني إضافة أكثر من منشأة؟",
    answer: "نعم، في الباقة المميزة يمكنك إضافة منشآت متعددة وإدارتها جميعاً من لوحة تحكم واحدة. مثالية للشركات التي لديها فروع متعددة."
  },
];

export default function VendorLanding() {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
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
  const [registrationSuccess, setRegistrationSuccess] = useState<{ id: number } | null>(null);
  
  // Mutation للتسجيل
  const registerMutation = trpc.vendorRegistration.register.useMutation({
    onSuccess: (data) => {
      setRegistrationSuccess({ id: data.registrationId });
      toast({
        title: "تم استلام طلبك بنجاح! 🎉",
        description: `رقم الطلب: #${data.registrationId}. سنتواصل معك قريباً.`,
      });
      // إعادة تعيين النموذج
      setFormData({
        businessName: "",
        businessType: "",
        city: "",
        ownerName: "",
        phone: "",
        email: "",
        termsAccepted: false,
      });
      setSelectedPlan(null);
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
    
    // التحقق من الحقول المطلوبة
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
    
    // التحقق من رقم الجوال
    if (!/^05\d{8}$/.test(formData.phone)) {
      toast({
        title: "رقم الجوال غير صحيح",
        description: "يجب أن يبدأ بـ 05 ويتكون من 10 أرقام",
        variant: "destructive",
      });
      return;
    }
    
    // إرسال الطلب
    registerMutation.mutate({
      businessName: formData.businessName,
      businessType: formData.businessType as "halls" | "catering" | "photography" | "decoration" | "entertainment" | "other",
      city: formData.city,
      ownerName: formData.ownerName,
      phone: formData.phone,
      email: formData.email,
      selectedPlan: (selectedPlan as "basic" | "professional" | "premium") || "basic",
    });
  };

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <div className="min-h-screen bg-white" dir="rtl">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <div className="w-10 h-10 bg-gradient-to-br from-[#7c1d3e] to-[#a02d54] rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-xl">م</span>
                </div>
                <span className="text-xl font-bold text-[#7c1d3e]">محفل</span>
              </div>
            </Link>
            
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-gray-600 hover:text-[#7c1d3e] transition-colors">المميزات</a>
              <a href="#how-it-works" className="text-gray-600 hover:text-[#7c1d3e] transition-colors">كيف يعمل</a>
              <a href="#pricing" className="text-gray-600 hover:text-[#7c1d3e] transition-colors">الباقات</a>
              <a href="#faq" className="text-gray-600 hover:text-[#7c1d3e] transition-colors">الأسئلة الشائعة</a>
            </div>

            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost" className="text-[#7c1d3e]">
                  تسجيل الدخول
                </Button>
              </Link>
              <a href="#register">
                <Button className="bg-[#7c1d3e] hover:bg-[#5c1630] text-white">
                  سجّل الآن
                </Button>
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 bg-gradient-to-b from-[#fdf8f9] to-white overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <Badge className="bg-[#7c1d3e]/10 text-[#7c1d3e] hover:bg-[#7c1d3e]/20 px-4 py-2">
                <Sparkles className="w-4 h-4 ml-2" />
                المنصة الأولى لإدارة الحجوزات والمناسبات
              </Badge>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                انضم لمنصة{" "}
                <span className="text-[#7c1d3e]">محفل</span>
                <br />
                ونمِّ أعمالك
              </h1>
              
              <p className="text-xl text-gray-600 leading-relaxed">
                منصة متكاملة لإدارة منشأتك وحجوزاتك بكفاءة عالية. 
                استقبل الحجوزات، تابع أداءك، وزد عملاءك مع أدوات تسويق متقدمة.
              </p>

              <div className="flex flex-wrap gap-4">
                <a href="#register">
                  <Button size="lg" className="bg-[#7c1d3e] hover:bg-[#5c1630] text-white text-lg px-8 h-14">
                    <Rocket className="w-5 h-5 ml-2" />
                    ابدأ الآن مجاناً
                  </Button>
                </a>
                <Button size="lg" variant="outline" className="border-[#7c1d3e] text-[#7c1d3e] hover:bg-[#7c1d3e]/5 text-lg px-8 h-14">
                  <Play className="w-5 h-5 ml-2" />
                  شاهد الفيديو التعريفي
                </Button>
              </div>

              {/* Trust badges */}
              <div className="flex items-center gap-6 pt-4">
                <div className="flex items-center gap-2 text-gray-500">
                  <Shield className="w-5 h-5 text-green-500" />
                  <span className="text-sm">آمن 100%</span>
                </div>
                <div className="flex items-center gap-2 text-gray-500">
                  <BadgeCheck className="w-5 h-5 text-blue-500" />
                  <span className="text-sm">موثوق</span>
                </div>
                <div className="flex items-center gap-2 text-gray-500">
                  <Headphones className="w-5 h-5 text-purple-500" />
                  <span className="text-sm">دعم 24/7</span>
                </div>
              </div>
            </div>

            {/* Hero Image/Illustration */}
            <div className="relative hidden lg:block">
              <div className="absolute inset-0 bg-gradient-to-br from-[#7c1d3e]/20 to-[#7c1d3e]/5 rounded-3xl transform rotate-3"></div>
              <div className="relative bg-white rounded-3xl shadow-2xl p-8 transform -rotate-3 hover:rotate-0 transition-transform duration-500">
                <div className="space-y-6">
                  {/* Mock Dashboard Preview */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-[#7c1d3e]/10 rounded-xl flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-[#7c1d3e]" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">قاعة الماسة</p>
                        <p className="text-sm text-gray-500">لوحة التحكم</p>
                      </div>
                    </div>
                    <Badge className="bg-green-100 text-green-700">نشط</Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-blue-50 rounded-xl p-4">
                      <p className="text-sm text-blue-600 mb-1">حجوزات اليوم</p>
                      <p className="text-2xl font-bold text-blue-700">12</p>
                    </div>
                    <div className="bg-green-50 rounded-xl p-4">
                      <p className="text-sm text-green-600 mb-1">الإيرادات</p>
                      <p className="text-2xl font-bold text-green-700">45K</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#7c1d3e]/10 rounded-full flex items-center justify-center">
                          <Calendar className="w-4 h-4 text-[#7c1d3e]" />
                        </div>
                        <span className="text-sm text-gray-700">حجز جديد - عرس الخالدي</span>
                      </div>
                      <Badge variant="outline" className="text-green-600 border-green-200">جديد</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                          <CreditCard className="w-4 h-4 text-green-600" />
                        </div>
                        <span className="text-sm text-gray-700">دفعة مستلمة - 15,000 ر.س</span>
                      </div>
                      <Badge variant="outline" className="text-blue-600 border-blue-200">مكتمل</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-[#7c1d3e]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {platformStats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="w-8 h-8 text-white" />
                </div>
                <p className="text-3xl md:text-4xl font-bold text-white mb-2">{stat.value}</p>
                <p className="text-white/80">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="bg-[#7c1d3e]/10 text-[#7c1d3e] mb-4">المميزات</Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              كل ما تحتاجه لإدارة منشأتك
            </h2>
            <p className="text-xl text-gray-600">
              أدوات متكاملة صُممت خصيصاً لمساعدتك على إدارة أعمالك بكفاءة وتنمية عملائك
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-white group">
                <CardContent className="p-6">
                  <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110", feature.color)}>
                    <feature.icon className="w-7 h-7" />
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
      <section id="how-it-works" className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="bg-[#7c1d3e]/10 text-[#7c1d3e] mb-4">كيف يعمل</Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              ابدأ في 4 خطوات بسيطة
            </h2>
            <p className="text-xl text-gray-600">
              انضم لمنصة محفل وابدأ باستقبال الحجوزات في دقائق معدودة
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {howItWorks.map((step, index) => (
              <div key={index} className="relative">
                {/* Connector Line */}
                {index < howItWorks.length - 1 && (
                  <div className="hidden md:block absolute top-12 left-0 w-full h-0.5 bg-gradient-to-l from-[#7c1d3e]/20 to-[#7c1d3e]" style={{ transform: 'translateX(-50%)' }}></div>
                )}
                
                <div className="text-center relative z-10">
                  <div className="w-24 h-24 bg-gradient-to-br from-[#7c1d3e] to-[#a02d54] rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-[#7c1d3e]/30">
                    <step.icon className="w-10 h-10 text-white" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md border-2 border-[#7c1d3e]">
                    <span className="text-[#7c1d3e] font-bold">{step.step}</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-gray-600">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="bg-[#7c1d3e]/10 text-[#7c1d3e] mb-4">الباقات والأسعار</Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              اختر الباقة المناسبة لك
            </h2>
            <p className="text-xl text-gray-600">
              باقات مرنة تناسب جميع أحجام المنشآت، ابدأ مجاناً وترقَّ حسب نموك
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {pricingPlans.map((plan) => (
              <Card 
                key={plan.id} 
                className={cn(
                  "relative border-2 transition-all hover:shadow-xl",
                  plan.popular 
                    ? "border-[#7c1d3e] shadow-lg shadow-[#7c1d3e]/10 scale-105" 
                    : "border-gray-200 hover:border-[#7c1d3e]/50"
                )}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-[#7c1d3e] text-white px-4 py-1">
                      <Star className="w-4 h-4 ml-1" />
                      الأكثر طلباً
                    </Badge>
                  </div>
                )}
                
                <CardHeader className="text-center pb-2">
                  <CardTitle className="text-2xl font-bold text-gray-900">{plan.name}</CardTitle>
                  <CardDescription className="text-gray-600">{plan.description}</CardDescription>
                </CardHeader>
                
                <CardContent className="text-center">
                  <div className="mb-6">
                    <span className="text-5xl font-bold text-[#7c1d3e]">{plan.price}</span>
                    <span className="text-gray-500 mr-2">ر.س / {plan.period}</span>
                  </div>
                  
                  <ul className="space-y-3 text-right mb-6">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-3">
                        {feature.included ? (
                          <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-gray-300 flex-shrink-0" />
                        )}
                        <span className={feature.included ? "text-gray-700" : "text-gray-400"}>
                          {feature.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                
                <CardFooter>
                  <a href="#register" className="w-full">
                    <Button 
                      className={cn(
                        "w-full h-12 text-lg",
                        plan.popular 
                          ? "bg-[#7c1d3e] hover:bg-[#5c1630] text-white" 
                          : "border-[#7c1d3e] text-[#7c1d3e] hover:bg-[#7c1d3e]/5"
                      )}
                      variant={plan.ctaVariant}
                      onClick={() => setSelectedPlan(plan.id)}
                    >
                      {plan.cta}
                    </Button>
                  </a>
                </CardFooter>
              </Card>
            ))}
          </div>

          <p className="text-center text-gray-500 mt-8">
            جميع الأسعار لا تشمل ضريبة القيمة المضافة (15%)
          </p>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 bg-[#7c1d3e]">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="bg-white/10 text-white mb-4">آراء عملائنا</Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              ماذا يقول موردونا عنا
            </h2>
            <p className="text-xl text-white/80">
              انضم لمئات الموردين الذين يثقون بمنصة محفل
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="relative">
              <Card className="bg-white/10 backdrop-blur border-white/20">
                <CardContent className="p-8 md:p-12">
                  <Quote className="w-12 h-12 text-white/30 mb-6" />
                  <p className="text-xl md:text-2xl text-white leading-relaxed mb-8">
                    {testimonials[currentTestimonial].content}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
                        <span className="text-white text-xl font-bold">
                          {testimonials[currentTestimonial].name.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="text-white font-semibold">{testimonials[currentTestimonial].name}</p>
                        <p className="text-white/70 text-sm">{testimonials[currentTestimonial].role}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(testimonials[currentTestimonial].rating)].map((_, i) => (
                        <Star key={i} className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Navigation Buttons */}
              <div className="flex justify-center gap-4 mt-8">
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                  onClick={prevTestimonial}
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
                <div className="flex items-center gap-2">
                  {testimonials.map((_, index) => (
                    <button
                      key={index}
                      className={cn(
                        "w-2 h-2 rounded-full transition-all",
                        index === currentTestimonial ? "bg-white w-6" : "bg-white/30"
                      )}
                      onClick={() => setCurrentTestimonial(index)}
                    />
                  ))}
                </div>
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                  onClick={nextTestimonial}
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge className="bg-[#7c1d3e]/10 text-[#7c1d3e] mb-4">الأسئلة الشائعة</Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              هل لديك استفسار؟
            </h2>
            <p className="text-xl text-gray-600">
              إليك إجابات لأكثر الأسئلة شيوعاً
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="space-y-4">
              {faqs.map((faq, index) => (
                <AccordionItem 
                  key={index} 
                  value={`item-${index}`}
                  className="border border-gray-200 rounded-xl px-6 data-[state=open]:border-[#7c1d3e]/30 data-[state=open]:bg-[#7c1d3e]/5"
                >
                  <AccordionTrigger className="text-right text-lg font-semibold text-gray-900 hover:text-[#7c1d3e] hover:no-underline py-6">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-600 text-base leading-relaxed pb-6">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* Registration Section */}
      <section id="register" className="py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <Badge className="bg-[#7c1d3e]/10 text-[#7c1d3e] mb-4">سجّل الآن</Badge>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                ابدأ رحلتك مع محفل
              </h2>
              <p className="text-xl text-gray-600">
                سجّل منشأتك الآن وانضم لأكبر منصة لإدارة الحجوزات والمناسبات
              </p>
            </div>

            <Card className="border-0 shadow-2xl">
              <CardContent className="p-8 md:p-12">
                {registrationSuccess ? (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CheckCircle2 className="w-10 h-10 text-green-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">تم استلام طلبك بنجاح!</h3>
                    <p className="text-gray-600 mb-2">رقم الطلب: <span className="font-bold text-[#7c1d3e]">#{registrationSuccess.id}</span></p>
                    <p className="text-gray-600 mb-8">سنتواصل معك خلال 24 ساعة لإكمال إجراءات التسجيل</p>
                    <div className="flex gap-4 justify-center">
                      <Button 
                        onClick={() => setRegistrationSuccess(null)}
                        variant="outline"
                        className="border-[#7c1d3e] text-[#7c1d3e]"
                      >
                        تسجيل منشأة أخرى
                      </Button>
                      <Link href="/">
                        <Button className="bg-[#7c1d3e] hover:bg-[#5c1630]">
                          العودة للرئيسية
                        </Button>
                      </Link>
                    </div>
                  </div>
                ) : (
                <form className="space-y-6" onSubmit={handleSubmit}>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="businessName" className="text-gray-700 font-medium">اسم المنشأة *</Label>
                      <Input 
                        id="businessName" 
                        placeholder="مثال: قاعة الماسة للاحتفالات"
                        className="h-12 border-gray-300 focus:border-[#7c1d3e] focus:ring-[#7c1d3e]"
                        value={formData.businessName}
                        onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                        disabled={registerMutation.isPending}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="businessType" className="text-gray-700 font-medium">نوع النشاط *</Label>
                      <select 
                        id="businessType"
                        className="w-full h-12 px-4 border border-gray-300 rounded-md focus:border-[#7c1d3e] focus:ring-[#7c1d3e] bg-white"
                        value={formData.businessType}
                        onChange={(e) => setFormData({ ...formData, businessType: e.target.value as any })}
                        disabled={registerMutation.isPending}
                      >
                        <option value="">اختر نوع النشاط</option>
                        <option value="halls">قاعات ومناسبات</option>
                        <option value="catering">ضيافة وتموين</option>
                        <option value="photography">تصوير وفيديو</option>
                        <option value="decoration">ديكور وتنسيق</option>
                        <option value="entertainment">ترفيه وفعاليات</option>
                        <option value="other">أخرى</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="ownerName" className="text-gray-700 font-medium">اسم المسؤول *</Label>
                      <Input 
                        id="ownerName" 
                        placeholder="الاسم الكامل"
                        className="h-12 border-gray-300 focus:border-[#7c1d3e] focus:ring-[#7c1d3e]"
                        value={formData.ownerName}
                        onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                        disabled={registerMutation.isPending}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-gray-700 font-medium">رقم الجوال *</Label>
                      <Input 
                        id="phone" 
                        placeholder="05xxxxxxxx"
                        className="h-12 border-gray-300 focus:border-[#7c1d3e] focus:ring-[#7c1d3e]"
                        dir="ltr"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        disabled={registerMutation.isPending}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-gray-700 font-medium">البريد الإلكتروني *</Label>
                    <Input 
                      id="email" 
                      type="email"
                      placeholder="example@domain.com"
                      className="h-12 border-gray-300 focus:border-[#7c1d3e] focus:ring-[#7c1d3e]"
                      dir="ltr"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      disabled={registerMutation.isPending}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="city" className="text-gray-700 font-medium">المدينة *</Label>
                    <select 
                      id="city"
                      className="w-full h-12 px-4 border border-gray-300 rounded-md focus:border-[#7c1d3e] focus:ring-[#7c1d3e] bg-white"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      disabled={registerMutation.isPending}
                    >
                      <option value="">اختر المدينة</option>
                      <option value="riyadh">الرياض</option>
                      <option value="jeddah">جدة</option>
                      <option value="makkah">مكة المكرمة</option>
                      <option value="madinah">المدينة المنورة</option>
                      <option value="dammam">الدمام</option>
                      <option value="khobar">الخبر</option>
                      <option value="other">أخرى</option>
                    </select>
                  </div>

                  <div className="space-y-4 pt-4">
                    <Label className="text-gray-700 font-medium">اختر الباقة المناسبة</Label>
                    <div className="grid md:grid-cols-3 gap-4">
                      {pricingPlans.map((plan) => (
                        <button
                          key={plan.id}
                          type="button"
                          onClick={() => setSelectedPlan(plan.id)}
                          className={cn(
                            "p-4 border-2 rounded-xl text-center transition-all",
                            selectedPlan === plan.id
                              ? "border-[#7c1d3e] bg-[#7c1d3e]/5"
                              : "border-gray-200 hover:border-[#7c1d3e]/50"
                          )}
                        >
                          <p className="font-semibold text-gray-900">{plan.name}</p>
                          <p className="text-[#7c1d3e] font-bold mt-1">
                            {plan.price === "0" ? "مجاناً" : `${plan.price} ر.س/شهر`}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-start gap-3 pt-4">
                    <input 
                      type="checkbox" 
                      id="terms" 
                      className="mt-1 w-5 h-5 text-[#7c1d3e] border-gray-300 rounded focus:ring-[#7c1d3e]"
                      checked={formData.termsAccepted}
                      onChange={(e) => setFormData({ ...formData, termsAccepted: e.target.checked })}
                      disabled={registerMutation.isPending}
                    />
                    <label htmlFor="terms" className="text-gray-600 text-sm">
                      أوافق على{" "}
                      <a href="#" className="text-[#7c1d3e] hover:underline">الشروط والأحكام</a>
                      {" "}و{" "}
                      <a href="#" className="text-[#7c1d3e] hover:underline">سياسة الخصوصية</a>
                    </label>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-14 text-lg bg-[#7c1d3e] hover:bg-[#5c1630] text-white"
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
                        سجّل منشأتك الآن
                      </>
                    )}
                  </Button>

                  <p className="text-center text-gray-500 text-sm">
                    لديك حساب بالفعل؟{" "}
                    <Link href="/login" className="text-[#7c1d3e] hover:underline font-medium">
                      تسجيل الدخول
                    </Link>
                  </p>
                </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-[#7c1d3e] to-[#a02d54]">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            جاهز للانطلاق؟
          </h2>
          <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
            انضم لآلاف الموردين الذين يثقون بمنصة محفل لإدارة أعمالهم وتنمية عملائهم
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="#register">
              <Button size="lg" className="bg-white text-[#7c1d3e] hover:bg-gray-100 text-lg px-8 h-14">
                <Rocket className="w-5 h-5 ml-2" />
                ابدأ الآن مجاناً
              </Button>
            </a>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 text-lg px-8 h-14">
              <Phone className="w-5 h-5 ml-2" />
              تواصل معنا
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-12">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-[#7c1d3e] to-[#a02d54] rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-xl">م</span>
                </div>
                <span className="text-xl font-bold">محفل</span>
              </div>
              <p className="text-gray-400 leading-relaxed">
                المنصة الأولى لإدارة الحجوزات والمناسبات في المملكة العربية السعودية
              </p>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-4">روابط سريعة</h4>
              <ul className="space-y-3">
                <li><a href="#features" className="text-gray-400 hover:text-white transition-colors">المميزات</a></li>
                <li><a href="#pricing" className="text-gray-400 hover:text-white transition-colors">الباقات</a></li>
                <li><a href="#faq" className="text-gray-400 hover:text-white transition-colors">الأسئلة الشائعة</a></li>
                <li><Link href="/login" className="text-gray-400 hover:text-white transition-colors">تسجيل الدخول</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-4">الدعم</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">مركز المساعدة</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">تواصل معنا</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">الشروط والأحكام</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">سياسة الخصوصية</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-4">تواصل معنا</h4>
              <ul className="space-y-3">
                <li className="flex items-center gap-2 text-gray-400">
                  <Phone className="w-5 h-5" />
                  <span dir="ltr">+966 50 000 0000</span>
                </li>
                <li className="flex items-center gap-2 text-gray-400">
                  <MessageSquare className="w-5 h-5" />
                  <span>support@mahfal.sa</span>
                </li>
              </ul>
              <div className="flex gap-4 mt-6">
                <a href="#" className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg>
                </a>
                <a href="#" className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                </a>
                <a href="#" className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p>© 2026 محفل. جميع الحقوق محفوظة.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
