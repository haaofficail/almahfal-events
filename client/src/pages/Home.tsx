import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, Heart, Users, GraduationCap, 
  Gem, Baby, Cake, Plus, Sparkles, Calendar,
  Flower2, Briefcase, UtensilsCrossed, Tent,
  ShoppingBag, ListTodo, Building2, BadgeCheck,
  MapPin, Star, Store, Home as HomeIcon, User, Bell,
  Tag, Percent, Clock, Timer, Gift
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";

// أيقونات المناسبات بتصميم راقي موحد
const templateStyles: Record<string, { icon: any }> = {
  "حفل زفاف": { icon: Gem },
  "حفل خطوبة": { icon: Heart },
  "حفل تخرج": { icon: GraduationCap },
  "عقد قران": { icon: Gem },
  "حفل مولود": { icon: Baby },
  "حفل عيد ميلاد": { icon: Cake },
  "عزاء": { icon: Flower2 },
  "اجتماع عمل": { icon: Briefcase },
  "عزيمة": { icon: UtensilsCrossed },
  "كشتة": { icon: Tent },
};

const getTemplateStyle = (name: string) => {
  return templateStyles[name] || { icon: Calendar };
};

// مكون جرس الإشعارات
function NotificationBell() {
  const { data: unreadCount } = trpc.notifications.getUnreadCount.useQuery();
  const count = unreadCount?.count || 0;
  
  return (
    <Link href="/notifications">
      <div className="relative">
        <div className="w-10 h-10 rounded-full bg-[#F5F5F5] flex items-center justify-center">
          <Bell className="w-5 h-5 text-[#666]" />
        </div>
        {count > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-[#8B1538] rounded-full text-white text-xs flex items-center justify-center font-bold">
            {toArabicNumber(count > 99 ? 99 : count)}{count > 99 ? '+' : ''}
          </span>
        )}
      </div>
    </Link>
  );
}

