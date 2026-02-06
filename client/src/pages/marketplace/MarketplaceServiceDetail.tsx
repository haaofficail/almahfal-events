import { useState } from "react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, MapPin, Star, Phone, Mail, Globe, Calendar, Clock, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";

export default function MarketplaceServiceDetail() {
  const [, params] = useRoute("/facilities/:id");
  const facilityId = params?.id ? parseInt(params.id) : 0;
  const [selectedImage, setSelectedImage] = useState(0);

  const { data: facility, isLoading } = trpc.facilities.getById.useQuery({ facilityId: Number(facilityId) });

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (!facility) {
    return <NotFound />;
  }

  const images = facility.coverImage ? [facility.coverImage] : ["/placeholder.png"];

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href="/marketplace/services">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{facility.name}</h1>
              <div className="flex items-center gap-3 mt-1">
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">{facility.city}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="font-semibold text-gray-900">{facility.rating || "5.0"}</span>
                  <span className="text-sm text-gray-500">(0 تقييم)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Images & Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200">
              <div className="relative h-96 overflow-hidden">
                <img
                  src={images[selectedImage]}
                  alt={facility.name}
                  className="w-full h-full object-cover"
                />
              </div>
              {images.length > 1 && (
                <div className="p-4 flex gap-3 overflow-x-auto">
                  {images.map((img: string, idx: number) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(idx)}
                      className={`flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden border-2 transition-all ${
                        selectedImage === idx ? "border-[var(--mahfal-primary)]" : "border-gray-200"
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Tabs - Description, Services, Reviews */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <Tabs defaultValue="description" dir="rtl">
                <TabsList className="w-full">
                  <TabsTrigger value="description" className="flex-1">الوصف</TabsTrigger>
                  <TabsTrigger value="services" className="flex-1">الخدمات</TabsTrigger>
                  <TabsTrigger value="reviews" className="flex-1">التقييمات</TabsTrigger>
                </TabsList>
                
                <TabsContent value="description" className="mt-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">عن المنشأة</h3>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {facility.description || "لا يوجد وصف متاح"}
                  </p>
                  

                </TabsContent>
                
                <TabsContent value="services" className="mt-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">الخدمات المتاحة</h3>
                  <div className="text-center py-12">
                    <p className="text-gray-600 mb-4">لا توجد خدمات متاحة حالياً</p>
                    <p className="text-sm text-gray-500">يمكنك التواصل مع المنشأة للاستفسار عن الخدمات</p>
                  </div>
                </TabsContent>
                
                <TabsContent value="reviews" className="mt-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">آراء العملاء</h3>
                  <p className="text-gray-600">لا توجد تقييمات بعد</p>
                </TabsContent>
              </Tabs>
            </div>
          </div>

          {/* Right Column - Booking Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 sticky top-24">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">احجز الآن</h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex items-center gap-3 text-gray-700">
                  <MapPin className="w-5 h-5 text-[var(--mahfal-primary)]" />
                  <span>{facility.address || facility.city}</span>
                </div>
                {facility.phone && (
                  <div className="flex items-center gap-3 text-gray-700">
                    <Phone className="w-5 h-5 text-[var(--mahfal-primary)]" />
                    <a href={`tel:${facility.phone}`} className="hover:text-[var(--mahfal-primary)]">{facility.phone}</a>
                  </div>
                )}
                {facility.email && (
                  <div className="flex items-center gap-3 text-gray-700">
                    <Mail className="w-5 h-5 text-[var(--mahfal-primary)]" />
                    <a href={`mailto:${facility.email}`} className="hover:text-[var(--mahfal-primary)]">{facility.email}</a>
                  </div>
                )}
                {facility.website && (
                  <div className="flex items-center gap-3 text-gray-700">
                    <Globe className="w-5 h-5 text-[var(--mahfal-primary)]" />
                    <a href={facility.website} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--mahfal-primary)]">
                      الموقع الإلكتروني
                    </a>
                  </div>
                )}
              </div>

              <div className="border-t border-gray-200 pt-6 space-y-3">
                <Link href={`/booking?facility=${facilityId}`}>
                  <Button className="w-full bg-[var(--mahfal-primary)] hover:bg-[#6d1029] text-white py-6 text-lg">
                    <Calendar className="w-5 h-5 ml-2" />
                    احجز موعد
                  </Button>
                </Link>
                <Button variant="outline" className="w-full py-6 text-lg">
                  <Phone className="w-5 h-5 ml-2" />
                  اتصل الآن
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 animate-pulse">
              <div className="h-96 bg-gray-200"></div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
              <div className="h-8 bg-gray-200 rounded mb-4 w-1/3"></div>
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 animate-pulse">
              <div className="h-8 bg-gray-200 rounded mb-6"></div>
              <div className="space-y-4 mb-6">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
              </div>
              <div className="h-12 bg-gray-200 rounded mb-3"></div>
              <div className="h-12 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">الخدمة غير موجودة</h1>
        <p className="text-gray-600 mb-6">عذراً، لم نتمكن من العثور على الخدمة المطلوبة</p>
        <Link href="/souq">
          <Button>العودة للسوق</Button>
        </Link>
      </div>
    </div>
  );
}
