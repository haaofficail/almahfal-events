import { useParams, Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { 
  Star, MapPin, Phone, Mail, Globe, MessageCircle, 
  Instagram, Twitter, CheckCircle, ArrowRight, Calendar,
  Building2, Users, Award, Clock, ChevronLeft, ChevronRight,
  Heart, Share2, ExternalLink, Bell, Home, Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContactVendorButton } from "@/components/ContactVendorButton";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

// Navigation items
const navItems = [
  { id: 'home', label: 'الرئيسية', icon: Home, href: '/' },
  { id: 'marketplace', label: 'السوق', icon: Building2, href: '/marketplace' },
  { id: 'new', label: 'جديد', icon: null, href: '/plan' },
  { id: 'events', label: 'مناسباتي', icon: Sparkles, href: '/my-events' },
  { id: 'account', label: 'حسابي', icon: Users, href: '/dashboard' },
];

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
      <div className="min-h-screen bg-background flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">المنشأة غير موجودة</h1>
          <p className="text-muted-foreground mb-4">عذراً، لم نتمكن من العثور على هذه المنشأة</p>
          <Link href="/marketplace">
            <Button>
              <ArrowRight className="w-4 h-4 ml-2" />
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
    : facility.services.slice(0, 6);
  
  return (
    <div className="min-h-screen bg-[#FAFAFA]" dir="rtl">
      {/* Header */}
      <header className="bg-white sticky top-0 z-50 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/">
              <img src="/logo.png" alt="محفل®" className="h-12 w-auto" />
            </Link>
            
            {/* Page Title */}
            <h1 className="text-lg font-bold text-[#1A1A1A]">تفاصيل المنشأة</h1>
            
            {/* Actions */}
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="rounded-full bg-[#F5F5F5]">
                <Heart className="w-5 h-5 text-[#666]" />
              </Button>
              <Button variant="ghost" size="icon" className="rounded-full bg-[#F5F5F5]">
                <Share2 className="w-5 h-5 text-[#666]" />
              </Button>
            </div>
          </div>
        </div>
        
        {/* Navigation */}
        <nav className="px-5 pb-4">
          <div className="flex items-center justify-center gap-2">
            {navItems.map((item) => {
              const isActive = item.href === '/marketplace';
              const isNew = item.id === 'new';
              
              if (isNew) {
                return (
                  <Link key={item.id} href={item.href}>
                    <div className="w-12 h-12 rounded-full bg-[#8B1538] flex items-center justify-center shadow-lg mx-2">
                      <span className="text-white text-2xl font-light">+</span>
                    </div>
                  </Link>
                );
              }
              
              const Icon = item.icon;
              return (
                <Link key={item.id} href={item.href}>
                  <div className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all ${
                    isActive 
                      ? 'bg-[#8B1538]/10' 
                      : 'hover:bg-gray-100'
                  }`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      isActive 
                        ? 'bg-[#8B1538] text-white' 
                        : 'bg-[#F5F5F5] text-[#666]'
                    }`}>
                      {Icon && <Icon className="w-5 h-5" />}
                    </div>
                    <span className={`text-xs font-medium ${
                      isActive ? 'text-[#8B1538]' : 'text-[#666]'
                    }`}>
                      {item.label}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </nav>
      </header>
      
      <main>
        {/* Hero Section with Cover Image */}
        <section className="relative h-[300px] md:h-[400px] overflow-hidden">
          {allImages.length > 0 ? (
            <>
              <img 
                src={allImages[selectedImage] || "/placeholder-cover.jpg"} 
                alt={facility.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              
              {/* Gallery Navigation */}
              {allImages.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
                  <Button 
                    variant="secondary" 
                    size="icon" 
                    className="h-8 w-8 rounded-full bg-white/90 hover:bg-white"
                    onClick={() => setSelectedImage(prev => prev === 0 ? allImages.length - 1 : prev - 1)}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                  <div className="flex gap-1">
                    {allImages.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImage(idx)}
                        className={`w-2 h-2 rounded-full transition-all ${
                          idx === selectedImage ? 'bg-white w-4' : 'bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                  <Button 
                    variant="secondary" 
                    size="icon" 
                    className="h-8 w-8 rounded-full bg-white/90 hover:bg-white"
                    onClick={() => setSelectedImage(prev => prev === allImages.length - 1 ? 0 : prev + 1)}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
              <Building2 className="w-24 h-24 text-primary/30" />
            </div>
          )}
        </section>
        
        {/* Facility Info Card - Overlapping */}
        <section className="container relative -mt-24 z-10 pb-8">
          <Card className="border-0 shadow-xl">
            <CardContent className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row gap-6">
                {/* Logo */}
                <div className="flex-shrink-0">
                  {facility.logo ? (
                    <img 
                      src={facility.logo} 
                      alt={facility.name}
                      className="w-24 h-24 md:w-32 md:h-32 rounded-2xl object-cover border-4 border-background shadow-lg"
                    />
                  ) : (
                    <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl bg-primary/10 flex items-center justify-center border-4 border-background shadow-lg">
                      <Building2 className="w-12 h-12 text-primary" />
                    </div>
                  )}
                </div>
                
                {/* Info */}
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h1 className="text-2xl md:text-3xl font-bold">{facility.name}</h1>
                        {facility.isVerified && (
                          <CheckCircle className="w-6 h-6 text-blue-500 fill-blue-500" />
                        )}
                      </div>
                      
                      {facility.shortDescription && (
                        <p className="text-muted-foreground mb-3">{facility.shortDescription}</p>
                      )}
                      
                      <div className="flex items-center gap-4 flex-wrap text-sm">
                        {facility.city && (
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <MapPin className="w-4 h-4" />
                            {facility.city}
                            {facility.region && `, ${facility.region}`}
                          </span>
                        )}
                        
                        {facility.category && (
                          <Badge variant="secondary">{facility.category.nameAr}</Badge>
                        )}
                      </div>
                    </div>
                    
                    {/* Rating */}
                    <div className="text-center bg-primary/5 rounded-xl px-4 py-3">
                      <div className="flex items-center gap-1 justify-center mb-1">
                        <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                        <span className="text-2xl font-bold">{Number(facility.rating || 0).toFixed(1)}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{facility.totalReviews} تقييم</p>
                    </div>
                  </div>
                  
                  {/* Stats */}
                  <div className="flex items-center gap-6 mt-4 pt-4 border-t">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-lg font-bold">{facility.services.length}</p>
                        <p className="text-xs text-muted-foreground">خدمة</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-green-500" />
                      </div>
                      <div>
                        <p className="text-lg font-bold">{facility.totalBookings}</p>
                        <p className="text-xs text-muted-foreground">حجز</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center">
                        <Award className="w-5 h-5 text-amber-500" />
                      </div>
                      <div>
                        <p className="text-lg font-bold">{facility.totalReviews}</p>
                        <p className="text-xs text-muted-foreground">تقييم</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
        
        {/* Contact Info */}
        <section className="container pb-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {facility.phone && (
              <a href={`tel:${facility.phone}`} className="block">
                <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center flex-shrink-0">
                      <Phone className="w-5 h-5 text-green-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">اتصال</p>
                      <p className="font-medium truncate" dir="ltr">{facility.phone}</p>
                    </div>
                  </CardContent>
                </Card>
              </a>
            )}
            
            {facility.whatsapp && (
              <a href={`https://wa.me/${facility.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="block">
                <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-600/10 flex items-center justify-center flex-shrink-0">
                      <MessageCircle className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">واتساب</p>
                      <p className="font-medium">تواصل معنا</p>
                    </div>
                  </CardContent>
                </Card>
              </a>
            )}
            
            {facility.email && (
              <a href={`mailto:${facility.email}`} className="block">
                <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                      <Mail className="w-5 h-5 text-blue-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">البريد</p>
                      <p className="font-medium truncate">{facility.email}</p>
                    </div>
                  </CardContent>
                </Card>
              </a>
            )}
            
            {facility.website && (
              <a href={facility.website} target="_blank" rel="noopener noreferrer" className="block">
                <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                      <Globe className="w-5 h-5 text-purple-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">الموقع</p>
                      <p className="font-medium">زيارة الموقع</p>
                    </div>
                  </CardContent>
                </Card>
              </a>
            )}
            
            {/* زر المراسلة الداخلية */}
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#8B1538]/10 flex items-center justify-center flex-shrink-0">
                  <MessageCircle className="w-5 h-5 text-[#8B1538]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">محادثة</p>
                  <ContactVendorButton
                    vendorId={facilityId}
                    vendorName={facility.name}
                    variant="ghost"
                    size="sm"
                    className="p-0 h-auto font-medium text-[#8B1538] hover:text-[#6B102B] hover:bg-transparent"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Social Media */}
          {(facility.instagram || facility.twitter) && (
            <div className="flex items-center gap-3 mt-4">
              {facility.instagram && (
                <a 
                  href={`https://instagram.com/${facility.instagram}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm hover:opacity-90 transition-opacity"
                >
                  <Instagram className="w-4 h-4" />
                  @{facility.instagram}
                </a>
              )}
              {facility.twitter && (
                <a 
                  href={`https://twitter.com/${facility.twitter}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-sky-500 text-white text-sm hover:opacity-90 transition-opacity"
                >
                  <Twitter className="w-4 h-4" />
                  @{facility.twitter}
                </a>
              )}
            </div>
          )}
        </section>
        
        {/* About */}
        {facility.description && (
          <section className="container pb-8">
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-bold mb-3">عن المنشأة</h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                  {facility.description}
                </p>
              </CardContent>
            </Card>
          </section>
        )}
        
        {/* Services */}
        <section className="container pb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">الخدمات المقدمة</h2>
            <Badge variant="secondary">{facility.services.length} خدمة</Badge>
          </div>
          
          {facility.services.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {displayedServices.map((service) => (
                  <Link key={service.id} href={`/service/${service.id}`}>
                    <Card className="overflow-hidden hover:shadow-lg transition-all cursor-pointer group h-full">
                      <div className="aspect-[4/3] relative overflow-hidden">
                        {service.images && service.images[0] ? (
                          <img 
                            src={service.images[0].imageUrl} 
                            alt={service.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full bg-muted flex items-center justify-center">
                            <Building2 className="w-12 h-12 text-muted-foreground/30" />
                          </div>
                        )}
                        <div className="absolute top-3 right-3">
                          <Badge className="bg-white/90 text-foreground hover:bg-white">
                            {Number(service.pricePerDay).toLocaleString()} ر.س
                          </Badge>
                        </div>
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-bold mb-1 group-hover:text-primary transition-colors line-clamp-1">
                          {service.title}
                        </h3>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                          {service.description}
                        </p>
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                            <span>{Number(service.rating || 0).toFixed(1)}</span>
                            <span className="text-muted-foreground">({service.totalReviews})</span>
                          </div>
                          <span className="text-muted-foreground flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {service.city}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
              
              {facility.services.length > 6 && (
                <div className="text-center mt-6">
                  <Button 
                    variant="outline" 
                    onClick={() => setShowAllServices(!showAllServices)}
                  >
                    {showAllServices ? 'عرض أقل' : `عرض جميع الخدمات (${facility.services.length})`}
                  </Button>
                </div>
              )}
            </>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Building2 className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground">لا توجد خدمات متاحة حالياً</p>
              </CardContent>
            </Card>
          )}
        </section>
        
        {/* Reviews */}
        <section className="container pb-16">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">التقييمات</h2>
            <Badge variant="secondary">{facility.totalReviews} تقييم</Badge>
          </div>
          
          {facility.reviews.length > 0 ? (
            <div className="space-y-4">
              {facility.reviews.map((review) => (
                <Card key={review.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      {review.user.avatar ? (
                        <img 
                          src={review.user.avatar} 
                          alt={review.user.name || 'مستخدم'}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Users className="w-5 h-5 text-primary" />
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <div>
                            <span className="font-medium">{review.user.name || 'مستخدم'}</span>
                            {review.service && (
                              <span className="text-xs text-muted-foreground mr-2">
                                • {review.service.title}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i} 
                                className={`w-4 h-4 ${
                                  i < review.rating 
                                    ? 'fill-amber-400 text-amber-400' 
                                    : 'text-muted-foreground/30'
                                }`} 
                              />
                            ))}
                          </div>
                        </div>
                        {review.comment && (
                          <p className="text-sm text-muted-foreground">{review.comment}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-2">
                          {new Date(review.createdAt).toLocaleDateString('ar-SA')}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Star className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground">لا توجد تقييمات بعد</p>
              </CardContent>
            </Card>
          )}
        </section>
      </main>
    </div>
  );
}

function FacilityProfileSkeleton() {
  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border/30">
        <div className="container">
          <div className="flex items-center justify-between h-14">
            <Skeleton className="h-8 w-24" />
            <div className="flex items-center gap-2">
              <Skeleton className="h-10 w-10 rounded-full" />
              <Skeleton className="h-10 w-10 rounded-full" />
            </div>
          </div>
        </div>
      </header>
      
      <main>
        <Skeleton className="h-[300px] md:h-[400px] w-full" />
        
        <div className="container relative -mt-24 z-10 pb-8">
          <Card className="border-0 shadow-xl">
            <CardContent className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row gap-6">
                <Skeleton className="w-24 h-24 md:w-32 md:h-32 rounded-2xl" />
                <div className="flex-1 space-y-4">
                  <Skeleton className="h-8 w-48" />
                  <Skeleton className="h-4 w-full max-w-md" />
                  <div className="flex gap-4">
                    <Skeleton className="h-6 w-24" />
                    <Skeleton className="h-6 w-20" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div className="container pb-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-lg" />
            ))}
          </div>
        </div>
        
        <div className="container pb-8">
          <Skeleton className="h-6 w-32 mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-lg" />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
