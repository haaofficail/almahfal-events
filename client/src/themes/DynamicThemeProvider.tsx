import { useEffect, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

/**
 * DynamicThemeProvider
 * يحمل إعدادات الثيم من DB ويطبقها كـ CSS variables على :root
 * يحدد البوابة الحالية من URL ويطبق ثيمها
 */

// خريطة ربط: DB key → CSS variable name
const KEY_TO_VAR: Record<string, string> = {
  // ألوان أساسية
  primary_color: "primary",
  primary_dark: "primary-dark",
  primary_light: "primary-light",
  accent_color: "accent",
  // خلفيات
  background: "bg-light",
  bg_light: "bg-light",
  // تدرجات
  gradient: "gradient",
  gradient_hover: "gradient-hover",
  gradient_soft: "gradient-soft",
  gradient_bg: "gradient-bg",
  // حدود
  border_color: "border",
  border_light: "border-light",
  border_accent: "border-accent",
  border_radius: "border-radius",
  // ظلال
  shadow_sm: "shadow-sm",
  shadow_md: "shadow-md",
  shadow_lg: "shadow-lg",
  shadow_glow: "shadow-glow",
};

// خريطة المتغيرات العامة (لا تحتاج prefix)
const GLOBAL_KEYS: Record<string, string> = {
  background: "--background",
  foreground: "--foreground",
  font_family: "--font-family",
  font_size_base: "--font-size-base",
};

function detectPortal(pathname: string): "mahfal" | "souq" | "nasaq" {
  if (pathname.startsWith("/vendor") || pathname.startsWith("/nasaq")) return "nasaq";
  if (pathname.startsWith("/marketplace") || pathname.startsWith("/souq") || pathname.startsWith("/offers")) return "souq";
  return "mahfal";
}

export default function DynamicThemeProvider({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const portal = useMemo(() => detectPortal(location), [location]);

  const { data: themeSettings } = trpc.theme.getPublicTheme.useQuery(undefined, {
    staleTime: 5 * 60 * 1000, // cache 5 دقائق
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (!themeSettings || themeSettings.length === 0) return;

    const root = document.documentElement;

    // تطبيق إعدادات البوابة الحالية
    const portalSettings = themeSettings.filter((s: any) => s.portal === portal);

    for (const setting of portalSettings) {
      const { settingKey, settingValue } = setting;
      if (!settingValue) continue;

      // متغيرات عامة
      if (GLOBAL_KEYS[settingKey]) {
        root.style.setProperty(GLOBAL_KEYS[settingKey], settingValue);
      }

      // متغيرات خاصة بالبوابة
      const varSuffix = KEY_TO_VAR[settingKey];
      if (varSuffix) {
        root.style.setProperty(`--${portal}-${varSuffix}`, settingValue);
      }

      // شعار ومقاسات
      if (settingKey === "logo_url") {
        root.style.setProperty(`--${portal}-logo`, `url(${settingValue})`);
      }
      if (settingKey === "banner_url") {
        root.style.setProperty(`--${portal}-banner`, `url(${settingValue})`);
      }
    }
  }, [themeSettings, portal]);

  return <>{children}</>;
}
