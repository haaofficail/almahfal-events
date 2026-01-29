/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * الصفحة الرئيسية - Mobile-First Design
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * تصميم مضغوط للجوال (80% من المستخدمين)
 * مقاسات مريحة تعطي شعور بالسيطرة والإلمام
 * ═══════════════════════════════════════════════════════════════════════════════
 */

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

// مكون جرس الإشعارات - مضغوط
function NotificationBell() {
  const { data: unreadCount } = trpc.notifications.getUnreadCount.useQuery();
  const count = unreadCount?.count || 0;
  
  return (
    <Link href="/notifications">
      <div className="relative">
        <div className="w-8 h-8 rounded-full bg-[#F5F5F5] flex items-center justify-center">
          <Bell className="w-4 h-4 text-[#666]" />
        </div>
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 bg-[#8B1538] rounded-full text-white text-[10px] flex items-center justify-center font-bold">
            {toArabicNumber(count > 99 ? 99 : count)}{count > 99 ? '+' : ''}
          </span>
        )}
      </div>
    </Link>
  );
}

// مكون بطاقة العرض - مضغوط
function OfferCard({ offer }: { offer: any }) {
  const validUntil = new Date(offer.validUntil);
  const now = new Date();
  const daysLeft = Math.ceil((validUntil.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  const isExpiringSoon = daysLeft <= 3;

  return (
    <Link href={`/offer/${offer.id}`}>
      <div className="bg-white rounded-xl overflow-hidden shadow-sm active:scale-[0.98] transition-all cursor-pointer group relative">
        {/* شارة الخصم */}
        {offer.discountPercent && (
          <div className="absolute top-2 right-2 z-10 bg-[#8B1538] text-white px-1.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-0.5">
            <Percent className="w-2.5 h-2.5" />
            {toArabicNumber(offer.discountPercent)}%
          </div>
        )}

        {/* صورة العرض - مضغوطة */}
        <div className="h-20 bg-gradient-to-br from-[#8B1538]/10 to-[#8B1538]/5 relative overflow-hidden">
          {offer.imageUrl ? (
            <img src={offer.imageUrl} alt={offer.title} className="w-full h-full object-cover" />
          ) : offer.facilityLogo ? (
            <div className="w-full h-full flex items-center justify-center">
              <img src={offer.facilityLogo} alt={offer.facilityName} className="w-10 h-10 object-contain" />
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Gift className="w-8 h-8 text-[#8B1538]/30" />
            </div>
          )}
        </div>

        <div className="p-2.5">
          <h3 className="font-bold text-[#1A1A1A] text-xs mb-0.5 line-clamp-1">{offer.title}</h3>
          
          {/* اسم المنشأة */}
          <p className="text-[10px] text-[#8B1538] mb-1.5 flex items-center gap-0.5">
            <Building2 className="w-2.5 h-2.5" />
            {offer.facilityName}
          </p>

          {/* الأسعار */}
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-sm font-bold text-[#8B1538]">
              {toArabicNumber(parseFloat(offer.discountedPrice || 0))} ر.س
            </span>
            {offer.originalPrice && (
              <span className="text-[10px] text-[#999] line-through">
                {toArabicNumber(parseFloat(offer.originalPrice))}
              </span>
            )}
          </div>

          {/* مؤقت الانتهاء */}
          <div className={`flex items-center gap-0.5 text-[10px] ${
            isExpiringSoon ? 'text-red-500' : 'text-[#666]'
          }`}>
            <Timer className="w-2.5 h-2.5" />
            <span>ينتهي {formatDistanceToNow(validUntil, { locale: ar, addSuffix: false })}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

// مكون بطاقة المنشأة - مضغوط
function FacilityCard({ facility, featured = false }: { facility: any; featured?: boolean }) {
  return (
    <Link href={`/facility/${facility.id}`}>
      <div className={`
        bg-white rounded-xl overflow-hidden shadow-sm active:scale-[0.98] transition-all cursor-pointer
        ${featured ? 'ring-1 ring-[#8B1538]/20' : ''}
      `}>
        <div className="h-20 bg-gradient-to-br from-[#8B1538]/10 to-[#8B1538]/5 relative overflow-hidden">
          {facility.coverImage ? (
            <img src={facility.coverImage} alt={facility.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Building2 className="w-8 h-8 text-[#8B1538]/30" />
            </div>
          )}
          {featured && (
            <div className="absolute top-1.5 right-1.5 bg-[#8B1538] text-white text-[9px] px-1.5 py-0.5 rounded-full">
              مميز
            </div>
          )}
          {facility.isVerified && (
            <div className="absolute top-1.5 left-1.5 bg-white/90 backdrop-blur-sm rounded-full p-0.5">
              <BadgeCheck className="w-3 h-3 text-[#8B1538]" />
            </div>
          )}
        </div>
        
        <div className="p-2.5">
          <h3 className="font-bold text-[#1A1A1A] text-xs mb-0.5 line-clamp-1">{facility.name}</h3>
          <p className="text-[10px] text-[#666] line-clamp-1 mb-2">{facility.shortDescription || facility.description}</p>
          
          <div className="flex items-center justify-between text-[10px]">
            <div className="flex items-center gap-0.5 text-[#666]">
              <MapPin className="w-2.5 h-2.5" />
              <span>{facility.city}</span>
            </div>
            <div className="flex items-center gap-0.5">
              <Star className="w-2.5 h-2.5 text-amber-500 fill-amber-500" />
              <span className="font-medium text-[#1A1A1A]">
                {typeof facility.rating === 'number' ? facility.rating.toFixed(1) : parseFloat(facility.rating || '0').toFixed(1)}
              </span>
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
      {/* Header مضغوط للجوال */}
      <header className="bg-white sticky top-0 z-50 shadow-sm">
        <div className="h-11 px-3 flex items-center justify-between">
          {/* الشعار */}
          <Link href="/">
            <img src="/logo.png" alt="محفل®" className="h-6 w-auto" />
          </Link>
          
          {/* الأزرار */}
          <div className="flex items-center gap-1">
            <NotificationBell />
            <Link href={user ? "/dashboard" : "/login"}>
              <div className="w-8 h-8 rounded-full bg-[#F5F5F5] flex items-center justify-center">
                <User className="w-4 h-4 text-[#666]" />
              </div>
            </Link>
          </div>
        </div>
      </header>

      <main className="px-3 py-4 pb-20">
        {/* Hero مضغوط */}
        <div className="text-center mb-5">
          <p className="text-[#999] text-[10px] mb-1">منصة تنظيم المناسبات</p>
          <h1 className="text-base font-bold text-[#1A1A1A] mb-1">
            نظّم مناسبتك <span className="text-[#8B1538]">بكل سهولة</span>
          </h1>
          <p className="text-[#666] text-[10px]">خطط، نظم، ونفذ مناسباتك مع أفضل مقدمي الخدمات</p>
        </div>

        {/* قسم مقدمي الخدمات */}
        <section className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-[9px] text-[#999]">السوق</p>
              <h2 className="text-sm font-bold text-[#1A1A1A]">مقدمو خدمات مميزون</h2>
            </div>
            <Link href="/marketplace">
              <Button variant="ghost" size="sm" className="text-[#8B1538] h-7 text-[10px] px-2">
                عرض الكل <ArrowLeft className="w-3 h-3 mr-0.5" />
              </Button>
            </Link>
          </div>
          
          {featuredFacilities.length > 0 ? (
            <div className="grid grid-cols-2 gap-2">
              {featuredFacilities.map((facility: any) => (
                <FacilityCard key={facility.id} facility={facility} featured />
              ))}
            </div>
          ) : allFacilities.length > 0 ? (
            <div className="grid grid-cols-2 gap-2">
              {allFacilities.slice(0, 2).map((facility: any) => (
                <FacilityCard key={facility.id} facility={facility} />
              ))}
            </div>
          ) : (
            <div className="text-center py-6 bg-white rounded-xl">
              <Store className="w-8 h-8 text-[#CCC] mx-auto mb-2" />
              <p className="text-[#666] text-xs">لا يوجد مقدمي خدمات حالياً</p>
            </div>
          )}
        </section>

        {/* قسم العروض */}
        {activeOffers.length > 0 && (
          <section className="mb-5">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-[9px] text-[#999]">عروض حصرية</p>
                <h2 className="text-sm font-bold text-[#1A1A1A]">عروض مميزة</h2>
              </div>
              <Link href="/offers">
                <Button variant="ghost" size="sm" className="text-[#8B1538] h-7 text-[10px] px-2">
                  عرض الكل <ArrowLeft className="w-3 h-3 mr-0.5" />
                </Button>
              </Link>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              {activeOffers.slice(0, 4).map((offer: any) => (
                <OfferCard key={offer.id} offer={offer} />
              ))}
            </div>
          </section>
        )}

        {/* قسم أنواع المناسبات */}
        <section>
          <div className="mb-2">
            <p className="text-[9px] text-[#999]">ابدأ الآن</p>
            <h2 className="text-sm font-bold text-[#1A1A1A]">اختر نوع مناسبتك</h2>
          </div>
          
          <div className="grid grid-cols-3 gap-2">
            {mainTemplates.map((template) => {
              const style = getTemplateStyle(template.name);
              const IconComponent = style.icon;
              return (
                <Link key={template.id} href={`/plan?template=${template.id}`}>
                  <div className="bg-white rounded-xl p-3 shadow-sm active:scale-[0.98] transition-all text-center">
                    <div className="w-9 h-9 rounded-lg bg-[#8B1538]/10 flex items-center justify-center mx-auto mb-1.5">
                      <IconComponent className="w-4 h-4 text-[#8B1538]" />
                    </div>
                    <h3 className="font-medium text-[#1A1A1A] text-[10px]">{template.name}</h3>
                  </div>
                </Link>
              );
            })}
          </div>
          
          <Link href="/plan">
            <div className="mt-2 bg-white rounded-xl p-3 shadow-sm active:scale-[0.98] transition-all text-center border border-dashed border-[#8B1538]/30">
              <div className="w-8 h-8 rounded-full bg-[#8B1538]/10 flex items-center justify-center mx-auto mb-1">
                <Sparkles className="w-4 h-4 text-[#8B1538]" />
              </div>
              <h3 className="font-medium text-[#8B1538] text-xs">مناسبة أخرى</h3>
            </div>
          </Link>
        </section>
      </main>

      {/* Bottom Navigation - شريط التنقل السفلي */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200">
        <div className="h-14 flex items-center justify-around px-2">
          <Link href="/">
            <button className="flex flex-col items-center justify-center w-14 h-full gap-0.5 text-[#8B1538]">
              <HomeIcon className="w-5 h-5" />
              <span className="text-[10px] font-medium">الرئيسية</span>
            </button>
          </Link>
          <Link href="/marketplace">
            <button className="flex flex-col items-center justify-center w-14 h-full gap-0.5 text-[#999]">
              <Store className="w-5 h-5" />
              <span className="text-[10px] font-medium">السوق</span>
            </button>
          </Link>
          <Link href="/plan">
            <button className="w-12 h-12 -mt-4 rounded-full bg-[#8B1538] flex items-center justify-center shadow-lg active:scale-95 transition-transform">
              <Plus className="w-6 h-6 text-white" />
            </button>
          </Link>
          <Link href="/my-events">
            <button className="flex flex-col items-center justify-center w-14 h-full gap-0.5 text-[#999]">
              <Calendar className="w-5 h-5" />
              <span className="text-[10px] font-medium">مناسباتي</span>
            </button>
          </Link>
          <Link href={user ? "/dashboard" : "/login"}>
            <button className="flex flex-col items-center justify-center w-14 h-full gap-0.5 text-[#999]">
              <User className="w-5 h-5" />
              <span className="text-[10px] font-medium">حسابي</span>
            </button>
          </Link>
        </div>
      </nav>
    </div>
  );
}
