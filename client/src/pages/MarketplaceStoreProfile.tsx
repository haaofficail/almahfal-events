import { useRoute, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  MapPin,
  Phone,
  Mail,
  Globe,
  Clock,
  Star,
  CheckCircle2,
  Sparkles,
  MessageCircle,
  Share2,
  Heart,
  Instagram,
  Twitter,
  ArrowRight,
  Package,
  Tag,
} from "lucide-react";
import { useState } from "react";
import VerifiedBadge from "@/components/VerifiedBadge";

export default function MarketplaceStoreProfile() {
  const [, params] = useRoute("/souq/store/:id");
  const facilityId = params?.id ? parseInt(params.id) : 0;

  const { data: facility, isLoading } = trpc.marketplaceFacilities.getById.useQuery(
    { id: facilityId },
    { enabled: facilityId > 0 }
  );

  const { data: reviews } = trpc.marketplaceFacilities.reviews.useQuery(
    { facilityId, limit: 10 },
    { enabled: facilityId > 0 }
  );

  const [activeTab, setActiveTab] = useState("about");

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50">
        <div className="container py-8">
          <div className="animate-pulse">
            <div className="h-64 bg-gray-200 rounded-lg mb-6" />
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4" />
            <div className="h-4 bg-gray-200 rounded w-2/3" />
          </div>
        </div>
      </div>
    );
  }

  if (!facility) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 flex items-center justify-center">
        <Card className="p-12 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">المنشأة غير موجودة</h2>
          <p className="text-gray-600 mb-6">المنشأة المطلوبة غير متاحة أو تم حذفها</p>
          <Link href="/souq/stores">
            <Button>
              <ArrowRight className="w-4 h-4 ml-2" />
              العودة للمنشآت
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  const gallery = facility.gallery ? JSON.parse(facility.gallery as string) : [];
  const workingHours = facility.workingHours
    ? JSON.parse(facility.workingHours as string)
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50">
      {/* Cover Image */}
      <div className="relative h-80 bg-gradient-to-r from-purple-600 to-violet-600">
        {facility.coverImage ? (
          <img
            src={facility.coverImage}
            alt={facility.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-32 h-32 text-white/30" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        {/* Badges */}
        <div className="absolute top-6 right-6 flex gap-2">
          {facility.isFeatured && (
            <Badge className="bg-amber-500 text-white shadow-lg text-base px-4 py-2">
              <Sparkles className="w-4 h-4 ml-2" />
              مميزة
            </Badge>
          )}
          {facility.isVerified && (
            <Badge className="bg-[var(--souq-primary)] text-white shadow-lg text-base px-4 py-2">
              <CheckCircle2 className="w-4 h-4 ml-2" />
              موثقة
            </Badge>
          )}
        </div>

        {/* Actions */}
        <div className="absolute top-6 left-6 flex gap-2">
          <Button size="icon" variant="secondary" className="rounded-full shadow-lg">
            <Heart className="w-5 h-5" />
          </Button>
          <Button size="icon" variant="secondary" className="rounded-full shadow-lg">
            <Share2 className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="container -mt-20 relative z-10 pb-12">
        {/* Header Card */}
        <Card className="p-8 mb-6 shadow-2xl border-purple-100">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Logo */}
            {facility.logo && (
              <div className="flex-shrink-0">
                <img
                  src={facility.logo}
                  alt={facility.name}
                  className="w-32 h-32 rounded-2xl object-cover border-4 border-white shadow-lg"
                />
              </div>
            )}

            {/* Info */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
                  {facility.name}
                </h1>
                <VerifiedBadge 
                  // @ts-expect-error auto-fix
                  status={facility.legalVerificationStatus as any} 
                  size="lg"
                />
              </div>
              {facility.categoryName && (
                <p className="text-lg text-[var(--souq-primary)] mb-4">{facility.categoryName}</p>
              )}

              {/* Location */}
              {(facility.city || facility.region) && (
                <div className="flex items-center gap-2 text-gray-600 mb-4">
                  <MapPin className="w-5 h-5 text-[var(--souq-primary)]" />
                  <span>
                    {facility.city}
                    {facility.region && `, ${facility.region}`}
                  </span>
                </div>
              )}

              {/* Rating */}
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <Star className="w-6 h-6 fill-amber-400 text-amber-400" />
                  <span className="text-2xl font-bold text-gray-900">
                    {facility.rating || "0.00"}
                  </span>
                  <span className="text-gray-500">
                    ({facility.totalReviews || 0} تقييم)
                  </span>
                </div>
                <div className="text-gray-500">
                  {facility.totalBookings || 0} حجز
                </div>
              </div>

              {/* Contact Buttons */}
              <div className="flex flex-wrap gap-3">
                {facility.whatsapp && (
                  <Button className="bg-green-600 hover:bg-green-700">
                    <MessageCircle className="w-4 h-4 ml-2" />
                    واتساب
                  </Button>
                )}
                {facility.phone && (
                  <Button variant="outline">
                    <Phone className="w-4 h-4 ml-2" />
                    اتصل الآن
                  </Button>
                )}
                <Button className="bg-[var(--souq-primary)] hover:bg-purple-700">
                  احجز الآن
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto">
            <TabsTrigger value="about">نبذة</TabsTrigger>
            <TabsTrigger value="services">
              الخدمات ({facility.services?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="offers">
              العروض ({facility.offers?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="reviews">
              التقييمات ({facility.totalReviews || 0})
            </TabsTrigger>
          </TabsList>

          {/* About Tab */}
          <TabsContent value="about" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">عن المنشأة</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                {facility.description || "لا يوجد وصف متاح"}
              </p>
            </Card>

            {/* Gallery */}
            {gallery.length > 0 && (
              <Card className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">معرض الصور</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {gallery.map((img: string, idx: number) => (
                    <div
                      key={idx}
                      className="aspect-square rounded-lg overflow-hidden bg-gray-100"
                    >
                      <img
                        src={img}
                        alt={`صورة ${idx + 1}`}
                        className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Contact Info */}
            <Card className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">معلومات التواصل</h2>
              <div className="space-y-3">
                {facility.phone && (
                  <div className="flex items-center gap-3 text-gray-700">
                    <Phone className="w-5 h-5 text-[var(--souq-primary)]" />
                    <span>{facility.phone}</span>
                  </div>
                )}
                {facility.email && (
                  <div className="flex items-center gap-3 text-gray-700">
                    <Mail className="w-5 h-5 text-[var(--souq-primary)]" />
                    <span>{facility.email}</span>
                  </div>
                )}
                {facility.website && (
                  <div className="flex items-center gap-3 text-gray-700">
                    <Globe className="w-5 h-5 text-[var(--souq-primary)]" />
                    <a
                      href={facility.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--souq-primary)] hover:underline"
                    >
                      {facility.website}
                    </a>
                  </div>
                )}
                {facility.instagram && (
                  <div className="flex items-center gap-3 text-gray-700">
                    <Instagram className="w-5 h-5 text-[var(--souq-primary)]" />
                    <a
                      href={`https://instagram.com/${facility.instagram}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--souq-primary)] hover:underline"
                    >
                      @{facility.instagram}
                    </a>
                  </div>
                )}
                {facility.twitter && (
                  <div className="flex items-center gap-3 text-gray-700">
                    <Twitter className="w-5 h-5 text-[var(--souq-primary)]" />
                    <a
                      href={`https://twitter.com/${facility.twitter}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--souq-primary)] hover:underline"
                    >
                      @{facility.twitter}
                    </a>
                  </div>
                )}
                {facility.address && (
                  <div className="flex items-center gap-3 text-gray-700">
                    <MapPin className="w-5 h-5 text-[var(--souq-primary)]" />
                    <span>{facility.address}</span>
                  </div>
                )}
              </div>
            </Card>

            {/* Working Hours */}
            {workingHours && (
              <Card className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">ساعات العمل</h2>
                <div className="flex items-center gap-2 text-gray-700">
                  <Clock className="w-5 h-5 text-[var(--souq-primary)]" />
                  <span>متاح على مدار الأسبوع</span>
                </div>
              </Card>
            )}
          </TabsContent>

          {/* Services Tab */}
          <TabsContent value="services">
            {facility.services && facility.services.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {facility.services.map((service: any) => (
                  <Link key={service.id} href={`/souq/services/${service.id}`}>
                    <Card className="group hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer">
                      <div className="p-4">
                        <h3 className="font-bold text-lg text-gray-900 mb-2 group-hover:text-[var(--souq-primary)] transition-colors">
                          {service.title || service.name}
                        </h3>
                        {service.description && (
                          <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                            {service.description}
                          </p>
                        )}
                        <div className="flex items-center justify-between">
                          <Button size="sm" className="bg-[var(--souq-primary)] hover:bg-purple-700">
                            عرض التفاصيل
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">لا توجد خدمات متاحة حالياً</p>
              </Card>
            )}
          </TabsContent>

          {/* Offers Tab */}
          <TabsContent value="offers">
            {facility.offers && facility.offers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {facility.offers.map((offer: any) => (
                  <Link key={offer.id} href={`/souq/offer/${offer.id}`}>
                    <Card className="group hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer border-amber-200">
                      <div className="relative">
                        <Badge className="absolute top-3 right-3 bg-amber-500 text-white shadow-lg">
                          <Tag className="w-3 h-3 ml-1" />
                          عرض خاص
                        </Badge>
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-lg text-gray-900 mb-2 group-hover:text-amber-600 transition-colors">
                          {offer.title}
                        </h3>
                        {offer.description && (
                          <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                            {offer.description}
                          </p>
                        )}
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-sm text-gray-500 line-through ml-2">
                              {offer.originalPrice} ر.س
                            </span>
                            <span className="text-2xl font-bold text-amber-600">
                              {offer.offerPrice} ر.س
                            </span>
                          </div>
                          <Button size="sm" className="bg-amber-500 hover:bg-amber-600">
                            احجز
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <Tag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">لا توجد عروض متاحة حالياً</p>
              </Card>
            )}
          </TabsContent>

          {/* Reviews Tab */}
          <TabsContent value="reviews">
            {reviews && reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <Card key={review.id} className="p-6">
                    <div className="flex items-start gap-4">
                      {review.userAvatar ? (
                        <img
                          src={review.userAvatar}
                          alt={review.userName || "مستخدم"}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-[var(--nasaq-bg-light)] flex items-center justify-center">
                          <span className="text-[var(--souq-primary)] font-semibold">
                            {review.userName?.charAt(0) || "م"}
                          </span>
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-gray-900">
                            {review.userName || "مستخدم"}
                          </h4>
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                            <span className="font-semibold">{review.rating}</span>
                          </div>
                        </div>
                        {review.comment && (
                          <p className="text-gray-700 mb-2">{review.comment}</p>
                        )}
                        <p className="text-sm text-gray-500">
                          {new Date(review.createdAt).toLocaleDateString("ar-SA")}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <Star className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">لا توجد تقييمات بعد</p>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
