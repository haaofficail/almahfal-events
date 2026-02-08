/**
 * الصفحة الرئيسية — منصة محفل®
 * تصميم فاخر احترافي مع أنيميشن متقدم
 */
import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import {
  Calendar, ShoppingBag, BarChart3, ArrowLeft, Star, Shield,
  Users, Sparkles, CheckCircle, Zap, Globe,
  Menu, X,
  CreditCard, MessageSquare, FileText, TrendingUp, Award,
  Layers, Target, Palette, Bell, Lock, Heart, Gift, Clock,
  ListChecks, DollarSign, MapPin, Camera,
  Headphones, ThumbsUp, Package, Settings, BarChart, Lightbulb
} from "lucide-react";

/* ═══ Config ═══ */
const PORTALS = [
  {
    id: "mahfal",
    name: "محفل",
    tagline: "خطّط مناسبتك باحترافية",
    desc: "نظام متكامل لتخطيط وإدارة المناسبات — من الفكرة إلى التنفيذ. ميزانية ذكية، مهام، دعوات إلكترونية، وموقع خاص بمناسبتك.",
    href: "/mahfal",
    logo: "https://files.manuscdn.com/user_upload_by_module/session_file/116034946/CYdhyISqtMSpqjkS.png",
    primaryColor: "var(--mahfal-primary)",
    secondaryColor: "var(--mahfal-primary-light)",
    bgGradient: "from-[var(--mahfal-primary)]/20 via-[var(--mahfal-primary)]/5 to-white",
    features: [
      { icon: Calendar, label: "تخطيط ذكي بالذكاء الاصطناعي" },
      { icon: Target, label: "إدارة المهام والجدول الزمني" },
      { icon: CreditCard, label: "ميزانية ذكية مع تنبيهات" },
      { icon: MessageSquare, label: "دعوات إلكترونية مع RSVP" },
      { icon: Globe, label: "موقع إلكتروني لمناسبتك" },
      { icon: Users, label: "تنسيق تلقائي مع الموردين" },
      { icon: ListChecks, label: "قوائم مهام تفصيلية" },
      { icon: Bell, label: "تذكيرات ذكية" },
      { icon: BarChart, label: "تقارير مفصلة" },
      { icon: Heart, label: "إدارة الضيوف والحضور" },
    ],
  },
  {
    id: "souq",
    name: "سوق",
    tagline: "اكتشف أفضل الخدمات",
    desc: "سوق متكامل لخدمات المناسبات — قاعات، تصوير، ضيافة، ديكور وأكثر. قارن الأسعار، اقرأ التقييمات، واحجز فوراً.",
    href: "/souq",
    logo: "https://files.manuscdn.com/user_upload_by_module/session_file/116034946/AfOXEwNPPoYvuJcM.png",
    primaryColor: "var(--souq-primary)",
    secondaryColor: "var(--souq-primary)",
    bgGradient: "from-[var(--souq-primary)]/20 via-[var(--souq-primary)]/5 to-white",
    features: [
      { icon: ShoppingBag, label: "آلاف الموردين المعتمدين" },
      { icon: Zap, label: "حجز فوري مع تأكيد لحظي" },
      { icon: BarChart3, label: "مقارنة الأسعار والتقييمات" },
      { icon: Award, label: "عروض حصرية وخصومات" },
      { icon: Shield, label: "ضمان جودة الخدمة" },
      { icon: MapPin, label: "بحث حسب الموقع" },
      { icon: Camera, label: "معرض صور احترافي" },
      { icon: ThumbsUp, label: "تقييمات موثوقة" },
      { icon: Headphones, label: "دعم ما بعد الحجز" },
      { icon: Package, label: "باقات متنوعة" },
    ],
  },
  {
    id: "nasaq",
    name: "نسق",
    tagline: "أدر أعمالك باحترافية",
    desc: "لوحة تحكم متكاملة للموردين — حجوزات، فواتير، تقارير مالية، إدارة فريق العمل، وتسويق ذكي. كل شيء في مكان واحد.",
    href: "/nasaq",
    logo: "https://files.manuscdn.com/user_upload_by_module/session_file/116034946/hHLDikuLyAztVMhv.png",
    primaryColor: "var(--color-primary)",
    secondaryColor: "#1E40AF",
    bgGradient: "from-[var(--color-primary)]/20 via-[var(--color-primary)]/5 to-white",
    features: [
      { icon: Layers, label: "لوحة تحكم متكاملة" },
      { icon: Calendar, label: "إدارة الحجوزات والمواعيد" },
      { icon: FileText, label: "فواتير إلكترونية احترافية" },
      { icon: TrendingUp, label: "تقارير مالية مفصّلة" },
      { icon: Lock, label: "إدارة فريق العمل والصلاحيات" },
      { icon: Palette, label: "تسويق ذكي وعروض ترويجية" },
      { icon: BarChart, label: "تحليلات متقدمة" },
      { icon: Globe, label: "تطبيق موبايل" },
      { icon: DollarSign, label: "إدارة المدفوعات" },
      { icon: Settings, label: "إعدادات مخصصة" },
    ],
  },
];

