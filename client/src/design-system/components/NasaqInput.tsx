/**
 * Nasaq Input Component
 * حقل إدخال موحد مرتبط بـ Nasaq Design Tokens فقط
 * 
 * ⚠️ CRITICAL: لا تستخدم أي ألوان مباشرة - استخدم CSS variables فقط
 */

import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface NasaqInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

const NasaqInput = forwardRef<HTMLInputElement, NasaqInputProps>(
  ({ className, label, error, helperText, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
            {label}
            {props.required && <span className="text-[var(--danger)] mr-1">*</span>}
          </label>
        )}
        
        <input
          ref={ref}
          className={cn(
            // Base styles
            'w-full px-3 py-2',
            'text-[var(--foreground)] bg-[var(--background)]',
            'border border-[var(--border)] rounded-[var(--radius-md)]',
            'transition-all duration-200',
            
            // Focus styles
            'focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent',
            
            // Hover styles
            'hover:border-[var(--primary-light)]',
            
            // Disabled styles
            'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-[var(--muted)]',
            
            // Error styles
            error && 'border-[var(--danger)] focus:ring-[var(--danger)]',
            
            className
          )}
          {...props}
        />
        
        {error && (
          <p className="mt-1.5 text-sm text-[var(--danger)]">{error}</p>
        )}
        
        {helperText && !error && (
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">{helperText}</p>
        )}
      </div>
    );
  }
);

NasaqInput.displayName = 'NasaqInput';

export default NasaqInput;
