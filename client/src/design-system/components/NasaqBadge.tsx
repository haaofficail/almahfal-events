/**
 * Nasaq Badge Component
 * شارة موحدة مرتبطة بـ Nasaq Design Tokens فقط
 * 
 * ⚠️ CRITICAL: لا تستخدم أي ألوان مباشرة - استخدم CSS variables فقط
 */

import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface NasaqBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md';
}

const NasaqBadge = forwardRef<HTMLSpanElement, NasaqBadgeProps>(
  ({ className, variant = 'default', size = 'md', children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          // Base styles
          'inline-flex items-center justify-center',
          'font-medium rounded-[var(--radius-full)]',
          'transition-all duration-200',
          
          // Variant styles
          variant === 'default' && 'bg-[var(--surface)] text-[var(--foreground)] border border-[var(--border)]',
          variant === 'success' && 'bg-[var(--success-light)] text-[var(--success)]',
          variant === 'warning' && 'bg-[var(--warning-light)] text-[var(--warning)]',
          variant === 'danger' && 'bg-[var(--danger-light)] text-[var(--danger)]',
          variant === 'info' && 'bg-[var(--info-light)] text-[var(--info)]',
          
          // Size styles
          size === 'sm' && 'px-2 py-0.5 text-xs',
          size === 'md' && 'px-2.5 py-1 text-sm',
          
          className
        )}
        {...props}
      >
        {children}
      </span>
    );
  }
);

NasaqBadge.displayName = 'NasaqBadge';

export default NasaqBadge;
