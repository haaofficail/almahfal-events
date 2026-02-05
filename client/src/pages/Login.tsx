/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة تسجيل الدخول - تصميم فاخر احترافي
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * تصميم يعكس هوية محفل الفاخرة مع تجربة مستخدم سلسة
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowLeft, Users, Briefcase, Sparkles } from "lucide-react";

export default function Login() {
  return (
    <div 
      className="min-h-screen flex flex-col relative overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at top, #1a0a0f 0%, #0a0506 50%, #000000 100%)'
      }}
      dir="rtl"
    >
      {/* خلفية زخرفية متحركة */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-96 h-96 bg-[#8B2131]/20 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="absolute bottom-20 left-10 w-80 h-80 bg-[#D4AF37]/15 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '6s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-[#8B2131]/10 to-transparent rounded-full blur-3xl" />
      </div>

      {/* نجوم متلألئة */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-[#D4AF37] rounded-full animate-pulse"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 2}s`,
              opacity: 0.3 + Math.random() * 0.7
            }}
          />
        ))}
      </div>

      {/* المحتوى الرئيسي */}
      <main className="flex-1 flex items-center justify-center px-4 py-12 relative z-10">
        <div className="w-full max-w-lg">
          {/* الشعار والعنوان */}
          <div className="text-center mb-12">
            {/* شعار محفل */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-[#D4AF37] to-[#8B2131] rounded-3xl blur-xl opacity-50 animate-pulse" />
                <div className="relative w-24 h-24 bg-gradient-to-br from-[#8B2131] via-[#6d1a27] to-[#5a1a1a] rounded-3xl flex items-center justify-center shadow-2xl border border-[#D4AF37]/20">
                  <span className="text-5xl font-bold text-[#D4AF37] drop-shadow-lg">م</span>
                  <Sparkles className="absolute -top-2 -right-2 w-5 h-5 text-[#D4AF37] animate-pulse" />
                </div>
              </div>
            </div>

            <h1 className="text-4xl font-bold mb-3 bg-gradient-to-l from-[#D4AF37] via-[#F5E6C8] to-[#D4AF37] bg-clip-text text-transparent drop-shadow-lg">
              محفل®
            </h1>
            <p className="text-[#D4AF37]/80 text-sm font-medium tracking-wide mb-2">
              منصة الفعاليات والمناسبات الفاخرة
            </p>
            <div className="flex items-center justify-center gap-2 text-white/60 text-xs">
              <div className="w-8 h-px bg-gradient-to-r from-transparent to-[#D4AF37]/50" />
              <span>اختر بوابتك</span>
              <div className="w-8 h-px bg-gradient-to-l from-transparent to-[#D4AF37]/50" />
            </div>
          </div>

          <div className="space-y-4">
            {/* بوابة محفل - للعملاء */}
            <Link href="/auth/login">
              <Card className="border-0 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl group bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-md border border-white/10">
                <CardContent className="p-0">
                  <div className="relative overflow-hidden">
                    {/* خلفية متحركة عند Hover */}
                    <div className="absolute inset-0 bg-gradient-to-r from-[#8B2131]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    
                    <div className="relative flex items-center gap-4 p-6">
                      {/* أيقونة فاخرة */}
                      <div className="relative">
                        <div className="absolute inset-0 bg-[#8B2131] rounded-2xl blur-lg opacity-50 group-hover:opacity-70 transition-opacity" />
                        <div className="relative w-16 h-16 bg-gradient-to-br from-[#8B2131] to-[#6d1a27] rounded-2xl flex items-center justify-center shadow-xl">
                          <Users className="w-7 h-7 text-white" />
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <h2 className="text-xl font-bold text-white mb-1 group-hover:text-[#D4AF37] transition-colors">
                          بوابة محفل
                        </h2>
                        <p className="text-sm text-white/60">
                          للعملاء وحجز الخدمات
                        </p>
                      </div>

                      <ArrowLeft className="w-6 h-6 text-[#D4AF37] group-hover:translate-x-[-4px] transition-transform" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* بوابة نسق - للموردين */}
            <Link href="/vendor/login">
              <Card className="border-0 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl group bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-md border border-white/10">
                <CardContent className="p-0">
                  <div className="relative overflow-hidden">
                    {/* خلفية متحركة عند Hover */}
                    <div className="absolute inset-0 bg-gradient-to-r from-[#8B5CF6]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    
                    <div className="relative flex items-center gap-4 p-6">
                      {/* أيقونة فاخرة */}
                      <div className="relative">
                        <div className="absolute inset-0 bg-[#8B5CF6] rounded-2xl blur-lg opacity-50 group-hover:opacity-70 transition-opacity" />
                        <div className="relative w-16 h-16 bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] rounded-2xl flex items-center justify-center shadow-xl">
                          <Briefcase className="w-7 h-7 text-white" />
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <h2 className="text-xl font-bold text-white mb-1 group-hover:text-[#D4AF37] transition-colors">
                          بوابة نَسق
                        </h2>
                        <p className="text-sm text-white/60">
                          لمقدمي الخدمات
                        </p>
                      </div>

                      <ArrowLeft className="w-6 h-6 text-[#D4AF37] group-hover:translate-x-[-4px] transition-transform" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>

          {/* رابط العودة */}
          <div className="text-center mt-8">
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-[#D4AF37] transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span>العودة للصفحة الرئيسية</span>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 px-4 py-6 text-center">
        <p className="text-xs text-white/40">
          © {new Date().getFullYear()} محفل® - جميع الحقوق محفوظة
        </p>
      </footer>
    </div>
  );
}
