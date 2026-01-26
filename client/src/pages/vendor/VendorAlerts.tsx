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
function BottomNav() {
  const [location] = useLocation();
  
  const navItems = [
    { path: "/vendor", icon: Home, label: "الرئيسية" },
    { path: "/vendor/customers", icon: Users, label: "العملاء" },
    { path: "/vendor/add", icon: Plus, label: "إضافة", isMain: true },
    { path: "/vendor/bookings", icon: Calendar, label: "الحجوزات" },
    { path: "/vendor/more", icon: MoreHorizontal, label: "المزيد" },
  ];
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50 safe-area-bottom">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const isActive = location === item.path || 
            (item.path !== "/vendor" && location.startsWith(item.path));
          const Icon = item.icon;
          
          if (item.isMain) {
            return (
              <Link key={item.path} href={item.path}>
                <div className="flex flex-col items-center -mt-6">
                  <div className="w-14 h-14 rounded-full bg-[#8B1538] flex items-center justify-center shadow-lg">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-xs text-[#8B1538] font-medium mt-1">{item.label}</span>
                </div>
              </Link>
            );
          }
          
          return (
            <Link key={item.path} href={item.path}>
              <div className="flex flex-col items-center py-2 px-4">
                <Icon className={`w-6 h-6 ${isActive ? 'text-[#8B1538]' : 'text-gray-400'}`} />
                <span className={`text-xs mt-1 ${isActive ? 'text-[#8B1538] font-medium' : 'text-gray-400'}`}>
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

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
  urgent: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
  high: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  medium: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  low: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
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
              <h3 className="font-bold text-[#1A1A1A] truncate">{alert.title}</h3>
              <Badge variant="outline" className={`${colors.text} ${colors.border} text-xs`}>
                {priorityLabels[alert.priority]}
              </Badge>
            </div>
            
            <p className="text-sm text-gray-600 mb-3 line-clamp-2">{alert.message}</p>
            
            {/* الاقتراحات */}
            {alert.suggestions && alert.suggestions.length > 0 && (
              <div className="bg-white/50 rounded-lg p-3 mb-3">
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <span className="text-xs font-medium text-gray-700">اقتراحات</span>
                </div>
                <ul className="space-y-1">
                  {alert.suggestions.slice(0, 3).map((suggestion: string, index: number) => (
                    <li key={index} className="text-xs text-gray-600 flex items-start gap-2">
                      <span className="text-[#8B1538]">•</span>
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
          <div key={i} className="bg-white rounded-xl p-4 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-2" />
            <div className="h-8 bg-gray-200 rounded w-3/4" />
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
      color: 'text-blue-600',
      bg: 'bg-blue-50'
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
      color: 'text-green-600',
      bg: 'bg-green-50'
    },
    { 
      label: 'مناسبات اليوم', 
      value: todayStats?.upcomingToday || 0, 
      icon: Zap,
      color: 'text-purple-600',
      bg: 'bg-purple-50'
    },
  ];
  
  return (
    <div className="grid grid-cols-2 gap-3 mb-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div key={index} className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center`}>
                <Icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <span className="text-xs text-gray-500">{stat.label}</span>
            </div>
            <div className="text-xl font-bold text-[#1A1A1A]">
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
            <div className="h-4 bg-gray-200 rounded w-1/3" />
            <div className="h-20 bg-gray-200 rounded" />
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
          <BarChart3 className="w-5 h-5 text-[#8B1538]" />
          تحليل أنماط الحجز
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {patterns.peakDays.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">أيام الذروة</h4>
            <div className="flex flex-wrap gap-2">
              {patterns.peakDays.map((day, index) => (
                <Badge key={index} variant="secondary" className="bg-[#8B1538]/10 text-[#8B1538]">
                  {day}
                </Badge>
              ))}
            </div>
          </div>
        )}
        
        {patterns.peakMonths.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">أشهر الذروة</h4>
            <div className="flex flex-wrap gap-2">
              {patterns.peakMonths.map((month, index) => (
                <Badge key={index} variant="secondary" className="bg-blue-50 text-blue-700">
                  {month}
                </Badge>
              ))}
            </div>
          </div>
        )}
        
        {patterns.averageLeadTime > 0 && (
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-sm text-gray-600">متوسط وقت الحجز المسبق</span>
            <span className="font-bold text-[#8B1538]">
              {toArabicNumber(Math.round(patterns.averageLeadTime))} يوم
            </span>
          </div>
        )}
        
        {patterns.conversionRate > 0 && (
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span className="text-sm text-gray-600">معدل التحويل</span>
            <span className="font-bold text-green-600">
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
    <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
      {/* Header */}
      <header className="bg-white sticky top-0 z-40 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => setLocation('/vendor')} className="p-2 -mr-2">
                <ChevronLeft className="w-5 h-5 text-gray-600 rotate-180" />
              </button>
              <div>
                <h1 className="font-bold text-[#1A1A1A]">التنبيهات الذكية</h1>
                <p className="text-xs text-gray-500">تحليلات وتوصيات لتحسين أدائك</p>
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

      <main className="px-5 py-6">
        {/* إحصائيات سريعة */}
        <QuickStats />
        
        {/* تحليل الأنماط */}
        <PatternsAnalysis />
        
        {/* التنبيهات */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[#8B1538]" />
          </div>
        ) : alerts && alerts.length > 0 ? (
          <div className="space-y-6">
            {/* تنبيهات عاجلة */}
            {urgentAlerts.length > 0 && (
              <section>
                <h2 className="text-lg font-bold text-[#1A1A1A] mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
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
                <h2 className="text-lg font-bold text-[#1A1A1A] mb-3 flex items-center gap-2">
                  <Bell className="w-5 h-5 text-orange-500" />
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
                <h2 className="text-lg font-bold text-[#1A1A1A] mb-3 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-blue-500" />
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
              <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="font-bold text-lg text-[#1A1A1A] mb-2">كل شيء على ما يرام!</h3>
              <p className="text-gray-500">لا توجد تنبيهات تحتاج انتباهك حالياً</p>
            </CardContent>
          </Card>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
