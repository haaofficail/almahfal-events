/**
 * Nasaq Sidebar Item Component
 * عنصر Sidebar موحد مع Grid Layout لمنع تداخل النصوص والأيقونات
 * 
 * ⚠️ CRITICAL: 
 * - لا تستخدم أي ألوان مباشرة - استخدم CSS variables فقط
 * - Grid Layout إجباري لمنع التداخل
 */

import { HTMLAttributes, ReactNode, forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface NasaqSidebarItemProps extends HTMLAttributes<HTMLAnchorElement> {
  icon?: ReactNode;
  label: string;
  active?: boolean;
  href?: string;
}

const NasaqSidebarItem = forwardRef<HTMLAnchorElement, NasaqSidebarItemProps>(
  ({ className, icon, label, active, href, ...props }, ref) => {
    return (
      <a
        ref={ref}
        href={href}
        className={cn(
          // Base styles - Grid Layout لمنع التداخل
          'grid grid-cols-[24px_1fr] gap-3 items-center',
          'px-3 py-2.5 rounded-[var(--radius-md)]',
          'text-sm font-medium transition-all duration-200',
          'hover:bg-[var(--surface-hover)]',
          'focus:outline-none focus:ring-2 focus:ring-[var(--primary)]',
          
          // Active state
          active
            ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
            : 'text-[var(--foreground)]',
          
          // Hover state (only when not active)
          !active && 'hover:text-[var(--primary)]',
          
          className
        )}
        {...props}
      >
        {/* Icon column - ثابت 24px */}
        {icon && (
          <span className="flex items-center justify-center w-6 h-6 flex-shrink-0">
            {icon}
          </span>
        )}
        
        {/* Label column - يأخذ المساحة المتبقية */}
        <span className="truncate">{label}</span>
      </a>
    );
  }
);

NasaqSidebarItem.displayName = 'NasaqSidebarItem';

export default NasaqSidebarItem;
