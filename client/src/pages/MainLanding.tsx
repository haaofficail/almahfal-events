/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * الصفحة الرئيسية الفاخرة - منصة محفل
 * Luxury Main Landing Page - Mahfal Platform
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import {
  Calendar, ShoppingBag, Building2,
  ArrowLeft, CheckCircle2, Star,
  Shield, Zap, Globe, Heart,
  ChevronLeft, Phone, Mail, MapPin,
  Crown, Sparkles, Users, TrendingUp,
  Clock, Award, Headphones
} from "lucide-react";
import { useState, useEffect, useRef } from "react";

/* ─────────────────────── Animated Counter ─────────────────────── */
function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const duration = 2000;
          const steps = 60;
          const increment = target / steps;
          let current = 0;
          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              setCount(target);
              clearInterval(timer);
            } else {
              setCount(Math.floor(current));
            }
          }, duration / steps);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return (
    <div ref={ref} className="tabular-nums">
      {count.toLocaleString("ar-SA")}{suffix}
    </div>
  );
}

/* ─────────────────────── Reveal on Scroll ─────────────────────── */
function RevealOnScroll({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay);
        }
      },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${className}`}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateY(0)" : "translateY(32px)",
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        transitionDelay: `${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* ─────────────────────── System Card ─────────────────────── */
function SystemCard({
  title, subtitle, description, features, href, buttonText, logo, gradient, glowColor, iconBg, delay
}: {
  title: string; subtitle: string; description: string;
  features: string[]; href: string; buttonText: string;
  logo: string; gradient: string; glowColor: string; iconBg: string; delay: number;
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <RevealOnScroll delay={delay}>
      <div
        className="group relative rounded-2xl overflow-hidden transition-all duration-500"
        style={{
          background: "var(--card)",
          border: "1px solid var(--border)",
          boxShadow: isHovered
            ? `0 24px 56px ${glowColor}22, 0 12px 24px rgba(0,0,0,0.06)`
            : "var(--shadow-2)",
          transform: isHovered ? "translateY(-8px)" : "translateY(0)",
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Top Gradient Bar */}
        <div className="h-1.5 w-full" style={{ background: gradient }} />

        {/* Hover Glow Overlay */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at 50% 0%, ${glowColor}08, transparent 70%)`,
          }}
        />

        <div className="relative p-6 space-y-5">
          {/* Header */}
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center overflow-hidden transition-all duration-500 group-hover:scale-105"
              style={{
                background: iconBg,
                boxShadow: isHovered ? `0 8px 24px ${glowColor}30` : `0 4px 12px ${glowColor}15`,
              }}
            >
              <img src={logo} alt={title} className="w-9 h-9 object-contain" />
            </div>
            <div>
              <h3 className="text-xl font-bold" style={{ color: "var(--foreground)" }}>{title}</h3>
              <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>{subtitle}</p>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm leading-relaxed" style={{ color: "var(--muted-foreground)" }}>
            {description}
          </p>

          {/* Features */}
          <div className="space-y-2.5">
            {features.map((feature, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: `${glowColor}12` }}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" style={{ color: glowColor }} />
                </div>
                <span className="text-sm" style={{ color: "var(--foreground)", opacity: 0.8 }}>{feature}</span>
              </div>
            ))}
          </div>

          {/* CTA Button */}
          <Link href={href}>
            <button
              className="w-full py-3 px-6 rounded-xl font-semibold text-white text-sm flex items-center justify-center gap-2 transition-all duration-300 hover:brightness-110 active:scale-[0.98]"
              style={{
                background: gradient,
                boxShadow: isHovered ? `0 8px 24px ${glowColor}30` : `0 4px 12px ${glowColor}18`,
              }}
            >
              {buttonText}
              <ArrowLeft className="w-4 h-4" />
            </button>
          </Link>
        </div>
      </div>
    </RevealOnScroll>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════════
 * Main Landing Component
 * ═══════════════════════════════════════════════════════════════════════════════ */
export default function MainLanding() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const headerOpacity = Math.min(scrollY / 100, 1);

  return (
    <div className="min-h-screen" dir="rtl" style={{ background: "var(--background)" }}>

      {/* ═══════════════ HEADER ═══════════════ */}
      <header
        className="fixed top-0 inset-x-0 z-50 transition-all duration-300"
        style={{
          background: scrollY > 20
            ? "var(--glass-bg-heavy)"
            : "transparent",
          backdropFilter: scrollY > 20 ? "blur(20px)" : "none",
          WebkitBackdropFilter: scrollY > 20 ? "blur(20px)" : "none",
          borderBottom: scrollY > 20 ? "1px solid var(--border)" : "1px solid transparent",
          boxShadow: scrollY > 20 ? "var(--shadow-1)" : "none",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <img
                src="/mahfal-logo.png"
                alt="محفل"
                className="h-10 w-auto transition-transform duration-300 group-hover:scale-105"
              />
            </Link>

            {/* Nav Links - Desktop */}
            <nav className="hidden md:flex items-center gap-1">
              {[
                { label: "محفل", href: "/client" },
                { label: "السوق", href: "/souq" },
                { label: "نسق", href: "/facility" },
                { label: "من نحن", href: "/about" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 hover:bg-black/5"
                  style={{ color: "var(--foreground)", opacity: 0.7 }}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Auth Button */}
            {user ? (
              <Link href="/client">
                <Button size="sm" className="btn-primary text-sm h-9 px-5">
                  لوحة التحكم
                </Button>
              </Link>
            ) : (
              <a href={getLoginUrl()}>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-sm h-9 px-5 rounded-lg border-2 font-medium transition-all duration-200 hover:border-primary/40 hover:bg-primary/5"
                >
                  تسجيل الدخول
                </Button>
              </a>
            )}
          </div>
        </div>
      </header>

      {/* ═══════════════ HERO SECTION ═══════════════ */}
      <section className="relative pt-28 pb-20 md:pt-36 md:pb-28 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Mesh Gradient */}
          <div
            className="absolute inset-0"
            style={{
              background: `
                radial-gradient(ellipse 80% 60% at 20% 30%, oklch(0.54 0.24 285 / 0.06), transparent),
                radial-gradient(ellipse 60% 50% at 80% 70%, oklch(0.62 0.22 340 / 0.04), transparent),
                radial-gradient(ellipse 50% 40% at 50% 50%, oklch(0.78 0.14 75 / 0.03), transparent)
              `,
            }}
          />
          {/* Subtle Dots Pattern */}
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: "radial-gradient(oklch(0.54 0.24 285 / 0.08) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />
          {/* Floating Orbs */}
          <div
            className="absolute w-72 h-72 rounded-full blur-3xl opacity-20"
            style={{
              background: "oklch(0.54 0.24 285 / 0.3)",
              top: "10%",
              right: "5%",
              transform: `translateY(${scrollY * 0.1}px)`,
            }}
          />
          <div
            className="absolute w-56 h-56 rounded-full blur-3xl opacity-15"
            style={{
              background: "oklch(0.78 0.14 75 / 0.3)",
              bottom: "15%",
              left: "10%",
              transform: `translateY(${scrollY * -0.08}px)`,
            }}
          />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center space-y-8">
            {/* Badge */}
            <RevealOnScroll>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold"
                style={{
                  background: "oklch(0.54 0.24 285 / 0.08)",
                  color: "oklch(0.42 0.24 285)",
                  border: "1px solid oklch(0.54 0.24 285 / 0.12)",
                }}
              >
                <Crown className="w-3.5 h-3.5" />
                المنصة الأولى لتنظيم المناسبات في المملكة
              </div>
            </RevealOnScroll>

            {/* Main Heading */}
            <RevealOnScroll delay={100}>
              <h1
                className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight tracking-tight"
                style={{ color: "var(--foreground)" }}
              >
                نظّم مناسباتك
                <br />
                <span className="text-hero-gradient">بذكاء واحترافية</span>
              </h1>
            </RevealOnScroll>

            {/* Subtitle */}
            <RevealOnScroll delay={200}>
              <p
                className="text-lg md:text-xl max-w-2xl mx-auto leading-relaxed"
                style={{ color: "var(--muted-foreground)" }}
              >
                منصة متكاملة تجمع بين تخطيط المناسبات، سوق الخدمات، وإدارة الأعمال
                في تجربة واحدة سلسة وفاخرة
              </p>
            </RevealOnScroll>

            {/* CTA Buttons */}
            <RevealOnScroll delay={300}>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/client">
                  <button className="btn-primary text-base px-8 py-3.5 rounded-xl flex items-center gap-2">
                    ابدأ التخطيط مجاناً
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                </Link>
                <Link href="/souq">
                  <button className="btn-secondary text-base px-8 py-3.5 rounded-xl flex items-center gap-2">
                    تصفح السوق
                    <ShoppingBag className="w-5 h-5" />
                  </button>
                </Link>
              </div>
            </RevealOnScroll>

            {/* Trust Indicators */}
            <RevealOnScroll delay={400}>
              <div className="flex flex-wrap items-center justify-center gap-6 pt-4">
                {[
                  { icon: Shield, text: "دفع آمن 100%" },
                  { icon: Star, text: "تقييم 4.9/5" },
                  { icon: Users, text: "+10,000 مستخدم" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm" style={{ color: "var(--muted-foreground)" }}>
                    <item.icon className="w-4 h-4" style={{ color: "oklch(0.78 0.14 75)" }} />
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* ═══════════════ DIVIDER ═══════════════ */}
      <div className="divider-gradient max-w-4xl mx-auto" />

      {/* ═══════════════ SYSTEMS SECTION ═══════════════ */}
      <section className="py-20 md:py-28 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {/* Section Header */}
          <RevealOnScroll>
            <div className="text-center mb-16 space-y-4">
              <span className="badge-luxury">ثلاثة أنظمة متكاملة</span>
              <h2 className="text-3xl md:text-4xl font-bold" style={{ color: "var(--foreground)" }}>
                كل ما تحتاجه في مكان واحد
              </h2>
              <p className="text-base max-w-xl mx-auto" style={{ color: "var(--muted-foreground)" }}>
                سواء كنت تخطط لمناسبة، تبحث عن خدمات، أو تدير أعمالك
              </p>
            </div>
          </RevealOnScroll>

          {/* System Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <SystemCard
              title="محفل"
              subtitle="للعملاء"
              description="خطط لمناسباتك بذكاء مع أدوات تنظيم متقدمة، إدارة المهام والميزانية، وتواصل مباشر مع الموردين"
              features={[
                "تخطيط المناسبات بالذكاء الاصطناعي",
                "إدارة المهام والميزانية",
                "تقويم تفاعلي ذكي",
                "التواصل المباشر مع الموردين",
              ]}
              href="/client"
              buttonText="ابدأ التخطيط"
              logo="/mahfal-logo-color.png"
              gradient="linear-gradient(135deg, oklch(0.54 0.24 285), oklch(0.48 0.22 300))"
              glowColor="oklch(0.54 0.24 285)"
              iconBg="linear-gradient(135deg, oklch(0.54 0.24 285), oklch(0.48 0.22 300))"
              delay={0}
            />

            <SystemCard
              title="السوق"
              subtitle="للتصفح والشراء"
              description="تصفح آلاف الخدمات والمنتجات من موردين موثوقين ومعتمدين لجميع أنواع المناسبات والحفلات"
              features={[
                "آلاف الخدمات المتنوعة",
                "موردون موثوقون ومعتمدون",
                "حجز وشراء آمن",
                "تقييمات ومراجعات حقيقية",
              ]}
              href="/souq"
              buttonText="تصفح السوق"
              logo="/souq-logo.png"
              gradient="linear-gradient(135deg, oklch(0.62 0.22 340), oklch(0.56 0.20 300))"
              glowColor="oklch(0.62 0.22 340)"
              iconBg="oklch(0.96 0.015 340)"
              delay={150}
            />

            <SystemCard
              title="نسق"
              subtitle="للموردين"
              description="نظام إدارة متكامل للموردين لإدارة الحجوزات والعروض والمبيعات والتقارير بكفاءة عالية"
              features={[
                "إدارة الحجوزات والعروض",
                "تقارير وإحصائيات متقدمة",
                "الظهور في السوق",
                "نظام مالي متكامل",
              ]}
              href="/facility"
              buttonText="ابدأ البيع"
              logo="/nasaq-logo.png"
              gradient="linear-gradient(135deg, oklch(0.52 0.16 250), oklch(0.48 0.14 240))"
              glowColor="oklch(0.52 0.16 250)"
              iconBg="oklch(0.52 0.16 250)"
              delay={300}
            />
          </div>
        </div>
      </section>

      {/* ═══════════════ WHY MAHFAL ═══════════════ */}
      <section className="py-20 md:py-28 relative" style={{ background: "var(--muted)" }}>
        {/* Subtle Background */}
        <div className="absolute inset-0 pointer-events-none opacity-40" style={{
          backgroundImage: "radial-gradient(oklch(0.54 0.24 285 / 0.04) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }} />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
          <RevealOnScroll>
            <div className="text-center mb-16 space-y-4">
              <span className="badge-gold">لماذا محفل؟</span>
              <h2 className="text-3xl md:text-4xl font-bold" style={{ color: "var(--foreground)" }}>
                تجربة لا مثيل لها
              </h2>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Zap,
                title: "سرعة وسهولة",
                desc: "واجهة بسيطة وسريعة تمكنك من إنجاز كل شيء بنقرات قليلة",
                delay: 0,
              },
              {
                icon: Shield,
                title: "أمان وموثوقية",
                desc: "نظام دفع آمن ومشفر مع حماية كاملة لبياناتك ومعاملاتك",
                delay: 100,
              },
              {
                icon: Globe,
                title: "تغطية شاملة",
                desc: "شبكة واسعة من الموردين المعتمدين في جميع مناطق المملكة",
                delay: 200,
              },
              {
                icon: Heart,
                title: "دعم متواصل",
                desc: "فريق دعم متخصص جاهز لمساعدتك على مدار الساعة",
                delay: 300,
              },
              {
                icon: Award,
                title: "جودة مضمونة",
                desc: "جميع الموردين يخضعون لمعايير جودة صارمة وتقييم مستمر",
                delay: 400,
              },
              {
                icon: Clock,
                title: "توفير الوقت",
                desc: "أدوات ذكية تختصر عليك ساعات من البحث والتنسيق والمتابعة",
                delay: 500,
              },
            ].map((item, i) => (
              <RevealOnScroll key={i} delay={item.delay}>
                <div
                  className="group p-6 rounded-2xl transition-all duration-500 hover:shadow-lg"
                  style={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                  }}
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110"
                    style={{
                      background: "oklch(0.54 0.24 285 / 0.08)",
                    }}
                  >
                    <item.icon className="w-6 h-6" style={{ color: "oklch(0.54 0.24 285)" }} />
                  </div>
                  <h3 className="text-lg font-bold mb-2" style={{ color: "var(--foreground)" }}>{item.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--muted-foreground)" }}>{item.desc}</p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ STATS ═══════════════ */}
      <section className="py-20 md:py-24 relative overflow-hidden">
        {/* Background Gradient */}
        <div className="absolute inset-0" style={{
          background: "linear-gradient(135deg, oklch(0.54 0.24 285 / 0.03), oklch(0.62 0.22 340 / 0.02), oklch(0.78 0.14 75 / 0.02))",
        }} />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6">
          <RevealOnScroll>
            <div
              className="rounded-3xl p-10 md:p-14"
              style={{
                background: "var(--glass-bg-heavy)",
                backdropFilter: "blur(20px)",
                border: "1px solid var(--border)",
                boxShadow: "var(--shadow-3)",
              }}
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                {[
                  { value: 10000, suffix: "+", label: "مستخدم نشط", icon: Users },
                  { value: 500, suffix: "+", label: "مورد معتمد", icon: Building2 },
                  { value: 50000, suffix: "+", label: "حجز ناجح", icon: Calendar },
                  { value: 98, suffix: "%", label: "رضا العملاء", icon: Star },
                ].map((stat, i) => (
                  <div key={i} className="space-y-2">
                    <stat.icon className="w-6 h-6 mx-auto mb-2" style={{ color: "oklch(0.78 0.14 75)" }} />
                    <div className="text-3xl md:text-4xl font-bold" style={{ color: "var(--foreground)" }}>
                      <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                    </div>
                    <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ═══════════════ CTA SECTION ═══════════════ */}
      <section className="py-20 md:py-28 relative overflow-hidden">
        <div className="absolute inset-0" style={{
          background: "linear-gradient(135deg, oklch(0.54 0.24 285), oklch(0.48 0.22 300), oklch(0.42 0.20 310))",
        }} />
        {/* Pattern Overlay */}
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }} />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-8">
          <RevealOnScroll>
            <h2 className="text-3xl md:text-5xl font-bold text-white leading-tight">
              جاهز لتنظيم مناسبتك القادمة؟
            </h2>
          </RevealOnScroll>
          <RevealOnScroll delay={100}>
            <p className="text-lg text-white/80 max-w-2xl mx-auto">
              انضم إلى آلاف العملاء الذين يثقون بمنصة محفل لتنظيم أجمل لحظاتهم
            </p>
          </RevealOnScroll>
          <RevealOnScroll delay={200}>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/client">
                <button className="btn-gold text-base px-8 py-3.5 rounded-xl flex items-center gap-2">
                  ابدأ الآن مجاناً
                  <ArrowLeft className="w-5 h-5" />
                </button>
              </Link>
              <Link href="/facility">
                <button className="px-8 py-3.5 rounded-xl text-base font-semibold text-white border-2 border-white/30 hover:bg-white/10 transition-all duration-300 flex items-center gap-2">
                  سجّل كمورد
                  <Building2 className="w-5 h-5" />
                </button>
              </Link>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ═══════════════ FOOTER ═══════════════ */}
      <footer style={{ background: "oklch(0.13 0.02 285)", color: "oklch(0.85 0.005 285)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
            {/* Brand */}
            <div className="md:col-span-1 space-y-4">
              <img src="/mahfal-logo-white.png" alt="محفل" className="h-12 w-auto" />
              <p className="text-sm leading-relaxed" style={{ color: "oklch(0.60 0.005 285)" }}>
                منصة متكاملة لتنظيم المناسبات والحجوزات في المملكة العربية السعودية
              </p>
            </div>

            {/* Quick Links */}
            <div className="space-y-4">
              <h4 className="font-bold text-base text-white">الأنظمة</h4>
              <div className="space-y-2.5 text-sm">
                <Link href="/client" className="block transition-colors duration-200 hover:text-white" style={{ color: "oklch(0.60 0.005 285)" }}>
                  محفل - تنظيم المناسبات
                </Link>
                <Link href="/souq" className="block transition-colors duration-200 hover:text-white" style={{ color: "oklch(0.60 0.005 285)" }}>
                  السوق - الخدمات والمنتجات
                </Link>
                <Link href="/facility" className="block transition-colors duration-200 hover:text-white" style={{ color: "oklch(0.60 0.005 285)" }}>
                  نسق - إدارة الأعمال
                </Link>
              </div>
            </div>

            {/* Support */}
            <div className="space-y-4">
              <h4 className="font-bold text-base text-white">الدعم</h4>
              <div className="space-y-2.5 text-sm">
                <Link href="/about" className="block transition-colors duration-200 hover:text-white" style={{ color: "oklch(0.60 0.005 285)" }}>
                  من نحن
                </Link>
                <Link href="/faq" className="block transition-colors duration-200 hover:text-white" style={{ color: "oklch(0.60 0.005 285)" }}>
                  الأسئلة الشائعة
                </Link>
                <Link href="/terms" className="block transition-colors duration-200 hover:text-white" style={{ color: "oklch(0.60 0.005 285)" }}>
                  الشروط والأحكام
                </Link>
                <Link href="/privacy" className="block transition-colors duration-200 hover:text-white" style={{ color: "oklch(0.60 0.005 285)" }}>
                  سياسة الخصوصية
                </Link>
              </div>
            </div>

            {/* Contact */}
            <div className="space-y-4">
              <h4 className="font-bold text-base text-white">تواصل معنا</h4>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2.5" style={{ color: "oklch(0.60 0.005 285)" }}>
                  <Mail className="w-4 h-4 flex-shrink-0" />
                  <span>info@mahfal.sa</span>
                </div>
                <div className="flex items-center gap-2.5" style={{ color: "oklch(0.60 0.005 285)" }}>
                  <Phone className="w-4 h-4 flex-shrink-0" />
                  <span dir="ltr">+966 50 000 0000</span>
                </div>
                <div className="flex items-center gap-2.5" style={{ color: "oklch(0.60 0.005 285)" }}>
                  <MapPin className="w-4 h-4 flex-shrink-0" />
                  <span>المملكة العربية السعودية</span>
                </div>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="h-px w-full" style={{ background: "oklch(0.25 0.01 285)" }} />

          {/* Bottom */}
          <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm" style={{ color: "oklch(0.50 0.005 285)" }}>
              © {new Date().getFullYear()} منصة محفل. جميع الحقوق محفوظة.
            </p>
            <p className="text-xs" style={{ color: "oklch(0.40 0.005 285)" }}>
              مدعوم بنظام نسق
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
