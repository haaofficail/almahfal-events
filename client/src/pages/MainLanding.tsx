/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * الصفحة الرئيسية - توزيع على الأنظمة الثلاثة
 * Main Landing Page - Distribution to Three Systems
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Calendar, ShoppingBag, Building2, 
  ArrowLeft, Sparkles, CheckCircle2,
  Users, Package, TrendingUp
} from "lucide-react";

export default function MainLanding() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="w-8 h-8 text-purple-600" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                منصة محفل
              </h1>
            </div>
            <Button variant="outline" className="gap-2">
              <Users className="w-4 h-4" />
              تسجيل الدخول
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-4xl mx-auto space-y-6">
          <h2 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
            منصة متكاملة لتنظيم
            <span className="block bg-gradient-to-r from-[var(--mahfal-primary)] via-purple-600 to-blue-600 bg-clip-text text-transparent">
              المناسبات والحجوزات
            </span>
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            نظام شامل يجمع بين تخطيط المناسبات، السوق الإلكتروني، وإدارة المنشآت في منصة واحدة
          </p>
          
          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-12 max-w-3xl mx-auto">
            <div className="flex items-center gap-3 bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-gray-200">
              <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0" />
              <span className="text-sm font-medium text-gray-700">تخطيط ذكي للمناسبات</span>
            </div>
            <div className="flex items-center gap-3 bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-gray-200">
              <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0" />
              <span className="text-sm font-medium text-gray-700">سوق متكامل للخدمات</span>
            </div>
            <div className="flex items-center gap-3 bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-gray-200">
              <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0" />
              <span className="text-sm font-medium text-gray-700">إدارة احترافية للموردين</span>
            </div>
          </div>
        </div>
      </section>

      {/* Systems Cards */}
      <section className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          
          {/* محفل - للعملاء */}
          <Card className="group hover:shadow-2xl transition-all duration-300 border-2 hover:border-[var(--mahfal-primary)] overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-gold)]" />
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div className="p-4 bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] rounded-2xl shadow-lg">
                  <Calendar className="w-10 h-10 text-white" />
                </div>
                <div className="text-right">
                  <h3 className="text-2xl font-bold text-[var(--mahfal-primary)]">محفل</h3>
                  <p className="text-sm text-gray-500">للعملاء</p>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-gray-600 leading-relaxed">
                  خطط لمناسباتك بذكاء مع أدوات تنظيم متقدمة، إدارة المهام، والميزانية
                </p>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle2 className="w-4 h-4 text-[var(--mahfal-primary)]" />
                    <span>تخطيط المناسبات بالذكاء الاصطناعي</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle2 className="w-4 h-4 text-[var(--mahfal-primary)]" />
                    <span>إدارة المهام والميزانية</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle2 className="w-4 h-4 text-[var(--mahfal-primary)]" />
                    <span>التواصل مع الموردين</span>
                  </div>
                </div>
              </div>

              <Link href="/client">
                <Button className="w-full bg-gradient-to-r from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] hover:from-[#6B0F28] hover:to-[#B8941F] text-white shadow-lg group-hover:shadow-xl transition-all">
                  ابدأ التخطيط
                  <ArrowLeft className="w-4 h-4 mr-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* السوق - للتصفح */}
          <Card className="group hover:shadow-2xl transition-all duration-300 border-2 hover:border-blue-500 overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-purple-500 to-violet-500" />
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div className="p-4 bg-gradient-to-br from-purple-500 to-violet-500 rounded-2xl shadow-lg">
                  <ShoppingBag className="w-10 h-10 text-white" />
                </div>
                <div className="text-right">
                  <h3 className="text-2xl font-bold text-blue-600">السوق</h3>
                  <p className="text-sm text-gray-500">للتصفح والشراء</p>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-gray-600 leading-relaxed">
                  تصفح آلاف الخدمات والمنتجات من موردين موثوقين لجميع أنواع المناسبات
                </p>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle2 className="w-4 h-4 text-blue-600" />
                    <span>آلاف الخدمات المتنوعة</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle2 className="w-4 h-4 text-blue-600" />
                    <span>موردون موثوقون ومعتمدون</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle2 className="w-4 h-4 text-blue-600" />
                    <span>حجز وشراء آمن</span>
                  </div>
                </div>
              </div>

              <Link href="/souq">
                <Button className="w-full bg-gradient-to-r from-purple-500 to-violet-500 hover:from-blue-600 hover:to-cyan-600 text-white shadow-lg group-hover:shadow-xl transition-all">
                  تصفح السوق
                  <ArrowLeft className="w-4 h-4 mr-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* نسق - للموردين */}
          <Card className="group hover:shadow-2xl transition-all duration-300 border-2 hover:border-purple-500 overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-purple-600 to-pink-600" />
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div className="p-4 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl shadow-lg">
                  <Building2 className="w-10 h-10 text-white" />
                </div>
                <div className="text-right">
                  <h3 className="text-2xl font-bold text-purple-600">نسق</h3>
                  <p className="text-sm text-gray-500">للموردين</p>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-gray-600 leading-relaxed">
                  نظام إدارة متكامل للموردين لإدارة الحجوزات، العروض، والمبيعات بكفاءة
                </p>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle2 className="w-4 h-4 text-purple-600" />
                    <span>إدارة الحجوزات والعروض</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle2 className="w-4 h-4 text-purple-600" />
                    <span>تقارير وإحصائيات متقدمة</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle2 className="w-4 h-4 text-purple-600" />
                    <span>الظهور في السوق</span>
                  </div>
                </div>
              </div>

              <Link href="/facility">
                <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg group-hover:shadow-xl transition-all">
                  ابدأ البيع
                  <ArrowLeft className="w-4 h-4 mr-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>

        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="max-w-5xl mx-auto bg-white/60 backdrop-blur-sm rounded-3xl border border-gray-200 p-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="space-y-2">
              <div className="flex items-center justify-center">
                <Users className="w-8 h-8 text-purple-600" />
              </div>
              <p className="text-4xl font-bold text-gray-900">10,000+</p>
              <p className="text-gray-600">مستخدم نشط</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-center">
                <Package className="w-8 h-8 text-blue-600" />
              </div>
              <p className="text-4xl font-bold text-gray-900">500+</p>
              <p className="text-gray-600">مورد موثوق</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-center">
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
              <p className="text-4xl font-bold text-gray-900">50,000+</p>
              <p className="text-gray-600">حجز ناجح</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-purple-400" />
                <h3 className="text-xl font-bold">منصة محفل</h3>
              </div>
              <p className="text-gray-400 text-sm">
                منصة متكاملة لتنظيم المناسبات والحجوزات
              </p>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-bold text-lg">روابط سريعة</h4>
              <div className="space-y-2 text-sm">
                <Link href="/client">
                  <a className="block text-gray-400 hover:text-white transition-colors">محفل - للعملاء</a>
                </Link>
                <Link href="/souq">
                  <a className="block text-gray-400 hover:text-white transition-colors">السوق</a>
                </Link>
                <Link href="/facility">
                  <a className="block text-gray-400 hover:text-white transition-colors">نسق - للموردين</a>
                </Link>
                <Link href="/about">
                  <a className="block text-gray-400 hover:text-white transition-colors">من نحن</a>
                </Link>
                <Link href="/terms">
                  <a className="block text-gray-400 hover:text-white transition-colors">الشروط والأحكام</a>
                </Link>
              </div>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-bold text-lg">تواصل معنا</h4>
              <p className="text-gray-400 text-sm">
                للاستفسارات والدعم الفني
              </p>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 text-center">
            <p className="text-gray-400 text-sm">
              © 2026 منصة محفل. جميع الحقوق محفوظة.
            </p>
            <p className="text-gray-500 text-xs mt-2">
              مدعوم بنظام نسق
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
