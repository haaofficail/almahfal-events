import { useState } from "react";
import { useParams, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Star, 
  CheckCircle2, 
  Calendar as CalendarIcon,
  MessageCircle,
  Share2,
  ChevronLeft,
  ChevronRight,
  Users,
  Award,
  Shield,
  Heart,
  Tag,
  Percent,
  Image as ImageIcon,
  Grid3X3,
  List
} from "lucide-react";
import { ar } from "date-fns/locale";
import { format } from "date-fns";

export default function VendorPage() {
  const { slug } = useParams<{ slug: string }>();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [activeTab, setActiveTab] = useState("services");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  
  // Form state
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [guestCount, setGuestCount] = useState("");

  // Fetch vendor page data
  const { data, isLoading, error } = trpc.microsite.getPublicPage.useQuery(
    { slug: slug || "" },
    { enabled: !!slug }
  );

  // Check availability
  const { data: availability } = trpc.publicBooking.checkAvailability.useQuery(
    { slug: slug || "", date: selectedDate?.toISOString() || "" },
    { enabled: !!slug && !!selectedDate }
  );

  // Create booking mutation
  const createBooking = trpc.publicBooking.createBooking.useMutation({
    onSuccess: (result) => {
      toast.success("تم إرسال طلب الحجز بنجاح! سنتواصل معك قريباً");
      setBookingDialogOpen(false);
      
      // Reset form
      setCustomerName("");
      setCustomerPhone("");
      setCustomerEmail("");
      setNotes("");
      setGuestCount("");
      setSelectedDate(undefined);
      setSelectedService(null);

      // Open WhatsApp if available
      if (result.whatsappNumber) {
        const message = encodeURIComponent(`مرحباً، قمت بإرسال طلب حجز عبر موقعكم. رقم الطلب: ${result.id}`);
        window.open(`https://wa.me/${result.whatsappNumber.replace(/\D/g, '')}?text=${message}`, '_blank');
      }
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء إرسال الطلب");
    }
  });

  const handleBooking = () => {
    if (!selectedDate || !customerName || !customerPhone) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    createBooking.mutate({
      slug: slug || "",
      source: "link",
      customerName,
      customerPhone,
      customerEmail: customerEmail || undefined,
      serviceId: selectedService || undefined,
      bookingDate: selectedDate.toISOString(),
      notes: notes || undefined
    });
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: data?.microsite.displayName || "صفحة المورد",
          url
        });
      } catch {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(url);
      toast.success("تم نسخ الرابط");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Skeleton className="h-80 w-full" />
        <div className="container py-8">
          <Skeleton className="h-8 w-64 mb-4" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <h2 className="text-xl font-bold mb-2">الصفحة غير موجودة</h2>
            <p className="text-muted-foreground mb-4">
              عذراً، لم نتمكن من العثور على هذه الصفحة
            </p>
            <Link href="/">
              <Button>العودة للرئيسية</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { microsite, facility, services } = data;
  const galleryUrls = (microsite.galleryUrls as string[]) || [];
  const offers = (data as any).offers || [];
  const reviews = (data as any).reviews || [];

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Hero Section with Cover Image */}
      <div className="relative h-72 md:h-96 bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-primary-dark)]">
        {microsite.coverUrl ? (
          <img 
            src={microsite.coverUrl} 
            alt={microsite.displayName || ""} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-primary-dark)]" />
        )}
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/30" />
        
        {/* Top Actions */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
          <Link href="/">
            <Button variant="secondary" size="sm" className="bg-white/90 hover:bg-white">
              <ChevronRight className="h-4 w-4 ml-1" />
              الرئيسية
            </Button>
          </Link>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="icon"
              className="bg-white/90 hover:bg-white"
              onClick={handleShare}
            >
              <Share2 className="h-4 w-4" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              className="bg-white/90 hover:bg-white"
            >
              <Heart className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Profile Card - Overlapping */}
      <div className="container max-w-6xl mx-auto px-4 -mt-24 relative z-10">
        <Card className="overflow-hidden shadow-xl">
          <CardContent className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Logo */}
              <div className="flex-shrink-0 -mt-16 md:-mt-20">
                {microsite.logoUrl ? (
                  <img 
                    src={microsite.logoUrl} 
                    alt={microsite.displayName || ""} 
                    className="w-28 h-28 md:w-36 md:h-36 rounded-2xl object-cover border-4 border-white shadow-lg bg-white"
                  />
                ) : (
                  <div className="w-28 h-28 md:w-36 md:h-36 rounded-2xl bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--color-border-muted)] flex items-center justify-center border-4 border-white shadow-lg">
                    <span className="text-4xl md:text-5xl font-bold text-white">
                      {(microsite.displayName || facility?.name || "م").charAt(0)}
                    </span>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                        {microsite.displayName || facility?.name}
                      </h1>
                      {microsite.isVerified && (
                        <Badge className="bg-blue-500 hover:bg-blue-600">
                          <Shield className="h-3 w-3 ml-1" />
                          موثوق من محفل
                        </Badge>
                      )}
                    </div>
                    <p className="text-gray-600 mt-2 text-lg">
                      {microsite.shortDescription || facility?.shortDescription}
                    </p>
                    
                    {/* Location */}
                    {facility?.city && (
                      <div className="flex items-center gap-2 mt-3 text-gray-500">
                        <MapPin className="h-4 w-4" />
                        <span>{facility.city}</span>
                        {facility.address && <span>- {facility.address}</span>}
                      </div>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-6 bg-gray-50 rounded-xl p-4">
                    {facility?.rating && Number(facility.rating) > 0 && (
                      <div className="text-center">
                        <div className="flex items-center gap-1 justify-center">
                          <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                          <span className="text-2xl font-bold">{facility.rating}</span>
                        </div>
                        <span className="text-xs text-gray-500">{facility.totalReviews} تقييم</span>
                      </div>
                    )}
                    {facility?.totalBookings && facility.totalBookings > 0 && (
                      <div className="text-center border-r pr-6">
                        <div className="flex items-center gap-1 justify-center">
                          <Users className="h-5 w-5 text-[var(--mahfal-primary)]" />
                          <span className="text-2xl font-bold">{facility.totalBookings}+</span>
                        </div>
                        <span className="text-xs text-gray-500">حجز مكتمل</span>
                      </div>
                    )}
                    <div className="text-center border-r pr-6">
                      <div className="flex items-center gap-1 justify-center">
                        <Award className="h-5 w-5 text-green-600" />
                        <span className="text-2xl font-bold">{services.length}</span>
                      </div>
                      <span className="text-xs text-gray-500">خدمة</span>
                    </div>
                  </div>
                </div>

                {/* Contact buttons */}
                <div className="flex flex-wrap gap-3 mt-6">
                  {microsite.whatsappNumber && (
                    <Button
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => window.open(`https://wa.me/${microsite.whatsappNumber?.replace(/\D/g, '')}`, '_blank')}
                    >
                      <MessageCircle className="h-4 w-4 ml-2" />
                      تواصل واتساب
                    </Button>
                  )}
                  {microsite.phoneNumber && (
                    <Button
                      variant="outline"
                      onClick={() => window.open(`tel:${microsite.phoneNumber}`, '_self')}
                    >
                      <Phone className="h-4 w-4 ml-2" />
                      اتصال مباشر
                    </Button>
                  )}
                  {microsite.email && (
                    <Button
                      variant="outline"
                      onClick={() => window.open(`mailto:${microsite.email}`, '_self')}
                    >
                      <Mail className="h-4 w-4 ml-2" />
                      بريد إلكتروني
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="container max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tabs Navigation */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="w-full justify-start bg-white border rounded-lg p-1 h-auto flex-wrap">
                <TabsTrigger value="services" className="data-[state=active]:bg-[var(--mahfal-primary)] data-[state=active]:text-white">
                  الخدمات
                </TabsTrigger>
                <TabsTrigger value="gallery" className="data-[state=active]:bg-[var(--mahfal-primary)] data-[state=active]:text-white">
                  معرض الأعمال
                </TabsTrigger>
                <TabsTrigger value="offers" className="data-[state=active]:bg-[var(--mahfal-primary)] data-[state=active]:text-white">
                  العروض
                </TabsTrigger>
                <TabsTrigger value="reviews" className="data-[state=active]:bg-[var(--mahfal-primary)] data-[state=active]:text-white">
                  التقييمات
                </TabsTrigger>
                <TabsTrigger value="about" className="data-[state=active]:bg-[var(--mahfal-primary)] data-[state=active]:text-white">
                  عن المنشأة
                </TabsTrigger>
              </TabsList>

              {/* Services Tab */}
              <TabsContent value="services" className="mt-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold">الخدمات المتاحة</h2>
                  <div className="flex gap-2">
                    <Button
                      variant={viewMode === "grid" ? "default" : "outline"}
                      size="icon"
                      onClick={() => setViewMode("grid")}
                      className={viewMode === "grid" ? "bg-[var(--mahfal-primary)]" : ""}
                    >
                      <Grid3X3 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={viewMode === "list" ? "default" : "outline"}
                      size="icon"
                      onClick={() => setViewMode("list")}
                      className={viewMode === "list" ? "bg-[var(--mahfal-primary)]" : ""}
                    >
                      <List className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {services.length === 0 ? (
                  <Card className="p-8 text-center">
                    <p className="text-gray-500">لا توجد خدمات متاحة حالياً</p>
                  </Card>
                ) : viewMode === "grid" ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {services.map((service) => (
                      <Card 
                        key={service.id} 
                        className={`cursor-pointer transition-all hover:shadow-lg ${
                          selectedService === service.id 
                            ? 'ring-2 ring-[var(--mahfal-primary)] shadow-lg' 
                            : ''
                        }`}
                        onClick={() => setSelectedService(
                          selectedService === service.id ? null : service.id
                        )}
                      >
                        {(service as any).imageUrl && (
                          <div className="h-40 bg-gray-100">
                            <img 
                              src={(service as any).imageUrl} 
                              alt={service.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-bold text-lg">{service.title}</h3>
                            {selectedService === service.id && (
                              <CheckCircle2 className="h-5 w-5 text-[var(--mahfal-primary)]" />
                            )}
                          </div>
                          <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                            {service.description}
                          </p>
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="text-2xl font-bold text-[var(--mahfal-primary)]">
                                {Number(service.pricePerDay).toLocaleString()}
                              </span>
                              <span className="text-gray-500 text-sm mr-1">ر.س</span>
                            </div>
                            <Badge variant="secondary" className="bg-green-100 text-green-700">
                              متاح للحجز
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {services.map((service) => (
                      <Card 
                        key={service.id} 
                        className={`cursor-pointer transition-all hover:shadow-md ${
                          selectedService === service.id 
                            ? 'ring-2 ring-[var(--mahfal-primary)]' 
                            : ''
                        }`}
                        onClick={() => setSelectedService(
                          selectedService === service.id ? null : service.id
                        )}
                      >
                        <CardContent className="p-4 flex items-center gap-4">
                          {(service as any).imageUrl && (
                            <img 
                              src={(service as any).imageUrl} 
                              alt={service.title}
                              className="w-20 h-20 rounded-lg object-cover"
                            />
                          )}
                          <div className="flex-1">
                            <h3 className="font-bold">{service.title}</h3>
                            <p className="text-gray-600 text-sm line-clamp-1">
                              {service.description}
                            </p>
                          </div>
                          <div className="text-left">
                            <span className="text-xl font-bold text-[var(--mahfal-primary)]">
                              {Number(service.pricePerDay).toLocaleString()}
                            </span>
                            <span className="text-gray-500 text-sm mr-1">ر.س</span>
                          </div>
                          {selectedService === service.id && (
                            <CheckCircle2 className="h-5 w-5 text-[var(--mahfal-primary)]" />
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Gallery Tab */}
              <TabsContent value="gallery" className="mt-6">
                <h2 className="text-xl font-bold mb-4">معرض الأعمال</h2>
                {galleryUrls.length === 0 ? (
                  <Card className="p-8 text-center">
                    <ImageIcon className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500">لا توجد صور في المعرض</p>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {/* Main Image */}
                    <div className="relative rounded-xl overflow-hidden">
                      <img 
                        src={galleryUrls[galleryIndex]} 
                        alt={`صورة ${galleryIndex + 1}`}
                        className="w-full h-80 md:h-[500px] object-cover"
                      />
                      {galleryUrls.length > 1 && (
                        <>
                          <Button
                            variant="secondary"
                            size="icon"
                            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white"
                            onClick={() => setGalleryIndex(i => i === 0 ? galleryUrls.length - 1 : i - 1)}
                          >
                            <ChevronRight className="h-5 w-5" />
                          </Button>
                          <Button
                            variant="secondary"
                            size="icon"
                            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white"
                            onClick={() => setGalleryIndex(i => i === galleryUrls.length - 1 ? 0 : i + 1)}
                          >
                            <ChevronLeft className="h-5 w-5" />
                          </Button>
                          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                            {galleryIndex + 1} / {galleryUrls.length}
                          </div>
                        </>
                      )}
                    </div>
                    {/* Thumbnails */}
                    {galleryUrls.length > 1 && (
                      <div className="flex gap-2 overflow-x-auto pb-2">
                        {galleryUrls.map((url, i) => (
                          <button
                            key={i}
                            className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                              i === galleryIndex ? 'border-[var(--mahfal-primary)]' : 'border-transparent opacity-70 hover:opacity-100'
                            }`}
                            onClick={() => setGalleryIndex(i)}
                          >
                            <img src={url} alt="" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </TabsContent>

              {/* Offers Tab */}
              <TabsContent value="offers" className="mt-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-bold">العروض الخاصة</h2>
                    <p className="text-gray-500 text-sm">استفد من أفضل العروض والخصومات</p>
                  </div>
                  {offers.length > 0 && (
                    <Badge variant="outline" className="border-[var(--mahfal-primary)] text-[var(--mahfal-primary)]">
                      {offers.length} عروض متاحة
                    </Badge>
                  )}
                </div>
                {offers.length === 0 ? (
                  <Card className="p-12 text-center bg-gradient-to-br from-gray-50 to-white">
                    <div className="w-20 h-20 rounded-full bg-[var(--mahfal-primary)]/10 flex items-center justify-center mx-auto mb-4">
                      <Tag className="h-10 w-10 text-[var(--mahfal-primary)]/50" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">لا توجد عروض حالياً</h3>
                    <p className="text-gray-500 text-sm">تابعنا للاطلاع على أحدث العروض والخصومات</p>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {offers.map((offer: any) => {
                      const validUntil = new Date(offer.validUntil);
                      const now = new Date();
                      const daysLeft = Math.ceil((validUntil.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                      const isExpiringSoon = daysLeft <= 3 && daysLeft > 0;
                      const discountPercent = offer.discountPercent || (offer.originalPrice && offer.discountedPrice 
                        ? Math.round((1 - parseFloat(offer.discountedPrice) / parseFloat(offer.originalPrice)) * 100) 
                        : null);
                      
                      return (
                        <Card key={offer.id} className="overflow-hidden border-[var(--mahfal-primary)]/20 hover:shadow-lg transition-shadow group">
                          <div className="h-48 bg-gradient-to-br from-[var(--mahfal-primary)]/10 to-[var(--mahfal-primary)]/5 relative overflow-hidden">
                            {offer.imageUrl ? (
                              <img 
                                src={offer.imageUrl} 
                                alt={offer.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Tag className="h-16 w-16 text-[var(--mahfal-primary)]/30" />
                              </div>
                            )}
                            {/* شارة الخصم */}
                            {discountPercent && (
                              <div className="absolute top-3 right-3 bg-[var(--mahfal-primary)] text-white px-3 py-1.5 rounded-full text-sm font-bold flex items-center gap-1 shadow-lg">
                                <Percent className="h-4 w-4" />
                                {discountPercent}% خصم
                              </div>
                            )}
                            {/* مؤقت الانتهاء */}
                            {daysLeft > 0 && (
                              <div className={`absolute bottom-3 left-3 px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1 ${
                                isExpiringSoon 
                                  ? 'bg-red-500 text-white animate-pulse' 
                                  : 'bg-white/90 text-gray-700'
                              }`}>
                                <Clock className="h-3.5 w-3.5" />
                                {isExpiringSoon ? `ينتهي خلال ${daysLeft} يوم` : `متبقي ${daysLeft} يوم`}
                              </div>
                            )}
                          </div>
                          <CardContent className="p-5">
                            <h3 className="font-bold text-lg mb-2 text-gray-800">{offer.title}</h3>
                            <p className="text-gray-600 text-sm mb-4 line-clamp-2">{offer.description || 'عرض خاص لفترة محدودة'}</p>
                            
                            {/* الأسعار */}
                            <div className="flex items-center gap-3 mb-4">
                              <span className="text-2xl font-bold text-[var(--mahfal-primary)]">
                                {parseFloat(offer.discountedPrice || 0).toLocaleString('ar-SA')} ر.س
                              </span>
                              {offer.originalPrice && (
                                <span className="text-gray-400 line-through text-sm">
                                  {parseFloat(offer.originalPrice).toLocaleString('ar-SA')} ر.س
                                </span>
                              )}
                            </div>
                            
                            {/* الشروط */}
                            {offer.terms && (
                              <p className="text-xs text-gray-500 bg-gray-50 rounded-lg p-2 mb-3">
                                <span className="font-medium">الشروط:</span> {offer.terms}
                              </p>
                            )}
                            
                            {/* زر الحجز */}
                            <Button 
                              className="w-full bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-dark)] text-white"
                              onClick={() => {
                                setSelectedService(null);
                                setBookingDialogOpen(true);
                              }}
                            >
                              احجز الآن
                            </Button>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </TabsContent>

              {/* Reviews Tab */}
              <TabsContent value="reviews" className="mt-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold">تقييمات العملاء</h2>
                  {facility?.rating && (
                    <div className="flex items-center gap-2 bg-yellow-50 px-4 py-2 rounded-lg">
                      <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" />
                      <span className="text-2xl font-bold">{facility.rating}</span>
                      <span className="text-gray-500">/ 5</span>
                    </div>
                  )}
                </div>
                {reviews.length === 0 ? (
                  <Card className="p-8 text-center">
                    <Star className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500">لا توجد تقييمات بعد</p>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((review: any) => (
                      <Card key={review.id}>
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-full bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
                              <span className="text-[var(--mahfal-primary)] font-bold">
                                {review.customerName?.charAt(0) || "م"}
                              </span>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <h4 className="font-semibold">{review.customerName}</h4>
                                <div className="flex items-center gap-1">
                                  {[...Array(5)].map((_, i) => (
                                    <Star 
                                      key={i} 
                                      className={`h-4 w-4 ${
                                        i < review.rating 
                                          ? 'text-yellow-500 fill-yellow-500' 
                                          : 'text-gray-300'
                                      }`} 
                                    />
                                  ))}
                                </div>
                              </div>
                              <p className="text-gray-600 mt-2">{review.comment}</p>
                              <span className="text-xs text-gray-400 mt-2 block">
                                {new Date(review.createdAt).toLocaleDateString("ar-SA")}
                              </span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* About Tab */}
              <TabsContent value="about" className="mt-6">
                <h2 className="text-xl font-bold mb-4">عن المنشأة</h2>
                <Card>
                  <CardContent className="p-6 space-y-6">
                    {/* Description */}
                    {microsite.description && (
                      <div>
                        <h3 className="font-semibold mb-2">نبذة عنا</h3>
                        <p className="text-gray-600 whitespace-pre-wrap leading-relaxed">
                          {microsite.description}
                        </p>
                      </div>
                    )}

                    {/* Working Hours */}
                    {microsite.workingHours && (
                      <div>
                        <h3 className="font-semibold mb-3 flex items-center gap-2">
                          <Clock className="h-5 w-5 text-[var(--mahfal-primary)]" />
                          ساعات العمل
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {Object.entries(microsite.workingHours as Record<string, { start: string; end: string; isOpen: boolean }>).map(([day, hours]) => {
                            const dayNames: Record<string, string> = {
                              sunday: "الأحد",
                              monday: "الإثنين",
                              tuesday: "الثلاثاء",
                              wednesday: "الأربعاء",
                              thursday: "الخميس",
                              friday: "الجمعة",
                              saturday: "السبت"
                            };
                            return (
                              <div key={day} className={`p-3 rounded-lg text-center ${
                                hours.isOpen ? 'bg-green-50' : 'bg-red-50'
                              }`}>
                                <span className="block font-medium text-sm">{dayNames[day]}</span>
                                <span className={`text-sm ${hours.isOpen ? 'text-green-700' : 'text-red-600'}`}>
                                  {hours.isOpen ? `${hours.start} - ${hours.end}` : "مغلق"}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Cancellation Policy */}
                    {microsite.cancellationPolicy && (
                      <div className="p-4 bg-yellow-50 rounded-lg">
                        <h3 className="font-semibold mb-2">سياسة الإلغاء</h3>
                        <p className="text-gray-600 text-sm">
                          {microsite.cancellationPolicy}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column - Booking Widget */}
          <div className="space-y-6">
            <Card className="sticky top-4 shadow-lg border-[var(--mahfal-primary)]/20">
              <CardHeader className="bg-gradient-to-l from-[var(--mahfal-primary)] to-[var(--color-border-muted)] text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5" />
                  احجز الآن
                </CardTitle>
                <CardDescription className="text-white/80">
                  اختر التاريخ والخدمة المناسبة لك
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                {/* Selected Service */}
                {selectedService && services.find(s => s.id === selectedService) && (
                  <div className="p-3 bg-[var(--mahfal-primary)]/5 rounded-lg border border-[var(--mahfal-primary)]/20">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500">الخدمة المختارة</p>
                        <p className="font-semibold">
                          {services.find(s => s.id === selectedService)?.title}
                        </p>
                      </div>
                      <p className="text-[var(--mahfal-primary)] font-bold">
                        {Number(services.find(s => s.id === selectedService)?.pricePerDay).toLocaleString()} ر.س
                      </p>
                    </div>
                  </div>
                )}

                {/* Calendar */}
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  locale={ar}
                  disabled={(date) => date < new Date()}
                  className="rounded-lg border"
                />

                {/* Availability Status */}
                {selectedDate && availability && (
                  <div className={`p-3 rounded-lg flex items-center gap-2 ${
                    availability.available 
                      ? 'bg-green-50 text-green-700' 
                      : 'bg-red-50 text-red-700'
                  }`}>
                    {availability.available ? (
                      <>
                        <CheckCircle2 className="h-5 w-5" />
                        <span>متاح للحجز - {availability.remainingSlots} موعد متبقي</span>
                      </>
                    ) : (
                      <span>{availability.reason}</span>
                    )}
                  </div>
                )}

                {/* Book Button */}
                <Dialog open={bookingDialogOpen} onOpenChange={setBookingDialogOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      className="w-full bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-dark)] text-lg py-6" 
                      size="lg"
                      disabled={!selectedDate || (availability && !availability.available)}
                    >
                      <CalendarIcon className="h-5 w-5 ml-2" />
                      متابعة الحجز
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md" dir="rtl">
                    <DialogHeader>
                      <DialogTitle className="text-xl">إكمال الحجز</DialogTitle>
                      <DialogDescription>
                        {selectedDate && format(selectedDate, "EEEE، d MMMM yyyy", { locale: ar })}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">الاسم الكامل *</Label>
                        <Input
                          id="name"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="أدخل اسمك الكامل"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">رقم الجوال *</Label>
                        <Input
                          id="phone"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="05xxxxxxxx"
                          dir="ltr"
                          className="text-left"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">البريد الإلكتروني (اختياري)</Label>
                        <Input
                          id="email"
                          type="email"
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          placeholder="example@email.com"
                          dir="ltr"
                          className="text-left"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="guests">عدد الضيوف (اختياري)</Label>
                        <Input
                          id="guests"
                          type="number"
                          value={guestCount}
                          onChange={(e) => setGuestCount(e.target.value)}
                          placeholder="مثال: 50"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="notes">ملاحظات إضافية (اختياري)</Label>
                        <Textarea
                          id="notes"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="أي تفاصيل إضافية تود إضافتها..."
                          rows={3}
                        />
                      </div>

                      {/* Summary */}
                      <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">التاريخ</span>
                          <span className="font-medium">
                            {selectedDate && format(selectedDate, "d MMMM yyyy", { locale: ar })}
                          </span>
                        </div>
                        {selectedService && services.find(s => s.id === selectedService) && (
                          <>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500">الخدمة</span>
                              <span className="font-medium">
                                {services.find(s => s.id === selectedService)?.title}
                              </span>
                            </div>
                            <div className="flex justify-between pt-2 border-t">
                              <span className="font-semibold">الإجمالي</span>
                              <span className="font-bold text-[var(--mahfal-primary)]">
                                {Number(services.find(s => s.id === selectedService)?.pricePerDay).toLocaleString()} ر.س
                              </span>
                            </div>
                          </>
                        )}
                      </div>

                      <Button 
                        className="w-full bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-dark)]" 
                        size="lg"
                        onClick={handleBooking}
                        disabled={createBooking.isPending}
                      >
                        {createBooking.isPending ? "جاري الإرسال..." : "تأكيد الحجز"}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                {/* Quick Contact */}
                {microsite.whatsappNumber && (
                  <Button
                    variant="outline"
                    className="w-full border-green-500 text-green-600 hover:bg-green-50"
                    onClick={() => window.open(`https://wa.me/${microsite.whatsappNumber?.replace(/\D/g, '')}`, '_blank')}
                  >
                    <MessageCircle className="h-4 w-4 ml-2" />
                    استفسار عبر واتساب
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Footer - Mahfal Branding */}
      <footer className="bg-white border-t mt-12">
        <div className="container max-w-6xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--color-border-muted)] flex items-center justify-center">
                <span className="text-white font-bold text-lg">م</span>
              </div>
              <div>
                <p className="font-bold text-gray-900">منصة محفل</p>
                <p className="text-sm text-gray-500">لإدارة الحجوزات والمناسبات</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <Link href="/" className="hover:text-[var(--mahfal-primary)]">الرئيسية</Link>
              <Link href="/souq/offers" className="hover:text-[var(--mahfal-primary)]">العروض</Link>
              <Link href="/vendor/register" className="hover:text-[var(--mahfal-primary)]">انضم كمقدم خدمة</Link>
            </div>
            <p className="text-sm text-gray-400">
              © {new Date().getFullYear()} محفل - جميع الحقوق محفوظة
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
