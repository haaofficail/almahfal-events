/**
 * Portal Selector - صفحة التوجيه المحايدة
 * الصفحة الرئيسية (/) التي تحتوي على روابط البوابات الأربع
 */

import { Link } from "wouter";
import { Building2, ShoppingBag, Store, Shield, Info } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function PortalSelector() {
  const portals = [
    {
      id: 'client',
      title: 'بوابة العميل',
      titleEn: 'Client Portal',
      description: 'محفل - حجز الخدمات والفعاليات',
      descriptionEn: 'Mahfal - Book services and events',
      icon: Building2,
      path: '/client',
      color: 'from-[#8B1538] to-[#A91D42]', // محفل
      logo: 'https://cdn.manus.space/kBCvBLwrmgRxGkYCpoLDrE/mahfal-logo-white-b9c8e7f4.svg',
    },
    {
      id: 'marketplace',
      title: 'بوابة السوق',
      titleEn: 'Marketplace Portal',
      description: 'محفل السوق - تصفح العروض والخدمات',
      descriptionEn: 'Mahfal Marketplace - Browse offers and services',
      icon: ShoppingBag,
      path: '/marketplace',
      color: 'from-[#8B1538] to-[#A91D42]', // محفل
      logo: 'https://cdn.manus.space/kBCvBLwrmgRxGkYCpoLDrE/mahfal-logo-white-b9c8e7f4.svg',
    },
    {
      id: 'nasaq',
      title: 'بوابة نسق',
      titleEn: 'Nasaq Portal',
      description: 'نسق - إدارة خدماتك ومنتجاتك',
      descriptionEn: 'Nasaq - Manage your services and products',
      icon: Store,
      path: '/nasaq',
      color: 'from-[#EC4899] to-[#8B5CF6]', // نسق
      logo: 'https://cdn.manus.space/kBCvBLwrmgRxGkYCpoLDrE/nasaq-logo-official-8e4e9c1e.png',
    },
    {
      id: 'admin',
      title: 'بوابة الأدمن',
      titleEn: 'Admin Portal',
      description: 'لوحة التحكم - إدارة النظام',
      descriptionEn: 'Admin Panel - System management',
      icon: Shield,
      path: '/admin',
      color: 'from-[#475569] to-[#64748B]', // أدمن
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            اختر البوابة المناسبة
          </h1>
          <p className="text-lg text-gray-600">
            Select the appropriate portal
          </p>
        </div>

        {/* Portal Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {portals.map((portal) => {
            const Icon = portal.icon;
            return (
              <Link key={portal.id} href={portal.path}>
                <Card className="group cursor-pointer hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-2 hover:border-gray-300 overflow-hidden">
                  {/* Gradient Header */}
                  <div className={`bg-gradient-to-r ${portal.color} p-8 text-white relative overflow-hidden`}>
                    {/* Background Pattern */}
                    <div className="absolute inset-0 opacity-10">
                      <div className="absolute inset-0" style={{
                        backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
                        backgroundSize: '20px 20px'
                      }} />
                    </div>

                    {/* Content */}
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-4">
                        <Icon className="w-12 h-12" />
                        {portal.logo && (
                          <img 
                            src={portal.logo} 
                            alt={portal.title}
                            className="h-8 object-contain"
                          />
                        )}
                      </div>
                      <h2 className="text-2xl font-bold mb-2">{portal.title}</h2>
                      <p className="text-sm opacity-90">{portal.titleEn}</p>
                    </div>
                  </div>

                  {/* Description */}
                  <CardContent className="p-6">
                    <p className="text-gray-700 mb-2 font-medium">{portal.description}</p>
                    <p className="text-gray-500 text-sm">{portal.descriptionEn}</p>
                    
                    {/* Arrow */}
                    <div className="mt-4 flex items-center text-gray-400 group-hover:text-gray-700 transition-colors">
                      <span className="text-sm font-medium">الدخول</span>
                      <svg 
                        className="w-4 h-4 mr-2 transform group-hover:translate-x-1 transition-transform" 
                        fill="none" 
                        viewBox="0 0 24 24" 
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* About Link */}
        <div className="text-center">
          <Link href="/about">
            <button className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors">
              <Info className="w-5 h-5" />
              <span>عن المنصة</span>
            </button>
          </Link>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-gray-500 text-sm">
          <p>© 2026 جميع الحقوق محفوظة</p>
        </div>
      </div>
    </div>
  );
}
