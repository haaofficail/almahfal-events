import { Button } from "@/components/ui/button";
import { Home, AlertCircle, ArrowRight } from "lucide-react";
import { useLocation, Link } from "wouter";

export default function NotFound() {
  const [, setLocation] = useLocation();

  const handleGoHome = () => {
    setLocation("/");
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#FAFAFA] px-4" dir="rtl">
      {/* الشعار */}
      <Link href="/">
        <div className="mb-8">
          <svg width="60" height="60" viewBox="0 0 100 100" className="text-[#8B1538]">
            <path 
              d="M50 10 L90 30 L90 70 L50 90 L10 70 L10 30 Z" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="3"
            />
            <path 
              d="M50 25 L75 40 L75 60 L50 75 L25 60 L25 40 Z" 
              fill="currentColor" 
              opacity="0.2"
            />
            <circle cx="50" cy="50" r="8" fill="currentColor" />
          </svg>
        </div>
      </Link>

      {/* أيقونة الخطأ */}
      <div className="w-20 h-20 rounded-full bg-[#8B1538]/10 flex items-center justify-center mb-6">
        <AlertCircle className="w-10 h-10 text-[#8B1538]" />
      </div>

      {/* رقم الخطأ */}
      <h1 className="text-6xl font-bold text-[#8B1538] mb-2">٤٠٤</h1>

      {/* العنوان */}
      <h2 className="text-xl font-semibold text-[#1A1A1A] mb-4">
        الصفحة غير موجودة
      </h2>

      {/* الوصف */}
      <p className="text-[#666] text-center mb-8 max-w-md leading-relaxed">
        عذراً، الصفحة التي تبحث عنها غير موجودة.
        <br />
        قد تكون قد نُقلت أو حُذفت.
      </p>

      {/* الأزرار */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          onClick={handleGoHome}
          className="bg-[#8B1538] hover:bg-[#722F37] text-white px-8 py-3 rounded-full transition-all duration-200 shadow-lg shadow-[#8B1538]/20 hover:shadow-[#8B1538]/40 flex items-center gap-2"
        >
          <Home className="w-5 h-5" />
          الرئيسية
        </Button>
        
        <Button
          onClick={() => window.history.back()}
          variant="outline"
          className="border-[#8B1538]/30 text-[#8B1538] hover:bg-[#8B1538]/5 px-8 py-3 rounded-full transition-all duration-200 flex items-center gap-2"
        >
          <ArrowRight className="w-5 h-5" />
          رجوع
        </Button>
      </div>

      {/* روابط مفيدة */}
      <div className="mt-12 text-center">
        <p className="text-sm text-[#999] mb-3">روابط مفيدة</p>
        <div className="flex gap-4 text-sm">
          <Link href="/" className="text-[#8B1538] hover:underline">الرئيسية</Link>
          <Link href="/marketplace" className="text-[#8B1538] hover:underline">السوق</Link>
          <Link href="/my-events" className="text-[#8B1538] hover:underline">مناسباتي</Link>
        </div>
      </div>
    </div>
  );
}
