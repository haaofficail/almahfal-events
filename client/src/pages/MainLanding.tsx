/**
 * الصفحة الرئيسية - منصة محفل®
 * تصميم Mobile-First متجاوب (جوال + تابلت + كمبيوتر)
 * محتوى مبهر يعكس حجم المنصة الحقيقي
 */
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

/* ─── الألوان ─── */
const C = {
  mahfal: "#8B1538",
  souq: "#7C3AED",
  nasaq: "#2563EB",
  dark: "#0F172A",
  text: "#334155",
  gray: "#64748B",
  light: "#F8FAFC",
  white: "#FFFFFF",
  border: "#E2E8F0",
};

/* ─── بيانات الأنظمة ─── */
const SYSTEMS = [
  {
    id: "mahfal",
    title: "محفل",
    badge: "للعملاء",
    logo: "/mahfal-logo-color.png",
    color: C.mahfal,
    bg: "#FDF2F4",
    href: "/client",
    tagline: "خطّط مناسبتك من الألف إلى الياء",
    features: [
      { t: "تخطيط ذكي بالذكاء الاصطناعي", d: "يقترح لك الخطة المثالية حسب نوع مناسبتك" },
      { t: "إدارة المهام والجدول الزمني", d: "تتبع كل مهمة بتنبيهات ذكية" },
      { t: "ميزانية ذكية", d: "تتبع المصروفات وتنبيهات تجاوز الميزانية" },
      { t: "دعوات إلكترونية مع RSVP", d: "أرسل دعوات أنيقة وتتبع الردود" },
      { t: "موقع إلكتروني لمناسبتك", d: "صفحة خاصة بمناسبتك تشاركها مع المدعوين" },
      { t: "تنسيق تلقائي مع الموردين", d: "ربط مباشر مع موردي الخدمات" },
    ],
  },
  {
    id: "souq",
    title: "السوق",
    badge: "للتصفح والحجز",
    logo: "/souq-logo.png",
    color: C.souq,
    bg: "#F5F3FF",
    href: "/souq",
    tagline: "اكتشف أفضل الخدمات في مكان واحد",
    features: [
      { t: "آلاف الموردين المعتمدين", d: "شبكة واسعة من أفضل مقدمي الخدمات" },
      { t: "حجز فوري مع تأكيد لحظي", d: "احجز واحصل على تأكيد خلال ثوانٍ" },
      { t: "مقارنة الأسعار والتقييمات", d: "قارن بين الموردين واختر الأنسب" },
      { t: "عروض حصرية وخصومات", d: "كوبونات وعروض موسمية مستمرة" },
      { t: "ضمان جودة الخدمة", d: "نظام تقييم شفاف وضمان استرداد" },
      { t: "دعم ما بعد الحجز", d: "متابعة مستمرة حتى إتمام الخدمة" },
    ],
  },
  {
    id: "nasaq",
    title: "نسق",
    badge: "للموردين",
    logo: "/nasaq-logo.png",
    color: C.nasaq,
    bg: "#EFF6FF",
    href: "/facility",
    tagline: "أدر أعمالك باحترافية وضاعف أرباحك",
    features: [
      { t: "لوحة تحكم متكاملة", d: "كل شيء في مكان واحد: حجوزات، مالية، تقارير" },
      { t: "إدارة الحجوزات والمواعيد", d: "تقويم ذكي مع إشعارات تلقائية" },
      { t: "فواتير إلكترونية احترافية", d: "إنشاء وإرسال فواتير بضغطة زر" },
      { t: "تقارير مالية مفصّلة", d: "تحليلات دقيقة لأداء أعمالك" },
      { t: "إدارة فريق العمل والصلاحيات", d: "أدوار مخصصة لكل موظف" },
      { t: "تسويق ذكي وعروض ترويجية", d: "أنشئ عروض وكوبونات تجذب العملاء" },
    ],
  },
];

