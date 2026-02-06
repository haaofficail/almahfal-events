import { useState } from "react";
import { Link } from "wouter";
import { MahfalHeader } from "@/components/MahfalHeader";
import { MahfalFooter } from "@/components/MahfalFooter";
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
  MessageCircle,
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
    <div className="min-h-screen bg-white" dir="rtl">
      <MahfalHeader />

      <div className="flex">
        {/* Sidebar فاخر */}
        <aside className="w-72 bg-gradient-to-b from-gray-50 to-white backdrop-blur-xl border-l border-[var(--yellow-500)]/10 min-h-[calc(100vh-73px)] p-6">
          <nav className="space-y-2">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-sm transition-all duration-300 ${
                  activeTab === item.id
                    ? "bg-gradient-to-l from-[var(--mahfal-primary)]/20 to-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)] font-semibold shadow-lg shadow-[var(--mahfal-primary)]/20 border border-[var(--mahfal-primary)]/30"
                    : "text-gray-600 hover:bg-gray-50 hover:text-[var(--mahfal-primary)] border border-transparent"
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-[var(--mahfal-primary)]' : ''}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && item.badge > 0 && (
                  <Badge 
                    variant="secondary" 
                    className="text-xs px-2 bg-[var(--yellow-500)]/20 text-[var(--yellow-500)] border-[var(--yellow-500)]/30"
                  >
                    {item.badge}
                  </Badge>
                )}
              </button>
            ))}
          </nav>

          {/* Create Event CTA فاخر */}
          <div className="mt-8 p-5 bg-gradient-to-br from-[var(--mahfal-primary)]/20 via-[var(--mahfal-primary)]/10 to-transparent rounded-2xl border border-[var(--yellow-500)]/20 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--yellow-500)] to-[#D97706] flex items-center justify-center shadow-lg">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-bold text-sm text-[var(--mahfal-primary)]">خطط لمناسبتك</p>
                <p className="text-xs text-gray-600">ابدأ التخطيط الآن</p>
              </div>
            </div>
            <Link href="/mahfal/events/new">
              <Button 
                size="sm" 
                className="w-full gap-2 bg-gradient-to-r from-[var(--mahfal-primary)] to-[#A21942] hover:from-[#A21942] hover:to-[var(--mahfal-primary)] shadow-lg hover:shadow-[var(--mahfal-primary)]/50 transition-all"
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
                className="w-full gap-2 text-gray-600 hover:text-red-400 hover:bg-red-500/10 transition-all"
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
                  <h2 className="text-2xl font-bold text-[var(--mahfal-primary)] flex items-center gap-2">
                    مناسباتي
                    <Sparkles className="w-6 h-6 text-[var(--yellow-500)]" />
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">إدارة وتتبع جميع مناسباتك بأناقة</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex border border-[var(--mahfal-primary)]/30 rounded-xl overflow-hidden bg-gray-50">
                    <Button
                      variant={viewMode === "grid" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setViewMode("grid")}
                      className={viewMode === "grid" ? "bg-[var(--mahfal-primary)] hover:bg-[#A21942]" : "text-gray-600 hover:text-[var(--mahfal-primary)]"}
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </Button>
                    <Button
                      variant={viewMode === "list" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setViewMode("list")}
                      className={viewMode === "list" ? "bg-[var(--mahfal-primary)] hover:bg-[#A21942]" : "text-gray-600 hover:text-[var(--mahfal-primary)]"}
                    >
                      <List className="w-4 h-4" />
                    </Button>
                  </div>
                  <Link href="/events/new">
                    <Button className="gap-2 bg-gradient-to-r from-[var(--mahfal-primary)] to-[#A21942] hover:from-[#A21942] hover:to-[var(--mahfal-primary)] shadow-lg hover:shadow-[var(--mahfal-primary)]/50 transition-all">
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
                  className="shrink-0 border-[var(--mahfal-primary)]/30 hover:bg-[var(--mahfal-primary)]/10 hover:border-[var(--mahfal-primary)] text-gray-700 hover:text-[var(--mahfal-primary)] transition-all"
                >
                  الكل
                </Button>
                {eventTypes.map((type) => (
                  <Link key={type.id} href={`/events/new?type=${type.id}`}>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="shrink-0 gap-2 border-[var(--mahfal-primary)]/30 hover:bg-[var(--mahfal-primary)]/10 hover:border-[var(--mahfal-primary)] text-gray-700 hover:text-[var(--mahfal-primary)] transition-all"
                    >
                      <type.icon className="w-4 h-4" />
                      {type.label}
                    </Button>
                  </Link>
                ))}
              </div>

              {/* Upcoming Events */}
              {upcomingEvents && upcomingEvents.length > 0 && (
                <Card className="bg-gradient-to-l from-[var(--mahfal-primary)]/10 to-transparent border-[var(--mahfal-primary)]/30 backdrop-blur-xl shadow-xl">
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2 text-[var(--mahfal-primary)]">
                      <CalendarDays className="w-5 h-5 text-[var(--mahfal-primary)]" />
                      المناسبات القادمة
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {upcomingEvents.map((event: any) => {
                        const daysLeft = differenceInDays(new Date(event.eventDate), new Date());
                        return (
                          <Link key={event.id} href={`/events/${event.id}`}>
                            <div className="p-4 bg-gray-50 rounded-xl border border-[var(--yellow-500)]/20 hover:border-[var(--mahfal-primary)]/50 hover:shadow-lg hover:shadow-[var(--mahfal-primary)]/20 transition-all cursor-pointer backdrop-blur-xl">
                              <div className="flex items-center justify-between mb-3">
                                <Badge 
                                  variant="outline" 
                                  className="border-[var(--mahfal-primary)]/30 text-[var(--mahfal-primary)]"
                                >
                                  {event.eventType}
                                </Badge>
                                <span className="text-xs text-[var(--yellow-500)] font-medium">
                                  {daysLeft > 0 ? `${daysLeft} يوم متبقي` : "اليوم!"}
                                </span>
                              </div>
                              <h4 className="font-bold mb-1 text-[var(--mahfal-primary)]">{event.name}</h4>
                              <p className="text-sm text-gray-600 flex items-center gap-1">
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
                  <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-[var(--mahfal-primary)]/20 to-[var(--yellow-500)]/20 flex items-center justify-center">
                    <PartyPopper className="w-12 h-12 text-[var(--mahfal-primary)]" />
                  </div>
                  <h3 className="text-xl font-bold text-[var(--mahfal-primary)] mb-2">لا توجد مناسبات بعد</h3>
                  <p className="text-gray-600 mb-6">ابدأ بإنشاء مناسبتك الأولى وخطط لها بأناقة</p>
                  <Link href="/events/new">
                    <Button className="gap-2 bg-gradient-to-r from-[var(--mahfal-primary)] to-[#A21942] hover:from-[#A21942] hover:to-[var(--mahfal-primary)] shadow-lg hover:shadow-[var(--mahfal-primary)]/50 transition-all">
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
                <h2 className="text-2xl font-bold text-[var(--mahfal-primary)] flex items-center gap-2">
                  حجوزاتي
                  <Calendar className="w-6 h-6 text-[var(--mahfal-primary)]" />
                </h2>
                <p className="text-sm text-gray-600 mt-1">إدارة جميع حجوزاتك في مكان واحد</p>
              </div>

              {/* Bookings List */}
              {myBookings && myBookings.length > 0 ? (
                <div className="space-y-4">
                  {myBookings.map((booking: any) => (
                    <Card 
                      key={booking.id} 
                      className="bg-gray-50 border-[var(--yellow-500)]/20 hover:border-[var(--mahfal-primary)]/50 hover:shadow-lg hover:shadow-[var(--mahfal-primary)]/20 transition-all backdrop-blur-xl"
                    >
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[var(--mahfal-primary)]/20 to-[var(--yellow-500)]/20 flex items-center justify-center">
                              <Calendar className="w-7 h-7 text-[var(--mahfal-primary)]" />
                            </div>
                            <div>
                              <h3 className="font-bold text-[var(--mahfal-primary)] mb-1">{booking.facilityName}</h3>
                              <p className="text-sm text-gray-600">{booking.facilityName}</p>
                            </div>
                          </div>
                          <div className="text-left">
                            <p className="font-medium text-[var(--mahfal-primary)] mb-2">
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
                  <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-[var(--mahfal-primary)]/20 to-[var(--yellow-500)]/20 flex items-center justify-center">
                    <Calendar className="w-12 h-12 text-[var(--mahfal-primary)]" />
                  </div>
                  <h3 className="text-xl font-bold text-[var(--mahfal-primary)] mb-2">لا توجد حجوزات</h3>
                  <p className="text-gray-600 mb-6">ابدأ بتصفح السوق واحجز خدماتك المفضلة</p>
                  <Link href="/souq">
                    <Button className="gap-2 bg-gradient-to-r from-[var(--mahfal-primary)] to-[#A21942] hover:from-[#A21942] hover:to-[var(--mahfal-primary)] shadow-lg hover:shadow-[var(--mahfal-primary)]/50 transition-all">
                      <Search className="w-4 h-4" />
                      تصفح السوق
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Placeholder للتبويبات الأخرى */}
          {activeTab === "favorites" && (
            <div className="text-center py-20">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-[var(--mahfal-primary)]/20 to-[var(--yellow-500)]/20 flex items-center justify-center">
                <Heart className="w-12 h-12 text-[var(--mahfal-primary)]" />
              </div>
              <h3 className="text-xl font-bold text-[var(--mahfal-primary)] mb-2">لا توجد مفضلات بعد</h3>
              <p className="text-gray-600">ابدأ بإضافة منشآت وخدمات إلى مفضلاتك</p>
            </div>
          )}
          {activeTab === "messages" && (
            <div className="text-center py-20">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-[var(--mahfal-primary)]/20 to-[var(--yellow-500)]/20 flex items-center justify-center">
                <MessageCircle className="w-12 h-12 text-[var(--mahfal-primary)]" />
              </div>
              <h3 className="text-xl font-bold text-[var(--mahfal-primary)] mb-2">لا توجد رسائل بعد</h3>
              <p className="text-gray-600">ستظهر هنا رسائلك مع الموردين</p>
            </div>
          )}
          {activeTab === "invoices" && (
            <div className="text-center py-20">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-[var(--mahfal-primary)]/20 to-[var(--yellow-500)]/20 flex items-center justify-center">
                <FileText className="w-12 h-12 text-[var(--mahfal-primary)]" />
              </div>
              <h3 className="text-xl font-bold text-[var(--mahfal-primary)] mb-2">لا توجد فواتير بعد</h3>
              <p className="text-gray-600">ستظهر هنا جميع فواتيرك</p>
            </div>
          )}
          {activeTab === "settings" && (
            <div className="text-center py-20">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-[var(--mahfal-primary)]/20 to-[var(--yellow-500)]/20 flex items-center justify-center">
                <Settings className="w-12 h-12 text-[var(--mahfal-primary)]" />
              </div>
              <h3 className="text-xl font-bold text-[var(--mahfal-primary)] mb-2">الإعدادات</h3>
              <p className="text-gray-600">إدارة إعدادات حسابك وتفضيلاتك</p>
            </div>
          )}
        </main>
      </div>
      
      <MahfalFooter />
    </div>
  );
}
