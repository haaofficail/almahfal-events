/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة 404 - الصفحة غير موجودة
 * Not Found Page - يدعم كلا البوابتين (محفل ونسق)
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { Button } from "@/components/ui/button";
import { Home, AlertCircle, ArrowRight } from "lucide-react";
import { useLocation, Link } from "wouter";

// ألوان محفل
const MAHFAL_COLORS = {
  maroon: "var(--mahfal-primary)",
  maroonDark: "var(--mahfal-gradient-end)",
  gradient: "linear-gradient(135deg, var(--mahfal-primary) 0%, var(--mahfal-gradient-end) 100%)",
};

// ألوان نسق
const NASAQ_COLORS = {
  violet: "var(--souq-primary-light)",
  indigo: "#6366F1",
  gradient: "linear-gradient(to left, var(--color-accent), #6366F1)",
};

export default function NotFound() {
  const [location, setLocation] = useLocation();
  
  // تحديد إذا كان المستخدم في قسم نسق
  const isNasaqSection = location.startsWith('/vendor') || location.startsWith('/nasaq');
  
  const primaryColor = isNasaqSection ? NASAQ_COLORS.violet : MAHFAL_COLORS.maroon;
  const darkColor = isNasaqSection ? NASAQ_COLORS.indigo : MAHFAL_COLORS.maroonDark;
  const gradient = isNasaqSection ? NASAQ_COLORS.gradient : MAHFAL_COLORS.gradient;
  const brandName = isNasaqSection ? 'نَسق' : 'محفل';
  const homeUrl = isNasaqSection ? '/nasaq' : '/';

  const handleGoHome = () => {
    setLocation(homeUrl);
  };

  return (
    <div 
      className="min-h-screen w-full flex flex-col items-center justify-center px-4" 
      dir="rtl"
      style={{
        background: isNasaqSection 
          ? 'var(--nasaq-gradient-soft)'
          : "var(--background)"
      }}
    >
      {/* الشعار */}
      <Link href={homeUrl}>
        <div className="mb-8">
          <span 
            className="text-3xl font-bold tracking-tight"
            style={{
              background: gradient,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            {brandName}
          </span>
        </div>
      </Link>

      {/* أيقونة الخطأ */}
      <div 
        className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
        style={{ backgroundColor: `${primaryColor}15` }}
      >
        <AlertCircle className="w-10 h-10" style={{ color: primaryColor }} />
      </div>

      {/* رقم الخطأ */}
      <h1 
        className="text-6xl font-bold mb-2"
        style={{ color: primaryColor }}
      >
        ٤٠٤
      </h1>

      {/* العنوان */}
      <h2 className="text-xl font-semibold text-foreground mb-4">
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
          className="text-white px-8 py-3 rounded-full transition-all duration-200 shadow-lg flex items-center gap-2"
          style={{ 
            background: gradient,
            boxShadow: `0 4px 14px ${primaryColor}30`
          }}
        >
          <Home className="w-5 h-5" />
          الرئيسية
        </Button>
        
        <Button
          onClick={() => window.history.back()}
          variant="outline"
          className="px-8 py-3 rounded-full transition-all duration-200 flex items-center gap-2"
          style={{ 
            borderColor: `${primaryColor}30`,
            color: primaryColor
          }}
        >
          <ArrowRight className="w-5 h-5" />
          رجوع
        </Button>
      </div>

      {/* روابط مفيدة */}
      <div className="mt-12 text-center">
        <p className="text-sm text-[#999] mb-3">روابط مفيدة</p>
        <div className="flex gap-4 text-sm">
          {isNasaqSection ? (
            <>
              <Link href="/nasaq" className="hover:underline" style={{ color: primaryColor }}>الرئيسية</Link>
              <Link href="/vendor/login" className="hover:underline" style={{ color: primaryColor }}>تسجيل الدخول</Link>
              <Link href="/vendor/register" className="hover:underline" style={{ color: primaryColor }}>إنشاء حساب</Link>
            </>
          ) : (
            <>
              <Link href="/" className="hover:underline" style={{ color: primaryColor }}>الرئيسية</Link>
              <Link href="/souq" className="hover:underline" style={{ color: primaryColor }}>السوق</Link>
              <Link href="/mahfal/events" className="hover:underline" style={{ color: primaryColor }}>مناسباتي</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
