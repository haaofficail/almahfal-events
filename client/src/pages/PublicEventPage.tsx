import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Share2, MapPin, Calendar, Clock, Eye, MessageCircle, CheckCircle2, XCircle, UserPlus, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card } from "@/components/ui/card";
import CountdownTimer from "@/components/CountdownTimer";
import { useToast } from "@/hooks/use-toast";

export default function PublicEventPage() {
  const { slug } = useParams<{ slug: string }>();
  const { toast } = useToast();
  
  const { data, isLoading, error } = trpc.eventShare.getPublicEvent.useQuery(
    { slug: slug || "" },
    { enabled: !!slug }
  );
  
  // RSVP Form State
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpPhone, setRsvpPhone] = useState("");
  const [rsvpStatus, setRsvpStatus] = useState<"attending" | "declined">("attending");
  const [rsvpGuests, setRsvpGuests] = useState("1");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  
  // RSVP Mutations
  const submitRsvpMutation = trpc.eventShare.submitRsvp.useMutation({
    onSuccess: () => {
      setRsvpSubmitted(true);
      toast({
        title: "تم التسجيل بنجاح!",
        description: rsvpStatus === "attending" ? "شكراً لتأكيد حضورك" : "شكراً لإخبارنا",
      });
    },
    onError: (error) => {
      toast({
        title: "خطأ",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!rsvpName.trim() || !rsvpPhone.trim()) {
      toast({
        title: "خطأ",
        description: "يرجى إدخال الاسم ورقم الجوال",
        variant: "destructive",
      });
      return;
    }
    
    if (!slug) return;
    
    submitRsvpMutation.mutate({
      slug: slug,
      name: rsvpName,
      phone: rsvpPhone,
      status: rsvpStatus,
      guestCount: parseInt(rsvpGuests) || 1,
    });
  };
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--mahfal-bg)]">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin w-8 h-8 border-4 border-[var(--mahfal-primary)] border-t-transparent rounded-full" />
          <span className="text-muted-foreground text-sm">جاري التحميل...</span>
        </div>
      </div>
    );
  }
  
  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--mahfal-bg)]">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
            <Heart className="w-8 h-8 text-[var(--mahfal-primary)]" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">المناسبة غير موجودة</h1>
          <p className="text-muted-foreground">تأكد من صحة الرابط أو أن المناسبة عامة</p>
        </div>
      </div>
    );
  }
  
  const { event, settings } = data;
  const themeColor = settings.themeColor || "var(--mahfal-primary)";
  const eventDate = event.eventDate ? new Date(event.eventDate) : null;
  
  // دالة المشاركة عبر واتساب
  const shareOnWhatsApp = () => {
    const text = `${event.name}\n\n${event.description || ""}\n\n${eventDate ? eventDate.toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : ""}\n\n${window.location.href}`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };
  
  // دالة النسخ
  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: "تم النسخ!",
      description: "تم نسخ رابط المناسبة",
    });
  };
  
  return (
    <div className="min-h-screen bg-[var(--mahfal-bg)]">
      {/* الغلاف */}
      <div 
        className="h-56 md:h-72 relative"
        style={{ 
          backgroundColor: themeColor,
          backgroundImage: settings.coverImage ? `url(${settings.coverImage})` : `linear-gradient(135deg, var(--mahfal-primary), var(--mahfal-primary-hover), var(--mahfal-primary-dark))`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-black/50" />
        
        {/* عداد المشاهدات */}
        <div className="absolute top-4 left-4 bg-white/20 backdrop-blur-md rounded-full px-3 py-1.5 flex items-center gap-1.5 text-xs text-white border border-white/20">
          <Eye className="w-3.5 h-3.5" />
          <span className="font-semibold">{settings.viewCount || 0}</span>
        </div>
      </div>
      
      {/* المحتوى */}
      <div className="max-w-2xl mx-auto px-4 -mt-28 relative z-10 pb-12">
        <Card className="bg-card border-border shadow-xl p-6 md:p-8 rounded-2xl">
          {/* اسم المناسبة */}
          <h1 className="text-2xl md:text-3xl font-bold text-center mb-3 text-foreground">
            {event.name}
          </h1>
          
          {/* الرسالة المخصصة */}
          {settings.customMessage && (
            <p className="text-center text-muted-foreground mb-6 leading-relaxed text-base">
              {settings.customMessage}
            </p>
          )}
          
          {/* الوصف */}
          {event.description && (
            <p className="text-center text-muted-foreground mb-6 text-sm">
              {event.description}
            </p>
          )}
          
          {/* العداد التنازلي */}
          {settings.showCountdown && eventDate && (
            <div className="mb-8">
              <CountdownTimer 
                targetDate={eventDate} 
                size="lg"
              />
            </div>
          )}
          
          {/* التفاصيل */}
          <div className="grid md:grid-cols-3 gap-3 mb-8">
            {/* التاريخ */}
            {eventDate && (
              <div className="flex items-center gap-3 bg-[var(--mahfal-primary)]/5 rounded-xl p-3.5 border border-[var(--mahfal-primary)]/10">
                <div className="w-9 h-9 rounded-lg bg-[var(--mahfal-primary)] flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-4.5 h-4.5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] text-muted-foreground mb-0.5">التاريخ</div>
                  <div className="text-sm font-semibold text-foreground">
                    {eventDate.toLocaleDateString('ar-SA', { 
                      weekday: 'short', 
                      year: 'numeric', 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </div>
                </div>
              </div>
            )}
            
            {/* الوقت */}
            {eventDate && (
              <div className="flex items-center gap-3 bg-[var(--mahfal-gold)]/10 rounded-xl p-3.5 border border-[var(--mahfal-gold)]/15">
                <div className="w-9 h-9 rounded-lg bg-[var(--mahfal-gold)] flex items-center justify-center flex-shrink-0">
                  <Clock className="w-4.5 h-4.5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] text-muted-foreground mb-0.5">الوقت</div>
                  <div className="text-sm font-semibold text-foreground">
                    {eventDate.toLocaleTimeString('ar-SA', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </div>
                </div>
              </div>
            )}
            
            {/* الموقع */}
            {event.location && (
              <div className="flex items-center gap-3 bg-green-50 rounded-xl p-3.5 border border-green-100">
                <div className="w-9 h-9 rounded-lg bg-green-600 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-4.5 h-4.5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] text-muted-foreground mb-0.5">الموقع</div>
                  <div className="text-sm font-semibold text-foreground">{event.location}</div>
                </div>
              </div>
            )}
          </div>
          
          {/* نموذج تسجيل الحضور */}
          {!rsvpSubmitted ? (
            <div className="bg-muted/50 rounded-2xl p-5 mb-6 border border-border">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-primary-hover)] flex items-center justify-center flex-shrink-0">
                  <UserPlus className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-foreground">تسجيل الحضور</h2>
                  <p className="text-xs text-muted-foreground">أخبرنا إذا كنت ستحضر</p>
                </div>
              </div>
              
              <form onSubmit={handleRsvpSubmit} className="space-y-4">
                {/* الاسم */}
                <div>
                  <Label htmlFor="name" className="text-foreground mb-1.5 block text-sm">الاسم الكامل</Label>
                  <Input
                    id="name"
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="أدخل اسمك"
                    className="bg-card border-border"
                    required
                  />
                </div>
                
                {/* الجوال */}
                <div>
                  <Label htmlFor="phone" className="text-foreground mb-1.5 block text-sm">رقم الجوال</Label>
                  <Input
                    id="phone"
                    value={rsvpPhone}
                    onChange={(e) => setRsvpPhone(e.target.value)}
                    placeholder="05xxxxxxxx"
                    className="bg-card border-border"
                    required
                  />
                </div>
                
                {/* الحالة */}
                <div>
                  <Label className="text-foreground mb-2 block text-sm">حالة الحضور</Label>
                  <RadioGroup value={rsvpStatus} onValueChange={(v) => setRsvpStatus(v as any)}>
                    <div className="grid grid-cols-2 gap-3">
                      <label className={`flex items-center gap-2.5 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                        rsvpStatus === "attending" 
                          ? "bg-green-50 border-green-500" 
                          : "bg-card border-border hover:border-muted-foreground/30"
                      }`}>
                        <RadioGroupItem value="attending" id="attending" className="sr-only" />
                        <CheckCircle2 className={`w-5 h-5 ${rsvpStatus === "attending" ? "text-green-600" : "text-muted-foreground"}`} />
                        <span className={`font-semibold text-sm ${rsvpStatus === "attending" ? "text-green-700" : "text-muted-foreground"}`}>
                          سأحضر
                        </span>
                      </label>
                      
                      <label className={`flex items-center gap-2.5 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                        rsvpStatus === "declined" 
                          ? "bg-red-50 border-red-500" 
                          : "bg-card border-border hover:border-muted-foreground/30"
                      }`}>
                        <RadioGroupItem value="declined" id="declined" className="sr-only" />
                        <XCircle className={`w-5 h-5 ${rsvpStatus === "declined" ? "text-red-600" : "text-muted-foreground"}`} />
                        <span className={`font-semibold text-sm ${rsvpStatus === "declined" ? "text-red-700" : "text-muted-foreground"}`}>
                          أعتذر
                        </span>
                      </label>
                    </div>
                  </RadioGroup>
                </div>
                
                {/* عدد المرافقين */}
                {rsvpStatus === "attending" && (
                  <div>
                    <Label htmlFor="guests" className="text-foreground mb-1.5 block text-sm">عدد الأشخاص (بما فيك أنت)</Label>
                    <Input
                      id="guests"
                      type="number"
                      min="1"
                      max="10"
                      value={rsvpGuests}
                      onChange={(e) => setRsvpGuests(e.target.value)}
                      className="bg-card border-border"
                    />
                  </div>
                )}
                
                {/* زر الإرسال */}
                <Button 
                  type="submit"
                  disabled={submitRsvpMutation.isPending}
                  className="w-full bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-primary-hover)] hover:opacity-90 text-white font-bold py-5 text-base shadow-lg shadow-[var(--mahfal-primary)]/20 rounded-xl"
                >
                  {submitRsvpMutation.isPending ? "جاري الإرسال..." : "تأكيد التسجيل"}
                </Button>
              </form>
            </div>
          ) : (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-6 mb-6 text-center">
              <CheckCircle2 className="w-14 h-14 text-green-600 mx-auto mb-3" />
              <h3 className="text-xl font-bold text-foreground mb-1">تم التسجيل بنجاح!</h3>
              <p className="text-green-700 text-sm">
                {rsvpStatus === "attending" ? "نتطلع لرؤيتك في المناسبة" : "شكراً لإخبارنا"}
              </p>
            </div>
          )}
          
          {/* أزرار المشاركة */}
          <div className="grid grid-cols-2 gap-3">
            <Button 
              onClick={shareOnWhatsApp}
              className="gap-2 bg-[var(--color-surface2)] hover:bg-[var(--color-surface2)] text-white font-semibold py-5 rounded-xl"
            >
              <MessageCircle className="w-4.5 h-4.5" />
              مشاركة واتساب
            </Button>
            
            <Button 
              onClick={copyLink}
              variant="outline"
              className="gap-2 border-[var(--mahfal-primary)]/30 text-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary)]/5 font-semibold py-5 rounded-xl"
            >
              <Share2 className="w-4.5 h-4.5" />
              نسخ الرابط
            </Button>
          </div>
        </Card>
        
        {/* شعار محفل */}
        <div className="text-center mt-6">
          <p className="text-muted-foreground text-xs">
            صُنع بواسطة{" "}
            <a href="/" className="font-bold text-[var(--mahfal-primary)] hover:text-[var(--mahfal-primary-light)] transition-colors">
              محفل
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
