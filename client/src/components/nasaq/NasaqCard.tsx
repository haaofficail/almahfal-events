/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نَسق - مكونات البطاقات
 * Nasaq Card Components
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * الهوية البصرية: تدرج بنفسجي (var(--nasaq-primary)) ↔ أزرق هادئ (var(--nasaq-primary-dark))
 * الأسلوب: SaaS حديث | Minimal | راقٍ
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { ReactNode } from "react";
import { cn } from "@/lib/utils";

// ═══════════════════════════════════════════════════════════════════════════════
// البطاقة الأساسية
// ═══════════════════════════════════════════════════════════════════════════════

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
        "rounded-2xl border transition-all",
        paddingClasses[padding],
        hover && "cursor-pointer hover:shadow-md hover:-translate-y-0.5",
        className
      )}
      style={{ 
        backgroundColor: "var(--white)",
        borderColor: "var(--nasaq-border)",
        boxShadow: "var(--nasaq-shadow-sm)",
        ...style
      }}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// بطاقة الإحصائيات
// ═══════════════════════════════════════════════════════════════════════════════

interface NasaqStatCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  subtitle?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  color?: "violet" | "indigo" | "purple" | "amber";
}

// ألوان البطاقات - مستوحاة من الشعار الرسمي
const colorMap = {
  violet: { 
    bg: "var(--nasaq-primary) / 0.08", 
    text: "var(--nasaq-primary)", 
    icon: "var(--nasaq-primary)", 
    gradient: "linear-gradient(to left, var(--nasaq-primary), var(--nasaq-primary-dark))" 
  },
  indigo: { 
    bg: "rgba(99, 102, 241, 0.08)", 
    text: "var(--nasaq-primary-dark)", 
    icon: "var(--nasaq-primary-dark)", 
    gradient: "linear-gradient(to left, var(--nasaq-primary-dark), var(--nasaq-primary-dark))" 
  },
  purple: { 
    bg: "rgba(124, 58, 237, 0.08)", 
    text: "var(--nasaq-primary-dark)", 
    icon: "var(--nasaq-primary-dark)", 
    gradient: "linear-gradient(to left, var(--nasaq-primary-dark), var(--nasaq-primary-dark))" 
  },
  amber: { 
    bg: "rgba(245, 158, 11, 0.08)", 
    text: "var(--yellow-500)", 
    icon: "var(--yellow-500)", 
    gradient: "linear-gradient(to left, var(--nasaq-primary), var(--nasaq-primary-hover))" 
  },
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
      style={{ 
        background: `linear-gradient(135deg, ${colors.bg} 0%, transparent 100%)`,
        borderColor: "var(--nasaq-primary) / 0.08"
      }}
    >
      <div 
        className="p-2.5 rounded-xl"
        style={{ backgroundColor: colors.bg }}
      >
        <div style={{ color: colors.icon }}>
          {icon}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p 
          className="text-xs font-medium truncate"
          style={{ color: "var(--muted-foreground)" }}
        >
          {label}
        </p>
        <p 
          className="text-xl font-bold mt-0.5"
          style={{ color: "var(--foreground)" }}
        >
          {value}
        </p>
        {subtitle && (
          <p 
            className="text-xs mt-0.5"
            style={{ color: "var(--muted-foreground)" }}
          >
            {subtitle}
          </p>
        )}
        {trend && trendValue && (
          <div className="flex items-center gap-1 mt-1">
            <span 
              className={cn(
                "text-xs font-medium",
                trend === "up" ? "text-emerald-600" : 
                trend === "down" ? "text-red-500" : "text-gray-500"
              )}
            >
              {trend === "up" ? "↑" : trend === "down" ? "↓" : "→"} {trendValue}
            </span>
          </div>
        )}
      </div>
    </NasaqCard>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// بطاقة الميزة
// ═══════════════════════════════════════════════════════════════════════════════

interface NasaqFeatureCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  onClick?: () => void;
}

