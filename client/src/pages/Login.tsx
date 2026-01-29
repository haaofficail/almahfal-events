/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة تسجيل الدخول الموحدة - توجيه للبوابة المناسبة
 * Unified Login Page - Redirect to appropriate portal
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * هذه الصفحة تعرض خيارين للمستخدم:
 * 1. بوابة محفل (للعملاء) - بهوية عنابية
 * 2. بوابة نسق (للموردين) - بهوية بنفسجية
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { User, Store, ArrowLeft } from "lucide-react";

export default function Login() {
  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: 'linear-gradient(135deg, #FAFAF9 0%, #F5F5F4 50%, #FAFAF9 100%)'
      }}
      dir="rtl"
    >
      {/* Background Decorations */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute top-20 right-10 w-[400px] h-[400px] rounded-full blur-[120px]"
          style={{ background: 'rgba(139, 21, 56, 0.05)' }}
        />
        <div 
          className="absolute bottom-20 left-10 w-[300px] h-[300px] rounded-full blur-[100px]"
          style={{ background: 'rgba(139, 92, 246, 0.05)' }}
        />
      </div>

      <div className="w-full max-w-lg relative z-10">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-[#1C1917] mb-2">
            اختر طريقة الدخول
          </h1>
          <p className="text-[#78716C]">
            حدد البوابة المناسبة لك للمتابعة
          </p>
        </div>

        <div className="grid gap-6">
          {/* بوابة محفل - للعملاء */}
          <Link href="/auth/login">
            <Card 
              className="border-0 rounded-2xl overflow-hidden cursor-pointer transition-all hover:scale-[1.02] hover:shadow-xl group"
              style={{
                boxShadow: '0 4px 24px rgba(139, 21, 56, 0.08)'
              }}
            >
              <CardContent className="p-0">
                <div className="flex items-center gap-6 p-6">
                  <div 
                    className="w-20 h-20 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
                    style={{
                      background: 'linear-gradient(135deg, #8B1538 0%, #5a1a1a 100%)'
                    }}
                  >
                    <User className="w-10 h-10 text-white" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-[#5a1a1a] mb-1">بوابة محفل</h2>
                    <p className="text-[#78716C] text-sm mb-2">للعملاء وحجز الخدمات</p>
                    <p className="text-xs text-[#A8A29E]">
                      احجز خدمات المناسبات، تابع حجوزاتك، واستمتع بتجربة تخطيط مميزة
                    </p>
                  </div>
                  <ArrowLeft className="w-5 h-5 text-[#8B1538] opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* بوابة نسق - للموردين */}
          <Link href="/vendor/login">
            <Card 
              className="border-0 rounded-2xl overflow-hidden cursor-pointer transition-all hover:scale-[1.02] hover:shadow-xl group"
              style={{
                boxShadow: '0 4px 24px rgba(139, 92, 246, 0.08)'
              }}
            >
              <CardContent className="p-0">
                <div className="flex items-center gap-6 p-6">
                  <div 
                    className="w-20 h-20 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
                    style={{
                      background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)'
                    }}
                  >
                    <Store className="w-10 h-10 text-white" />
                  </div>
                  <div className="flex-1">
                    <h2 
                      className="text-xl font-bold mb-1"
                      style={{
                        background: 'linear-gradient(to left, #8B5CF6, #6366F1)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                      }}
                    >
                      بوابة نَسق
                    </h2>
                    <p className="text-[#78716C] text-sm mb-2">لمقدمي الخدمات</p>
                    <p className="text-xs text-[#A8A29E]">
                      أدر أعمالك، استقبل الحجوزات، وتابع أداء منشأتك
                    </p>
                  </div>
                  <ArrowLeft className="w-5 h-5 text-[#8B5CF6] opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Footer */}
        <div className="text-center mt-10">
          <Link href="/" className="text-sm text-[#78716C] hover:text-[#1C1917] hover:underline">
            العودة للصفحة الرئيسية
          </Link>
          <p className="text-xs text-[#A8A29E] mt-4">
            © {new Date().getFullYear()} محفل. جميع الحقوق محفوظة.
          </p>
        </div>
      </div>
    </div>
  );
}
