/**
 * الصفحة الرئيسية — منصة محفل®
 * تصميم فاخر احترافي عالمي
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
  Layers, Target, Palette, Lock, Heart, Clock,
  DollarSign, MapPin,
  Headphones, BarChart, Lightbulb,
  ArrowUpRight
} from "lucide-react";

/* ═══ Portal Config ═══ */
const PORTALS = [
  {
    id: "mahfal",
    name: "محفل",
    tagline: "خطّط مناسبتك باحترافية",
    desc: "نظام متكامل لتخطيط وإدارة المناسبات — من الفكرة إلى التنفيذ. ميزانية ذكية، مهام، دعوات إلكترونية، وموقع خاص بمناسبتك.",
    href: "/mahfal",
    logo: "https://files.manuscdn.com/user_upload_by_module/session_file/116034946/CYdhyISqtMSpqjkS.png",
    gradient: "linear-gradient(135deg, var(--mahfal-primary), var(--mahfal-primary-light))",
    lightBg: "linear-gradient(135deg, var(--mahfal-primary)12, var(--mahfal-primary-light)08, var(--white))",
    color: "var(--mahfal-primary)",
    colorLight: "var(--mahfal-primary-light)",
    shadowColor: "rgba(122, 27, 62, 0.25)",
    features: [
      { icon: Calendar, label: "تخطيط ذكي بالذكاء الاصطناعي" },
      { icon: Target, label: "إدارة المهام والجدول الزمني" },
      { icon: CreditCard, label: "ميزانية ذكية مع تنبيهات" },
      { icon: MessageSquare, label: "دعوات إلكترونية مع RSVP" },
      { icon: Globe, label: "موقع إلكتروني لمناسبتك" },
      { icon: Users, label: "تنسيق تلقائي مع الموردين" },
    ],
  },
  {
    id: "souq",
    name: "سوق",
    tagline: "اكتشف أفضل الخدمات",
    desc: "سوق متكامل لخدمات المناسبات — قاعات، تصوير، ضيافة، ديكور وأكثر. قارن الأسعار، اقرأ التقييمات، واحجز فوراً.",
    href: "/souq",
    logo: "https://files.manuscdn.com/user_upload_by_module/session_file/116034946/AfOXEwNPPoYvuJcM.png",
    gradient: "linear-gradient(135deg, var(--souq-primary), var(--souq-primary-light))",
    lightBg: "linear-gradient(135deg, var(--souq-primary)12, var(--souq-primary-light)08, var(--white))",
    color: "var(--souq-primary)",
    colorLight: "var(--souq-primary-light)",
    shadowColor: "rgba(124, 58, 237, 0.25)",
    features: [
      { icon: ShoppingBag, label: "آلاف الموردين المعتمدين" },
      { icon: Zap, label: "حجز فوري مع تأكيد لحظي" },
      { icon: BarChart3, label: "مقارنة الأسعار والتقييمات" },
      { icon: Award, label: "عروض حصرية وخصومات" },
      { icon: Shield, label: "ضمان جودة الخدمة" },
      { icon: MapPin, label: "بحث حسب الموقع" },
    ],
  },
  {
    id: "nasaq",
    name: "نسق",
    tagline: "أدر أعمالك باحترافية",
    desc: "لوحة تحكم متكاملة للموردين — حجوزات، فواتير، تقارير مالية، إدارة فريق العمل، وتسويق ذكي. كل شيء في مكان واحد.",
    href: "/nasaq",
    logo: "https://files.manuscdn.com/user_upload_by_module/session_file/116034946/hHLDikuLyAztVMhv.png",
    gradient: "linear-gradient(135deg, var(--nasaq-primary), var(--nasaq-primary-light))",
    lightBg: "linear-gradient(135deg, var(--nasaq-primary)12, var(--nasaq-primary-light)08, var(--white))",
    color: "var(--nasaq-primary)",
    colorLight: "var(--nasaq-primary-light)",
    shadowColor: "rgba(37, 99, 235, 0.25)",
    features: [
      { icon: Layers, label: "لوحة تحكم متكاملة" },
      { icon: Calendar, label: "إدارة الحجوزات والمواعيد" },
      { icon: FileText, label: "فواتير إلكترونية احترافية" },
      { icon: TrendingUp, label: "تقارير مالية مفصّلة" },
      { icon: Lock, label: "إدارة فريق العمل والصلاحيات" },
      { icon: Palette, label: "تسويق ذكي وعروض ترويجية" },
    ],
  },
];

