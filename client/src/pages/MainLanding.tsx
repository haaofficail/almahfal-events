/**
 * الصفحة الرئيسية - منصة محفل
 * Main Landing Page - Mahfal Platform
 * 
 * تصميم احترافي عالمي المستوى مع:
 * - RTL كامل ومتجاوب
 * - أحجام ثابتة بـ inline styles لضمان العرض الصحيح
 * - كود نظيف وقابل للتعديل السريع
 */

import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import {
  Calendar, ShoppingBag, Building2,
  CheckCircle2, Shield, Zap, Globe,
  Heart, Clock, Award, Sparkles,
  Users, ArrowLeft, Menu, X
} from "lucide-react";
import { useState, useEffect, useRef } from "react";

/* ═══════════════ CONFIG ═══════════════ */
const SYSTEMS = [
  {
    id: "mahfal",
    title: "محفل",
    subtitle: "للعملاء",
    description: "خطط لمناسباتك بذكاء مع أدوات تنظيم متقدمة وتواصل مباشر مع الموردين",
    features: ["تخطيط بالذكاء الاصطناعي", "إدارة المهام والميزانية", "تقويم تفاعلي", "تواصل مع الموردين"],
    href: "/client",
    cta: "ابدأ التخطيط",
    logo: "/mahfal-logo-color.png",
    icon: Calendar,
    color: "#7C3AED",
    lightBg: "#F5F3FF",
  },
  {
    id: "souq",
    title: "السوق",
    subtitle: "للتصفح والشراء",
    description: "تصفح آلاف الخدمات من موردين موثوقين لجميع أنواع المناسبات",
    features: ["آلاف الخدمات المتنوعة", "موردون معتمدون", "حجز وشراء آمن", "تقييمات حقيقية"],
    href: "/souq",
    cta: "تصفح السوق",
    logo: "/souq-logo.png",
    icon: ShoppingBag,
    color: "#DB2777",
    lightBg: "#FDF2F8",
  },
  {
    id: "nasaq",
    title: "نسق",
    subtitle: "للموردين",
    description: "نظام إدارة متكامل للموردين لإدارة الحجوزات والعروض والتقارير",
    features: ["إدارة الحجوزات والعروض", "تقارير متقدمة", "الظهور في السوق", "نظام مالي متكامل"],
    href: "/facility",
    cta: "ابدأ البيع",
    logo: "/nasaq-logo.png",
    icon: Building2,
    color: "#2563EB",
    lightBg: "#EFF6FF",
  },
] as const;

const FEATURES = [
  { icon: Zap, title: "سرعة وسهولة", desc: "واجهة بسيطة تمكنك من إنجاز كل شيء بنقرات قليلة" },
  { icon: Shield, title: "أمان وموثوقية", desc: "نظام دفع آمن ومشفر مع حماية كاملة لبياناتك" },
  { icon: Globe, title: "تغطية شاملة", desc: "شبكة واسعة من الموردين في جميع مناطق المملكة" },
  { icon: Heart, title: "دعم متواصل", desc: "فريق دعم متخصص جاهز لمساعدتك على مدار الساعة" },
  { icon: Award, title: "جودة مضمونة", desc: "جميع الموردين يخضعون لمعايير جودة صارمة" },
  { icon: Clock, title: "توفير الوقت", desc: "أدوات ذكية تختصر ساعات البحث والتنسيق" },
] as const;

const STATS = [
  { value: 10000, suffix: "+", label: "مستخدم نشط" },
  { value: 1500, suffix: "+", label: "مورد معتمد" },
  { value: 17500, suffix: "+", label: "حجز ناجح" },
  { value: 98, suffix: "%", label: "رضا العملاء" },
] as const;

