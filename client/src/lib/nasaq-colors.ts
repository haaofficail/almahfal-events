/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نَسق - ألوان الهوية البصرية الرسمية
 * Nasaq Official Brand Colors
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * هذا الملف يحتوي على جميع ألوان نسق الرسمية
 * يجب استخدامه في جميع صفحات نسق لضمان التناسق
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

export const NASAQ_COLORS = {
  // الألوان الأساسية من الشعار
  violet: "oklch(0.52 0.18 240)",
  indigo: "oklch(0.48 0.18 240)",
  violetDark: "oklch(0.44 0.18 240)",
  indigoDark: "oklch(0.44 0.18 240)",
  violetLight: "var(--souq-accent)",
  indigoLight: "#818CF8",
  
  // ألوان الخلفية
  bgWarm: "#FAFAF9",
  bgViolet: "#FAF5FF",
  bgIndigo: "#EEF2FF",
  
  // ألوان النص
  textPrimary: "#1C1917",
  textSecondary: "#44403C",
  textMuted: "#78716C",
  textSubtle: "#A8A29E",
  
  // ألوان الحدود
  border: "oklch(0.52 0.18 240 /, 0.06)",
  borderLight: "oklch(0.52 0.18 240 /, 0.08)",
  borderAccent: "#E9D5FF",
  
  // التدرجات الرسمية
  gradient: "linear-gradient(to left, oklch(0.52 0.18 240), oklch(0.48 0.18 240))",
  gradientHover: "linear-gradient(to left, #7C3AED, oklch(0.44 0.18 240))",
  gradientSoft: "linear-gradient(135deg, oklch(0.52 0.18 240 /, 0.08), rgba(99, 102, 241, 0.03))",
  gradientBg: "linear-gradient(to bottom right, #FAF5FF, #EEF2FF, #FAFAF9)",
  gradientHeader: "linear-gradient(to left, oklch(0.52 0.18 240), oklch(0.48 0.18 240))",
  
  // الظلال
  shadowSm: "0 2px 8px oklch(0.52 0.18 240 /, 0.04)",
  shadowMd: "0 4px 16px oklch(0.52 0.18 240 /, 0.08)",
  shadowLg: "0 8px 32px oklch(0.52 0.18 240 /, 0.12)",
  shadowGlow: "0 4px 16px oklch(0.52 0.18 240 /, 0.25)",
  
  // أنماط الحالات
  status: {
    pending: { bg: '#FEF3C7', text: '#92400E', gradient: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)' },
    confirmed: { bg: '#E9D5FF', text: "oklch(0.44 0.18 240)", gradient: 'linear-gradient(135deg, #E9D5FF 0%, #C4B5FD 100%)' },
    inProgress: { bg: '#EEF2FF', text: 'oklch(0.44 0.18 240)', gradient: 'linear-gradient(135deg, #EEF2FF 0%, #C7D2FE 100%)' },
    completed: { bg: '#D1FAE5', text: '#065F46', gradient: 'linear-gradient(135deg, #D1FAE5 0%, #A7F3D0 100%)' },
    cancelled: { bg: '#FEE2E2', text: '#991B1B', gradient: 'linear-gradient(135deg, #FEE2E2 0%, #FECACA 100%)' },
  },
  
  // أنماط البطاقات
  card: {
    bg: "white",
    border: "oklch(0.52 0.18 240 /, 0.06)",
    shadow: "0 2px 8px oklch(0.52 0.18 240 /, 0.04)",
    hoverShadow: "0 4px 16px oklch(0.52 0.18 240 /, 0.08)",
    radius: "1.5rem",
  },
  
  // أنماط الأزرار
  button: {
    primary: {
      bg: "linear-gradient(to left, oklch(0.52 0.18 240), oklch(0.48 0.18 240))",
      hoverBg: "linear-gradient(to left, #7C3AED, oklch(0.44 0.18 240))",
      text: "white",
      shadow: "0 4px 16px oklch(0.52 0.18 240 /, 0.25)",
    },
    secondary: {
      bg: "transparent",
      border: "#E9D5FF",
      text: "oklch(0.52 0.18 240)",
      hoverBg: "#FAF5FF",
    },
    ghost: {
      bg: "transparent",
      text: "#44403C",
      hoverBg: "#FAF5FF",
      hoverText: "oklch(0.52 0.18 240)",
    },
  },
  
  // أنماط الإدخال
  input: {
    bg: "white",
    border: "#E7E5E4",
    focusBorder: "oklch(0.52 0.18 240)",
    focusRing: "oklch(0.52 0.18 240 /, 0.1)",
    placeholder: "#A8A29E",
  },
} as const;

// تصدير الألوان كـ CSS Variables
export const nasaqCSSVariables = `
  --nasaq-violet: ${NASAQ_COLORS.violet};
  --nasaq-indigo: ${NASAQ_COLORS.indigo};
  --nasaq-violet-dark: ${NASAQ_COLORS.violetDark};
  --nasaq-indigo-dark: ${NASAQ_COLORS.indigoDark};
  --nasaq-violet-light: ${NASAQ_COLORS.violetLight};
  --nasaq-indigo-light: ${NASAQ_COLORS.indigoLight};
  --nasaq-bg-warm: ${NASAQ_COLORS.bgWarm};
  --nasaq-bg-violet: ${NASAQ_COLORS.bgViolet};
  --nasaq-bg-indigo: ${NASAQ_COLORS.bgIndigo};
  --nasaq-text-primary: ${NASAQ_COLORS.textPrimary};
  --nasaq-text-secondary: ${NASAQ_COLORS.textSecondary};
  --nasaq-text-muted: ${NASAQ_COLORS.textMuted};
  --nasaq-text-subtle: ${NASAQ_COLORS.textSubtle};
`;
