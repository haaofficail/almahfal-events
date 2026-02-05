/**
 * صفحة التقارير والإحصائيات المتقدمة
 * Advanced Reports & Analytics Page
 */

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart3, PieChart, TrendingUp, TrendingDown, Download,
  Calendar, DollarSign, Users, Building2, Star, Package,
  ArrowUpRight, ArrowDownRight, Activity, Target, Zap,
  MapPin, Clock, CheckCircle, XCircle, AlertTriangle
} from "lucide-react";

// مكون بطاقة الإحصائية
function StatCard({ 
  title, 
  value, 
  change, 
  changeType,
  icon: Icon,
  description,
  color = "primary"
}: { 
  title: string; 
  value: string | number; 
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: any;
  description?: string;
  color?: "primary" | "green" | "blue" | "orange" | "purple" | "red";
}) {
  const colorClasses = {
    primary: "bg-primary/10 text-primary",
    green: "bg-green-100 text-green-600",
    blue: "bg-blue-100 text-blue-600",
    orange: "bg-orange-100 text-orange-600",
    purple: "bg-purple-100 text-purple-600",
    red: "bg-red-100 text-red-600",
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {change && (
              <div className={`flex items-center gap-1 text-sm ${
                changeType === "positive" ? "text-green-600" :
                changeType === "negative" ? "text-red-600" :
                "text-muted-foreground"
              }`}>
                {changeType === "positive" ? <ArrowUpRight className="h-4 w-4" /> :
                 changeType === "negative" ? <ArrowDownRight className="h-4 w-4" /> : null}
                <span>{change}</span>
              </div>
            )}
            {description && (
              <p className="text-xs text-muted-foreground">{description}</p>
            )}
          </div>
          <div className={`p-3 rounded-xl ${colorClasses[color]}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// مكون الرسم البياني البسيط (شريطي)
function SimpleBarChart({ data, label }: { data: { name: string; value: number }[]; label: string }) {
  const maxValue = Math.max(...data.map(d => d.value), 1);

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      {data.map((item, index) => (
        <div key={index} className="space-y-1">
          <div className="flex justify-between text-sm">
            <span>{item.name}</span>
            <span className="font-medium">{item.value.toLocaleString()}</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary rounded-full transition-all"
              style={{ width: `${(item.value / maxValue) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// مكون الرسم البياني الدائري البسيط
function SimplePieChart({ data, label }: { data: { name: string; value: number; color: string }[]; label: string }) {
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1;

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <div className="flex items-center gap-4">
        <div className="relative w-24 h-24">
          <svg viewBox="0 0 100 100" className="transform -rotate-90">
            {data.reduce((acc, item, index) => {
              const percentage = (item.value / total) * 100;
              const offset = acc.offset;
              acc.elements.push(
                <circle
                  key={index}
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke={item.color}
                  strokeWidth="20"
                  strokeDasharray={`${percentage * 2.51} ${251 - percentage * 2.51}`}
                  strokeDashoffset={-offset * 2.51}
                />
              );
              acc.offset += percentage;
              return acc;
            }, { elements: [] as React.ReactElement[], offset: 0 }).elements}
          </svg>
        </div>
        <div className="space-y-2">
          {data.map((item, index) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
              <span>{item.name}</span>
              <span className="font-medium">({((item.value / total) * 100).toFixed(0)}%)</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdminReportsAdvanced() {
  const [activeTab, setActiveTab] = useState("overview");

  // جلب البيانات
  const { data: dashboardStats } = trpc.adminReports.getDashboardStats.useQuery();
  const { data: revenueStats } = trpc.adminReports.getRevenueReport.useQuery({});
  const { data: bookingStats } = trpc.adminReports.getBookingsReport.useQuery({});
  const { data: vendorStats } = trpc.adminReports.getUsersReport.useQuery({});
  const { data: geoStats } = trpc.adminReports.getGeographicReport.useQuery();

  // تحويل البيانات للرسوم البيانية
  const cityChartData = geoStats?.bookingsByCity?.map((c: any) => ({
    name: c.city || 'غير محدد',
    value: c.count || 0
  })) || [];

  const topVendors = vendorStats?.topVendors?.map((v: any) => ({
    name: v.name || 'غير معروف',
    value: v.revenue || 0,
  })) || [];

  return (
    <div className="min-h-screen bg-gray-50/50 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">التقارير والإحصائيات</h1>
          <p className="text-muted-foreground">تحليلات شاملة لأداء المنصة</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 ml-2" />
            تصدير
          </Button>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="إجمالي الإيرادات"
          value={`${(dashboardStats?.revenue?.total || 0).toLocaleString()} ر.س`}
          icon={DollarSign}
          color="green"
        />
        <StatCard
          title="إجمالي الحجوزات"
          value={dashboardStats?.bookings?.total || 0}
          icon={Calendar}
          color="blue"
        />
        <StatCard
          title="إجمالي المستخدمين"
          value={dashboardStats?.users?.total || 0}
          icon={Users}
          color="purple"
        />
        <StatCard
          title="إجمالي الخدمات"
          value={dashboardStats?.services?.total || 0}
          icon={Package}
          color="orange"
        />
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="overview">
            <BarChart3 className="h-4 w-4 ml-2" />
            نظرة عامة
          </TabsTrigger>
          <TabsTrigger value="revenue">
            <DollarSign className="h-4 w-4 ml-2" />
            الإيرادات
          </TabsTrigger>
          <TabsTrigger value="bookings">
            <Calendar className="h-4 w-4 ml-2" />
            الحجوزات
          </TabsTrigger>
          <TabsTrigger value="vendors">
            <Building2 className="h-4 w-4 ml-2" />
            الموردين
          </TabsTrigger>
          <TabsTrigger value="geographic">
            <MapPin className="h-4 w-4 ml-2" />
            التوزيع الجغرافي
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>ملخص الأداء</CardTitle>
                <CardDescription>نظرة سريعة على أهم المؤشرات</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>الحجوزات المكتملة</span>
                  </div>
                  <span className="font-bold">{dashboardStats?.bookings?.completed || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <XCircle className="h-5 w-5 text-red-500" />
                    <span>الحجوزات الملغاة</span>
                  </div>
                  <span className="font-bold">{dashboardStats?.bookings?.cancelled || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Star className="h-5 w-5 text-yellow-500" />
                    <span>متوسط التقييم</span>
                  </div>
                  <span className="font-bold">4.5 / 5</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-blue-500" />
                    <span>الموردين النشطين</span>
                  </div>
                  <span className="font-bold">{dashboardStats?.users?.vendors || 0}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>أفضل الموردين</CardTitle>
                <CardDescription>حسب الإيرادات</CardDescription>
              </CardHeader>
              <CardContent>
                {topVendors.length > 0 ? (
                  <SimpleBarChart data={topVendors.slice(0, 5)} label="الإيرادات (ر.س)" />
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    لا توجد بيانات
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Revenue Tab */}
        <TabsContent value="revenue">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <StatCard
              title="إجمالي الإيرادات"
              value={`${(dashboardStats?.revenue?.total || 0).toLocaleString()} ر.س`}
              icon={DollarSign}
              color="green"
            />
            <StatCard
              title="العمولات المحصلة"
              value={`${(revenueStats?.summary?.totalCommissions || 0).toLocaleString()} ر.س`}
              icon={Target}
              color="blue"
            />
            <StatCard
              title="إيرادات الاشتراكات"
              value={`${(revenueStats?.summary?.subscriptionRevenue || 0).toLocaleString()} ر.س`}
              icon={Package}
              color="purple"
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>تفاصيل الإيرادات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-green-50 rounded-lg text-center">
                  <p className="text-sm text-green-600">إيرادات اليوم</p>
                  <p className="text-xl font-bold text-green-700">{dashboardStats?.revenue?.today || 0} ر.س</p>
                </div>
                <div className="p-4 bg-blue-50 rounded-lg text-center">
                  <p className="text-sm text-blue-600">هذا الأسبوع</p>
                  <p className="text-xl font-bold text-blue-700">{0 || 0} ر.س</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg text-center">
                  <p className="text-sm text-purple-600">هذا الشهر</p>
                  <p className="text-xl font-bold text-purple-700">{dashboardStats?.revenue?.thisMonth || 0} ر.س</p>
                </div>
                <div className="p-4 bg-orange-50 rounded-lg text-center">
                  <p className="text-sm text-orange-600">الإجمالي</p>
                  <p className="text-xl font-bold text-orange-700">{dashboardStats?.revenue?.total || 0} ر.س</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Bookings Tab */}
        <TabsContent value="bookings">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <StatCard
              title="إجمالي الحجوزات"
              value={dashboardStats?.bookings?.total || 0}
              icon={Calendar}
              color="blue"
            />
            <StatCard
              title="حجوزات مكتملة"
              value={dashboardStats?.bookings?.completed || 0}
              icon={CheckCircle}
              color="green"
            />
            <StatCard
              title="حجوزات اليوم"
              value={dashboardStats?.bookings?.today || 0}
              icon={Clock}
              color="purple"
            />
            <StatCard
              title="حجوزات ملغاة"
              value={dashboardStats?.bookings?.cancelled || 0}
              icon={XCircle}
              color="red"
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>توزيع حالات الحجوزات</CardTitle>
            </CardHeader>
            <CardContent>
              <SimplePieChart 
                data={[
                  { name: 'مكتملة', value: dashboardStats?.bookings?.completed || 0, color: '#22c55e' },
                  { name: 'ملغاة', value: dashboardStats?.bookings?.cancelled || 0, color: "var(--red-500)" },
                  { name: 'قيد التنفيذ', value: (dashboardStats?.bookings?.total || 0) - (dashboardStats?.bookings?.completed || 0) - (dashboardStats?.bookings?.cancelled || 0), color: "var(--nasaq-primary)" },
                ]}
                label="توزيع الحجوزات"
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Vendors Tab */}
        <TabsContent value="vendors">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <StatCard
              title="إجمالي الموردين"
              value={dashboardStats?.users?.vendors || 0}
              icon={Building2}
              color="blue"
            />
            <StatCard
              title="موردين جدد هذا الشهر"
              value={dashboardStats?.users?.newThisMonth || 0}
              icon={TrendingUp}
              color="green"
            />
            <StatCard
              title="إجمالي العملاء"
              value={dashboardStats?.users?.customers || 0}
              icon={Users}
              color="purple"
            />
            <StatCard
              title="مستخدمين جدد اليوم"
              value={dashboardStats?.users?.newToday || 0}
              icon={Activity}
              color="orange"
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>أفضل الموردين</CardTitle>
              <CardDescription>حسب الإيرادات</CardDescription>
            </CardHeader>
            <CardContent>
              {topVendors.length > 0 ? (
                <SimpleBarChart data={topVendors.slice(0, 10)} label="الإيرادات (ر.س)" />
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  لا توجد بيانات
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Geographic Tab */}
        <TabsContent value="geographic">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>الحجوزات حسب المدينة</CardTitle>
              </CardHeader>
              <CardContent>
                {cityChartData.length > 0 ? (
                  <SimpleBarChart data={cityChartData.slice(0, 10)} label="عدد الحجوزات" />
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    لا توجد بيانات
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>الخدمات حسب المدينة</CardTitle>
              </CardHeader>
              <CardContent>
                {geoStats && geoStats?.servicesByCity?.length > 0 ? (
                  <SimpleBarChart 
                    data={geoStats.servicesByCity.slice(0, 10).map((c: any) => ({
                      name: c.city || 'غير محدد',
                      value: c.count || 0
                    }))} 
                    label="عدد الخدمات" 
                  />
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    لا توجد بيانات
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
