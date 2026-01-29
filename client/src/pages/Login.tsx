/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة تسجيل الدخول الموحدة - Mobile-First Design
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * تصميم مضغوط للجوال (80% من المستخدمين)
 * الشعار الأبيض الكامل بدلاً من حرف م
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowLeft, Users, Briefcase } from "lucide-react";

export default function Login() {
  return (
    <div 
      className="min-h-screen flex flex-col"
      style={{
        background: 'linear-gradient(135deg, #FAFAF9 0%, #F5F5F4 50%, #FAFAF9 100%)'
      }}
      dir="rtl"
    >
      {/* Header مع الشعار الأبيض - مضغوط للجوال */}
      <header className="bg-gradient-to-br from-[#8B1538] via-[#6B102B] to-[#4A0D1E] pt-safe">
        <div className="px-4 py-8 text-center relative overflow-hidden">
          {/* خلفية زخرفية خفيفة */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
          </div>
          
          {/* الشعار الأبيض الكامل */}
          <div className="relative z-10">
            <img 
              src="/logo-white.png" 
              alt="محفل®" 
              className="h-10 w-auto mx-auto drop-shadow-lg"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const fallback = document.getElementById('login-logo-fallback');
                if (fallback) fallback.style.display = 'block';
              }}
            />
            <div id="login-logo-fallback" className="hidden">
              <h1 className="text-2xl font-bold text-white tracking-tight">محفل®</h1>
            </div>
            <p className="text-white/70 text-xs mt-2">منصة الفعاليات والمناسبات</p>
          </div>
        </div>
      </header>

      {/* المحتوى الرئيسي */}
      <main className="flex-1 px-4 py-6">
        <div className="max-w-md mx-auto">
          {/* العنوان - مضغوط */}
          <div className="text-center mb-6">
            <h1 className="text-lg font-bold text-[#1C1917] mb-1">
              اختر طريقة الدخول
            </h1>
            <p className="text-xs text-[#78716C]">
              حدد البوابة المناسبة لك
            </p>
          </div>

          <div className="space-y-3">
            {/* بوابة محفل - للعملاء */}
            <Link href="/auth/login">
              <Card className="border-0 rounded-xl overflow-hidden cursor-pointer transition-all active:scale-[0.98] hover:shadow-lg">
                <CardContent className="p-0">
                  <div className="flex items-center gap-3 p-4">
                    {/* أيقونة مضغوطة */}
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{
                        background: 'linear-gradient(135deg, #8B1538 0%, #5a1a1a 100%)'
                      }}
                    >
                      <Users className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h2 className="text-sm font-bold text-[#5a1a1a]">بوابة محفل</h2>
                      <p className="text-[10px] text-[#78716C]">للعملاء وحجز الخدمات</p>
                    </div>
                    <ArrowLeft className="w-4 h-4 text-[#8B1538]" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* بوابة نسق - للموردين */}
            <Link href="/vendor/login">
              <Card className="border-0 rounded-xl overflow-hidden cursor-pointer transition-all active:scale-[0.98] hover:shadow-lg">
                <CardContent className="p-0">
                  <div className="flex items-center gap-3 p-4">
                    {/* أيقونة مضغوطة */}
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{
                        background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)'
                      }}
                    >
                      <Briefcase className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h2 
                        className="text-sm font-bold"
                        style={{
                          background: 'linear-gradient(to left, #8B5CF6, #6366F1)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent'
                        }}
                      >
                        بوابة نَسق
                      </h2>
                      <p className="text-[10px] text-[#78716C]">لمقدمي الخدمات</p>
                    </div>
                    <ArrowLeft className="w-4 h-4 text-[#8B5CF6]" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer مضغوط */}
      <footer className="px-4 py-4 text-center pb-safe">
        <Link href="/" className="text-xs text-[#78716C] hover:text-[#1C1917]">
          العودة للصفحة الرئيسية
        </Link>
        <p className="text-[10px] text-[#A8A29E] mt-2">
          © {new Date().getFullYear()} محفل®
        </p>
      </footer>
    </div>
  );
}
