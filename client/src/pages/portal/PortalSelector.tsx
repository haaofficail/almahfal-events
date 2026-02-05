/**
 * Portal Selector - صفحة اختيار البوابات المحفزة
 * تصميم احترافي يُفهم في 3 ثوانٍ - محفز للاشتراك
 */

import { Link } from "wouter";
import { Building2, ShoppingBag, Store, Shield, ArrowLeft, Sparkles, TrendingUp, Zap } from "lucide-react";

export default function PortalSelector() {
  // البوابات الرئيسية - في الأعلى مع شرح محفز
  const mainPortals = [
    {
      id: 'marketplace',
      title: 'سوق محفل',
      subtitle: 'تصفح واختر',
      description: 'اكتشف آلاف العروض والخدمات من مقدمي الخدمات المعتمدين',
      benefit: '💎 أفضل الأسعار والعروض الحصرية',
      icon: ShoppingBag,
      path: '/marketplace',
      gradient: 'from-[#8B1538] via-[#A91D42] to-[#C72C5A]',
      iconBg: 'bg-[#8B1538]/10',
      iconColor: 'text-[#8B1538]',
      logo: 'https://cdn.manus.space/kBCvBLwrmgRxGkYCpoLDrE/mahfal-logo-white-b9c8e7f4.svg',
      badge: 'جديد',
      badgeColor: 'bg-amber-500',
    },
    {
      id: 'client',
      title: 'محفل',
      subtitle: 'احجز وأنجز',
      description: 'احجز خدماتك وفعالياتك بسهولة وتابع طلباتك في مكان واحد',
      benefit: '⚡ حجز فوري وإدارة ذكية لفعالياتك',
      icon: Building2,
      path: '/client',
      gradient: 'from-[#8B1538] via-[#A91D42] to-[#C72C5A]',
      iconBg: 'bg-[#8B1538]/10',
      iconColor: 'text-[#8B1538]',
      logo: 'https://cdn.manus.space/kBCvBLwrmgRxGkYCpoLDrE/mahfal-logo-white-b9c8e7f4.svg',
    },
    {
      id: 'nasaq',
      title: 'نسق',
      subtitle: 'أدر وطوّر',
      description: 'منصة إدارة احترافية لأعمالك - تحكم كامل في خدماتك وحجوزاتك',
      benefit: '📊 لوحة تحكم متقدمة وتقارير ذكية',
      icon: Store,
      path: '/nasaq',
      gradient: 'from-[#EC4899] via-[#D946EF] to-[#8B5CF6]',
      iconBg: 'bg-[#EC4899]/10',
      iconColor: 'text-[#EC4899]',
      logo: 'https://cdn.manus.space/kBCvBLwrmgRxGkYCpoLDrE/nasaq-logo-official-8e4e9c1e.png',
      badge: 'للأعمال',
      badgeColor: 'bg-purple-600',
    },
  ];

  // بوابة الأدمن - تحت بدون شرح
  const adminPortal = {
    id: 'admin',
    title: 'لوحة التحكم',
    icon: Shield,
    path: '/admin',
    gradient: 'from-slate-600 to-slate-700',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#8B1538] via-[#A91D42] to-[#8B1538] text-white">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '30px 30px'
          }} />
        </div>
        
        <div className="relative container mx-auto px-4 py-16 text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">منصة محفل المتكاملة</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            اختر البوابة المناسبة
          </h1>
          <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto">
            منصة شاملة لإدارة الفعاليات والخدمات - اختر البوابة التي تناسب احتياجاتك
          </p>
        </div>
      </div>

      {/* Main Portals - Grid 3 أعمدة */}
      <div className="container mx-auto px-4 -mt-12 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {mainPortals.map((portal) => {
            const Icon = portal.icon;
            return (
              <Link key={portal.id} href={portal.path}>
                <div className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 overflow-hidden border border-gray-100 cursor-pointer h-full">
                  {/* Badge */}
                  {portal.badge && (
                    <div className={`absolute top-4 left-4 z-10 ${portal.badgeColor} text-white px-3 py-1 rounded-full text-xs font-bold`}>
                      {portal.badge}
                    </div>
                  )}

                  {/* Icon Section */}
                  <div className="p-8 text-center">
                    <div className={`w-20 h-20 ${portal.iconBg} rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                      <Icon className={`w-10 h-10 ${portal.iconColor}`} />
                    </div>
                    
                    {/* Logo */}
                    {portal.logo && (
                      <img 
                        src={portal.logo} 
                        alt={portal.title}
                        className="h-6 object-contain mx-auto mb-4 opacity-60"
                      />
                    )}

                    <h2 className="text-2xl font-bold text-gray-900 mb-1">{portal.title}</h2>
                    <p className={`text-sm font-medium ${portal.iconColor} mb-4`}>{portal.subtitle}</p>
                  </div>

                  {/* Description Section */}
                  <div className="px-8 pb-8">
                    <p className="text-gray-700 text-sm leading-relaxed mb-4 min-h-[3rem]">
                      {portal.description}
                    </p>

                    {/* Benefit Badge */}
                    <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-3 mb-6">
                      <p className="text-xs text-gray-700 font-medium text-center">
                        {portal.benefit}
                      </p>
                    </div>

                    {/* CTA Button */}
                    <div className={`bg-gradient-to-r ${portal.gradient} text-white rounded-xl p-4 flex items-center justify-between group-hover:shadow-lg transition-shadow`}>
                      <span className="font-bold">ابدأ الآن</span>
                      <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    </div>
                  </div>

                  {/* Hover Gradient Border */}
                  <div className={`absolute inset-0 bg-gradient-to-r ${portal.gradient} opacity-0 group-hover:opacity-5 transition-opacity pointer-events-none`} />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Stats Section - محفز للاشتراك */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-8 mb-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-[#8B1538]" />
                <p className="text-3xl font-bold text-gray-900">500+</p>
              </div>
              <p className="text-gray-600 text-sm">مقدم خدمة معتمد</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <Zap className="w-5 h-5 text-[#8B1538]" />
                <p className="text-3xl font-bold text-gray-900">10,000+</p>
              </div>
              <p className="text-gray-600 text-sm">حجز ناجح</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-[#8B1538]" />
                <p className="text-3xl font-bold text-gray-900">98%</p>
              </div>
              <p className="text-gray-600 text-sm">رضا العملاء</p>
            </div>
          </div>
        </div>

        {/* Admin Portal - تحت بدون شرح */}
        <div className="max-w-md mx-auto">
          <Link href={adminPortal.path}>
            <div className="group bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden border border-gray-200 cursor-pointer">
              <div className={`bg-gradient-to-r ${adminPortal.gradient} p-4 flex items-center justify-between text-white`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <Shield className="w-5 h-5" />
                  </div>
                  <span className="font-bold">{adminPortal.title}</span>
                </div>
                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              </div>
            </div>
          </Link>
        </div>

        {/* Footer */}
        <div className="text-center mt-16 text-gray-500 text-sm">
          <p>© 2026 منصة محفل - جميع الحقوق محفوظة</p>
        </div>
      </div>
    </div>
  );
}