const STATS = [
  { value: 10000, suffix: "+", label: "مستخدم نشط", icon: Users },
  { value: 5000, suffix: "+", label: "مناسبة نُظّمت", icon: Calendar },
  { value: 2500, suffix: "+", label: "مورد معتمد", icon: Shield },
  { value: 98, suffix: "%", label: "رضا العملاء", icon: Heart },
];

const FEATURES = [
  {
    icon: Zap,
    title: "تكامل تلقائي",
    description: "عند الحجز من سوق، يُربط تلقائياً بمناسبتك في محفل",
    color: "var(--mahfal-primary)",
    bgColor: "var(--mahfal-primary)10",
  },
  {
    icon: Shield,
    title: "موردون موثوقون",
    description: "جميع الموردين معتمدون ومراجعون بتقييمات حقيقية",
    color: "var(--souq-primary)",
    bgColor: "var(--souq-primary)10",
  },
  {
    icon: Target,
    title: "تخطيط ذكي",
    description: "الذكاء الاصطناعي يساعدك في التخطيط واقتراح الموردين",
    color: "var(--nasaq-primary)",
    bgColor: "var(--nasaq-primary)10",
  },
  {
    icon: DollarSign,
    title: "شفافية الأسعار",
    description: "قارن الأسعار بسهولة، لا رسوم خفية",
    color: "var(--status-success)",
    bgColor: "var(--status-success)10",
  },
  {
    icon: Clock,
    title: "توفير الوقت",
    description: "كل شيء في مكان واحد بدون تنقل بين منصات",
    color: "var(--status-warning)",
    bgColor: "var(--status-warning)10",
  },
  {
    icon: Headphones,
    title: "دعم متواصل",
    description: "فريق دعم متاح على مدار الساعة لمساعدتك",
    color: "var(--status-error)",
    bgColor: "var(--status-error)10",
  },
];

const STEPS = [
  {
    step: "01",
    icon: Calendar,
    title: "خطط في محفل",
    description: "ابدأ بإنشاء مناسبتك، حدد التاريخ، الميزانية، والمهام",
    color: "var(--mahfal-primary)",
  },
  {
    step: "02",
    icon: ShoppingBag,
    title: "تسوق من سوق",
    description: "تصفح آلاف الموردين، قارن الأسعار، واحجز الخدمات",
    color: "var(--souq-primary)",
  },
  {
    step: "03",
    icon: CheckCircle,
    title: "ربط تلقائي",
    description: "كل حجز يُضاف تلقائياً لمناسبتك مع تتبع الميزانية",
    color: "var(--nasaq-primary)",
  },
  {
    step: "04",
    icon: Heart,
    title: "استمتع بمناسبتك",
    description: "كل شيء منظم ومجهز، استمتع بمناسبتك دون قلق",
    color: "var(--status-success)",
  },
];

/* ═══ Hooks ═══ */
function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -50px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, isVisible };
}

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
          const duration = 2000;
          const start = performance.now();
          const step = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 4);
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
    <div ref={ref} className="text-3xl md:text-4xl font-black tabular-nums tracking-tight">
      {formatted}{suffix}
    </div>
  );
}

