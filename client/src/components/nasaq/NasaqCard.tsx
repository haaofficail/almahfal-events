/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نَسق - مكونات البطاقات
 * Nasaq Card Components
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * الهوية البصرية: تدرج بنفسجي (oklch(0.52 0.18 240)) ↔ أزرق هادئ (oklch(0.48 0.18 240))
 * الأسلوب: SaaS حديث | Minimal | راقٍ
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { nasaqColors } from "./NasaqLayout";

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
        borderColor: "oklch(0.92 0.04 240)",
        boxShadow: "0 2px 8px oklch(0.52 0.18 240 / 0.04)",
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
    bg: "oklch(0.52 0.18 240 / 0.08)", 
    text: "oklch(0.52 0.18 240)", 
    icon: "oklch(0.52 0.18 240)", 
    gradient: "linear-gradient(to left, oklch(0.52 0.18 240), oklch(0.48 0.18 240))" 
  },
  indigo: { 
    bg: "rgba(99, 102, 241, 0.08)", 
    text: "oklch(0.48 0.18 240)", 
    icon: "oklch(0.48 0.18 240)", 
    gradient: "linear-gradient(to left, oklch(0.48 0.18 240), oklch(0.44 0.18 240))" 
  },
  purple: { 
    bg: "rgba(124, 58, 237, 0.08)", 
    text: "oklch(0.44 0.18 240)", 
    icon: "oklch(0.44 0.18 240)", 
    gradient: "linear-gradient(to left, oklch(0.44 0.18 240), oklch(0.48 0.18 240))" 
  },
  amber: { 
    bg: "rgba(245, 158, 11, 0.08)", 
    text: "var(--yellow-500)", 
    icon: "var(--yellow-500)", 
    gradient: "linear-gradient(to left, #F59E0B, #D97706)" 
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
        borderColor: "oklch(0.52 0.18 240 / 0.08)"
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
          style={{ color: "#78716C" }}
        >
          {label}
        </p>
        <p 
          className="text-xl font-bold mt-0.5"
          style={{ color: "#1C1917" }}
        >
          {value}
        </p>
        {subtitle && (
          <p 
            className="text-xs mt-0.5"
            style={{ color: "#A8A29E" }}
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
          background: "linear-gradient(135deg, oklch(0.52 0.18 240 / 0.08), rgba(99, 102, 241, 0.03))" 
        }}
      >
        <div style={{ color: "oklch(0.52 0.18 240)" }}>
          {icon}
        </div>
      </div>
      <h3 
        className="font-semibold mb-1"
        style={{ color: "#1C1917" }}
      >
        {title}
      </h3>
      <p 
        className="text-sm"
        style={{ color: "#78716C" }}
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
          background: "linear-gradient(to left, oklch(0.52 0.18 240), oklch(0.48 0.18 240))",
          boxShadow: "0 4px 16px oklch(0.52 0.18 240 / 0.25)"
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
        borderColor: "oklch(0.92 0.04 240)",
        boxShadow: "0 2px 8px oklch(0.52 0.18 240 / 0.04)"
      }}
    >
      <div 
        className="w-10 h-10 rounded-xl flex items-center justify-center"
        style={{ 
          background: "linear-gradient(135deg, oklch(0.52 0.18 240 / 0.08), rgba(99, 102, 241, 0.03))" 
        }}
      >
        <div style={{ color: "oklch(0.52 0.18 240)" }}>
          {icon}
        </div>
      </div>
      <span 
        className="text-sm font-medium"
        style={{ color: "#44403C" }}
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
  completed: { label: "مكتمل", bg: "rgba(139, 92, 246, 0.1)", text: "oklch(0.52 0.18 240)" },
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
          style={{ color: "#1C1917" }}
        >
          {customerName}
        </h4>
        <p 
          className="text-sm truncate"
          style={{ color: "#78716C" }}
        >
          {serviceName}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <span 
            className="text-xs"
            style={{ color: "#A8A29E" }}
          >
            {date}
          </span>
          <span style={{ color: "#E7E5E4" }}>•</span>
          <span 
            className="text-xs"
            style={{ color: "#A8A29E" }}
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
            style={{ color: "oklch(0.52 0.18 240)" }}
          >
            {amount}
          </span>
        )}
      </div>
    </NasaqCard>
  );
}

export default NasaqCard;
