import { useState } from "react";
import { Link, useLocation, Redirect } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Users, 
  CreditCard, 
  Store, 
  Settings, 
  BarChart3, 
  Search,
  TrendingUp,
  Package,
  Calendar,
  LogOut,
  Home,
  Bell,
  Menu,
  X,
  DollarSign,
  Ticket,
  FileText,
  Gift,
  UserPlus,
  Wallet,
  Star,
  Building2,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  MessageSquare,
  Activity,
  Layers
} from "lucide-react";
import { toast } from "sonner";

// قائمة التنقل الجانبية
const sidebarItems = [
  {
    id: "dashboard",
    title: "لوحة التحكم",
    icon: LayoutDashboard,
    href: "/admin",
  },
  {
    id: "services",
    title: "الخدمات",
    icon: Package,
    href: "/admin/services",
  },
  {
    id: "bookings",
    title: "الحجوزات",
    icon: Calendar,
    href: "/admin/bookings",
  },
  {
    id: "users",
    title: "المستخدمين",
    icon: Users,
    href: "/admin/users",
  },
  {
    id: "vendors",
    title: "مقدمي الخدمات",
    icon: Building2,
    href: "/admin/vendors",
  },
  {
    id: "coupons",
    title: "الكوبونات",
    icon: Ticket,
    href: "/admin/coupons",
  },
  {
    id: "withdrawals",
    title: "طلبات السحب",
    icon: Wallet,
    href: "/admin/withdrawals",
  },
  {
    id: "reports",
    title: "التقارير",
    icon: BarChart3,
    href: "/admin/reports",
  },
  {
    id: "subscriptions",
    title: "الاشتراكات",
    icon: CreditCard,
    href: "/admin/subscriptions",
  },
  {
    id: "categories",
    title: "الفئات",
    icon: Layers,
    href: "/admin/categories",
  },
  {
    id: "reviews",
    title: "التقييمات",
    icon: Star,
    href: "/admin/reviews",
  },
  {
    id: "rewards",
    title: "برنامج الولاء",
    icon: Gift,
    href: "/admin/rewards",
  },
  {
    id: "referrals",
    title: "الإحالات",
    icon: UserPlus,
    href: "/admin/referrals",
  },
  {
    id: "notifications",
    title: "الإشعارات",
    icon: Bell,
    href: "/admin/notifications",
  },
  {
    id: "activity",
    title: "سجل النشاط",
    icon: Activity,
    href: "/admin/activity",
  },
  {
    id: "settings",
    title: "الإعدادات",
    icon: Settings,
    href: "/admin/settings-advanced",
  },
];