// مكون بطاقة العرض
function OfferCard({ offer }: { offer: any }) {
  const validUntil = new Date(offer.validUntil);
  const now = new Date();
  const daysLeft = Math.ceil((validUntil.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  const isExpiringSoon = daysLeft <= 3;

  return (
    <Link href={`/offer/${offer.id}`}>
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer group relative">
        {/* شارة الخصم */}
        {offer.discountPercent && (
          <div className="absolute top-3 right-3 z-10 bg-[#8B1538] text-white px-2.5 py-1 rounded-full text-sm font-bold flex items-center gap-1">
            <Percent className="w-3.5 h-3.5" />
            {toArabicNumber(offer.discountPercent)}%
          </div>
        )}

        {/* صورة العرض */}
        <div className="h-32 bg-gradient-to-br from-[#8B1538]/10 to-[#8B1538]/5 relative overflow-hidden">
          {offer.imageUrl ? (
            <img src={offer.imageUrl} alt={offer.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          ) : offer.facilityLogo ? (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#8B1538]/5 to-[#8B1538]/10">
              <img src={offer.facilityLogo} alt={offer.facilityName} className="w-16 h-16 object-contain" />
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Gift className="w-12 h-12 text-[#8B1538]/30" />
            </div>
          )}
        </div>

        <div className="p-4">
          <h3 className="font-bold text-[#1A1A1A] mb-1 line-clamp-1">{offer.title}</h3>
          
          {/* اسم المنشأة */}
          <p className="text-xs text-[#8B1538] mb-2 flex items-center gap-1">
            <Building2 className="w-3 h-3" />
            {offer.facilityName}
          </p>

          {/* الأسعار */}
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg font-bold text-[#8B1538]">
              {toArabicNumber(parseFloat(offer.discountedPrice || 0))} ر.س
            </span>
            {offer.originalPrice && (
              <span className="text-sm text-[#999] line-through">
                {toArabicNumber(parseFloat(offer.originalPrice))} ر.س
              </span>
            )}
          </div>

          {/* مؤقت الانتهاء */}
          <div className={`flex items-center gap-1 text-xs ${
            isExpiringSoon ? 'text-red-500' : 'text-[#666]'
          }`}>
            <Timer className="w-3.5 h-3.5" />
            <span>
              ينتهي {formatDistanceToNow(validUntil, { locale: ar, addSuffix: false })}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

// مكون بطاقة المنشأة
function FacilityCard({ facility, featured = false }: { facility: any; featured?: boolean }) {
  return (
    <Link href={`/facility/${facility.id}`}>
      <div className={`
        bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer
        ${featured ? 'ring-2 ring-[#8B1538]/20' : ''}
      `}>
        <div className="h-32 bg-gradient-to-br from-[#8B1538]/10 to-[#8B1538]/5 relative overflow-hidden">
          {facility.coverImage ? (
            <img src={facility.coverImage} alt={facility.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Building2 className="w-10 h-10 text-[#8B1538]/30" />
            </div>
          )}
          {featured && (
            <div className="absolute top-2 right-2 bg-[#8B1538] text-white text-xs px-2 py-1 rounded-full">
              ✨ مميز
            </div>
          )}
          {facility.isVerified && (
            <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm rounded-full p-1">
              <BadgeCheck className="w-4 h-4 text-[#8B1538]" />
            </div>
          )}
        </div>
        
        <div className="p-4">
          <h3 className="font-bold text-[#1A1A1A] mb-1">{facility.name}</h3>
          <p className="text-sm text-[#666] line-clamp-1 mb-3">{facility.shortDescription || facility.description}</p>
          
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 text-[#666]">
              <MapPin className="w-3.5 h-3.5" />
              <span>{facility.city}</span>
            </div>
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span className="font-medium text-[#1A1A1A]">
                {typeof facility.rating === 'number' ? facility.rating.toFixed(1) : parseFloat(facility.rating || '0').toFixed(1)}
              </span>
              <span className="text-[#999]">({facility.reviewCount || 0})</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function Home() {
  const { user } = useAuth();
  
  const { data: templates } = trpc.tasks.getTemplates.useQuery();
  const { data: facilities } = trpc.facilities.getAll.useQuery({ limit: 10 });
  const { data: offersData } = trpc.offers.getPublicOffers.useQuery({ limit: 6 });

  const mainTemplates = templates?.slice(0, 6) || [];
  const featuredFacilities = facilities?.facilities?.filter((f: any) => f.isFeatured)?.slice(0, 2) || [];
  const allFacilities = facilities?.facilities?.slice(0, 4) || [];
  const activeOffers = offersData?.offers || [];

  return (
    <div className="min-h-screen bg-[#FAFAFA]" dir="rtl">
      <header className="bg-white sticky top-0 z-50 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            <img src="/logo.png" alt="محفل®" className="h-12 w-auto" />
            {user && <NotificationBell />}
          </div>
        </div>
        
        <div className="px-5 pb-4">
          <div className="flex items-center justify-center gap-6">
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-12 h-12 rounded-full bg-[#8B1538]/10 flex items-center justify-center">
                <HomeIcon className="w-5 h-5 text-[#8B1538]" />
              </div>
              <span className="text-xs text-[#8B1538] font-medium">الرئيسية</span>
            </div>
            
            <Link href="/marketplace">
              <div className="flex flex-col items-center gap-1.5 group">
                <div className="w-12 h-12 rounded-full bg-[#F5F5F5] flex items-center justify-center group-hover:bg-[#8B1538]/10 transition-colors">
                  <ShoppingBag className="w-5 h-5 text-[#666] group-hover:text-[#8B1538]" />
                </div>
                <span className="text-xs text-[#666] group-hover:text-[#8B1538]">السوق</span>
              </div>
            </Link>
            
            <Link href="/plan">
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-14 h-14 rounded-full bg-[#8B1538] flex items-center justify-center shadow-lg shadow-[#8B1538]/30 hover:shadow-[#8B1538]/50 hover:scale-105 transition-all">
                  <Plus className="w-7 h-7 text-white" />
                </div>
                <span className="text-xs text-[#8B1538] font-medium">جديد</span>
              </div>
            </Link>
            
            <Link href="/my-events">
              <div className="flex flex-col items-center gap-1.5 group">
                <div className="w-12 h-12 rounded-full bg-[#F5F5F5] flex items-center justify-center group-hover:bg-[#8B1538]/10 transition-colors">
                  <ListTodo className="w-5 h-5 text-[#666] group-hover:text-[#8B1538]" />
                </div>
                <span className="text-xs text-[#666] group-hover:text-[#8B1538]">مناسباتي</span>
              </div>
            </Link>
            
            <Link href="/dashboard">
              <div className="flex flex-col items-center gap-1.5 group">
                <div className="w-12 h-12 rounded-full bg-[#F5F5F5] flex items-center justify-center group-hover:bg-[#8B1538]/10 transition-colors">
                  <User className="w-5 h-5 text-[#666] group-hover:text-[#8B1538]" />
                </div>
                <span className="text-xs text-[#666] group-hover:text-[#8B1538]">حسابي</span>
              </div>
            </Link>
          </div>
        </div>
      </header>

      <main className="px-5 py-6">
        <div className="text-center mb-8">
          <p className="text-[#999] text-sm mb-2">منصة تنظيم المناسبات</p>
          <h1 className="text-2xl font-bold text-[#1A1A1A] mb-2">
            نظّم مناسبتك <span className="text-[#8B1538]">بكل سهولة</span>
          </h1>
          <p className="text-[#666] text-sm">خطط، نظم، ونفذ مناسباتك الخاصة مع أفضل مقدمي الخدمات</p>
        </div>

        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-[#999]">السوق</p>
              <h2 className="text-lg font-bold text-[#1A1A1A]">مقدمو خدمات مميزون</h2>
            </div>
            <Link href="/marketplace">
              <Button variant="ghost" size="sm" className="text-[#8B1538]">
                عرض الكل <ArrowLeft className="w-4 h-4 mr-1" />
              </Button>
            </Link>
          </div>
          <p className="text-xs text-[#999] mb-3">منشآت موثوقة تقدم خدمات احترافية لمناسباتك</p>
          
          {featuredFacilities.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {featuredFacilities.map((facility: any) => (
                <FacilityCard key={facility.id} facility={facility} featured />
              ))}
            </div>
          ) : allFacilities.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {allFacilities.slice(0, 2).map((facility: any) => (
                <FacilityCard key={facility.id} facility={facility} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-white rounded-2xl">
              <Store className="w-10 h-10 text-[#CCC] mx-auto mb-3" />
              <p className="text-[#666]">لا يوجد مقدمي خدمات حالياً</p>
              <Link href="/vendor/register">
                <Button variant="outline" size="sm" className="mt-2">انضم كمقدم خدمة</Button>
              </Link>
            </div>
          )}
        </section>

        {/* قسم العروض المميزة */}
        {activeOffers.length > 0 && (
          <section className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-[#999]">عروض حصرية</p>
                <h2 className="text-lg font-bold text-[#1A1A1A]">عروض مميزة لا تفوتك</h2>
              </div>
              <Link href="/offers">
                <Button variant="ghost" size="sm" className="text-[#8B1538]">
                  عرض الكل <ArrowLeft className="w-4 h-4 mr-1" />
                </Button>
              </Link>
            </div>
            <p className="text-xs text-[#999] mb-3">استفد من أفضل العروض والخصومات من مقدمي الخدمات</p>
            
            <div className="grid grid-cols-2 gap-3">
              {activeOffers.slice(0, 4).map((offer: any) => (
                <OfferCard key={offer.id} offer={offer} />
              ))}
            </div>
          </section>
        )}

        <section>
          <div className="mb-4">
            <p className="text-xs text-[#999]">ابدأ الآن</p>
            <h2 className="text-lg font-bold text-[#1A1A1A]">اختر نوع مناسبتك</h2>
          </div>
          <p className="text-xs text-[#999] mb-4">اختر نوع المناسبة وسنساعدك في التخطيط لها خطوة بخطوة</p>
          
          <div className="grid grid-cols-3 gap-3">
            {mainTemplates.map((template) => {
              const style = getTemplateStyle(template.name);
              const IconComponent = style.icon;
              return (
                <Link key={template.id} href={`/plan?template=${template.id}`}>
                  <div className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-all text-center">
                    <div className="w-12 h-12 rounded-xl bg-[#8B1538]/10 flex items-center justify-center mx-auto mb-2">
                      <IconComponent className="w-6 h-6 text-[#8B1538]" />
                    </div>
                    <h3 className="font-medium text-[#1A1A1A] text-sm">{template.name}</h3>
                  </div>
                </Link>
              );
            })}
          </div>
          
          <Link href="/plan">
            <div className="mt-4 bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-all text-center border-2 border-dashed border-[#8B1538]/30">
              <div className="w-10 h-10 rounded-full bg-[#8B1538]/10 flex items-center justify-center mx-auto mb-2">
                <Sparkles className="w-5 h-5 text-[#8B1538]" />
              </div>
              <h3 className="font-medium text-[#8B1538]">مناسبة أخرى</h3>
              <p className="text-xs text-[#999] mt-1">أنشئ مناسبتك الخاصة</p>
            </div>
          </Link>
        </section>
      </main>
    </div>
  );
}