export function NasaqFeatureCard({ 
  icon, 
  title, 
  description,
  onClick 
}: NasaqFeatureCardProps) {
  return (
    <NasaqCard 
      hover={!!onClick}
      onClick={onClick}
      className="group"
    >
      <div 
        className="w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-all group-hover:scale-105"
        style={{ 
          background: "linear-gradient(135deg, var(--nasaq-primary) / 0.08, rgba(99, 102, 241, 0.03))" 
        }}
      >
        <div style={{ color: "var(--nasaq-primary)" }}>
          {icon}
        </div>
      </div>
      <h3 
        className="font-semibold mb-1"
        style={{ color: "var(--foreground)" }}
      >
        {title}
      </h3>
      <p 
        className="text-sm"
        style={{ color: "var(--muted-foreground)" }}
      >
        {description}
      </p>
    </NasaqCard>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// بطاقة الإجراء السريع
// ═══════════════════════════════════════════════════════════════════════════════

interface NasaqActionCardProps {
  icon: ReactNode;
  label: string;
  onClick?: () => void;
  variant?: "default" | "gradient";
}

export function NasaqActionCard({ 
  icon, 
  label, 
  onClick,
  variant = "default"
}: NasaqActionCardProps) {
  if (variant === "gradient") {
    return (
      <button
        onClick={onClick}
        className="flex flex-col items-center gap-2 p-4 rounded-2xl transition-all hover:scale-105"
        style={{
          background: "linear-gradient(to left, var(--nasaq-primary), var(--nasaq-primary-dark))",
          boxShadow: "var(--nasaq-shadow-glow)"
        }}
      >
        <div className="text-white">
          {icon}
        </div>
        <span className="text-sm font-medium text-white">
          {label}
        </span>
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all hover:scale-105"
      style={{
        backgroundColor: "var(--white)",
        borderColor: "var(--nasaq-border)",
        boxShadow: "var(--nasaq-shadow-sm)"
      }}
    >
      <div 
        className="w-10 h-10 rounded-xl flex items-center justify-center"
        style={{ 
          background: "linear-gradient(135deg, var(--nasaq-primary) / 0.08, rgba(99, 102, 241, 0.03))" 
        }}
      >
        <div style={{ color: "var(--nasaq-primary)" }}>
          {icon}
        </div>
      </div>
      <span 
        className="text-sm font-medium"
        style={{ color: "var(--foreground)" }}
      >
        {label}
      </span>
    </button>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// بطاقة الحجز
// ═══════════════════════════════════════════════════════════════════════════════

interface NasaqBookingCardProps {
  customerName: string;
  serviceName: string;
  date: string;
  time: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  amount?: string;
  onClick?: () => void;
}

const statusConfig = {
  pending: { label: "قيد الانتظار", bg: "rgba(245, 158, 11, 0.1)", text: "var(--yellow-500)" },
  confirmed: { label: "مؤكد", bg: "rgba(16, 185, 129, 0.1)", text: "var(--green-500)" },
  completed: { label: "مكتمل", bg: "rgba(139, 92, 246, 0.1)", text: "var(--nasaq-primary)" },
  cancelled: { label: "ملغي", bg: "rgba(239, 68, 68, 0.1)", text: "var(--red-500)" },
};

export function NasaqBookingCard({ 
  customerName, 
  serviceName, 
  date, 
  time, 
  status,
  amount,
  onClick 
}: NasaqBookingCardProps) {
  const statusInfo = statusConfig[status];

  return (
    <NasaqCard 
      hover={!!onClick}
      onClick={onClick}
      className="flex items-center justify-between"
    >
      <div className="flex-1 min-w-0">
        <h4 
          className="font-semibold truncate"
          style={{ color: "var(--foreground)" }}
        >
          {customerName}
        </h4>
        <p 
          className="text-sm truncate"
          style={{ color: "var(--muted-foreground)" }}
        >
          {serviceName}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <span 
            className="text-xs"
            style={{ color: "var(--muted-foreground)" }}
          >
            {date}
          </span>
          <span style={{ color: "var(--border)" }}>•</span>
          <span 
            className="text-xs"
            style={{ color: "var(--muted-foreground)" }}
          >
            {time}
          </span>
        </div>
      </div>
      <div className="flex flex-col items-end gap-2">
        <span 
          className="text-xs font-medium px-2.5 py-1 rounded-full"
          style={{ 
            backgroundColor: statusInfo.bg, 
            color: statusInfo.text 
          }}
        >
          {statusInfo.label}
        </span>
        {amount && (
          <span 
            className="text-sm font-semibold"
            style={{ color: "var(--nasaq-primary)" }}
          >
            {amount}
          </span>
        )}
      </div>
    </NasaqCard>
  );
}

export default NasaqCard;
