/**
 * صفحة التنبيهات الذكية للمورد - منصة محفل
 */

import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal,
  Bell, AlertTriangle, TrendingUp, TrendingDown,
  Clock, CheckCircle2, Star, DollarSign, Zap,
  ChevronLeft, Loader2, RefreshCw, ExternalLink,
  Lightbulb, Target, BarChart3
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toArabicNumber } from "@/lib/arabicNumbers";

// مكون التنقل السفلي
// أيقونات التنبيهات حسب النوع
const alertIcons: Record<string, any> = {
  high_demand_period: Calendar,
  low_booking_rate: TrendingDown,
  price_suggestion: DollarSign,
  review_trend: Star,
  customer_churn_risk: Users,
  task_bottleneck: Clock,
  revenue_opportunity: TrendingUp,
  seasonal_trend: BarChart3,
  competitor_insight: Target,
};

// ألوان الأولوية
const priorityColors: Record<string, { bg: string; text: string; border: string }> = {
  urgent: { bg: 'bg-[var(--nasaq-primary)]', text: 'text-[var(--nasaq-primary)]', border: 'border-[var(--nasaq-primary)]' },
  high: { bg: 'bg-[var(--nasaq-primary)]', text: 'text-[var(--nasaq-primary)]', border: 'border-[var(--nasaq-primary)]' },
  medium: { bg: 'bg-[var(--nasaq-primary)]', text: 'text-[color:var(--nasaq-primary-dark)]', border: 'border-[var(--nasaq-primary)]' },
  low: { bg: 'bg-[var(--nasaq-primary)]', text: 'text-[var(--nasaq-primary)]', border: 'border-[var(--nasaq-primary)]' },
};

const priorityLabels: Record<string, string> = {
  urgent: 'عاجل',
  high: 'مهم',
  medium: 'متوسط',
  low: 'منخفض',
};

