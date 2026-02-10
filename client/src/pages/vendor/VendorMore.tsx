/**
 * صفحة المزيد للمورد - بهوية نسق
 * Vendor More Page - Nasaq Identity
 */

import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { 
  ArrowLeft, Tag, FileText, BarChart3, Settings,
  CreditCard, Star, MessageSquare, HelpCircle,
  LogOut, ChevronLeft, Crown, Bell, Building2,
  Wallet, Receipt, Gift, Percent, RefreshCw, Globe,
  Calendar, Package
} from "lucide-react";
import { toArabicNumber } from "@/lib/arabicNumbers";


// مكون عنصر القائمة بهوية نسق
function MenuItem({ 
  icon: Icon, 
  label, 
  description, 
  href, 
  badge,
}: { 
  icon: any; 
  label: string; 
  description?: string;
  href: string;
  badge?: string;
}) {
  return (
    <Link href={href}>
      <div className="flex items-center gap-3 p-3 nasaq-bg-surface rounded-xl border nasaq-border-subtle hover:nasaq-border-default transition-colors">
        <div className="w-10 h-10 rounded-lg nasaq-bg-page flex items-center justify-center">
          <Icon className="w-5 h-5" style={{ color: "var(--nasaq-primary)" }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm" style={{ color: "var(--nasaq-text)" }}>{label}</span>
            {badge && (
              <span className="px-1.5 py-0.5 text-[10px] rounded-full text-white" style={{ backgroundColor: "var(--nasaq-primary-dark)" }}>
                {badge}
              </span>
            )}
          </div>
          {description && (
            <p className="text-xs truncate" style={{ color: "var(--nasaq-text-secondary)" }}>{description}</p>
          )}
        </div>
        <ChevronLeft className="w-4 h-4" style={{ color: "var(--nasaq-text-secondary)" }} />
      </div>
    </Link>
  );
}

export default function VendorMore() {
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    window.location.href = '/';
  };

  // Header مخصص
  const customHeader = (
    <div className="p-4 border-b nasaq-border-subtle nasaq-bg-surface">
      <div className="flex items-center gap-3">
        <Link href="/nasaq/dashboard">
          <div className="w-8 h-8 rounded-lg nasaq-bg-light flex items-center justify-center">
            <ArrowLeft className="w-4 h-4 rotate-180" style={{ color: "var(--nasaq-text)" }} />
          </div>
        </Link>
        <h1 className="text-lg font-bold" style={{ color: "var(--nasaq-text)" }}>المزيد</h1>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen nasaq-bg-surface" dir="rtl">
      <div className="px-4 py-4 space-y-4" dir="rtl">
        {/* بطاقة الاشتراك */}
        <section className="rounded-xl p-4 text-white" style={{ background: `linear-gradient(135deg, ${"var(--nasaq-primary)"} 0%, ${"var(--nasaq-primary-dark)"} 100%)` }}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg nasaq-bg-surface/20 flex items-center justify-center">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm">الباقة الذهبية</h3>
              <p className="text-white/80 text-xs">صالحة حتى ١٥ فبراير ٢٠٢٦</p>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-white/60 text-xs">الحجوزات المتبقية</span>
              <p className="text-xl font-bold">{toArabicNumber(45)} / {toArabicNumber(100)}</p>
            </div>
            <Link href="/vendor/subscription">
              <button className="px-3 py-1.5 nasaq-bg-surface rounded-lg font-medium text-xs" style={{ color: "var(--nasaq-primary)" }}>
                ترقية الباقة
              </button>
            </Link>
          </div>
        </section>

        {/* الخدمات والمنتجات */}
        <section>
          <h2 className="text-sm font-bold mb-2" style={{ color: "var(--nasaq-text)" }}>الخدمات والمنتجات</h2>
          <div className="space-y-2">
            <MenuItem 
              icon={Package} 
              label="خدماتي" 
              description="إدارة الخدمات والمنتجات"
              href="/vendor/services"
            />
          </div>
        </section>

        {/* العروض والخصومات */}
        <section>
          <h2 className="text-sm font-bold mb-2" style={{ color: "var(--nasaq-text)" }}>العروض والخصومات</h2>
          <div className="space-y-2">
            <MenuItem 
              icon={Percent} 
              label="العروض الموسمية" 
              description="إنشاء وإدارة العروض"
              href="/vendor/offers"
            />
            <MenuItem 
              icon={Gift} 
              label="كوبونات الخصم" 
              description="إنشاء كوبونات للعملاء"
              href="/vendor/offers"
              badge="جديد"
            />
          </div>
        </section>

        {/* المالية */}
        <section>
          <h2 className="text-sm font-bold mb-2" style={{ color: "var(--nasaq-text)" }}>المالية</h2>
          <div className="space-y-2">
            <MenuItem 
              icon={Receipt} 
              label="الفواتير" 
              description="إنشاء وإدارة الفواتير"
              href="/vendor/invoices"
            />
            <MenuItem 
              icon={Wallet} 
              label="المحفظة والرصيد" 
              description="إدارة الرصيد وطلبات السحب"
              href="/vendor/wallet"
            />
            <MenuItem 
              icon={CreditCard} 
              label="الحساب البنكي" 
              description="إدارة بيانات التحويل"
              href="/vendor/settings"
            />
          </div>
        </section>

        {/* التقارير */}
        <section>
          <h2 className="text-sm font-bold mb-2" style={{ color: "var(--nasaq-text)" }}>التقارير</h2>
          <div className="space-y-2">
            <MenuItem 
              icon={BarChart3} 
              label="تقرير المبيعات" 
              description="إحصائيات الإيرادات والحجوزات"
              href="/vendor/reports"
            />
            <MenuItem 
              icon={Star} 
              label="تقرير التقييمات" 
              description="تقييمات العملاء وردودهم"
              href="/vendor/reviews"
            />
            <MenuItem 
              icon={FileText} 
              label="سجل العمليات" 
              description="جميع التغييرات والأنشطة"
              href="/vendor/activity-log"
            />
          </div>
        </section>

        {/* التواصل */}
        <section>
          <h2 className="text-sm font-bold mb-2" style={{ color: "var(--nasaq-text)" }}>التواصل</h2>
          <div className="space-y-2">
            <MenuItem 
              icon={MessageSquare} 
              label="المحادثات" 
              description="التواصل مع العملاء"
              href="/vendor/bookings"
              badge={toArabicNumber(3)}
            />
            <MenuItem 
              icon={Star} 
              label="التقييمات" 
              description="عرض والرد على التقييمات"
              href="/vendor/reviews"
            />
          </div>
        </section>

        {/* الإعدادات */}
        <section>
          <h2 className="text-sm font-bold mb-2" style={{ color: "var(--nasaq-text)" }}>الإعدادات</h2>
          <div className="space-y-2">
            <MenuItem 
              icon={Building2} 
              label="بروفايل المنشأة" 
              description="البيانات، الضريبة، التكاملات"
              href="/vendor/profile"
            />
            <MenuItem 
              icon={Globe} 
              label="صفحتي الخارجية" 
              description="موقعك للعملاء مع QR Code"
              href="/vendor/microsite"
              badge="جديد"
            />
            <MenuItem 
              icon={Calendar} 
              label="الحجوزات الخارجية" 
              description="حجوزات من خارج المنصة"
              href="/vendor/external-bookings"
            />
            <MenuItem 
              icon={CreditCard} 
              label="إعدادات العربون" 
              description="الدفع الجزئي والأقساط"
              href="/vendor/deposit-settings"
            />
            <MenuItem 
              icon={Bell} 
              label="الإشعارات" 
              description="إعدادات التنبيهات"
              href="/vendor/alerts"
            />
            <MenuItem 
              icon={RefreshCw} 
              label="مزامنة التقويم" 
              description="ربط Airbnb وقذرن"
              href="/vendor/calendar-sync"
            />
            <MenuItem 
              icon={HelpCircle} 
              label="المساعدة والدعم" 
              description="الأسئلة الشائعة والتواصل"
              href="/faq"
            />
          </div>
        </section>

        {/* تسجيل الخروج */}
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 p-3 bg-[var(--nasaq-primary)] rounded-xl text-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] transition-colors"
        >
          <div className="w-10 h-10 rounded-lg bg-[var(--nasaq-primary)] flex items-center justify-center">
            <LogOut className="w-5 h-5" />
          </div>
          <span className="font-medium text-sm">تسجيل الخروج</span>
        </button>

        {/* معلومات التطبيق */}
        <div className="text-center text-xs pt-4" style={{ color: "var(--nasaq-text-secondary)" }}>
          <p>نسق® لإدارة الأعمال</p>
          <p>الإصدار ٢.٠.٠</p>
        </div>
      </div>
    </div>
  );
}
