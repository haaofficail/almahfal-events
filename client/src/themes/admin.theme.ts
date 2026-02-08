/**
 * Admin Theme - الأدمن (محدّث)
 * 
 * الهوية: أزرق محايد احترافي فاخر
 * الفلسفة: محايد، أنيق، عصري، نظيف، احترافي
 * التركيز: Desktop-First، كثافة متوازنة
 * 
 * المرجع: DESIGN_SYSTEM.md
 */

export const adminTheme = {
  // 🎨 الألوان (أزرق محايد فاخر)
  colors: {
    // الألوان الأساسية (Gradients احترافية)
    primary: {
      gradient: "linear-gradient(135deg, var(--color-primary) 0%, #60A5FA 100%)",
      solid: "var(--color-primary)",
      light: "#60A5FA",
      dark: "#2563EB",
      rgb: "59, 130, 246",
    },
    
    secondary: {
      gradient: "linear-gradient(90deg, var(--color-text-secondary) 0%, var(--color-text-muted) 100%)",
      solid: "var(--color-text-secondary)",
      light: "var(--color-text-muted)",
      dark: "#4B5563",
      rgb: "107, 114, 128",
    },
    
    accent: {
      gradient: "linear-gradient(135deg, var(--color-success) 0%, #34D399 100%)",
      solid: "var(--color-success)",
      light: "#34D399",
      dark: "var(--color-success-dark)",
      rgb: "16, 185, 129",
    },
    
    // الخلفيات (نظيفة ومريحة)
    background: {
      primary: "white",
      secondary: "#F9FAFB",
      tertiary: "var(--color-bg-subtle-2)",
      elevated: "white",
      overlay: "rgba(0, 0, 0, 0.5)",
      gradientSubtle: "linear-gradient(180deg, white 0%, #F9FAFB 100%)",
    },
    
    // النصوص (واضحة ومقروءة)
    text: {
      primary: "var(--color-text-primary)",
      secondary: "var(--color-text-secondary)",
      tertiary: "var(--color-text-muted)",
      inverse: "white",
      muted: "var(--color-border)",
      accent: "var(--color-primary)",
    },
    
    // الحدود (رقيقة وأنيقة)
    border: {
      light: "rgba(0, 0, 0, 0.06)",
      base: "rgba(0, 0, 0, 0.10)",
      dark: "rgba(0, 0, 0, 0.18)",
      primary: "rgba(59, 130, 246, 0.3)",
    },
    
    // الحالات (ملونة وواضحة)
    success: {
      solid: "var(--color-success)",
      light: "var(--color-success-light)",
      dark: "var(--color-success-dark)",
      gradient: "linear-gradient(135deg, var(--color-success-light) 0%, #A7F3D0 100%)",
    },
    
    error: {
      solid: "var(--color-danger)",
      light: "var(--color-danger-light)",
      dark: "var(--color-danger)",
      gradient: "linear-gradient(135deg, var(--color-danger-light) 0%, var(--color-danger-light) 100%)",
    },
    
    warning: {
      solid: "var(--color-warning)",
      light: "var(--color-warning-light)",
      dark: "var(--color-warning-dark)",
      gradient: "linear-gradient(135deg, var(--color-warning-light) 0%, var(--color-warning-light) 100%)",
    },
    
    info: {
      solid: "var(--color-primary)",
      light: "var(--color-info-light)",
      dark: "#2563EB",
      gradient: "linear-gradient(135deg, var(--color-info-light) 0%, #BFDBFE 100%)",
    },
  },
  
  // 📝 الخطوط (راقية وواضحة)
  fonts: {
    // العائلات
    primary: "'Inter', 'Cairo', sans-serif",
    secondary: "'Roboto', 'Tajawal', sans-serif",
    english: "'Inter', 'SF Pro Display', system-ui",
    mono: "'Fira Code', 'JetBrains Mono', monospace",
    
    // الأحجام (Modular Scale 1.2 - مدمج)
    sizes: {
      xs: "0.75rem",      // 12px
      sm: "0.875rem",     // 14px
      base: "0.9375rem",  // 15px (مدمج)
      lg: "1.125rem",     // 18px
      xl: "1.375rem",     // 22px
      "2xl": "1.625rem",  // 26px
      "3xl": "2rem",      // 32px
      "4xl": "2.5rem",    // 40px
      "5xl": "3rem",      // 48px
      "6xl": "3.75rem",   // 60px
    },
    
    // الأوزان
    weights: {
      light: 300,
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
      extrabold: 800,
    },
    
    // ارتفاع السطر
    lineHeights: {
      tight: 1.25,
      normal: 1.5,
      relaxed: 1.75,
    },
  },
  
  // 📏 المسافات (Base Unit: 4px)
  spacing: {
    0: "0",
    1: "0.25rem",   // 4px
    2: "0.5rem",    // 8px
    3: "0.75rem",   // 12px
    4: "1rem",      // 16px
    5: "1.25rem",   // 20px
    6: "1.5rem",    // 24px
    8: "2rem",      // 32px
    10: "2.5rem",   // 40px
    12: "3rem",     // 48px
    16: "4rem",     // 64px
    20: "5rem",     // 80px
    24: "6rem",     // 96px
    32: "8rem",     // 128px
    40: "10rem",    // 160px
    48: "12rem",    // 192px
  },
  
  // 🎭 الظلال (ناعمة ومحايدة)
  shadows: {
    none: "none",
    level1: "0 1px 2px rgba(0,0,0,0.04), 0 1px 1px rgba(0,0,0,0.02)",
    level2: "0 2px 4px rgba(0,0,0,0.06), 0 2px 2px rgba(0,0,0,0.03)",
    level3: "0 4px 8px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04)",
    level4: "0 8px 16px rgba(0,0,0,0.10), 0 4px 8px rgba(0,0,0,0.05)",
    level5: "0 12px 24px rgba(0,0,0,0.12), 0 6px 12px rgba(0,0,0,0.06)",
    level6: "0 16px 32px rgba(0,0,0,0.14), 0 8px 16px rgba(0,0,0,0.07)",
    level7: "0 24px 48px rgba(0,0,0,0.16), 0 12px 24px rgba(0,0,0,0.08)",
    
    // Colored Shadows
    primary: "0 4px 12px rgba(59, 130, 246, 0.15)",
    success: "0 4px 12px rgba(16, 185, 129, 0.15)",
    error: "0 4px 12px rgba(239, 68, 68, 0.15)",
    warning: "0 4px 12px rgba(245, 158, 11, 0.15)",
  },
  
  // 🔲 الحدود
  borders: {
    widths: {
      none: "0",
      hairline: "0.5px",
      thin: "1px",
      medium: "1.5px",
      thick: "2px",
      bold: "4px",
    },
    
    radius: {
      none: "0",
      xs: "0.125rem",   // 2px
      sm: "0.25rem",    // 4px
      base: "0.375rem", // 6px
      md: "0.5rem",     // 8px
      lg: "0.75rem",    // 12px
      xl: "1rem",       // 16px
      "2xl": "1.5rem",  // 24px
      "3xl": "2rem",    // 32px
      full: "9999px",
    },
  },
  
  // ⚡ الانتقالات (سلسة وسريعة)
  transitions: {
    durations: {
      instant: "0ms",
      fast: "100ms",
      base: "150ms",
      slow: "200ms",
      slower: "300ms",
      slowest: "500ms",
    },
    
    timings: {
      linear: "linear",
      easeIn: "cubic-bezier(0.4, 0, 1, 1)",
      easeOut: "cubic-bezier(0, 0, 0.2, 1)",
      easeInOut: "cubic-bezier(0.4, 0, 0.2, 1)",
      bounce: "cubic-bezier(0.68, -0.55, 0.265, 1.55)",
      elastic: "cubic-bezier(0.175, 0.885, 0.32, 1.275)",
    },
  },
  
  // 🎯 الأيقونات
  icons: {
    sizes: {
      xs: "0.875rem",  // 14px
      sm: "1rem",      // 16px
      base: "1.25rem", // 20px
      lg: "1.5rem",    // 24px
      xl: "2rem",      // 32px
      "2xl": "3rem",   // 48px
    },
    
    strokeWidth: "1.5px",
    lineCap: "round",
    lineJoin: "round",
  },
  
  // 📦 البطاقات
  cards: {
    flat: {
      background: "white",
      border: "1px solid rgba(0, 0, 0, 0.10)",
      shadow: "none",
      hoverShadow: "0 1px 2px rgba(0,0,0,0.04), 0 1px 1px rgba(0,0,0,0.02)",
    },
    
    elevated: {
      background: "white",
      border: "none",
      shadow: "0 2px 4px rgba(0,0,0,0.06), 0 2px 2px rgba(0,0,0,0.03)",
      hoverShadow: "0 4px 8px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04)",
      hoverTransform: "translateY(-2px)",
    },
    
    outlined: {
      background: "transparent",
      border: "2px solid var(--color-primary)",
      shadow: "none",
      hoverBackground: "rgba(59, 130, 246, 0.05)",
    },
    
    gradient: {
      background: "linear-gradient(135deg, var(--color-primary) 0%, #60A5FA 100%)",
      border: "none",
      shadow: "0 4px 12px rgba(59, 130, 246, 0.15)",
      hoverBrightness: "1.05",
    },
    
    padding: {
      sm: "0.75rem",   // 12px
      base: "1rem",    // 16px
      lg: "1.25rem",   // 20px
      xl: "1.5rem",    // 24px
    },
    
    borderRadius: "0.5rem", // 8px
  },
  
  // 🔘 الأزرار
  buttons: {
    sizes: {
      sm: {
        padding: "0.375rem 0.75rem",  // 6px 12px
        fontSize: "0.875rem",         // 14px
        height: "2rem",               // 32px
        iconSize: "0.875rem",         // 14px
      },
      base: {
        padding: "0.5rem 1rem",       // 8px 16px
        fontSize: "0.9375rem",        // 15px
        height: "2.25rem",            // 36px
        iconSize: "1rem",             // 16px
      },
      lg: {
        padding: "0.625rem 1.25rem",  // 10px 20px
        fontSize: "1rem",             // 16px
        height: "2.5rem",             // 40px
        iconSize: "1.25rem",          // 20px
      },
    },
    
    variants: {
      primary: {
        background: "linear-gradient(135deg, var(--color-primary) 0%, #60A5FA 100%)",
        color: "white",
        border: "none",
        shadow: "0 2px 4px rgba(0,0,0,0.06), 0 2px 2px rgba(0,0,0,0.03)",
        hoverShadow: "0 4px 8px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04)",
        hoverTransform: "translateY(-1px)",
        hoverBrightness: "1.05",
      },
      
      secondary: {
        background: "transparent",
        color: "var(--color-primary)",
        border: "1.5px solid var(--color-primary)",
        shadow: "none",
        hoverBackground: "rgba(59, 130, 246, 0.08)",
        hoverBorderColor: "#2563EB",
      },
      
      ghost: {
        background: "transparent",
        color: "var(--color-text-secondary)",
        border: "none",
        shadow: "none",
        hoverBackground: "rgba(0, 0, 0, 0.05)",
        hoverColor: "var(--color-text-primary)",
      },
      
      danger: {
        background: "linear-gradient(135deg, var(--color-danger) 0%, var(--color-danger-alt) 100%)",
        color: "white",
        border: "none",
        shadow: "0 4px 12px rgba(239, 68, 68, 0.15)",
        hoverBrightness: "1.05",
      },
    },
    
    borderRadius: "0.375rem", // 6px
    fontWeight: 600,
    transition: "all 150ms cubic-bezier(0, 0, 0.2, 1)",
  },
  
  // 📊 الجداول
  tables: {
    comfortable: {
      rowHeight: "3rem",          // 48px (مدمج)
      cellPadding: "0.75rem 1rem", // 12px 16px
      fontSize: "0.875rem",       // 14px
      border: "1px solid rgba(0, 0, 0, 0.10)",
      
      header: {
        background: "rgba(59, 130, 246, 0.05)",
        fontWeight: 600,
        color: "var(--color-primary)",
      },
      
      rowHover: {
        background: "rgba(59, 130, 246, 0.05)",
        shadow: "0 1px 2px rgba(0,0,0,0.04), 0 1px 1px rgba(0,0,0,0.02)",
      },
    },
  },
  
  // 📱 Breakpoints (Desktop-First)
  breakpoints: {
    xs: "320px",
    sm: "640px",
    md: "768px",
    lg: "1024px",
    xl: "1280px",
    "2xl": "1536px",
  },
  
  // 🎨 Layout (Enterprise Dashboard)
  layout: {
    sidebar: {
      width: "16rem",             // 256px
      widthCollapsed: "4rem",     // 64px
      background: "white",
      shadow: "0 2px 4px rgba(0,0,0,0.06), 0 2px 2px rgba(0,0,0,0.03)",
      padding: "1rem",            // 16px
    },
    
    topbar: {
      height: "4rem",             // 64px
      background: "white",
      shadow: "0 1px 2px rgba(0,0,0,0.04), 0 1px 1px rgba(0,0,0,0.02)",
      padding: "1rem",            // 16px
    },
    
    content: {
      padding: "1.5rem",          // 24px
      paddingMobile: "1rem",      // 16px
      maxWidth: "100%",
      background: "#F9FAFB",
    },
    
    container: {
      maxWidth: "1536px",
      padding: "1.5rem",          // 24px
      paddingMobile: "1rem",      // 16px
    },
  },
  
  // 🎭 Z-Index System
  zIndex: {
    base: 0,
    dropdown: 1000,
    sticky: 1100,
    fixed: 1200,
    modalBackdrop: 1300,
    modal: 1400,
    popover: 1500,
    tooltip: 1600,
  },
} as const;

export type AdminTheme = typeof adminTheme;
