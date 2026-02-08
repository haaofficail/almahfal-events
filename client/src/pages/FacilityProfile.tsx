/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة تفاصيل المنشأة - Mobile-First Design
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * تصميم مضغوط للجوال (80% من المستخدمين)
 * مقاسات مريحة تعطي شعور بالسيطرة والإلمام
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { Link, useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { 
  Star, MapPin, Phone, Mail, Globe, MessageCircle, 
  Instagram, Twitter, CheckCircle, ArrowRight, Calendar,
  Building2, Users, ChevronLeft, ChevronRight,
  Heart, Share2, Home, Store, Plus, User, Bell
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContactVendorButton } from "@/components/ContactVendorButton";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

export default function FacilityProfile() {
  const { id } = useParams<{ id: string }>();
  const [location] = useLocation();
  const { user } = useAuth();
  const facilityId = parseInt(id || "0");
  
  // جلب عدد الإشعارات
  const { data: notificationsData } = trpc.notifications.getUnreadCount.useQuery(
    undefined,
    { enabled: !!user }
  );
  const notificationsCount = notificationsData?.count ?? 0;
  
  const { data: facility, isLoading, error } = trpc.facilities.getPublicProfile.useQuery(
    { facilityId },
    { enabled: facilityId > 0 }
  );
  
  const [selectedImage, setSelectedImage] = useState(0);
  const [showAllServices, setShowAllServices] = useState(false);
  
  if (isLoading) {
    return <FacilityProfileSkeleton />;
  }
  
  if (error || !facility) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4" dir="rtl">
        <div className="text-center">
          <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h1 className="text-sm font-bold mb-1">المنشأة غير موجودة</h1>
          <p className="text-[10px] text-gray-500 mb-3">عذراً، لم نتمكن من العثور على هذه المنشأة</p>
          <Link href="/souq">
            <Button size="sm" className="bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-hover)] h-8 text-xs">
              <ArrowRight className="w-3 h-3 ml-1" />
              العودة للسوق
            </Button>
          </Link>
        </div>
      </div>
    );
  }
  
  const gallery = facility.gallery || [];
  const allImages = [facility.coverImage, ...gallery].filter(Boolean);
  
  const displayedServices = showAllServices 
    ? facility.services 
    : facility.services.slice(0, 4);
  
  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header مضغوط */}
      <header className="bg-white sticky top-0 z-50 shadow-sm">
        <div className="h-11 px-3 flex items-center justify-between">
          <Link href="/souq">
            <button className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100">
              <ArrowRight className="w-4 h-4 text-[#333]" />
            </button>
          </Link>
          <h1 className="text-xs font-semibold text-foreground truncate max-w-[200px]">{facility.name}</h1>
          <div className="flex items-center gap-1">
            <button className="w-8 h-8 rounded-full bg-[var(--color-bg-light)] flex items-center justify-center">
              <Heart className="w-4 h-4 text-[#666]" />
            </button>
            <button className="w-8 h-8 rounded-full bg-[var(--color-bg-light)] flex items-center justify-center">
              <Share2 className="w-4 h-4 text-[#666]" />
            </button>
          </div>
        </div>
      </header>
      
      <main className="pb-20">
        {/* Hero Section - مضغوط */}
        <section className="relative h-44 overflow-hidden">
          {allImages.length > 0 ? (
            <>
              <img 
                src={allImages[selectedImage] || "/placeholder-cover.jpg"} 
                alt={facility.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
              
              {/* Gallery Navigation */}
              {allImages.length > 1 && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2">
                  <Button 
                    variant="secondary" 
                    size="icon" 
                    className="h-6 w-6 rounded-full bg-white/90 hover:bg-white"
                    onClick={() => setSelectedImage(prev => prev === 0 ? allImages.length - 1 : prev - 1)}
                  >
                    <ChevronRight className="w-3 h-3" />
                  </Button>
                  <div className="flex gap-1">
                    {allImages.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImage(idx)}
                        className={`w-1.5 h-1.5 rounded-full transition-all ${
                          idx === selectedImage ? 'bg-white w-3' : 'bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                  <Button 
                    variant="secondary" 
                    size="icon" 
                    className="h-6 w-6 rounded-full bg-white/90 hover:bg-white"
                    onClick={() => setSelectedImage(prev => prev === allImages.length - 1 ? 0 : prev + 1)}
                  >
                    <ChevronLeft className="w-3 h-3" />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[var(--mahfal-primary)]/10 to-[var(--mahfal-primary)]/5 flex items-center justify-center">
              <Building2 className="w-16 h-12 text-[var(--mahfal-primary)]/30" />
            </div>
          )}
        </section>
        
        {/* Facility Card - مضغوط */}
        <section className="px-3 -mt-10 relative z-10">
          <div className="bg-white rounded-xl shadow-sm p-3">
            <div className="flex items-start gap-3">
              {/* Logo */}
              {facility.logo && (
                <img 
                  src={facility.logo} 
                  alt={facility.name}
                  className="w-14 h-11 rounded-xl object-cover border-2 border-white shadow-md flex-shrink-0"
                />
              )}
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <h1 className="text-sm font-bold text-foreground truncate">{facility.name}</h1>
                  {facility.isVerified && (
                    <CheckCircle className="w-4 h-4 text-blue-500 fill-blue-500 flex-shrink-0" />
                  )}
                </div>
                
                <p className="text-[10px] text-gray-500 line-clamp-1 mb-1.5">
                  {facility.shortDescription}
                </p>
                
                {facility.city && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] text-gray-500">
                    <MapPin className="w-3 h-3" />
                    {facility.city}
                  </span>
                )}
              </div>
              
              {/* Rating */}
              <div className="text-center bg-amber-50 rounded-lg px-2 py-1.5 flex-shrink-0">
                <div className="flex items-center gap-0.5">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span className="text-sm font-bold text-amber-600">{Number(facility.rating || 0).toFixed(1)}</span>
                </div>
                <p className="text-[9px] text-gray-500">{facility.totalReviews} تقييم</p>
              </div>
            </div>
            
            {/* Stats */}
            <div className="flex items-center justify-around mt-3 pt-3 border-t border-gray-100">
              <div className="text-center">
                <p className="text-sm font-bold text-foreground">{facility.services.length}</p>
                <p className="text-[9px] text-gray-500">خدمة</p>
              </div>
              <div className="w-px h-6 bg-gray-200" />
              <div className="text-center">
                <p className="text-sm font-bold text-foreground">{facility.totalBookings || 0}</p>
                <p className="text-[9px] text-gray-500">حجز</p>
              </div>
              <div className="w-px h-6 bg-gray-200" />
              <div className="text-center">
                <p className="text-sm font-bold text-foreground">{facility.totalReviews}</p>
                <p className="text-[9px] text-gray-500">تقييم</p>
              </div>
            </div>
          </div>
        </section>
        
        {/* Contact Options - مضغوط */}
        <section className="px-3 py-3">
          <div className="grid grid-cols-4 gap-2">
            {facility.phone && (
              <a href={`tel:${facility.phone}`}>
                <div className="bg-white rounded-xl p-2.5 text-center shadow-sm active:scale-95 transition-transform">
                  <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-1">
                    <Phone className="w-4 h-4 text-green-500" />
                  </div>
                  <p className="text-[9px] text-gray-600">اتصال</p>
                </div>
              </a>
            )}
            
            {facility.whatsapp && (
              <a href={`https://wa.me/${facility.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer">
                <div className="bg-white rounded-xl p-2.5 text-center shadow-sm active:scale-95 transition-transform">
                  <div className="w-8 h-8 rounded-full bg-green-600/10 flex items-center justify-center mx-auto mb-1">
                    <MessageCircle className="w-4 h-4 text-green-600" />
                  </div>
                  <p className="text-[9px] text-gray-600">واتساب</p>
                </div>
              </a>
            )}
            
            {facility.email && (
              <a href={`mailto:${facility.email}`}>
                <div className="bg-white rounded-xl p-2.5 text-center shadow-sm active:scale-95 transition-transform">
                  <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-1">
                    <Mail className="w-4 h-4 text-blue-500" />
                  </div>
                  <p className="text-[9px] text-gray-600">البريد</p>
                </div>
              </a>
            )}
            
            <div className="bg-white rounded-xl p-2.5 text-center shadow-sm active:scale-95 transition-transform">
              <div className="w-8 h-8 rounded-full bg-[var(--mahfal-primary)]/10 flex items-center justify-center mx-auto mb-1">
                <MessageCircle className="w-4 h-4 text-[var(--mahfal-primary)]" />
              </div>
              <ContactVendorButton
                vendorId={facilityId}
                vendorName={facility.name}
                variant="ghost"
                size="sm"
                className="p-0 h-auto text-[9px] text-gray-600 hover:bg-transparent"
              />
            </div>
          </div>
          
          {/* Social Media */}
          {(facility.instagram || facility.twitter || facility.website) && (
            <div className="flex items-center gap-2 mt-2">
              {facility.instagram && (
                <a 
                  href={`https://instagram.com/${facility.instagram}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-[10px]"
                >
                  <Instagram className="w-3 h-3" />
                  انستقرام
                </a>
              )}
              {facility.twitter && (
                <a 
                  href={`https://twitter.com/${facility.twitter}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-purple-500 text-white text-[10px]"
                >
                  <Twitter className="w-3 h-3" />
                  تويتر
                </a>
              )}
              {facility.website && (
                <a 
                  href={facility.website} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-gray-700 text-white text-[10px]"
                >
                  <Globe className="w-3 h-3" />
                  الموقع
                </a>
              )}
            </div>
          )}
        </section>
        
        {/* About */}
        {facility.description && (
          <section className="px-3 pb-3">
            <div className="bg-white rounded-xl shadow-sm p-3">
              <h2 className="text-xs font-bold text-foreground mb-2">عن المنشأة</h2>
              <p className="text-[10px] text-gray-600 leading-relaxed whitespace-pre-line">
                {facility.description}
              </p>
            </div>
          </section>
        )}
        
        {/* Services - مضغوط */}
        <section className="px-3 pb-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-bold text-foreground">الخدمات المقدمة</h2>
            <Badge variant="secondary" className="text-[9px] h-5 bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)]">
              {facility.services.length} خدمة
            </Badge>
          </div>
          
          {facility.services.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-2">
                {displayedServices.map((service) => (
                  <Link key={service.id} href={`/service/${service.id}`}>
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden active:scale-[0.98] transition-all">
                      <div className="h-16 relative overflow-hidden">
                        {service.images && service.images[0] ? (
                          <img 
                            src={service.images[0].imageUrl} 
                            alt={service.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-[var(--mahfal-primary)]/10 to-[var(--mahfal-primary)]/5 flex items-center justify-center">
                            <Building2 className="w-8 h-8 text-[var(--mahfal-primary)]/30" />
                          </div>
                        )}
                        <div className="absolute top-1.5 right-1.5">
                          <Badge className="bg-white/90 text-foreground text-[9px] px-1.5 py-0 h-4">
                            {Number(service.pricePerDay).toLocaleString()} ر.س
                          </Badge>
                        </div>
                      </div>
                      <div className="p-2">
                        <h3 className="font-bold text-[10px] text-foreground line-clamp-1 mb-0.5">
                          {service.title}
                        </h3>
                        <div className="flex items-center justify-between text-[9px]">
                          <div className="flex items-center gap-0.5">
                            <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                            <span className="font-medium">{Number(service.rating || 0).toFixed(1)}</span>
                            <span className="text-gray-500">({service.totalReviews})</span>
                          </div>
                          <span className="text-gray-500 flex items-center gap-0.5">
                            <MapPin className="w-2.5 h-2.5" />
                            {service.city}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
              
              {facility.services.length > 4 && (
                <div className="text-center mt-3">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setShowAllServices(!showAllServices)}
                    className="h-8 text-[10px] border-[var(--mahfal-primary)] text-[var(--mahfal-primary)]"
                  >
                    {showAllServices ? 'عرض أقل' : `عرض الكل (${facility.services.length})`}
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="bg-white rounded-xl shadow-sm p-4 text-center">
              <Building2 className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-[10px] text-gray-500">لا توجد خدمات متاحة حالياً</p>
            </div>
          )}
        </section>
        
        {/* Reviews - مضغوط */}
        <section className="px-3 pb-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-bold text-foreground">التقييمات</h2>
            <Badge variant="secondary" className="text-[9px] h-5 bg-amber-100 text-amber-700">
              {facility.totalReviews} تقييم
            </Badge>
          </div>
          
          {facility.reviews.length > 0 ? (
            <div className="space-y-2">
              {facility.reviews.slice(0, 3).map((review) => (
                <div key={review.id} className="bg-white rounded-xl shadow-sm p-3">
                  <div className="flex items-start gap-2">
                    {review.user.avatar ? (
                      <img 
                        src={review.user.avatar} 
                        alt={review.user.name || 'مستخدم'}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
                        <Users className="w-4 h-4 text-[var(--mahfal-primary)]" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-[10px] font-medium">{review.user.name || 'مستخدم'}</span>
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-2.5 h-2.5 ${
                                i < review.rating 
                                  ? 'fill-amber-400 text-amber-400' 
                                  : 'text-gray-200'
                              }`} 
                            />
                          ))}
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-[9px] text-gray-600 line-clamp-2">{review.comment}</p>
                      )}
                      <p className="text-[8px] text-gray-400 mt-1">
                        {new Date(review.createdAt).toLocaleDateString('ar-SA')}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm p-4 text-center">
              <Star className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-[10px] text-gray-500">لا توجد تقييمات بعد</p>
            </div>
          )}
        </section>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200">
        <div className="h-11 flex items-center justify-around px-2">
          <Link href="/">
            <button className="flex flex-col items-center justify-center w-14 h-full gap-0.5 text-[#999]">
              <Home className="w-5 h-5" />
              <span className="text-[10px] font-medium">الرئيسية</span>
            </button>
          </Link>
          <Link href="/souq">
            <button className="flex flex-col items-center justify-center w-14 h-full gap-0.5 text-[var(--mahfal-primary)]">
              <Store className="w-5 h-5" />
              <span className="text-[10px] font-medium">السوق</span>
            </button>
          </Link>
          <Link href="/mahfal/plan">
            <button className="w-12 h-12 -mt-4 rounded-full bg-[var(--mahfal-primary)] flex items-center justify-center shadow-lg active:scale-95 transition-transform">
              <Plus className="w-6 h-6 text-white" />
            </button>
          </Link>
          <Link href="/mahfal/events">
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

function FacilityProfileSkeleton() {
  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <header className="bg-white sticky top-0 z-50 shadow-sm">
        <div className="h-11 px-3 flex items-center justify-between">
          <Skeleton className="w-8 h-8 rounded-full" />
          <Skeleton className="w-32 h-4" />
          <div className="flex gap-1">
            <Skeleton className="w-8 h-8 rounded-full" />
            <Skeleton className="w-8 h-8 rounded-full" />
          </div>
        </div>
      </header>
      
      <Skeleton className="h-44 w-full" />
      
      <div className="px-3 -mt-10 relative z-10">
        <div className="bg-white rounded-xl shadow-sm p-3">
          <div className="flex items-start gap-3">
            <Skeleton className="w-14 h-11 rounded-xl" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-16" />
            </div>
            <Skeleton className="w-12 h-12 rounded-lg" />
          </div>
        </div>
      </div>
      
      <div className="px-3 py-3">
        <div className="grid grid-cols-4 gap-2">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
