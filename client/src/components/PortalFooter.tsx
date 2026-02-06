/**
 * PortalFooter — Footer موحد لكل البوابات الثلاث
 * تصميم أنيق فاخر بسيط
 */
import { Link } from "wouter";
import { ShellType } from "./AutoAppShell";

const FOOTER_CONFIG = {
  mahfal: {
    logo: "/mahfal-logo-color.png",
    name: "محفل",
    desc: "المنصة الأولى لتنظيم المناسبات في المملكة العربية السعودية.",
    accentClass: "text-[oklch(0.35_0.14_350)]",
    links: [
      { href: "/mahfal", label: "الرئيسية" },
      { href: "/mahfal/events", label: "فعالياتي" },
      { href: "/mahfal/bookings", label: "حجوزاتي" },
      { href: "/souq", label: "السوق" },
    ],
  },
  souq: {
    logo: "/souq-logo.png",
    name: "السوق",
    desc: "سوق متكامل لخدمات المناسبات — قاعات، تصوير، ضيافة، ديكور وأكثر.",
    accentClass: "text-[oklch(0.42_0.25_295)]",
    links: [
      { href: "/souq", label: "الرئيسية" },
      { href: "/souq/services", label: "الخدمات" },
      { href: "/souq/offers", label: "العروض" },
      { href: "/souq/stores", label: "المتاجر" },
    ],
  },
  nasaq: {
    logo: "/nasaq-logo.png",
    name: "نسق",
    desc: "نظام متكامل لإدارة أعمال الموردين — حجوزات، فواتير، تقارير مالية.",
    accentClass: "text-[oklch(0.45_0.22_260)]",
    links: [
      { href: "/nasaq", label: "الرئيسية" },
      { href: "/nasaq/join", label: "انضم كمورد" },
    ],
  },
};

const COMMON_LINKS = [
  { href: "/about", label: "عن المنصة" },
  { href: "/faq", label: "الأسئلة الشائعة" },
  { href: "/terms", label: "الشروط والأحكام" },
  { href: "/privacy", label: "سياسة الخصوصية" },
];

const PORTAL_LINKS = [
  { href: "/mahfal", label: "محفل — للعملاء" },
  { href: "/souq", label: "السوق — للتصفح والحجز" },
  { href: "/nasaq", label: "نسق — للموردين" },
];

interface PortalFooterProps {
  portal: Exclude<ShellType, "none">;
}

export function PortalFooter({ portal }: PortalFooterProps) {
  const config = FOOTER_CONFIG[portal];

  return (
    <footer className="border-t border-border bg-[oklch(0.97_0.004_60)]">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-10 md:py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-3">
              <img src={config.logo} alt={config.name} className="h-7 w-7 rounded-lg object-contain" />
              <span className={`text-sm font-bold ${config.accentClass}`}>{config.name}</span>
            </Link>
            <p className="text-xs text-muted-foreground leading-relaxed">{config.desc}</p>
          </div>

          {/* Portal Links */}
          <div>
            <h4 className="text-xs font-semibold text-foreground mb-3 uppercase tracking-wider">التنقل</h4>
            <ul className="space-y-2">
              {config.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Common Links */}
          <div>
            <h4 className="text-xs font-semibold text-foreground mb-3 uppercase tracking-wider">روابط مهمة</h4>
            <ul className="space-y-2">
              {COMMON_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* All Portals */}
          <div>
            <h4 className="text-xs font-semibold text-foreground mb-3 uppercase tracking-wider">الأنظمة</h4>
            <ul className="space-y-2">
              {PORTAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-border flex flex-col md:flex-row items-center justify-between gap-2">
          <p className="text-[11px] text-muted-foreground">
            © {new Date().getFullYear()} محفل®. جميع الحقوق محفوظة.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-[11px] text-muted-foreground hover:text-foreground transition-colors">
              الصفحة الرئيسية
            </Link>
            <span className="text-[11px] text-muted-foreground">
              مدعوم بنظام <span className={`font-semibold ${FOOTER_CONFIG.nasaq.accentClass}`}>نسق</span>®
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
