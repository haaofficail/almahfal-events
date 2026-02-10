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
        "rounded-xl transition-all",
        paddingClasses[padding],
        hover && "cursor-pointer nasaq-card-hover",
        className
      )}
      style={{ 
        background: "var(--nasaq-surface)",
        border: "1px solid var(--nasaq-border-light)",
        boxShadow: "var(--nasaq-shadow-card)",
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
    bg: "var(--nasaq-primary-50)", 
    text: "var(--nasaq-primary)", 
    icon: "var(--nasaq-primary)", 
    gradient: "var(--nasaq-gradient)" 
  },
  indigo: { 
    bg: "var(--nasaq-info-light)", 
    text: "var(--nasaq-primary-dark)", 
    icon: "var(--nasaq-primary-dark)", 
    gradient: "var(--nasaq-gradient)" 
  },
  purple: { 
    bg: "var(--nasaq-primary-50)", 
    text: "var(--nasaq-secondary)", 
    icon: "var(--nasaq-secondary)", 
    gradient: "var(--nasaq-gradient)" 
  },
  amber: { 
    bg: "var(--nasaq-gold-light)", 
    text: "var(--nasaq-gold)", 
    icon: "var(--nasaq-gold)", 
    gradient: "var(--nasaq-gradient-gold)" 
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
          style={{ color: "var(--nasaq-text-secondary)" }}
        >
          {label}
        </p>
        <p 
          className="text-xl font-bold mt-0.5"
          style={{ color: "var(--nasaq-text)" }}
        >
          {value}
        </p>
        {subtitle && (
          <p 
            className="text-xs mt-0.5"
            style={{ color: "var(--nasaq-text-secondary)" }}
          >
            {subtitle}
          </p>
        )}
        {trend && trendValue && (
          <div className="flex items-center gap-1 mt-1">
            <span 
              className="text-xs font-medium"
              style={{
                color: trend === "up" ? "var(--nasaq-success)" : 
                  trend === "down" ? "var(--nasaq-danger)" : "var(--nasaq-muted-text)"
              }}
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
          background: "var(--nasaq-primary-50)" 
        }}
      >
        <div style={{ color: "var(--nasaq-primary)" }}>
          {icon}
        </div>
      </div>
      <h3 
        className="font-semibold mb-1"
        style={{ color: "var(--nasaq-text)", fontFamily: "var(--nasaq-font-family-heading)" }}
      >
        {title}
      </h3>
      <p 
        className="text-sm"
        style={{ color: "var(--nasaq-text-secondary)" }}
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
        className="flex flex-col items-center gap-2 p-4 rounded-xl transition-all hover:scale-105 nasaq-card-hover"
        style={{
          background: "var(--nasaq-gradient)",
          boxShadow: "var(--nasaq-shadow-md)"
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
      className="flex flex-col items-center gap-2 p-4 rounded-xl transition-all hover:scale-105 nasaq-card-hover"
      style={{
        background: "var(--nasaq-surface)",
        border: "1px solid var(--nasaq-border-light)",
        boxShadow: "var(--nasaq-shadow-card)"
      }}
    >
      <div 
        className="w-10 h-10 rounded-xl flex items-center justify-center"
        style={{ 
          background: "var(--nasaq-primary-50)" 
        }}
      >
        <div style={{ color: "var(--nasaq-primary)" }}>
          {icon}
        </div>
      </div>
      <span 
        className="text-sm font-medium"
        style={{ color: "var(--nasaq-text)" }}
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
  pending: { label: "قيد الانتظار", bg: "var(--nasaq-warning-light)", text: "var(--nasaq-warning)" },
  confirmed: { label: "مؤكد", bg: "var(--nasaq-success-light)", text: "var(--nasaq-success)" },
  completed: { label: "مكتمل", bg: "var(--nasaq-primary-50)", text: "var(--nasaq-primary)" },
  cancelled: { label: "ملغي", bg: "var(--nasaq-danger-light)", text: "var(--nasaq-danger)" },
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
          style={{ color: "var(--nasaq-text)" }}
        >
          {customerName}
        </h4>
        <p 
          className="text-sm truncate"
          style={{ color: "var(--nasaq-text-secondary)" }}
        >
          {serviceName}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <span 
            className="text-xs"
            style={{ color: "var(--nasaq-muted-text)" }}
          >
            {date}
          </span>
          <span style={{ color: "var(--nasaq-border)" }}>•</span>
          <span 
            className="text-xs"
            style={{ color: "var(--nasaq-muted-text)" }}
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
