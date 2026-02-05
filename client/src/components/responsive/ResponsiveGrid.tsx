import { ReactNode } from "react";

interface ResponsiveGridProps {
  children: ReactNode;
  /**
   * عدد الأعمدة على الشاشات الكبيرة
   * @default 3
   */
  cols?: 2 | 3 | 4 | 5 | 6;
  /**
   * المسافة بين العناصر
   * @default "md"
   */
  gap?: "sm" | "md" | "lg" | "xl";
  /**
   * CSS classes إضافية
   */
  className?: string;
}

/**
 * مكون Grid مرن يتكيف مع جميع أحجام الشاشات
 * 
 * @example
 * ```tsx
 * <ResponsiveGrid cols={3} gap="md">
 *   <Card>محتوى 1</Card>
 *   <Card>محتوى 2</Card>
 *   <Card>محتوى 3</Card>
 * </ResponsiveGrid>
 * ```
 */
export function ResponsiveGrid({ 
  children, 
  cols = 3, 
  gap = "md",
  className = ""
}: ResponsiveGridProps) {
  const gapClasses = {
    sm: "gap-2",
    md: "gap-4",
    lg: "gap-6",
    xl: "gap-8"
  };

  const colClasses = {
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
    5: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5",
    6: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6"
  };

  return (
    <div className={`grid ${colClasses[cols]} ${gapClasses[gap]} ${className}`}>
      {children}
    </div>
  );
}

/**
 * Grid بعمودين فقط
 */
export function TwoColumnGrid({ children, gap = "md", className = "" }: Omit<ResponsiveGridProps, 'cols'>) {
  return <ResponsiveGrid cols={2} gap={gap} className={className}>{children}</ResponsiveGrid>;
}

/**
 * Grid بثلاثة أعمدة (الأكثر شيوعاً)
 */
export function ThreeColumnGrid({ children, gap = "md", className = "" }: Omit<ResponsiveGridProps, 'cols'>) {
  return <ResponsiveGrid cols={3} gap={gap} className={className}>{children}</ResponsiveGrid>;
}

/**
 * Grid بأربعة أعمدة
 */
export function FourColumnGrid({ children, gap = "md", className = "" }: Omit<ResponsiveGridProps, 'cols'>) {
  return <ResponsiveGrid cols={4} gap={gap} className={className}>{children}</ResponsiveGrid>;
}
