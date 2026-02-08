/**
 * Nasaq Card Component
 * بطاقة موحدة مرتبطة بـ Nasaq Design Tokens فقط
 * 
 * ⚠️ CRITICAL: لا تستخدم أي ألوان مباشرة - استخدم CSS variables فقط
 */

import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface NasaqCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'bordered' | 'elevated';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const NasaqCard = forwardRef<HTMLDivElement, NasaqCardProps>(
  ({ className, variant = 'default', padding = 'md', children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          // Base styles
          'bg-[var(--surface)] rounded-[var(--radius-lg)]',
          'transition-all duration-200',
          
          // Variant styles
          variant === 'default' && 'border border-[var(--border)]',
          variant === 'bordered' && 'border-2 border-[var(--primary-light)]',
          variant === 'elevated' && 'shadow-[var(--shadow-md)] hover:shadow-[var(--shadow-lg)]',
          
          // Padding styles
          padding === 'none' && 'p-0',
          padding === 'sm' && 'p-3',
          padding === 'md' && 'p-4',
          padding === 'lg' && 'p-6',
          
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

NasaqCard.displayName = 'NasaqCard';

export default NasaqCard;
