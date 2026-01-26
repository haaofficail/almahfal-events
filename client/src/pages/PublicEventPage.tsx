import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
import { Share2, MapPin, Calendar, Clock, Eye, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

// دالة لحساب الوقت المتبقي
function getTimeRemaining(eventDate: Date) {
  const now = new Date();
  const diff = eventDate.getTime() - now.getTime();
  
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  
  return { days, hours, minutes, seconds, isPast: false };
}

// مكون العداد التنازلي
function CountdownTimer({ eventDate, themeColor }: { eventDate: Date; themeColor: string }) {
  const [timeLeft, setTimeLeft] = useState(getTimeRemaining(eventDate));
  
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeRemaining(eventDate));
    }, 1000);
    
    return () => clearInterval(timer);
  }, [eventDate]);
  
  if (timeLeft.isPast) {
    return (
      <div className="text-center py-8">
        <p className="text-2xl font-bold" style={{ color: themeColor }}>
          انتهت المناسبة
        </p>
      </div>
    );
  }
  
  const timeUnits = [
    { value: timeLeft.seconds, label: "ثانية" },
    { value: timeLeft.minutes, label: "دقيقة" },
    { value: timeLeft.hours, label: "ساعة" },
    { value: timeLeft.days, label: "يوم" },
  ];
  
  return (
    <div className="flex justify-center gap-3 md:gap-6 py-8" dir="ltr">
      {timeUnits.map((unit, index) => (
        <div key={index} className="text-center">
          <div 
            className="w-16 h-16 md:w-24 md:h-24 rounded-2xl flex items-center justify-center text-white text-2xl md:text-4xl font-bold shadow-lg"
            style={{ backgroundColor: themeColor }}
          >
            {unit.value.toString().padStart(2, '0')}
          </div>
          <p className="mt-2 text-sm md:text-base text-gray-600">{unit.label}</p>
        </div>
      ))}
    </div>
  );
}

export default function PublicEventPage() {
  const { slug } = useParams<{ slug: string }>();
  
  const { data, isLoading, error } = trpc.eventShare.getPublicEvent.useQuery(
    { slug: slug || "" },
    { enabled: !!slug }
  );
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-pulse text-gray-500">جاري التحميل...</div>
      </div>
    );
  }
  
  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">المناسبة غير موجودة</h1>
          <p className="text-gray-600">تأكد من صحة الرابط أو أن المناسبة عامة</p>
        </div>
      </div>
    );
  }
  
  const { event, settings } = data;
  const themeColor = settings.themeColor || "#8B1538";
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
    alert('تم نسخ الرابط!');
  };
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* الغلاف */}
      <div 
        className="h-48 md:h-64 relative"
        style={{ 
          backgroundColor: themeColor,
          backgroundImage: settings.coverImage ? `url(${settings.coverImage})` : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-black/30" />
        
        {/* عداد المشاهدات */}
        <div className="absolute top-4 left-4 bg-white/90 rounded-full px-3 py-1 flex items-center gap-1 text-sm">
          <Eye className="w-4 h-4" />
          <span>{settings.viewCount || 0}</span>
        </div>
      </div>
      
      {/* المحتوى */}
      <div className="max-w-2xl mx-auto px-4 -mt-16 relative z-10">
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
          {/* اسم المناسبة */}
          <h1 
            className="text-2xl md:text-3xl font-bold text-center mb-4"
            style={{ color: themeColor }}
          >
            {event.name}
          </h1>
          
          {/* الرسالة المخصصة */}
          {settings.customMessage && (
            <p className="text-center text-gray-600 mb-6 leading-relaxed">
              {settings.customMessage}
            </p>
          )}
          
          {/* الوصف */}
          {event.description && (
            <p className="text-center text-gray-500 mb-6">
              {event.description}
            </p>
          )}
          
          {/* العداد التنازلي */}
          {settings.showCountdown && eventDate && (
            <CountdownTimer eventDate={eventDate} themeColor={themeColor} />
          )}
          
          {/* التفاصيل */}
          <div className="space-y-4 mt-6 border-t pt-6">
            {/* التاريخ */}
            {eventDate && (
              <div className="flex items-center gap-3 text-gray-600">
                <Calendar className="w-5 h-5" style={{ color: themeColor }} />
                <span>
                  {eventDate.toLocaleDateString('ar-SA', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </span>
              </div>
            )}
            
            {/* الوقت */}
            {eventDate && (
              <div className="flex items-center gap-3 text-gray-600">
                <Clock className="w-5 h-5" style={{ color: themeColor }} />
                <span>
                  {eventDate.toLocaleTimeString('ar-SA', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </span>
              </div>
            )}
            
            {/* الموقع */}
            {event.location && (
              <div className="flex items-center gap-3 text-gray-600">
                <MapPin className="w-5 h-5" style={{ color: themeColor }} />
                <span>{event.location}</span>
              </div>
            )}
          </div>
          
          {/* أزرار المشاركة */}
          <div className="flex gap-3 mt-8">
            <Button 
              onClick={shareOnWhatsApp}
              className="flex-1 gap-2"
              style={{ backgroundColor: "#25D366" }}
            >
              <MessageCircle className="w-5 h-5" />
              مشاركة واتساب
            </Button>
            
            <Button 
              onClick={copyLink}
              variant="outline"
              className="flex-1 gap-2"
              style={{ borderColor: themeColor, color: themeColor }}
            >
              <Share2 className="w-5 h-5" />
              نسخ الرابط
            </Button>
          </div>
        </div>
        
        {/* شعار محفل */}
        <div className="text-center mt-8 pb-8">
          <p className="text-gray-400 text-sm">
            صُنع بـ ❤️ في{" "}
            <a href="/" className="font-bold" style={{ color: themeColor }}>
              محفل
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