const STATS = [
  { value: 10000, suffix: "+", label: "مستخدم نشط" },
  { value: 5000, suffix: "+", label: "مناسبة نُظّمت" },
  { value: 2500, suffix: "+", label: "مورد معتمد" },
  { value: 98, suffix: "%", label: "رضا العملاء" },
];

/* ═══ Animated Counter ═══ */
function AnimatedCounter({ target, suffix }: { target: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const animated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !animated.current) {
          animated.current = true;
          const duration = 1800;
          const start = performance.now();
          const step = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  useEffect(() => {
    const t = setTimeout(() => { if (!animated.current) setCount(target); }, 3000);
    return () => clearTimeout(t);
  }, [target]);

  const formatted = count >= 1000
    ? `${(count / 1000).toFixed(count >= 10000 ? 0 : 1).replace(/\.0$/, "")}K`
    : count.toLocaleString("ar-SA");

  return (
    <div ref={ref} className="text-4xl md:text-5xl font-bold tabular-nums">
      {formatted}{suffix}
    </div>
  );
}

/* ═══ Portal Card ═══ */
function PortalCard({ portal }: { portal: typeof PORTALS[0] }) {
  return (
    <div 
      className={`
        relative group
        rounded-3xl border-2 p-8 
        transition-all duration-500
        hover:shadow-2xl hover:-translate-y-3
        bg-gradient-to-br ${portal.bgGradient}
        backdrop-blur-sm
      `}
      style={{ 
        borderColor: `${portal.primaryColor}30`,
        boxShadow: `0 10px 40px ${portal.primaryColor}15`
      }}
    >
      {/* Glow effect on hover */}
      <div 
        className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl -z-10"
        style={{ background: `radial-gradient(circle at 50% 0%, ${portal.primaryColor}30, transparent 70%)` }}
      />

      <div className="flex items-center gap-4 mb-6">
        <div 
          className="relative h-16 w-16 rounded-2xl flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
          style={{ 
            background: `linear-gradient(135deg, ${portal.primaryColor}30, ${portal.primaryColor}10)`,
          }}
        >
          <img src={portal.logo} alt={portal.name} className="h-10 w-10 object-contain" />
        </div>
        <div>
          <h3 className="text-2xl font-bold" style={{ color: portal.primaryColor }}>{portal.name}</h3>
          <p className="text-sm text-gray-600">{portal.tagline}</p>
        </div>
      </div>
      
      <p className="text-base text-gray-700 leading-relaxed mb-6">{portal.desc}</p>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
        {portal.features.map((f, i) => (
          <div 
            key={i} 
            className="flex items-center gap-2.5 text-sm text-gray-800 group/item"
            style={{
              animation: `fadeInUp 0.5s ease-out ${i * 0.05}s both`
            }}
          >
            <div 
              className="relative h-8 w-8 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300 group-hover/item:scale-110"
              style={{ 
                background: `linear-gradient(135deg, ${portal.primaryColor}20, ${portal.primaryColor}05)`,
              }}
            >
              <f.icon className="h-4 w-4 transition-transform duration-300 group-hover/item:rotate-12" style={{ color: portal.primaryColor }} />
            </div>
            <span className="font-medium">{f.label}</span>
          </div>
        ))}
      </div>
      
      <Link
        href={portal.href}
        className="
          relative overflow-hidden
          flex items-center justify-center gap-2 
          w-full py-4 text-base font-bold text-white 
          rounded-xl transition-all duration-300
          hover:shadow-2xl transform hover:scale-105
          group/btn
        "
        style={{ 
          background: `linear-gradient(135deg, ${portal.primaryColor} 0%, ${portal.secondaryColor} 100%)`,
          boxShadow: `0 10px 30px ${portal.primaryColor}40`
        }}
      >
        <span className="relative z-10">استكشف {portal.name}</span>
        <ArrowLeft className="h-5 w-5 relative z-10 transition-transform duration-300 group-hover/btn:-translate-x-1" />
        {/* Shine effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700" />
      </Link>
    </div>
  );
}

/* ═══ Main Component ═══ */
export default function MainLanding() {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* ═══ Animations CSS ═══ */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 0.8; }
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        .animate-float-delayed {
          animation: float 3s ease-in-out 1.5s infinite;
        }
      `}</style>

      {/* ═══ Header ═══ */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/95 backdrop-blur-xl border-b border-gray-200 shadow-lg"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <img 
              src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/CYdhyISqtMSpqjkS.png" 
              alt="محفل" 
              className="h-20 md:h-24 w-auto object-contain rounded-xl transition-all duration-300 ease-out group-hover:scale-110 group-hover:brightness-110 cursor-pointer" 
            />
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {PORTALS.map((p) => (
              <Link
                key={p.id}
                href={p.href}
                className="px-4 py-2 text-sm font-semibold text-gray-700 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-all duration-200"
              >
                {p.name}
              </Link>
            ))}
            <Link href="/about" className="px-4 py-2 text-sm font-semibold text-gray-700 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-all duration-200">
              عن المنصة
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <Link 
                href="/mahfal/events" 
                className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-gradient-to-l from-[var(--mahfal-primary)] to-[var(--mahfal-primary-dark)] rounded-xl transition-all duration-300 shadow-lg hover:shadow-2xl hover:scale-105"
              >
                لوحة التحكم
              </Link>
            ) : (
              <>
                <a 
                  href={getLoginUrl()} 
                  className="hidden md:inline-flex px-5 py-2.5 text-sm font-semibold text-gray-700 hover:text-gray-900 transition-colors"
                >
                  تسجيل الدخول
                </a>
                <a 
                  href={getLoginUrl()} 
                  className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-gradient-to-l from-[var(--mahfal-primary)] to-[var(--mahfal-primary-dark)] rounded-xl transition-all duration-300 shadow-lg hover:shadow-2xl hover:scale-105"
                >
                  ابدأ مجاناً
                </a>
              </>
            )}
            <button
              onClick={() => setMobileMenu(!mobileMenu)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-900 transition-colors"
              aria-label="القائمة"
            >
              {mobileMenu ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div className="md:hidden bg-white/98 backdrop-blur-xl border-b border-gray-200">
            <div className="px-4 py-3 space-y-1">
              {PORTALS.map((p) => (
                <Link key={p.id} href={p.href} onClick={() => setMobileMenu(false)} className="block px-4 py-3 text-sm font-semibold text-gray-900 rounded-lg hover:bg-gray-100 transition-colors">
                  {p.name}
                </Link>
              ))}
              <Link href="/about" onClick={() => setMobileMenu(false)} className="block px-4 py-3 text-sm font-semibold text-gray-900 rounded-lg hover:bg-gray-100 transition-colors">
                عن المنصة
              </Link>
              <div className="pt-2 border-t border-gray-200 mt-2">
                {user ? (
                  <Link href="/mahfal/events" onClick={() => setMobileMenu(false)} className="block w-full text-center px-4 py-3 text-sm font-bold text-white bg-gradient-to-l from-[var(--mahfal-primary)] to-[var(--mahfal-primary-dark)] rounded-xl shadow-lg">
                    لوحة التحكم
                  </Link>
                ) : (
                  <>
                    <a href={getLoginUrl()} onClick={() => setMobileMenu(false)} className="block w-full text-center px-4 py-2.5 text-sm font-semibold text-gray-700 mb-2">
                      تسجيل الدخول
                    </a>
                    <a href={getLoginUrl()} onClick={() => setMobileMenu(false)} className="block w-full text-center px-4 py-3 text-sm font-bold text-white bg-gradient-to-l from-[var(--mahfal-primary)] to-[var(--mahfal-primary-dark)] rounded-xl shadow-lg">
                      ابدأ مجاناً
                    </a>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ═══ Hero Section ═══ */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden bg-gradient-to-br from-gray-50 via-white to-gray-50">
        {/* Animated Decorative Elements */}
        <div className="absolute top-20 right-10 w-96 h-96 rounded-full opacity-20 blur-3xl bg-[var(--mahfal-primary)] animate-float" />
        <div className="absolute bottom-20 left-10 w-96 h-96 rounded-full opacity-20 blur-3xl bg-[var(--souq-primary)] animate-float-delayed" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full opacity-10 blur-3xl bg-[var(--color-primary)]" style={{ animation: 'pulse-glow 4s ease-in-out infinite' }} />
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center max-w-4xl mx-auto mb-16">
            <div 
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/80 backdrop-blur-sm border-2 border-gray-200 shadow-lg mb-8 transition-all duration-300 hover:shadow-xl hover:scale-105"
              style={{
                background: 'linear-gradient(135deg, var(--mahfal-primary)/10, var(--souq-primary)/10, var(--color-primary)/10)'
              }}
            >
              <Sparkles className="h-5 w-5 text-[var(--mahfal-primary)] animate-pulse" />
              <span className="text-sm font-bold text-gray-900">
                منصة متكاملة لتنظيم المناسبات وإدارة الأعمال
              </span>
            </div>
            
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-8" style={{ animation: 'fadeInUp 0.8s ease-out' }}>
              <span className="block text-gray-900">كل ما تحتاجه</span>
              <span 
                className="block bg-clip-text text-transparent"
                style={{
                  backgroundImage: 'linear-gradient(135deg, var(--mahfal-primary), var(--souq-primary), var(--color-primary))',
                  backgroundSize: '200% 200%',
                  animation: 'fadeInUp 0.8s ease-out 0.2s both'
                }}
              >
                لمناسبة مثالية
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-700 leading-relaxed mb-12 max-w-3xl mx-auto" style={{ animation: 'fadeInUp 0.8s ease-out 0.4s both' }}>
              ثلاثة أنظمة متكاملة في منصة واحدة: <strong className="text-[var(--mahfal-primary)]">محفل</strong> للتخطيط، 
              <strong className="text-[var(--souq-primary)]"> سوق</strong> للتسوق، و
              <strong className="text-[var(--color-primary)]">نسق</strong> لإدارة الأعمال
            </p>
            
            <div className="flex flex-wrap justify-center gap-4" style={{ animation: 'fadeInUp 0.8s ease-out 0.6s both' }}>
              <Link href="/mahfal">
                <button 
                  className="
                    relative overflow-hidden group
                    px-8 py-4 text-lg font-bold text-white 
                    rounded-xl shadow-2xl
                    transition-all duration-300
                    hover:shadow-3xl hover:scale-105
                  "
                  style={{
                    background: 'linear-gradient(135deg, var(--mahfal-primary), var(--mahfal-primary-dark))',
                    boxShadow: '0 20px 40px var(--mahfal-primary)/30'
                  }}
                >
                  <span className="relative z-10 flex items-center gap-2">
                    <Calendar className="h-6 w-6" />
                    ابدأ التخطيط
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                </button>
              </Link>
              <Link href="/souq">
                <button 
                  className="
                    relative overflow-hidden group
                    px-8 py-4 text-lg font-bold text-white 
                    rounded-xl shadow-2xl
                    transition-all duration-300
                    hover:shadow-3xl hover:scale-105
                  "
                  style={{
                    background: 'linear-gradient(135deg, var(--souq-primary), var(--souq-primary))',
                    boxShadow: '0 20px 40px var(--souq-primary)/30'
                  }}
                >
                  <span className="relative z-10 flex items-center gap-2">
                    <ShoppingBag className="h-6 w-6" />
                    تصفح السوق
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ What Makes Us Special ═══ */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div 
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white/80 backdrop-blur-sm border-2 border-gray-200 shadow-lg mb-6 transition-all duration-300 hover:shadow-xl hover:scale-105"
              style={{
                background: 'linear-gradient(135deg, var(--mahfal-primary)/10, var(--color-primary)/10)'
              }}
            >
              <Star className="h-5 w-5 text-[var(--mahfal-primary)]" />
              <span className="text-sm font-bold text-gray-900">ما يميزنا</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              لماذا <span className="text-[var(--mahfal-primary)]">محفل</span>؟
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              منصة متكاملة تجمع بين التخطيط الذكي، السوق الشامل، وإدارة الأعمال الاحترافية
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: "تكامل تلقائي",
                description: "عند الحجز من سوق، يُربط تلقائياً بمناسبتك في محفل. لا حاجة لإدخال بيانات مكررة.",
                color: "var(--mahfal-primary)"
              },
              {
                icon: Shield,
                title: "موردون موثوقون",
                description: "جميع الموردين معتمدون ومراجعون. تقييمات حقيقية من عملاء سابقين.",
                color: "var(--souq-primary)"
              },
              {
                icon: Target,
                title: "تخطيط ذكي",
                description: "الذكاء الاصطناعي يساعدك في التخطيط، تحديد الميزانية، واقتراح الموردين المناسبين.",
                color: "var(--color-primary)"
              },
              {
                icon: DollarSign,
                title: "شفافية الأسعار",
                description: "قارن الأسعار بسهولة، لا رسوم خفية، وضمان أفضل الأسعار في السوق.",
                color: "#10b981"
              },
              {
                icon: Clock,
                title: "توفير الوقت",
                description: "كل شيء في مكان واحد. لا حاجة للتنقل بين منصات متعددة.",
                color: "var(--mahfal-primary)"
              },
              {
                icon: Headphones,
                title: "دعم متواصل",
                description: "فريق دعم متاح 24/7 لمساعدتك في كل خطوة من رحلتك.",
                color: "#ec4899"
              }
            ].map((item, index) => (
              <div 
                key={index}
                className="
                  relative group
                  p-8 rounded-2xl border-2 
                  transition-all duration-500
                  hover:shadow-2xl hover:-translate-y-3
                  bg-white
                "
                style={{ 
                  borderColor: `${item.color}30`,
                  animation: `fadeInUp 0.5s ease-out ${index * 0.1}s both`
                }}
              >
                {/* Glow effect */}
                <div 
                  className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl -z-10"
                  style={{ background: `radial-gradient(circle at 50% 0%, ${item.color}30, transparent 70%)` }}
                />
                
                <div className="relative">
                  {/* Icon with gradient background */}
                  <div 
                    className="relative h-14 w-14 rounded-2xl flex items-center justify-center mb-6 shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:rotate-6"
                    style={{ 
                      background: `linear-gradient(135deg, ${item.color}30, ${item.color}10)`,
                    }}
                  >
                    <item.icon className="h-7 w-7 transition-transform duration-300 group-hover:scale-110" style={{ color: item.color }} />
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{item.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ Systems Cards ═══ */}
      <section className="py-20 px-4 bg-gradient-to-br from-gray-50 via-white to-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div 
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white/80 backdrop-blur-sm border-2 border-gray-200 shadow-lg mb-6 transition-all duration-300 hover:shadow-xl hover:scale-105"
              style={{
                background: 'linear-gradient(135deg, var(--mahfal-primary)/10, var(--souq-primary)/10, var(--color-primary)/10)'
              }}
            >
              <Layers className="h-5 w-5 text-[var(--mahfal-primary)]" />
              <span className="text-sm font-bold text-gray-900">أنظمتنا الثلاثة</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              اختر النظام المناسب لك
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              ثلاثة أنظمة متكاملة، كل واحد مصمم لتلبية احتياجاتك الخاصة
            </p>
          </div>
          
          <div className="grid lg:grid-cols-3 gap-8">
            {PORTALS.map((portal, index) => (
              <div key={portal.id} style={{ animation: `fadeInUp 0.6s ease-out ${index * 0.2}s both` }}>
                <PortalCard portal={portal} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ How It Works ═══ */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div 
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white/80 backdrop-blur-sm border-2 border-gray-200 shadow-lg mb-6 transition-all duration-300 hover:shadow-xl hover:scale-105"
              style={{
                background: 'linear-gradient(135deg, var(--mahfal-primary)/10, var(--color-primary)/10)'
              }}
            >
              <Lightbulb className="h-5 w-5 text-[var(--mahfal-primary)]" />
              <span className="text-sm font-bold text-gray-900">كيف تعمل المنظومة</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              من <span className="text-[var(--mahfal-primary)]">الفكرة</span> إلى <span className="text-[#10b981]">الاحتفال</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              رحلة سلسة ومتكاملة لتنظيم مناسبتك المثالية
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                step: "1",
                icon: Calendar,
                title: "خطط في محفل",
                description: "ابدأ بإنشاء مناسبتك، حدد التاريخ، الميزانية، والمهام المطلوبة.",
                color: "var(--mahfal-primary)"
              },
              {
                step: "2",
                icon: ShoppingBag,
                title: "تسوق من سوق",
                description: "تصفح آلاف الموردين، قارن الأسعار، واحجز الخدمات التي تحتاجها.",
                color: "var(--souq-primary)"
              },
              {
                step: "3",
                icon: CheckCircle,
                title: "ربط تلقائي",
                description: "كل حجز يُضاف تلقائياً لمناسبتك. تابع التقدم والميزانية في مكان واحد.",
                color: "var(--color-primary)"
              },
              {
                step: "4",
                icon: Heart,
                title: "استمتع بمناسبتك",
                description: "كل شيء منظم ومجهز. استمتع بمناسبتك دون قلق أو نسيان.",
                color: "#10b981"
              }
            ].map((item, index) => (
              <div 
                key={index}
                className="
                  relative group
                  text-center p-8 rounded-2xl border-2 
                  transition-all duration-500
                  hover:shadow-2xl hover:-translate-y-3
                  bg-white
                "
                style={{ 
                  borderColor: `${item.color}30`,
                  animation: `fadeInUp 0.5s ease-out ${index * 0.15}s both`
                }}
              >
                {/* Glow effect */}
                <div 
                  className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl -z-10"
                  style={{ background: `radial-gradient(circle at 50% 0%, ${item.color}30, transparent 70%)` }}
                />
                
                {/* Step number */}
                <div 
                  className="absolute -top-5 left-1/2 -translate-x-1/2 h-12 w-12 rounded-full flex items-center justify-center text-xl font-bold text-white shadow-xl transition-all duration-300 group-hover:scale-110"
                  style={{ backgroundColor: item.color }}
                >
                  {item.step}
                </div>
                
                {/* Icon */}
                <div 
                  className="relative h-16 w-16 rounded-2xl flex items-center justify-center mx-auto mb-6 mt-4 shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:rotate-6"
                  style={{ 
                    background: `linear-gradient(135deg, ${item.color}30, ${item.color}10)`,
                  }}
                >
                  <item.icon className="h-8 w-8" style={{ color: item.color }} />
                </div>
                
                <h3 className="text-xl font-bold text-gray-900 mb-4">{item.title}</h3>
                <p className="text-gray-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ Stats Section ═══ */}
      <section 
        className="relative py-20 px-4 text-white overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, var(--mahfal-primary), var(--mahfal-primary-dark))'
        }}
      >
        {/* Animated background elements */}
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-20 blur-3xl bg-white animate-float" />
        <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full opacity-20 blur-3xl bg-white animate-float-delayed" />
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">محفل بالأرقام</h2>
            <p className="text-xl opacity-90">
              أرقام حقيقية تعكس ثقة مستخدمينا
            </p>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {STATS.map((stat, index) => (
              <div 
                key={index} 
                className="
                  text-center p-10 rounded-3xl 
                  bg-white/10 backdrop-blur-sm 
                  border-2 border-white/20
                  hover:bg-white/20 hover:border-white/30
                  transition-all duration-300 
                  transform hover:scale-105
                  shadow-xl hover:shadow-2xl
                "
                style={{ animation: `fadeInUp 0.5s ease-out ${index * 0.1}s both` }}
              >
                <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                <div className="text-lg font-medium mt-3 opacity-90">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CTA Section ═══ */}
      <section className="py-24 px-4 bg-white">
        <div className="max-w-5xl mx-auto text-center">
          <div 
            className="relative inline-flex h-20 w-20 items-center justify-center rounded-full mb-8 shadow-2xl animate-float"
            style={{
              background: 'linear-gradient(135deg, var(--mahfal-primary), var(--souq-primary), var(--color-primary))'
            }}
          >
            <Sparkles className="h-10 w-10 text-white" />
          </div>
          
          <h2 className="text-5xl md:text-6xl font-bold mb-6 text-gray-900">
            ابدأ رحلتك <span className="text-[var(--mahfal-primary)]">اليوم</span>
          </h2>
          
          <p className="text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
            انضم إلى <strong>آلاف المستخدمين</strong> الذين يثقون بمحفل لتنظيم مناسباتهم وإدارة أعمالهم
          </p>
          
          <div className="flex flex-wrap justify-center gap-6">
            <Link href="/mahfal">
              <button 
                className="
                  relative overflow-hidden group
                  px-12 py-5 text-xl font-bold text-white 
                  rounded-xl shadow-2xl
                  transition-all duration-300
                  hover:shadow-3xl hover:scale-105
                "
                style={{
                  background: 'linear-gradient(135deg, var(--mahfal-primary), var(--mahfal-primary-dark))',
                  boxShadow: '0 20px 40px var(--mahfal-primary)/30'
                }}
              >
                <span className="relative z-10 flex items-center gap-2">
                  <Calendar className="h-7 w-7" />
                  ابدأ التخطيط الآن
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              </button>
            </Link>
            <Link href="/souq">
              <button 
                className="
                  relative overflow-hidden group
                  px-12 py-5 text-xl font-bold text-white 
                  rounded-xl shadow-2xl
                  transition-all duration-300
                  hover:shadow-3xl hover:scale-105
                "
                style={{
                  background: 'linear-gradient(135deg, var(--souq-primary), var(--souq-primary))',
                  boxShadow: '0 20px 40px var(--souq-primary)/30'
                }}
              >
                <span className="relative z-10 flex items-center gap-2">
                  <ShoppingBag className="h-7 w-7" />
                  تصفح السوق
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              </button>
            </Link>
            <Link href="/nasaq">
              <button 
                className="
                  relative overflow-hidden group
                  px-12 py-5 text-xl font-bold text-white 
                  rounded-xl shadow-2xl
                  transition-all duration-300
                  hover:shadow-3xl hover:scale-105
                "
                style={{
                  background: 'linear-gradient(135deg, var(--color-primary), #1E40AF)',
                  boxShadow: '0 20px 40px var(--color-primary)/30'
                }}
              >
                <span className="relative z-10 flex items-center gap-2">
                  <BarChart3 className="h-7 w-7" />
                  انضم كمورد
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══ Footer ═══ */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            {/* About */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <img src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/CYdhyISqtMSpqjkS.png" alt="محفل" className="h-10 w-10 rounded-xl" />
                <span className="text-xl font-bold">محفل<sup className="text-xs">®</sup></span>
              </div>
              <p className="text-gray-400 leading-relaxed">
                منصة متكاملة لتنظيم المناسبات وإدارة الأعمال في المملكة العربية السعودية
              </p>
            </div>
            
            {/* Systems */}
            <div>
              <h4 className="text-lg font-bold mb-4">أنظمتنا</h4>
              <ul className="space-y-2">
                {PORTALS.map((p) => (
                  <li key={p.id}>
                    <Link href={p.href} className="text-gray-400 hover:text-white transition-colors">
                      {p.name} - {p.tagline}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Quick Links */}
            <div>
              <h4 className="text-lg font-bold mb-4">روابط سريعة</h4>
              <ul className="space-y-2">
                <li><Link href="/about" className="text-gray-400 hover:text-white transition-colors">عن المنصة</Link></li>
                <li><Link href="/terms" className="text-gray-400 hover:text-white transition-colors">الشروط والأحكام</Link></li>
                <li><a href={getLoginUrl()} className="text-gray-400 hover:text-white transition-colors">تسجيل الدخول</a></li>
              </ul>
            </div>
            
            {/* Contact */}
            <div>
              <h4 className="text-lg font-bold mb-4">تواصل معنا</h4>
              <ul className="space-y-2 text-gray-400">
                <li>info@mahfal.sa</li>
                <li>+966 50 123 4567</li>
                <li>الرياض، المملكة العربية السعودية</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>© {new Date().getFullYear()} محفل. جميع الحقوق محفوظة.</p>
            <p className="mt-2 text-sm">
              مدعوم بنظام <Link href="/nasaq" className="text-[var(--color-primary)] hover:text-[#1E40AF] font-semibold transition-colors">نسق®</Link>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
