/**
 * Client Login Page - صفحة دخول بوابة العميل (محفل)
 * مخصصة للعملاء الذين يريدون حجز الخدمات
 */

import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, Calendar, ShoppingBag } from 'lucide-react';
import { useAuth } from '@/_core/hooks/useAuth';
import { getLoginUrl } from '@/const';

export default function ClientLogin() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    // إذا كان المستخدم مسجل دخول، توجيهه لصفحة الحجوزات
    if (user && !loading) {
      setLocation('/my-bookings');
    }
  }, [user, loading, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-primary)]">
        <div className="text-white text-xl">جاري التحميل...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-primary)] p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center space-y-4">
          {/* Logo */}
          <div className="flex justify-center">
            <div className="w-24 h-24 bg-[var(--mahfal-primary)] rounded-full flex items-center justify-center">
              <Building2 className="w-12 h-12 text-white" />
            </div>
          </div>
          
          <CardTitle className="text-3xl font-bold text-[var(--mahfal-primary)]">
            بوابة العميل
          </CardTitle>
          <CardDescription className="text-lg">
            محفل - احجز خدماتك ومناسباتك بسهولة
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Features */}
          <div className="space-y-3 text-sm text-gray-600">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-[var(--mahfal-primary)]" />
              <span>حجز الخدمات والمناسبات</span>
            </div>
            <div className="flex items-center gap-3">
              <ShoppingBag className="w-5 h-5 text-[var(--mahfal-primary)]" />
              <span>تصفح السوق والعروض</span>
            </div>
            <div className="flex items-center gap-3">
              <Building2 className="w-5 h-5 text-[var(--mahfal-primary)]" />
              <span>إدارة حجوزاتك ومدفوعاتك</span>
            </div>
          </div>

          {/* Login Button */}
          <Button
            onClick={() => {
              window.location.href = getLoginUrl();
            }}
            className="w-full h-12 text-lg bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-primary)] hover:opacity-90"
          >
            تسجيل الدخول
          </Button>

          {/* Redirect Links */}
          <div className="text-center text-sm text-gray-500 space-y-2">
            <div>
              <span>مقدم خدمة؟ </span>
              <a href="/vendor/login" className="text-[var(--nasaq-primary-light)] hover:underline font-medium">
                دخول نسق
              </a>
            </div>
            <div>
              <a href="/" className="text-gray-600 hover:underline">
                ← العودة للصفحة الرئيسية
              </a>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
