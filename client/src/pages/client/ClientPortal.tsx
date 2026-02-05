import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  LayoutGrid,
  List,
  LogOut,
  Settings
} from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { ar } from "date-fns/locale";

/**
 * بوابة العميل (Client Portal) - تصميم فاخر
 * إدارة المناسبات والأحداث الشخصية بأسلوب راقي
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
    { id: "wedding", label: "زفاف", icon: Heart, color: "from-pink-500 to-rose-500" },
    { id: "birthday", label: "عيد ميلاد", icon: Cake, color: "from-amber-500 to-orange-500" },
    { id: "graduation", label: "تخرج", icon: GraduationCap, color: "from-blue-500 to-cyan-500" },
    { id: "corporate", label: "شركات", icon: Briefcase, color: "from-gray-500 to-slate-500" },
    { id: "baby_shower", label: "استقبال مولود", icon: Baby, color: "from-purple-500 to-pink-500" },
    { id: "engagement", label: "خطوبة", icon: Gem, color: "from-rose-500 to-pink-500" },
  ];

  // القائمة الجانبية
  const sidebarItems = [
    { id: "events", label: "مناسباتي", icon: PartyPopper, badge: myEvents?.length },
    { id: "bookings", label: "حجوزاتي", icon: Calendar },
    { id: "favorites", label: "المفضلة", icon: Heart },
    { id: "messages", label: "الرسائل", icon: MessageSquare },
    { id: "invoices", label: "الفواتير", icon: Receipt },
    { id: "settings", label: "الإعدادات", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" dir="rtl">
      {/* Header فاخر */}
      <header className="bg-gradient-to-l from-slate-800/95 to-slate-900/95 backdrop-blur-xl border-b border-[#F59E0B]/20 sticky top-0 z-50 shadow-xl">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0891B2] to-[#0E7490] flex items-center justify-center shadow-lg hover:shadow-[#0891B2]/50 transition-all">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
            </Link>
            <div>
              <h1 className="font-bold text-lg text-white flex items-center gap-2">
                مرحباً، {user?.name?.split(" ")[0]}
                <span className="text-[#F59E0B]">✨</span>
              </h1>
              <p className="text-sm text-slate-400">إدارة مناسباتك وحجوزاتك بأناقة</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Link href="/marketplace">
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-2 border-[#0891B2]/30 hover:bg-[#0891B2]/10 hover:border-[#0891B2] text-slate-300 hover:text-white transition-all"
              >
                <Search className="w-4 h-4" />
                تصفح السوق
              </Button>
            </Link>
            <Button 
              variant="ghost" 
              size="icon"
              className="relative hover:bg-[#F59E0B]/10 text-slate-300 hover:text-[#F59E0B] transition-all"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 left-1 w-2 h-2 bg-[#F59E0B] rounded-full animate-pulse" />
            </Button>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0891B2] to-[#0E7490] flex items-center justify-center shadow-lg ring-2 ring-[#F59E0B]/30">
              <span className="text-sm font-bold text-white">{user?.name?.charAt(0)}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar فاخر */}
        <aside className="w-72 bg-gradient-to-b from-slate-800/50 to-slate-900/50 backdrop-blur-xl border-l border-[#F59E0B]/10 min-h-[calc(100vh-73px)] p-6">
          <nav className="space-y-2">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-sm transition-all duration-300 ${
                  activeTab === item.id
                    ? "bg-gradient-to-l from-[#0891B2]/20 to-[#0891B2]/10 text-[#0891B2] font-semibold shadow-lg shadow-[#0891B2]/20 border border-[#0891B2]/30"
                    : "text-slate-400 hover:bg-slate-800/50 hover:text-white border border-transparent"
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-[#0891B2]' : ''}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && item.badge > 0 && (
                  <Badge 
                    variant="secondary" 
                    className="text-xs px-2 bg-[#F59E0B]/20 text-[#F59E0B] border-[#F59E0B]/30"
                  >
                    {item.badge}
                  </Badge>
                )}
              </button>
            ))}
          </nav>

          {/* Create Event CTA فاخر */}
          <div className="mt-8 p-5 bg-gradient-to-br from-[#0891B2]/20 via-[#0891B2]/10 to-transparent rounded-2xl border border-[#F59E0B]/20 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center shadow-lg">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-bold text-sm text-white">خطط لمناسبتك</p>
                <p className="text-xs text-slate-400">ابدأ التخطيط الآن</p>
              </div>
            </div>
            <Link href="/events/new">
              <Button 
                size="sm" 
                className="w-full gap-2 bg-gradient-to-r from-[#0891B2] to-[#0E7490] hover:from-[#0E7490] hover:to-[#0891B2] shadow-lg hover:shadow-[#0891B2]/50 transition-all"
              >
                <Plus className="w-4 h-4" />
                مناسبة جديدة
              </Button>
            </Link>
          </div>

          {/* Logout Button */}
          <div className="mt-6">
            <Link href="/logout">
              <Button 
                variant="ghost" 
                size="sm" 
                className="w-full gap-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
              >
                <LogOut className="w-4 h-4" />
                تسجيل الخروج
              </Button>
            </Link>
          </div>
        </aside>

        {/* Main Content فاخر */}
        <main className="flex-1 p-8">
          {activeTab === "events" && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    مناسباتي
                    <Sparkles className="w-6 h-6 text-[#F59E0B]" />
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">إدارة وتتبع جميع مناسباتك بأناقة</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex border border-[#0891B2]/30 rounded-xl overflow-hidden bg-slate-800/50">
                    <Button
                      variant={viewMode === "grid" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setViewMode("grid")}
                      className={viewMode === "grid" ? "bg-[#0891B2] hover:bg-[#0E7490]" : "text-slate-400 hover:text-white"}
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </Button>
                    <Button
                      variant={viewMode === "list" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setViewMode("list")}
                      className={viewMode === "list" ? "bg-[#0891B2] hover:bg-[#0E7490]" : "text-slate-400 hover:text-white"}
                    >
                      <List className="w-4 h-4" />
                    </Button>
                  </div>
                  <Link href="/events/new">
                    <Button className="gap-2 bg-gradient-to-r from-[#0891B2] to-[#0E7490] hover:from-[#0E7490] hover:to-[#0891B2] shadow-lg hover:shadow-[#0891B2]/50 transition-all">
                      <Plus className="w-4 h-4" />
                      مناسبة جديدة
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Event Types Quick Filter */}
              <div className="flex gap-2 overflow-x-auto pb-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="shrink-0 border-[#0891B2]/30 hover:bg-[#0891B2]/10 hover:border-[#0891B2] text-slate-300 hover:text-white transition-all"
                >
                  الكل
                </Button>
                {eventTypes.map((type) => (
                  <Button 
                    key={type.id} 
                    variant="outline" 
                    size="sm" 
                    className="shrink-0 gap-2 border-[#0891B2]/30 hover:bg-[#0891B2]/10 hover:border-[#0891B2] text-slate-300 hover:text-white transition-all"
                  >
                    <type.icon className="w-4 h-4" />
                    {type.label}
                  </Button>
                ))}
              </div>

              {/* Upcoming Events */}
              {upcomingEvents && upcomingEvents.length > 0 && (
                <Card className="bg-gradient-to-l from-[#0891B2]/10 to-transparent border-[#0891B2]/30 backdrop-blur-xl shadow-xl">
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2 text-white">
                      <CalendarDays className="w-5 h-5 text-[#0891B2]" />
                      المناسبات القادمة
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {upcomingEvents.map((event: any) => {
                        const daysLeft = differenceInDays(new Date(event.eventDate), new Date());
                        return (
                          <Link key={event.id} href={`/events/${event.id}`}>
                            <div className="p-4 bg-slate-800/50 rounded-xl border border-[#F59E0B]/20 hover:border-[#0891B2]/50 hover:shadow-lg hover:shadow-[#0891B2]/20 transition-all cursor-pointer backdrop-blur-xl">
                              <div className="flex items-center justify-between mb-3">
                                <Badge 
                                  variant="outline" 
                                  className="border-[#0891B2]/30 text-[#0891B2]"
                                >
                                  {event.eventType}
                                </Badge>
                                <span className="text-xs text-[#F59E0B] font-medium">
                                  {daysLeft > 0 ? `${daysLeft} يوم متبقي` : "اليوم!"}
                                </span>
                              </div>
                              <h4 className="font-bold mb-1 text-white">{event.name}</h4>
                              <p className="text-sm text-slate-400 flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {event.eventDate && !isNaN(new Date(event.eventDate).getTime()) ? format(new Date(event.eventDate), "d MMMM yyyy", { locale: ar }) : "تاريخ غير محدد"}
                              </p>
                              <Progress value={event.progress || 30} className="mt-3 h-1.5 bg-slate-700" />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Empty State فاخر */}
              {(!myEvents || myEvents.length === 0) && (
                <div className="text-center py-20">
                  <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#0891B2]/20 to-[#F59E0B]/20 flex items-center justify-center">
                    <PartyPopper className="w-12 h-12 text-[#0891B2]" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">لا توجد مناسبات بعد</h3>
                  <p className="text-slate-400 mb-6">ابدأ بإنشاء مناسبتك الأولى وخطط لها بأناقة</p>
                  <Link href="/events/new">
                    <Button className="gap-2 bg-gradient-to-r from-[#0891B2] to-[#0E7490] hover:from-[#0E7490] hover:to-[#0891B2] shadow-lg hover:shadow-[#0891B2]/50 transition-all">
                      <Plus className="w-4 h-4" />
                      إنشاء مناسبة جديدة
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          )}

          {activeTab === "bookings" && (
            <div className="space-y-6">
              {/* Header */}
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  حجوزاتي
                  <Calendar className="w-6 h-6 text-[#0891B2]" />
                </h2>
                <p className="text-sm text-slate-400 mt-1">إدارة جميع حجوزاتك في مكان واحد</p>
              </div>

              {/* Bookings List */}
              {myBookings && myBookings.length > 0 ? (
                <div className="space-y-4">
                  {myBookings.map((booking: any) => (
                    <Card 
                      key={booking.id} 
                      className="bg-slate-800/50 border-[#F59E0B]/20 hover:border-[#0891B2]/50 hover:shadow-lg hover:shadow-[#0891B2]/20 transition-all backdrop-blur-xl"
                    >
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#0891B2]/20 to-[#F59E0B]/20 flex items-center justify-center">
                              <Calendar className="w-7 h-7 text-[#0891B2]" />
                            </div>
                            <div>
                              <h3 className="font-bold text-white mb-1">{booking.facilityName}</h3>
                              <p className="text-sm text-slate-400">{booking.facilityName}</p>
                            </div>
                          </div>
                          <div className="text-left">
                            <p className="font-medium text-white mb-2">
                              {booking.date && !isNaN(new Date(booking.date).getTime()) ? format(new Date(booking.date), "d MMMM yyyy", { locale: ar }) : "تاريخ غير محدد"}
                            </p>
                            <Badge variant={
                              booking.status === "confirmed" ? "default" :
                              booking.status === "pending" ? "secondary" :
                              "destructive"
                            } className={
                              booking.status === "confirmed" ? "bg-green-500/20 text-green-400 border-green-500/30" :
                              booking.status === "pending" ? "bg-amber-500/20 text-amber-400 border-amber-500/30" :
                              "bg-red-500/20 text-red-400 border-red-500/30"
                            }>
                              {booking.status === "confirmed" ? "مؤكد" :
                               booking.status === "pending" ? "قيد الانتظار" :
                               "ملغي"}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20">
                  <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#0891B2]/20 to-[#F59E0B]/20 flex items-center justify-center">
                    <Calendar className="w-12 h-12 text-[#0891B2]" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">لا توجد حجوزات</h3>
                  <p className="text-slate-400 mb-6">ابدأ بتصفح السوق واحجز خدماتك المفضلة</p>
                  <Link href="/marketplace">
                    <Button className="gap-2 bg-gradient-to-r from-[#0891B2] to-[#0E7490] hover:from-[#0E7490] hover:to-[#0891B2] shadow-lg hover:shadow-[#0891B2]/50 transition-all">
                      <Search className="w-4 h-4" />
                      تصفح السوق
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Placeholder للتبويبات الأخرى */}
          {(activeTab === "favorites" || activeTab === "messages" || activeTab === "invoices" || activeTab === "settings") && (
            <div className="text-center py-20">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#0891B2]/20 to-[#F59E0B]/20 flex items-center justify-center">
                <Sparkles className="w-12 h-12 text-[#0891B2]" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">قريباً</h3>
              <p className="text-slate-400">هذا القسم قيد التطوير</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
