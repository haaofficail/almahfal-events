import { useState } from "react";
import { useParams } from "wouter";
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
  ChevronRight
} from "lucide-react";
import { ar } from "date-fns/locale";
import { format } from "date-fns";

export default function VendorPage() {
  const { slug } = useParams<{ slug: string }>();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  
  // Form state
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [notes, setNotes] = useState("");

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
      toast.success("تم إرسال طلب الحجز بنجاح!");
      setBookingDialogOpen(false);
      
      // Reset form
      setCustomerName("");
      setCustomerPhone("");
      setCustomerEmail("");
      setNotes("");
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
        <Skeleton className="h-64 w-full" />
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
            <p className="text-muted-foreground">
              عذراً، لم نتمكن من العثور على هذه الصفحة
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { microsite, facility, services } = data;
  const galleryUrls = (microsite.galleryUrls as string[]) || [];

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Cover Image */}
      <div className="relative h-64 md:h-80 bg-gradient-to-br from-primary/20 to-primary/5">
        {microsite.coverUrl ? (
          <img 
            src={microsite.coverUrl} 
            alt={microsite.displayName || ""} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-amber-100 to-amber-50" />
        )}
        
        {/* Share button */}
        <Button
          variant="secondary"
          size="icon"
          className="absolute top-4 left-4"
          onClick={handleShare}
        >
          <Share2 className="h-4 w-4" />
        </Button>
      </div>

      {/* Profile Section */}
      <div className="container -mt-16 relative z-10">
        <Card className="overflow-hidden">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Logo */}
              <div className="flex-shrink-0">
                {microsite.logoUrl ? (
                  <img 
                    src={microsite.logoUrl} 
                    alt={microsite.displayName || ""} 
                    className="w-24 h-24 md:w-32 md:h-32 rounded-xl object-cover border-4 border-white shadow-lg"
                  />
                ) : (
                  <div className="w-24 h-24 md:w-32 md:h-32 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center border-4 border-white shadow-lg">
                    <span className="text-3xl md:text-4xl font-bold text-white">
                      {(microsite.displayName || facility?.name || "م").charAt(0)}
                    </span>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
                      {microsite.displayName || facility?.name}
                      {microsite.isVerified && (
                        <CheckCircle2 className="h-6 w-6 text-blue-500" />
                      )}
                    </h1>
                    <p className="text-muted-foreground mt-1">
                      {microsite.shortDescription || facility?.shortDescription}
                    </p>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-4 mt-4">
                  {facility?.rating && Number(facility.rating) > 0 && (
                    <div className="flex items-center gap-1">
                      <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                      <span className="font-semibold">{facility.rating}</span>
                      <span className="text-muted-foreground">({facility.totalReviews} تقييم)</span>
                    </div>
                  )}
                  {facility?.totalBookings && facility.totalBookings > 0 && (
                    <Badge variant="secondary">
                      {facility.totalBookings}+ حجز
                    </Badge>
                  )}
                </div>

                {/* Contact buttons */}
                <div className="flex flex-wrap gap-2 mt-4">
                  {microsite.whatsappNumber && (
                    <Button
                      variant="default"
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => window.open(`https://wa.me/${microsite.whatsappNumber?.replace(/\D/g, '')}`, '_blank')}
                    >
                      <MessageCircle className="h-4 w-4 ml-2" />
                      واتساب
                    </Button>
                  )}
                  {microsite.phoneNumber && (
                    <Button
                      variant="outline"
                      onClick={() => window.open(`tel:${microsite.phoneNumber}`, '_self')}
                    >
                      <Phone className="h-4 w-4 ml-2" />
                      اتصال
                    </Button>
                  )}
                  {microsite.email && (
                    <Button
                      variant="outline"
                      onClick={() => window.open(`mailto:${microsite.email}`, '_self')}
                    >
                      <Mail className="h-4 w-4 ml-2" />
                      بريد
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Services & Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            {microsite.description && (
              <Card>
                <CardHeader>
                  <CardTitle>عن المنشأة</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {microsite.description}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Gallery */}
            {galleryUrls.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>معرض الأعمال</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="relative">
                    <img 
                      src={galleryUrls[galleryIndex]} 
                      alt={`صورة ${galleryIndex + 1}`}
                      className="w-full h-64 md:h-96 object-cover rounded-lg"
                    />
                    {galleryUrls.length > 1 && (
                      <>
                        <Button
                          variant="secondary"
                          size="icon"
                          className="absolute right-2 top-1/2 -translate-y-1/2"
                          onClick={() => setGalleryIndex(i => i === 0 ? galleryUrls.length - 1 : i - 1)}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="secondary"
                          size="icon"
                          className="absolute left-2 top-1/2 -translate-y-1/2"
                          onClick={() => setGalleryIndex(i => i === galleryUrls.length - 1 ? 0 : i + 1)}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                          {galleryUrls.map((_, i) => (
                            <button
                              key={i}
                              className={`w-2 h-2 rounded-full transition-colors ${
                                i === galleryIndex ? 'bg-white' : 'bg-white/50'
                              }`}
                              onClick={() => setGalleryIndex(i)}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Services */}
            {services.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>الخدمات</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {services.map((service) => (
                      <Card 
                        key={service.id} 
                        className={`cursor-pointer transition-all ${
                          selectedService === service.id 
                            ? 'ring-2 ring-primary' 
                            : 'hover:shadow-md'
                        }`}
                        onClick={() => setSelectedService(
                          selectedService === service.id ? null : service.id
                        )}
                      >
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-semibold">{service.title}</h3>
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {service.description}
                              </p>
                            </div>
                            <div className="text-left">
                              <p className="font-bold text-lg text-primary">
                                {Number(service.pricePerDay).toLocaleString()} ر.س
                              </p>
                              <p className="text-xs text-muted-foreground">لليوم</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Location */}
            {facility?.address && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    الموقع
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{facility.address}</p>
                  {facility.city && (
                    <Badge variant="outline" className="mt-2">{facility.city}</Badge>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Booking */}
          <div className="space-y-6">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5" />
                  احجز الآن
                </CardTitle>
                <CardDescription>
                  اختر التاريخ المناسب لك
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  locale={ar}
                  disabled={(date) => date < new Date()}
                  className="rounded-md border"
                />

                {selectedDate && availability && (
                  <div className={`p-3 rounded-lg ${
                    availability.available 
                      ? 'bg-green-50 text-green-700' 
                      : 'bg-red-50 text-red-700'
                  }`}>
                    {availability.available ? (
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>متاح - {availability.remainingSlots} موعد متبقي</span>
                      </div>
                    ) : (
                      <span>{availability.reason}</span>
                    )}
                  </div>
                )}

                <Dialog open={bookingDialogOpen} onOpenChange={setBookingDialogOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      className="w-full" 
                      size="lg"
                      disabled={!selectedDate || (availability && !availability.available)}
                    >
                      متابعة الحجز
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md" dir="rtl">
                    <DialogHeader>
                      <DialogTitle>إكمال الحجز</DialogTitle>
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
                        <Label htmlFor="notes">ملاحظات (اختياري)</Label>
                        <Textarea
                          id="notes"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="أي تفاصيل إضافية..."
                          rows={3}
                        />
                      </div>

                      {selectedService && services.find(s => s.id === selectedService) && (
                        <div className="p-3 bg-muted rounded-lg">
                          <p className="text-sm text-muted-foreground">الخدمة المختارة:</p>
                          <p className="font-semibold">
                            {services.find(s => s.id === selectedService)?.title}
                          </p>
                          <p className="text-primary font-bold">
                            {Number(services.find(s => s.id === selectedService)?.pricePerDay).toLocaleString()} ر.س
                          </p>
                        </div>
                      )}

                      <Button 
                        className="w-full" 
                        size="lg"
                        onClick={handleBooking}
                        disabled={createBooking.isPending}
                      >
                        {createBooking.isPending ? "جاري الإرسال..." : "تأكيد الحجز"}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                {/* Working Hours */}
                {microsite.workingHours && (
                  <div className="pt-4 border-t">
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      ساعات العمل
                    </h4>
                    <div className="text-sm space-y-1">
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
                          <div key={day} className="flex justify-between">
                            <span className="text-muted-foreground">{dayNames[day]}</span>
                            <span className={hours.isOpen ? "" : "text-red-500"}>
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
                  <div className="pt-4 border-t">
                    <h4 className="font-semibold mb-2">سياسة الإلغاء</h4>
                    <p className="text-sm text-muted-foreground">
                      {microsite.cancellationPolicy}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t py-6 mt-8">
        <div className="container text-center text-sm text-muted-foreground">
          <p>مدعوم من منصة محفل</p>
        </div>
      </footer>
    </div>
  );
}