/* ═══════════════ COMPONENTS ═══════════════ */

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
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
          let current = 0;
          const step = target / 60;
          const timer = setInterval(() => {
            current += step;
            if (current >= target) { setCount(target); clearInterval(timer); }
            else setCount(Math.floor(current));
          }, 33);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <div ref={ref} style={{ textAlign: "center" }}>
      <div style={{ fontSize: "2.5rem", fontWeight: 800, color: "#7C3AED", lineHeight: 1.2 }}>
        {count.toLocaleString("ar-SA")}{suffix}
      </div>
    </div>
  );
}

/* ═══════════════ MAIN COMPONENT ═══════════════ */
export default function MainLanding() {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const loginUrl = getLoginUrl();

  return (
    <div style={{ direction: "rtl", fontFamily: "'Noto Sans Arabic', 'IBM Plex Sans Arabic', sans-serif", color: "#1a1a2e", background: "#FAFAFA" }}>

      {/* ═══════════════ HEADER ═══════════════ */}
      <header
        style={{
          position: "fixed", top: 0, right: 0, left: 0, zIndex: 50,
          background: scrolled ? "rgba(255,255,255,0.95)" : "transparent",
          backdropFilter: scrolled ? "blur(12px)" : "none",
          borderBottom: scrolled ? "1px solid rgba(0,0,0,0.06)" : "none",
          transition: "all 0.3s ease",
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: "64px" }}>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
            <img src="/mahfal-logo.png" alt="محفل" style={{ height: "36px", width: "36px", objectFit: "contain" }} />
            <span style={{ fontSize: "1.1rem", fontWeight: 700, color: "#1a1a2e" }}>محفل</span>
          </Link>

          {/* Desktop Nav */}
          <nav style={{ display: "flex", alignItems: "center", gap: "8px" }} className="hidden md:flex">
            {[
              { label: "محفل", href: "/client" },
              { label: "السوق", href: "/souq" },
              { label: "نسق", href: "/facility" },
            ].map((item) => (
              <Link key={item.href} href={item.href} style={{ padding: "8px 16px", borderRadius: "8px", fontSize: "0.9rem", fontWeight: 500, color: "#4a4a6a", textDecoration: "none", transition: "all 0.2s" }}>
                {item.label}
              </Link>
            ))}
          </nav>

          {/* CTA */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }} className="hidden md:flex">
            {user ? (
              <Link href="/client">
                <Button size="sm" style={{ background: "#7C3AED", color: "white", borderRadius: "8px", fontWeight: 600 }}>
                  لوحة التحكم
                </Button>
              </Link>
            ) : (
              <a href={loginUrl}>
                <Button size="sm" style={{ background: "#7C3AED", color: "white", borderRadius: "8px", fontWeight: 600 }}>
                  تسجيل الدخول
                </Button>
              </a>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenu(!mobileMenu)}
            className="md:hidden"
            style={{ padding: "8px", background: "none", border: "none", cursor: "pointer" }}
          >
            {mobileMenu ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenu && (
          <div className="md:hidden" style={{ background: "white", borderTop: "1px solid #eee", padding: "16px 24px" }}>
            {[
              { label: "محفل", href: "/client" },
              { label: "السوق", href: "/souq" },
              { label: "نسق", href: "/facility" },
            ].map((item) => (
              <Link key={item.href} href={item.href} style={{ display: "block", padding: "12px 0", color: "#4a4a6a", textDecoration: "none", borderBottom: "1px solid #f5f5f5" }}>
                {item.label}
              </Link>
            ))}
            <div style={{ paddingTop: "12px" }}>
              {user ? (
                <Link href="/client">
                  <Button style={{ width: "100%", background: "#7C3AED", color: "white" }}>لوحة التحكم</Button>
                </Link>
              ) : (
                <a href={loginUrl} style={{ display: "block" }}>
                  <Button style={{ width: "100%", background: "#7C3AED", color: "white" }}>تسجيل الدخول</Button>
                </a>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ═══════════════ HERO ═══════════════ */}
      <section style={{ paddingTop: "120px", paddingBottom: "80px", background: "linear-gradient(180deg, #F5F3FF 0%, #FAFAFA 100%)", position: "relative", overflow: "hidden" }}>
        {/* Decorative circles */}
        <div style={{ position: "absolute", top: "-100px", left: "-100px", width: "300px", height: "300px", borderRadius: "50%", background: "rgba(124,58,237,0.05)", filter: "blur(60px)" }} />
        <div style={{ position: "absolute", bottom: "-50px", right: "-50px", width: "200px", height: "200px", borderRadius: "50%", background: "rgba(219,39,119,0.04)", filter: "blur(40px)" }} />

        <div style={{ maxWidth: "900px", margin: "0 auto", padding: "0 24px", textAlign: "center", position: "relative", zIndex: 1 }}>
          {/* Badge */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "white", border: "1px solid #E9D5FF", borderRadius: "100px", padding: "6px 20px", marginBottom: "24px", fontSize: "0.85rem", color: "#7C3AED", fontWeight: 600 }}>
            <Sparkles size={14} />
            المنصة الأولى لتنظيم المناسبات في المملكة
          </div>

          {/* Title */}
          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 800, lineHeight: 1.2, marginBottom: "20px", color: "#1a1a2e" }}>
            نظّم مناسباتك
            <br />
            <span style={{ background: "linear-gradient(135deg, #7C3AED, #DB2777)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              بذكاء واحترافية
            </span>
          </h1>

          {/* Subtitle */}
          <p style={{ fontSize: "clamp(1rem, 2vw, 1.2rem)", color: "#6B7280", lineHeight: 1.7, maxWidth: "600px", margin: "0 auto 32px" }}>
            منصة متكاملة تجمع بين تخطيط المناسبات، سوق الخدمات، وإدارة الأعمال في تجربة واحدة سلسة
          </p>

          {/* CTAs */}
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap", marginBottom: "48px" }}>
            <Link href="/client">
              <Button size="lg" style={{ background: "#7C3AED", color: "white", borderRadius: "12px", padding: "12px 32px", fontSize: "1rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
                ابدأ التخطيط مجاناً
                <ArrowLeft size={18} />
              </Button>
            </Link>
            <Link href="/souq">
              <Button size="lg" variant="outline" style={{ borderRadius: "12px", padding: "12px 32px", fontSize: "1rem", fontWeight: 600, borderColor: "#D1D5DB", color: "#374151" }}>
                تصفح السوق
              </Button>
            </Link>
          </div>

          {/* Trust Indicators */}
          <div style={{ display: "flex", gap: "32px", justifyContent: "center", flexWrap: "wrap", fontSize: "0.85rem", color: "#9CA3AF" }}>
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Shield size={14} style={{ color: "#7C3AED" }} /> دفع آمن 100%
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Award size={14} style={{ color: "#7C3AED" }} /> تقييم 4.9/5
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Users size={14} style={{ color: "#7C3AED" }} /> +10,000 مستخدم
            </span>
          </div>
        </div>
      </section>

      {/* ═══════════════ SYSTEMS CARDS ═══════════════ */}
      <section style={{ padding: "80px 0", background: "#FAFAFA" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 24px" }}>
          {/* Section Header */}
          <div style={{ textAlign: "center", marginBottom: "48px" }}>
            <h2 style={{ fontSize: "clamp(1.5rem, 3vw, 2.2rem)", fontWeight: 800, color: "#1a1a2e", marginBottom: "12px" }}>
              كل ما تحتاجه في مكان واحد
            </h2>
            <p style={{ color: "#6B7280", fontSize: "1.05rem", maxWidth: "500px", margin: "0 auto" }}>
              ثلاثة أنظمة متكاملة تخدم جميع احتياجاتك
            </p>
          </div>

          {/* Cards Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "24px" }}>
            {SYSTEMS.map((sys) => {
              const Icon = sys.icon;
              return (
                <Link key={sys.id} href={sys.href} style={{ textDecoration: "none" }}>
                  <div
                    style={{
                      background: "white",
                      borderRadius: "16px",
                      padding: "32px",
                      border: "1px solid #F3F4F6",
                      transition: "all 0.3s ease",
                      cursor: "pointer",
                      height: "100%",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-4px)";
                      e.currentTarget.style.boxShadow = `0 20px 40px ${sys.color}15`;
                      e.currentTarget.style.borderColor = `${sys.color}30`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "none";
                      e.currentTarget.style.borderColor = "#F3F4F6";
                    }}
                  >
                    {/* Card Header */}
                    <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "20px" }}>
                      <div style={{ width: "52px", height: "52px", borderRadius: "12px", background: sys.lightBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <img src={sys.logo} alt={sys.title} style={{ width: "32px", height: "32px", objectFit: "contain" }} />
                      </div>
                      <div>
                        <h3 style={{ fontSize: "1.25rem", fontWeight: 700, color: "#1a1a2e", margin: 0 }}>{sys.title}</h3>
                        <span style={{ fontSize: "0.8rem", color: "#9CA3AF" }}>{sys.subtitle}</span>
                      </div>
                    </div>

                    {/* Description */}
                    <p style={{ color: "#6B7280", fontSize: "0.95rem", lineHeight: 1.7, marginBottom: "20px" }}>
                      {sys.description}
                    </p>

                    {/* Features */}
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "24px" }}>
                      {sys.features.map((f, i) => (
                        <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "0.88rem", color: "#4B5563" }}>
                          <CheckCircle2 size={16} style={{ color: sys.color, flexShrink: 0 }} />
                          {f}
                        </div>
                      ))}
                    </div>

                    {/* CTA */}
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", color: sys.color, fontWeight: 600, fontSize: "0.9rem" }}>
                      {sys.cta}
                      <ArrowLeft size={16} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════ WHY MAHFAL ═══════════════ */}
      <section style={{ padding: "80px 0", background: "white" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 24px" }}>
          <div style={{ textAlign: "center", marginBottom: "48px" }}>
            <h2 style={{ fontSize: "clamp(1.5rem, 3vw, 2.2rem)", fontWeight: 800, color: "#1a1a2e", marginBottom: "12px" }}>
              لماذا محفل؟
            </h2>
            <p style={{ color: "#6B7280", fontSize: "1.05rem" }}>
              تجربة لا مثيل لها في تنظيم المناسبات
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px" }}>
            {FEATURES.map((feat, i) => {
              const Icon = feat.icon;
              return (
                <div
                  key={i}
                  style={{
                    padding: "28px",
                    borderRadius: "16px",
                    background: "#FAFAFA",
                    border: "1px solid #F3F4F6",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#F5F3FF";
                    e.currentTarget.style.borderColor = "#E9D5FF";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "#FAFAFA";
                    e.currentTarget.style.borderColor = "#F3F4F6";
                  }}
                >
                  <div style={{ width: "44px", height: "44px", borderRadius: "10px", background: "#F5F3FF", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "16px" }}>
                    <Icon size={22} style={{ color: "#7C3AED" }} />
                  </div>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#1a1a2e", marginBottom: "8px" }}>{feat.title}</h3>
                  <p style={{ color: "#6B7280", fontSize: "0.9rem", lineHeight: 1.7, margin: 0 }}>{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════ STATS ═══════════════ */}
      <section style={{ padding: "64px 0", background: "linear-gradient(135deg, #7C3AED, #6D28D9)", color: "white" }}>
        <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "0 24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "32px", textAlign: "center" }}>
            {STATS.map((stat, i) => (
              <div key={i}>
                <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                <div style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.8)", marginTop: "4px" }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ CTA ═══════════════ */}
      <section style={{ padding: "80px 0", background: "#FAFAFA" }}>
        <div style={{ maxWidth: "700px", margin: "0 auto", padding: "0 24px", textAlign: "center" }}>
          <h2 style={{ fontSize: "clamp(1.5rem, 3vw, 2rem)", fontWeight: 800, color: "#1a1a2e", marginBottom: "16px" }}>
            جاهز لتنظيم مناسبتك القادمة؟
          </h2>
          <p style={{ color: "#6B7280", fontSize: "1.05rem", marginBottom: "32px", lineHeight: 1.7 }}>
            انضم إلى آلاف العملاء الذين يثقون بمنصة محفل لتنظيم أجمل لحظاتهم
          </p>
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/client">
              <Button size="lg" style={{ background: "#7C3AED", color: "white", borderRadius: "12px", padding: "12px 32px", fontSize: "1rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
                ابدأ الآن مجاناً
                <ArrowLeft size={18} />
              </Button>
            </Link>
            <Link href="/facility">
              <Button size="lg" variant="outline" style={{ borderRadius: "12px", padding: "12px 32px", fontSize: "1rem", fontWeight: 600, borderColor: "#D1D5DB", color: "#374151" }}>
                سجّل كمورد
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════ FOOTER ═══════════════ */}
      <footer style={{ background: "#111827", color: "#D1D5DB", padding: "64px 0 32px" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "40px", marginBottom: "48px" }}>
            {/* Brand */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
                <img src="/mahfal-logo-white.png" alt="محفل" style={{ height: "32px", width: "32px", objectFit: "contain" }} />
                <span style={{ fontSize: "1.1rem", fontWeight: 700, color: "white" }}>محفل</span>
              </div>
              <p style={{ fontSize: "0.85rem", lineHeight: 1.7, color: "#9CA3AF" }}>
                منصة متكاملة لتنظيم المناسبات والحجوزات في المملكة العربية السعودية
              </p>
            </div>

            {/* Systems */}
            <div>
              <h4 style={{ color: "white", fontWeight: 700, fontSize: "0.95rem", marginBottom: "16px" }}>الأنظمة</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <Link href="/client" style={{ color: "#9CA3AF", textDecoration: "none", fontSize: "0.85rem" }}>محفل - تنظيم المناسبات</Link>
                <Link href="/souq" style={{ color: "#9CA3AF", textDecoration: "none", fontSize: "0.85rem" }}>السوق - الخدمات والمنتجات</Link>
                <Link href="/facility" style={{ color: "#9CA3AF", textDecoration: "none", fontSize: "0.85rem" }}>نسق - إدارة الأعمال</Link>
              </div>
            </div>

            {/* Support */}
            <div>
              <h4 style={{ color: "white", fontWeight: 700, fontSize: "0.95rem", marginBottom: "16px" }}>الدعم</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <Link href="/about" style={{ color: "#9CA3AF", textDecoration: "none", fontSize: "0.85rem" }}>من نحن</Link>
                <Link href="/faq" style={{ color: "#9CA3AF", textDecoration: "none", fontSize: "0.85rem" }}>الأسئلة الشائعة</Link>
                <Link href="/terms" style={{ color: "#9CA3AF", textDecoration: "none", fontSize: "0.85rem" }}>الشروط والأحكام</Link>
                <Link href="/privacy" style={{ color: "#9CA3AF", textDecoration: "none", fontSize: "0.85rem" }}>سياسة الخصوصية</Link>
              </div>
            </div>

            {/* Contact */}
            <div>
              <h4 style={{ color: "white", fontWeight: 700, fontSize: "0.95rem", marginBottom: "16px" }}>تواصل معنا</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "0.85rem", color: "#9CA3AF" }}>
                <span>info@mahfal.sa</span>
                <span>+966 50 000 0000</span>
              </div>
            </div>
          </div>

          {/* Bottom */}
          <div style={{ borderTop: "1px solid #1F2937", paddingTop: "24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
            <span style={{ fontSize: "0.8rem", color: "#6B7280" }}>
              © {new Date().getFullYear()} محفل. جميع الحقوق محفوظة
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.8rem", color: "#6B7280" }}>
              <span>مدعوم بنظام</span>
              <img src="/nasaq-logo-white.png" alt="نسق" style={{ height: "18px", width: "18px", objectFit: "contain", opacity: 0.6 }} />
              <span>نسق</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
