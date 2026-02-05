/**
 * Portal Selector - صفحة اختيار البوابات الأرقى
 * تصميم احترافي فاخر مع مميزات مفصلة لكل بوابة
 */

import { Link } from "wouter";
import { 
  Building2, ShoppingBag, Store, Shield, 
  Check, Star, Users, TrendingUp, Sparkles, 
  Zap, Heart, Award, Clock, Shield as ShieldCheck 
} from "lucide-react";

export default function PortalSelector() {
  // البوابات الرئيسية مع مميزات مفصلة
  const mainPortals = [
    {
      id: 'marketplace',
      title: 'سوق محفل',
      subtitle: 'اكتشف وتسوق',
      description: 'استكشف آلاف الخدمات والعروض من مقدمي خدمات معتمدين',
      icon: ShoppingBag,
      path: '/marketplace',
      gradient: 'from-[#8B1538] via-[#A91D42] to-[#C72C5A]',
      iconBg: 'bg-[#8B1538]/10',
      iconColor: 'text-[#8B1538]',
      logo: 'https://cdn.manus.space/kBCvBLwrmgRxGkYCpoLDrE/mahfal-logo-white-b9c8e7f4.svg',
      badge: 'جديد',
      badgeColor: 'bg-amber-500',
      stats: { value: '500+', label: 'مقدم خدمة' },
      features: [
        { icon: Star, text: 'أفضل الأسعار والعروض الحصرية' },
        { icon: ShieldCheck, text: 'مقدمو خدمات معتمدون وموثوقون' },
        { icon: Heart, text: 'تقييمات حقيقية من عملاء سابقين' },
        { icon: Zap, text: 'بحث ذكي وفلاتر متقدمة' },
      ],
    },
    {
      id: 'client',
      title: 'محفل',
      subtitle: 'احجز وأنجز',
      description: 'احجز خدماتك وفعالياتك بسهولة وتابع طلباتك في مكان واحد',
      icon: Building2,
      path: '/client',
      gradient: 'from-[#8B1538] via-[#A91D42] to-[#C72C5A]',
      iconBg: 'bg-[#8B1538]/10',
      iconColor: 'text-[#8B1538]',
      logo: 'https://cdn.manus.space/kBCvBLwrmgRxGkYCpoLDrE/mahfal-logo-white-b9c8e7f4.svg',
      stats: { value: '98%', label: 'رضا العملاء' },
      features: [
        { icon: Zap, text: 'حجز فوري وتأكيد سريع' },
        { icon: Clock, text: 'إدارة ذكية لجميع حجوزاتك' },
        { icon: ShieldCheck, text: 'دفع آمن ومرن (نقدي، تحويل، أقساط)' },
        { icon: Award, text: 'خصومات وعروض حصرية للأعضاء' },
      ],
    },
    {
      id: 'nasaq',
      title: 'نسق',
      subtitle: 'أدر وطوّر',
      description: 'منصة إدارة احترافية لأعمالك - تحكم كامل في خدماتك وحجوزاتك',
      icon: Store,
      path: '/nasaq',
      gradient: 'from-[#EC4899] via-[#D946EF] to-[#8B5CF6]',
      iconBg: 'bg-[#EC4899]/10',
      iconColor: 'text-[#EC4899]',
      logo: 'https://cdn.manus.space/kBCvBLwrmgRxGkYCpoLDrE/nasaq-logo-official-8e4e9c1e.png',
      badge: 'للأعمال',
      badgeColor: 'bg-purple-600',
      stats: { value: '10K+', label: 'حجز شهرياً' },
      features: [
        { icon: TrendingUp, text: 'لوحة تحكم متقدمة وتقارير ذكية' },
        { icon: Users, text: 'إدارة العملاء والحجوزات بكفاءة' },
        { icon: Zap, text: 'أتمتة العمليات وتوفير الوقت' },
        { icon: Award, text: 'زيادة الإيرادات بنسبة 40%' },
      ],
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50/30">
      {/* Hero Section - أرقى وأكثر فخامة */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#8B1538] via-[#A91D42] to-[#8B1538]">
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_50%)]" />
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            animation: 'float 20s ease-in-out infinite'
          }} />
        </div>
        
        {/* Decorative Shapes */}
        <div className="absolute top-20 right-10 w-72 h-72 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        
        <div className="relative container mx-auto px-4 py-20 text-center text-white">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-6 py-3 rounded-full mb-8 shadow-lg">
            <Sparkles className="w-5 h-5 animate-pulse" />
            <span className="text-sm font-semibold tracking-wide">منصة محفل المتكاملة</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            اختر البوابة المناسبة
            <span className="block text-3xl md:text-5xl mt-4 text-white/90 font-normal">
              لبدء رحلتك الرقمية
            </span>
          </h1>
          
          <p className="text-lg md:text-2xl text-white/90 max-w-3xl mx-auto leading-relaxed">
            منصة شاملة لإدارة الفعاليات والخدمات - اختر البوابة التي تناسب احتياجاتك واستمتع بتجربة استثنائية
          </p>
          
          {/* Trust Indicators */}
          <div className="flex flex-wrap justify-center gap-8 mt-12">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              <span className="text-sm font-medium">+10,000 مستخدم نشط</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 fill-current" />
              <span className="text-sm font-medium">4.9/5 تقييم العملاء</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5" />
              <span className="text-sm font-medium">معتمد وموثوق</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Portals - بطاقات أرقى مع مميزات مفصلة */}
      <div className="container mx-auto px-4 -mt-16 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-20">
          {mainPortals.map((portal) => {
            const Icon = portal.icon;
            return (
              <Link key={portal.id} href={portal.path}>
                <div className="group relative bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 overflow-hidden border border-gray-100 cursor-pointer h-full flex flex-col">
                  {/* Header with Gradient */}
                  <div className={`relative bg-gradient-to-br ${portal.gradient} p-8 text-white`}>
                    {/* Badge */}
                    {portal.badge && (
                      <div className={`absolute top-4 left-4 ${portal.badgeColor} text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg`}>
                        {portal.badge}
                      </div>
                    )}
                    
                    {/* Logo */}
                    <div className="flex justify-center mb-6">
                      <div className="bg-white/20 backdrop-blur-md p-6 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <Icon className="w-12 h-12" />
                      </div>
                    </div>
                    
                    {/* Title */}
                    <h2 className="text-3xl font-bold text-center mb-2">{portal.title}</h2>
                    <p className="text-center text-white/90 text-sm font-medium mb-4">{portal.subtitle}</p>
                    
                    {/* Stats */}
                    <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 text-center">
                      <div className="text-3xl font-bold">{portal.stats.value}</div>
                      <div className="text-sm text-white/80">{portal.stats.label}</div>
                    </div>
                  </div>

                  {/* Body - المميزات */}
                  <div className="p-8 flex-1 flex flex-col">
                    <p className="text-gray-600 text-center mb-6 leading-relaxed">
                      {portal.description}
                    </p>
                    
                    {/* Features List */}
                    <div className="space-y-4 mb-8 flex-1">
                      {portal.features.map((feature, idx) => {
                        const FeatureIcon = feature.icon;
                        return (
                          <div key={idx} className="flex items-start gap-3 group/feature">
                            <div className={`${portal.iconBg} ${portal.iconColor} p-2 rounded-lg shrink-0 group-hover/feature:scale-110 transition-transform`}>
                              <FeatureIcon className="w-4 h-4" />
                            </div>
                            <span className="text-sm text-gray-700 leading-relaxed">{feature.text}</span>
                          </div>
                        );
                      })}
                    </div>
                    
                    {/* CTA Button */}
                    <button className={`w-full bg-gradient-to-r ${portal.gradient} text-white font-semibold py-4 px-6 rounded-xl hover:shadow-lg transition-all duration-300 group-hover:scale-105 flex items-center justify-center gap-2`}>
                      <span>ابدأ الآن</span>
                      <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                    </button>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Admin Portal - بسيط تحت */}
        <div className="max-w-md mx-auto">
          <Link href={adminPortal.path}>
            <div className={`group bg-gradient-to-r ${adminPortal.gradient} text-white rounded-2xl p-6 hover:shadow-xl transition-all duration-300 cursor-pointer flex items-center gap-4`}>
              <div className="bg-white/20 p-3 rounded-xl">
                <adminPortal.icon className="w-6 h-6" />
              </div>
              <span className="text-lg font-semibold">{adminPortal.title}</span>
              <div className="mr-auto opacity-0 group-hover:opacity-100 transition-opacity">
                →
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* CSS Animation */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
      `}</style>
    </div>
  );
}