/* ═══ Section Header ═══ */
function SectionHeader({ badge, badgeIcon: BadgeIcon, title, titleHighlight, subtitle, highlightColor }: {
  badge: string;
  badgeIcon: React.ElementType;
  title: string;
  titleHighlight?: string;
  subtitle: string;
  highlightColor?: string;
}) {
  const { ref, isVisible } = useScrollReveal();
  return (
    <div ref={ref} className={`text-center mb-14 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
      <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-gray-200 shadow-sm mb-5 bg-white">
        <BadgeIcon className="h-4 w-4" style={{ color: highlightColor || 'var(--mahfal-primary)' }} />
        <span className="text-xs font-bold text-gray-700 tracking-wide">{badge}</span>
      </div>
      <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-gray-900 mb-4 leading-tight">
        {title}{' '}
        {titleHighlight && (
          <span style={{ color: highlightColor || 'var(--mahfal-primary)' }}>{titleHighlight}</span>
        )}
      </h2>
      <p className="text-base md:text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed">
        {subtitle}
      </p>
    </div>
  );
}

/* ═══ Portal Card — Compact & Luxurious ═══ */
function PortalCard({ portal, index }: { portal: typeof PORTALS[0]; index: number }) {
  const { ref, isVisible } = useScrollReveal();
  
  return (
    <div 
      ref={ref}
      className={`transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}
      style={{ transitionDelay: `${index * 150}ms` }}
    >
      <div 
        className="relative group rounded-2xl overflow-hidden transition-all duration-500 hover:-translate-y-2"
        style={{ 
          boxShadow: `0 4px 24px ${portal.shadowColor}`,
        }}
      >
        {/* Top gradient bar */}
        <div className="h-1.5 w-full" style={{ background: portal.gradient }} />
        
        {/* Card body */}
        <div className="p-6 bg-white relative">
          {/* Subtle gradient overlay on hover */}
          <div 
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
            style={{ background: portal.lightBg }}
          />
          
          <div className="relative z-10">
            {/* Logo + Name */}
            <div className="flex items-center gap-3.5 mb-4">
              <div 
                className="h-14 w-14 rounded-xl flex items-center justify-center shadow-md transition-all duration-300 group-hover:scale-105 group-hover:shadow-lg"
                style={{ background: portal.lightBg }}
              >
                <img src={portal.logo} alt={portal.name} className="h-9 w-9 object-contain" />
              </div>
              <div>
                <h3 className="text-xl font-black" style={{ color: portal.color }}>{portal.name}</h3>
                <p className="text-xs text-gray-500 font-medium">{portal.tagline}</p>
              </div>
            </div>
            
            {/* Description */}
            <p className="text-sm text-gray-600 leading-relaxed mb-5">{portal.desc}</p>
            
            {/* Features Grid */}
            <div className="grid grid-cols-2 gap-2 mb-5">
              {portal.features.map((f, i) => (
                <div 
                  key={i} 
                  className="flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-300 hover:shadow-sm"
                  style={{ backgroundColor: `${portal.color}06` }}
                >
                  <div 
                    className="h-7 w-7 rounded-md flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${portal.color}12` }}
                  >
                    <f.icon className="h-3.5 w-3.5" style={{ color: portal.color }} />
                  </div>
                  <span className="text-xs font-semibold text-gray-700 leading-tight">{f.label}</span>
                </div>
              ))}
            </div>
            
            {/* CTA Button */}
            <Link href={portal.href}>
              <button 
                className="relative overflow-hidden w-full py-3 text-sm font-bold text-white rounded-xl transition-all duration-300 hover:shadow-xl group/btn flex items-center justify-center gap-2"
                style={{ 
                  background: portal.gradient,
                  boxShadow: `0 8px 24px ${portal.shadowColor}`
                }}
              >
                <span className="relative z-10">استكشف {portal.name}</span>
                <ArrowLeft className="h-4 w-4 relative z-10 transition-transform duration-300 group-hover/btn:-translate-x-1" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700" />
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══ Feature Card ═══ */
function FeatureCard({ feature, index }: { feature: typeof FEATURES[0]; index: number }) {
  const { ref, isVisible } = useScrollReveal();
  
  return (
    <div 
      ref={ref}
      className={`transition-all duration-600 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <div className="group relative p-5 rounded-xl bg-white border border-gray-100 transition-all duration-400 hover:shadow-lg hover:-translate-y-1 hover:border-gray-200">
        <div 
          className="h-11 w-11 rounded-lg flex items-center justify-center mb-3.5 transition-all duration-300 group-hover:scale-110 group-hover:shadow-md"
          style={{ backgroundColor: feature.bgColor }}
        >
          <feature.icon className="h-5.5 w-5.5" style={{ color: feature.color }} />
        </div>
        <h3 className="text-base font-bold text-gray-900 mb-1.5">{feature.title}</h3>
        <p className="text-sm text-gray-500 leading-relaxed">{feature.description}</p>
      </div>
    </div>
  );
}

/* ═══ Step Card ═══ */
function StepCard({ step, index, total }: { step: typeof STEPS[0]; index: number; total: number }) {
  const { ref, isVisible } = useScrollReveal();
  
  return (
    <div 
      ref={ref}
      className={`relative transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
      style={{ transitionDelay: `${index * 150}ms` }}
    >
      <div className="group text-center relative">
        {/* Connector line (not on last item) */}
        {index < total - 1 && (
          <div className="hidden lg:block absolute top-10 left-0 w-full h-px bg-gradient-to-l from-transparent via-gray-200 to-transparent -translate-x-1/2" />
        )}
        
        {/* Step number badge */}
        <div className="relative inline-flex mb-5">
          <div 
            className="h-20 w-20 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl group-hover:-translate-y-1"
            style={{ 
              background: `linear-gradient(135deg, ${step.color}, ${step.color}CC)`,
              boxShadow: `0 8px 24px ${step.color}30`
            }}
          >
            <step.icon className="h-9 w-9 text-white" />
          </div>
          <div 
            className="absolute -top-2 -right-2 h-7 w-7 rounded-full flex items-center justify-center text-xs font-black text-white shadow-md"
            style={{ backgroundColor: step.color }}
          >
            {step.step}
          </div>
        </div>
        
        <h3 className="text-lg font-bold text-gray-900 mb-2">{step.title}</h3>
        <p className="text-sm text-gray-500 leading-relaxed max-w-[220px] mx-auto">{step.description}</p>
      </div>
    </div>
  );
}

/* ═══ Stat Card ═══ */
function StatCard({ stat, index }: { stat: typeof STATS[0]; index: number }) {
  const { ref, isVisible } = useScrollReveal();
  
  return (
    <div 
      ref={ref}
      className={`transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'}`}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <div className="text-center p-6 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 transition-all duration-300 hover:bg-white/20 hover:border-white/25 hover:scale-105">
        <stat.icon className="h-7 w-7 text-white/70 mx-auto mb-3" />
        <AnimatedCounter target={stat.value} suffix={stat.suffix} />
        <div className="text-sm font-medium mt-2 text-white/80">{stat.label}</div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   MAIN LANDING COMPONENT
   ═══════════════════════════════════════════════════════════ */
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
    <div className="min-h-screen bg-white" dir="rtl">

      {/* ═══════════════ HEADER ═══════════════ */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/95 backdrop-blur-xl shadow-sm border-b border-gray-100"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <img 
              src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/CYdhyISqtMSpqjkS.png" 
              alt="محفل" 
              className="h-16 md:h-20 w-auto object-contain transition-all duration-300 group-hover:scale-105" 
            />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {PORTALS.map((p) => (
              <Link
                key={p.id}
                href={p.href}
                className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-50 transition-all duration-200"
              >
                {p.name}
              </Link>
            ))}
            <Link href="/about" className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-50 transition-all duration-200">
              عن المنصة
            </Link>
          </nav>

          {/* Auth Buttons */}
          <div className="flex items-center gap-3">
            {user ? (
              <Link 
                href="/mahfal/events" 
                className="hidden md:inline-flex items-center gap-2 px-5 py-2 text-sm font-bold text-white rounded-lg transition-all duration-300 shadow-md hover:shadow-lg hover:scale-105"
                style={{ background: 'linear-gradient(135deg, var(--mahfal-primary), var(--mahfal-primary-light))' }}
              >
                لوحة التحكم
              </Link>
            ) : (
              <>
                <a 
                  href={getLoginUrl()} 
                  className="hidden md:inline-flex px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-900 transition-colors"
                >
                  تسجيل الدخول
                </a>
                <a 
                  href={getLoginUrl()} 
                  className="hidden md:inline-flex items-center gap-2 px-5 py-2 text-sm font-bold text-white rounded-lg transition-all duration-300 shadow-md hover:shadow-lg hover:scale-105"
                  style={{ background: 'linear-gradient(135deg, var(--mahfal-primary), var(--mahfal-primary-light))' }}
                >
                  ابدأ مجاناً
                </a>
              </>
            )}
            <button
              onClick={() => setMobileMenu(!mobileMenu)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-700 transition-colors"
              aria-label="القائمة"
            >
              {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenu && (
          <div className="md:hidden bg-white/98 backdrop-blur-xl border-b border-gray-100 shadow-lg">
            <div className="px-4 py-3 space-y-1">
              {PORTALS.map((p) => (
                <Link key={p.id} href={p.href} onClick={() => setMobileMenu(false)} className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-gray-800 rounded-lg hover:bg-gray-50 transition-colors">
                  <img src={p.logo} alt={p.name} className="h-6 w-6 rounded" />
                  {p.name}
                </Link>
              ))}
              <div className="pt-2 border-t border-gray-100 mt-2">
                {user ? (
                  <Link href="/mahfal/events" onClick={() => setMobileMenu(false)} className="block w-full text-center px-4 py-3 text-sm font-bold text-white rounded-lg shadow-md" style={{ background: 'linear-gradient(135deg, var(--mahfal-primary), var(--mahfal-primary-light))' }}>
                    لوحة التحكم
                  </Link>
                ) : (
                  <a href={getLoginUrl()} onClick={() => setMobileMenu(false)} className="block w-full text-center px-4 py-3 text-sm font-bold text-white rounded-lg shadow-md" style={{ background: 'linear-gradient(135deg, var(--mahfal-primary), var(--mahfal-primary-light))' }}>
                    ابدأ مجاناً
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ═══════════════ HERO ═══════════════ */}
      <section className="relative pt-28 pb-16 md:pt-32 md:pb-20 px-4 overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 bg-gradient-to-b from-gray-50/80 to-white pointer-events-none" />
        <div className="absolute top-20 right-10 w-72 h-72 rounded-full opacity-[0.07] blur-3xl pointer-events-none" style={{ backgroundColor: 'var(--mahfal-primary)' }} />
        <div className="absolute bottom-10 left-10 w-72 h-72 rounded-full opacity-[0.07] blur-3xl pointer-events-none" style={{ backgroundColor: 'var(--souq-primary)' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full opacity-[0.04] blur-3xl pointer-events-none" style={{ backgroundColor: 'var(--nasaq-primary)' }} />
        
        <div className="max-w-5xl mx-auto relative z-10 text-center">
          {/* Hero Logo — شعار محفل الكبير */}
          <div className="hero-logo-container mb-6 relative inline-block">
            <div className="hero-logo-float hero-logo-glow relative">
              {/* Decorative rings */}
              <div className="absolute inset-0 -m-6 md:-m-8 rounded-full border border-dashed hero-ring-rotate" style={{ borderColor: 'rgba(122, 27, 62, 0.12)' }} />
              <div className="absolute inset-0 -m-12 md:-m-16 rounded-full border hero-ring-pulse" style={{ borderColor: 'rgba(122, 27, 62, 0.08)' }} />
              {/* Logo */}
              <img
                src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/CYdhyISqtMSpqjkS.png"
                alt="محفل"
                className="h-32 w-32 md:h-44 md:w-44 lg:h-52 lg:w-52 object-contain drop-shadow-lg"
              />
            </div>
          </div>

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white border border-gray-200 shadow-sm mb-7">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <span className="text-xs font-bold text-gray-700 tracking-wide">
              منصة متكاملة لتنظيم المناسبات وإدارة الأعمال
            </span>
          </div>
          
          {/* Heading */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black leading-[1.15] mb-6 text-gray-900">
            كل ما تحتاجه{' '}
            <span 
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: 'linear-gradient(135deg, var(--mahfal-primary), var(--souq-primary), var(--nasaq-primary))' }}
            >
              لمناسبة مثالية
            </span>
          </h1>
          
          {/* Subtitle */}
          <p className="text-base md:text-lg text-gray-500 leading-relaxed mb-10 max-w-2xl mx-auto">
            ثلاثة أنظمة متكاملة في منصة واحدة:{' '}
            <strong style={{ color: 'var(--mahfal-primary)' }}>محفل</strong> للتخطيط،{' '}
            <strong style={{ color: 'var(--souq-primary)' }}>سوق</strong> للتسوق،{' '}
            <strong style={{ color: 'var(--nasaq-primary)' }}>نسق</strong> لإدارة الأعمال
          </p>
          
          {/* CTA Buttons */}
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/mahfal">
              <button 
                className="relative overflow-hidden group px-7 py-3 text-sm font-bold text-white rounded-xl transition-all duration-300 hover:shadow-xl hover:scale-105 flex items-center gap-2"
                style={{ 
                  background: 'linear-gradient(135deg, var(--mahfal-primary), var(--mahfal-primary-light))',
                  boxShadow: '0 8px 24px rgba(122, 27, 62, 0.3)'
                }}
              >
                <Calendar className="h-5 w-5" />
                <span className="relative z-10">ابدأ التخطيط</span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              </button>
            </Link>
            <Link href="/souq">
              <button 
                className="relative overflow-hidden group px-7 py-3 text-sm font-bold text-white rounded-xl transition-all duration-300 hover:shadow-xl hover:scale-105 flex items-center gap-2"
                style={{ 
                  background: 'linear-gradient(135deg, var(--souq-primary), var(--souq-primary-light))',
                  boxShadow: '0 8px 24px rgba(124, 58, 237, 0.3)'
                }}
              >
                <ShoppingBag className="h-5 w-5" />
                <span className="relative z-10">تصفح السوق</span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              </button>
            </Link>
            <Link href="/nasaq">
              <button 
                className="group px-7 py-3 text-sm font-bold text-gray-700 bg-white border-2 border-gray-200 rounded-xl transition-all duration-300 hover:shadow-lg hover:scale-105 hover:border-gray-300 flex items-center gap-2"
              >
                <BarChart3 className="h-5 w-5 text-gray-500" />
                <span>انضم كمورد</span>
                <ArrowUpRight className="h-4 w-4 text-gray-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            </Link>
          </div>
          
          {/* Trust indicators */}
          <div className="flex flex-wrap justify-center gap-6 mt-10 text-xs text-gray-400 font-medium">
            <div className="flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5" />
              <span>بيانات محمية 100%</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5" />
              <span>تفعيل فوري</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Star className="h-3.5 w-3.5" />
              <span>+10,000 مستخدم</span>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ WHAT MAKES US SPECIAL ═══════════════ */}
      <section className="py-16 px-4 bg-gray-50/50">
        <div className="max-w-6xl mx-auto">
          <SectionHeader
            badge="ما يميزنا"
            badgeIcon={Star}
            title="لماذا"
            titleHighlight="محفل؟"
            subtitle="منصة متكاملة تجمع بين التخطيط الذكي، السوق الشامل، وإدارة الأعمال الاحترافية"
            highlightColor="var(--mahfal-primary)"
          />
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((feature, index) => (
              <FeatureCard key={index} feature={feature} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ THREE SYSTEMS ═══════════════ */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            badge="أنظمتنا الثلاثة"
            badgeIcon={Layers}
            title="اختر النظام"
            titleHighlight="المناسب لك"
            subtitle="ثلاثة أنظمة متكاملة، كل واحد مصمم لتلبية احتياجاتك الخاصة"
            highlightColor="var(--souq-primary)"
          />
          
          <div className="grid lg:grid-cols-3 gap-6">
            {PORTALS.map((portal, index) => (
              <PortalCard key={portal.id} portal={portal} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ HOW IT WORKS ═══════════════ */}
      <section className="py-16 px-4 bg-gray-50/50">
        <div className="max-w-5xl mx-auto">
          <SectionHeader
            badge="كيف تعمل المنظومة"
            badgeIcon={Lightbulb}
            title="من الفكرة إلى"
            titleHighlight="الاحتفال"
            subtitle="رحلة سلسة ومتكاملة لتنظيم مناسبتك المثالية"
            highlightColor="var(--nasaq-primary)"
          />
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((step, index) => (
              <StepCard key={index} step={step} index={index} total={STEPS.length} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ STATS ═══════════════ */}
      <section 
        className="relative py-16 px-4 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, var(--mahfal-primary), var(--mahfal-primary-dark), var(--mahfal-primary-darker))' }}
      >
        {/* Decorative blurs */}
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-20 blur-3xl bg-white pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full opacity-20 blur-3xl bg-white pointer-events-none" />
        
        <div className="max-w-5xl mx-auto relative z-10">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-black text-white mb-3">محفل بالأرقام</h2>
            <p className="text-base text-white/70">أرقام حقيقية تعكس ثقة مستخدمينا</p>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {STATS.map((stat, index) => (
              <StatCard key={index} stat={stat} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ CTA ═══════════════ */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-3xl mx-auto text-center">
          {/* Animated icon */}
          <div 
            className="inline-flex h-16 w-16 items-center justify-center rounded-2xl mb-7 shadow-lg"
            style={{ background: 'linear-gradient(135deg, var(--mahfal-primary), var(--souq-primary), var(--nasaq-primary))' }}
          >
            <Sparkles className="h-8 w-8 text-white" />
          </div>
          
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black mb-5 text-gray-900">
            ابدأ رحلتك{' '}
            <span style={{ color: 'var(--mahfal-primary)' }}>اليوم</span>
          </h2>
          
          <p className="text-base md:text-lg text-gray-500 mb-10 max-w-xl mx-auto leading-relaxed">
            انضم إلى <strong className="text-gray-700">آلاف المستخدمين</strong> الذين يثقون بمحفل لتنظيم مناسباتهم وإدارة أعمالهم
          </p>
          
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/mahfal">
              <button 
                className="relative overflow-hidden group px-8 py-3.5 text-sm font-bold text-white rounded-xl transition-all duration-300 hover:shadow-xl hover:scale-105 flex items-center gap-2"
                style={{ 
                  background: 'linear-gradient(135deg, var(--mahfal-primary), var(--mahfal-primary-light))',
                  boxShadow: '0 8px 24px rgba(122, 27, 62, 0.3)'
                }}
              >
                <Calendar className="h-5 w-5" />
                <span className="relative z-10">ابدأ التخطيط الآن</span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              </button>
            </Link>
            <Link href="/souq">
              <button 
                className="relative overflow-hidden group px-8 py-3.5 text-sm font-bold text-white rounded-xl transition-all duration-300 hover:shadow-xl hover:scale-105 flex items-center gap-2"
                style={{ 
                  background: 'linear-gradient(135deg, var(--souq-primary), var(--souq-primary-light))',
                  boxShadow: '0 8px 24px rgba(124, 58, 237, 0.3)'
                }}
              >
                <ShoppingBag className="h-5 w-5" />
                <span className="relative z-10">تصفح السوق</span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              </button>
            </Link>
            <Link href="/nasaq">
              <button 
                className="relative overflow-hidden group px-8 py-3.5 text-sm font-bold text-white rounded-xl transition-all duration-300 hover:shadow-xl hover:scale-105 flex items-center gap-2"
                style={{ 
                  background: 'linear-gradient(135deg, var(--nasaq-primary), var(--nasaq-primary-light))',
                  boxShadow: '0 8px 24px rgba(37, 99, 235, 0.3)'
                }}
              >
                <BarChart3 className="h-5 w-5" />
                <span className="relative z-10">انضم كمورد</span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════ FOOTER ═══════════════ */}
      <footer className="bg-gray-950 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
            {/* About */}
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <img src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/CYdhyISqtMSpqjkS.png" alt="محفل" className="h-8 w-8 rounded-lg" />
                <span className="text-lg font-black">محفل<sup className="text-[10px] opacity-60">®</sup></span>
              </div>
              <p className="text-sm text-gray-400 leading-relaxed">
                منصة متكاملة لتنظيم المناسبات وإدارة الأعمال في المملكة العربية السعودية
              </p>
            </div>
            
            {/* Systems */}
            <div>
              <h4 className="text-sm font-bold mb-4 text-gray-300">أنظمتنا</h4>
              <ul className="space-y-2.5">
                {PORTALS.map((p) => (
                  <li key={p.id}>
                    <Link href={p.href} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors">
                      <img src={p.logo} alt={p.name} className="h-4 w-4 rounded" />
                      {p.name} — {p.tagline}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Quick Links */}
            <div>
              <h4 className="text-sm font-bold mb-4 text-gray-300">روابط سريعة</h4>
              <ul className="space-y-2.5">
                <li><Link href="/about" className="text-sm text-gray-400 hover:text-white transition-colors">عن المنصة</Link></li>
                <li><Link href="/terms" className="text-sm text-gray-400 hover:text-white transition-colors">الشروط والأحكام</Link></li>
                <li><a href={getLoginUrl()} className="text-sm text-gray-400 hover:text-white transition-colors">تسجيل الدخول</a></li>
              </ul>
            </div>
            
            {/* Contact */}
            <div>
              <h4 className="text-sm font-bold mb-4 text-gray-300">تواصل معنا</h4>
              <ul className="space-y-2.5 text-sm text-gray-400">
                <li className="flex items-center gap-2">
                  <MessageSquare className="h-3.5 w-3.5" />
                  info@mahfal.sa
                </li>
                <li className="flex items-center gap-2">
                  <Globe className="h-3.5 w-3.5" />
                  +966 50 123 4567
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5" />
                  الرياض، السعودية
                </li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="text-xs text-gray-500">© {new Date().getFullYear()} محفل. جميع الحقوق محفوظة.</p>
            <p className="text-xs text-gray-500">
              مدعوم بنظام{' '}
              <Link href="/nasaq" className="font-semibold transition-colors" style={{ color: 'var(--nasaq-primary-light)' }}>
                نسق®
              </Link>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
