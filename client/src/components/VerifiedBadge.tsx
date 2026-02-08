import { Shield, CheckCircle2, AlertCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface VerifiedBadgeProps {
  status: "verified" | "pending" | "rejected" | "not_verified" | null | undefined;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

export default function VerifiedBadge({ 
  status, 
  size = "md", 
  showLabel = true,
  className 
}: VerifiedBadgeProps) {
  // إذا كانت الحالة غير موجودة أو not_verified، لا تعرض شيء
  if (!status || status === "not_verified") {
    return null;
  }

  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-2.5 py-1",
    lg: "text-base px-3 py-1.5",
  };

  const iconSizes = {
    sm: "w-3 h-3",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  };

  const getBadgeConfig = () => {
    switch (status) {
      case "verified":
        return {
          icon: Shield,
          label: "موثق",
          bgColor: "bg-gradient-to-r from-green-50 to-emerald-50",
          textColor: "text-green-700",
          borderColor: "border-green-200",
          iconColor: "text-green-600",
        };
      case "pending":
        return {
          icon: Clock,
          label: "قيد المراجعة",
          bgColor: "bg-gradient-to-r from-yellow-50 to-amber-50",
          textColor: "text-yellow-700",
          borderColor: "border-yellow-200",
          iconColor: "text-yellow-600",
        };
      case "rejected":
        return {
          icon: AlertCircle,
          label: "مرفوض",
          bgColor: "bg-gradient-to-r from-red-50 to-rose-50",
          textColor: "text-red-700",
          borderColor: "border-red-200",
          iconColor: "text-red-600",
        };
      default:
        return null;
    }
  };

  const config = getBadgeConfig();
  if (!config) return null;

  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-medium rounded-full border shadow-sm transition-all hover:shadow-md",
        sizeClasses[size],
        config.bgColor,
        config.textColor,
        config.borderColor,
        className
      )}
    >
      <Icon className={cn(iconSizes[size], config.iconColor)} />
      {showLabel && <span>{config.label}</span>}
    </span>
  );
}
