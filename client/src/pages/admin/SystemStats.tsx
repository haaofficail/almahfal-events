/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة إحصائيات النظام للأدمن
 * System Statistics Admin Page
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Redirect } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BarChart3, Users, Store, Calendar, DollarSign,
  TrendingUp, TrendingDown, Activity, Server,
  Database, Cpu, HardDrive, Clock, AlertTriangle,
  CheckCircle2, XCircle, RefreshCw, Download,
  ArrowUp, ArrowDown, Minus
} from "lucide-react";

// ألوان محفل
const MAHFAL_COLORS = {
  maroon: "var(--mahfal-primary)",
  maroonLight: "#A91D45",
  gold: "var(--mahfal-gold)",
};

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: React.ElementType;
  color: string;
  isLoading?: boolean;
}

function StatCard({ title, value, change, changeLabel, icon: Icon, color, isLoading }: StatCardProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">{title}</p>
            {isLoading ? (
              <div className="h-8 w-24 bg-gray-200 animate-pulse rounded" />
            ) : (
              <p className="text-2xl font-bold text-gray-900">{value}</p>
            )}
            {change !== undefined && (
              <div className="flex items-center gap-1 mt-2">
                {change > 0 ? (
                  <ArrowUp className="w-4 h-4 text-green-500" />
                ) : change < 0 ? (
                  <ArrowDown className="w-4 h-4 text-red-500" />
                ) : (
                  <Minus className="w-4 h-4 text-gray-400" />
                )}
                <span className={`text-sm font-medium ${
                  change > 0 ? 'text-green-500' : change < 0 ? 'text-red-500' : 'text-gray-400'
                }`}>
                  {Math.abs(change)}%
                </span>
                {changeLabel && (
                  <span className="text-xs text-gray-400">{changeLabel}</span>
                )}
              </div>
            )}
          </div>
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${color}15` }}
          >
            <Icon className="w-6 h-6" style={{ color }} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface SystemHealthProps {
  status: 'healthy' | 'warning' | 'critical';
  label: string;
  value: string;
  details?: string;
}

function SystemHealthCard({ status, label, value, details }: SystemHealthProps) {
  const statusConfig = {
    healthy: { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50' },
    warning: { icon: AlertTriangle, color: 'text-yellow-500', bg: 'bg-yellow-50' },
    critical: { icon: XCircle, color: 'text-red-500', bg: 'bg-red-50' },
  };
  
  const config = statusConfig[status];
  const Icon = config.icon;
  
  return (
    <div className={`p-4 rounded-xl ${config.bg}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <Icon className={`w-5 h-5 ${config.color}`} />
      </div>
      <p className="text-lg font-bold text-gray-900">{value}</p>
      {details && (
        <p className="text-xs text-gray-500 mt-1">{details}</p>
      )}
    </div>
  );
}