export default function AdminMain() {
  const { user, loading, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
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
      color: "bg-[#f8e8ef] text-[#7c1d47]",
    },
    {
      title: "الحجوزات",
      value: stats?.totalBookings || 0,
      icon: Calendar,
      trend: "+8.2%",
      trendUp: true,
      color: "bg-[#f8e8ef] text-[#7c1d47]",
    },
    {
      title: "الخدمات",
      value: stats?.totalServices || 0,
      icon: Package,
      trend: "+3",
      trendUp: true,
      color: "bg-[#f8e8ef] text-[#7c1d47]",
    },
    {
      title: "المستخدمين",
      value: stats?.totalUsers || 0,
      icon: Users,
      trend: "+15.3%",
      trendUp: true,
      color: "bg-[#f8e8ef] text-[#7c1d47]",
    },
  ];

  const quickActions = [
    { title: "إضافة خدمة", icon: Package, href: "/admin/services", color: "text-[#7c1d47]" },
    { title: "عرض الحجوزات", icon: Calendar, href: "/admin/bookings", color: "text-[#7c1d47]" },
    { title: "إدارة المستخدمين", icon: Users, href: "/admin/users", color: "text-[#7c1d47]" },
    { title: "طلبات السحب", icon: Wallet, href: "/admin/withdrawals", color: "text-[#7c1d47]" },
  ];

  return (
    <div className="min-h-screen bg-muted/30 flex" dir="rtl">
      {/* Sidebar - Desktop */}
      <aside className={`hidden lg:flex flex-col bg-card border-l border-border transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-20'}`}>
        {/* Logo */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center flex-shrink-0">
              <BarChart3 className="w-5 h-5 text-primary-foreground" />
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="font-bold text-foreground">لوحة الإدارة</h1>
                <p className="text-xs text-muted-foreground">منصة محفل</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {sidebarItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/admin" && location.startsWith(item.href));
            return (
              <Link key={item.id} href={item.href}>
                <div className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                  isActive 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}>
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {sidebarOpen && <span className="text-sm font-medium">{item.title}</span>}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Toggle Button */}
        <div className="p-4 border-t border-border">
          <Button 
            variant="ghost" 
            size="sm" 
            className="w-full justify-center"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </Button>
        </div>
      </aside>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <aside className="absolute right-0 top-0 bottom-0 w-64 bg-card border-l border-border">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="font-bold text-foreground">لوحة الإدارة</h1>
                  <p className="text-xs text-muted-foreground">منصة محفل</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                <X className="w-5 h-5" />
              </Button>
            </div>
            <nav className="p-4 space-y-1">
              {sidebarItems.map((item) => {
                const isActive = location === item.href || (item.href !== "/admin" && location.startsWith(item.href));
                return (
                  <Link key={item.id} href={item.href}>
                    <div 
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                        isActive 
                          ? 'bg-primary text-primary-foreground' 
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      }`}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <item.icon className="w-5 h-5" />
                      <span className="text-sm font-medium">{item.title}</span>
                    </div>
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-card border-b border-border sticky top-0 z-40">
          <div className="px-4 lg:px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="lg:hidden"
                  onClick={() => setMobileMenuOpen(true)}
                >
                  <Menu className="w-5 h-5" />
                </Button>
                <div>
                  <h2 className="text-lg font-bold text-foreground">مرحباً، {user?.name || "المسؤول"}</h2>
                  <p className="text-sm text-muted-foreground">إليك نظرة عامة على أداء المنصة</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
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
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 lg:p-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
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

          {/* Quick Actions */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">إجراءات سريعة</h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {quickActions.map((action, index) => (
                <Link key={index} href={action.href}>
                  <Card className="cursor-pointer border-0 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200">
                    <CardContent className="p-4 text-center">
                      <div className={`w-12 h-12 rounded-xl bg-muted mx-auto mb-3 flex items-center justify-center`}>
                        <action.icon className={`w-6 h-6 ${action.color}`} />
                      </div>
                      <h4 className="font-medium text-foreground">{action.title}</h4>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Bookings */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">آخر الحجوزات</CardTitle>
                    <CardDescription>أحدث الحجوزات على المنصة</CardDescription>
                  </div>
                  <Link href="/admin/bookings">
                    <Button variant="outline" size="sm" className="gap-1 border-[#7c1d47] text-[#7c1d47] hover:bg-[#f8e8ef]">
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
                  <p className="text-muted-foreground mb-4">انتقل لصفحة الحجوزات لعرض التفاصيل</p>
                  <Link href="/admin/bookings">
                    <Button className="gap-2 bg-[#7c1d47] hover:bg-[#5c1535]">
                      <Calendar className="w-4 h-4" />
                      عرض الحجوزات
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Recent Withdrawals */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">طلبات السحب</CardTitle>
                    <CardDescription>طلبات السحب المعلقة</CardDescription>
                  </div>
                  <Link href="/admin/withdrawals">
                    <Button variant="outline" size="sm" className="gap-1 border-[#7c1d47] text-[#7c1d47] hover:bg-[#f8e8ef]">
                      عرض الكل
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-2xl bg-muted mx-auto mb-4 flex items-center justify-center">
                    <Wallet className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground mb-4">انتقل لصفحة طلبات السحب لمراجعتها</p>
                  <Link href="/admin/withdrawals">
                    <Button className="gap-2 bg-[#7c1d47] hover:bg-[#5c1535]">
                      <Wallet className="w-4 h-4" />
                      عرض الطلبات
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
