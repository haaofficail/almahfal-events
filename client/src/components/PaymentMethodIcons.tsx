interface PaymentMethodIconsProps {
  supportedMethods?: {
    mada?: boolean;
    visa?: boolean;
    mastercard?: boolean;
    applePay?: boolean;
    tabby?: boolean;
    tamara?: boolean;
  };
  size?: "sm" | "md" | "lg";
}

/**
 * مكون أيقونات طرق الدفع مع SVG Logos حقيقية
 * - الأيقونات الأساسية دائماً ظاهرة: مدى، فيزا، ماستركارد، Apple Pay
 * - الأيقونات المشروطة: تابي، تمارا (تظهر فقط إذا فعّلها المتجر)
 */
export function PaymentMethodIcons({
  supportedMethods = {
    mada: true,
    visa: true,
    mastercard: true,
    applePay: true,
    tabby: false,
    tamara: false,
  },
  size = "sm",
}: PaymentMethodIconsProps) {
  const sizeClasses = {
    sm: "h-6",
    md: "h-8",
    lg: "h-10",
  };

  const iconHeight = sizeClasses[size];

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* مدى */}
      {supportedMethods.mada && (
        <div className={`${iconHeight} flex items-center justify-center rounded bg-white px-3 py-1.5 shadow-sm border border-gray-200`}>
          <svg viewBox="0 0 120 40" className="h-full w-auto" fill="none">
            <rect width="120" height="40" rx="4" fill="white"/>
            <path d="M20 12h10l-5 16h-10l5-16z" fill="var(--souq-primary)"/>
            <path d="M35 12h10l-5 16h-10l5-16z" fill="#7C3AED"/>
            <text x="60" y="25" fontFamily="Arial, sans-serif" fontSize="14" fontWeight="bold" fill="var(--souq-primary)">مدى</text>
          </svg>
        </div>
      )}

      {/* VISA */}
      {supportedMethods.visa && (
        <div className={`${iconHeight} flex items-center justify-center rounded bg-white px-3 py-1.5 shadow-sm border border-gray-200`}>
          <svg viewBox="0 0 120 40" className="h-full w-auto" fill="none">
            <rect width="120" height="40" rx="4" fill="white"/>
            <path d="M35 12l-8 16h6l1.5-3h8l1.5 3h7l-8-16h-8zm0 9l2.5-5 2.5 5h-5z" fill="#1434CB"/>
            <text x="50" y="25" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="bold" fill="#1434CB">VISA</text>
          </svg>
        </div>
      )}

      {/* Mastercard */}
      {supportedMethods.mastercard && (
        <div className={`${iconHeight} flex items-center justify-center rounded bg-white px-3 py-1.5 shadow-sm border border-gray-200`}>
          <svg viewBox="0 0 120 40" className="h-full w-auto" fill="none">
            <rect width="120" height="40" rx="4" fill="white"/>
            <circle cx="30" cy="20" r="10" fill="var(--payment-mastercard)"/>
            <circle cx="42" cy="20" r="10" fill="#F79E1B"/>
            <path d="M36 12c-2.5 2-4 5-4 8s1.5 6 4 8c2.5-2 4-5 4-8s-1.5-6-4-8z" fill="#FF5F00"/>
            <text x="55" y="25" fontFamily="Arial, sans-serif" fontSize="11" fontWeight="bold" fill="#000">Mastercard</text>
          </svg>
        </div>
      )}

      {/* Apple Pay */}
      {supportedMethods.applePay && (
        <div className={`${iconHeight} flex items-center justify-center rounded bg-black px-3 py-1.5 shadow-sm`}>
          <svg viewBox="0 0 120 40" className="h-full w-auto" fill="none">
            <rect width="120" height="40" rx="4" fill="#000"/>
            <path d="M25 15c-1.5 0-2.7 1.2-2.7 2.7 0 .8.3 1.5.8 2-.5.8-1.3 1.3-2.3 1.3-1.2 0-2.2-.9-2.2-2.2 0-2.4 2-4.3 4.4-4.3 1.2 0 2.3.5 3 1.3l-1 1.2z" fill="#FFF"/>
            <text x="35" y="25" fontFamily="Arial, sans-serif" fontSize="12" fontWeight="600" fill="#FFF">Apple Pay</text>
          </svg>
        </div>
      )}

      {/* تابي */}
      {supportedMethods.tabby && (
        <div className={`${iconHeight} flex items-center justify-center rounded bg-white px-3 py-1.5 shadow-sm border border-teal-200`}>
          <svg viewBox="0 0 120 40" className="h-full w-auto" fill="none">
            <rect width="120" height="40" rx="4" fill="white"/>
            <circle cx="25" cy="20" r="8" fill="#3AAFA9"/>
            <text x="40" y="25" fontFamily="Arial, sans-serif" fontSize="14" fontWeight="bold" fill="#3AAFA9">تابي</text>
          </svg>
        </div>
      )}

      {/* تمارا */}
      {supportedMethods.tamara && (
        <div className={`${iconHeight} flex items-center justify-center rounded bg-white px-3 py-1.5 shadow-sm border border-green-200`}>
          <svg viewBox="0 0 120 40" className="h-full w-auto" fill="none">
            <rect width="120" height="40" rx="4" fill="white"/>
            <circle cx="25" cy="20" r="8" fill="#22C55E"/>
            <text x="40" y="25" fontFamily="Arial, sans-serif" fontSize="14" fontWeight="bold" fill="#22C55E">تمارا</text>
          </svg>
        </div>
      )}
    </div>
  );
}
