/**
 * Nasaq Theme - نسق (نظام الموردين والمنشآت)
 * 
 * الهوية: وردي-بنفسجي مبتكر مريح للعين
 * الفلسفة: جذاب، أنيق، عصري، يشجع على التسجيل
 * التركيز: Desktop + Mobile، تجربة احترافية
 * 
 * المرجع: https://getnasaq.com/nasaq?locale=ar + DESIGN_SYSTEM.md
 */

export const nasaqTheme = {
  // 🎨 الألوان (وردي-بنفسجي مبتكر)
  colors: {
    // الألوان الأساسية (Conic Gradient مبتكر)
    primary: {
      gradient: "conic-gradient(from 45deg, #EC4899 0%, #A855F7 50%, #EC4899 100%)",
      gradientLinear: "linear-gradient(135deg, #EC4899 0%, #A855F7 50%, #EC4899 100%)",
      solid: "#EC4899",
      purple: "#A855F7",
      light: "#F472B6",
      dark: "#DB2777",
      rgb: "236, 72, 153",
    },
    
    secondary: {
      gradient: "linear-gradient(90deg, #F472B6 0%, #C084FC 100%)",
      solid: "#F472B6",
      light: "#FBCFE8",
      dark: "#EC4899",
      rgb: "244, 114, 182",
    },
    
    accent: {
      // Mesh Gradient (ذهبي-وردي)
      gradient: "radial-gradient(circle at 30% 50%, #FBBF24 0%, #F59E0B 40%, #EC4899 100%)",
      solid: "#FBBF24",
      light: "#FDE68A",
      dark: "#F59E0B",
      rgb: "251, 191, 36",
    },
    
    // الخلفيات (نظيفة ومريحة)
    background: {
      primary: "#FFFFFF",
      secondary: "#FFF7FB",      // وردي فاتح جداً
      tertiary: "#FEF1F7",       // وردي فاتح
      elevated: "#FFFFFF",
      overlay: "rgba(236, 72, 153, 0.1)",
      gradientSubtle: "linear-gradient(180deg, #FFFFFF 0%, #FFF7FB 100%)",
    },
    
    // النصوص (واضحة ومقروءة)
    text: {
      primary: "#1F2937",
      secondary: "#6B7280",
      tertiary: "#9CA3AF",
      inverse: "#FFFFFF",
      muted: "#D1D5DB",
      accent: "#EC4899",        // للتأكيد
    },
    
    // الحدود (رقيقة وأنيقة)
    border: {
      light: "rgba(236, 72, 153, 0.08)",
      base: "rgba(236, 72, 153, 0.15)",
      dark: "rgba(236, 72, 153, 0.25)",
      primary: "rgba(236, 72, 153, 0.4)",
    },
    
    // الحالات (ملونة وواضحة)
    success: {
      solid: "#10B981",
      light: "#D1FAE5",
      dark: "#059669",
      gradient: "linear-gradient(135deg, #D1FAE5 0%, #A7F3D0 100%)",
    },
    
    error: {
      solid: "#EF4444",
      light: "#FEE2E2",
      dark: "#DC2626",
      gradient: "linear-gradient(135deg, #FEE2E2 0%, #FECACA 100%)",
    },
    
    warning: {
      solid: "#F59E0B",
      light: "#FEF3C7",
      dark: "#D97706",
      gradient: "linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)",
    },
    
    info: {
      solid: "#A855F7",
      light: "#F3E8FF",
      dark: "#9333EA",
      gradient: "linear-gradient(135deg, #F3E8FF 0%, #E9D5FF 100%)",
    },
  },
  
  // 📝 الخطوط (راقية وواضحة)
  fonts: {
    // العائلات
    primary: "'Cairo', 'Tajawal', sans-serif",
    secondary: "'Almarai', 'IBM Plex Sans Arabic', sans-serif",
    english: "'Inter', 'SF Pro Display', system-ui",
    mono: "'Fira Code', 'JetBrains Mono', monospace",
    
    // الأحجام (Modular Scale 1.25)
    sizes: {
      xs: "0.75rem",      // 12px
      sm: "0.875rem",     // 14px
      base: "1rem",       // 16px
      lg: "1.25rem",      // 20px
      xl: "1.5rem",       // 24px
      "2xl": "1.875rem",  // 30px
      "3xl": "2.25rem",   // 36px
      "4xl": "3rem",      // 48px
      "5xl": "3.75rem",   // 60px
      "6xl": "4.5rem",    // 72px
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
  
  // 🎭 الظلال (ناعمة ووردية)
  shadows: {
    none: "none",
    level1: "0 2px 4px rgba(236,72,153,0.06), 0 1px 2px rgba(236,72,153,0.03)",
    level2: "0 4px 8px rgba(236,72,153,0.08), 0 2px 4px rgba(236,72,153,0.04)",
    level3: "0 8px 16px rgba(236,72,153,0.10), 0 4px 8px rgba(236,72,153,0.05)",
    level4: "0 16px 32px rgba(236,72,153,0.14), 0 8px 16px rgba(236,72,153,0.07)",
    level5: "0 24px 48px rgba(236,72,153,0.18), 0 12px 24px rgba(236,72,153,0.09)",
    level6: "0 32px 64px rgba(236,72,153,0.22), 0 16px 32px rgba(236,72,153,0.11)",
    level7: "0 48px 96px rgba(236,72,153,0.26), 0 24px 48px rgba(236,72,153,0.13)",
    
    // Colored Shadows
    primary: "0 8px 24px rgba(236, 72, 153, 0.20)",
    purple: "0 8px 24px rgba(168, 85, 247, 0.20)",
    success: "0 8px 24px rgba(16, 185, 129, 0.15)",
    error: "0 8px 24px rgba(239, 68, 68, 0.15)",
    warning: "0 8px 24px rgba(245, 158, 11, 0.15)",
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
      base: "0.5rem",   // 8px
      md: "0.75rem",    // 12px
      lg: "1rem",       // 16px
      xl: "1.5rem",     // 24px
      "2xl": "2rem",    // 32px
      "3xl": "2.5rem",  // 40px
      full: "9999px",
    },
  },
  
  // ⚡ الانتقالات (سلسة وسريعة)
  transitions: {
    durations: {
      instant: "0ms",
      fast: "150ms",
      base: "200ms",
      slow: "300ms",
      slower: "500ms",
      slowest: "1000ms",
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
      xs: "1rem",      // 16px
      sm: "1.25rem",   // 20px
      base: "1.5rem",  // 24px
      lg: "2rem",      // 32px
      xl: "3rem",      // 48px
      "2xl": "4rem",   // 64px
    },
    
    strokeWidth: "1.5px",
    lineCap: "round",
    lineJoin: "round",
  },
  
  // 📦 البطاقات
  cards: {
    flat: {
      background: "#FFFFFF",
      border: "1px solid rgba(236, 72, 153, 0.12)",
      shadow: "none",
      hoverShadow: "0 2px 4px rgba(236,72,153,0.06), 0 1px 2px rgba(236,72,153,0.03)",
    },
    
    elevated: {
      background: "#FFFFFF",
      border: "none",
      shadow: "0 4px 8px rgba(236,72,153,0.08), 0 2px 4px rgba(236,72,153,0.04)",
      hoverShadow: "0 8px 16px rgba(236,72,153,0.10), 0 4px 8px rgba(236,72,153,0.05)",
      hoverTransform: "translateY(-4px)",
    },
    
    outlined: {
      background: "transparent",
      border: "2px solid #EC4899",
      shadow: "none",
      hoverBackground: "rgba(236, 72, 153, 0.05)",
    },
    
    gradient: {
      background: "linear-gradient(135deg, #EC4899 0%, #A855F7 50%, #EC4899 100%)",
      border: "none",
      shadow: "0 8px 24px rgba(236, 72, 153, 0.20)",
      hoverBrightness: "1.1",
      hoverScale: "1.02",
    },
    
    padding: {
      sm: "0.75rem",   // 12px
      base: "1rem",    // 16px
      lg: "1.5rem",    // 24px
      xl: "2rem",      // 32px
    },
    
    borderRadius: "0.75rem", // 12px (أكثر استدارة)
  },
  
  // 🔘 الأزرار
  buttons: {
    sizes: {
      sm: {
        padding: "0.5rem 1rem",      // 8px 16px
        fontSize: "0.875rem",        // 14px
        height: "2rem",              // 32px
        iconSize: "1rem",            // 16px
      },
      base: {
        padding: "0.75rem 1.5rem",   // 12px 24px
        fontSize: "1rem",            // 16px
        height: "3rem",              // 48px
        iconSize: "1.25rem",         // 20px
      },
      lg: {
        padding: "1rem 2rem",        // 16px 32px
        fontSize: "1.125rem",        // 18px
        height: "3.5rem",            // 56px
        iconSize: "1.5rem",          // 24px
      },
    },
    
    variants: {
      primary: {
        background: "linear-gradient(135deg, #EC4899 0%, #A855F7 100%)",
        color: "#FFFFFF",
        border: "none",
        shadow: "0 4px 8px rgba(236,72,153,0.08), 0 2px 4px rgba(236,72,153,0.04)",
        hoverShadow: "0 8px 24px rgba(236, 72, 153, 0.20)",
        hoverTransform: "translateY(-2px) scale(1.02)",
        hoverBrightness: "1.1",
      },
      
      secondary: {
        background: "transparent",
        color: "#EC4899",
        border: "2px solid #EC4899",
        shadow: "none",
        hoverBackground: "rgba(236, 72, 153, 0.1)",
        hoverBorderColor: "#DB2777",
      },
      
      ghost: {
        background: "transparent",
        color: "#6B7280",
        border: "none",
        shadow: "none",
        hoverBackground: "rgba(236, 72, 153, 0.08)",
        hoverColor: "#EC4899",
      },
      
      gradient: {
        background: "conic-gradient(from 45deg, #EC4899 0%, #A855F7 50%, #EC4899 100%)",
        color: "#FFFFFF",
        border: "none",
        shadow: "0 8px 24px rgba(236, 72, 153, 0.20)",
        hoverScale: "1.05",
        hoverRotate: "2deg",
      },
    },
    
    borderRadius: "0.75rem", // 12px
    fontWeight: 600,
    transition: "all 200ms cubic-bezier(0, 0, 0.2, 1)",
  },
  
  // 📊 الجداول
  tables: {
    comfortable: {
      rowHeight: "3.5rem",        // 56px
      cellPadding: "1rem 1.25rem", // 16px 20px
      fontSize: "1rem",           // 16px
      border: "1px solid rgba(236, 72, 153, 0.12)",
      
      header: {
        background: "linear-gradient(180deg, rgba(236, 72, 153, 0.08) 0%, rgba(236, 72, 153, 0.04) 100%)",
        fontWeight: 600,
        color: "#EC4899",
      },
      
      rowHover: {
        background: "rgba(236, 72, 153, 0.05)",
        shadow: "0 2px 4px rgba(236,72,153,0.06), 0 1px 2px rgba(236,72,153,0.03)",
      },
    },
  },
  
  // 📱 Breakpoints
  breakpoints: {
    xs: "320px",
    sm: "640px",
    md: "768px",
    lg: "1024px",
    xl: "1280px",
    "2xl": "1536px",
  },
  
  // 🎨 Layout
  layout: {
    header: {
      height: "4rem",              // 64px
      heightMobile: "3.5rem",      // 56px
      background: "linear-gradient(180deg, #FFFFFF 0%, #FFF7FB 100%)",
      shadow: "0 2px 4px rgba(236,72,153,0.06), 0 1px 2px rgba(236,72,153,0.03)",
      padding: "1rem",             // 16px
    },
    
    footer: {
      background: "linear-gradient(135deg, #EC4899 0%, #A855F7 100%)",
      color: "#FFFFFF",
      padding: "3rem 1rem",        // 48px 16px
    },
    
    container: {
      maxWidth: "1280px",
      padding: "1rem",             // 16px
      paddingMobile: "1rem",       // 16px
    },
    
    section: {
      padding: "3rem 0",           // 48px 0
      paddingMobile: "2rem 0",     // 32px 0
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

export type NasaqTheme = typeof nasaqTheme;
