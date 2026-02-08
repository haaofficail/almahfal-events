/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * مكون شاشة التحميل الموحدة
 * Unified Loading Screen Component
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useLocation } from "wouter";
import { Loader2 } from "lucide-react";

// ألوان محفل
const MAHFAL_COLORS = {
  maroon: "var(--mahfal-primary)",
  gradient: "linear-gradient(135deg, var(--mahfal-primary) 0%, var(--mahfal-gradient-end) 100%)",
};

// ألوان نسق - من PortalHeader (PORTAL_CONFIG)
const NASAQ_COLORS = {
  violet: "var(--nasaq-primary)",
  gradient: "linear-gradient(to left, var(--nasaq-primary), var(--nasaq-primary-hover))",
};

interface LoadingScreenProps {
  message?: string;
  variant?: 'mahfal' | 'nasaq' | 'auto';
  fullScreen?: boolean;
}

export default function LoadingScreen({ 
  message = 'جاري التحميل...', 
  variant = 'auto',
  fullScreen = true 
}: LoadingScreenProps) {
  const [location] = useLocation();
  
  // تحديد النوع تلقائياً بناءً على المسار
  const isNasaq = variant === 'nasaq' || 
    (variant === 'auto' && (location.startsWith('/vendor') || location.startsWith('/nasaq')));
  
  const colors = isNasaq ? NASAQ_COLORS : MAHFAL_COLORS;
  const brandName = isNasaq ? 'نَسق' : 'محفل';

  const content = (
    <div className="flex flex-col items-center justify-center gap-6">
      {/* Logo with pulse animation */}
      <div className="relative">
        <div 
          className="absolute inset-0 rounded-full blur-xl animate-pulse"
          style={{ 
            background: colors.gradient,
            opacity: 0.2,
            transform: 'scale(1.5)'
          }}
        />
        <span 
          className="text-4xl font-bold tracking-tight relative z-10"
          style={{
            background: colors.gradient,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}
        >
          {brandName}
        </span>
      </div>

      {/* Spinner */}
      <div className="relative">
        <Loader2 
          className="w-10 h-10 animate-spin"
          style={{ color: isNasaq ? NASAQ_COLORS.violet : MAHFAL_COLORS.maroon }}
        />
      </div>

      {/* Message */}
      <p className="text-sm text-muted-foreground animate-pulse">
        {message}
      </p>
    </div>
  );

  if (!fullScreen) {
    return (
      <div className="flex items-center justify-center py-20" dir="rtl">
        {content}
      </div>
    );
  }

  return (
    <div 
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{
        background: isNasaq 
          ? 'var(--nasaq-gradient-soft)'
          : 'var(--mahfal-gradient-soft)'
      }}
      dir="rtl"
    >
      {/* Background Decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute top-20 right-10 w-[400px] h-[400px] rounded-full blur-[120px] animate-pulse"
          style={{ 
            background: isNasaq 
              ? 'rgba(139, 92, 246, 0.08)' 
              : 'rgba(139, 21, 56, 0.08)' 
          }}
        />
        <div 
          className="absolute bottom-20 left-10 w-[300px] h-[300px] rounded-full blur-[100px] animate-pulse"
          style={{ 
            background: isNasaq 
              ? 'rgba(99, 102, 241, 0.08)' 
              : 'rgba(114, 47, 55, 0.08)' 
          }}
        />
      </div>

      {content}
    </div>
  );
}

// مكون Skeleton للبطاقات
export function CardSkeleton({ count = 1 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div 
          key={i}
          className="bg-white rounded-2xl p-4 animate-pulse"
          style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gray-200 rounded-xl" />
            <div className="flex-1">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
            </div>
          </div>
          <div className="h-3 bg-gray-200 rounded w-full mb-2" />
          <div className="h-3 bg-gray-200 rounded w-2/3" />
        </div>
      ))}
    </div>
  );
}

// مكون Skeleton للجدول
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="bg-white rounded-2xl overflow-hidden animate-pulse">
      <div className="h-12 bg-gray-100 flex items-center px-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-4 bg-gray-200 rounded flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-14 border-t border-gray-100 flex items-center px-4 gap-4">
          {Array.from({ length: 4 }).map((_, j) => (
            <div key={j} className="h-3 bg-gray-200 rounded flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}

// مكون Skeleton للإحصائيات
export function StatsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <div 
          key={i}
          className="bg-white rounded-2xl p-4 animate-pulse"
          style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-gray-200 rounded-lg" />
            <div className="h-3 bg-gray-200 rounded w-16" />
          </div>
          <div className="h-6 bg-gray-200 rounded w-20 mb-1" />
          <div className="h-2 bg-gray-200 rounded w-12" />
        </div>
      ))}
    </div>
  );
}
