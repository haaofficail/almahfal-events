import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { nasaqColors } from "./NasaqLayout";

interface NasaqCardProps {
  children: ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
  hover?: boolean;
  onClick?: () => void;
}

export function NasaqCard({ 
  children, 
  className,
  padding = "md",
  hover = false,
  onClick
}: NasaqCardProps) {
  const paddingClasses = {
    none: "",
    sm: "p-3",
    md: "p-4",
    lg: "p-6"
  };

  return (
    <div 
      className={cn(
        "rounded-xl border transition-all",
        paddingClasses[padding],
        hover && "cursor-pointer hover:shadow-md hover:border-slate-300",
        className
      )}
      style={{ 
        backgroundColor: nasaqColors.card,
        borderColor: nasaqColors.border 
      }}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

// بطاقة إحصائية صغيرة
interface NasaqStatCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  subtitle?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  color?: "primary" | "success" | "warning" | "danger";
}

const colorMap = {
  primary: { bg: "bg-blue-50", text: "text-blue-600", icon: "#1e3a5f" },
  success: { bg: "bg-emerald-50", text: "text-emerald-600", icon: "#059669" },
  warning: { bg: "bg-amber-50", text: "text-amber-600", icon: "#d97706" },
  danger: { bg: "bg-red-50", text: "text-red-600", icon: "#dc2626" },
};

export function NasaqStatCard({ 
  icon, 
  label, 
  value, 
  subtitle,
  trend,
  trendValue,
  color = "primary"
}: NasaqStatCardProps) {
  const colors = colorMap[color];

  return (
    <NasaqCard className="flex items-start gap-3">
      <div className={cn("p-2 rounded-lg", colors.bg)}>
        <div style={{ color: colors.icon }}>
          {icon}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p 
          className="text-xs font-medium truncate"
          style={{ color: nasaqColors.textMuted }}
        >
          {label}
        </p>
        <p 
          className="text-xl font-bold mt-0.5"
          style={{ color: nasaqColors.text }}
        >
          {value}
        </p>
        {subtitle && (
          <p 
            className="text-xs mt-0.5"
            style={{ color: nasaqColors.textMuted }}
          >
            {subtitle}
          </p>
        )}
        {trend && trendValue && (
          <p className={cn(
            "text-xs mt-1 font-medium",
            trend === "up" && "text-emerald-600",
            trend === "down" && "text-red-600",
            trend === "neutral" && "text-slate-500"
          )}>
            {trend === "up" && "↑"}
            {trend === "down" && "↓"}
            {trendValue}
          </p>
        )}
      </div>
    </NasaqCard>
  );
}

// بطاقة قائمة
interface NasaqListCardProps {
  items: {
    id: string | number;
    title: string;
    subtitle?: string;
    icon?: ReactNode;
    badge?: string;
    badgeColor?: "primary" | "success" | "warning" | "danger";
    onClick?: () => void;
  }[];
  emptyMessage?: string;
  emptyIcon?: ReactNode;
}

export function NasaqListCard({ items, emptyMessage, emptyIcon }: NasaqListCardProps) {
  if (items.length === 0) {
    return (
      <NasaqCard className="flex flex-col items-center justify-center py-8">
        {emptyIcon && (
          <div 
            className="mb-3"
            style={{ color: nasaqColors.textMuted }}
          >
            {emptyIcon}
          </div>
        )}
        <p 
          className="text-sm"
          style={{ color: nasaqColors.textMuted }}
        >
          {emptyMessage || "لا توجد بيانات"}
        </p>
      </NasaqCard>
    );
  }

  return (
    <NasaqCard padding="none" className="divide-y divide-slate-100">
      {items.map((item) => {
        const badgeColors = item.badgeColor ? colorMap[item.badgeColor] : colorMap.primary;
        
        return (
          <div 
            key={item.id}
            className={cn(
              "flex items-center gap-3 p-4",
              item.onClick && "cursor-pointer hover:bg-slate-50 transition-colors"
            )}
            onClick={item.onClick}
          >
            {item.icon && (
              <div 
                className="p-2 rounded-lg bg-slate-100"
                style={{ color: nasaqColors.secondary }}
              >
                {item.icon}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p 
                className="font-medium truncate"
                style={{ color: nasaqColors.text }}
              >
                {item.title}
              </p>
              {item.subtitle && (
                <p 
                  className="text-sm truncate"
                  style={{ color: nasaqColors.textMuted }}
                >
                  {item.subtitle}
                </p>
              )}
            </div>
            {item.badge && (
              <span className={cn(
                "px-2 py-1 rounded-full text-xs font-medium",
                badgeColors.bg,
                badgeColors.text
              )}>
                {item.badge}
              </span>
            )}
          </div>
        );
      })}
    </NasaqCard>
  );
}
