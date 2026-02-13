/**
 * Portal Selector - Landing Page احترافية مستوحاة من تصميم ركاز
 * تصميم بسيط، واضح، ومحفز للاشتراك
 */

import { Link } from "wouter";
import { 
  Building2, ShoppingBag, Store, Shield, 
  Check, Star, Users, TrendingUp, Sparkles, 
  Zap, Heart, Award, Clock, Shield as ShieldCheck,
  Calendar, CreditCard, MessageSquare, FileText,
  BarChart3, Settings, Package, UserCheck, ArrowLeft,
  CheckCircle2, XCircle, Smartphone, Bell, Mail, MessageCircle
} from "lucide-react";

export default function PortalSelector() {
  return (
    <div className="min-h-screen bg-white" dir="rtl">
      {/* Navigation - شفاف وبسيط */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <img 
                src="https://cdn.manus.space/kBCvBLwrmgRxGkYCpoLDrE/mahfal-logo-white-b9c8e7f4.svg" 
                alt="محفل" 
                className="h-8"
              />
            </div>

            {/* Nav Links */}
            <div className="hidden md:flex items-center gap-6 text-sm">
              <a href="#features" className="text-gray-700 hover:text-[var(--color-info)] transition-colors">المميزات</a>
              <a href="#how-it-works" className="text-gray-700 hover:text-[var(--color-info)] transition-colors">كيف يعمل</a>
              <a href="#portals" className="text-gray-700 hover:text-[var(--color-info)] transition-colors">البوابات</a>
              <a href="#faq" className="text-gray-700 hover:text-[var(--color-info)] transition-colors">الأسئلة الشائعة</a>
            </div>

            {/* CTAs */}
            <div className="flex items-center gap-3">
              <Link href="/client/login">
                <button className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-[var(--color-info)] transition-colors border-2 border-dashed border-[var(--color-info)] rounded-lg hover:bg-[var(--color-info)]/5">
                  تسجيل الدخول
                </button>
              </Link>
              <Link href="/souq">
                <button className="px-5 py-2 text-sm font-bold text-white bg-[var(--color-info)] hover:bg-[var(--color-info-dark)] rounded-lg transition-all hover:scale-105 shadow-md">
                  ابدأ مجاناً
                </button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section - بسيط ومباشر */}
      <section className="pt-32 pb-20 bg-gradient-to-br from-white via-gray-50 to-[var(--color-info)]/5">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text */}
            <div className="text-center lg:text-right">
              <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                حجوزات أكثر
                <br />
                <span className="text-[var(--color-info)]">بدون تعقيد</span>
              </h1>
              
              <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                منصة محفل لإدارة الحجوزات والفعاليات، توفر لك موقع إلكتروني لاستعراض خدماتك، دفع أونلاين، تنبيهات ذكية، وتقارير لفهم أداء مشروعك.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-8">
                <Link href="/souq">
                  <button className="w-full sm:w-auto px-8 py-4 text-lg font-bold text-white bg-[var(--color-info)] hover:bg-[var(--color-info-dark)] rounded-xl transition-all hover:scale-105 shadow-lg flex items-center justify-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    جرب محفل الآن
                  </button>
                </Link>
                <button className="w-full sm:w-auto px-8 py-4 text-lg font-bold text-[var(--color-info)] bg-white hover:bg-gray-50 rounded-xl transition-all border-2 border-dashed border-[var(--color-info)] flex items-center justify-center gap-2">
                  <Calendar className="w-5 h-5" />
                  احجز اجتماع مجاناً
                </button>
              </div>

              {/* Trust Indicators */}
              <div className="flex items-center justify-center lg:justify-start gap-6 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[var(--color-info)]" />
                  <span>بدون بطاقة ائتمان</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[var(--color-info)]" />
                  <span>إعداد في 3 دقائق</span>
                </div>
              </div>
            </div>

            {/* Right: Mockup */}
            <div className="relative">
              {/* Decorative Border - مستوحى من ركاز */}
              <div className="absolute inset-0 border-4 border-dashed border-[var(--color-info)] rounded-3xl transform rotate-3 opacity-20" />
              <div className="relative bg-white rounded-2xl shadow-2xl p-4 border-4 border-dashed border-[var(--color-info)]">
                <div className="aspect-[9/16] bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl overflow-hidden">
                  {/* Mockup: Dashboard Preview */}
                  <div className="p-4 space-y-4">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-bold text-gray-900">الرئيسية</div>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-[var(--color-info)] rounded-full flex items-center justify-center">
                          <Bell className="w-4 h-4 text-white" />
                        </div>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2">
                      <div className="bg-white rounded-lg p-3 shadow-sm">
                        <div className="text-xs text-gray-600">الحجوزات</div>
                        <div className="text-lg font-bold text-[var(--color-info)]">23</div>
                      </div>
                      <div className="bg-white rounded-lg p-3 shadow-sm">
                        <div className="text-xs text-gray-600">المدفوعات</div>
                        <div className="text-lg font-bold text-green-600">9</div>
                      </div>
                      <div className="bg-white rounded-lg p-3 shadow-sm">
                        <div className="text-xs text-gray-600">الفعاليات</div>
                        <div className="text-lg font-bold text-purple-600">5</div>
                      </div>
                    </div>

                    {/* Booking Card */}
                    <div className="bg-gradient-to-br from-[var(--color-info)] to-[var(--color-info-dark)] rounded-xl p-4 text-white">
                      <div className="text-xs opacity-80 mb-1">الحجز القادم</div>
                      <div className="font-bold mb-2">حفل زفاف - قاعة الماسة</div>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4" />
                        <span>15 فبراير 2026</span>
                      </div>
                      <div className="mt-3 pt-3 border-t border-white/20 flex items-center justify-between">
                        <span className="text-xs">الوقت المتبقي</span>
                        <span className="font-mono font-bold">10 أيام</span>
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="grid grid-cols-2 gap-2">
                      <button className="bg-white rounded-lg p-3 shadow-sm flex items-center gap-2 text-sm font-medium text-gray-700">
                        <CreditCard className="w-4 h-4 text-[var(--color-info)]" />
                        مدفوعاتي
                      </button>
                      <button className="bg-white rounded-lg p-3 shadow-sm flex items-center gap-2 text-sm font-medium text-gray-700">
                        <MessageSquare className="w-4 h-4 text-[var(--color-info)]" />
                        الرسائل
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section - الأرقام تتكلم */}
      <section className="py-16 bg-white border-y border-gray-100">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-5xl font-bold text-[var(--color-info)] mb-2">10K+</div>
              <div className="text-gray-600">مستخدم نشط</div>
            </div>
            <div>
              <div className="text-5xl font-bold text-[var(--color-info)] mb-2">500+</div>
              <div className="text-gray-600">مقدم خدمة معتمد</div>
            </div>
            <div>
              <div className="text-5xl font-bold text-[var(--color-info)] mb-2">98%</div>
              <div className="text-gray-600">رضا العملاء</div>
            </div>
          </div>
        </div>
      </section>

      {/* Before/After Section - مستوحى من ركاز */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">وش استفادت المشاريع مع محفل؟</h2>
            <p className="text-xl text-gray-600">من الفوضى إلى الاحترافية</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* Before */}
            <div className="bg-white rounded-2xl p-8 border-4 border-dashed border-gray-300">
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-full font-bold text-sm">
                  <XCircle className="w-4 h-4" />
                  قبل محفل
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3 text-gray-600">
                  <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-gray-900">إكسل</div>
                    <div className="text-sm">لتسجيل العملاء والحجوزات</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-gray-600">
                  <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-gray-900">ورق وقلم</div>
                    <div className="text-sm">للفوترة والتوثيق</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-gray-600">
                  <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-gray-900">تحويل بنكي فقط</div>
                    <div className="text-sm">للمدفوعات (بطيء ومعقد)</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-gray-600">
                  <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-gray-900">قروب واتساب</div>
                    <div className="text-sm">لإدارة الطلبات (فوضى)</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-gray-600">
                  <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-gray-900">اتصال يدوي</div>
                    <div className="text-sm">لتذكير العملاء (مرهق)</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-gray-600">
                  <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-gray-900">لا وجود أونلاين</div>
                    <div className="text-sm">صعوبة في الوصول للعملاء</div>
                  </div>
                </div>
              </div>
            </div>

            {/* After */}
            <div className="bg-gradient-to-br from-[var(--color-info)] to-[var(--color-info-dark)] rounded-2xl p-8 text-white border-4 border-dashed border-[var(--color-info)] shadow-xl">
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full font-bold text-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  بعد محفل
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">طرق دفع متعددة</div>
                    <div className="text-sm text-white/80">نقد، بطاقة، تقسيط، آجل</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">تذكير تلقائي</div>
                    <div className="text-sm text-white/80">بالواتساب والإيميل والSMS</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">فوترة تلقائية</div>
                    <div className="text-sm text-white/80">أول الدفع مباشرة</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">تسجيل تلقائي</div>
                    <div className="text-sm text-white/80">للعملاء والمدفوعات</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">لوحة تحكم ذكية</div>
                    <div className="text-sm text-white/80">لإدارة كل شيء من مكان واحد</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">موقع احترافي</div>
                    <div className="text-sm text-white/80">جاهز في 3 دقائق</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works - كيف يساعدك محفل على الإنجاز */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">كيف نساعدك على الإنجاز؟</h2>
            <p className="text-xl text-gray-600">4 طرق ذكية لتوفير وقتك وجهدك</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
            {/* 1. إنجاز المهام بسرعة */}
            <div className="bg-white rounded-2xl p-8 border-4 border-dashed border-[var(--color-info)] hover:shadow-xl transition-shadow">
              <div className="flex items-start gap-4 mb-6">
                <div className="bg-[var(--color-info)]/10 p-4 rounded-xl">
                  <Zap className="w-8 h-8 text-[var(--color-info)]" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">إنجاز المهام بسرعة</h3>
                  <p className="text-gray-600">احجز خدمتك في 3 دقائق بدلاً من ساعات من البحث والمكالمات</p>
                </div>
              </div>

              {/* Mockup: تنبيه العميل */}
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 border-2 border-gray-200">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-xs font-bold text-gray-700">مثال حي</span>
                </div>

                {/* Notification Card */}
                <div className="bg-white rounded-lg p-4 shadow-md mb-3">
                  <div className="flex items-start gap-3">
                    <div className="bg-[var(--color-info)] p-2 rounded-lg">
                      <Bell className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-gray-900 text-sm mb-1">تذكير: قسط قادم</div>
                      <div className="text-xs text-gray-600">قسط بقيمة 5,000 ريال مستحق خلال 3 أيام</div>
                      <div className="mt-2 text-xs text-gray-500">منذ دقيقتين</div>
                    </div>
                  </div>
                </div>

                {/* Multi-channel notification */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-blue-50 rounded-lg p-3 text-center">
                    <Smartphone className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                    <div className="text-xs font-medium text-blue-900">إشعار</div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-3 text-center">
                    <MessageCircle className="w-5 h-5 text-green-600 mx-auto mb-1" />
                    <div className="text-xs font-medium text-green-900">واتساب</div>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-3 text-center">
                    <Mail className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                    <div className="text-xs font-medium text-purple-900">إيميل</div>
                  </div>
                </div>
              </div>

              <div className="mt-4 text-sm text-gray-600 italic">
                💡 "أحمد حجز قاعة زفاف في 3 دقائق بدلاً من أسبوع من البحث"
              </div>
            </div>

            {/* 2. تذكير ذكي */}
            <div className="bg-white rounded-2xl p-8 border-4 border-dashed border-green-500 hover:shadow-xl transition-shadow">
              <div className="flex items-start gap-4 mb-6">
                <div className="bg-green-500/10 p-4 rounded-xl">
                  <Bell className="w-8 h-8 text-green-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">تذكير ذكي تلقائي</h3>
                  <p className="text-gray-600">النظام يذكرك بكل شيء: المواعيد، الدفعات، المهام</p>
                </div>
              </div>

              {/* Mockup: رسالة المورد */}
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border-2 border-green-200">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-xs font-bold text-gray-700">رسالة تلقائية للمورد</span>
                </div>

                {/* Vendor Notification */}
                <div className="bg-white rounded-lg p-4 shadow-md">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="bg-amber-500 p-2 rounded-lg">
                      <Clock className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-gray-900 text-sm mb-1">⚠️ المناسبة بكرة!</div>
                      <div className="text-xs text-gray-600">طلب #1234 - حفل زفاف</div>
                    </div>
                  </div>

                  <div className="bg-amber-50 rounded-lg p-3 space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-amber-600" />
                      <span className="text-gray-700">تجهيز القاعة - الساعة 4 عصراً</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-amber-600" />
                      <span className="text-gray-700">تركيب الزينة والكوشة</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-amber-600" />
                      <span className="text-gray-700">التأكد من الإضاءة والصوت</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 text-sm text-gray-600 italic">
                💡 "محمد تلقى تذكير قبل 3 أيام ولم ينسَ أي موعد"
              </div>
            </div>

            {/* 3. قوالب جاهزة */}
            <div className="bg-white rounded-2xl p-8 border-4 border-dashed border-purple-500 hover:shadow-xl transition-shadow">
              <div className="flex items-start gap-4 mb-6">
                <div className="bg-purple-500/10 p-4 rounded-xl">
                  <FileText className="w-8 h-8 text-purple-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">قوالب جاهزة</h3>
                  <p className="text-gray-600">قوالب جاهزة لكل أنواع الفعاليات - وفر ساعات من التخطيط</p>
                </div>
              </div>

              {/* Mockup: Templates */}
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border-2 border-purple-200">
                <div className="space-y-3">
                  <div className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold text-gray-900 text-sm">قالب حفل زفاف</div>
                        <div className="text-xs text-gray-600">قاعة + تصوير + ضيافة</div>
                      </div>
                      <ArrowLeft className="w-5 h-5 text-purple-600" />
                    </div>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold text-gray-900 text-sm">قالب اجتماع عمل</div>
                        <div className="text-xs text-gray-600">قاعة + معدات + ضيافة</div>
                      </div>
                      <ArrowLeft className="w-5 h-5 text-purple-600" />
                    </div>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold text-gray-900 text-sm">قالب حفل تخرج</div>
                        <div className="text-xs text-gray-600">قاعة + تصوير + هدايا</div>
                      </div>
                      <ArrowLeft className="w-5 h-5 text-purple-600" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 text-sm text-gray-600 italic">
                💡 "سارة وفرت 5 ساعات تخطيط باستخدام قالب جاهز"
              </div>
            </div>

            {/* 4. العداد التنازلي */}
            <div className="bg-white rounded-2xl p-8 border-4 border-dashed border-orange-500 hover:shadow-xl transition-shadow">
              <div className="flex items-start gap-4 mb-6">
                <div className="bg-orange-500/10 p-4 rounded-xl">
                  <Clock className="w-8 h-8 text-orange-600" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">العداد التنازلي</h3>
                  <p className="text-gray-600">تابع الوقت المتبقي لكل مناسبة بدقة</p>
                </div>
              </div>

              {/* Mockup: Countdown */}
              <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 border-2 border-orange-200">
                <div className="bg-white rounded-lg p-6 shadow-md text-center">
                  <div className="text-sm text-gray-600 mb-2">الوقت المتبقي لحفل الزفاف</div>
                  <div className="text-4xl font-mono font-bold text-orange-600 mb-4">
                    10:23:45:12
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-xs text-gray-600">
                    <div>أيام</div>
                    <div>ساعات</div>
                    <div>دقائق</div>
                    <div>ثواني</div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-center gap-2 text-sm text-green-600">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>كل شيء جاهز ومؤكد</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 text-sm text-gray-600 italic">
                💡 "فاطمة تتابع العداد التنازلي وتطمئن أن كل شيء تمام"
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Portals Section - البوابات الثلاث */}
      <section id="portals" className="py-20 bg-gradient-to-br from-gray-50 to-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">اختر البوابة المناسبة</h2>
            <p className="text-xl text-gray-600">3 بوابات لتلبية احتياجاتك</p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {/* Portal 1: السوق */}
            <Link href="/souq">
              <div className="group bg-white rounded-2xl overflow-hidden border-4 border-dashed border-[var(--mahfal-primary)] hover:shadow-2xl transition-all hover:-translate-y-2">
                {/* Header */}
                <div className="bg-gradient-to-br from-[var(--mahfal-primary)] to-[#C72C5A] p-8 text-white text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl mb-4">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">سوق محفل</h3>
                  <p className="text-white/90 text-sm">تصفح واختر من آلاف الخدمات</p>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-3 text-sm">
                      <CheckCircle2 className="w-5 h-5 text-[var(--mahfal-primary)] flex-shrink-0" />
                      <span className="text-gray-700">500+ مقدم خدمة معتمد</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <CheckCircle2 className="w-5 h-5 text-[var(--mahfal-primary)] flex-shrink-0" />
                      <span className="text-gray-700">مقارنة أسعار وعروض</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <CheckCircle2 className="w-5 h-5 text-[var(--mahfal-primary)] flex-shrink-0" />
                      <span className="text-gray-700">تقييمات حقيقية</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <CheckCircle2 className="w-5 h-5 text-[var(--mahfal-primary)] flex-shrink-0" />
                      <span className="text-gray-700">حجز فوري</span>
                    </div>
                  </div>

                  <button className="w-full bg-gradient-to-r from-[var(--mahfal-primary)] to-[#C72C5A] text-white font-bold py-3 rounded-xl hover:scale-105 transition-transform">
                    ابدأ التصفح
                  </button>
                </div>
              </div>
            </Link>

            {/* Portal 2: محفل (العميل) */}
            <Link href="/client">
              <div className="group bg-white rounded-2xl overflow-hidden border-4 border-dashed border-[var(--color-info)] hover:shadow-2xl transition-all hover:-translate-y-2">
                {/* Header */}
                <div className="bg-gradient-to-br from-[var(--color-info)] to-[var(--color-info-dark)] p-8 text-white text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl mb-4">
                    <Building2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">محفل</h3>
                  <p className="text-white/90 text-sm">إدارة حجوزاتك ومدفوعاتك</p>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-3 text-sm">
                      <CheckCircle2 className="w-5 h-5 text-[var(--color-info)] flex-shrink-0" />
                      <span className="text-gray-700">حجوزاتي ومواعيدي</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <CheckCircle2 className="w-5 h-5 text-[var(--color-info)] flex-shrink-0" />
                      <span className="text-gray-700">تتبع المدفوعات</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <CheckCircle2 className="w-5 h-5 text-[var(--color-info)] flex-shrink-0" />
                      <span className="text-gray-700">تقويم تفاعلي</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <CheckCircle2 className="w-5 h-5 text-[var(--color-info)] flex-shrink-0" />
                      <span className="text-gray-700">رسائل مباشرة</span>
                    </div>
                  </div>

                  <button className="w-full bg-gradient-to-r from-[var(--color-info)] to-[var(--color-info-dark)] text-white font-bold py-3 rounded-xl hover:scale-105 transition-transform">
                    ادخل لحسابك
                  </button>
                </div>
              </div>
            </Link>

            {/* Portal 3: نسق */}
            <Link href="/nasaq">
              <div className="group bg-white rounded-2xl overflow-hidden border-4 border-dashed border-[var(--souq-primary-light)] hover:shadow-2xl transition-all hover:-translate-y-2">
                {/* Header */}
                <div className="bg-gradient-to-br from-[var(--color-danger)] via-[var(--souq-accent)] to-[var(--souq-primary-light)] p-8 text-white text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl mb-4">
                    <Store className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">نسق</h3>
                  <p className="text-white/90 text-sm">لوحة تحكم احترافية</p>
                  <div className="mt-2">
                    <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-bold">
                      للأعمال
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-3 text-sm">
                      <CheckCircle2 className="w-5 h-5 text-[var(--souq-primary-light)] flex-shrink-0" />
                      <span className="text-gray-700">لوحة تحكم متقدمة</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <CheckCircle2 className="w-5 h-5 text-[var(--souq-primary-light)] flex-shrink-0" />
                      <span className="text-gray-700">إدارة الحجوزات</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <CheckCircle2 className="w-5 h-5 text-[var(--souq-primary-light)] flex-shrink-0" />
                      <span className="text-gray-700">قاعدة بيانات العملاء</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <CheckCircle2 className="w-5 h-5 text-[var(--souq-primary-light)] flex-shrink-0" />
                      <span className="text-gray-700">تقارير ذكية</span>
                    </div>
                  </div>

                  <button className="w-full bg-gradient-to-r from-[var(--color-danger)] via-[var(--souq-accent)] to-[var(--souq-primary-light)] text-white font-bold py-3 rounded-xl hover:scale-105 transition-transform">
                    ابدأ الإدارة
                  </button>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 bg-white">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">الأسئلة الشائعة</h2>
          </div>

          <div className="space-y-4">
            <details className="group bg-gray-50 rounded-xl p-6 hover:bg-gray-100 transition-colors">
              <summary className="font-bold text-gray-900 cursor-pointer list-none flex items-center justify-between">
                <span>هل أحتاج بطاقة ائتمان للتجربة؟</span>
                <span className="text-[var(--color-info)] group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <p className="mt-4 text-gray-600">لا، التجربة مجانية بالكامل بدون الحاجة لبطاقة ائتمان.</p>
            </details>

            <details className="group bg-gray-50 rounded-xl p-6 hover:bg-gray-100 transition-colors">
              <summary className="font-bold text-gray-900 cursor-pointer list-none flex items-center justify-between">
                <span>كم يستغرق إعداد الموقع؟</span>
                <span className="text-[var(--color-info)] group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <p className="mt-4 text-gray-600">3 دقائق فقط! النظام يساعدك خطوة بخطوة.</p>
            </details>

            <details className="group bg-gray-50 rounded-xl p-6 hover:bg-gray-100 transition-colors">
              <summary className="font-bold text-gray-900 cursor-pointer list-none flex items-center justify-between">
                <span>هل يدعم النظام الدفع بالأقساط؟</span>
                <span className="text-[var(--color-info)] group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <p className="mt-4 text-gray-600">نعم، نظام الدفع المرن يدعم: نقدي، تحويل، أقساط، شيكات، آجل.</p>
            </details>

            <details className="group bg-gray-50 rounded-xl p-6 hover:bg-gray-100 transition-colors">
              <summary className="font-bold text-gray-900 cursor-pointer list-none flex items-center justify-between">
                <span>هل يمكنني إدارة كل شيء من الجوال؟</span>
                <span className="text-[var(--color-info)] group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <p className="mt-4 text-gray-600">نعم، المنصة متجاوبة بالكامل وتعمل بسلاسة على الجوال.</p>
            </details>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-gradient-to-br from-[var(--color-info)] to-[var(--color-info-dark)] text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">جاهز للبدء؟</h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            انضم لآلاف المستخدمين الذين يديرون فعالياتهم بسهولة مع محفل
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/souq">
              <button className="px-8 py-4 text-lg font-bold text-[var(--color-info)] bg-white hover:bg-gray-50 rounded-xl transition-all hover:scale-105 shadow-lg">
                ابدأ مجاناً الآن
              </button>
            </Link>
            <button className="px-8 py-4 text-lg font-bold text-white bg-white/10 hover:bg-white/20 rounded-xl transition-all border-2 border-white/30">
              احجز عرض توضيحي
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-bold mb-4">عن محفل</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/about" className="hover:text-white transition-colors">من نحن</Link></li>
                <li><span className="cursor-default opacity-60">المدونة</span></li>
                <li><span className="cursor-default opacity-60">الوظائف</span></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">المنتجات</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/souq" className="hover:text-white transition-colors">سوق محفل</Link></li>
                <li><Link href="/mahfal" className="hover:text-white transition-colors">محفل للعملاء</Link></li>
                <li><Link href="/nasaq" className="hover:text-white transition-colors">نسق للأعمال</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">الدعم</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/faq" className="hover:text-white transition-colors">مركز المساعدة</Link></li>
                <li><span className="cursor-default opacity-60">تواصل معنا</span></li>
                <li><Link href="/faq" className="hover:text-white transition-colors">الأسئلة الشائعة</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">القانونية</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/terms" className="hover:text-white transition-colors">الشروط والأحكام</Link></li>
                <li><Link href="/privacy" className="hover:text-white transition-colors">سياسة الخصوصية</Link></li>
                <li><span className="cursor-default opacity-60">سياسة الاسترداد</span></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-sm text-gray-400">
            <p>© 2026 محفل. جميع الحقوق محفوظة.</p>
          </div>
        </div>
      </footer>

      {/* Admin Portal Link - Hidden */}
      <Link href="/admin">
        <div className="fixed bottom-4 left-4 opacity-10 hover:opacity-100 transition-opacity">
          <div className="bg-gray-800 text-white p-3 rounded-lg shadow-lg">
            <Shield className="w-5 h-5" />
          </div>
        </div>
      </Link>
    </div>
  );
}
