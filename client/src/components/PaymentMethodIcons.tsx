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
 * مكون أيقونات طرق الدفع
 * - الأيقونات الأساسية دائماً ظاهرة: مدى، فيزا، ماستركارد، Apple Pay
 * - الأيقونات المشروطة: تابي، تمارا (تظهر فقط إذا فعّلها المتجر)
 */
export default function PaymentMethodIcons({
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
    sm: "h-5",
    md: "h-6",
    lg: "h-8",
  };

  const iconHeight = sizeClasses[size];

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* مدى */}
      {supportedMethods.mada && (
        <div className="flex items-center justify-center rounded border border-border bg-background px-2 py-1">
          <span className={`${iconHeight} text-xs font-semibold text-purple-700`}>مدى</span>
        </div>
      )}

      {/* فيزا */}
      {supportedMethods.visa && (
        <div className="flex items-center justify-center rounded border border-border bg-background px-2 py-1">
          <span className={`${iconHeight} text-xs font-semibold text-blue-700`}>VISA</span>
        </div>
      )}

      {/* ماستركارد */}
      {supportedMethods.mastercard && (
        <div className="flex items-center justify-center rounded border border-border bg-background px-2 py-1">
          <span className={`${iconHeight} text-xs font-semibold text-red-600`}>Mastercard</span>
        </div>
      )}

      {/* Apple Pay */}
      {supportedMethods.applePay && (
        <div className="flex items-center justify-center rounded border border-border bg-black px-2 py-1">
          <span className={`${iconHeight} text-xs font-semibold text-white`}>Apple Pay</span>
        </div>
      )}

      {/* تابي */}
      {supportedMethods.tabby && (
        <div className="flex items-center justify-center rounded border border-border bg-teal-50 px-2 py-1">
          <span className={`${iconHeight} text-xs font-semibold text-teal-700`}>تابي</span>
        </div>
      )}

      {/* تمارا */}
      {supportedMethods.tamara && (
        <div className="flex items-center justify-center rounded border border-border bg-green-50 px-2 py-1">
          <span className={`${iconHeight} text-xs font-semibold text-green-700`}>تمارا</span>
        </div>
      )}
    </div>
  );
}
