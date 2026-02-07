/**
 * الصفحة الرئيسية — منصة محفل®
 * تصميم عالمي احترافي — ثلاث هويات متكاملة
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
  Layers, Target, Palette, Bell, Lock
} from "lucide-react";

/* ═══ Config ═══ */
const PORTALS = [
  {
    id: "mahfal",
    name: "محفل",
    tagline: "خطّط مناسبتك باحترافية",
    desc: "نظام متكامل لتخطيط وإدارة المناسبات — من الفكرة إلى التنفيذ. ميزانية ذكية، مهام، دعوات إلكترونية، وموقع خاص بمناسبتك.",
    href: "/mahfal",
    logo: "https://files.manuscdn.com/user_upload_by_module/session_file/116034946/xrNbPXnpyNxdjuKh.png",
    bgClass: "bg-[var(--mahfal-bg-light)]",
    borderClass: "border-[var(--mahfal-border)]",
    textClass: "text-[var(--mahfal-primary)]",
    btnClass: "bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-dark)]",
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
    name: "السوق",
    tagline: "اكتشف أفضل الخدمات",
    desc: "سوق متكامل لخدمات المناسبات — قاعات، تصوير، ضيافة، ديكور وأكثر. قارن الأسعار، اقرأ التقييمات، واحجز فوراً.",
    href: "/souq",
    logo: "https://files.manuscdn.com/user_upload_by_module/session_file/116034946/sHJZIjtMdQuvcvPS.png",
    bgClass: "bg-[var(--souq-bg-light)]",
    borderClass: "border-[var(--souq-border)]",
    textClass: "text-[var(--souq-primary)]",
    btnClass: "bg-[var(--souq-primary)] hover:bg-[var(--souq-primary-dark)]",
    features: [
      { icon: ShoppingBag, label: "آلاف الموردين المعتمدين" },
      { icon: Zap, label: "حجز فوري مع تأكيد لحظي" },
      { icon: BarChart3, label: "مقارنة الأسعار والتقييمات" },
      { icon: Award, label: "عروض حصرية وخصومات" },
      { icon: Shield, label: "ضمان جودة الخدمة" },
      { icon: Bell, label: "دعم ما بعد الحجز" },
    ],
  },
  {
    id: "nasaq",
    name: "نسق",
    tagline: "أدر أعمالك باحترافية",
    desc: "لوحة تحكم متكاملة للموردين — حجوزات، فواتير، تقارير مالية، إدارة فريق العمل، وتسويق ذكي. كل شيء في مكان واحد.",
    href: "/nasaq",
    logo: "https://files.manuscdn.com/user_upload_by_module/session_file/116034946/hHLDikuLyAztVMhv.png",
    bgClass: "bg-[var(--nasaq-bg-light)]",
    borderClass: "border-[var(--nasaq-border)]",
    textClass: "text-[var(--nasaq-primary)]",
    btnClass: "bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]",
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
    <div ref={ref} className="text-3xl md:text-4xl font-bold tabular-nums">
      {formatted}{suffix}
    </div>
  );
}

/* ═══ Portal Card ═══ */
function PortalCard({ portal }: { portal: typeof PORTALS[0] }) {
  return (
    <div className={`rounded-2xl border ${portal.borderClass} ${portal.bgClass} p-6 md:p-7 transition-all duration-300 hover:shadow-lg hover:-translate-y-1`}>
      <div className="flex items-center gap-3 mb-4">
        <img src={portal.logo} alt={portal.name} className="h-11 w-11 rounded-xl object-contain" />
        <div>
          <h3 className={`text-lg font-bold ${portal.textClass}`}>{portal.name}</h3>
          <p className="text-xs text-muted-foreground">{portal.tagline}</p>
        </div>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed mb-5">{portal.desc}</p>
      <ul className="space-y-2.5 mb-6">
        {portal.features.map((f, i) => (
          <li key={i} className="flex items-center gap-2.5 text-sm text-foreground/85">
            <f.icon className={`h-4 w-4 shrink-0 ${portal.textClass}`} />
            <span>{f.label}</span>
          </li>
        ))}
      </ul>
      <Link
        href={portal.href}
        className={`flex items-center justify-center gap-2 w-full py-2.5 text-sm font-semibold text-white ${portal.btnClass} rounded-xl transition-all hover:shadow-md`}
      >
        استكشف {portal.name}
        <ArrowLeft className="h-4 w-4" />
      </Link>
    </div>
  );
}

