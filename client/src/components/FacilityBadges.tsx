import { Shield, Star, TrendingUp } from "lucide-react";

interface FacilityBadgesProps {
  isVerified?: boolean;
  isFeatured?: boolean;
  hasHighRating?: boolean;
  rating?: number;
  size?: "sm" | "md" | "lg";
}

/**
 * مكون الشارات الثلاثة للمنشآت
 * - موثق (أزرق)
 * - مميز (ذهبي)
 * - تقييم عالي (أخضر)
 */
export default function FacilityBadges({
  isVerified = false,
  isFeatured = false,
  hasHighRating = false,
  rating = 0,
  size = "sm",
}: FacilityBadgesProps) {
  const sizeClasses = {
    sm: "w-5 h-5",
    md: "w-6 h-6",
    lg: "w-7 h-7",
  };

  const iconSize = sizeClasses[size];

  return (
    <div className="flex items-center gap-1.5">
      {/* شارة موثق - أزرق */}
      {isVerified && (
        <div
          className="flex items-center justify-center rounded-full bg-blue-100 p-1.5 transition-transform hover:scale-110"
          title="منشأة موثقة"
        >
          <Shield className={`${iconSize} text-blue-600`} fill="currentColor" />
        </div>
      )}

      {/* شارة مميز - ذهبي */}
      {isFeatured && (
        <div
          className="flex items-center justify-center rounded-full bg-yellow-100 p-1.5 transition-transform hover:scale-110 animate-pulse"
          title="منشأة مميزة"
        >
          <Star className={`${iconSize} text-yellow-600`} fill="currentColor" />
        </div>
      )}

      {/* شارة تقييم عالي - أخضر */}
      {hasHighRating && rating >= 4.5 && (
        <div
          className="flex items-center justify-center rounded-full bg-green-100 p-1.5 transition-transform hover:scale-110"
          title={`تقييم عالي: ${rating} ⭐`}
        >
          <TrendingUp className={`${iconSize} text-green-600`} />
        </div>
      )}
    </div>
  );
}