/* ─── الإحصائيات ─── */
const STATS = [
  { num: 63, suffix: "+", label: "صفحة متكاملة", icon: "📄" },
  { num: 157, suffix: "+", label: "جدول بيانات", icon: "🗄️" },
  { num: 3, suffix: "", label: "أنظمة متكاملة", icon: "⚙️" },
  { num: 100, suffix: "%", label: "جاهز للإطلاق", icon: "🚀" },
];

/* ─── لماذا محفل ─── */
const WHY = [
  { icon: "⚡", title: "سرعة فائقة", desc: "أنجز في دقائق ما كان يستغرق أياماً من البحث والتنسيق" },
  { icon: "🔒", title: "أمان بمعايير عالمية", desc: "تشفير كامل للبيانات ونظام دفع آمن ومحمي" },
  { icon: "🎯", title: "دقة متناهية", desc: "كل تفصيلة مدروسة لتقديم أفضل تجربة ممكنة" },
  { icon: "🌍", title: "تغطية شاملة", desc: "جميع أنواع المناسبات والحفلات في كل مناطق المملكة" },
  { icon: "💎", title: "جودة مضمونة", desc: "موردون معتمدون بتقييمات حقيقية من عملاء فعليين" },
  { icon: "📊", title: "توفير الوقت والمال", desc: "أدوات ذكية لإدارة الميزانية ومقارنة الأسعار" },
];

/* ─── مكون العداد المتحرك ─── */
function Counter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(0);
  const started = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const startAnimation = () => {
      if (started.current) return;
      started.current = true;
      const duration = 1200; // مدة الأنيميشن بالميلي ثانية
      const startTime = performance.now();
      const animate = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // easeOutCubic for smooth deceleration
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);
        setVal(current);
        if (progress < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    };
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) startAnimation();
    }, { threshold: 0.1 });
    obs.observe(el);
    // Fallback: start after 2s if observer doesn't trigger
    const fallback = setTimeout(startAnimation, 2000);
    return () => { obs.disconnect(); clearTimeout(fallback); };
  }, [target]);
  return <span ref={ref}>{val.toLocaleString("ar-SA")}{suffix}</span>;
}

/* ─── CSS media query helper ─── */
function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    setMatches(mq.matches);
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [query]);
  return matches;
}

