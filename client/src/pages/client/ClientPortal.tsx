import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  PartyPopper,
  Heart,
  Plus,
  Sparkles,
  Receipt,
  MessageSquare,
  Cake,
  GraduationCap,
  Briefcase,
  Baby,
  Gem,
  Search,
  LayoutGrid,
  List,
  Settings,
  ChevronLeft,
  Clock,
  MapPin,
  Star,
  ShoppingBag,
  Bell,
  ArrowUpRight,
} from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { ar } from "date-fns/locale";

/**
 * بوابة محفل — لوحة العميل
 * تصميم mobile-first compact بمعايير عالمية
 */
export default function ClientPortal() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("events");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const { data: myBookings } = trpc.bookings.myBookings.useQuery();
  const myEvents: any[] = [];

  const eventTypes = [
    { id: "wedding", label: "زفاف", icon: Heart },
    { id: "birthday", label: "عيد ميلاد", icon: Cake },
    { id: "graduation", label: "تخرج", icon: GraduationCap },
    { id: "corporate", label: "شركات", icon: Briefcase },
    { id: "baby_shower", label: "استقبال مولود", icon: Baby },
    { id: "engagement", label: "خطوبة", icon: Gem },
  ];

  const tabs = [
    { id: "events", label: "مناسباتي", icon: PartyPopper, count: myEvents?.length || 0 },
    { id: "bookings", label: "حجوزاتي", icon: Calendar, count: myBookings?.length || 0 },
    { id: "favorites", label: "المفضلة", icon: Heart },
    { id: "messages", label: "الرسائل", icon: MessageSquare },
    { id: "invoices", label: "الفواتير", icon: Receipt },
    { id: "settings", label: "الإعدادات", icon: Settings },
  ];

  const quickActions = [
    { label: "مناسبة جديدة", icon: Plus, href: "/mahfal/events/new", accent: true },
    { label: "تصفح السوق", icon: ShoppingBag, href: "/souq" },
    { label: "التقويم", icon: Calendar, href: "/mahfal/calendar" },
    { label: "الإشعارات", icon: Bell, href: "/mahfal/notifications" },
  ];

  return (
    <div dir="rtl" className="min-h-[calc(100vh-130px)]">
      {/* Quick Stats Bar — compact */}
      <div className="bg-gradient-to-l from-[var(--mahfal-primary)] to-[var(--mahfal-primary-dark)] text-white">
        <div className="max-w-[1200px] mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-lg font-bold">
                مرحباً{user?.name ? `, ${user.name}` : ""}
              </h1>
              <p className="text-xs text-white/70">إدارة مناسباتك وحجوزاتك</p>
            </div>
            <Link href="/mahfal/events/new">
              <Button size="sm" className="gap-1.5 bg-white/15 hover:bg-white/25 text-white text-xs border border-white/20 backdrop-blur-sm">
                <Plus className="w-3.5 h-3.5" />
                مناسبة جديدة
              </Button>
            </Link>
          </div>

          {/* Quick Actions — mobile-first row */}
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
            {quickActions.map((action) => (
              <Link key={action.label} href={action.href}>
                <button className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  action.accent
                    ? "bg-white text-[var(--mahfal-primary)]"
                    : "bg-white/10 text-white/90 hover:bg-white/20"
                }`}>
                  <action.icon className="w-3.5 h-3.5" />
                  {action.label}
                </button>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs — horizontal scrollable */}
      <div className="border-b border-border bg-background sticky top-[57px] z-30">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto scrollbar-hide -mb-px">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                    isActive
                      ? "border-[var(--mahfal-primary)] text-[var(--mahfal-primary)]"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                  }`}
                >
                  <tab.icon className="w-3.5 h-3.5" />
                  {tab.label}
                  {tab.count !== undefined && tab.count > 0 && (
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 min-w-4">
                      {tab.count}
                    </Badge>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="max-w-[1200px] mx-auto px-4 py-5">
        {/* === Events Tab === */}
        {activeTab === "events" && (
          <div className="space-y-4">
            {/* Section Header */}
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-foreground flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[var(--warning)]" />
                مناسباتي
              </h2>
              <div className="flex items-center gap-2">
                <div className="flex border border-border rounded-lg overflow-hidden">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-1.5 transition-colors ${viewMode === "grid" ? "bg-[var(--mahfal-primary)] text-white" : "text-muted-foreground hover:bg-muted"}`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-1.5 transition-colors ${viewMode === "list" ? "bg-[var(--mahfal-primary)] text-white" : "text-muted-foreground hover:bg-muted"}`}
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Event Type Filters — compact chips */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
              <button className="shrink-0 px-3 py-1 rounded-full text-[11px] font-medium bg-[var(--mahfal-primary)] text-white">
                الكل
              </button>
              {eventTypes.map((type) => (
                <Link key={type.id} href={`/mahfal/events/new?type=${type.id}`}>
                  <button className="shrink-0 flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-medium border border-border text-muted-foreground hover:border-[var(--mahfal-primary)] hover:text-[var(--mahfal-primary)] transition-colors">
                    <type.icon className="w-3 h-3" />
                    {type.label}
                  </button>
                </Link>
              ))}
            </div>

            {/* Events List or Empty State */}
            {myEvents && myEvents.length > 0 ? (
              <div className={viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3" : "space-y-2"}>
                {myEvents.map((event: any) => {
                  const daysLeft = event.eventDate ? differenceInDays(new Date(event.eventDate), new Date()) : null;
                  return (
                    <Link key={event.id} href={`/mahfal/events/${event.id}`}>
                      <Card className="hover:shadow-md hover:border-[var(--mahfal-primary)]/30 transition-all cursor-pointer group">
                        <CardContent className="p-3">
                          <div className="flex items-start justify-between mb-2">
                            <Badge variant="outline" className="text-[10px]">{event.eventType}</Badge>
                            {daysLeft !== null && daysLeft >= 0 && (
                              <span className="text-[10px] text-[var(--warning)] font-medium">
                                {daysLeft === 0 ? "اليوم!" : `${daysLeft} يوم`}
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm font-bold text-foreground mb-1 group-hover:text-[var(--mahfal-primary)] transition-colors">{event.name}</h3>
                          <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                            {event.eventDate && (
                              <span className="flex items-center gap-0.5">
                                <Clock className="w-3 h-3" />
                                {format(new Date(event.eventDate), "d MMM", { locale: ar })}
                              </span>
                            )}
                            {event.location && (
                              <span className="flex items-center gap-0.5">
                                <MapPin className="w-3 h-3" />
                                {event.location}
                              </span>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
                  <PartyPopper className="w-8 h-8 text-[var(--mahfal-primary)]" />
                </div>
                <h3 className="text-sm font-bold text-foreground mb-1">لا توجد مناسبات بعد</h3>
                <p className="text-xs text-muted-foreground mb-4">ابدأ بإنشاء مناسبتك الأولى</p>
                <Link href="/mahfal/events/new">
                  <Button size="sm" className="gap-1.5 bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-dark)] text-xs">
                    <Plus className="w-3.5 h-3.5" />
                    إنشاء مناسبة جديدة
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* === Bookings Tab === */}
        {activeTab === "bookings" && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-foreground flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[var(--mahfal-primary)]" />
              حجوزاتي
            </h2>

            {myBookings && myBookings.length > 0 ? (
              <div className="space-y-2">
                {myBookings.map((booking: any) => (
                  <Card key={booking.id} className="hover:shadow-sm transition-all">
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[var(--mahfal-primary)]/10 flex items-center justify-center shrink-0">
                            <Calendar className="w-5 h-5 text-[var(--mahfal-primary)]" />
                          </div>
                          <div>
                            <h3 className="text-sm font-semibold text-foreground">{booking.facilityName}</h3>
                            <p className="text-[11px] text-muted-foreground">
                              {booking.date && !isNaN(new Date(booking.date).getTime())
                                ? format(new Date(booking.date), "d MMMM yyyy", { locale: ar })
                                : "تاريخ غير محدد"}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className={`text-[10px] ${
                            booking.status === "confirmed"
                              ? "border-green-500/30 text-green-600 bg-green-50"
                              : booking.status === "pending"
                              ? "border-amber-500/30 text-amber-600 bg-amber-50"
                              : "border-red-500/30 text-red-600 bg-red-50"
                          }`}
                        >
                          {booking.status === "confirmed" ? "مؤكد" : booking.status === "pending" ? "قيد الانتظار" : "ملغي"}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Calendar}
                title="لا توجد حجوزات"
                desc="ابدأ بتصفح السوق واحجز خدماتك المفضلة"
                actionLabel="تصفح السوق"
                actionHref="/souq"
                actionIcon={Search}
              />
            )}
          </div>
        )}

        {/* === Favorites Tab === */}
        {activeTab === "favorites" && (
          <EmptyState
            icon={Heart}
            title="لا توجد مفضلات بعد"
            desc="ابدأ بإضافة منشآت وخدمات إلى مفضلاتك"
            actionLabel="تصفح السوق"
            actionHref="/souq"
            actionIcon={Search}
          />
        )}

        {/* === Messages Tab === */}
        {activeTab === "messages" && (
          <EmptyState
            icon={MessageSquare}
            title="لا توجد رسائل بعد"
            desc="ستظهر هنا رسائلك مع الموردين"
          />
        )}

        {/* === Invoices Tab === */}
        {activeTab === "invoices" && (
          <EmptyState
            icon={Receipt}
            title="لا توجد فواتير بعد"
            desc="ستظهر هنا جميع فواتيرك"
          />
        )}

        {/* === Settings Tab === */}
        {activeTab === "settings" && (
          <div className="space-y-3">
            <h2 className="text-base font-bold text-foreground flex items-center gap-1.5">
              <Settings className="w-4 h-4 text-[var(--mahfal-primary)]" />
              الإعدادات
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { label: "الملف الشخصي", href: "/customer/profile", icon: Star },
                { label: "الإشعارات", href: "/notifications/settings", icon: Bell },
                { label: "الاشتراك", href: "/mahfal/subscription", icon: Gem },
                { label: "الإعدادات العامة", href: "/settings", icon: Settings },
              ].map((item) => (
                <Link key={item.href} href={item.href}>
                  <Card className="hover:shadow-sm hover:border-[var(--mahfal-primary)]/30 transition-all cursor-pointer group">
                    <CardContent className="p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                          <item.icon className="w-4 h-4 text-muted-foreground group-hover:text-[var(--mahfal-primary)] transition-colors" />
                        </div>
                        <span className="text-sm font-medium text-foreground">{item.label}</span>
                      </div>
                      <ChevronLeft className="w-4 h-4 text-muted-foreground" />
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Empty State Component ── */
function EmptyState({
  icon: Icon,
  title,
  desc,
  actionLabel,
  actionHref,
  actionIcon: ActionIcon,
}: {
  icon: any;
  title: string;
  desc: string;
  actionLabel?: string;
  actionHref?: string;
  actionIcon?: any;
}) {
  return (
    <div className="text-center py-16">
      <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
        <Icon className="w-7 h-7 text-[var(--mahfal-primary)]" />
      </div>
      <h3 className="text-sm font-bold text-foreground mb-1">{title}</h3>
      <p className="text-xs text-muted-foreground mb-4">{desc}</p>
      {actionLabel && actionHref && (
        <Link href={actionHref}>
          <Button size="sm" variant="outline" className="gap-1.5 text-xs border-[var(--mahfal-primary)]/30 text-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary)]/10">
            {ActionIcon && <ActionIcon className="w-3.5 h-3.5" />}
            {actionLabel}
          </Button>
        </Link>
      )}
    </div>
  );
}
