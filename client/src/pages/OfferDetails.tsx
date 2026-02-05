import { useParams, Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { ArrowRight, Star, MapPin, Calendar, Tag, Share2, Heart, Phone, Mail, ExternalLink, Clock, TrendingUp, Award, Shield, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";
import { toast } from "sonner";
import { BookingDialog } from "@/components/BookingDialog";

export default function OfferDetails() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const [selectedImage, setSelectedImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isBookingDialogOpen, setIsBookingDialogOpen] = useState(false);

  const offerId = parseInt(id || "0");
  const { data: offer, isLoading } = trpc.offers.getById.useQuery({ id: offerId });

  // Dummy data للصور (سيتم استبدالها بصور حقيقية من API)
  const images = [
    offer?.imageUrl || "https://images.unsplash.com/photo-1519167758481-83f29da8c6b6?w=800",
    "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800",
    "https://images.unsplash.com/photo-1478146896981-b80fe463b330?w=800",
    "https://images.unsplash.com/photo-1519741497674-611481863552?w=800",
  ];

  // Dummy data للمميزات
  const features = [
    { icon: CheckCircle2, text: "تكييف مركزي", available: true },
    { icon: CheckCircle2, text: "إضاءة LED احترافية", available: true },
    { icon: CheckCircle2, text: "نظام صوتي متطور", available: true },
    { icon: CheckCircle2, text: "موقف سيارات واسع", available: true },
    { icon: CheckCircle2, text: "خدمة ضيافة", available: true },
    { icon: XCircle, text: "مسبح", available: false },
  ];

  // Dummy data للتقييمات
  const reviews = [
    { id: 1, name: "أحمد محمد", rating: 5, date: "منذ أسبوع", comment: "قاعة رائعة والخدمة ممتازة! ننصح بها بشدة" },
    { id: 2, name: "فاطمة علي", rating: 4, date: "منذ أسبوعين", comment: "جيدة جداً، لكن الموقع بعيد قليلاً" },
    { id: 3, name: "محمد خالد", rating: 5, date: "منذ 3 أسابيع", comment: "تجربة رائعة من البداية للنهاية" },
  ];

  // Dummy data للعروض المشابهة
  const similarOffers = [
    { id: 2, title: "قاعة الأنوار", price: 4500, image: "https://images.unsplash.com/photo-1519167758481-83f29da8c6b6?w=400", rating: 4.7 },
    { id: 3, title: "قاعة الياسمين", price: 5500, image: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=400", rating: 4.9 },
    { id: 4, title: "قاعة الزهور", price: 4000, image: "https://images.unsplash.com/photo-1478146896981-b80fe463b330?w=400", rating: 4.6 },
    { id: 5, title: "قاعة النخيل", price: 6000, image: "https://images.unsplash.com/photo-1519741497674-611481863552?w=400", rating: 4.8 },
  ];

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: offer?.title,
        text: offer?.description,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("تم نسخ الرابط!");
    }
  };

  const handleFavorite = () => {
    setIsFavorite(!isFavorite);
    toast.success(isFavorite ? "تمت الإزالة من المفضلة" : "تمت الإضافة للمفضلة");
  };

  const handleBookNow = () => {
    setIsBookingDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-purple-900 font-medium">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!offer) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50 flex items-center justify-center">
        <Card className="max-w-md mx-auto text-center p-8">
          <AlertCircle className="w-16 h-16 text-purple-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-purple-900 mb-2">العرض غير موجود</h2>
          <p className="text-purple-700 mb-6">عذراً، لم نتمكن من العثور على هذا العرض</p>
          <Button onClick={() => setLocation("/souq")} className="bg-purple-600 hover:bg-purple-700">
            <ArrowRight className="ml-2 h-4 w-4" />
            العودة للسوق
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50">
      {/* Header مع زر الرجوع */}
      <div className="bg-white border-b border-purple-100 sticky top-0 z-40 shadow-sm">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => setLocation("/souq")}
              className="text-purple-900 hover:text-purple-700 hover:bg-purple-50"
            >
              <ArrowRight className="ml-2 h-5 w-5" />
              العودة للسوق
            </Button>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleShare}
                className="text-purple-900 hover:text-purple-700 hover:bg-purple-50"
              >
                <Share2 className="h-5 w-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleFavorite}
                className={`${isFavorite ? "text-red-500" : "text-purple-900"} hover:text-red-500 hover:bg-purple-50`}
              >
                <Heart className={`h-5 w-5 ${isFavorite ? "fill-current" : ""}`} />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* القسم الأيسر: معرض الصور والتفاصيل */}
          <div className="lg:col-span-2 space-y-6">
            {/* معرض الصور */}
            <Card className="overflow-hidden border-purple-100">
              <div className="relative aspect-video bg-purple-100">
                <img
                  src={images[selectedImage]}
                  alt={offer.title}
                  className="w-full h-full object-cover"
                />
                {offer.urgencyColor && (
                  <div className={`absolute top-4 right-4 px-4 py-2 rounded-full text-white font-bold shadow-lg ${
                    offer.urgencyColor === 'red' ? 'bg-red-500' :
                    offer.urgencyColor === 'orange' ? 'bg-orange-500' :
                    offer.urgencyColor === 'yellow' ? 'bg-yellow-500' : 'bg-green-500'
                  }`}>
                    <Clock className="inline-block w-4 h-4 ml-1" />
                    {offer.urgencyMessage}
                  </div>
                )}
              </div>
              <div className="p-4 bg-white">
                <div className="grid grid-cols-4 gap-2">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(idx)}
                      className={`relative aspect-video rounded-lg overflow-hidden border-2 transition-all ${
                        selectedImage === idx ? "border-purple-600 ring-2 ring-purple-200" : "border-purple-100 hover:border-purple-300"
                      }`}
                    >
                      <img src={img} alt={`صورة ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </Card>

            {/* معلومات العرض */}
            <Card className="border-purple-100">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-white border-b border-purple-100">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-2xl font-bold text-purple-900 mb-2">{offer.title}</CardTitle>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1 text-purple-700">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-bold">{offer.facilityRating || "4.8"}</span>
                        <span className="text-purple-600">(120 تقييم)</span>
                      </div>
                      {offer.facilityIsVerified && (
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                          <Shield className="w-3 h-3 ml-1" />
                          موثق
                        </Badge>
                      )}
                      <div className="flex items-center gap-1 text-purple-600">
                        <TrendingUp className="w-4 h-4" />
                        <span>{(offer as any).viewCount || 0} مشاهدة</span>
                      </div>
                    </div>
                  </div>
                  {offer.discountPercent && offer.discountPercent > 0 && (
                    <Badge className="bg-red-500 text-white text-lg px-3 py-1">
                      <Tag className="w-4 h-4 ml-1" />
                      خصم {offer.discountPercent}%
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {/* الوصف */}
                <div>
                  <h3 className="text-lg font-bold text-purple-900 mb-3 flex items-center gap-2">
                    <Award className="w-5 h-5 text-purple-600" />
                    الوصف
                  </h3>
                  <p className="text-purple-800 leading-relaxed">
                    {offer.description || "قاعة فاخرة مجهزة بأحدث التقنيات والمرافق لاستضافة مناسباتكم الخاصة. تتميز بتصميم عصري وأنيق يناسب جميع المناسبات من حفلات الزفاف إلى المؤتمرات والفعاليات الخاصة. نوفر خدمة متكاملة تشمل الإضاءة والصوتيات والضيافة لضمان نجاح مناسبتكم."}
                  </p>
                </div>

                <Separator className="bg-purple-100" />

                {/* المميزات */}
                <div>
                  <h3 className="text-lg font-bold text-purple-900 mb-3 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-purple-600" />
                    المميزات
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {features.map((feature, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center gap-2 p-3 rounded-lg border ${
                          feature.available
                            ? "bg-green-50 border-green-200 text-green-800"
                            : "bg-gray-50 border-gray-200 text-gray-500"
                        }`}
                      >
                        <feature.icon className="w-5 h-5 flex-shrink-0" />
                        <span className="font-medium">{feature.text}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator className="bg-purple-100" />

                {/* الشروط والأحكام */}
                <div>
                  <h3 className="text-lg font-bold text-purple-900 mb-3 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-purple-600" />
                    الشروط والأحكام
                  </h3>
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 space-y-2">
                    <p className="text-purple-800">
                      {offer.terms || "• دفعة مقدمة 30% عند الحجز\n• الإلغاء قبل 7 أيام من الموعد\n• يمنع التدخين داخل القاعة\n• الالتزام بالمواعيد المحددة"}
                    </p>
                  </div>
                </div>

                <Separator className="bg-purple-100" />

                {/* التقييمات */}
                <div>
                  <h3 className="text-lg font-bold text-purple-900 mb-3 flex items-center gap-2">
                    <Star className="w-5 h-5 text-purple-600" />
                    التقييمات ({reviews.length})
                  </h3>
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <div key={review.id} className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-bold text-purple-900">{review.name}</p>
                            <p className="text-sm text-purple-600">{review.date}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: review.rating }).map((_, i) => (
                              <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            ))}
                          </div>
                        </div>
                        <p className="text-purple-800">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* القسم الأيمن: معلومات الحجز والمورد */}
          <div className="space-y-6">
            {/* بطاقة السعر والحجز */}
            <Card className="border-purple-200 sticky top-20">
              <CardHeader className="bg-gradient-to-br from-purple-600 to-purple-700 text-white">
                <div className="space-y-2">
                  {offer.originalPrice && offer.originalPrice > offer.discountedPrice && (
                    <p className="text-purple-200 line-through text-lg">
                      {offer.originalPrice.toLocaleString()} ريال
                    </p>
                  )}
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold">{offer.discountedPrice.toLocaleString()}</span>
                    <span className="text-xl text-purple-200">ريال/اليوم</span>
                  </div>
                  {offer.discountPercent && offer.discountPercent > 0 && (
                    <p className="text-green-300 font-medium">
                      وفر {((offer.originalPrice || 0) - offer.discountedPrice).toLocaleString()} ريال!
                    </p>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2 text-purple-700">
                    <Calendar className="w-4 h-4 text-purple-600" />
                    <span>صالح حتى: {new Date(offer.validUntil).toLocaleDateString("ar-SA")}</span>
                  </div>
                  <div className="flex items-center gap-2 text-purple-700">
                    <MapPin className="w-4 h-4 text-purple-600" />
                    <span>الموقع: الرياض</span>
                  </div>
                </div>
                <Separator className="bg-purple-100" />
                <Button
                  onClick={handleBookNow}
                  className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-bold py-6 text-lg shadow-lg hover:shadow-xl transition-all"
                >
                  احجز الآن
                </Button>
                <p className="text-xs text-center text-purple-600">
                  ✓ حجز فوري • ✓ دفع آمن • ✓ إلغاء مجاني
                </p>
              </CardContent>
            </Card>

            {/* بطاقة المورد */}
            <Card className="border-purple-100">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-white border-b border-purple-100">
                <CardTitle className="text-lg font-bold text-purple-900">معلومات المورد</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                  {offer.facilityLogo ? (
                    <img src={offer.facilityLogo} alt={offer.facilityName} className="w-16 h-16 rounded-full object-cover border-2 border-purple-200" />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold text-xl border-2 border-purple-200">
                      {offer.facilityName?.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1">
                    <p className="font-bold text-purple-900">{offer.facilityName}</p>
                    <div className="flex items-center gap-1 text-sm text-purple-600">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-bold">{offer.facilityRating || "4.9"}</span>
                      <span>(500 تقييم)</span>
                    </div>
                  </div>
                </div>
                <Separator className="bg-purple-100" />
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-start text-purple-900 border-purple-200 hover:bg-purple-50">
                    <Phone className="ml-2 h-4 w-4" />
                    اتصل بالمورد
                  </Button>
                  <Button variant="outline" className="w-full justify-start text-purple-900 border-purple-200 hover:bg-purple-50">
                    <Mail className="ml-2 h-4 w-4" />
                    أرسل رسالة
                  </Button>
                  <Link href={`/souq/facility/${offer.facilityId}`}>
                    <Button variant="outline" className="w-full justify-start text-purple-900 border-purple-200 hover:bg-purple-50">
                      <ExternalLink className="ml-2 h-4 w-4" />
                      عرض الملف الشخصي
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* العروض المشابهة */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-purple-900 mb-6 flex items-center gap-2">
            <Tag className="w-6 h-6 text-purple-600" />
            عروض مشابهة
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {similarOffers.map((similar) => (
              <Link key={similar.id} href={`/souq/offer/${similar.id}`}>
                <Card className="group hover:shadow-xl transition-all duration-300 cursor-pointer border-purple-100 hover:border-purple-300">
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={similar.image}
                      alt={similar.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-bold text-purple-900 mb-2 group-hover:text-purple-700 transition-colors">
                      {similar.title}
                    </h3>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-sm text-purple-600">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-bold">{similar.rating}</span>
                      </div>
                      <p className="text-lg font-bold text-purple-900">
                        {similar.price.toLocaleString()} <span className="text-sm font-normal text-purple-600">ريال</span>
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
      
      {/* Booking Dialog */}
      <BookingDialog
        open={isBookingDialogOpen}
        onOpenChange={setIsBookingDialogOpen}
        offerId={offerId}
        offerTitle={offer.title}
        basePrice={offer.discountedPrice}
        vendorId={offer.userId}
      />
    </div>
  );
}
