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
  Ticket,
  FileText,
  Gift,
  UserPlus,
  Wallet,
  Home,
  LogOut,
  Settings,
  Building2,
  CreditCard,
  Bell,
  ChevronLeft,
} from "lucide-react";
import { Link, Redirect, useLocation } from "wouter";

export default function Admin() {
  const { user, loading, logout } = useAuth();
  const [, setLocation] = useLocation();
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

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  const statCards = [
    {
      title: "إجمالي الإيرادات",
      value: stats?.totalRevenue ? `${stats.totalRevenue.toLocaleString()} ر.س` : "0 ر.س",
      icon: DollarSign,
      trend: "+12.5%",
      trendUp: true,
      color: "bg-primary/10 text-primary",
    },
    {
      title: "الحجوزات",
      value: stats?.totalBookings || 0,
      icon: Calendar,
      trend: "+8.2%",
      trendUp: true,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "الخدمات",
      value: stats?.totalServices || 0,
      icon: Package,
      trend: "+3",
      trendUp: true,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "المستخدمين",
      value: stats?.totalUsers || 0,
      icon: Users,
      trend: "+15.3%",
      trendUp: true,
      color: "bg-purple-50 text-purple-600",
    },
  ];

  const menuItems = [
    {
      title: "إدارة الخدمات",
      description: "إضافة وتعديل وحذف الخدمات",
      icon: Package,
      href: "/admin/services",
      color: "text-primary",
    },
    {
      title: "إدارة الحجوزات",
      description: "تأكيد وإلغاء وتعديل الحجوزات",
      icon: Calendar,
      href: "/admin/bookings",
      color: "text-blue-600",
    },
    {
      title: "إدارة المستخدمين",
      description: "عرض وإدارة حسابات المستخدمين",
      icon: Users,
      href: "/admin/users",
      color: "text-purple-600",
    },
    {
      title: "إدارة الموردين",
      description: "إدارة حسابات مقدمي الخدمات",
      icon: Building2,
      href: "/admin/vendors",
      color: "text-orange-600",
    },
    {
      title: "إدارة الكوبونات",
      description: "إنشاء وإدارة كوبونات الخصم",
      icon: Ticket,
      href: "/admin/coupons",
      color: "text-pink-600",
    },
    {
      title: "التقارير المالية",
      description: "تحليل شامل للإيرادات والأداء",
      icon: FileText,
      href: "/admin/reports",
      color: "text-emerald-600",
    },
    {
      title: "طلبات السحب",
      description: "مراجعة ومعالجة طلبات سحب الموردين",
      icon: Wallet,
      href: "/admin/withdrawals",
      color: "text-amber-600",
    },
    {
      title: "برنامج الولاء",
      description: "إدارة المكافآت والنقاط",
      icon: Gift,
      href: "/admin/rewards",
      color: "text-rose-600",
    },
    {
      title: "برنامج الإحالات",
      description: "متابعة إحالة الأصدقاء",
      icon: UserPlus,
      href: "/admin/referrals",
      color: "text-cyan-600",
    },
    {
      title: "إدارة الفئات",
      description: "إضافة وتعديل فئات الخدمات",
      icon: Package,
      href: "/admin/categories",
      color: "text-indigo-600",
    },
    {
      title: "إدارة التقييمات",
      description: "مراجعة والرد على التقييمات",
      icon: Star,
      href: "/admin/reviews",
      color: "text-yellow-600",
    },
    {
      title: "الاشتراكات",
      description: "إدارة اشتراكات الموردين",
      icon: CreditCard,
      href: "/admin/subscriptions",
      color: "text-teal-600",
    },
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">لوحة الإدارة</h1>
                <p className="text-sm text-muted-foreground">منصة محفل</p>
              </div>
            </div>
            <nav className="flex items-center gap-2">
              <Link href="/">
                <Button variant="ghost" size="sm" className="gap-2">
                  <Home className="w-4 h-4" />
                  <span className="hidden sm:inline">الرئيسية</span>
                </Button>
              </Link>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-[10px] rounded-full flex items-center justify-center">3</span>
              </Button>
              <Button variant="ghost" size="icon" onClick={handleLogout}>
                <LogOut className="w-5 h-5" />
              </Button>
            </nav>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-2">مرحباً، {user?.name || "المسؤول"}</h2>
          <p className="text-muted-foreground">إليك نظرة عامة على أداء المنصة اليوم</p>
        </div>

        {/* إحصائيات سريعة */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((stat, index) => (
            <Card key={index} className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center`}>
                    <stat.icon className="w-5 h-5" />
                  </div>
                  <span className={`text-xs font-medium flex items-center gap-1 ${
                    stat.trendUp ? 'text-green-600' : 'text-red-600'
                  }`}>
                    <TrendingUp className="w-3 h-3" />
                    {stat.trend}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* الإجراءات السريعة */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">الإدارة السريعة</h3>
            <Link href="/admin/dashboard">
              <Button variant="ghost" size="sm" className="gap-1 text-primary">
                لوحة التحكم المتقدمة
                <ChevronLeft className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {menuItems.map((item, index) => (
              <Link key={index} href={item.href}>
                <Card className="cursor-pointer border-0 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 h-full">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl bg-muted flex items-center justify-center flex-shrink-0`}>
                        <item.icon className={`w-5 h-5 ${item.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-foreground mb-1">{item.title}</h4>
                        <p className="text-xs text-muted-foreground line-clamp-2">{item.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* آخر الحجوزات */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">آخر الحجوزات</CardTitle>
                <CardDescription>أحدث الحجوزات التي تحتاج إلى مراجعة</CardDescription>
              </div>
              <Link href="/admin/bookings">
                <Button variant="outline" size="sm" className="gap-1">
                  عرض الكل
                  <ChevronLeft className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-2xl bg-muted mx-auto mb-4 flex items-center justify-center">
                <Calendar className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground mb-4">انتقل إلى صفحة إدارة الحجوزات لعرض التفاصيل</p>
              <Link href="/admin/bookings">
                <Button className="gap-2">
                  <Calendar className="w-4 h-4" />
                  عرض الحجوزات
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
