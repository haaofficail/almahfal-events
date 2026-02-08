/**
 * useNasaqTheme — نظام التصميم المركزي لنسق
 * 
 * الدستور المرجعي: AutoAppShell + PortalHeader
 * جميع الألوان والتصاميم تُستورد من هنا فقط
 * 
 * القاعدة الذهبية:
 * - AutoAppShell = الدستور (الألوان var(--nasaq-primary) لنسق)
 * - useNasaqTheme = النظام المركزي
 * - جميع الصفحات تستخدم هذا Hook بدون تكرار
 */

import { useMemo } from 'react';

// ألوان نسق الرسمية من الدستور المرجعي (AutoAppShell)
const NASAQ_COLORS = {
  primary: 'var(--nasaq-primary)',
  primaryDark: 'var(--nasaq-primary-hover)',
  primaryLight: '#6BAAE0',
  primaryPale: '#E8F3FC',
} as const;

export function useNasaqTheme() {
  return useMemo(() => ({
    // ═══ الألوان الأساسية ═══
    colors: NASAQ_COLORS,
    
    // ═══ Tailwind Classes الجاهزة ═══
    classes: {
      // الأزرار
      btnPrimary: `bg-[${NASAQ_COLORS.primary}] hover:bg-[${NASAQ_COLORS.primaryDark}] text-white`,
      btnSecondary: `bg-[${NASAQ_COLORS.primaryPale}] hover:bg-[${NASAQ_COLORS.primaryLight}] text-[${NASAQ_COLORS.primary}]`,
      btnOutline: `border-2 border-[${NASAQ_COLORS.primary}] text-[${NASAQ_COLORS.primary}] hover:bg-[${NASAQ_COLORS.primaryPale}]`,
      
      // النصوص
      textPrimary: `text-[${NASAQ_COLORS.primary}]`,
      textPrimaryDark: `text-[${NASAQ_COLORS.primaryDark}]`,
      
      // الخلفيات
      bgPrimary: `bg-[${NASAQ_COLORS.primary}]`,
      bgPrimaryDark: `bg-[${NASAQ_COLORS.primaryDark}]`,
      bgPrimaryLight: `bg-[${NASAQ_COLORS.primaryLight}]`,
      bgPrimaryPale: `bg-[${NASAQ_COLORS.primaryPale}]`,
      
      // الحدود
      borderPrimary: `border-[${NASAQ_COLORS.primary}]`,
      
      // التدرجات
      gradientPrimary: `bg-gradient-to-r from-[${NASAQ_COLORS.primary}] to-[${NASAQ_COLORS.primaryDark}]`,
      gradientVertical: `bg-gradient-to-b from-[${NASAQ_COLORS.primary}] to-[${NASAQ_COLORS.primaryDark}]`,
    },
    
    // ═══ Inline Styles للتدرجات المعقدة ═══
    styles: {
      // Header gradient
      headerGradient: {
        background: `linear-gradient(135deg, ${NASAQ_COLORS.primary} 0%, ${NASAQ_COLORS.primaryDark} 100%)`,
      },
      
      // Card gradients (4 أنواع)
      cardGradients: [
        {
          bg: `linear-gradient(135deg, ${NASAQ_COLORS.primary}15 0%, ${NASAQ_COLORS.primaryDark}15 100%)`,
          icon: `linear-gradient(135deg, ${NASAQ_COLORS.primary} 0%, ${NASAQ_COLORS.primaryDark} 100%)`,
        },
        {
          bg: `linear-gradient(135deg, ${NASAQ_COLORS.primary}12 0%, ${NASAQ_COLORS.primaryDark}12 100%)`,
          icon: `linear-gradient(135deg, ${NASAQ_COLORS.primary} 0%, ${NASAQ_COLORS.primaryDark} 100%)`,
        },
        {
          bg: `linear-gradient(135deg, ${NASAQ_COLORS.primary}10 0%, ${NASAQ_COLORS.primaryDark}10 100%)`,
          icon: `linear-gradient(135deg, ${NASAQ_COLORS.primary} 0%, ${NASAQ_COLORS.primaryDark} 100%)`,
        },
        {
          bg: `linear-gradient(135deg, ${NASAQ_COLORS.primary}08 0%, ${NASAQ_COLORS.primaryDark}08 100%)`,
          icon: `linear-gradient(135deg, ${NASAQ_COLORS.primary} 0%, ${NASAQ_COLORS.primaryDark} 100%)`,
        },
      ],
      
      // Chart gradients (7 أنواع)
      chartGradients: [
        `linear-gradient(180deg, ${NASAQ_COLORS.primary} 0%, ${NASAQ_COLORS.primaryDark} 100%)`,
        `linear-gradient(180deg, ${NASAQ_COLORS.primary}dd 0%, ${NASAQ_COLORS.primaryDark}dd 100%)`,
        `linear-gradient(180deg, ${NASAQ_COLORS.primary}bb 0%, ${NASAQ_COLORS.primaryDark}bb 100%)`,
        `linear-gradient(180deg, ${NASAQ_COLORS.primary}99 0%, ${NASAQ_COLORS.primaryDark}99 100%)`,
        `linear-gradient(180deg, ${NASAQ_COLORS.primary}77 0%, ${NASAQ_COLORS.primaryDark}77 100%)`,
        `linear-gradient(180deg, ${NASAQ_COLORS.primary} 0%, ${NASAQ_COLORS.primaryDark} 100%)`,
        `linear-gradient(180deg, ${NASAQ_COLORS.primary} 0%, ${NASAQ_COLORS.primaryDark} 100%)`,
      ],
      
      // Loading screen
      loadingGradient: {
        background: `linear-gradient(120deg, ${NASAQ_COLORS.primary} 0%, ${NASAQ_COLORS.primaryDark} 100%)`,
      },
      
      // Page background
      pageGradient: {
        background: `linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)`,
      },
      
      // Glass effect
      glassEffect: {
        background: 'rgba(255,255,255,0.2)',
        backdropFilter: 'blur(8px)',
      },
    },
    
    // ═══ Compact Layout Settings ═══
    layout: {
      header: {
        height: 'h-14',
        padding: 'px-4 py-3',
      },
      card: {
        padding: 'p-5',
        gap: 'gap-4',
        rounded: 'rounded-xl',
      },
      spacing: {
        section: 'space-y-5',
        items: 'gap-4',
      },
    },
  }), []);
}

// ═══ Export Constants للاستخدام المباشر ═══
export const NASAQ_PRIMARY = NASAQ_COLORS.primary;
export const NASAQ_PRIMARY_DARK = NASAQ_COLORS.primaryDark;
