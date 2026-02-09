/**
 * ثوابت التصميم الموحدة لصفحات الأدمن
 * يجب استخدام هذه الثوابت في جميع صفحات الأدمن للحفاظ على التناسق
 * 
 * ⚠️ CRITICAL: Admin Portal يستخدم ثيم نسق (أزرق #5B9BD5)
 */

// ألوان الأدمن الموحدة - ثيم نسق
export const adminColors = {
  // اللون الرئيسي - نسق أزرق
  primary: "var(--nasaq-primary)",
  primaryHover: "var(--nasaq-primary-dark)",
  primaryLight: "var(--nasaq-primary-lighter)",
  
  // ألوان الحالات
  success: "var(--status-success)",
  warning: "var(--status-warning)",
  error: "var(--status-error)",
  info: "var(--nasaq-primary)",
  
  // ألوان محايدة
  background: "var(--nasaq-bg)",
  card: "var(--white)",
  border: "var(--gray-200)",
  text: "var(--color-text-primary)",
  textMuted: "var(--gray-500)",
};

// أنماط الأزرار الموحدة - ثيم نسق
export const adminButtonStyles = {
  // الزر الرئيسي
  primary: "bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)] text-white",
  
  // الزر الثانوي
  secondary: "bg-white border border-[var(--nasaq-primary)] text-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-lighter)]",
  
  // الزر الشبحي
  ghost: "hover:bg-gray-100 text-gray-700",
  
  // الزر التدميري
  destructive: "bg-red-600 hover:bg-red-700 text-white",
  
  // الحجم الموحد
  size: "h-10 px-4 py-2 text-sm font-medium rounded-lg",
  sizeSmall: "h-8 px-3 py-1.5 text-xs font-medium rounded-md",
  sizeLarge: "h-12 px-6 py-3 text-base font-medium rounded-xl",
};

// أنماط البطاقات الموحدة
export const adminCardStyles = {
  // البطاقة الأساسية
  base: "bg-white rounded-xl border border-gray-200 shadow-sm",
  
  // البطاقة مع hover
  interactive: "bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer",
  
  // بطاقة الإحصائيات
  stat: "bg-white rounded-xl border-0 shadow-sm p-4",
  
  // بطاقة الإجراء السريع
  action: "bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer",
};

// أنماط الأيقونات الموحدة - ثيم نسق
export const adminIconStyles = {
  // أيقونة في بطاقة الإحصائيات
  stat: "w-10 h-10 rounded-xl flex items-center justify-center",
  
  // ألوان الأيقونات الموحدة - نسق أزرق
  primary: "bg-[var(--nasaq-primary-lighter)] text-[var(--nasaq-primary)]",
  muted: "bg-gray-100 text-gray-600",
  
  // أحجام الأيقونات
  sm: "w-4 h-4",
  md: "w-5 h-5",
  lg: "w-6 h-6",
  xl: "w-8 h-8",
};

// أنماط الجداول الموحدة
export const adminTableStyles = {
  header: "bg-gray-50 text-gray-700 font-semibold text-sm",
  row: "border-b border-gray-100 hover:bg-gray-50 transition-colors",
  cell: "py-3 px-4 text-sm text-gray-900",
};

// أنماط الشارات الموحدة - ثيم نسق
export const adminBadgeStyles = {
  success: "bg-green-100 text-green-700 border-0",
  warning: "bg-yellow-100 text-yellow-700 border-0",
  error: "bg-red-100 text-red-700 border-0",
  info: "bg-blue-100 text-blue-700 border-0",
  default: "bg-gray-100 text-gray-700 border-0",
  primary: "bg-[var(--nasaq-primary-lighter)] text-[var(--nasaq-primary)] border-0",
};

// أنماط العناوين الموحدة
export const adminHeadingStyles = {
  page: "text-2xl font-bold text-gray-900",
  section: "text-lg font-semibold text-gray-900",
  card: "text-base font-semibold text-gray-900",
  label: "text-sm font-medium text-gray-700",
  description: "text-sm text-gray-500",
};

// أنماط المسافات الموحدة
export const adminSpacing = {
  page: "p-4 lg:p-6",
  section: "mb-6",
  card: "p-4",
  cardHeader: "pb-4",
  gap: "gap-4",
  gapLarge: "gap-6",
};

// دالة مساعدة لدمج الأنماط
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}
