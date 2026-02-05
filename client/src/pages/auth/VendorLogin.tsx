/**
 * Vendor Login Page - صفحة دخول بوابة نسق
 * مخصصة لمقدمي الخدمات (الموردين)
 */

import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Store, BarChart3, Users } from 'lucide-react';
import { useAuth } from '@/_core/hooks/useAuth';
import { getLoginUrl } from '@/const';

export default function VendorLogin() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    // إذا كان المستخدم مسجل دخول، توجيهه لصفحة نسق
    if (user && !loading) {
      setLocation('/vendor/dashboard');
    }
  }, [user, loading, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#A78BFA] via-[#8B5CF6] to-[#6D28D9]">
        <div className="text-white text-xl">جاري التحميل...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#A78BFA] via-[#8B5CF6] to-[#6D28D9] p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center space-y-4">
          {/* Logo */}
          <div className="flex justify-center">
            <div className="w-24 h-24 bg-gradient-to-br from-[#A78BFA] to-[#8B5CF6] rounded-full flex items-center justify-center shadow-lg">
              <Store className="w-12 h-12 text-white" />
            </div>
          </div>
          
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-[#8B5CF6] to-[#6D28D9] bg-clip-text text-transparent">
            بوابة نسق
          </CardTitle>
          <CardDescription className="text-lg">
            نظام إدارة أعمالك المتكامل
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Features */}
          <div className="space-y-3 text-sm text-gray-600">
            <div className="flex items-center gap-3">
              <Store className="w-5 h-5 text-[#8B5CF6]" />
              <span>إدارة الخدمات والمنتجات</span>
            </div>
            <div className="flex items-center gap-3">
              <BarChart3 className="w-5 h-5 text-[#8B5CF6]" />
              <span>تقارير وإحصائيات متقدمة</span>
            </div>
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-[#8B5CF6]" />
              <span>إدارة العملاء والحجوزات</span>
            </div>
          </div>

          {/* Login Button */}
          <Button
            onClick={() => {
              window.location.href = getLoginUrl();
            }}
            className="w-full h-12 text-lg bg-gradient-to-r from-[#A78BFA] via-[#8B5CF6] to-[#6D28D9] hover:opacity-90 shadow-lg"
          >
            تسجيل الدخول
          </Button>

          {/* Redirect Links */}
          <div className="text-center text-sm text-gray-500 space-y-2">
            <div>
              <span>عميل؟ </span>
              <a href="/client/login" className="text-[#8B1538] hover:underline font-medium">
                دخول محفل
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
