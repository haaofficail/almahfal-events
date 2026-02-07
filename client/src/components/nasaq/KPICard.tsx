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
    <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
          {trend && (
            <p className={`mt-1 text-xs font-medium ${trend.isPositive ? "text-green-600" : "text-red-600"}`}>
              {trend.isPositive ? "↑" : "↓"} {trend.value}
            </p>
          )}
          {subtitle && (
            <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
          )}
        </div>
        <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
          <Icon className="w-5 h-5 text-[var(--nasaq-primary)]" />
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

export function KPIGrid({ children, cards }: KPIGridProps) {
  if (cards) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, index) => (
          <div key={index} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">{card.title}</p>
                <p className="mt-2 text-2xl font-bold text-gray-900">{card.value}</p>
                {card.trend && (
                  <p className={`mt-1 text-xs font-medium ${card.trend.isPositive ? "text-green-600" : "text-red-600"}`}>
                    {card.trend.isPositive ? "↑" : "↓"} {card.trend.value}
                  </p>
                )}
                {card.subtitle && (
                  <p className="mt-1 text-xs text-gray-500">{card.subtitle}</p>
                )}
              </div>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                card.color === "blue" ? "bg-blue-50" :
                card.color === "green" ? "bg-green-50" :
                card.color === "yellow" ? "bg-yellow-50" :
                card.color === "purple" ? "bg-purple-50" :
                "bg-purple-50"
              }`}>
                <span className={`${
                  card.color === "blue" ? "text-blue-600" :
                  card.color === "green" ? "text-green-600" :
                  card.color === "yellow" ? "text-yellow-600" :
                  card.color === "purple" ? "text-[var(--nasaq-primary)]" :
                  "text-[var(--nasaq-primary)]"
                }`}>{card.icon}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {children}
    </div>
  );
}
