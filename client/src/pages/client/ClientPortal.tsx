import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Calendar, 
  Users, 
  PartyPopper, 
  Heart,
  Plus,
  Clock,
  CheckCircle,
  MapPin,
  Sparkles,
  BarChart3,
  FileText,
  Bell,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Receipt,
  MessageSquare,
  Gift,
  Cake,
  GraduationCap,
  Briefcase,
  Baby,
  Gem,
  Star,
  Search,
  Filter,
  LayoutGrid,
  List
} from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { ar } from "date-fns/locale";

/**
 * بوابة العميل (Client Portal)
 * إدارة المناسبات والأحداث الشخصية
 */
export default function ClientPortal() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("events");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  
  // جلب بيانات العميل
  const { data: myBookings } = trpc.bookings.myBookings.useQuery();
  // سيتم ربط المناسبات لاحقاً
  const myEvents: any[] = [];
  const upcomingEvents: any[] = [];

  // أنواع المناسبات
  const eventTypes = [
    { id: "wedding", label: "زفاف", icon: Heart, color: "bg-pink-100 text-pink-600" },
    { id: "birthday", label: "عيد ميلاد", icon: Cake, color: "bg-amber-100 text-amber-600" },
    { id: "graduation", label: "تخرج", icon: GraduationCap, color: "bg-blue-100 text-blue-600" },
    { id: "corporate", label: "شركات", icon: Briefcase, color: "bg-gray-100 text-gray-600" },
    { id: "baby_shower", label: "استقبال مولود", icon: Baby, color: "bg-purple-100 text-purple-600" },
    { id: "engagement", label: "خطوبة", icon: Gem, color: "bg-rose-100 text-rose-600" },
  ];

  // القائمة الجانبية
  const sidebarItems = [
    { id: "events", label: "مناسباتي", icon: PartyPopper, badge: myEvents?.length },
    { id: "bookings", label: "حجوزاتي", icon: Calendar },
    { id: "favorites", label: "المفضلة", icon: Heart },
    { id: "messages", label: "الرسائل", icon: MessageSquare },
    { id: "invoices", label: "الفواتير", icon: Receipt },
    { id: "settings", label: "الإعدادات", icon: Bell },
  ];

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-white font-bold">م</span>
              </div>
            </Link>
            <div>
              <h1 className="font-bold text-lg">مرحباً، {user?.name?.split(" ")[0]}</h1>
              <p className="text-sm text-gray-500">إدارة مناسباتك وحجوزاتك</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Link href="/marketplace">
              <Button variant="outline" size="sm" className="gap-2">
                <Search className="w-4 h-4" />
                تصفح السوق
              </Button>
            </Link>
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
                  <Badge variant="secondary" className="text-xs px-2">
                    {item.badge}
                  </Badge>
                )}
              </button>
            ))}
          </nav>

          {/* Create Event CTA */}
          <div className="mt-8 p-4 bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-sm">خطط لمناسبتك</p>
                <p className="text-xs text-gray-500">ابدأ التخطيط الآن</p>
              </div>
            </div>
            <Link href="/events/new">
              <Button size="sm" className="w-full gap-2">
                <Plus className="w-4 h-4" />
                مناسبة جديدة
              </Button>
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {activeTab === "events" && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">مناسباتي</h2>
                  <p className="text-sm text-gray-500">إدارة وتتبع جميع مناسباتك</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex border rounded-lg overflow-hidden">
                    <Button
                      variant={viewMode === "grid" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setViewMode("grid")}
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </Button>
                    <Button
                      variant={viewMode === "list" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setViewMode("list")}
                    >
                      <List className="w-4 h-4" />
                    </Button>
                  </div>
                  <Link href="/events/new">
                    <Button className="gap-2">
                      <Plus className="w-4 h-4" />
                      مناسبة جديدة
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Event Types Quick Filter */}
              <div className="flex gap-2 overflow-x-auto pb-2">
                <Button variant="outline" size="sm" className="shrink-0">
                  الكل
                </Button>
                {eventTypes.map((type) => (
                  <Button key={type.id} variant="outline" size="sm" className="shrink-0 gap-2">
                    <type.icon className="w-4 h-4" />
                    {type.label}
                  </Button>
                ))}
              </div>

              {/* Upcoming Events */}
              {upcomingEvents && upcomingEvents.length > 0 && (
                <Card className="bg-gradient-to-l from-primary/5 to-transparent border-primary/20">
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <CalendarDays className="w-5 h-5 text-primary" />
                      المناسبات القادمة
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {upcomingEvents.map((event: any) => {
                        const daysLeft = differenceInDays(new Date(event.eventDate), new Date());
                        return (
                          <Link key={event.id} href={`/events/${event.id}`}>
                            <div className="p-4 bg-white rounded-lg border hover:border-primary/50 transition-colors cursor-pointer">
                              <div className="flex items-center justify-between mb-3">
                                <Badge variant="outline">{event.eventType}</Badge>
                                <span className="text-xs text-gray-500">
                                  {daysLeft > 0 ? `${daysLeft} يوم متبقي` : "اليوم!"}
                                </span>
                              </div>
                              <h4 className="font-medium mb-1">{event.name}</h4>
                              <p className="text-sm text-gray-500 flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {format(new Date(event.eventDate), "d MMMM yyyy", { locale: ar })}
                              </p>
                              <Progress value={event.progress || 30} className="mt-3 h-1.5" />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Events Grid/List */}
              {myEvents && myEvents.length > 0 ? (
                <div className={viewMode === "grid" 
                  ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                  : "space-y-3"
                }>
                  {myEvents.map((event: any) => {
                    const eventType = eventTypes.find(t => t.id === event.eventType);
                    const Icon = eventType?.icon || PartyPopper;
                    
                    return viewMode === "grid" ? (
                      <Link key={event.id} href={`/events/${event.id}`}>
                        <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                          <CardContent className="p-6">
                            <div className="flex items-start justify-between mb-4">
                              <div className={`w-12 h-12 rounded-lg ${eventType?.color || "bg-gray-100"} flex items-center justify-center`}>
                                <Icon className="w-6 h-6" />
                              </div>
                              <Badge variant={
                                event.status === "confirmed" ? "default" :
                                event.status === "planning" ? "secondary" :
                                "outline"
                              }>
                                {event.status === "confirmed" ? "مؤكد" :
                                 event.status === "planning" ? "قيد التخطيط" :
                                 event.status === "completed" ? "منتهي" : event.status}
                              </Badge>
                            </div>
                            <h3 className="font-bold mb-2">{event.name}</h3>
                            <div className="space-y-2 text-sm text-gray-500">
                              <p className="flex items-center gap-2">
                                <Calendar className="w-4 h-4" />
                                {format(new Date(event.eventDate), "d MMMM yyyy", { locale: ar })}
                              </p>
                              {event.location && (
                                <p className="flex items-center gap-2">
                                  <MapPin className="w-4 h-4" />
                                  {event.location}
                                </p>
                              )}
                              <p className="flex items-center gap-2">
                                <Users className="w-4 h-4" />
                                {event.expectedGuests || 0} ضيف
                              </p>
                            </div>
                            {event.totalBudget && (
                              <div className="mt-4 pt-4 border-t">
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-gray-500">الميزانية</span>
                                  <span className="font-medium">{event.totalBudget.toLocaleString()} ر.س</span>
                                </div>
                                <Progress value={(event.spentAmount / event.totalBudget) * 100} className="mt-2 h-1.5" />
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </Link>
                    ) : (
                      <Link key={event.id} href={`/events/${event.id}`}>
                        <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                          <CardContent className="p-4">
                            <div className="flex items-center gap-4">
                              <div className={`w-12 h-12 rounded-lg ${eventType?.color || "bg-gray-100"} flex items-center justify-center shrink-0`}>
                                <Icon className="w-6 h-6" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                  <h3 className="font-bold truncate">{event.name}</h3>
                                  <Badge variant="secondary" className="shrink-0">
                                    {event.status === "planning" ? "قيد التخطيط" : event.status}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                  <span className="flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    {format(new Date(event.eventDate), "d MMMM", { locale: ar })}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Users className="w-3 h-3" />
                                    {event.expectedGuests || 0} ضيف
                                  </span>
                                  {event.location && (
                                    <span className="flex items-center gap-1 truncate">
                                      <MapPin className="w-3 h-3" />
                                      {event.location}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-12 text-center">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                      <PartyPopper className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="font-bold text-lg mb-2">لا توجد مناسبات</h3>
                    <p className="text-gray-500 mb-6">ابدأ بإنشاء مناسبتك الأولى</p>
                    <Link href="/events/new">
                      <Button className="gap-2">
                        <Plus className="w-4 h-4" />
                        إنشاء مناسبة جديدة
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeTab === "bookings" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">حجوزاتي</h2>
                  <p className="text-sm text-gray-500">جميع حجوزاتك من مقدمي الخدمات</p>
                </div>
                <Link href="/marketplace">
                  <Button variant="outline" className="gap-2">
                    <Search className="w-4 h-4" />
                    تصفح الخدمات
                  </Button>
                </Link>
              </div>

              {myBookings && myBookings.length > 0 ? (
                <div className="space-y-3">
                  {myBookings.map((booking: any) => (
                    <Card key={booking.id} className="hover:border-primary/50 transition-colors">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Calendar className="w-6 h-6 text-primary" />
                            </div>
                            <div>
                              <h4 className="font-medium">{booking.serviceName}</h4>
                              <p className="text-sm text-gray-500">{booking.facilityName}</p>
                            </div>
                          </div>
                          <div className="text-left">
                            <p className="font-medium">
                              {format(new Date(booking.date), "d MMMM yyyy", { locale: ar })}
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
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-12 text-center">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                      <Calendar className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="font-bold text-lg mb-2">لا توجد حجوزات</h3>
                    <p className="text-gray-500 mb-6">تصفح السوق واحجز خدماتك</p>
                    <Link href="/marketplace">
                      <Button className="gap-2">
                        <Search className="w-4 h-4" />
                        تصفح السوق
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeTab === "favorites" && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold">المفضلة</h2>
              <Card>
                <CardContent className="p-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                    <Heart className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">لا توجد عناصر مفضلة</h3>
                  <p className="text-gray-500 mb-6">أضف مقدمي الخدمات المفضلين لديك</p>
                  <Link href="/marketplace">
                    <Button variant="outline" className="gap-2">
                      <Search className="w-4 h-4" />
                      تصفح السوق
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "messages" && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold">الرسائل</h2>
              <Card>
                <CardContent className="p-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                    <MessageSquare className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">لا توجد رسائل</h3>
                  <p className="text-gray-500">ستظهر هنا محادثاتك مع مقدمي الخدمات</p>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "invoices" && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold">الفواتير</h2>
              <Card>
                <CardContent className="p-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                    <Receipt className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">لا توجد فواتير</h3>
                  <p className="text-gray-500">ستظهر هنا فواتيرك بعد إتمام الحجوزات</p>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "settings" && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold">الإعدادات</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link href="/customer/profile">
                  <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                          <Users className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-medium">الملف الشخصي</h3>
                          <p className="text-sm text-gray-500">تعديل بياناتك الشخصية</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>

                <Link href="/notifications/settings">
                  <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-amber-100 flex items-center justify-center">
                          <Bell className="w-6 h-6 text-amber-600" />
                        </div>
                        <div>
                          <h3 className="font-medium">الإشعارات</h3>
                          <p className="text-sm text-gray-500">إعدادات التنبيهات</p>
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
