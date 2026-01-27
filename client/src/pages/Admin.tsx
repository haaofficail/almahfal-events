import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import {
  BarChart3,
  Calendar,
  DollarSign,
  Package,
  TrendingUp,
  Users,
  Star,
  AlertCircle,
  Ticket,
  FileText,
  Gift,
  UserPlus,
  Wallet,
} from "lucide-react";
import { Link, Redirect } from "wouter";

export default function Admin() {
  const { user, loading } = useAuth();
  const { data: stats } = trpc.admin.getStats.useQuery();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return <Redirect to="/admin/login" />;
  }

  const statCards = [
    {
      title: "إجمالي الإيرادات",
      value: stats?.totalRevenue ? `${stats.totalRevenue.toLocaleString()} ر.س` : "0 ر.س",
      icon: DollarSign,
      trend: "+12.5%",
      trendUp: true,
    },
    {
      title: "الحجوزات",
      value: stats?.totalBookings || 0,
      icon: Calendar,
      trend: "+8.2%",
      trendUp: true,
    },
    {
      title: "الخدمات",
      value: stats?.totalServices || 0,
      icon: Package,
      trend: "+3",
      trendUp: true,
    },
    {
      title: "المستخدمين",
      value: stats?.totalUsers || 0,
      icon: Users,
      trend: "+15.3%",
      trendUp: true,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-saudi">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BarChart3 className="w-8 h-8" />
              <div>
                <h1 className="text-2xl font-bold">لوحة الإدارة</h1>
                <p className="text-sm opacity-90">إدارة منصة المحفل</p>
              </div>
            </div>
            <nav className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
                  الصفحة الرئيسية
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="secondary">
                  لوحة التحكم
                </Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* إحصائيات سريعة */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <stat.icon className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className={`text-xs flex items-center gap-1 mt-1 ${
                  stat.trendUp ? 'text-green-600' : 'text-red-600'
                }`}>
                  <TrendingUp className="w-3 h-3" />
                  {stat.trend} من الشهر الماضي
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* الإجراءات السريعة */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Link href="/admin/services">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  إدارة الخدمات
                </CardTitle>
                <CardDescription>
                  إضافة وتعديل وحذف الخدمات
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full">
                  عرض الخدمات
                </Button>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/bookings">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  إدارة الحجوزات
                </CardTitle>
                <CardDescription>
                  تأكيد وإلغاء وتعديل الحجوزات
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full">
                  عرض الحجوزات
                </Button>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/users">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  إدارة المستخدمين
                </CardTitle>
                <CardDescription>
                  عرض وإدارة حسابات المستخدمين
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full">
                  عرض المستخدمين
                </Button>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/coupons">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Ticket className="w-5 h-5" />
                  إدارة الكوبونات
                </CardTitle>
                <CardDescription>
                  إنشاء وإدارة كوبونات الخصم
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full">
                  عرض الكوبونات
                </Button>
              </CardContent>
            </Card>
          </Link>
          
          <Link href="/admin/reports">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  التقارير المالية
                </CardTitle>
                <CardDescription>
                  تحليل شامل للإيرادات والأداء
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full">
                  عرض التقارير
                </Button>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/withdrawals">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow border-orange-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-orange-600" />
                  طلبات السحب
                </CardTitle>
                <CardDescription>
                  مراجعة ومعالجة طلبات سحب الموردين
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full">
                  عرض الطلبات
                </Button>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/rewards">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gift className="w-5 h-5" />
                  برنامج الولاء
                </CardTitle>
                <CardDescription>
                  إدارة المكافآت والنقاط
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full">
                  عرض المكافآت
                </Button>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/referrals">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="w-5 h-5" />
                  برنامج الإحالات
                </CardTitle>
                <CardDescription>
                  متابعة إحالة الأصدقاء
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full">
                  عرض الإحالات
                </Button>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/categories">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  إدارة الفئات
                </CardTitle>
                <CardDescription>
                  إضافة وتعديل فئات الخدمات
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full">
                  عرض الفئات
                </Button>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/reviews">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="w-5 h-5" />
                  إدارة التقييمات
                </CardTitle>
                <CardDescription>
                  مراجعة والرد على التقييمات
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full">
                  عرض التقييمات
                </Button>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/reports">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  التقارير
                </CardTitle>
                <CardDescription>
                  تقارير المبيعات والأداء
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full">
                  عرض التقارير
                </Button>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* آخر الحجوزات */}
        <Card>
          <CardHeader>
            <CardTitle>آخر الحجوزات</CardTitle>
            <CardDescription>أحدث الحجوزات التي تحتاج إلى مراجعة</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12">
              <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">انتقل إلى صفحة إدارة الحجوزات لعرض التفاصيل</p>
              <Link href="/admin/bookings">
                <Button className="mt-4">عرض الحجوزات</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
