/**
 * لوحة تحكم الأدمن المتقدمة
 * Advanced Admin Dashboard
 */

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, Building2, CreditCard, TrendingUp, TrendingDown, 
  AlertTriangle, CheckCircle, Clock, DollarSign, Star,
  FileText, Bell, Shield, Activity, Calendar, Package,
  ArrowUpRight, ArrowDownRight, BarChart3, PieChart,
  Wallet, Receipt, UserCheck, UserX, MessageSquare
} from "lucide-react";
import { Link } from "wouter";

// مكون بطاقة الإحصائيات
function StatCard({ 
  title, 
  value, 
  change, 
  changeType = "neutral",
  icon: Icon,
  description,
  href
}: { 
  title: string; 
  value: string | number; 
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: any;
  description?: string;
  href?: string;
}) {
  const content = (
    <Card className="hover:shadow-md transition-shadow cursor-pointer">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold">{value}</p>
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
          <div className="p-3 rounded-xl bg-primary/10">
            <Icon className="h-6 w-6 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }
  return content;
}

// مكون التنبيهات العاجلة
function UrgentAlerts({ alerts }: { alerts: any[] }) {
  if (!alerts || alerts.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground">
          <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-500" />
          <p>لا توجد تنبيهات عاجلة</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-red-200 bg-red-50/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2 text-red-700">
          <AlertTriangle className="h-5 w-5" />
          تنبيهات عاجلة ({alerts.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {alerts.map((alert, index) => (
          <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg border border-red-100">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-full ${
                alert.type === 'withdrawal' ? 'bg-orange-100 text-orange-600' :
                alert.type === 'complaint' ? 'bg-red-100 text-red-600' :
                alert.type === 'vendor' ? 'bg-blue-100 text-blue-600' :
                'bg-gray-100 text-gray-600'
              }`}>
                {alert.type === 'withdrawal' ? <Wallet className="h-4 w-4" /> :
                 alert.type === 'complaint' ? <MessageSquare className="h-4 w-4" /> :
                 alert.type === 'vendor' ? <Building2 className="h-4 w-4" /> :
                 <AlertTriangle className="h-4 w-4" />}
              </div>
              <div>
                <p className="font-medium text-sm">{alert.title}</p>
                <p className="text-xs text-muted-foreground">{alert.description}</p>
              </div>
            </div>
            <Button size="sm" variant="outline">
              معالجة
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// مكون آخر النشاطات
function RecentActivities({ activities }: { activities: any[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Activity className="h-5 w-5" />
          آخر النشاطات
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities && activities.length > 0 ? activities.slice(0, 10).map((activity, index) => (
            <div key={index} className="flex items-start gap-3 pb-3 border-b last:border-0">
              <div className={`p-2 rounded-full ${
                activity.activity_category === 'vendors' ? 'bg-blue-100 text-blue-600' :
                activity.activity_category === 'finance' ? 'bg-green-100 text-green-600' :
                activity.activity_category === 'security' ? 'bg-red-100 text-red-600' :
                activity.activity_category === 'reviews' ? 'bg-yellow-100 text-yellow-600' :
                'bg-gray-100 text-gray-600'
              }`}>
                {activity.activity_category === 'vendors' ? <Building2 className="h-4 w-4" /> :
                 activity.activity_category === 'finance' ? <DollarSign className="h-4 w-4" /> :
                 activity.activity_category === 'security' ? <Shield className="h-4 w-4" /> :
                 activity.activity_category === 'reviews' ? <Star className="h-4 w-4" /> :
                 <Activity className="h-4 w-4" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{activity.description}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-muted-foreground">{activity.admin_name}</span>
                  <span className="text-xs text-muted-foreground">•</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(activity.created_at).toLocaleString('ar-SA')}
                  </span>
                </div>
              </div>
            </div>
          )) : (
            <p className="text-center text-muted-foreground py-4">لا توجد نشاطات حديثة</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// مكون الحجوزات الأخيرة
function RecentBookings({ bookings }: { bookings: any[] }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          آخر الحجوزات
        </CardTitle>
        <Link href="/admin/bookings">
          <Button variant="ghost" size="sm">عرض الكل</Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {bookings && bookings.length > 0 ? bookings.slice(0, 5).map((booking, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">{booking.service_title || 'خدمة'}</p>
                  <p className="text-xs text-muted-foreground">{booking.customer_name || 'عميل'}</p>
                </div>
              </div>
              <div className="text-left">
                <p className="font-bold text-sm">{booking.total_price} ر.س</p>
                <Badge variant={
                  booking.status === 'confirmed' ? 'default' :
                  booking.status === 'pending' ? 'secondary' :
                  booking.status === 'cancelled' ? 'destructive' :
                  'outline'
                } className="text-xs">
                  {booking.status === 'confirmed' ? 'مؤكد' :
                   booking.status === 'pending' ? 'معلق' :
                   booking.status === 'cancelled' ? 'ملغي' :
                   booking.status === 'completed' ? 'مكتمل' : booking.status}
                </Badge>
              </div>
            </div>
          )) : (
            <p className="text-center text-muted-foreground py-4">لا توجد حجوزات حديثة</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// مكون طلبات السحب المعلقة
function PendingWithdrawals({ withdrawals }: { withdrawals: any[] }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg flex items-center gap-2">
          <Wallet className="h-5 w-5" />
          طلبات السحب المعلقة
        </CardTitle>
        <Link href="/admin/finance/withdrawals">
          <Button variant="ghost" size="sm">عرض الكل</Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {withdrawals && withdrawals.length > 0 ? withdrawals.slice(0, 5).map((withdrawal, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="font-medium text-sm">{withdrawal.vendor_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(withdrawal.created_at).toLocaleDateString('ar-SA')}
                  </p>
                </div>
              </div>
              <div className="text-left">
                <p className="font-bold text-sm text-orange-600">{withdrawal.amount} ر.س</p>
                <Badge variant="outline" className="text-xs border-orange-300 text-orange-600">
                  معلق
                </Badge>
              </div>
            </div>
          )) : (
            <p className="text-center text-muted-foreground py-4">لا توجد طلبات سحب معلقة</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// مكون الموردين الجدد
function NewVendors({ vendors }: { vendors: any[] }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg flex items-center gap-2">
          <UserCheck className="h-5 w-5" />
          طلبات الموردين الجدد
        </CardTitle>
        <Link href="/admin/vendors?status=pending">
          <Button variant="ghost" size="sm">عرض الكل</Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {vendors && vendors.length > 0 ? vendors.slice(0, 5).map((vendor, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-sm">{vendor.name}</p>
                  <p className="text-xs text-muted-foreground">{vendor.email}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="text-green-600 border-green-300 hover:bg-green-50">
                  قبول
                </Button>
                <Button size="sm" variant="outline" className="text-red-600 border-red-300 hover:bg-red-50">
                  رفض
                </Button>
              </div>
            </div>
          )) : (
            <p className="text-center text-muted-foreground py-4">لا توجد طلبات جديدة</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminDashboardAdvanced() {
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month' | 'year'>('month');

  // جلب البيانات من APIs
  const { data: dashboardStats } = trpc.adminReports.getDashboardStats.useQuery();
  const { data: revenueStats } = trpc.adminReports.getRevenueReport.useQuery({});
  const { data: activityLogs } = trpc.adminActivity.getAdminActivityLog.useQuery({ limit: 10 });
  const { data: pendingWithdrawals } = trpc.adminFinanceAdvanced.listWithdrawals.useQuery({ status: 'pending', limit: 5 });
  const { data: pendingVendors } = trpc.adminVendors.list.useQuery({ status: 'pending', limit: 5 });
  const { data: securityStats } = trpc.adminActivity.getSecurityStats.useQuery();

  // حساب التنبيهات العاجلة
  const urgentAlerts = [];
  if (pendingWithdrawals?.withdrawals && pendingWithdrawals.withdrawals.length > 0) {
    urgentAlerts.push({
      type: 'withdrawal',
      title: `${pendingWithdrawals.withdrawals.length} طلب سحب معلق`,
      description: 'يتطلب مراجعة وموافقة'
    });
  }
  if (pendingVendors?.vendors && pendingVendors.vendors.length > 0) {
    urgentAlerts.push({
      type: 'vendor',
      title: `${pendingVendors.vendors.length} مورد جديد`,
      description: 'بانتظار الموافقة'
    });
  }

  return (
    <div className="min-h-screen bg-gray-50/50 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">لوحة التحكم</h1>
        <p className="text-muted-foreground mt-1">نظرة عامة على أداء المنصة</p>
      </div>

      {/* Period Selector */}
      <div className="mb-6">
        <Tabs value={selectedPeriod} onValueChange={(v) => setSelectedPeriod(v as any)}>
          <TabsList>
            <TabsTrigger value="today">اليوم</TabsTrigger>
            <TabsTrigger value="week">هذا الأسبوع</TabsTrigger>
            <TabsTrigger value="month">هذا الشهر</TabsTrigger>
            <TabsTrigger value="year">هذا العام</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Urgent Alerts */}
      {urgentAlerts.length > 0 && (
        <div className="mb-6">
          <UrgentAlerts alerts={urgentAlerts} />
        </div>
      )}

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="إجمالي الإيرادات"
          value={`${revenueStats?.summary?.totalCommissions || 0} ر.س`}
          change={undefined}
          changeType={0 > 0 ? "positive" : 0 < 0 ? "negative" : "neutral"}
          icon={DollarSign}
          href="/admin/finance"
        />
        <StatCard
          title="الحجوزات"
          value={dashboardStats?.bookings?.total || 0}
          change={undefined}
          changeType={0 > 0 ? "positive" : "neutral"}
          icon={Calendar}
          href="/admin/bookings"
        />
        <StatCard
          title="الموردين النشطين"
          value={dashboardStats?.users?.vendors || 0}
          change={dashboardStats?.users?.newThisMonth ? `+${dashboardStats.users.newThisMonth} جديد` : undefined}
          changeType="positive"
          icon={Building2}
          href="/admin/vendors"
        />
        <StatCard
          title="المستخدمين"
          value={dashboardStats?.users?.total || 0}
          change={dashboardStats?.users?.newToday ? `+${dashboardStats.users.newToday} جديد` : undefined}
          changeType="positive"
          icon={Users}
          href="/admin/users"
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="العمولات المحصلة"
          value={`${revenueStats?.summary?.totalCommissions || 0} ر.س`}
          icon={Receipt}
          description="من إجمالي المعاملات"
        />
        <StatCard
          title="الاشتراكات النشطة"
          value={dashboardStats?.subscriptions?.active || 0}
          icon={Package}
          href="/admin/subscriptions"
        />
        <StatCard
          title="متوسط التقييم"
          value="4.5"
          icon={Star}
          description="من 5 نجوم"
        />
        <StatCard
          title="معدل الإلغاء"
          value={`${((dashboardStats?.bookings?.cancelled || 0) / Math.max(1, dashboardStats?.bookings?.total || 1) * 100).toFixed(1) || 0}%`}
          changeType={((dashboardStats?.bookings?.cancelled || 0) / Math.max(1, dashboardStats?.bookings?.total || 1) * 100) > 10 ? "negative" : "positive"}
          icon={UserX}
        />
      </div>

      {/* Security Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">المستخدمين النشطين</p>
                <p className="text-2xl font-bold text-blue-700">{securityStats?.activeUsersLastHour || 0}</p>
                <p className="text-xs text-blue-500">آخر ساعة</p>
              </div>
              <Users className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600">محاولات دخول فاشلة</p>
                <p className="text-2xl font-bold text-red-700">{securityStats?.failedLogins24h || 0}</p>
                <p className="text-xs text-red-500">آخر 24 ساعة</p>
              </div>
              <Shield className="h-8 w-8 text-red-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600">IPs محظورة</p>
                <p className="text-2xl font-bold text-orange-700">{securityStats?.blockedIps || 0}</p>
                <p className="text-xs text-orange-500">نشطة حالياً</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">تغييرات الأمان</p>
                <p className="text-2xl font-bold text-green-700">{securityStats?.securityChanges24h || 0}</p>
                <p className="text-xs text-green-500">آخر 24 ساعة</p>
              </div>
              <Activity className="h-8 w-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Recent Activities */}
        <div className="lg:col-span-2">
          <RecentActivities activities={activityLogs?.logs || []} />
        </div>

        {/* Pending Withdrawals */}
        <div>
          <PendingWithdrawals withdrawals={pendingWithdrawals?.withdrawals || []} />
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* New Vendors */}
        <NewVendors vendors={pendingVendors?.vendors || []} />

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">إجراءات سريعة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/admin/vendors">
                <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
                  <Building2 className="h-6 w-6" />
                  <span>إدارة الموردين</span>
                </Button>
              </Link>
              <Link href="/admin/finance">
                <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
                  <DollarSign className="h-6 w-6" />
                  <span>الإدارة المالية</span>
                </Button>
              </Link>
              <Link href="/admin/subscriptions">
                <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
                  <Package className="h-6 w-6" />
                  <span>الاشتراكات</span>
                </Button>
              </Link>
              <Link href="/admin/reports">
                <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
                  <BarChart3 className="h-6 w-6" />
                  <span>التقارير</span>
                </Button>
              </Link>
              <Link href="/admin/reviews">
                <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
                  <Star className="h-6 w-6" />
                  <span>التقييمات</span>
                </Button>
              </Link>
              <Link href="/admin/settings">
                <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
                  <Shield className="h-6 w-6" />
                  <span>الإعدادات</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
