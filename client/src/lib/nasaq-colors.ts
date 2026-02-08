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
  violet: "var(--nasaq-primary)",
  indigo: "var(--nasaq-primary-dark)",
  violetDark: "var(--nasaq-primary-dark)",
  indigoDark: "var(--nasaq-primary-dark)",
  violetLight: "var(--souq-accent)",
  indigoLight: "#818CF8",
  
  // ألوان الخلفية
  bgWarm: "var(--background)",
  bgViolet: "var(--nasaq-bg-light)",
  bgIndigo: "var(--nasaq-bg-light)",
  
  // ألوان النص
  textPrimary: "#1C1917",
  textSecondary: "#44403C",
  textMuted: "#78716C",
  textSubtle: "#A8A29E",
  
  // ألوان الحدود
  border: "var(--nasaq-border)",
  borderLight: "var(--nasaq-border-light)",
  borderAccent: "var(--souq-bg-light)",
  
  // التدرجات الرسمية
  gradient: "var(--nasaq-gradient)",
  gradientHover: "var(--nasaq-gradient-hover)",
  gradientSoft: "var(--nasaq-gradient-soft)",
  gradientBg: "linear-gradient(to bottom right, var(--nasaq-bg-light), var(--nasaq-bg-light), var(--background))",
  gradientHeader: "var(--nasaq-gradient)",
  
  // الظلال
  shadowSm: "var(--nasaq-shadow-sm)",
  shadowMd: "var(--nasaq-shadow-md)",
  shadowLg: "var(--nasaq-shadow-lg)",
  shadowGlow: "var(--nasaq-shadow-glow)",
  
  // أنماط الحالات
  status: {
    pending: { bg: 'var(--color-warning-light)', text: '#92400E', gradient: 'linear-gradient(135deg, var(--color-warning-light) 0%, var(--color-warning-light) 100%)' },
    confirmed: { bg: 'var(--souq-bg-light)', text: "var(--nasaq-primary-dark)", gradient: 'linear-gradient(135deg, var(--souq-bg-light) 0%, #C4B5FD 100%)' },
    inProgress: { bg: 'var(--nasaq-bg-light)', text: 'var(--nasaq-primary-dark)', gradient: 'linear-gradient(135deg, var(--nasaq-bg-light) 0%, var(--nasaq-border-light) 100%)' },
    completed: { bg: 'var(--color-success-light)', text: '#065F46', gradient: 'linear-gradient(135deg, var(--color-success-light) 0%, #A7F3D0 100%)' },
    cancelled: { bg: 'var(--color-danger-light)', text: '#991B1B', gradient: 'linear-gradient(135deg, var(--color-danger-light) 0%, var(--color-danger-light) 100%)' },
  },
  
  // أنماط البطاقات
  card: {
    bg: "white",
    border: "var(--nasaq-border)",
    shadow: "var(--nasaq-shadow-sm)",
    hoverShadow: "var(--nasaq-shadow-md)",
    radius: "1.5rem",
  },
  
  // أنماط الأزرار
  button: {
    primary: {
      bg: "var(--nasaq-gradient)",
      hoverBg: "var(--nasaq-gradient-hover)",
      text: "white",
      shadow: "var(--nasaq-shadow-glow)",
    },
    secondary: {
      bg: "transparent",
      border: "var(--souq-bg-light)",
      text: "var(--nasaq-primary)",
      hoverBg: "var(--nasaq-bg-light)",
    },
    ghost: {
      bg: "transparent",
      text: "#44403C",
      hoverBg: "var(--nasaq-bg-light)",
      hoverText: "var(--nasaq-primary)",
    },
  },
  
  // أنماط الإدخال
  input: {
    bg: "white",
    border: "#E7E5E4",
    focusBorder: "var(--nasaq-primary)",
    focusRing: "var(--nasaq-primary) / 0.1",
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