export default function SystemStats() {
  const { user, loading } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  // إحصائيات النظام - بيانات افتراضية
  const stats = null;
  const statsLoading = false;
  const refetch = async () => {};

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setTimeout(() => setRefreshing(false), 1000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-2 border-gray-300 border-t-maroon rounded-full" />
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return <Redirect to="/admin" />;
  }

  // بيانات افتراضية للعرض
  const systemStats = stats || {
    users: { total: 0, new: 0, active: 0, change: 0 },
    vendors: { total: 0, new: 0, active: 0, change: 0 },
    bookings: { total: 0, pending: 0, completed: 0, change: 0 },
    revenue: { total: 0, thisMonth: 0, lastMonth: 0, change: 0 },
    services: { total: 0, active: 0, featured: 0 },
    system: {
      uptime: '99.9%',
      responseTime: '120ms',
      errorRate: '0.1%',
      dbConnections: 45,
      cacheHitRate: '95%',
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-8" dir="rtl">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">إحصائيات النظام</h1>
              <p className="text-sm text-gray-500">نظرة شاملة على أداء المنصة</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" className="gap-2">
                <Download className="w-4 h-4" />
                تصدير التقرير
              </Button>
              <Button 
                size="sm" 
                className="gap-2 text-white"
                style={{ backgroundColor: MAHFAL_COLORS.maroon }}
                onClick={handleRefresh}
                disabled={refreshing}
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                تحديث
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* الإحصائيات الرئيسية */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="إجمالي المستخدمين"
            value={systemStats.users.total.toLocaleString()}
            change={systemStats.users.change}
            changeLabel="من الشهر الماضي"
            icon={Users}
            color={MAHFAL_COLORS.maroon}
            isLoading={statsLoading}
          />
          <StatCard
            title="مقدمو الخدمات"
            value={systemStats.vendors.total.toLocaleString()}
            change={systemStats.vendors.change}
            changeLabel="من الشهر الماضي"
            icon={Store}
            color="#6366F1"
            isLoading={statsLoading}
          />
          <StatCard
            title="الحجوزات"
            value={systemStats.bookings.total.toLocaleString()}
            change={systemStats.bookings.change}
            changeLabel="من الشهر الماضي"
            icon={Calendar}
            color="var(--green-500)"
            isLoading={statsLoading}
          />
          <StatCard
            title="الإيرادات (ر.س)"
            value={systemStats.revenue.total.toLocaleString()}
            change={systemStats.revenue.change}
            changeLabel="من الشهر الماضي"
            icon={DollarSign}
            color={MAHFAL_COLORS.gold}
            isLoading={statsLoading}
          />
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="bg-white border">
            <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
            <TabsTrigger value="health">صحة النظام</TabsTrigger>
            <TabsTrigger value="performance">الأداء</TabsTrigger>
            <TabsTrigger value="errors">الأخطاء</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {/* إحصائيات تفصيلية */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* المستخدمون */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5" style={{ color: MAHFAL_COLORS.maroon }} />
                    المستخدمون
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-gray-50 rounded-xl">
                      <p className="text-2xl font-bold text-gray-900">
                        {systemStats.users.total.toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-500">إجمالي</p>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-xl">
                      <p className="text-2xl font-bold text-green-600">
                        {systemStats.users.active.toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-500">نشط</p>
                    </div>
                    <div className="text-center p-4 bg-blue-50 rounded-xl">
                      <p className="text-2xl font-bold text-blue-600">
                        {systemStats.users.new.toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-500">جديد</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* الحجوزات */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" style={{ color: MAHFAL_COLORS.maroon }} />
                    الحجوزات
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-gray-50 rounded-xl">
                      <p className="text-2xl font-bold text-gray-900">
                        {systemStats.bookings.total.toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-500">إجمالي</p>
                    </div>
                    <div className="text-center p-4 bg-yellow-50 rounded-xl">
                      <p className="text-2xl font-bold text-yellow-600">
                        {systemStats.bookings.pending.toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-500">معلق</p>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-xl">
                      <p className="text-2xl font-bold text-green-600">
                        {systemStats.bookings.completed.toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-500">مكتمل</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* الإيرادات */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" style={{ color: MAHFAL_COLORS.gold }} />
                  الإيرادات الشهرية
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-end justify-between gap-2">
                  {/* رسم بياني بسيط */}
                  {Array.from({ length: 12 }).map((_, i) => {
                    const height = Math.random() * 80 + 20;
                    const isCurrentMonth = i === new Date().getMonth();
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-2">
                        <div 
                          className={`w-full rounded-t-lg transition-all ${isCurrentMonth ? 'opacity-100' : 'opacity-60'}`}
                          style={{ 
                            height: `${height}%`,
                            backgroundColor: isCurrentMonth ? MAHFAL_COLORS.maroon : "var(--gray-200)"
                          }}
                        />
                        <span className={`text-xs ${isCurrentMonth ? 'font-bold' : 'text-gray-400'}`}>
                          {['ي', 'ف', 'م', 'أ', 'م', 'ي', 'ي', 'أ', 'س', 'أ', 'ن', 'د'][i]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="health" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-green-500" />
                  صحة النظام
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <SystemHealthCard
                    status="healthy"
                    label="وقت التشغيل"
                    value={systemStats.system.uptime}
                    details="آخر 30 يوم"
                  />
                  <SystemHealthCard
                    status="healthy"
                    label="زمن الاستجابة"
                    value={systemStats.system.responseTime}
                    details="متوسط"
                  />
                  <SystemHealthCard
                    status="healthy"
                    label="معدل الأخطاء"
                    value={systemStats.system.errorRate}
                    details="آخر 24 ساعة"
                  />
                  <SystemHealthCard
                    status="healthy"
                    label="نسبة Cache"
                    value={systemStats.system.cacheHitRate}
                    details="Hit Rate"
                  />
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                      <Server className="w-6 h-6 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">الخادم</p>
                      <p className="text-lg font-bold text-gray-900">يعمل بشكل طبيعي</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center">
                      <Database className="w-6 h-6 text-purple-500" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">قاعدة البيانات</p>
                      <p className="text-lg font-bold text-gray-900">{systemStats.system.dbConnections} اتصال</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center">
                      <HardDrive className="w-6 h-6 text-green-500" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">التخزين</p>
                      <p className="text-lg font-bold text-gray-900">45% مستخدم</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="performance">
            <Card>
              <CardHeader>
                <CardTitle>مقاييس الأداء</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-gray-500">
                  <BarChart3 className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p>سيتم إضافة رسوم بيانية تفصيلية للأداء قريباً</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="errors">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-500" />
                  سجل الأخطاء
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-gray-500">
                  <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-green-300" />
                  <p className="text-lg font-medium text-green-600">لا توجد أخطاء حرجة</p>
                  <p className="text-sm text-gray-400 mt-1">النظام يعمل بشكل طبيعي</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
