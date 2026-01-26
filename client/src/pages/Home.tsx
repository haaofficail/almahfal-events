import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, Heart, Users, GraduationCap, 
  Gem, Baby, Cake, Plus, Sparkles, Calendar,
  Flower2, Briefcase, UtensilsCrossed, Tent, Gift, Star, Store,
  MapPin, Clock, CheckCircle2, AlertCircle, ChevronDown, ChevronUp,
  ShoppingBag, ListTodo, Building2, BadgeCheck
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useState } from "react";

// ألوان وأيقونات المناسبات
const templateStyles: Record<string, { icon: any; color: string; bgColor: string; borderColor: string }> = {
  "حفل زفاف": { icon: Heart, color: "text-rose-600", bgColor: "bg-rose-50", borderColor: "border-rose-200" },
  "عزاء": { icon: Flower2, color: "text-slate-600", bgColor: "bg-slate-50", borderColor: "border-slate-200" },
  "حفل تخرج": { icon: GraduationCap, color: "text-blue-600", bgColor: "bg-blue-50", borderColor: "border-blue-200" },
  "عقد قران": { icon: Gem, color: "text-purple-600", bgColor: "bg-purple-50", borderColor: "border-purple-200" },
  "حفل مولود": { icon: Baby, color: "text-pink-600", bgColor: "bg-pink-50", borderColor: "border-pink-200" },
  "حفل عيد ميلاد": { icon: Cake, color: "text-amber-600", bgColor: "bg-amber-50", borderColor: "border-amber-200" },
  "اجتماع عمل": { icon: Briefcase, color: "text-indigo-600", bgColor: "bg-indigo-50", borderColor: "border-indigo-200" },
  "عزيمة": { icon: UtensilsCrossed, color: "text-orange-600", bgColor: "bg-orange-50", borderColor: "border-orange-200" },
  "كشتة": { icon: Tent, color: "text-emerald-600", bgColor: "bg-emerald-50", borderColor: "border-emerald-200" },
};

const getTemplateStyle = (name: string) => {
  return templateStyles[name] || { icon: Calendar, color: "text-gray-600", bgColor: "bg-gray-50", borderColor: "border-gray-200" };
};

// ألوان الحالة
const statusColors = {
  confirmed: { bg: "bg-[var(--status-success-bg)]", text: "text-[var(--status-success)]", label: "مؤكد" },
  pending: { bg: "bg-[var(--status-warning-bg)]", text: "text-[var(--status-warning)]", label: "قيد المراجعة" },
  cancelled: { bg: "bg-[var(--status-error-bg)]", text: "text-[var(--status-error)]", label: "ملغي" },
  completed: { bg: "bg-[var(--status-info-bg)]", text: "text-[var(--status-info)]", label: "مكتمل" },
};

