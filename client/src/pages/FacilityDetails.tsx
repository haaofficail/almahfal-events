import { useParams, Link, useLocation } from "wouter";
import { useState } from "react";
import { 
  Star, MapPin, Clock, Phone, Mail, Globe, Award, ArrowLeft, 
  ChevronLeft, ChevronRight, X, Heart, Share2, Building2, 
  Calendar, DollarSign, Users, CheckCircle, AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { useToast } from "@/hooks/use-toast";

export default function FacilityDetails() {
  const { id } = useParams() as { id: string };
  const [, navigate] = useLocation();
  const { toast } = useToast();
  
  // حالة معرض الصور
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  
  // حالة المفضلة
  const [isFavorite, setIsFavorite] = useState(false);

  // جلب بيانات المنشأة
  const { data: facility, isLoading } = trpc.facilities.getById.useQuery(
    { facilityId: parseInt(id || "0") },
    { enabled: !!id }
  );

  // جلب المنشآت المشابهة
  const { data: similarFacilities } = trpc.facilities.getFeatured.useQuery({ limit: 4 });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!facility) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">المنشأة غير موجودة</h2>
          <p className="text-gray-600 mb-6">عذراً، لم نتمكن من العثور على المنشأة المطلوبة</p>
          <Link href="/souq">
            <Button className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white">
              <ArrowLeft className="w-4 h-4 ml-2" />
              العودة للسوق
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const images = (facility as any).images || ["/placeholder-facility.jpg"];

  const handlePrevImage = () => {
    setSelectedImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setSelectedImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleToggleFavorite = () => {
    setIsFavorite(!isFavorite);
    toast({
      title: isFavorite ? "تمت الإزالة من المفضلة" : "تمت الإضافة للمفضلة",
      description: isFavorite ? "تم إزالة المنشأة من قائمة المفضلة" : "تم إضافة المنشأة لقائمة المفضلة",
    });
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: facility.name,
        text: facility.description || "",
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "تم النسخ",
        description: "تم نسخ رابط المنشأة للحافظة",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50" dir="rtl">
      {/* Sticky Header مع زر الحجز */}
      <div className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-purple-100 shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/marketplace")}
                className="text-[var(--nasaq-primary)] hover:bg-purple-50"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{facility.name}</h1>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-bold">{facility.rating || "5.0"}</span>
                  <span>({(facility as any).reviewCount || "0"} تقييم)</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={handleToggleFavorite}
                className={`border-2 ${isFavorite ? "border-red-500 bg-red-50" : "border-purple-200"}`}
              >
                <Heart className={`w-5 h-5 ${isFavorite ? "fill-red-500 text-red-500" : "text-[var(--nasaq-primary)]"}`} />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={handleShare}
                className="border-2 border-purple-200 text-[var(--nasaq-primary)] hover:bg-purple-50"
              >
                <Share2 className="w-5 h-5" />
              </Button>
              <Link href={`/booking/new?facilityId=${facility.id}`}>
                <Button 
                  size="lg"
                  className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white shadow-lg px-8"
                >
                  <Calendar className="w-5 h-5 ml-2" />
                  احجز الآن
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* معرض الصور */}
      <section className="bg-black">
        <div className="container mx-auto px-6 py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 h-[500px]">
            {/* الصورة الرئيسية */}
            <div 
              className="md:col-span-3 relative rounded-2xl overflow-hidden cursor-pointer group"
              onClick={() => setIsLightboxOpen(true)}
            >
              <img
                src={images[selectedImageIndex]}
                alt={facility.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                  <span className="text-lg font-bold">عرض المعرض الكامل</span>
                  <Badge className="bg-white/20 backdrop-blur-sm text-white">
                    {selectedImageIndex + 1} / {images.length}
                  </Badge>
                </div>
              </div>
            </div>

            {/* الصور المصغرة */}
            <div className="hidden md:flex flex-col gap-4">
              {images.slice(0, 4).map((image: string, index: number) => (
                <div
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`relative rounded-xl overflow-hidden cursor-pointer flex-1 ${
                    selectedImageIndex === index ? "ring-4 ring-purple-500" : ""
                  }`}
                >
                  <img
                    src={image}
                    alt={`${facility.name} ${index + 1}`}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                  />
                  {index === 3 && images.length > 4 && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white text-xl font-bold">
                      +{images.length - 4}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {isLightboxOpen && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-4 right-4 text-white hover:bg-white/10"
          >
            <X className="w-6 h-6" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={handlePrevImage}
            className="absolute left-4 text-white hover:bg-white/10"
          >
            <ChevronRight className="w-8 h-8" />
          </Button>
          
          <img
            src={images[selectedImageIndex]}
            alt={facility.name}
            className="max-w-[90vw] max-h-[90vh] object-contain"
          />
          
          <Button
            variant="ghost"
            size="icon"
            onClick={handleNextImage}
            className="absolute right-4 text-white hover:bg-white/10"
          >
            <ChevronLeft className="w-8 h-8" />
          </Button>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-lg">
            {selectedImageIndex + 1} / {images.length}
          </div>
        </div>
      )}

      {/* المحتوى الرئيسي */}
      <div className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* العمود الأيسر - المعلومات الرئيسية */}
          <div className="lg:col-span-2 space-y-8">
            {/* نظرة عامة */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border-2 border-purple-100">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white mb-3">
                    <Award className="w-4 h-4 ml-1" />
                    منشأة مميزة
                  </Badge>
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">{facility.name}</h2>
                  <div className="flex items-center gap-4 text-gray-600">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-5 h-5 text-[var(--nasaq-primary)]" />
                      <span>{facility.address || facility.city || "الرياض"}</span>
                    </div>
                    {(facility as any).capacity && (
                      <div className="flex items-center gap-1">
                        <Users className="w-5 h-5 text-[var(--nasaq-primary)]" />
                        <span>سعة {(facility as any).capacity} شخص</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="prose max-w-none">
                <p className="text-lg text-gray-700 leading-relaxed">
                  {facility.description || "منشأة فاخرة لاستضافة جميع أنواع المناسبات والفعاليات. نوفر أفضل الخدمات والتجهيزات لضمان نجاح مناسبتك."}
                </p>
              </div>
            </div>

            {/* المميزات */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border-2 border-purple-100">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">المميزات والخدمات</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  "مواقف سيارات",
                  "تكييف مركزي",
                  "إضاءة احترافية",
                  "نظام صوتي",
                  "واي فاي مجاني",
                  "مطبخ مجهز",
                  "كاميرات مراقبة",
                  "حراسة أمنية",
                  "مصلى"
                ].map((feature, index) => (
                  <div key={index} className="flex items-center gap-2 text-gray-700">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* ساعات العمل */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border-2 border-purple-100">
              <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Clock className="w-6 h-6 text-[var(--nasaq-primary)]" />
                ساعات العمل
              </h3>
              <div className="space-y-3">
                {[
                  { day: "السبت - الأربعاء", hours: "9:00 ص - 12:00 م" },
                  { day: "الخميس", hours: "9:00 ص - 11:00 م" },
                  { day: "الجمعة", hours: "2:00 م - 12:00 م" }
                ].map((schedule, index) => (
                  <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                    <span className="font-medium text-gray-900">{schedule.day}</span>
                    <span className="text-gray-600">{schedule.hours}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* التقييمات */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border-2 border-purple-100">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">التقييمات والمراجعات</h3>
              
              {/* ملخص التقييمات */}
              <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl p-6 mb-6">
                <div className="flex items-center gap-8">
                  <div className="text-center">
                    <div className="text-5xl font-bold text-[var(--nasaq-primary)] mb-2">
                      {facility.rating || "5.0"}
                    </div>
                    <div className="flex items-center gap-1 mb-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <div className="text-sm text-gray-600">
                      {(facility as any).reviewCount || "0"} تقييم
                    </div>
                  </div>

                  <div className="flex-1 space-y-2">
                    {[5, 4, 3, 2, 1].map((stars) => (
                      <div key={stars} className="flex items-center gap-3">
                        <span className="text-sm text-gray-600 w-8">{stars} ★</span>
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-purple-600 to-violet-600"
                            style={{ width: `${stars === 5 ? 80 : stars === 4 ? 15 : 5}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600 w-12 text-left">
                          {stars === 5 ? "80%" : stars === 4 ? "15%" : "5%"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* عينة من التقييمات */}
              <div className="space-y-4">
                {[
                  {
                    name: "أحمد محمد",
                    rating: 5,
                    date: "منذ أسبوع",
                    comment: "منشأة رائعة وخدمة ممتازة. كل شيء كان منظم ونظيف. أنصح بها بشدة!"
                  },
                  {
                    name: "فاطمة علي",
                    rating: 5,
                    date: "منذ أسبوعين",
                    comment: "تجربة مميزة جداً. الموقع ممتاز والتجهيزات حديثة. شكراً للفريق المحترف."
                  }
                ].map((review, index) => (
                  <div key={index} className="border-b border-gray-100 pb-4 last:border-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="font-bold text-gray-900">{review.name}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex items-center gap-1">
                            {[...Array(review.rating)].map((_, i) => (
                              <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            ))}
                          </div>
                          <span className="text-sm text-gray-500">{review.date}</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-700">{review.comment}</p>
                  </div>
                ))}
              </div>

              <Button 
                variant="outline"
                className="w-full mt-6 border-2 border-purple-200 text-[var(--nasaq-primary)] hover:bg-purple-50"
              >
                عرض جميع التقييمات
              </Button>
            </div>
          </div>

          {/* العمود الأيمن - معلومات الحجز والتواصل */}
          <div className="space-y-6">
            {/* بطاقة الحجز */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-purple-100 sticky top-24">
              <div className="mb-6">
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-3xl font-bold text-[var(--nasaq-primary)]">
                    {(facility as any).price || "500"}
                  </span>
                  <span className="text-gray-600">ريال / اليوم</span>
                </div>
                <p className="text-sm text-gray-500">الأسعار قابلة للتفاوض حسب المناسبة</p>
              </div>

              <Link href={`/booking/new?facilityId=${facility.id}`}>
                <Button 
                  size="lg"
                  className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white shadow-lg mb-4"
                >
                  <Calendar className="w-5 h-5 ml-2" />
                  احجز الآن
                </Button>
              </Link>

              <p className="text-center text-sm text-gray-500 mb-4">
                لن يتم الخصم حتى تأكيد الحجز
              </p>

              <div className="space-y-3 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>إلغاء مجاني حتى 24 ساعة</span>
                </div>
                <div className="flex items-center gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>تأكيد فوري للحجز</span>
                </div>
                <div className="flex items-center gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>دعم فني على مدار الساعة</span>
                </div>
              </div>
            </div>

            {/* معلومات التواصل */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-purple-100">
              <h3 className="text-xl font-bold text-gray-900 mb-4">معلومات التواصل</h3>
              <div className="space-y-4">
                {facility.phone && (
                  <a 
                    href={`tel:${facility.phone}`}
                    className="flex items-center gap-3 text-gray-700 hover:text-[var(--nasaq-primary)] transition-colors"
                  >
                    <div className="w-10 h-10 bg-[var(--nasaq-bg-light)] rounded-lg flex items-center justify-center">
                      <Phone className="w-5 h-5 text-[var(--nasaq-primary)]" />
                    </div>
                    <span>{facility.phone}</span>
                  </a>
                )}
                {facility.email && (
                  <a 
                    href={`mailto:${facility.email}`}
                    className="flex items-center gap-3 text-gray-700 hover:text-[var(--nasaq-primary)] transition-colors"
                  >
                    <div className="w-10 h-10 bg-[var(--nasaq-bg-light)] rounded-lg flex items-center justify-center">
                      <Mail className="w-5 h-5 text-[var(--nasaq-primary)]" />
                    </div>
                    <span>{facility.email}</span>
                  </a>
                )}
                {facility.website && (
                  <a 
                    href={facility.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-gray-700 hover:text-[var(--nasaq-primary)] transition-colors"
                  >
                    <div className="w-10 h-10 bg-[var(--nasaq-bg-light)] rounded-lg flex items-center justify-center">
                      <Globe className="w-5 h-5 text-[var(--nasaq-primary)]" />
                    </div>
                    <span>زيارة الموقع</span>
                  </a>
                )}
              </div>
            </div>

            {/* خريطة الموقع */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-purple-100">
              <h3 className="text-xl font-bold text-gray-900 mb-4">الموقع</h3>
              <div className="aspect-video bg-gray-100 rounded-xl overflow-hidden mb-4">
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <MapPin className="w-12 h-12" />
                </div>
              </div>
              <p className="text-gray-700 mb-3">
                {facility.address || facility.city || "الرياض، المملكة العربية السعودية"}
              </p>
              <Button 
                variant="outline"
                className="w-full border-2 border-purple-200 text-[var(--nasaq-primary)] hover:bg-purple-50"
              >
                <MapPin className="w-4 h-4 ml-2" />
                احصل على الاتجاهات
              </Button>
            </div>
          </div>
        </div>

        {/* منشآت مشابهة */}
        <section className="mt-16">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-violet-600 bg-clip-text text-transparent mb-8">
            منشآت مشابهة
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {similarFacilities?.slice(0, 4).map((similar: any) => (
              <Link key={similar.id} href={`/facility/${similar.id}`}>
                <div className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all border-2 hover:border-purple-500 cursor-pointer">
                  <div className="relative h-48 overflow-hidden bg-gradient-to-br from-purple-100 to-violet-100">
                    {similar.images?.[0] ? (
                      <img
                        src={similar.images[0]}
                        alt={similar.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Building2 className="w-12 h-12 text-purple-300" />
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-gray-900 mb-2 group-hover:text-[var(--nasaq-primary)] transition-colors">
                      {similar.name}
                    </h3>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-bold">{similar.rating || "5.0"}</span>
                      </div>
                      {similar.city && (
                        <div className="flex items-center gap-1 text-gray-600">
                          <MapPin className="w-4 h-4" />
                          <span>{similar.city}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
