import { ReactNode } from "react";

interface ResponsiveCardProps {
  children: ReactNode;
  /**
   * نوع البطاقة
   * @default "standard"
   */
  variant?: "compact" | "standard" | "spacious";
  /**
   * هل البطاقة تفاعلية (hover effect)
   * @default false
   */
  interactive?: boolean;
  /**
   * منع تمدد البطاقة
   * @default true
   */
  fixedHeight?: boolean;
  /**
   * CSS classes إضافية
   */
  className?: string;
  /**
   * دالة عند النقر
   */
  onClick?: () => void;
}

/**
 * مكون بطاقة responsive يمنع التمدد ويتكيف مع الشاشات
 * 
 * @example
 * ```tsx
 * <ResponsiveCard variant="standard" interactive>
 *   <h3>عنوان البطاقة</h3>
 *   <p>محتوى البطاقة</p>
 * </ResponsiveCard>
 * ```
 */
export function ResponsiveCard({
  children,
  variant = "standard",
  interactive = false,
  fixedHeight = true,
  className = "",
  onClick
}: ResponsiveCardProps) {
  const baseClasses = "bg-card rounded-xl border border-border overflow-hidden transition-all duration-300";
  
  const variantClasses = {
    compact: "p-3",
    standard: "p-4 md:p-5",
    spacious: "p-6 md:p-8"
  };

  const interactiveClasses = interactive 
    ? "hover:shadow-lg hover:border-primary/30 hover:-translate-y-1 cursor-pointer" 
    : "shadow-sm";

  const heightClasses = fixedHeight 
    ? "h-fit min-h-0" 
    : "";

  return (
    <div
      className={`
        ${baseClasses}
        ${variantClasses[variant]}
        ${interactiveClasses}
        ${heightClasses}
        ${className}
      `}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

/**
 * بطاقة مضغوطة (للقوائم الكثيفة)
 */
export function CompactCard({ children, interactive, className, onClick }: Omit<ResponsiveCardProps, 'variant'>) {
  return (
    <ResponsiveCard variant="compact" interactive={interactive} className={className} onClick={onClick}>
      {children}
    </ResponsiveCard>
  );
}

/**
 * بطاقة قياسية (الأكثر شيوعاً)
 */
export function StandardCard({ children, interactive, className, onClick }: Omit<ResponsiveCardProps, 'variant'>) {
  return (
    <ResponsiveCard variant="standard" interactive={interactive} className={className} onClick={onClick}>
      {children}
    </ResponsiveCard>
  );
}

/**
 * بطاقة واسعة (للمحتوى الغني)
 */
export function SpaciousCard({ children, interactive, className, onClick }: Omit<ResponsiveCardProps, 'variant'>) {
  return (
    <ResponsiveCard variant="spacious" interactive={interactive} className={className} onClick={onClick}>
      {children}
    </ResponsiveCard>
  );
}
