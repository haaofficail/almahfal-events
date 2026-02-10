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
 * مكون أيقونات طرق الدفع - تصميم احترافي مصغر
 * شارات صغيرة أنيقة تعرض طرق الدفع المدعومة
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
  const sizeConfig = {
    sm: { badge: "h-7 px-2.5 text-[10px]", gap: "gap-1.5", circle: "w-3 h-3" },
    md: { badge: "h-8 px-3 text-xs", gap: "gap-2", circle: "w-3.5 h-3.5" },
    lg: { badge: "h-9 px-3.5 text-xs", gap: "gap-2", circle: "w-4 h-4" },
  };

  const config = sizeConfig[size];
  const badgeBase = `${config.badge} inline-flex items-center justify-center rounded-md shadow-sm`;

  return (
    <div dir="ltr" className={`flex items-center ${config.gap} flex-wrap`}>
      {/* مدى - mada */}
      {supportedMethods.mada && (
        <span className={`${badgeBase} bg-white border border-gray-200 font-bold tracking-wide`}>
          <span className="text-[var(--color-text)]">m</span>
          <span className="text-[var(--color-text)]">a</span>
          <span className="text-[var(--color-text)]">d</span>
          <span className="text-[var(--color-text)]">a</span>
        </span>
      )}

      {/* VISA */}
      {supportedMethods.visa && (
        <span className={`${badgeBase} bg-white border border-gray-200 font-bold tracking-wider text-[var(--color-text)]`}>
          VISA
        </span>
      )}

      {/* Mastercard */}
      {supportedMethods.mastercard && (
        <span className={`${badgeBase} bg-white border border-gray-200`}>
          <span className="flex items-center">
            <span className={`${config.circle} rounded-full bg-[var(--color-primary)] relative z-10`} style={{ marginRight: '-4px' }} />
            <span className={`${config.circle} rounded-full bg-[var(--color-surface2)] relative`} />
          </span>
        </span>
      )}

      {/* Apple Pay */}
      {supportedMethods.applePay && (
        <span className={`${badgeBase} bg-black text-white font-semibold tracking-wide gap-0.5`}>
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
          </svg>
          Pay
        </span>
      )}

      {/* تابي - tabby */}
      {supportedMethods.tabby && (
        <span className={`${badgeBase} bg-white border border-teal-200 font-bold text-[var(--color-muted-text)]`}>
          tabby
        </span>
      )}

      {/* تمارا - tamara */}
      {supportedMethods.tamara && (
        <span className={`${badgeBase} bg-white border border-green-200 font-bold text-[var(--color-muted-text)]`}>
          tamara
        </span>
      )}
    </div>
  );
}