// مكون بطاقة التنبيه
function AlertCard({ alert }: { alert: any }) {
  const [, setLocation] = useLocation();
  const Icon = alertIcons[alert.type] || Bell;
  const colors = priorityColors[alert.priority] || priorityColors.medium;
  
  return (
    <Card className={`${colors.bg} ${colors.border} border-2 hover:shadow-md transition-shadow`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-xl ${colors.bg} flex items-center justify-center flex-shrink-0`}>
            <Icon className={`w-6 h-6 ${colors.text}`} />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-bold nasaq-text-primary truncate">{alert.title}</h3>
              <Badge variant="outline" className={`${colors.text} ${colors.border} text-xs`}>
                {priorityLabels[alert.priority]}
              </Badge>
            </div>
            
            <p className="text-sm nasaq-text-sec mb-3 line-clamp-2">{alert.message}</p>
            
            {/* الاقتراحات */}
            {alert.suggestions && alert.suggestions.length > 0 && (
              <div className="nasaq-bg-surface/50 rounded-lg p-3 mb-3">
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <span className="text-xs font-medium nasaq-text-primary">اقتراحات</span>
                </div>
                <ul className="space-y-1">
                  {alert.suggestions.slice(0, 3).map((suggestion: string, index: number) => (
                    <li key={index} className="text-xs nasaq-text-sec flex items-start gap-2">
                      <span className="text-[var(--nasaq-primary)]">•</span>
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {/* زر الإجراء */}
            {alert.actionUrl && (
              <Button 
                size="sm" 
                variant="outline"
                className={`${colors.text} ${colors.border}`}
                onClick={() => setLocation(alert.actionUrl)}
              >
                <ExternalLink className="w-4 h-4 ml-2" />
                عرض التفاصيل
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// مكون إحصائيات سريعة
function QuickStats() {
  const { data: todayStats, isLoading } = trpc.vendorBooking.getTodayStats.useQuery();
  
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 mb-6">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="nasaq-bg-surface rounded-xl p-4 animate-pulse">
            <div className="h-4 nasaq-nasaq-bg-light rounded w-1/2 mb-2" />
            <div className="h-8 nasaq-nasaq-bg-light rounded w-3/4" />
          </div>
        ))}
      </div>
    );
  }
  
  const stats = [
    { 
      label: 'حجوزات اليوم', 
      value: todayStats?.todayBookings || 0, 
      icon: Calendar,
      color: 'text-[color:var(--nasaq-primary)]',
      bg: 'bg-[var(--nasaq-primary)]'
    },
    { 
      label: 'بانتظار التأكيد', 
      value: todayStats?.pendingConfirmation || 0, 
      icon: Clock,
      color: 'text-amber-600',
      bg: 'bg-amber-50'
    },
    { 
      label: 'إيرادات اليوم', 
      value: `${toArabicNumber(todayStats?.todayRevenue || 0)} ر.س`, 
      icon: DollarSign,
      color: 'text-[var(--nasaq-primary)]',
      bg: 'bg-[var(--nasaq-primary)]'
    },
    { 
      label: 'مناسبات اليوم', 
      value: todayStats?.upcomingToday || 0, 
      icon: Zap,
      color: 'text-[var(--nasaq-primary)]',
      bg: 'bg-[var(--nasaq-primary)]'
    },
  ];
  
  return (
    <div className="grid grid-cols-2 gap-3 mb-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div key={index} className="nasaq-bg-surface rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center`}>
                <Icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <span className="text-xs nasaq-text-sec">{stat.label}</span>
            </div>
            <div className="text-xl font-bold nasaq-text-primary">
              {typeof stat.value === 'number' ? toArabicNumber(stat.value) : stat.value}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// مكون تحليل الأنماط
function PatternsAnalysis() {
  const { data: patterns, isLoading } = trpc.ai.getBookingPatterns.useQuery();
  
  if (isLoading) {
    return (
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="animate-pulse space-y-3">
            <div className="h-4 nasaq-nasaq-bg-light rounded w-1/3" />
            <div className="h-16 nasaq-nasaq-bg-light rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }
  
  if (!patterns || (patterns.peakDays.length === 0 && patterns.popularServices.length === 0)) {
    return null;
  }
  
  return (
    <Card className="mb-6 border-0 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[var(--nasaq-primary)]" />
          تحليل أنماط الحجز
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {patterns.peakDays.length > 0 && (
          <div>
            <h4 className="text-sm font-medium nasaq-text-primary mb-2">أيام الذروة</h4>
            <div className="flex flex-wrap gap-2">
              {patterns.peakDays.map((day, index) => (
                <Badge key={index} variant="secondary" className="bg-[var(--nasaq-primary)]/10 text-[var(--nasaq-primary)]">
                  {day}
                </Badge>
              ))}
            </div>
          </div>
        )}
        
        {patterns.peakMonths.length > 0 && (
          <div>
            <h4 className="text-sm font-medium nasaq-text-primary mb-2">أشهر الذروة</h4>
            <div className="flex flex-wrap gap-2">
              {patterns.peakMonths.map((month, index) => (
                <Badge key={index} variant="secondary" className="bg-[var(--nasaq-primary)] text-[color:var(--nasaq-primary-dark)]">
                  {month}
                </Badge>
              ))}
            </div>
          </div>
        )}
        
        {patterns.averageLeadTime > 0 && (
          <div className="flex items-center justify-between p-3 nasaq-bg-page rounded-lg">
            <span className="text-sm nasaq-text-sec">متوسط وقت الحجز المسبق</span>
            <span className="font-bold text-[var(--nasaq-primary)]">
              {toArabicNumber(Math.round(patterns.averageLeadTime))} يوم
            </span>
          </div>
        )}
        
        {patterns.conversionRate > 0 && (
          <div className="flex items-center justify-between p-3 nasaq-bg-page rounded-lg">
            <span className="text-sm nasaq-text-sec">معدل التحويل</span>
            <span className="font-bold text-[var(--nasaq-primary)]">
              {toArabicNumber(Math.round(patterns.conversionRate))}%
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function VendorAlerts() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  
  const { 
    data: alerts, 
    isLoading, 
    refetch,
    isRefetching 
  } = trpc.ai.getVendorAlerts.useQuery();
  
  // تصنيف التنبيهات حسب الأولوية
  const urgentAlerts = alerts?.filter(a => a.priority === 'urgent') || [];
  const highAlerts = alerts?.filter(a => a.priority === 'high') || [];
  const otherAlerts = alerts?.filter(a => a.priority !== 'urgent' && a.priority !== 'high') || [];
  
  return (
    <div className="min-h-screen bg-background pb-24" dir="rtl">
      {/* Header */}
      <header className="nasaq-bg-surface sticky top-0 z-40 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => setLocation('/vendor')} className="p-2 -mr-2">
                <ChevronLeft className="w-5 h-5 nasaq-text-sec rotate-180" />
              </button>
              <div>
                <h1 className="font-bold nasaq-text-primary">التنبيهات الذكية</h1>
                <p className="text-xs nasaq-text-sec">تحليلات وتوصيات لتحسين أدائك</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => refetch()}
              disabled={isRefetching}
            >
              <RefreshCw className={`w-5 h-5 ${isRefetching ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </header>

      <main className="px-5 py-4">
        {/* إحصائيات سريعة */}
        <QuickStats />
        
        {/* تحليل الأنماط */}
        <PatternsAnalysis />
        
        {/* التنبيهات */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[var(--nasaq-primary)]" />
          </div>
        ) : alerts && alerts.length > 0 ? (
          <div className="space-y-4">
            {/* تنبيهات عاجلة */}
            {urgentAlerts.length > 0 && (
              <section>
                <h2 className="text-lg font-bold nasaq-text-primary mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-[var(--nasaq-primary)]" />
                  تنبيهات عاجلة
                </h2>
                <div className="space-y-3">
                  {urgentAlerts.map((alert, index) => (
                    <AlertCard key={index} alert={alert} />
                  ))}
                </div>
              </section>
            )}
            
            {/* تنبيهات مهمة */}
            {highAlerts.length > 0 && (
              <section>
                <h2 className="text-lg font-bold nasaq-text-primary mb-3 flex items-center gap-2">
                  <Bell className="w-5 h-5 text-[var(--nasaq-primary)]" />
                  تنبيهات مهمة
                </h2>
                <div className="space-y-3">
                  {highAlerts.map((alert, index) => (
                    <AlertCard key={index} alert={alert} />
                  ))}
                </div>
              </section>
            )}
            
            {/* تنبيهات أخرى */}
            {otherAlerts.length > 0 && (
              <section>
                <h2 className="text-lg font-bold nasaq-text-primary mb-3 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-[color:var(--nasaq-primary)]" />
                  اقتراحات وتوصيات
                </h2>
                <div className="space-y-3">
                  {otherAlerts.map((alert, index) => (
                    <AlertCard key={index} alert={alert} />
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          <Card className="border-0 shadow-sm">
            <CardContent className="py-12 text-center">
              <div className="w-16 h-14 rounded-full bg-[var(--nasaq-primary)] flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-[var(--nasaq-primary)]" />
              </div>
              <h3 className="font-bold text-lg nasaq-text-primary mb-2">كل شيء على ما يرام!</h3>
              <p className="nasaq-text-sec">لا توجد تنبيهات تحتاج انتباهك حالياً</p>
            </CardContent>
          </Card>
        )}
      </main>
</div>
  );
}