// مكون بطاقة الدعوة (Invitation Card)
function InvitationCard({ event, isMain = false }: { event: any; isMain?: boolean }) {
  // استخدام اسم القالب من template أو العنوان
  const templateName = event.template?.name || event.title || "مناسبة";
  const style = getTemplateStyle(templateName);
  const Icon = style.icon;
  const status = statusColors[event.status as keyof typeof statusColors] || statusColors.pending;
  
  // تنسيق التاريخ بالتقويم الميلادي
  const eventDate = event.eventDate ? new Date(event.eventDate) : new Date();
  const formattedDate = eventDate.toLocaleDateString('ar-EG', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
  const formattedTime = eventDate.toLocaleTimeString('ar-EG', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  return (
    <Link href={`/event/${event.id}`}>
      <div className={`invitation-card ${isMain ? 'ring-2 ring-primary/20' : ''}`}>
        {/* رأس البطاقة */}
        <div className="invitation-card-header flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg ${style.bgColor} ${style.borderColor} border flex items-center justify-center`}>
              <Icon className={`w-5 h-5 ${style.color}`} />
            </div>
            <div>
              <h3 className="font-bold text-foreground">{event.title || templateName}</h3>
              <p className="text-sm text-muted-foreground">{templateName}</p>
            </div>
          </div>
          <Badge className={`${status.bg} ${status.text} border-0`}>
            {status.label}
          </Badge>
        </div>
        
        {/* جسم البطاقة */}
        <div className="invitation-card-body">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>{formattedTime}</span>
          </div>
          {event.venue && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4" />
              <span>{event.venue}</span>
            </div>
          )}
          {event.expectedGuests && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="w-4 h-4" />
              <span>{event.expectedGuests} ضيف</span>
            </div>
          )}
        </div>
        
        {/* شريط التقدم */}
        {event.stats?.totalTasks > 0 && (
          <div className="px-4 pb-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>التقدم</span>
              <span>{event.stats.completedTasks}/{event.stats.totalTasks} مهمة</span>
            </div>
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary rounded-full transition-all"
                style={{ width: `${event.stats.progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}

// مكون بطاقة المنشأة
function FacilityCard({ facility }: { facility: any }) {
  return (
    <Link href={`/facility/${facility.id}`}>
      <div className="group bg-card rounded-xl border border-border overflow-hidden hover:shadow-lg hover:border-primary/20 transition-all">
        {/* صورة الغلاف */}
        <div className="h-32 bg-gradient-to-br from-primary/10 to-primary/5 relative overflow-hidden">
          {facility.coverImage ? (
            <img src={facility.coverImage} alt={facility.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Building2 className="w-12 h-12 text-primary/30" />
            </div>
          )}
          {facility.isVerified && (
            <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm rounded-full p-1">
              <BadgeCheck className="w-4 h-4 text-primary" />
            </div>
          )}
        </div>
        
        {/* المحتوى */}
        <div className="p-4">
          <div className="flex items-start gap-3">
            {/* اللوقو */}
            <div className="w-12 h-12 rounded-lg bg-muted border border-border flex items-center justify-center shrink-0 -mt-8 relative z-10 shadow-sm">
              {facility.logo ? (
                <img src={facility.logo} alt={facility.name} className="w-full h-full object-cover rounded-lg" />
              ) : (
                <Store className="w-6 h-6 text-muted-foreground" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-foreground truncate">{facility.name}</h3>
              <p className="text-sm text-muted-foreground truncate">{facility.shortDescription || facility.description}</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
            <div className="flex items-center gap-1 text-sm">
              <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-muted-foreground">{facility.city}</span>
            </div>
            <div className="flex items-center gap-1 text-sm">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span className="font-medium">{typeof facility.rating === 'number' ? facility.rating.toFixed(1) : parseFloat(facility.rating || '0').toFixed(1)}</span>
              <span className="text-muted-foreground">({facility.reviewCount || 0})</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [showAllTasks, setShowAllTasks] = useState(false);
  
  // جلب البيانات
  const { data: templates, isLoading: templatesLoading } = trpc.tasks.getTemplates.useQuery();
  const { data: facilities, isLoading: facilitiesLoading } = trpc.facilities.getAll.useQuery({ limit: 10 });
  const { data: userEvents, isLoading: eventsLoading } = trpc.tasks.getMyEvents.useQuery(
    undefined,
    { enabled: !!user }
  );

  // المناسبات الرئيسية (أول 6)
  const mainTemplates = templates?.slice(0, 6) || [];
  
  // المنشآت المميزة
  const featuredFacilities = facilities?.facilities?.filter((f: any) => f.isFeatured)?.slice(0, 4) || [];
  
  // مناسبات المستخدم
  const mainEvents = userEvents?.slice(0, 2) || [];
  const otherEvents = userEvents?.slice(2) || [];

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header - شريط التنقل الموحد */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              <img src="/logo.png" alt="محفل" className="h-10 w-auto" />
            </Link>
            
            <nav className="flex items-center gap-6">
              <Link href="/marketplace">
                <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                  <ShoppingBag className="w-4 h-4" />
                  السوق
                </span>
              </Link>
              {user ? (
                <Link href="/my-events">
                  <span className="flex items-center gap-2 text-sm font-medium text-primary">
                    <ListTodo className="w-4 h-4" />
                    مناسباتي
                  </span>
                </Link>
              ) : (
                <Link href="/plan">
                  <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                    <Plus className="w-4 h-4" />
                    ابدأ التخطيط
                  </span>
                </Link>
              )}
            </nav>
          </div>
        </div>
      </header>

      <main className="pt-20 pb-12">
        <div className="container">
          {/* العنوان الرئيسي */}
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
              نظّم مناسبتك <span className="text-primary">بكل سهولة</span>
            </h1>
            <p className="text-muted-foreground">
              نظام تشغيل مناسباتك - خطط، نظم، ونفذ بذكاء
            </p>
          </div>

          {/* الصفحة الرئيسية مقسمة لقسمين */}
          <div className="grid lg:grid-cols-2 gap-8">
            
            {/* ===== قسم المهام (Tasks) ===== */}
            <section className="order-1 lg:order-2">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <ListTodo className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">المهام</h2>
                    <p className="text-sm text-muted-foreground">مناسباتك القادمة</p>
                  </div>
                </div>
                {user && userEvents && userEvents.length > 0 && (
                  <Link href="/my-events">
                    <Button variant="ghost" size="sm" className="text-primary">
                      عرض الكل
                      <ArrowLeft className="w-4 h-4 mr-1" />
                    </Button>
                  </Link>
                )}
              </div>

              {!user ? (
                // المستخدم غير مسجل - عرض أنواع المناسبات
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground mb-4">
                    اختر نوع المناسبة وابدأ التخطيط
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {mainTemplates.map((template) => {
                      const style = getTemplateStyle(template.name);
                      const Icon = style.icon;
                      return (
                        <Link key={template.id} href={`/plan/${template.id}`}>
                          <div className={`
                            group p-4 rounded-xl border ${style.borderColor} ${style.bgColor}
                            hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer
                          `}>
                            <div className={`w-10 h-10 rounded-lg ${style.bgColor} border ${style.borderColor} flex items-center justify-center mb-2`}>
                              <Icon className={`w-5 h-5 ${style.color}`} />
                            </div>
                            <h3 className="font-semibold text-foreground text-sm">{template.name}</h3>
                            <p className="text-xs text-muted-foreground">{template.taskCount} مهمة</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                  
                  {/* بطاقة مناسبة مخصصة */}
                  <Link href="/plan/custom">
                    <div className="p-4 rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 hover:border-primary hover:bg-primary/10 transition-all cursor-pointer">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                          <Plus className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-primary">مناسبة مخصصة</h3>
                          <p className="text-xs text-muted-foreground">أنشئ مناسبتك الخاصة</p>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ) : eventsLoading ? (
                // تحميل
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-48 rounded-xl bg-muted animate-pulse" />
                  ))}
                </div>
              ) : userEvents && userEvents.length > 0 ? (
                // عرض مناسبات المستخدم كبطاقات دعوة
                <div className="space-y-4">
                  {/* المهام الرئيسية */}
                  {mainEvents.map((event: any, index: number) => (
                    <InvitationCard key={event.id} event={event} isMain={index === 0} />
                  ))}
                  
                  {/* المهام الأخرى (قابلة للتوسع) */}
                  {otherEvents.length > 0 && (
                    <div>
                      <button
                        onClick={() => setShowAllTasks(!showAllTasks)}
                        className="w-full flex items-center justify-center gap-2 py-3 text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {showAllTasks ? (
                          <>
                            <ChevronUp className="w-4 h-4" />
                            إخفاء المهام الأخرى ({otherEvents.length})
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-4 h-4" />
                            عرض المهام الأخرى ({otherEvents.length})
                          </>
                        )}
                      </button>
                      
                      {showAllTasks && (
                        <div className="space-y-3 mt-2">
                          {otherEvents.map((event: any) => (
                            <InvitationCard key={event.id} event={event} />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  
                  {/* زر إضافة مناسبة جديدة */}
                  <Link href="/plan">
                    <div className="p-4 rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 hover:border-primary transition-all cursor-pointer text-center">
                      <Plus className="w-6 h-6 text-primary mx-auto mb-2" />
                      <span className="text-sm font-medium text-primary">إضافة مناسبة جديدة</span>
                    </div>
                  </Link>
                </div>
              ) : (
                // لا توجد مناسبات
                <div className="text-center py-12 bg-muted/30 rounded-xl border border-dashed border-border">
                  <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold text-foreground mb-2">لا توجد مناسبات</h3>
                  <p className="text-sm text-muted-foreground mb-4">ابدأ بتخطيط مناسبتك الأولى</p>
                  <Link href="/plan">
                    <Button className="bg-primary hover:bg-primary/90">
                      <Plus className="w-4 h-4 ml-2" />
                      إضافة مناسبة
                    </Button>
                  </Link>
                </div>
              )}
            </section>

            {/* ===== قسم السوق (Market) ===== */}
            <section className="order-2 lg:order-1">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <ShoppingBag className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">السوق</h2>
                    <p className="text-sm text-muted-foreground">مقدمو الخدمات</p>
                  </div>
                </div>
                <Link href="/marketplace">
                  <Button variant="ghost" size="sm" className="text-primary">
                    عرض الكل
                    <ArrowLeft className="w-4 h-4 mr-1" />
                  </Button>
                </Link>
              </div>

              {facilitiesLoading ? (
                <div className="grid grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-56 rounded-xl bg-muted animate-pulse" />
                  ))}
                </div>
              ) : featuredFacilities.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {featuredFacilities.map((facility: any) => (
                    <FacilityCard key={facility.id} facility={facility} />
                  ))}
                </div>
              ) : facilities?.facilities && facilities.facilities.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {facilities.facilities.slice(0, 4).map((facility: any) => (
                    <FacilityCard key={facility.id} facility={facility} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-muted/30 rounded-xl border border-dashed border-border">
                  <Store className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold text-foreground mb-2">لا توجد منشآت</h3>
                  <p className="text-sm text-muted-foreground">سيتم إضافة مقدمي خدمات قريباً</p>
                </div>
              )}
              
              {/* رابط لعرض المزيد */}
              {facilities?.facilities && facilities.facilities.length > 4 && (
                <div className="text-center mt-4">
                  <Link href="/marketplace">
                    <Button variant="outline" className="rounded-full">
                      عرض جميع مقدمي الخدمات ({facilities.total})
                      <ArrowLeft className="w-4 h-4 mr-2" />
                    </Button>
                  </Link>
                </div>
              )}
            </section>
          </div>

          {/* قسم المميزات */}
          <section className="mt-16 py-12 bg-muted/30 rounded-2xl">
            <div className="max-w-3xl mx-auto px-6">
              <div className="grid grid-cols-3 gap-6 text-center">
                <div>
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[var(--status-success-bg)] flex items-center justify-center">
                    <Star className="w-6 h-6 text-[var(--status-success)]" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">مجاني</h3>
                  <p className="text-sm text-muted-foreground">بدون تسجيل أو رسوم</p>
                </div>
                <div>
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[var(--status-info-bg)] flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-[var(--status-info)]" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">منظم</h3>
                  <p className="text-sm text-muted-foreground">تتبع كل التفاصيل</p>
                </div>
                <div>
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-purple-100 flex items-center justify-center">
                    <Gift className="w-6 h-6 text-purple-600" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">مرن</h3>
                  <p className="text-sm text-muted-foreground">خصص حسب احتياجك</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-border">
        <div className="container">
          <div className="flex items-center justify-between">
            <img src="/logo.png" alt="محفل" className="h-8 w-auto opacity-50" />
            <span className="text-sm text-muted-foreground">© 2026 محفل®</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
