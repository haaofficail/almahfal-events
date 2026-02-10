import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  subtitle?: string;
}

export function KPICard({ title, value, icon: Icon, trend, subtitle }: KPICardProps) {
  return (
    <div
      className="nasaq-card-hover rounded-xl p-5 relative overflow-hidden"
      style={{
        background: 'var(--nasaq-surface)',
        border: '1px solid var(--nasaq-border-light)',
        boxShadow: 'var(--nasaq-shadow-card)',
      }}
    >
      <div
        className="absolute top-0 right-0 left-0 h-[2px]"
        style={{ background: 'var(--nasaq-gradient)' }}
      />
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-[13px] font-medium" style={{ color: 'var(--nasaq-text-secondary)' }}>{title}</p>
          <p className="mt-2.5 text-[26px] font-bold tracking-tight" style={{ color: 'var(--nasaq-text)', fontFamily: 'var(--nasaq-font-family-heading)', lineHeight: '1.1' }}>{value}</p>
          {trend && (
            <div className="mt-2">
              <span
                className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold"
                style={{
                  background: trend.isPositive ? 'var(--nasaq-success-light)' : 'var(--nasaq-danger-light)',
                  color: trend.isPositive ? 'var(--nasaq-success)' : 'var(--nasaq-danger)',
                }}
              >
                {trend.isPositive ? "↑" : "↓"} {trend.value}
              </span>
            </div>
          )}
          {subtitle && (
            <p className="mt-1.5 text-[11px]" style={{ color: 'var(--nasaq-muted-text)' }}>{subtitle}</p>
          )}
        </div>
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: 'var(--nasaq-primary-50)', color: 'var(--nasaq-primary)' }}
        >
          <Icon className="w-5 h-5" strokeWidth={1.8} />
        </div>
      </div>
    </div>
  );
}

interface KPICardData {
  title: string;
  value: string | number;
  icon: ReactNode;
  color?: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  subtitle?: string;
}

interface KPIGridProps {
  children?: ReactNode;
  cards?: KPICardData[];
}

const colorMap: Record<string, { bg: string; text: string }> = {
  blue: { bg: 'var(--nasaq-info-light)', text: 'var(--nasaq-info)' },
  green: { bg: 'var(--nasaq-success-light)', text: 'var(--nasaq-success)' },
  yellow: { bg: 'var(--nasaq-warning-light)', text: 'var(--nasaq-warning)' },
  purple: { bg: 'var(--nasaq-primary-50)', text: 'var(--nasaq-primary)' },
  gold: { bg: 'var(--nasaq-gold-light)', text: 'var(--nasaq-gold)' },
  accent: { bg: 'var(--nasaq-accent-light)', text: 'var(--nasaq-accent)' },
};

export function KPIGrid({ children, cards }: KPIGridProps) {
  if (cards) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 nasaq-stagger">
        {cards.map((card, index) => {
          const colors = colorMap[card.color || "purple"] || colorMap.purple;
          return (
            <div
              key={index}
              className="nasaq-card-hover rounded-xl p-5 relative overflow-hidden"
              style={{
                background: 'var(--nasaq-surface)',
                border: '1px solid var(--nasaq-border-light)',
                boxShadow: 'var(--nasaq-shadow-card)',
              }}
            >
              <div className="absolute top-0 right-0 left-0 h-[2px]" style={{ background: 'var(--nasaq-gradient)' }} />
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-[13px] font-medium" style={{ color: 'var(--nasaq-text-secondary)' }}>{card.title}</p>
                  <p className="mt-2.5 text-[26px] font-bold tracking-tight" style={{ color: 'var(--nasaq-text)', fontFamily: 'var(--nasaq-font-family-heading)', lineHeight: '1.1' }}>{card.value}</p>
                  {card.trend && (
                    <div className="mt-2">
                      <span
                        className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold"
                        style={{
                          background: card.trend.isPositive ? 'var(--nasaq-success-light)' : 'var(--nasaq-danger-light)',
                          color: card.trend.isPositive ? 'var(--nasaq-success)' : 'var(--nasaq-danger)',
                        }}
                      >
                        {card.trend.isPositive ? "↑" : "↓"} {card.trend.value}
                      </span>
                    </div>
                  )}
                  {card.subtitle && (
                    <p className="mt-1.5 text-[11px]" style={{ color: 'var(--nasaq-muted-text)' }}>{card.subtitle}</p>
                  )}
                </div>
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: colors.bg, color: colors.text }}
                >
                  {card.icon}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 nasaq-stagger">
      {children}
    </div>
  );
}
