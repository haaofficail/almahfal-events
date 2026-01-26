import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { 
  ArrowLeft, Calendar, MapPin, Star, Clock, 
  Sparkles, Heart, Users, ChevronLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { data: events } = trpc.tasks.getMyEvents.useQuery();
  const { data: facilitiesData } = trpc.facilities.getAll.useQuery({});
  
  const facilities = facilitiesData?.facilities || [];
  const featuredFacilities = facilities.filter(f => f.isFeatured).slice(0, 4);
  
  // المناسبات القادمة
  const upcomingEvents = events?.filter((e: any) => {
    if (!e.eventDate) return false;
    return new Date(e.eventDate) >= new Date();
  }).slice(0, 3) || [];

  return (
    <div className="min-h-screen bg-[#FAFAF9]">
      {/* Hero Section - Minimal & Elegant */}
      <section className="relative pt-8 pb-16 md:pt-12 md:pb-24">
        <div className="container">
          {/* العنوان الرئيسي */}
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-xs font-medium tracking-[0.15em] uppercase text-neutral-500 mb-4">
              منصة تنظيم المناسبات
            </p>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-light tracking-tight text-neutral-900 mb-6 leading-[1.1]">
              نظّم مناسبتك
              <br />
              <span className="text-neutral-400">بكل سهولة</span>
            </h1>
            <p className="text-base text-neutral-500 max-w-md mx-auto mb-10 leading-relaxed">
              خطط، نظم، ونفذ مناسباتك الخاصة مع أفضل مقدمي الخدمات
            </p>
            
            {/* أزرار الإجراء */}
            <div className="flex items-center justify-center gap-4">
              <Link href="/plan">
                <Button className="h-12 px-8 bg-neutral-900 text-white hover:bg-neutral-800 rounded-lg font-medium text-sm tracking-wide">
                  ابدأ التخطيط
                  <ArrowLeft className="w-4 h-4 mr-2" />
                </Button>
              </Link>
              <Link href="/marketplace">
                <Button variant="outline" className="h-12 px-8 border-neutral-300 text-neutral-700 hover:bg-neutral-900 hover:text-white hover:border-neutral-900 rounded-lg font-medium text-sm tracking-wide transition-all duration-300">
                  تصفح السوق
                </Button>
              </Link>
            </div>
          </div>
          
          {/* إحصائيات سريعة */}
          <div className="grid grid-cols-3 gap-8 max-w-lg mx-auto">
            <div className="text-center">
              <p className="text-3xl font-light text-neutral-900 mb-1">500+</p>
              <p className="text-sm text-neutral-500">مناسبة ناجحة</p>
            </div>
            <div className="text-center border-x border-neutral-200">
              <p className="text-3xl font-light text-neutral-900 mb-1">50+</p>
              <p className="text-sm text-neutral-500">مقدم خدمة</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-light text-neutral-900 mb-1">4.9</p>
              <p className="text-sm text-neutral-500">تقييم العملاء</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* الفاصل */}
      <div className="h-px bg-gradient-to-r from-transparent via-neutral-200 to-transparent mx-auto max-w-xs" />
      
      {/* قسم المناسبات القادمة */}
      {upcomingEvents.length > 0 && (
        <section className="py-16 md:py-24">
          <div className="container">
            {/* العنوان */}
            <div className="flex items-center justify-between mb-10">
              <div>
                <p className="text-xs font-medium tracking-[0.15em] uppercase text-neutral-500 mb-2">مناسباتك</p>
                <h2 className="text-2xl font-medium text-neutral-900">المناسبات القادمة</h2>
              </div>
              <Link href="/my-events">
                <Button variant="ghost" className="text-sm text-neutral-600 hover:text-neutral-900">
                  عرض الكل
                  <ChevronLeft className="w-4 h-4 mr-1" />
                </Button>
              </Link>
            </div>
            
            {/* البطاقات */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {upcomingEvents.map((event: any, index: number) => (
                <Link key={event.id} href={`/events/${event.id}`}>
                  <article className="group bg-white rounded-2xl p-6 border border-neutral-100 hover:border-neutral-200 hover:shadow-xl hover:shadow-neutral-900/5 transition-all duration-500 hover:-translate-y-1">
                    {/* الرأس */}
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-neutral-100 to-neutral-50 flex items-center justify-center">
                          <Heart className="w-6 h-6 text-neutral-400" />
                        </div>
                        <div>
                          <h3 className="font-medium text-neutral-900 group-hover:text-neutral-700 transition-colors">
                            {event.name}
                          </h3>
                          <p className="text-sm text-neutral-500">{event.template?.name || 'مناسبة'}</p>
                        </div>
                      </div>
                      
                      {/* نسبة الإنجاز */}
                      <div className="text-left">
                        <p className="text-2xl font-light text-neutral-900">
                          {event.stats?.progressPercent || 0}%
                        </p>
                      </div>
                    </div>
                    
                    {/* شريط التقدم */}
                    <div className="h-1 bg-neutral-100 rounded-full overflow-hidden mb-5">
                      <div 
                        className="h-full bg-gradient-to-r from-neutral-900 to-neutral-600 rounded-full transition-all duration-700"
                        style={{ width: `${event.stats?.progressPercent || 0}%` }}
                      />
                    </div>
                    
                    {/* التفاصيل */}
                    <div className="flex items-center justify-between text-sm text-neutral-500">
                      <div className="flex items-center gap-4">
                        {event.eventDate && (
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-4 h-4" />
                            {new Date(event.eventDate).toLocaleDateString('ar-SA', { 
                              day: 'numeric', 
                              month: 'short' 
                            })}
                          </span>
                        )}
                        <span className="flex items-center gap-1.5">
                          <Users className="w-4 h-4" />
                          {event.stats?.totalTasks || 0} مهمة
                        </span>
                      </div>
                      <ChevronLeft className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
      
      {/* قسم مقدمي الخدمات المميزين */}
      <section className="py-16 md:py-24 bg-neutral-50/50">
        <div className="container">
          {/* العنوان */}
          <div className="flex items-center justify-between mb-10">
            <div>
              <p className="text-xs font-medium tracking-[0.15em] uppercase text-neutral-500 mb-2">السوق</p>
              <h2 className="text-2xl font-medium text-neutral-900">مقدمو خدمات مميزون</h2>
            </div>
            <Link href="/marketplace">
              <Button variant="ghost" className="text-sm text-neutral-600 hover:text-neutral-900">
                عرض الكل
                <ChevronLeft className="w-4 h-4 mr-1" />
              </Button>
            </Link>
          </div>
          
          {/* البطاقات */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {featuredFacilities.map((facility, index) => (
              <Link key={facility.id} href={`/facility/${facility.id}`}>
                <article className="group bg-white rounded-2xl overflow-hidden border border-amber-100/50 hover:border-amber-200 hover:shadow-xl hover:shadow-amber-900/5 transition-all duration-500 hover:-translate-y-1">
                  {/* الصورة */}
                  <div className="relative aspect-[4/3] bg-neutral-100 overflow-hidden">
                    {facility.coverImage ? (
                      <img 
                        src={facility.coverImage} 
                        alt={facility.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Sparkles className="w-8 h-8 text-neutral-300" />
                      </div>
                    )}
                    
                    {/* شارة مميز */}
                    <div className="absolute top-3 right-3">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-amber-100 to-amber-50 text-amber-800">
                        <Sparkles className="w-3 h-3 ml-1" />
                        مميز
                      </span>
                    </div>
                  </div>
                  
                  {/* المحتوى */}
                  <div className="p-5">
                    <h3 className="font-medium text-neutral-900 mb-1 group-hover:text-neutral-700 transition-colors">
                      {facility.name}
                    </h3>
                    <p className="text-sm text-neutral-500 line-clamp-1 mb-4">
                      {facility.shortDescription || facility.description}
                    </p>
                    
                    {/* التقييم والموقع */}
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                        <span className="font-medium text-neutral-900">
                          {facility.rating ? Number(facility.rating).toFixed(1) : '0.0'}
                        </span>
                        <span className="text-neutral-400">
                          ({facility.totalReviews || 0})
                        </span>
                      </div>
                      {facility.city && (
                        <span className="flex items-center gap-1 text-neutral-500">
                          <MapPin className="w-3.5 h-3.5" />
                          {facility.city}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
          
          {/* رسالة إذا لم توجد منشآت */}
          {featuredFacilities.length === 0 && (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-7 h-7 text-neutral-400" />
              </div>
              <p className="text-neutral-500">لا توجد منشآت مميزة حالياً</p>
            </div>
          )}
        </div>
      </section>
      
      {/* قسم أنواع المناسبات */}
      <section className="py-16 md:py-24">
        <div className="container">
          {/* العنوان */}
          <div className="text-center mb-12">
            <p className="text-xs font-medium tracking-[0.15em] uppercase text-neutral-500 mb-2">ابدأ الآن</p>
            <h2 className="text-2xl font-medium text-neutral-900">اختر نوع مناسبتك</h2>
          </div>
          
          {/* أنواع المناسبات */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { id: 30007, name: 'حفل زفاف', icon: '💍' },
              { id: 30008, name: 'حفل خطوبة', icon: '💐' },
              { id: 30009, name: 'حفل تخرج', icon: '🎓' },
              { id: 30010, name: 'عقد قران', icon: '📜' },
              { id: 30011, name: 'حفل مولود', icon: '👶' },
              { id: 30012, name: 'مناسبة أخرى', icon: '✨' },
            ].map((type, index) => (
              <Link key={type.id} href={`/plan/${type.id}`}>
                <div className="group p-6 text-center rounded-2xl border border-transparent hover:border-neutral-200 hover:bg-neutral-50 transition-all duration-300 cursor-pointer">
                  <span className="text-4xl mb-4 block">{type.icon}</span>
                  <p className="text-sm font-medium text-neutral-700 group-hover:text-neutral-900 transition-colors">
                    {type.name}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      
      {/* قسم CTA */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="bg-neutral-900 text-white rounded-3xl p-12 md:p-16 text-center">
            <h2 className="text-2xl md:text-3xl font-light mb-4">
              هل أنت مقدم خدمة؟
            </h2>
            <p className="text-neutral-400 mb-8 max-w-md mx-auto">
              انضم إلى منصة محفل واعرض خدماتك لآلاف العملاء المحتملين
            </p>
            <Link href="/register">
              <Button className="h-12 px-8 bg-white text-neutral-900 hover:bg-neutral-100 rounded-lg font-medium text-sm">
                سجل كمقدم خدمة
                <ArrowLeft className="w-4 h-4 mr-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
      
      {/* Footer بسيط */}
      <footer className="py-8 border-t border-neutral-100">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-neutral-500">
              © 2024 محفل. جميع الحقوق محفوظة
            </p>
            <div className="flex items-center gap-6 text-sm text-neutral-500">
              <Link href="/privacy" className="hover:text-neutral-900 transition-colors">
                سياسة الخصوصية
              </Link>
              <Link href="/terms" className="hover:text-neutral-900 transition-colors">
                الشروط والأحكام
              </Link>
              <Link href="/faq" className="hover:text-neutral-900 transition-colors">
                الأسئلة الشائعة
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
