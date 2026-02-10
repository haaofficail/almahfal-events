/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * أيقونات وسائل الدفع - Mobile-First Design
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * تصميم فاخر وأنيق بمقاسات مضغوطة للجوال
 * يعكس الثقة والاحترافية بمعايير عالمية
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { cn } from "@/lib/utils";

interface PaymentMethodsIconsProps {
  className?: string;
  size?: "xs" | "sm" | "md" | "lg";
  showLabel?: boolean;
}

export function PaymentMethodsIcons({ 
  className, 
  size = "sm",
  showLabel = true 
}: PaymentMethodsIconsProps) {
  const sizeClasses = {
    xs: "h-4",
    sm: "h-5",
    md: "h-6",
    lg: "h-7"
  };

  const iconSize = sizeClasses[size];

  return (
    <div className={cn("flex flex-col items-center gap-1.5", className)}>
      {showLabel && (
        <p className="text-[10px] text-muted-foreground">وسائل الدفع المتاحة</p>
      )}
      <div className="flex items-center justify-center gap-2 flex-wrap">
        {/* Visa */}
        <svg 
          viewBox="0 0 40 26" 
          className={cn(iconSize, "w-auto")}
          aria-label="Visa"
        >
          <rect width="40" height="26" rx="3" fill="var(--payment-visa)"/>
          <text x="20" y="17" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold" fontFamily="Arial, sans-serif">VISA</text>
        </svg>

        {/* Mastercard */}
        <svg 
          viewBox="0 0 40 26" 
          className={cn(iconSize, "w-auto")}
          aria-label="Mastercard"
        >
          <rect width="40" height="26" rx="3" fill="var(--color-bg-light)"/>
          <circle cx="15" cy="13" r="6" fill="var(--payment-mastercard)"/>
          <circle cx="25" cy="13" r="6" fill="#F79E1B"/>
          <path d="M20 8.5c1.4 1.1 2.3 2.7 2.3 4.5s-.9 3.4-2.3 4.5c-1.4-1.1-2.3-2.7-2.3-4.5s.9-3.4 2.3-4.5z" fill="#FF5F00"/>
        </svg>

        {/* mada */}
        <svg 
          viewBox="0 0 40 26" 
          className={cn(iconSize, "w-auto")}
          aria-label="mada"
        >
          <rect width="40" height="26" rx="3" fill="#3F9B4B"/>
          <text x="20" y="16" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold" fontFamily="Arial, sans-serif">mada</text>
        </svg>

        {/* Apple Pay */}
        <svg 
          viewBox="0 0 40 26" 
          className={cn(iconSize, "w-auto")}
          aria-label="Apple Pay"
        >
          <rect width="40" height="26" rx="3" fill="var(--black)"/>
          <g fill="white" transform="translate(6, 6)">
            <path d="M6.5 2.5c-.4.5-1 .8-1.5.8-.1-.6.2-1.2.5-1.6.4-.5 1-.8 1.5-.8.1.6-.1 1.1-.5 1.6zm.5.8c-.8 0-1.6.5-2 .5-.4 0-1.1-.5-1.8-.5-.9 0-1.8.5-2.2 1.4-.9 1.6-.2 4 .7 5.3.5.7 1 1.4 1.7 1.4.7 0 .9-.5 1.8-.5.8 0 1.1.5 1.8.5.7 0 1.2-.7 1.6-1.3.5-.7.8-1.4.8-1.5-.1 0-1.5-.5-1.5-2.2 0-1.4 1.1-2 1.2-2.1-.7-1-1.8-1-2.1-1z"/>
            <text x="14" y="11" fontSize="7" fontWeight="500" fontFamily="Arial, sans-serif">Pay</text>
          </g>
        </svg>

        {/* STC Pay */}
        <svg 
          viewBox="0 0 40 26" 
          className={cn(iconSize, "w-auto")}
          aria-label="STC Pay"
        >
          <rect width="40" height="26" rx="3" fill="var(--color-primary)"/>
          <text x="20" y="16" textAnchor="middle" fill="white" fontSize="7" fontWeight="bold" fontFamily="Arial, sans-serif">STC Pay</text>
        </svg>
      </div>
    </div>
  );
}

/**
 * مكون مصغر لعرض أيقونات الدفع في سطر واحد
 */
export function PaymentMethodsInline({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <svg viewBox="0 0 28 18" className="h-3.5 w-auto">
        <rect width="28" height="18" rx="2" fill="var(--payment-visa)"/>
        <text x="14" y="12" textAnchor="middle" fill="white" fontSize="7" fontWeight="bold" fontFamily="Arial">VISA</text>
      </svg>
      
      <svg viewBox="0 0 28 18" className="h-3.5 w-auto">
        <rect width="28" height="18" rx="2" fill="var(--color-bg-light)"/>
        <circle cx="10" cy="9" r="4" fill="var(--payment-mastercard)"/>
        <circle cx="18" cy="9" r="4" fill="#F79E1B"/>
      </svg>
      
      <svg viewBox="0 0 28 18" className="h-3.5 w-auto">
        <rect width="28" height="18" rx="2" fill="#3F9B4B"/>
        <text x="14" y="12" textAnchor="middle" fill="white" fontSize="6" fontWeight="bold" fontFamily="Arial">mada</text>
      </svg>
      
      <svg viewBox="0 0 28 18" className="h-3.5 w-auto">
        <rect width="28" height="18" rx="2" fill="var(--black)"/>
        <text x="14" y="12" textAnchor="middle" fill="white" fontSize="5" fontFamily="Arial"> Pay</text>
      </svg>
    </div>
  );
}

/**
 * شارة الدفع الآمن - مضغوطة للجوال
 */
export function SecurePaymentBadge({ className }: { className?: string }) {
  return (
    <div className={cn(
      "bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-3 border border-gray-200/50",
      className
    )}>
      <div className="flex items-center justify-center gap-1.5 mb-2">
        <svg className="w-3.5 h-3.5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
        <span className="text-[10px] font-medium text-gray-700">دفع آمن ومشفر</span>
      </div>
      <PaymentMethodsIcons size="xs" showLabel={false} />
    </div>
  );
}

/**
 * شارة الدفع المضغوطة جداً - للاستخدام في الأماكن الضيقة
 */
export function CompactPaymentBadge({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-1.5 text-[10px] text-gray-500", className)}>
      <svg className="w-3 h-3 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
      <span>دفع آمن</span>
      <PaymentMethodsInline />
    </div>
  );
}
