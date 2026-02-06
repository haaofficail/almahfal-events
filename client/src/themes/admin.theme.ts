/**
 * Admin Theme - الأدمن
 * 
 * التصميم: محايد، احترافي، مدمج
 * الهوية: Enterprise Dashboard Style
 * التركيز: Desktop-First، كثافة عالية
 * الحجم: مدمج (Dense) للإنتاجية
 * 
 * المرجع: Enterprise Admin Panels
 */

export const adminTheme = {
  // 🎨 الألوان (محايدة واحترافية)
  colors: {
    // الألوان الأساسية (أزرق محايد)
    primary: "#3B82F6",       // أزرق احترافي
    primaryHover: "#2563EB",  // أزرق داكن
    primaryLight: "#60A5FA",  // أزرق فاتح
    
    secondary: "#6B7280",     // رمادي محايد
    secondaryHover: "#4B5563", // رمادي داكن
    secondaryLight: "#9CA3AF", // رمادي فاتح
    
    accent: "#10B981",        // أخضر للنجاح
    accentHover: "#059669",   // أخضر داكن
    accentLight: "#34D399",   // أخضر فاتح
    
    // الخلفيات
    background: "#FFFFFF",    // أبيض نقي
    backgroundSecondary: "#F9FAFB", // رمادي فاتح جداً
    backgroundTertiary: "#F3F4F6",  // رمادي فاتح
    
    // النصوص
    text: "#111827",          // أسود للنصوص الرئيسية
    textSecondary: "#6B7280", // رمادي للنصوص الثانوية
    textMuted: "#9CA3AF",     // رمادي فاتح للنصوص الخافتة
    textInverse: "#FFFFFF",   // أبيض للنصوص على خلفيات داكنة
    
    // الحدود
    border: "#E5E7EB",        // رمادي فاتح للحدود
    borderHover: "#D1D5DB",   // رمادي متوسط عند التمرير
    borderFocus: "#3B82F6",   // أزرق عند التركيز
    
    // الحالات
    success: "#10B981",       // أخضر للنجاح
    successLight: "#D1FAE5",  // أخضر فاتح
    error: "#EF4444",         // أحمر للأخطاء
    errorLight: "#FEE2E2",    // أحمر فاتح
    warning: "#F59E0B",       // برتقالي للتحذيرات
    warningLight: "#FEF3C7",  // برتقالي فاتح
    info: "#3B82F6",          // أزرق للمعلومات
    infoLight: "#DBEAFE",     // أزرق فاتح
  },
  
  // 📝 الخطوط (احترافية وواضحة)
  fonts: {
    // العائلات
    primary: "'Inter', 'Cairo', sans-serif",
    secondary: "'Roboto', 'Tajawal', sans-serif",
    mono: "'Fira Code', 'Courier New', monospace",
    
    // الأحجام (مدمجة للإنتاجية)
    sizes: {
      xs: "0.75rem",    // 12px
      sm: "0.875rem",   // 14px
      base: "0.9375rem", // 15px (مدمج)
      lg: "1rem",       // 16px
      xl: "1.125rem",   // 18px
      "2xl": "1.25rem", // 20px
      "3xl": "1.5rem",  // 24px
      "4xl": "1.875rem", // 30px
    },
    
    // الأوزان
    weights: {
      light: 300,
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    
    // ارتفاع السطر
    lineHeights: {
      tight: 1.25,
      normal: 1.4,   // مدمج
      relaxed: 1.6,
    },
  },
  
  // 📏 المسافات (مدمجة)
  spacing: {
    xs: "0.25rem",   // 4px
    sm: "0.5rem",    // 8px
    md: "0.75rem",   // 12px (مدمج)
    lg: "1rem",      // 16px
    xl: "1.5rem",    // 24px
    "2xl": "2rem",   // 32px
    "3xl": "3rem",   // 48px
  },
  
  // 🎭 الظلال (خفيفة)
  shadows: {
    none: "none",
    sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    base: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
    md: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
  },
  
  // 🔲 الحدود
  borders: {
    widths: {
      none: "0",
      thin: "1px",
      medium: "2px",
    },
    
    radius: {
      none: "0",
      sm: "0.25rem",   // 4px
      base: "0.375rem", // 6px
      md: "0.5rem",    // 8px
      lg: "0.75rem",   // 12px
    },
  },
  
  // ⚡ الانتقالات (سريعة)
  transitions: {
    durations: {
      fast: "100ms",
      base: "150ms",
      slow: "200ms",
    },
    
    timings: {
      linear: "linear",
      easeOut: "cubic-bezier(0, 0, 0.2, 1)",
    },
  },
  
  // 🎯 الأيقونات
  icons: {
    sizes: {
      xs: "0.875rem", // 14px
      sm: "1rem",     // 16px
      base: "1.25rem", // 20px
      lg: "1.5rem",   // 24px
    },
  },
  
  // 📦 البطاقات (مدمجة)
  cards: {
    padding: {
      sm: "0.75rem",  // 12px
      base: "1rem",   // 16px
      lg: "1.25rem",  // 20px
    },
    
    shadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
    border: "1px solid #E5E7EB",
    borderRadius: "0.5rem", // 8px
  },
  
  // 🔘 الأزرار (مدمجة)
  buttons: {
    sizes: {
      sm: {
        padding: "0.375rem 0.75rem",
        fontSize: "0.875rem",
        height: "2rem",
      },
      base: {
        padding: "0.5rem 1rem",
        fontSize: "0.9375rem",
        height: "2.25rem",
      },
      lg: {
        padding: "0.625rem 1.25rem",
        fontSize: "1rem",
        height: "2.5rem",
      },
    },
    
    variants: {
      primary: {
        background: "#3B82F6",
        backgroundHover: "#2563EB",
        text: "#FFFFFF",
        border: "none",
      },
      secondary: {
        background: "#6B7280",
        backgroundHover: "#4B5563",
        text: "#FFFFFF",
        border: "none",
      },
      outline: {
        background: "transparent",
        backgroundHover: "#F9FAFB",
        text: "#3B82F6",
        border: "1px solid #3B82F6",
      },
      ghost: {
        background: "transparent",
        backgroundHover: "#F9FAFB",
        text: "#6B7280",
        border: "none",
      },
    },
  },
  
  // 📊 الجداول (مدمجة جداً)
  tables: {
    density: "compact",
    
    padding: {
      cell: "0.5rem 0.75rem",  // 8px 12px
      header: "0.625rem 0.75rem", // 10px 12px
    },
    
    headerBackground: "#F9FAFB",
    rowHoverBackground: "#F3F4F6",
    borderColor: "#E5E7EB",
    
    fontSize: "0.875rem", // 14px
  },
  
  // 📱 Breakpoints (Desktop-First)
  breakpoints: {
    sm: "640px",
    md: "768px",
    lg: "1024px",
    xl: "1280px",
    "2xl": "1536px",
  },
  
  // 🎨 Layout (Enterprise Dashboard)
  layout: {
    sidebar: {
      width: "16rem",      // 256px
      widthCollapsed: "4rem", // 64px
      background: "#FFFFFF",
      border: "1px solid #E5E7EB",
    },
    
    topbar: {
      height: "4rem",      // 64px
      background: "#FFFFFF",
      border: "1px solid #E5E7EB",
    },
    
    content: {
      padding: "1.5rem",   // 24px
      maxWidth: "100%",
    },
  },
} as const;

export type AdminTheme = typeof adminTheme;
