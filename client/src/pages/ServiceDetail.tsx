import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Separator } from "@/components/ui/separator";
import { trpc } from "@/lib/trpc";
import { 
  Star, MapPin, Phone, Mail, Calendar, 
  Users, CheckCircle, ArrowRight, Clock
} from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "wouter";
import { MapView } from "@/components/Map";
import { getLoginUrl } from "@/const";

export default function ServiceDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [selectedImage, setSelectedImage] = useState(0);

  const { data: service, isLoading } = trpc.services.getById.useQuery(
    { id: Number(id) },
    { enabled: !!id }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto" />
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-lg text-muted-foreground">الخدمة غير موجودة</p>
            <Link href="/services">
              <Button className="mt-4">العودة للخدمات</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const features = service.features ? JSON.parse(service.features) : [];
  const images = service.images && service.images.length > 0 
    ? service.images 
    : [{ id: 0, imageUrl: '', isPrimary: true, displayOrder: 0 }]; // Placeholder

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-saudi">
        <div className="container py-4">
          <Link href="/services">
            <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
              <ArrowRight className="w-4 h-4 ml-2" />
              العودة للخدمات
            </Button>
          </Link>
        </div>
      </header>

      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <Card>
              <CardContent className="p-0">
                <Carousel className="w-full">
                  <CarouselContent>
                    {images.map((img, idx) => (
                      <CarouselItem key={img.id}>
                        <div className="aspect-video bg-muted relative overflow-hidden">
                          {img.imageUrl ? (
                            <img 
                              src={img.imageUrl} 
                              alt={service.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="absolute inset-0 gradient-primary opacity-30 flex items-center justify-center">
                              <p className="text-2xl font-bold text-primary">صورة الخدمة</p>
                            </div>
                          )}
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  {images.length > 1 && (
                    <>
                      <CarouselPrevious className="right-4" />
                      <CarouselNext className="left-4" />
                    </>
                  )}
                </Carousel>
                
                {/* Thumbnails */}
                {images.length > 1 && (
                  <div className="p-4 flex gap-2 overflow-x-auto">
                    {images.map((img, idx) => (
                      <button
                        key={img.id}
                        onClick={() => setSelectedImage(idx)}
                        className={`flex-shrink-0 w-20 h-20 rounded border-2 overflow-hidden ${
                          selectedImage === idx ? 'border-primary' : 'border-border'
                        }`}
                      >
                        {img.imageUrl ? (
                          <img 
                            src={img.imageUrl} 
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-muted" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Service Info */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle className="text-3xl mb-2">{service.title}</CardTitle>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1 text-secondary">
                        <Star className="w-5 h-5 fill-current" />
                        <span className="font-bold text-lg">{service.rating}</span>
                        <span className="text-muted-foreground">({service.totalReviews} تقييم)</span>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        <span>{service.city}</span>
                      </div>
                    </div>
                  </div>
                  
                  {service.isAvailable ? (
                    <div className="bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-bold">
                      متاح للحجز
                    </div>
                  ) : (
                    <div className="bg-destructive/10 text-destructive px-4 py-2 rounded-full text-sm font-bold">
                      غير متاح
                    </div>
                  )}
                </div>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-bold text-lg mb-2">الوصف</h4>
                  <p className="text-muted-foreground leading-relaxed">{service.description}</p>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                  {service.capacity && (
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <Users className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">السعة</p>
                        <p className="font-bold">{service.capacity} شخص</p>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-secondary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">الحجوزات</p>
                      <p className="font-bold">{service.totalBookings} حجز</p>
                    </div>
                  </div>
                </div>

                {features.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="font-bold text-lg mb-3">المميزات</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {features.map((feature: string, idx: number) => (
                          <div key={idx} className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                            <span className="text-sm">{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                <Separator />

                {/* Supplier Info */}
                <div>
                  <h4 className="font-bold text-lg mb-3">معلومات المورّد</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">{service.supplierName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <a href={`tel:${service.supplierPhone}`} className="text-primary hover:underline">
                        {service.supplierPhone}
                      </a>
                    </div>
                    {service.supplierEmail && (
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <a href={`mailto:${service.supplierEmail}`} className="text-primary hover:underline">
                          {service.supplierEmail}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Map */}
            {service.latitude && service.longitude && (
              <Card>
                <CardHeader>
                  <CardTitle>الموقع</CardTitle>
                  <p className="text-sm text-muted-foreground">{service.location}</p>
                </CardHeader>
                <CardContent>
                  <div className="h-96 rounded-lg overflow-hidden">
                    <MapView
                      onMapReady={(map: any) => {
                        const google = (window as any).google;
                        const position = {
                          lat: Number(service.latitude),
                          lng: Number(service.longitude)
                        };
                        
                        new google.maps.Marker({
                          position,
                          map,
                          title: service.title
                        });
                        
                        map.setCenter(position);
                        map.setZoom(15);
                      }}
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Reviews */}
            <Card>
              <CardHeader>
                <CardTitle>التقييمات والمراجعات</CardTitle>
              </CardHeader>
              <CardContent>
                {service.reviews && service.reviews.length > 0 ? (
                  <div className="space-y-4">
                    {service.reviews.map((review) => (
                      <div key={review.id} className="border-b pb-4 last:border-0">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                              <Users className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium text-sm">مستخدم</p>
                              <div className="flex items-center gap-1">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-3 h-3 ${
                                      i < review.rating
                                        ? 'fill-secondary text-secondary'
                                        : 'text-muted'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {new Date(review.createdAt).toLocaleDateString('ar-SA')}
                          </span>
                        </div>
                        {review.comment && (
                          <p className="text-sm text-muted-foreground mb-2">{review.comment}</p>
                        )}
                        {review.response && (
                          <div className="bg-muted p-3 rounded-lg mr-12">
                            <p className="text-sm font-medium mb-1">رد المورّد:</p>
                            <p className="text-sm text-muted-foreground">{review.response}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">لا توجد تقييمات بعد</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardContent className="p-6 space-y-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">السعر</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-primary">{service.pricePerDay}</span>
                    <span className="text-muted-foreground">ر.س / يوم</span>
                  </div>
                  {service.pricePerHour && (
                    <p className="text-sm text-muted-foreground mt-1">
                      أو {service.pricePerHour} ر.س / ساعة
                    </p>
                  )}
                </div>

                {service.deposit && (
                  <div className="bg-muted/50 p-3 rounded-lg">
                    <p className="text-sm">
                      <span className="font-medium">التأمين:</span>{' '}
                      <span className="text-primary font-bold">{service.deposit} ر.س</span>
                    </p>
                  </div>
                )}

                <Separator />

                {user ? (
                  service.isAvailable ? (
                    <Link href={`/booking/${service.id}`}>
                      <Button className="w-full h-12 text-lg" size="lg">
                        <Calendar className="w-5 h-5 ml-2" />
                        احجز الآن
                      </Button>
                    </Link>
                  ) : (
                    <Button className="w-full h-12" size="lg" disabled>
                      غير متاح حالياً
                    </Button>
                  )
                ) : (
                  <a href={getLoginUrl()}>
                    <Button className="w-full h-12 text-lg" size="lg">
                      سجل دخولك للحجز
                    </Button>
                  </a>
                )}

                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary" />
                    <span>تأكيد فوري</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary" />
                    <span>إمكانية الإلغاء</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary" />
                    <span>دفع آمن</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
