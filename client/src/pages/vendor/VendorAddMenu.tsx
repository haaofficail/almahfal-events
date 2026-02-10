/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * VendorAddMenu — صفحة إضافة خدمة جديدة (تصميم مؤسسي فاخر)
 * Enterprise-grade service creation menu with compact card grid
 * ═══════════════════════════════════════════════════════════════════════════════
 */
import { Link } from "wouter";
import {
  CalendarCheck, Video, RefreshCw, Package, Gift,
  Layers, Flower2, PlusCircle, ArrowRight, Sparkles,
} from "lucide-react";

const N = {
  p: "var(--nasaq-primary)",
  pd: "var(--nasaq-primary-dark)",
  g: "var(--nasaq-gradient)",
  s: "var(--nasaq-surface)",
  b: "var(--nasaq-border-light)",
  t: "var(--nasaq-text)",
  ts: "var(--nasaq-text-secondary)",
  tm: "var(--nasaq-muted-text)",
  p50: "var(--nasaq-primary-50)",
  sc: "var(--nasaq-shadow-card)",
};

const serviceTypes = [
  {
    id: "booking",
    title: "خدمة حجز",
    desc: "قص شعر، استشارة، جلسة تصوير",
    icon: CalendarCheck,
    path: "/vendor/add/service",
    accent: "var(--nasaq-primary)",
  },
  {
    id: "online",
    title: "جلسة أونلاين",
    desc: "تدريب عن بُعد، استشارة افتراضية",
    icon: Video,
    path: "/vendor/add/online-session",
    accent: "#6366f1",
  },
  {
    id: "subscription",
    title: "اشتراك",
    desc: "اشتراك شهري أو سنوي",
    icon: RefreshCw,
    path: "/vendor/add/subscription",
    accent: "#10b981",
  },
  {
    id: "product",
    title: "منتج",
    desc: "تيشيرت، مجموعة منتجات",
    icon: Package,
    path: "/vendor/add/product",
    accent: "#f59e0b",
  },
  {
    id: "gift",
    title: "قسيمة هدية",
    desc: "قسائم هدايا بمبالغ ثابتة",
    icon: Gift,
    path: "/vendor/add/gift",
    accent: "#ef4444",
  },
  {
    id: "package",
    title: "باقة",
    desc: "باقة ٤ جلسات، باقة علاجية",
    icon: Layers,
    path: "/vendor/add/package",
    accent: "#8b5cf6",
  },
  {
    id: "flowers",
    title: "محل ورد",
    desc: "مخزون، باقات، فازات، توصيل",
    icon: Flower2,
    path: "/vendor/flowers",
    accent: "#ec4899",
  },
];

export default function VendorAddMenu() {
  return (
    <div className="p-5 md:p-6 lg:p-8" dir="rtl" style={{ fontFamily: "var(--nasaq-font-family-base)" }}>
      {/* Page Header — compact */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-4 h-4" style={{ color: N.p }} />
          <h1
            className="text-lg font-bold tracking-tight"
            style={{ color: N.t, fontFamily: "var(--nasaq-font-family-heading)" }}
          >
            إضافة خدمة جديدة
          </h1>
        </div>
        <p className="text-xs" style={{ color: N.ts }}>
          اختر نوع الخدمة التي تريد إضافتها لمنشأتك
        </p>
      </div>

      {/* Service Type Grid — compact cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-5">
        {serviceTypes.map((svc) => {
          const Icon = svc.icon;
          return (
            <Link key={svc.id} href={svc.path}>
              <div
                className="group relative rounded-xl p-4 transition-all duration-200 cursor-pointer hover:shadow-md hover:-translate-y-0.5"
                style={{
                  background: N.s,
                  border: `1px solid ${N.b}`,
                  boxShadow: N.sc,
                }}
              >
                {/* Icon */}
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center mb-3 transition-transform duration-200 group-hover:scale-110"
                  style={{ background: `${svc.accent}12` }}
                >
                  <Icon className="w-4.5 h-4.5" style={{ color: svc.accent }} />
                </div>

                {/* Text */}
                <h3
                  className="text-[13px] font-semibold mb-0.5 leading-tight"
                  style={{ color: N.t, fontFamily: "var(--nasaq-font-family-heading)" }}
                >
                  {svc.title}
                </h3>
                <p className="text-[10px] leading-relaxed" style={{ color: N.tm }}>
                  {svc.desc}
                </p>

                {/* Hover arrow */}
                <ArrowRight
                  className="absolute top-4 left-4 w-3.5 h-3.5 opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-60 group-hover:translate-x-0 rtl:rotate-180"
                  style={{ color: svc.accent }}
                />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Bulk action — subtle link */}
      <div
        className="rounded-xl p-3.5 flex items-center justify-between transition-all hover:shadow-sm cursor-pointer"
        style={{ background: N.s, border: `1px solid ${N.b}` }}
      >
        <Link href="/vendor/add/bulk-services" className="flex items-center gap-3 flex-1">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: N.p50 }}
          >
            <PlusCircle className="w-4 h-4" style={{ color: N.p }} />
          </div>
          <div>
            <span className="text-xs font-medium" style={{ color: N.t }}>
              إضافة خدمات حجز متعددة
            </span>
            <p className="text-[10px]" style={{ color: N.tm }}>
              رفع عدة خدمات دفعة واحدة
            </p>
          </div>
        </Link>
        <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" style={{ color: N.tm }} />
      </div>
    </div>
  );
}