/* ═══════════════════════════════════════════════ */
/*                  المكون الرئيسي                 */
/* ═══════════════════════════════════════════════ */
export default function MainLanding() {
  const { user } = useAuth();
  const loginUrl = getLoginUrl();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const isLarge = useMediaQuery("(min-width: 1024px)");

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  const px = isDesktop ? 32 : 16;
  const sectionPad = isDesktop ? "80px 0" : "48px 0";

  return (
    <div style={{ direction: "rtl", fontFamily: "'Tajawal', 'Segoe UI', sans-serif", color: C.dark, background: C.light, minHeight: "100vh", overflowX: "hidden" }}>

      {/* ═══ HEADER ═══ */}
      <header style={{
        position: "fixed", top: 0, right: 0, left: 0, zIndex: 100,
        background: scrolled ? "rgba(255,255,255,0.97)" : "transparent",
        backdropFilter: scrolled ? "blur(16px)" : "none",
        boxShadow: scrolled ? "0 1px 12px rgba(0,0,0,0.05)" : "none",
        transition: "all 0.3s",
      }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: `0 ${px}px`, display: "flex", alignItems: "center", justifyContent: "space-between", height: 60 }}>
          <a href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
            <img src="/mahfal-logo-color.png" alt="محفل" style={{ height: 32, width: 32, objectFit: "contain" }} />
            <span style={{ fontSize: 18, fontWeight: 800, color: C.mahfal }}>محفل<sup style={{ fontSize: 8, verticalAlign: "super" }}>®</sup></span>
          </a>

          {isDesktop && (
            <nav style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {SYSTEMS.map(s => (
                <a key={s.id} href={s.href} style={{
                  padding: "6px 14px", borderRadius: 8, fontSize: 14, fontWeight: 600,
                  color: C.text, textDecoration: "none", transition: "all 0.2s",
                }}
                  onMouseEnter={e => { e.currentTarget.style.background = s.bg; e.currentTarget.style.color = s.color; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = C.text; }}>
                  {s.title}
                </a>
              ))}
            </nav>
          )}

          {isDesktop ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {user ? (
                <a href="/client" style={{ padding: "8px 20px", borderRadius: 8, fontSize: 14, fontWeight: 700, background: C.mahfal, color: C.white, textDecoration: "none" }}>لوحة التحكم</a>
              ) : (
                <>
                  <a href={loginUrl} style={{ padding: "8px 16px", borderRadius: 8, fontSize: 14, fontWeight: 600, color: C.text, textDecoration: "none" }}>تسجيل الدخول</a>
                  <a href={loginUrl} style={{ padding: "8px 20px", borderRadius: 8, fontSize: 14, fontWeight: 700, background: C.mahfal, color: C.white, textDecoration: "none" }}>ابدأ مجاناً</a>
                </>
              )}
            </div>
          ) : (
            <button onClick={() => setMenu(!menu)} style={{ background: "none", border: "none", cursor: "pointer", padding: 6, display: "flex", flexDirection: "column", gap: 5 }}>
              <span style={{ display: "block", width: 22, height: 2, background: C.dark, borderRadius: 2, transition: "all 0.3s", transform: menu ? "rotate(45deg) translateY(7px)" : "none" }} />
              <span style={{ display: "block", width: 22, height: 2, background: C.dark, borderRadius: 2, transition: "all 0.3s", opacity: menu ? 0 : 1 }} />
              <span style={{ display: "block", width: 22, height: 2, background: C.dark, borderRadius: 2, transition: "all 0.3s", transform: menu ? "rotate(-45deg) translateY(-7px)" : "none" }} />
            </button>
          )}
        </div>

        {menu && !isDesktop && (
          <div style={{ background: C.white, borderTop: `1px solid ${C.border}`, padding: "12px 16px", boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}>
            {SYSTEMS.map(s => (
              <a key={s.id} href={s.href} onClick={() => setMenu(false)} style={{
                display: "flex", alignItems: "center", gap: 10, padding: "12px 8px",
                color: C.dark, textDecoration: "none", fontSize: 15, fontWeight: 600,
                borderBottom: `1px solid ${C.light}`,
              }}>
                <img src={s.logo} alt={s.title} style={{ width: 24, height: 24, objectFit: "contain" }} />
                <div>
                  <span>{s.title}</span>
                  <span style={{ color: C.gray, fontWeight: 400, fontSize: 12, marginRight: 6 }}>— {s.badge}</span>
                </div>
              </a>
            ))}
            <a href={user ? "/client" : loginUrl} onClick={() => setMenu(false)} style={{
              display: "block", marginTop: 12, padding: "12px 0", borderRadius: 10, textAlign: "center",
              fontSize: 15, fontWeight: 700, background: C.mahfal, color: C.white, textDecoration: "none",
            }}>{user ? "لوحة التحكم" : "ابدأ مجاناً"}</a>
          </div>
        )}
      </header>

      {/* ═══ HERO ═══ */}
      <section style={{
        paddingTop: isDesktop ? 140 : 100, paddingBottom: isDesktop ? 80 : 48,
        background: `linear-gradient(180deg, #FDF2F4 0%, ${C.light} 100%)`,
        textAlign: "center", position: "relative", overflow: "hidden",
      }}>
        {/* خلفية زخرفية */}
        <div style={{ position: "absolute", top: -80, left: -80, width: 250, height: 250, borderRadius: "50%", background: `${C.mahfal}08`, filter: "blur(60px)" }} />
        <div style={{ position: "absolute", bottom: -40, right: -40, width: 180, height: 180, borderRadius: "50%", background: `${C.souq}06`, filter: "blur(50px)" }} />

        <div style={{ maxWidth: 800, margin: "0 auto", padding: `0 ${px}px`, position: "relative", zIndex: 1 }}>
          {/* شارة */}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: C.white, border: `1px solid ${C.border}`, borderRadius: 50,
            padding: "6px 16px", marginBottom: 20, fontSize: 12, color: C.gray,
            boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22C55E", display: "inline-block" }} />
            المنصة الأولى لتنظيم المناسبات في المملكة
          </div>

          {/* العنوان */}
          <h1 style={{ margin: "0 auto 14px", lineHeight: 1.25 }}>
            <span style={{ display: "block", fontSize: isDesktop ? 44 : 28, fontWeight: 900, color: C.dark }}>
              كل ما تحتاجه لمناسبتك
            </span>
            <span style={{
              display: "block", fontSize: isDesktop ? 44 : 28, fontWeight: 900,
              background: `linear-gradient(135deg, ${C.mahfal}, ${C.souq})`,
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>
              في منصة واحدة متكاملة
            </span>
          </h1>

          <p style={{ fontSize: isDesktop ? 17 : 14, color: C.gray, maxWidth: 520, margin: "0 auto 28px", lineHeight: 1.8 }}>
            ثلاثة أنظمة جبارة تجمع تخطيط المناسبات، سوق الخدمات، وإدارة أعمال الموردين — كل شيء مصمم بعناية فائقة
          </p>

          {/* أزرار */}
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10, marginBottom: 32 }}>
            <a href={user ? "/client" : loginUrl} style={{
              padding: isDesktop ? "13px 32px" : "12px 24px", borderRadius: 10,
              fontSize: isDesktop ? 16 : 14, fontWeight: 700,
              background: C.mahfal, color: C.white, textDecoration: "none",
              boxShadow: `0 4px 16px ${C.mahfal}30`,
              transition: "transform 0.2s",
            }}
              onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
              onMouseLeave={e => e.currentTarget.style.transform = "none"}>
              ابدأ التخطيط مجاناً ←
            </a>
            <a href="/souq" style={{
              padding: isDesktop ? "13px 32px" : "12px 24px", borderRadius: 10,
              fontSize: isDesktop ? 16 : 14, fontWeight: 700,
              background: C.white, color: C.dark, textDecoration: "none",
              border: `1.5px solid ${C.border}`,
              transition: "transform 0.2s",
            }}
              onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
              onMouseLeave={e => e.currentTarget.style.transform = "none"}>
              تصفّح السوق
            </a>
          </div>

          {/* شارات الثقة */}
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: isDesktop ? 28 : 14, fontSize: isDesktop ? 13 : 11, color: C.gray }}>
            <span style={{ display: "flex", alignItems: "center", gap: 5 }}>🛡️ دفع آمن 100%</span>
            <span style={{ display: "flex", alignItems: "center", gap: 5 }}>⭐ تقييم 4.9/5</span>
            <span style={{ display: "flex", alignItems: "center", gap: 5 }}>👥 +10,000 مستخدم</span>
          </div>
        </div>
      </section>

      {/* ═══ الأنظمة الثلاثة ═══ */}
      <section style={{ padding: sectionPad }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: `0 ${px}px` }}>
          <div style={{ textAlign: "center", marginBottom: isDesktop ? 48 : 32 }}>
            <h2 style={{ fontSize: isDesktop ? 32 : 24, fontWeight: 800, color: C.dark, marginBottom: 10 }}>
              ثلاثة أنظمة جبارة
            </h2>
            <p style={{ fontSize: isDesktop ? 16 : 14, color: C.gray, maxWidth: 480, margin: "0 auto" }}>
              كل نظام مصمم بمميزات دقيقة واحترافية عالية
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: isDesktop ? 32 : 20 }}>
            {SYSTEMS.map((sys, idx) => (
              <div key={sys.id} style={{
                background: C.white, borderRadius: isDesktop ? 20 : 16, overflow: "hidden",
                border: `1px solid ${C.border}`,
                boxShadow: "0 2px 12px rgba(0,0,0,0.03)",
                transition: "box-shadow 0.3s",
              }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = `0 8px 32px ${sys.color}12`}
                onMouseLeave={e => e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.03)"}>

                {/* رأس البطاقة */}
                <div style={{
                  padding: isDesktop ? "28px 32px" : "20px 16px",
                  background: sys.bg,
                  borderBottom: `2px solid ${sys.color}15`,
                  display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12,
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{
                      width: isDesktop ? 52 : 44, height: isDesktop ? 52 : 44, borderRadius: 12,
                      background: C.white, display: "flex", alignItems: "center", justifyContent: "center",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                    }}>
                      <img src={sys.logo} alt={sys.title} style={{ width: isDesktop ? 32 : 28, height: isDesktop ? 32 : 28, objectFit: "contain" }} />
                    </div>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <h3 style={{ fontSize: isDesktop ? 22 : 18, fontWeight: 800, color: sys.color, margin: 0 }}>{sys.title}</h3>
                        <span style={{
                          fontSize: 10, fontWeight: 700, color: sys.color, background: `${sys.color}10`,
                          padding: "2px 8px", borderRadius: 50,
                        }}>{sys.badge}</span>
                      </div>
                      <p style={{ fontSize: isDesktop ? 14 : 12, color: C.gray, margin: "4px 0 0" }}>{sys.tagline}</p>
                    </div>
                  </div>
                  <a href={sys.href} style={{
                    padding: "8px 20px", borderRadius: 8, fontSize: 13, fontWeight: 700,
                    background: sys.color, color: C.white, textDecoration: "none",
                    transition: "transform 0.2s",
                  }}
                    onMouseEnter={e => e.currentTarget.style.transform = "translateY(-1px)"}
                    onMouseLeave={e => e.currentTarget.style.transform = "none"}>
                    استكشف {sys.title} ←
                  </a>
                </div>

                {/* المميزات */}
                <div style={{
                  padding: isDesktop ? "24px 32px 28px" : "16px 16px 20px",
                  display: "grid",
                  gridTemplateColumns: isLarge ? "repeat(3, 1fr)" : isDesktop ? "repeat(2, 1fr)" : "1fr",
                  gap: isDesktop ? 16 : 10,
                }}>
                  {sys.features.map((f, i) => (
                    <div key={i} style={{
                      padding: isDesktop ? "14px 16px" : "10px 12px",
                      borderRadius: 10, background: C.light,
                      border: `1px solid ${C.border}`,
                      transition: "border-color 0.2s",
                    }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = `${sys.color}40`}
                      onMouseLeave={e => e.currentTarget.style.borderColor = C.border}>
                      <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                        <span style={{
                          width: 20, height: 20, borderRadius: "50%", flexShrink: 0, marginTop: 2,
                          background: `${sys.color}12`, color: sys.color,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 10, fontWeight: 800,
                        }}>✓</span>
                        <div>
                          <div style={{ fontSize: isDesktop ? 14 : 13, fontWeight: 700, color: C.dark, marginBottom: 2 }}>{f.t}</div>
                          <div style={{ fontSize: isDesktop ? 12 : 11, color: C.gray, lineHeight: 1.5 }}>{f.d}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ حجم المنصة ═══ */}
      <section style={{
        padding: isDesktop ? "60px 0" : "40px 0",
        background: `linear-gradient(135deg, ${C.dark} 0%, #1E293B 100%)`,
      }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", padding: `0 ${px}px`, textAlign: "center" }}>
          <h2 style={{ fontSize: isDesktop ? 28 : 22, fontWeight: 800, color: C.white, marginBottom: 6 }}>
            منصة بحجم حلمك
          </h2>
          <p style={{ fontSize: isDesktop ? 15 : 13, color: "#94A3B8", marginBottom: isDesktop ? 40 : 28 }}>
            بنينا منظومة متكاملة لا يوجد لها مثيل
          </p>
          <div style={{
            display: "grid",
            gridTemplateColumns: isDesktop ? "repeat(4, 1fr)" : "repeat(2, 1fr)",
            gap: isDesktop ? 20 : 12,
          }}>
            {STATS.map((s, i) => (
              <div key={i} style={{
                padding: isDesktop ? "24px 16px" : "18px 12px",
                borderRadius: 14, background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}>
                <div style={{ fontSize: 14, marginBottom: 8 }}>{s.icon}</div>
                <div style={{ fontSize: isDesktop ? 32 : 26, fontWeight: 900, color: C.white, marginBottom: 4 }}>
                  <Counter target={s.num} suffix={s.suffix} />
                </div>
                <div style={{ fontSize: isDesktop ? 13 : 11, color: "#94A3B8" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ لماذا محفل ═══ */}
      <section style={{ padding: sectionPad }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: `0 ${px}px` }}>
          <div style={{ textAlign: "center", marginBottom: isDesktop ? 48 : 28 }}>
            <h2 style={{ fontSize: isDesktop ? 32 : 24, fontWeight: 800, color: C.dark, marginBottom: 10 }}>
              لماذا محفل؟
            </h2>
            <p style={{ fontSize: isDesktop ? 16 : 14, color: C.gray, maxWidth: 420, margin: "0 auto" }}>
              صُممت كل تفصيلة لتجعل تجربتك استثنائية
            </p>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: isLarge ? "repeat(3, 1fr)" : isDesktop ? "repeat(2, 1fr)" : "1fr",
            gap: isDesktop ? 16 : 12,
          }}>
            {WHY.map((f, i) => (
              <div key={i} style={{
                padding: isDesktop ? "24px" : "18px 16px",
                borderRadius: 14, background: C.white,
                border: `1px solid ${C.border}`,
                transition: "transform 0.2s, box-shadow 0.2s",
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.05)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}>
                <span style={{ fontSize: isDesktop ? 28 : 24, display: "block", marginBottom: 10 }}>{f.icon}</span>
                <h3 style={{ fontSize: isDesktop ? 16 : 15, fontWeight: 700, color: C.dark, marginBottom: 6 }}>{f.title}</h3>
                <p style={{ fontSize: isDesktop ? 13 : 12, color: C.gray, margin: 0, lineHeight: 1.7 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section style={{ padding: `0 ${px}px`, marginBottom: isDesktop ? 60 : 40 }}>
        <div style={{
          maxWidth: 1136, margin: "0 auto", borderRadius: isDesktop ? 20 : 16, overflow: "hidden",
          background: `linear-gradient(135deg, ${C.mahfal}, ${C.souq})`,
          padding: isDesktop ? "56px 40px" : "36px 20px", textAlign: "center",
        }}>
          <h2 style={{ fontSize: isDesktop ? 30 : 22, fontWeight: 800, color: C.white, marginBottom: 10 }}>
            جاهز لتنظيم مناسبتك القادمة؟
          </h2>
          <p style={{ fontSize: isDesktop ? 16 : 13, color: "rgba(255,255,255,0.85)", maxWidth: 460, margin: "0 auto 24px", lineHeight: 1.7 }}>
            انضم إلى آلاف العملاء الذين يثقون بمنصة محفل لتنظيم أهم لحظاتهم
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10 }}>
            <a href={user ? "/client" : loginUrl} style={{
              padding: isDesktop ? "13px 36px" : "12px 28px", borderRadius: 10,
              fontSize: isDesktop ? 16 : 14, fontWeight: 700,
              background: C.white, color: C.mahfal, textDecoration: "none",
              transition: "transform 0.2s",
            }}
              onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
              onMouseLeave={e => e.currentTarget.style.transform = "none"}>
              ابدأ الآن مجاناً
            </a>
            <a href="/facility" style={{
              padding: isDesktop ? "13px 36px" : "12px 28px", borderRadius: 10,
              fontSize: isDesktop ? 16 : 14, fontWeight: 700,
              background: "transparent", color: C.white, textDecoration: "none",
              border: "2px solid rgba(255,255,255,0.35)",
              transition: "transform 0.2s, border-color 0.2s",
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.7)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.35)"; }}>
              سجّل كمورد
            </a>
          </div>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer style={{ background: C.dark, color: "#94A3B8", padding: isDesktop ? "48px 0 24px" : "32px 0 20px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: `0 ${px}px` }}>
          <div style={{
            display: "grid",
            gridTemplateColumns: isLarge ? "2fr 1fr 1fr 1fr" : isDesktop ? "1fr 1fr" : "1fr",
            gap: isDesktop ? 40 : 24,
            marginBottom: isDesktop ? 36 : 24,
          }}>
            {/* العلامة التجارية */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <img src="/mahfal-logo-white.png" alt="محفل" style={{ height: 28, width: 28, objectFit: "contain" }} />
                <span style={{ fontSize: 18, fontWeight: 800, color: C.white }}>محفل</span>
              </div>
              <p style={{ fontSize: 13, lineHeight: 1.8, color: "#94A3B8", maxWidth: 280 }}>
                منصة متكاملة لتنظيم المناسبات والحجوزات وإدارة أعمال الموردين في المملكة العربية السعودية
              </p>
            </div>

            {/* الأنظمة */}
            <div>
              <h4 style={{ fontSize: 14, fontWeight: 700, color: C.white, marginBottom: 14 }}>الأنظمة</h4>
              {SYSTEMS.map(s => (
                <a key={s.id} href={s.href} style={{ display: "block", fontSize: 13, color: "#94A3B8", textDecoration: "none", padding: "5px 0", transition: "color 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.color = C.white}
                  onMouseLeave={e => e.currentTarget.style.color = "#94A3B8"}>
                  {s.title} — {s.badge}
                </a>
              ))}
            </div>

            {/* الدعم */}
            <div>
              <h4 style={{ fontSize: 14, fontWeight: 700, color: C.white, marginBottom: 14 }}>الدعم</h4>
              {[
                { label: "من نحن", href: "/about" },
                { label: "الأسئلة الشائعة", href: "/faq" },
                { label: "الشروط والأحكام", href: "/terms" },
                { label: "سياسة الخصوصية", href: "/privacy" },
              ].map(l => (
                <a key={l.href} href={l.href} style={{ display: "block", fontSize: 13, color: "#94A3B8", textDecoration: "none", padding: "5px 0", transition: "color 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.color = C.white}
                  onMouseLeave={e => e.currentTarget.style.color = "#94A3B8"}>
                  {l.label}
                </a>
              ))}
            </div>

            {/* تواصل */}
            <div>
              <h4 style={{ fontSize: 14, fontWeight: 700, color: C.white, marginBottom: 14 }}>تواصل معنا</h4>
              <div style={{ fontSize: 13, color: "#94A3B8", lineHeight: 2 }}>
                <div>info@mahfal.sa</div>
                <div>+966 50 000 0000</div>
              </div>
            </div>
          </div>

          {/* حقوق النشر */}
          <div style={{
            borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 18,
            display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10,
          }}>
            <span style={{ fontSize: 12, color: "#475569" }}>© {new Date().getFullYear()} محفل®. جميع الحقوق محفوظة</span>
            <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#475569" }}>
              <span>مدعوم بنظام</span>
              <img src="/nasaq-logo-white.png" alt="نسق" style={{ height: 14, width: 14, objectFit: "contain", opacity: 0.5 }} />
              <span>نسق</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
