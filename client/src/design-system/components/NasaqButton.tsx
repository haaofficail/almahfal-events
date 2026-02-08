/**
 * Nasaq Button Component
 * زر موحد مرتبط بـ Nasaq Design Tokens فقط
 * 
 * ⚠️ CRITICAL: لا تستخدم أي ألوان مباشرة - استخدم CSS variables فقط
 */

import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface NasaqButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

const NasaqButton = forwardRef<HTMLButtonElement, NasaqButtonProps>(
  ({ className, variant = 'primary', size = 'md', fullWidth, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(
          // Base styles
          'inline-flex items-center justify-center gap-2',
          'font-medium transition-all',
          'focus:outline-none focus:ring-2 focus:ring-offset-2',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          
          // Variant styles
          variant === 'primary' && [
            'bg-[var(--primary)] text-[var(--primary-foreground)]',
            'hover:bg-[var(--primary-hover)]',
            'focus:ring-[var(--primary)]',
          ],
          variant === 'secondary' && [
            'bg-[var(--surface)] text-[var(--foreground)]',
            'hover:bg-[var(--surface-hover)]',
            'border border-[var(--border)]',
            'focus:ring-[var(--primary)]',
          ],
          variant === 'outline' && [
            'bg-transparent text-[var(--foreground)]',
            'border-2 border-[var(--primary)]',
            'hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)]',
            'focus:ring-[var(--primary)]',
          ],
          variant === 'ghost' && [
            'bg-transparent text-[var(--foreground)]',
            'hover:bg-[var(--surface-hover)]',
            'focus:ring-[var(--primary)]',
          ],
          variant === 'danger' && [
            'bg-[var(--danger)] text-white',
            'hover:opacity-90',
            'focus:ring-[var(--danger)]',
          ],
          
          // Size styles
          size === 'sm' && 'px-3 py-1.5 text-sm rounded-[var(--radius-sm)]',
          size === 'md' && 'px-4 py-2 text-base rounded-[var(--radius-md)]',
          size === 'lg' && 'px-6 py-3 text-lg rounded-[var(--radius-lg)]',
          
          // Full width
          fullWidth && 'w-full',
          
          className
        )}
        {...props}
      />
    );
  }
);

NasaqButton.displayName = 'NasaqButton';

export default NasaqButton;
