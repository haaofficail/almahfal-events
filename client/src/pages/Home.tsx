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
  Tag, Percent, Clock, Timer, Gift, Flame, Trophy,
  TrendingUp, Zap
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

// مكون بطاقة العرض الذكي - مضغوط
function SmartOfferCard({ offer, showCategory = false }: { offer: any; showCategory?: boolean }) {
  const isUrgent = offer.daysUntilExpiry <= 3;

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

        {/* شارة الفئة */}
        {showCategory && offer.category && (
          <div className={`absolute top-2 left-2 z-10 px-1.5 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-0.5 ${
            offer.category === 'ending_soon' ? 'bg-red-500 text-white' :
            offer.category === 'best_value' ? 'bg-amber-500 text-white' :
            'bg-blue-500 text-white'
          }`}>
            {offer.category === 'ending_soon' && <Flame className="w-2.5 h-2.5" />}
            {offer.category === 'best_value' && <Gem className="w-2.5 h-2.5" />}
            {offer.category === 'most_booked' && <Trophy className="w-2.5 h-2.5" />}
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
          
          {/* اسم المنشأة مع التوثيق */}
          <div className="flex items-center gap-1 mb-1.5">
            <p className="text-[10px] text-[#8B1538] flex items-center gap-0.5">
              <Building2 className="w-2.5 h-2.5" />
              {offer.facilityName}
            </p>
            {offer.facilityIsVerified && (
              <BadgeCheck className="w-3 h-3 text-[#8B1538]" />
            )}
          </div>

          {/* التقييم وعدد الحجوزات */}
          <div className="flex items-center gap-2 mb-1.5">
            {offer.facilityRating > 0 && (
              <div className="flex items-center gap-0.5 text-[10px]">
                <Star className="w-2.5 h-2.5 text-amber-500 fill-amber-500" />
                <span className="text-[#666]">{offer.facilityRating.toFixed(1)}</span>
              </div>
            )}
            {offer.facilityTotalBookings > 0 && (
              <div className="flex items-center gap-0.5 text-[10px] text-[#666]">
                <Users className="w-2.5 h-2.5" />
                <span>{toArabicNumber(offer.facilityTotalBookings)} حجز</span>
              </div>
            )}
          </div>

          {/* الأسعار */}
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-sm font-bold text-[#8B1538]">
              {toArabicNumber(offer.discountedPrice)} ر.س
            </span>
            {offer.originalPrice > 0 && (
              <span className="text-[10px] text-[#999] line-through">
                {toArabicNumber(offer.originalPrice)}
              </span>
            )}
          </div>

          {/* مؤقت الانتهاء */}
          <div 
            className="flex items-center gap-0.5 text-[10px]"
            style={{ color: offer.urgencyColor || '#666' }}
          >
            {isUrgent ? <Zap className="w-2.5 h-2.5" /> : <Timer className="w-2.5 h-2.5" />}
            <span>{offer.urgencyMessage}</span>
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

// مكون قسم العروض الذكية
function SmartOffersSection({ title, icon: Icon, offers, color }: { 
  title: string; 
  icon: any; 
  offers: any[];
  color: string;
}) {
  if (!offers || offers.length === 0) return null;

  return (
    <div className="mb-4">
      <div className="flex items-center gap-1.5 mb-2">
        <div className={`w-5 h-5 rounded-full flex items-center justify-center`} style={{ backgroundColor: `${color}20` }}>
          <Icon className="w-3 h-3" style={{ color }} />
        </div>
        <h3 className="text-xs font-bold text-[#1A1A1A]">{title}</h3>
        <span className="text-[10px] text-[#999]">({toArabicNumber(offers.length)})</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {offers.slice(0, 4).map((offer: any) => (
          <SmartOfferCard key={offer.id} offer={offer} />
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  
  const { data: templates } = trpc.tasks.getTemplates.useQuery();
  const { data: facilities } = trpc.facilities.getAll.useQuery({ limit: 10 });
  const { data: smartOffersData } = trpc.offers.getSmartOffers.useQuery();

  const mainTemplates = templates?.slice(0, 6) || [];
  const featuredFacilities = facilities?.facilities?.filter((f: any) => f.isFeatured)?.slice(0, 2) || [];
  const allFacilities = facilities?.facilities?.slice(0, 4) || [];
  
  // العروض الذكية المصنفة
  const endingSoonOffers = smartOffersData?.categories?.endingSoon?.offers || [];
  const bestValueOffers = smartOffersData?.categories?.bestValue?.offers || [];
  const mostBookedOffers = smartOffersData?.categories?.mostBooked?.offers || [];
  const hasSmartOffers = endingSoonOffers.length > 0 || bestValueOffers.length > 0 || mostBookedOffers.length > 0;

  return (
    <div className="bg-[#FAFAFA]" dir="rtl">
      <main className="px-3 py-3 pb-4">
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

        {/* قسم العروض الذكية */}
        {hasSmartOffers && (
          <section className="mb-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-[9px] text-[#999]">عروض مختارة بعناية</p>
                <h2 className="text-sm font-bold text-[#1A1A1A]">عروض حصرية</h2>
              </div>
              <Link href="/offers">
                <Button variant="ghost" size="sm" className="text-[#8B1538] h-7 text-[10px] px-2">
                  عرض الكل <ArrowLeft className="w-3 h-3 mr-0.5" />
                </Button>
              </Link>
            </div>

            {/* العروض التي تنتهي قريباً */}
            {endingSoonOffers.length > 0 && (
              <SmartOffersSection 
                title="تنتهي قريباً" 
                icon={Flame} 
                offers={endingSoonOffers}
                color="#DC2626"
              />
            )}

            {/* أفضل قيمة */}
            {bestValueOffers.length > 0 && (
              <SmartOffersSection 
                title="أفضل قيمة" 
                icon={Gem} 
                offers={bestValueOffers}
                color="#D97706"
              />
            )}

            {/* الأكثر حجزاً */}
            {mostBookedOffers.length > 0 && (
              <SmartOffersSection 
                title="الأكثر حجزاً" 
                icon={TrendingUp} 
                offers={mostBookedOffers}
                color="#2563EB"
              />
            )}

            {/* معايير الاختيار */}
            <div className="mt-3 p-2.5 bg-gradient-to-r from-[#8B1538]/5 to-transparent rounded-lg">
              <p className="text-[9px] text-[#666] flex items-center gap-1">
                <BadgeCheck className="w-3 h-3 text-[#8B1538]" />
                <span>عروض مختارة بمعايير: خصم ≥٢٠٪ • تقييم ≥٤.٠ • مورد موثق</span>
              </p>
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


    </div>
  );
}
