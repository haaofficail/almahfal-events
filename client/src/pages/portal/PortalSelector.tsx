/**
 * Portal Selector - صفحة اختيار البوابات
 * توضيح واضح للمحتوى الفعلي داخل كل بوابة
 */

import { Link } from "wouter";
import { 
  Building2, ShoppingBag, Store, Shield, 
  Check, Star, Users, TrendingUp, Sparkles, 
  Zap, Heart, Award, Clock, Shield as ShieldCheck,
  Calendar, CreditCard, MessageSquare, FileText,
  BarChart3, Settings, Package, UserCheck
} from "lucide-react";

export default function PortalSelector() {
  // البوابات الرئيسية مع توضيح المحتوى الفعلي
  const mainPortals = [
    {
      id: 'marketplace',
      title: 'سوق محفل',
      subtitle: 'تصفح واشترِ',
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
      
      // ماذا ستجد داخل السوق؟
      whatInside: {
        title: 'ماذا ستجد في السوق؟',
        items: [
          { icon: Package, text: 'آلاف الخدمات والمنتجات', detail: 'قاعات، تجهيزات، تصوير، ضيافة، وأكثر' },
          { icon: Star, text: 'مقارنة الأسعار والعروض', detail: 'قارن بين مقدمي الخدمات واختر الأفضل' },
          { icon: ShieldCheck, text: 'تقييمات حقيقية', detail: 'آراء عملاء سابقين وتقييمات موثوقة' },
          { icon: Zap, text: 'بحث وفلاتر متقدمة', detail: 'ابحث حسب الموقع، السعر، التاريخ، والتقييم' },
        ]
      },
      
      features: [
        '500+ مقدم خدمة معتمد',
        'أسعار تنافسية وعروض حصرية',
        'حجز فوري وتأكيد سريع',
        'دفع آمن ومرن'
      ],
    },
    {
      id: 'client',
      title: 'محفل',
      subtitle: 'حجوزاتي وملفي',
      description: 'إدارة كاملة لحجوزاتك ومدفوعاتك وتقويمك في مكان واحد',
      icon: Building2,
      path: '/client',
      gradient: 'from-[#8B1538] via-[#A91D42] to-[#C72C5A]',
      iconBg: 'bg-[#8B1538]/10',
      iconColor: 'text-[#8B1538]',
      logo: 'https://cdn.manus.space/kBCvBLwrmgRxGkYCpoLDrE/mahfal-logo-white-b9c8e7f4.svg',
      stats: { value: '98%', label: 'رضا العملاء' },
      
      // ماذا تستطيع أن تفعل في محفل؟
      whatInside: {
        title: 'ماذا تستطيع أن تفعل؟',
        items: [
          { icon: Calendar, text: 'حجوزاتي', detail: 'عرض وإدارة جميع حجوزاتك (قادمة، سابقة، ملغاة)' },
          { icon: CreditCard, text: 'مدفوعاتي', detail: 'تتبع الدفعات والأقساط ورفع إثباتات الدفع' },
          { icon: Calendar, text: 'تقويمي', detail: 'جدول زمني لجميع فعالياتك ومواعيدك' },
          { icon: MessageSquare, text: 'رسائلي', detail: 'تواصل مباشر مع مقدمي الخدمات' },
        ]
      },
      
      features: [
        'إدارة ذكية لجميع حجوزاتك',
        'تتبع الدفعات والأقساط',
        'تقويم تفاعلي لفعالياتك',
        'تواصل سريع مع المقدمين'
      ],
    },
    {
      id: 'nasaq',
      title: 'نسق',
      subtitle: 'لوحة التحكم',
      description: 'منصة إدارة احترافية لأعمالك - تحكم كامل في خدماتك وحجوزاتك وعملائك',
      icon: Store,
      path: '/nasaq',
      gradient: 'from-[#EC4899] via-[#D946EF] to-[#8B5CF6]',
      iconBg: 'bg-[#EC4899]/10',
      iconColor: 'text-[#EC4899]',
      logo: 'https://cdn.manus.space/kBCvBLwrmgRxGkYCpoLDrE/nasaq-logo-official-8e4e9c1e.png',
      badge: 'للأعمال',
      badgeColor: 'bg-purple-600',
      stats: { value: '10K+', label: 'حجز شهرياً' },
      
      // ماذا تدير في نسق؟
      whatInside: {
        title: 'ماذا تدير في نسق؟',
        items: [
          { icon: BarChart3, text: 'لوحة التحكم', detail: 'KPIs، إحصائيات، وتقارير ذكية في الوقت الفعلي' },
          { icon: Calendar, text: 'الحجوزات', detail: 'إدارة الحجوزات (معلقة، مؤكدة، ملغاة) وتتبع الحالات' },
          { icon: UserCheck, text: 'العملاء', detail: 'قاعدة بيانات العملاء، التواصل، والتقييمات' },
          { icon: Package, text: 'الخدمات', detail: 'إضافة وتعديل خدماتك، الأسعار، والتوفر' },
        ]
      },
      
      features: [
        'لوحة تحكم متقدمة وتقارير',
        'إدارة الحجوزات والعملاء',
        'نظام دفع مرن (نقدي، أقساط)',
        'زيادة الإيرادات بنسبة 40%'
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
      {/* Hero Section */}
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

        {/* Hero Content */}
        <div className="relative container mx-auto px-4 py-20 text-center text-white">
          <div className="inline-flex items-center gap-2 px-6 py-2 bg-white/10 backdrop-blur-sm rounded-full mb-6 border border-white/20">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">منصة محفل المتكاملة</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            اختر البوابة المناسبة
            <br />
            <span className="text-white/90">لبدء رحلتك الرقمية</span>
          </h1>
          
          <p className="text-xl text-white/90 max-w-3xl mx-auto mb-8">
            منصة شاملة لإدارة الفعاليات والخدمات - اختر البوابة التي تناسب احتياجاتك واستمتع بتجربة استثنائية
          </p>

          {/* Trust Indicators */}
          <div className="flex items-center justify-center gap-8 text-white/90">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              <span className="text-sm">+10,000 مستخدم نشط</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 fill-current" />
              <span className="text-sm">4.9/5 تقييم</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5" />
              <span className="text-sm">معتمد وموثوق</span>
            </div>
          </div>
        </div>

        {/* Decorative Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="currentColor" className="text-gray-50"/>
          </svg>
        </div>
      </div>

      {/* Main Portals */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          {mainPortals.map((portal) => (
            <Link key={portal.id} href={portal.path}>
              <div className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 h-full flex flex-col">
                {/* Badge */}
                {portal.badge && (
                  <div className="absolute top-4 left-4 z-10">
                    <span className={`${portal.badgeColor} text-white text-xs font-bold px-3 py-1 rounded-full`}>
                      {portal.badge}
                    </span>
                  </div>
                )}

                {/* Header with Gradient */}
                <div className={`relative bg-gradient-to-br ${portal.gradient} p-8 text-white`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className={`${portal.iconBg} p-4 rounded-2xl backdrop-blur-sm`}>
                      <portal.icon className="w-8 h-8 text-white" />
                    </div>
                    {portal.logo && (
                      <img src={portal.logo} alt={portal.title} className="h-8 object-contain" />
                    )}
                  </div>
                  
                  <h2 className="text-3xl font-bold mb-2">{portal.title}</h2>
                  <p className="text-white/90 text-sm mb-4">{portal.subtitle}</p>
                  <p className="text-white/80 text-sm leading-relaxed">{portal.description}</p>
                  
                  {/* Stats */}
                  <div className="mt-6 inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/20">
                    <TrendingUp className="w-4 h-4" />
                    <span className="font-bold">{portal.stats.value}</span>
                    <span className="text-sm text-white/80">{portal.stats.label}</span>
                  </div>
                </div>

                {/* What's Inside Section - الجزء الأهم */}
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Sparkles className={`w-5 h-5 ${portal.iconColor}`} />
                    {portal.whatInside.title}
                  </h3>
                  
                  <div className="space-y-3 mb-6">
                    {portal.whatInside.items.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                        <div className={`${portal.iconBg} p-2 rounded-lg flex-shrink-0`}>
                          <item.icon className={`w-4 h-4 ${portal.iconColor}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-900 text-sm">{item.text}</p>
                          <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">{item.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Features List */}
                  <div className="mt-auto pt-4 border-t border-gray-100">
                    <div className="grid grid-cols-1 gap-2">
                      {portal.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                          <Check className={`w-4 h-4 ${portal.iconColor} flex-shrink-0`} />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* CTA Button */}
                  <button className={`mt-6 w-full bg-gradient-to-r ${portal.gradient} text-white font-semibold py-3 px-6 rounded-xl hover:scale-105 transition-transform flex items-center justify-center gap-2 group-hover:shadow-lg`}>
                    <Sparkles className="w-4 h-4" />
                    <span>ابدأ الآن</span>
                  </button>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Admin Portal - تحت بدون شرح */}
        <div className="max-w-md mx-auto">
          <Link href={adminPortal.path}>
            <div className={`bg-gradient-to-r ${adminPortal.gradient} rounded-xl p-6 text-white hover:scale-105 transition-transform cursor-pointer shadow-lg`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="bg-white/10 p-3 rounded-lg backdrop-blur-sm">
                    <adminPortal.icon className="w-6 h-6" />
                  </div>
                  <span className="text-lg font-semibold">{adminPortal.title}</span>
                </div>
                <div className="text-white/60">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </div>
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
