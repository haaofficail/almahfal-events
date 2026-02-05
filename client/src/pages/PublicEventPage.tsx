import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Share2, MapPin, Calendar, Clock, Eye, MessageCircle, CheckCircle2, XCircle, Users, UserPlus } from "lucide-react";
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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="animate-pulse text-cyan-400 text-lg">جاري التحميل...</div>
      </div>
    );
  }
  
  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-2">المناسبة غير موجودة</h1>
          <p className="text-slate-400">تأكد من صحة الرابط أو أن المناسبة عامة</p>
        </div>
      </div>
    );
  }
  
  const { event, settings } = data;
  const themeColor = settings.themeColor || "#0891B2"; // Teal default
  const eventDate = event.eventDate ? new Date(event.eventDate) : null;
  
  // دالة المشاركة عبر واتساب
  const shareOnWhatsApp = () => {
    const text = `🎉 ${event.name}\n\n${event.description || ""}\n\n📅 ${eventDate ? eventDate.toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : ""}\n\n🔗 ${window.location.href}`;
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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* الغلاف */}
      <div 
        className="h-64 md:h-80 relative"
        style={{ 
          backgroundColor: themeColor,
          backgroundImage: settings.coverImage ? `url(${settings.coverImage})` : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/60" />
        
        {/* عداد المشاهدات */}
        <div className="absolute top-4 left-4 bg-white/10 backdrop-blur-md rounded-full px-4 py-2 flex items-center gap-2 text-sm text-white border border-white/20">
          <Eye className="w-4 h-4" />
          <span className="font-semibold">{settings.viewCount || 0}</span>
        </div>
      </div>
      
      {/* المحتوى */}
      <div className="max-w-4xl mx-auto px-4 -mt-32 relative z-10 pb-12">
        <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50 shadow-2xl p-6 md:p-10">
          {/* اسم المناسبة */}
          <h1 
            className="text-3xl md:text-4xl font-bold text-center mb-4 bg-gradient-to-r from-cyan-400 to-amber-400 bg-clip-text text-transparent"
          >
            {event.name}
          </h1>
          
          {/* الرسالة المخصصة */}
          {settings.customMessage && (
            <p className="text-center text-slate-300 mb-8 leading-relaxed text-lg">
              {settings.customMessage}
            </p>
          )}
          
          {/* الوصف */}
          {event.description && (
            <p className="text-center text-slate-400 mb-8">
              {event.description}
            </p>
          )}
          
          {/* العداد التنازلي الفاخر */}
          {settings.showCountdown && eventDate && (
            <div className="mb-10">
              <CountdownTimer 
                targetDate={eventDate} 
                size="lg"
              />
            </div>
          )}
          
          {/* التفاصيل */}
          <div className="grid md:grid-cols-3 gap-4 mb-10">
            {/* التاريخ */}
            {eventDate && (
              <div className="flex items-center gap-3 text-slate-300 bg-slate-700/30 rounded-xl p-4 border border-slate-600/30">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="text-xs text-slate-400 mb-1">التاريخ</div>
                  <div className="text-sm font-semibold">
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
              <div className="flex items-center gap-3 text-slate-300 bg-slate-700/30 rounded-xl p-4 border border-slate-600/30">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="text-xs text-slate-400 mb-1">الوقت</div>
                  <div className="text-sm font-semibold">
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
              <div className="flex items-center gap-3 text-slate-300 bg-slate-700/30 rounded-xl p-4 border border-slate-600/30 md:col-span-1">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="text-xs text-slate-400 mb-1">الموقع</div>
                  <div className="text-sm font-semibold">{event.location}</div>
                </div>
              </div>
            )}
          </div>
          
          {/* نموذج تسجيل الحضور */}
          {!rsvpSubmitted ? (
            <Card className="bg-slate-700/30 border-slate-600/50 p-6 mb-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-amber-500 flex items-center justify-center">
                  <UserPlus className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">تسجيل الحضور</h2>
                  <p className="text-sm text-slate-400">أخبرنا إذا كنت ستحضر</p>
                </div>
              </div>
              
              <form onSubmit={handleRsvpSubmit} className="space-y-5">
                {/* الاسم */}
                <div>
                  <Label htmlFor="name" className="text-slate-300 mb-2 block">الاسم الكامل</Label>
                  <Input
                    id="name"
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="أدخل اسمك"
                    className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-500"
                    required
                  />
                </div>
                
                {/* الجوال */}
                <div>
                  <Label htmlFor="phone" className="text-slate-300 mb-2 block">رقم الجوال</Label>
                  <Input
                    id="phone"
                    value={rsvpPhone}
                    onChange={(e) => setRsvpPhone(e.target.value)}
                    placeholder="05xxxxxxxx"
                    className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-500"
                    required
                  />
                </div>
                
                {/* الحالة */}
                <div>
                  <Label className="text-slate-300 mb-3 block">حالة الحضور</Label>
                  <RadioGroup value={rsvpStatus} onValueChange={(v) => setRsvpStatus(v as any)}>
                    <div className="grid grid-cols-2 gap-3">
                      <label className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        rsvpStatus === "attending" 
                          ? "bg-green-500/20 border-green-500" 
                          : "bg-slate-800/30 border-slate-600 hover:border-slate-500"
                      }`}>
                        <RadioGroupItem value="attending" id="attending" className="sr-only" />
                        <CheckCircle2 className={`w-5 h-5 ${rsvpStatus === "attending" ? "text-green-400" : "text-slate-500"}`} />
                        <span className={`font-semibold ${rsvpStatus === "attending" ? "text-green-300" : "text-slate-400"}`}>
                          سأحضر
                        </span>
                      </label>
                      
                      <label className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        rsvpStatus === "declined" 
                          ? "bg-red-500/20 border-red-500" 
                          : "bg-slate-800/30 border-slate-600 hover:border-slate-500"
                      }`}>
                        <RadioGroupItem value="declined" id="declined" className="sr-only" />
                        <XCircle className={`w-5 h-5 ${rsvpStatus === "declined" ? "text-red-400" : "text-slate-500"}`} />
                        <span className={`font-semibold ${rsvpStatus === "declined" ? "text-red-300" : "text-slate-400"}`}>
                          أعتذر
                        </span>
                      </label>
                    </div>
                  </RadioGroup>
                </div>
                
                {/* عدد المرافقين */}
                {rsvpStatus === "attending" && (
                  <div>
                    <Label htmlFor="guests" className="text-slate-300 mb-2 block">عدد الأشخاص (بما فيك أنت)</Label>
                    <Input
                      id="guests"
                      type="number"
                      min="1"
                      max="10"
                      value={rsvpGuests}
                      onChange={(e) => setRsvpGuests(e.target.value)}
                      className="bg-slate-800/50 border-slate-600 text-white"
                    />
                  </div>
                )}
                
                {/* زر الإرسال */}
                <Button 
                  type="submit"
                  disabled={submitRsvpMutation.isPending}
                  className="w-full bg-gradient-to-r from-cyan-500 to-amber-500 hover:from-cyan-600 hover:to-amber-600 text-white font-bold py-6 text-lg shadow-lg"
                >
                  {submitRsvpMutation.isPending ? "جاري الإرسال..." : "تأكيد التسجيل"}
                </Button>
              </form>
            </Card>
          ) : (
            <Card className="bg-gradient-to-br from-green-500/20 to-green-600/20 border-green-500/50 p-6 mb-8 text-center">
              <CheckCircle2 className="w-16 h-16 text-green-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-white mb-2">تم التسجيل بنجاح!</h3>
              <p className="text-green-200">
                {rsvpStatus === "attending" ? "نتطلع لرؤيتك في المناسبة" : "شكراً لإخبارنا"}
              </p>
            </Card>
          )}
          
          {/* أزرار المشاركة */}
          <div className="grid grid-cols-2 gap-3">
            <Button 
              onClick={shareOnWhatsApp}
              className="gap-2 bg-[#25D366] hover:bg-[#20BD5A] text-white font-semibold py-6"
            >
              <MessageCircle className="w-5 h-5" />
              مشاركة واتساب
            </Button>
            
            <Button 
              onClick={copyLink}
              variant="outline"
              className="gap-2 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10 font-semibold py-6"
            >
              <Share2 className="w-5 h-5" />
              نسخ الرابط
            </Button>
          </div>
        </Card>
        
        {/* شعار محفل */}
        <div className="text-center mt-8">
          <p className="text-slate-500 text-sm">
            صُنع بـ ❤️ في{" "}
            <a href="/" className="font-bold text-cyan-400 hover:text-cyan-300 transition-colors">
              محفل
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
