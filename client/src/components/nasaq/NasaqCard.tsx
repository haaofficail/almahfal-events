import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { nasaqColors } from "./NasaqLayout";

interface NasaqCardProps {
  children: ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
  hover?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export function NasaqCard({ 
  children, 
  className,
  padding = "md",
  hover = false,
  onClick,
  style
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
        hover && "cursor-pointer hover:shadow-md",
        className
      )}
      style={{ 
        backgroundColor: nasaqColors.card,
        borderColor: nasaqColors.border,
        ...style
      }}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

// بطاقة إحصائية صغيرة بألوان نسق الجديدة
interface NasaqStatCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  subtitle?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  color?: "coral" | "violet" | "fuchsia" | "amber";
}

const colorMap = {
  coral: { bg: "rgba(102, 126, 234, 0.1)", text: "#667eea", icon: "#667eea", gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" },
  violet: { bg: "rgba(118, 75, 162, 0.1)", text: "#764ba2", icon: "#764ba2", gradient: "linear-gradient(135deg, #764ba2 0%, #f093fb 100%)" },
  fuchsia: { bg: "rgba(240, 147, 251, 0.1)", text: "#f093fb", icon: "#f093fb", gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)" },
  amber: { bg: "rgba(245, 158, 11, 0.1)", text: "#F59E0B", icon: "#F59E0B", gradient: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)" },
  ocean: { bg: "rgba(79, 172, 254, 0.1)", text: "#4facfe", icon: "#4facfe", gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)" },
  sunset: { bg: "rgba(250, 112, 154, 0.1)", text: "#fa709a", icon: "#fa709a", gradient: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)" },
};

export function NasaqStatCard({ 
  icon, 
  label, 
  value, 
  subtitle,
  trend,
  trendValue,
  color = "violet"
}: NasaqStatCardProps) {
  const colors = colorMap[color];

  return (
    <NasaqCard 
      className="flex items-start gap-3"
      style={{ background: `linear-gradient(135deg, ${colors.bg} 0%, transparent 100%)` }}
    >
      <div 
        className="p-2 rounded-lg"
        style={{ backgroundColor: colors.bg }}
      >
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
    badgeColor?: "coral" | "violet" | "fuchsia" | "amber";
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
        const badgeColors = item.badgeColor ? colorMap[item.badgeColor] : colorMap.violet;
        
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
                className="p-2 rounded-lg"
                style={{ backgroundColor: `${nasaqColors.purple}10`, color: nasaqColors.purple }}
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
              <span 
                className="px-2 py-1 rounded-full text-xs font-medium"
                style={{ backgroundColor: badgeColors.bg, color: badgeColors.text }}
              >
                {item.badge}
              </span>
            )}
          </div>
        );
      })}
    </NasaqCard>
  );
}
