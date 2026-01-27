import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar, 
  Users, 
  Package, 
  TrendingUp, 
  Settings, 
  Plus,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Store,
  Globe,
  Lock,
  Sparkles,
  BarChart3,
  FileText,
  Bell,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  Building2,
  Layers,
  CalendarDays,
  Receipt,
  MessageSquare
} from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

/**
 * بوابة صاحب النشاط (Business Portal)
 * الوضع الخاص: إدارة النشاط بدون ظهور في السوق
 * مع إمكانية الترقية للظهور في السوق
 */
export default function BusinessDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  
  // جلب بيانات النشاط
  const { data: facilitiesData } = trpc.facilities.getMyFacilities.useQuery();
  const facilityData = facilitiesData?.owned?.[0];
  const { data: stats } = trpc.vendor.getStats.useQuery({});
  // سيتم إضافة الحجوزات الأخيرة لاحقاً
  const recentBookings: any[] = [];
  const { data: subscription } = trpc.subscriptions.getMySubscription.useQuery();
  
  // التحقق من وضع السوق
  const isMarketplaceEnabled = (subscription as any)?.features?.marketplaceEnabled ?? false;
  const isPrivateMode = !isMarketplaceEnabled;

  // القائمة الجانبية
  const sidebarItems = [
    { id: "overview", label: "نظرة عامة", icon: BarChart3 },
    { id: "bookings", label: "الحجوزات", icon: Calendar, badge: stats?.pendingBookings },
    { id: "services", label: "الخدمات", icon: Package },
    { id: "customers", label: "العملاء", icon: Users },
    { id: "calendar", label: "التقويم", icon: CalendarDays },
    { id: "invoices", label: "الفواتير", icon: Receipt },
    { id: "reports", label: "التقارير", icon: FileText },
    { id: "settings", label: "الإعدادات", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Building2 className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="font-bold text-lg">{facilityData?.name || "نشاطي"}</h1>
              <div className="flex items-center gap-2">
                {isPrivateMode ? (
                  <Badge variant="secondary" className="text-xs">
                    <Lock className="w-3 h-3 ml-1" />
                    وضع خاص
                  </Badge>
                ) : (
                  <Badge variant="default" className="text-xs bg-green-600">
                    <Globe className="w-3 h-3 ml-1" />
                    ظاهر في السوق
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {isPrivateMode && (
              <Link href="/business/upgrade">
                <Button variant="outline" size="sm" className="gap-2">
                  <Sparkles className="w-4 h-4" />
                  الترقية للسوق
                </Button>
              </Link>
            )}
            <Button variant="ghost" size="icon">
              <Bell className="w-5 h-5" />
            </Button>
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-sm font-medium">{user?.name?.charAt(0)}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-l min-h-[calc(100vh-73px)] p-4">
          <nav className="space-y-1">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  activeTab === item.id
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </div>
                {item.badge && item.badge > 0 && (
                  <Badge variant="destructive" className="text-xs px-2">
                    {item.badge}
                  </Badge>
                )}
              </button>
            ))}
          </nav>

          {/* Quick Actions */}
          <div className="mt-8 pt-6 border-t">
            <p className="text-xs text-gray-500 mb-3 px-3">إجراءات سريعة</p>
            <div className="space-y-2">
              <Link href="/business/add-service">
                <Button variant="outline" size="sm" className="w-full justify-start gap-2">
                  <Plus className="w-4 h-4" />
                  إضافة خدمة
                </Button>
              </Link>
              <Link href="/business/add-booking">
                <Button variant="outline" size="sm" className="w-full justify-start gap-2">
                  <Calendar className="w-4 h-4" />
                  حجز جديد
                </Button>
              </Link>
            </div>
          </div>

          {/* Subscription Info */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">الباقة الحالية</span>
              <Badge variant="outline">{subscription?.plan?.name || "أساسية"}</Badge>
            </div>
            <div className="text-xs text-gray-500">
              {subscription?.endDate 
                ? `تنتهي في ${format(new Date(subscription.endDate), "d MMMM yyyy", { locale: ar })}`
                : "غير محدودة"
              }
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500">حجوزات اليوم</p>
                        <p className="text-2xl font-bold">{stats?.totalBookings || 0}</p>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-blue-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500">في انتظار التأكيد</p>
                        <p className="text-2xl font-bold">{stats?.pendingBookings || 0}</p>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                        <Clock className="w-6 h-6 text-amber-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500">إيرادات الشهر</p>
                        <p className="text-2xl font-bold">{stats?.totalRevenue?.toLocaleString() || 0} ر.س</p>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                        <TrendingUp className="w-6 h-6 text-green-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500">إجمالي العملاء</p>
                        <p className="text-2xl font-bold">{stats?.totalCustomers || 0}</p>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                        <Users className="w-6 h-6 text-purple-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Upgrade Banner (Private Mode Only) */}
              {isPrivateMode && (
                <Card className="bg-gradient-to-l from-primary/10 to-primary/5 border-primary/20">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center">
                          <Store className="w-7 h-7 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg">وسّع نطاق عملك!</h3>
                          <p className="text-gray-600">
                            قم بالترقية للظهور في سوق محفل واستقبال حجوزات من عملاء جدد
                          </p>
                        </div>
                      </div>
                      <Link href="/business/upgrade">
                        <Button className="gap-2">
                          <Sparkles className="w-4 h-4" />
                          اكتشف المزيد
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Recent Bookings */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>آخر الحجوزات</CardTitle>
                    <Link href="/business/bookings">
                      <Button variant="ghost" size="sm">عرض الكل</Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent>
                  {recentBookings && recentBookings.length > 0 ? (
                    <div className="space-y-4">
                      {recentBookings.map((booking: any) => (
                        <div key={booking.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-sm font-medium">{booking.customerName?.charAt(0)}</span>
                            </div>
                            <div>
                              <p className="font-medium">{booking.customerName}</p>
                              <p className="text-sm text-gray-500">{booking.serviceName}</p>
                            </div>
                          </div>
                          <div className="text-left">
                            <p className="text-sm font-medium">
                              {format(new Date(booking.date), "d MMMM", { locale: ar })}
                            </p>
                            <Badge variant={
                              booking.status === "confirmed" ? "default" :
                              booking.status === "pending" ? "secondary" :
                              "destructive"
                            }>
                              {booking.status === "confirmed" ? "مؤكد" :
                               booking.status === "pending" ? "معلق" : "ملغي"}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>لا توجد حجوزات حتى الآن</p>
                      <Link href="/business/add-booking">
                        <Button variant="outline" size="sm" className="mt-3">
                          إضافة حجز جديد
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Quick Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Services */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">خدماتي</CardTitle>
                      <Link href="/business/services">
                        <Button variant="ghost" size="sm">إدارة</Button>
                      </Link>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                          <Package className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">{stats?.totalReviews || 0}</p>
                          <p className="text-sm text-gray-500">تقييم</p>
                        </div>
                      </div>
                      <Link href="/business/add-service">
                        <Button size="sm" variant="outline">
                          <Plus className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>

                {/* Today's Schedule */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">جدول اليوم</CardTitle>
                      <Link href="/business/calendar">
                        <Button variant="ghost" size="sm">التقويم</Button>
                      </Link>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                          <CalendarDays className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">{stats?.totalBookings || 0}</p>
                          <p className="text-sm text-gray-500">حجوزات اليوم</p>
                        </div>
                      </div>
                      <div className="text-left text-sm text-gray-500">
                        {format(new Date(), "EEEE, d MMMM", { locale: ar })}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Other Tabs Content */}
          {activeTab === "bookings" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">الحجوزات</h2>
                <Link href="/business/add-booking">
                  <Button className="gap-2">
                    <Plus className="w-4 h-4" />
                    حجز جديد
                  </Button>
                </Link>
              </div>
              <Card>
                <CardContent className="p-6">
                  <p className="text-center text-gray-500 py-8">
                    سيتم عرض قائمة الحجوزات هنا
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "services" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">الخدمات</h2>
                <Link href="/business/add-service">
                  <Button className="gap-2">
                    <Plus className="w-4 h-4" />
                    إضافة خدمة
                  </Button>
                </Link>
              </div>
              <Card>
                <CardContent className="p-6">
                  <p className="text-center text-gray-500 py-8">
                    سيتم عرض قائمة الخدمات هنا
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "customers" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold">العملاء</h2>
              <Card>
                <CardContent className="p-6">
                  <p className="text-center text-gray-500 py-8">
                    سيتم عرض قائمة العملاء هنا
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "calendar" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold">التقويم</h2>
              <Card>
                <CardContent className="p-6">
                  <p className="text-center text-gray-500 py-8">
                    سيتم عرض التقويم هنا
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "invoices" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold">الفواتير</h2>
              <Card>
                <CardContent className="p-6">
                  <p className="text-center text-gray-500 py-8">
                    سيتم عرض الفواتير هنا
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "reports" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold">التقارير</h2>
              <Card>
                <CardContent className="p-6">
                  <p className="text-center text-gray-500 py-8">
                    سيتم عرض التقارير هنا
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "settings" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold">الإعدادات</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link href="/business/settings/profile">
                  <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                          <Building2 className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-medium">معلومات النشاط</h3>
                          <p className="text-sm text-gray-500">تعديل بيانات النشاط الأساسية</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>

                <Link href="/business/settings/availability">
                  <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
                          <Clock className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                          <h3 className="font-medium">أوقات العمل</h3>
                          <p className="text-sm text-gray-500">تحديد ساعات العمل والإجازات</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>

                <Link href="/business/settings/notifications">
                  <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-amber-100 flex items-center justify-center">
                          <Bell className="w-6 h-6 text-amber-600" />
                        </div>
                        <div>
                          <h3 className="font-medium">الإشعارات</h3>
                          <p className="text-sm text-gray-500">إعدادات التنبيهات والإشعارات</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>

                <Link href="/business/settings/billing">
                  <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
                          <CreditCard className="w-6 h-6 text-purple-600" />
                        </div>
                        <div>
                          <h3 className="font-medium">الفوترة والاشتراك</h3>
                          <p className="text-sm text-gray-500">إدارة الاشتراك وطرق الدفع</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