/* ═══ Main Component ═══ */
export default function MainLanding() {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activePortal, setActivePortal] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* ═══ Header ═══ */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-background/90 backdrop-blur-xl border-b border-border shadow-sm"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/xrNbPXnpyNxdjuKh.png" alt="محفل" className="h-9 w-9 rounded-lg" />
            <span className="text-lg font-bold text-foreground">محفل<sup className="text-[10px] text-muted-foreground mr-0.5">®</sup></span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {PORTALS.map((p) => (
              <Link
                key={p.id}
                href={p.href}
                className="px-3.5 py-2 text-sm font-medium text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted/60 transition-colors"
              >
                {p.name}
              </Link>
            ))}
            <Link href="/about" className="px-3.5 py-2 text-sm font-medium text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted/60 transition-colors">
              عن المنصة
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <Link href="/mahfal/events" className="hidden md:inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-dark)] rounded-xl transition-all shadow-sm hover:shadow-md">
                لوحة التحكم
              </Link>
            ) : (
              <>
                <a href={getLoginUrl()} className="hidden md:inline-flex px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  تسجيل الدخول
                </a>
                <a href={getLoginUrl()} className="hidden md:inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-dark)] rounded-xl transition-all shadow-sm hover:shadow-md">
                  ابدأ مجاناً
                </a>
              </>
            )}
            <button
              onClick={() => setMobileMenu(!mobileMenu)}
              className="md:hidden p-2 rounded-lg hover:bg-muted/60 text-foreground"
              aria-label="القائمة"
            >
              {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div className="md:hidden bg-background/95 backdrop-blur-xl border-b border-border">
            <div className="px-4 py-3 space-y-1">
              {PORTALS.map((p) => (
                <Link key={p.id} href={p.href} onClick={() => setMobileMenu(false)} className="block px-4 py-2.5 text-sm font-medium text-foreground rounded-lg hover:bg-muted/60">
                  {p.name}
                </Link>
              ))}
              <Link href="/about" onClick={() => setMobileMenu(false)} className="block px-4 py-2.5 text-sm font-medium text-foreground rounded-lg hover:bg-muted/60">
                عن المنصة
              </Link>
              <div className="pt-2 border-t border-border mt-2">
                {user ? (
                  <Link href="/mahfal/events" onClick={() => setMobileMenu(false)} className="block w-full text-center px-4 py-2.5 text-sm font-semibold text-white bg-[var(--mahfal-primary)] rounded-xl">
                    لوحة التحكم
                  </Link>
                ) : (
                  <a href={getLoginUrl()} className="block w-full text-center px-4 py-2.5 text-sm font-semibold text-white bg-[var(--mahfal-primary)] rounded-xl">
                    تسجيل الدخول
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ═══ Hero Section ═══ */}
      <section className="relative pt-28 pb-16 md:pt-36 md:pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-60" />
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-[var(--mahfal-primary)/0.04] rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-[var(--souq-primary)/0.03] rounded-full blur-3xl" />

        <div className="relative max-w-[1200px] mx-auto px-4 md:px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-6 rounded-full bg-[var(--mahfal-primary)/0.06] border border-[var(--mahfal-primary)/0.10]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--success)] animate-pulse" />
            <span className="text-xs font-medium text-[var(--mahfal-primary)]">المنصة الأولى لتنظيم المناسبات في المملكة</span>
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold leading-[1.1] mb-6">
            <span className="text-foreground">كل ما تحتاجه</span>
            <br />
            <span className="text-foreground">لمناسبتك في </span>
            <span className="text-hero-gradient">منصة واحدة</span>
          </h1>

          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            ثلاثة أنظمة متكاملة تجمع تخطيط المناسبات، سوق الخدمات، وإدارة أعمال الموردين
            <br className="hidden md:block" />
            كل شيء مصمم بعناية فائقة لتجربة استثنائية
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-12">
            <Link
              href={user ? "/mahfal/events" : "/souq"}
              className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold text-white bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-dark)] rounded-xl transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
            >
              ابدأ التخطيط مجاناً
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <Link
              href="/souq"
              className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold text-foreground bg-card hover:bg-muted/60 border border-border rounded-xl transition-all hover:shadow-sm"
            >
              تصفّح السوق
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-[var(--success)]" />
              دفع آمن 100%
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="h-3.5 w-3.5 text-[var(--warning)]" />
              تقييم 4.9/5
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-[var(--souq-primary)]" />
              +10,000 مستخدم
            </span>
          </div>
        </div>
      </section>

      {/* ═══ Three Portals ═══ */}
      <section className="py-16 md:py-24 bg-background">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-4xl font-bold text-foreground mb-3">ثلاثة أنظمة جبارة</h2>
            <p className="text-muted-foreground max-w-lg mx-auto">كل نظام صُمم بعناية ليخدم فئة محددة بأعلى معايير الجودة</p>
          </div>

          <div className="flex md:hidden gap-1 p-1 mb-6 bg-muted/50 rounded-xl">
            {PORTALS.map((p, i) => (
              <button
                key={p.id}
                onClick={() => setActivePortal(i)}
                className={`flex-1 py-2.5 text-xs font-semibold rounded-lg transition-all ${
                  activePortal === i ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="hidden md:grid md:grid-cols-3 gap-6">
            {PORTALS.map((portal) => (
              <PortalCard key={portal.id} portal={portal} />
            ))}
          </div>
          <div className="md:hidden">
            <PortalCard portal={PORTALS[activePortal]} />
          </div>
        </div>
      </section>

      {/* ═══ Stats ═══ */}
      <section className="py-16 md:py-20 bg-[var(--muted)]">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {STATS.map((stat, i) => (
              <div key={i} className="text-center">
                <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ How It Works ═══ */}
      <section className="py-16 md:py-24 bg-background">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-4xl font-bold text-foreground mb-3">كيف تعمل المنصة؟</h2>
            <p className="text-muted-foreground max-w-lg mx-auto">ثلاث خطوات بسيطة لتنظيم مناسبتك المثالية</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 md:gap-12">
            {[
              { step: "01", title: "أنشئ مناسبتك", desc: "حدد نوع المناسبة والتاريخ والميزانية، ودع النظام يقترح لك الخطة المثالية.", icon: Sparkles },
              { step: "02", title: "اختر الخدمات", desc: "تصفّح السوق، قارن بين الموردين، واحجز الخدمات التي تناسبك بأفضل الأسعار.", icon: ShoppingBag },
              { step: "03", title: "تابع وأدر", desc: "تابع المهام، أرسل الدعوات، وتحكم بكل التفاصيل من لوحة تحكم واحدة.", icon: CheckCircle },
            ].map((item, i) => (
              <div key={i} className="relative text-center md:text-right">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[var(--mahfal-primary)/0.06] mb-4">
                  <item.icon className="h-6 w-6 text-[var(--mahfal-primary)]" />
                </div>
                <div className="text-xs font-bold text-[var(--warning)] mb-2">{item.step}</div>
                <h3 className="text-lg font-bold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section className="py-16 md:py-24">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[var(--mahfal-primary)] via-[var(--mahfal-primary-dark)] to-[var(--mahfal-primary)] p-8 md:p-14 text-center">
            <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-48 h-48 bg-white/5 rounded-full translate-x-1/3 translate-y-1/3" />

            <div className="relative">
              <h2 className="text-2xl md:text-4xl font-bold text-white mb-4">جاهز لتنظيم مناسبتك القادمة؟</h2>
              <p className="text-white/75 max-w-lg mx-auto mb-8 text-sm md:text-base">
                انضم لآلاف المستخدمين الذين يثقون بمحفل لتنظيم أجمل لحظاتهم
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href={user ? "/mahfal/events" : "/souq"}
                  className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold text-[var(--mahfal-primary)] bg-white hover:bg-white/90 rounded-xl transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                >
                  ابدأ الآن مجاناً
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link
                  href="/nasaq"
                  className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold text-white border border-white/25 hover:bg-white/10 rounded-xl transition-all"
                >
                  انضم كمورد
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ Footer ═══ */}
      <footer className="border-t border-border bg-[var(--muted)]">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-12 md:py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            <div className="col-span-2 md:col-span-1">
              <Link href="/" className="flex items-center gap-2.5 mb-4">
                <img src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/xrNbPXnpyNxdjuKh.png" alt="محفل" className="h-8 w-8 rounded-lg" />
                <span className="text-base font-bold text-foreground">محفل<sup className="text-[9px] text-muted-foreground mr-0.5">®</sup></span>
              </Link>
              <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                المنصة الأولى لتنظيم المناسبات في المملكة العربية السعودية. نجمع بين التخطيط الذكي وسوق الخدمات وإدارة الأعمال.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-3">الأنظمة</h4>
              <ul className="space-y-2">
                <li><Link href="/mahfal" className="text-xs text-muted-foreground hover:text-foreground transition-colors">محفل — للعملاء</Link></li>
                <li><Link href="/souq" className="text-xs text-muted-foreground hover:text-foreground transition-colors">السوق — للتصفح والحجز</Link></li>
                <li><Link href="/nasaq" className="text-xs text-muted-foreground hover:text-foreground transition-colors">نسق — للموردين</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-3">روابط مهمة</h4>
              <ul className="space-y-2">
                <li><Link href="/about" className="text-xs text-muted-foreground hover:text-foreground transition-colors">عن المنصة</Link></li>
                <li><Link href="/faq" className="text-xs text-muted-foreground hover:text-foreground transition-colors">الأسئلة الشائعة</Link></li>
                <li><Link href="/terms" className="text-xs text-muted-foreground hover:text-foreground transition-colors">الشروط والأحكام</Link></li>
                <li><Link href="/privacy" className="text-xs text-muted-foreground hover:text-foreground transition-colors">سياسة الخصوصية</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-3">تواصل معنا</h4>
              <ul className="space-y-2">
                <li className="text-xs text-muted-foreground">info@mahfal.sa</li>
                <li className="text-xs text-muted-foreground">+966 50 000 0000</li>
                <li className="text-xs text-muted-foreground">المملكة العربية السعودية</li>
              </ul>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-border flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} محفل®. جميع الحقوق محفوظة.</p>
            <p className="text-xs text-muted-foreground">مدعوم بنظام <span className="font-semibold text-[var(--nasaq-primary)]">نسق</span>®</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
