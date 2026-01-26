import { Link, useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { 
  Star, MapPin, Phone, Mail, Globe, MessageCircle, 
  Instagram, Twitter, CheckCircle, ArrowRight, Calendar,
  Building2, Users, Award, ChevronLeft, ChevronRight,
  Heart, Share2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function FacilityProfile() {
  const { id } = useParams<{ id: string }>();
  const facilityId = parseInt(id || "0");
  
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
      <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-6">
            <Building2 className="w-8 h-8 text-neutral-400" />
          </div>
          <h1 className="text-2xl font-light text-neutral-900 mb-2">المنشأة غير موجودة</h1>
          <p className="text-neutral-500 mb-6">عذراً، لم نتمكن من العثور على هذه المنشأة</p>
          <Link href="/marketplace">
            <Button className="h-11 px-6 bg-neutral-900 text-white hover:bg-neutral-800 rounded-lg">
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
    <div className="min-h-screen bg-[#FAFAF9]">
      {/* Header Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-neutral-100">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <Link href="/marketplace">
              <button className="flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900 transition-colors">
                <ArrowRight className="w-4 h-4" />
                العودة للسوق
              </button>
            </Link>
            
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="rounded-full hover:bg-neutral-100">
                <Heart className="w-5 h-5 text-neutral-600" />
              </Button>
              <Button variant="ghost" size="icon" className="rounded-full hover:bg-neutral-100">
                <Share2 className="w-5 h-5 text-neutral-600" />
              </Button>
            </div>
          </div>
        </div>
      </header>
      
      <main className="pt-16">
        {/* Hero Section with Cover Image */}
        <section className="relative h-[350px] md:h-[450px] overflow-hidden">
          {allImages.length > 0 ? (
            <>
              <img 
                src={allImages[selectedImage] || "/placeholder-cover.jpg"} 
                alt={facility.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
              
              {/* Gallery Navigation */}
              {allImages.length > 1 && (
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3">
                  <Button 
                    variant="secondary" 
                    size="icon" 
                    className="h-9 w-9 rounded-full bg-white/90 hover:bg-white shadow-lg"
                    onClick={() => setSelectedImage(prev => prev === 0 ? allImages.length - 1 : prev - 1)}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                  <div className="flex gap-1.5">
                    {allImages.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImage(idx)}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === selectedImage ? 'bg-white w-6' : 'bg-white/50 w-1.5'
                        }`}
                      />
                    ))}
                  </div>
                  <Button 
                    variant="secondary" 
                    size="icon" 
                    className="h-9 w-9 rounded-full bg-white/90 hover:bg-white shadow-lg"
                    onClick={() => setSelectedImage(prev => prev === allImages.length - 1 ? 0 : prev + 1)}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-neutral-200 to-neutral-100 flex items-center justify-center">
              <Building2 className="w-20 h-20 text-neutral-300" />
            </div>
          )}
        </section>
        
        {/* Facility Info Card - Overlapping */}
        <section className="container relative -mt-28 z-10 pb-10">
          <div className="bg-white rounded-3xl shadow-xl shadow-neutral-900/5 border border-neutral-100 p-8 md:p-10">
            <div className="flex flex-col md:flex-row gap-8">
              {/* Logo */}
              <div className="flex-shrink-0">
                {facility.logo ? (
                  <img 
                    src={facility.logo} 
                    alt={facility.name}
                    className="w-24 h-24 md:w-28 md:h-28 rounded-2xl object-cover border-4 border-white shadow-lg"
                  />
                ) : (
                  <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl bg-neutral-100 flex items-center justify-center border-4 border-white shadow-lg">
                    <Building2 className="w-10 h-10 text-neutral-400" />
                  </div>
                )}
              </div>
              
              {/* Info */}
              <div className="flex-1">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <h1 className="text-2xl md:text-3xl font-medium text-neutral-900">{facility.name}</h1>
                      {facility.isVerified && (
                        <div className="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center">
                          <CheckCircle className="w-4 h-4 text-blue-500" />
                        </div>
                      )}
                    </div>
                    
                    {facility.shortDescription && (
                      <p className="text-neutral-500 mb-4">{facility.shortDescription}</p>
                    )}
                    
                    <div className="flex items-center gap-4 flex-wrap text-sm">
                      {facility.city && (
                        <span className="flex items-center gap-1.5 text-neutral-500">
                          <MapPin className="w-4 h-4" />
                          {facility.city}
                          {facility.region && `, ${facility.region}`}
                        </span>
                      )}
                      
                      {facility.category && (
                        <span className="px-3 py-1 rounded-full bg-neutral-100 text-neutral-700 text-xs font-medium">
                          {facility.category.nameAr}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {/* Rating */}
                  <div className="text-center">
                    <div className="flex items-center gap-2 justify-center mb-1">
                      <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
                      <span className="text-3xl font-light text-neutral-900">{Number(facility.rating || 0).toFixed(1)}</span>
                    </div>
                    <p className="text-xs text-neutral-500">{facility.totalReviews} تقييم</p>
                  </div>
                </div>
                
                {/* Stats */}
                <div className="flex items-center gap-8 mt-6 pt-6 border-t border-neutral-100">
                  <div className="text-center">
                    <p className="text-2xl font-light text-neutral-900">{facility.services.length}</p>
                    <p className="text-xs text-neutral-500">خدمة</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-2xl font-light text-neutral-900">{facility.totalBookings}</p>
                    <p className="text-xs text-neutral-500">حجز</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-2xl font-light text-neutral-900">{facility.totalReviews}</p>
                    <p className="text-xs text-neutral-500">تقييم</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* Contact Info */}
        <section className="container pb-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {facility.phone && (
              <a href={`tel:${facility.phone}`} className="block group">
                <div className="bg-white rounded-2xl p-5 border border-neutral-100 hover:border-neutral-200 hover:shadow-lg hover:shadow-neutral-900/5 transition-all duration-300">
                  <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center mb-4 group-hover:bg-green-100 transition-colors">
                    <Phone className="w-5 h-5 text-green-600" />
                  </div>
                  <p className="text-xs text-neutral-500 mb-1">اتصال</p>
                  <p className="font-medium text-neutral-900 truncate" dir="ltr">{facility.phone}</p>
                </div>
              </a>
            )}
            
            {facility.whatsapp && (
              <a href={`https://wa.me/${facility.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="block group">
                <div className="bg-white rounded-2xl p-5 border border-neutral-100 hover:border-neutral-200 hover:shadow-lg hover:shadow-neutral-900/5 transition-all duration-300">
                  <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center mb-4 group-hover:bg-green-100 transition-colors">
                    <MessageCircle className="w-5 h-5 text-green-600" />
                  </div>
                  <p className="text-xs text-neutral-500 mb-1">واتساب</p>
                  <p className="font-medium text-neutral-900">تواصل معنا</p>
                </div>
              </a>
            )}
            
            {facility.email && (
              <a href={`mailto:${facility.email}`} className="block group">
                <div className="bg-white rounded-2xl p-5 border border-neutral-100 hover:border-neutral-200 hover:shadow-lg hover:shadow-neutral-900/5 transition-all duration-300">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4 group-hover:bg-blue-100 transition-colors">
                    <Mail className="w-5 h-5 text-blue-600" />
                  </div>
                  <p className="text-xs text-neutral-500 mb-1">البريد</p>
                  <p className="font-medium text-neutral-900 truncate">{facility.email}</p>
                </div>
              </a>
            )}
            
            {facility.website && (
              <a href={facility.website} target="_blank" rel="noopener noreferrer" className="block group">
                <div className="bg-white rounded-2xl p-5 border border-neutral-100 hover:border-neutral-200 hover:shadow-lg hover:shadow-neutral-900/5 transition-all duration-300">
                  <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center mb-4 group-hover:bg-purple-100 transition-colors">
                    <Globe className="w-5 h-5 text-purple-600" />
                  </div>
                  <p className="text-xs text-neutral-500 mb-1">الموقع</p>
                  <p className="font-medium text-neutral-900">زيارة الموقع</p>
                </div>
              </a>
            )}
          </div>
          
          {/* Social Media */}
          {(facility.instagram || facility.twitter) && (
            <div className="flex items-center gap-3 mt-6">
              {facility.instagram && (
                <a 
                  href={`https://instagram.com/${facility.instagram}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm hover:opacity-90 transition-opacity"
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
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-sky-500 text-white text-sm hover:opacity-90 transition-opacity"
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
          <section className="container pb-10">
            <div className="bg-white rounded-2xl p-8 border border-neutral-100">
              <h2 className="text-lg font-medium text-neutral-900 mb-4">عن المنشأة</h2>
              <p className="text-neutral-600 leading-relaxed whitespace-pre-line">
                {facility.description}
              </p>
            </div>
          </section>
        )}
        
        {/* Services */}
        <section className="container pb-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-medium text-neutral-900">الخدمات المقدمة</h2>
            <span className="px-3 py-1 rounded-full bg-neutral-100 text-neutral-700 text-sm">
              {facility.services.length} خدمة
            </span>
          </div>
          
          {facility.services.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {displayedServices.map((service) => (
                  <Link key={service.id} href={`/service/${service.id}`}>
                    <article className="group bg-white rounded-2xl overflow-hidden border border-neutral-100 hover:border-neutral-200 hover:shadow-xl hover:shadow-neutral-900/5 transition-all duration-500 hover:-translate-y-1">
                      <div className="aspect-[4/3] relative overflow-hidden bg-neutral-100">
                        {service.images && service.images[0] ? (
                          <img 
                            src={service.images[0].imageUrl} 
                            alt={service.title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Building2 className="w-10 h-10 text-neutral-300" />
                          </div>
                        )}
                        <div className="absolute top-3 right-3">
                          <span className="px-3 py-1.5 rounded-full bg-white/95 text-neutral-900 text-sm font-medium shadow-sm">
                            {Number(service.pricePerDay).toLocaleString()} ر.س
                          </span>
                        </div>
                      </div>
                      <div className="p-5">
                        <h3 className="font-medium text-neutral-900 mb-1 group-hover:text-neutral-700 transition-colors line-clamp-1">
                          {service.title}
                        </h3>
                        <p className="text-sm text-neutral-500 line-clamp-2 mb-4">
                          {service.description}
                        </p>
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                            <span className="font-medium text-neutral-900">{Number(service.rating || 0).toFixed(1)}</span>
                            <span className="text-neutral-400">({service.totalReviews})</span>
                          </div>
                          <span className="flex items-center gap-1 text-neutral-500">
                            <MapPin className="w-3.5 h-3.5" />
                            {service.city}
                          </span>
                        </div>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
              
              {facility.services.length > 6 && (
                <div className="text-center mt-8">
                  <Button 
                    variant="outline" 
                    onClick={() => setShowAllServices(!showAllServices)}
                    className="h-11 px-6 border-neutral-300 text-neutral-700 hover:bg-neutral-900 hover:text-white hover:border-neutral-900 rounded-lg transition-all duration-300"
                  >
                    {showAllServices ? 'عرض أقل' : `عرض جميع الخدمات (${facility.services.length})`}
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-neutral-100">
              <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-4">
                <Building2 className="w-7 h-7 text-neutral-400" />
              </div>
              <p className="text-neutral-500">لا توجد خدمات متاحة حالياً</p>
            </div>
          )}
        </section>
        
        {/* Reviews */}
        <section className="container pb-20">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-medium text-neutral-900">التقييمات</h2>
            <span className="px-3 py-1 rounded-full bg-neutral-100 text-neutral-700 text-sm">
              {facility.totalReviews} تقييم
            </span>
          </div>
          
          {facility.reviews.length > 0 ? (
            <div className="space-y-4">
              {facility.reviews.map((review) => (
                <div key={review.id} className="bg-white rounded-2xl p-6 border border-neutral-100">
                  <div className="flex items-start gap-4">
                    {review.user.avatar ? (
                      <img 
                        src={review.user.avatar} 
                        alt={review.user.name || 'مستخدم'}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center">
                        <Users className="w-5 h-5 text-neutral-400" />
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <span className="font-medium text-neutral-900">{review.user.name || 'مستخدم'}</span>
                          {review.service && (
                            <span className="text-xs text-neutral-500 mr-2">
                              • {review.service.title}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-4 h-4 ${
                                i < review.rating 
                                  ? 'fill-amber-500 text-amber-500' 
                                  : 'text-neutral-200'
                              }`} 
                            />
                          ))}
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-neutral-600 leading-relaxed">{review.comment}</p>
                      )}
                      <p className="text-xs text-neutral-400 mt-3">
                        {new Date(review.createdAt).toLocaleDateString('ar-SA')}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-neutral-100">
              <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-4">
                <Star className="w-7 h-7 text-neutral-400" />
              </div>
              <p className="text-neutral-500">لا توجد تقييمات بعد</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function FacilityProfileSkeleton() {
  return (
    <div className="min-h-screen bg-[#FAFAF9]">
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-neutral-100">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <div className="h-8 w-24 bg-neutral-100 rounded animate-pulse" />
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 bg-neutral-100 rounded-full animate-pulse" />
              <div className="h-10 w-10 bg-neutral-100 rounded-full animate-pulse" />
            </div>
          </div>
        </div>
      </header>
      
      <main className="pt-16">
        <div className="h-[350px] md:h-[450px] bg-neutral-200 animate-pulse" />
        
        <div className="container relative -mt-28 z-10 pb-10">
          <div className="bg-white rounded-3xl shadow-xl p-8 md:p-10">
            <div className="flex flex-col md:flex-row gap-8">
              <div className="w-24 h-24 md:w-28 md:h-28 bg-neutral-100 rounded-2xl animate-pulse" />
              <div className="flex-1 space-y-4">
                <div className="h-8 w-48 bg-neutral-100 rounded animate-pulse" />
                <div className="h-4 w-full max-w-md bg-neutral-100 rounded animate-pulse" />
                <div className="flex gap-4">
                  <div className="h-6 w-24 bg-neutral-100 rounded animate-pulse" />
                  <div className="h-6 w-20 bg-neutral-100 rounded animate-pulse" />
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="container pb-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-white rounded-2xl animate-pulse" />
            ))}
          </div>
        </div>
        
        <div className="container pb-10">
          <div className="h-6 w-32 bg-neutral-100 rounded animate-pulse mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden">
                <div className="aspect-[4/3] bg-neutral-100 animate-pulse" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-neutral-100 rounded animate-pulse w-3/4" />
                  <div className="h-4 bg-neutral-100 rounded animate-pulse w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
