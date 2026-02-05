/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نَسق - لوحة التحكم بتصميم المربعات
 * Nasaq Dashboard - Grid Design matching Landing Page Theme
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState } from "react";
import { Link, useLocation, Redirect } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, Bell, User,
  TrendingUp, DollarSign, Star, Package, Loader2, Sparkles,
  Settings, Building2, CreditCard, Clock, Shield, HelpCircle,
  Wallet, Receipt, UserCheck, MessageSquare, BarChart3,
  ChevronDown, ChevronUp, X, Store, FileText, Percent,
  BellRing, Lock, Headphones, CalendarDays, BookOpen,
  ShoppingBag, Tag, Megaphone, Image, Gift, ChevronLeft
} from "lucide-react";
import { toArabicNumber } from "@/lib/arabicNumbers";

// ═══════════════════════════════════════════════════════════════════════════════
// بيانات الأقسام والمربعات
// ═══════════════════════════════════════════════════════════════════════════════

interface MenuItem {
  id: string;
  icon: any;
  label: string;
  href: string;
  desc?: string;
}

interface MenuSection {
  id: string;
  icon: any;
  label: string;
  desc: string;
  items: MenuItem[];
  color: string;
}

const menuSections: MenuSection[] = [
  {
    id: "account",
    icon: Building2,
    label: "الحساب",
    desc: "بيانات المنشأة والإعدادات",
    color: "var(--souq-primary-light)",
    items: [
      { id: "facility", icon: Building2, label: "بيانات المنشأة", href: "/vendor/settings/facility", desc: "معلومات المنشأة الأساسية" },
      { id: "bank", icon: CreditCard, label: "الحساب البنكي", href: "/vendor/settings/bank", desc: "إعدادات التحويلات المالية" },
      { id: "notifications", icon: BellRing, label: "الإشعارات", href: "/vendor/settings/notifications", desc: "تفضيلات التنبيهات" },
    ]
  },
  {
    id: "finance",
    icon: Wallet,
    label: "المالية",
    desc: "العمولات والمدفوعات",
    color: "#6366F1",
    items: [
      { id: "commissions", icon: Percent, label: "العمولات والرسوم", href: "/vendor/settings/commissions", desc: "نسب العمولة المطبقة" },
      { id: "payment-methods", icon: CreditCard, label: "طرق الدفع", href: "/vendor/settings/payment-methods", desc: "طرق الدفع المقبولة" },
      { id: "invoices", icon: Receipt, label: "الفواتير", href: "/vendor/invoices", desc: "سجل الفواتير" },
      { id: "wallet", icon: Wallet, label: "المحفظة", href: "/vendor/wallet", desc: "رصيدك ومعاملاتك" },
    ]
  },
  {
    id: "operations",
    icon: Clock,
    label: "العمليات",
    desc: "ساعات العمل والحجوزات",
    color: "#EC4899",
    items: [
      { id: "working-hours", icon: Clock, label: "ساعات العمل", href: "/vendor/settings/working-hours", desc: "أوقات العمل والإجازات" },
      { id: "booking-settings", icon: CalendarDays, label: "إعدادات الحجز", href: "/vendor/settings/booking", desc: "الحد الأدنى ووقت الإلغاء" },
      { id: "calendar", icon: Calendar, label: "التقويم", href: "/vendor/calendar", desc: "عرض الحجوزات بالتقويم" },
    ]
  },
  {
    id: "security",
    icon: Shield,
    label: "الأمان",
    desc: "الحماية والخصوصية",
    color: "var(--green-500)",
    items: [
      { id: "security", icon: Lock, label: "الأمان والخصوصية", href: "/vendor/settings/security", desc: "كلمة المرور والتحقق" },
      { id: "team", icon: Users, label: "فريق العمل", href: "/vendor/team", desc: "إدارة الموظفين" },
    ]
  },
  {
    id: "help",
    icon: HelpCircle,
    label: "المساعدة",
    desc: "الدعم والأسئلة",
    color: "var(--yellow-500)",
    items: [
      { id: "help-center", icon: Headphones, label: "مركز المساعدة", href: "/vendor/help", desc: "الأسئلة الشائعة والدعم" },
      { id: "guide", icon: BookOpen, label: "دليل الاستخدام", href: "/provider-guide", desc: "تعلم استخدام النظام" },
    ]
  },
];

// عناصر الإنشاء السريع
const quickCreateItems = [
  { id: "service", icon: Package, label: "خدمة جديدة", href: "/vendor/services/new", color: "var(--souq-primary-light)" },
  { id: "product", icon: ShoppingBag, label: "منتج جديد", href: "/vendor/products/new", color: "#6366F1" },
  { id: "offer", icon: Tag, label: "عرض خاص", href: "/vendor/offers/new", color: "#EC4899" },
  { id: "campaign", icon: Megaphone, label: "حملة إعلانية", href: "/vendor/campaigns/new", color: "var(--yellow-500)" },
  { id: "gallery", icon: Image, label: "صور جديدة", href: "/vendor/gallery/upload", color: "var(--green-500)" },
  { id: "coupon", icon: Gift, label: "كوبون خصم", href: "/vendor/coupons/new", color: "var(--red-500)" },
];

// ═══════════════════════════════════════════════════════════════════════════════
// مكون المربع القابل للفتح
// ═══════════════════════════════════════════════════════════════════════════════

function ExpandableCard({ section, isExpanded, onToggle }: { 
  section: MenuSection; 
  isExpanded: boolean; 
  onToggle: () => void;
}) {
  const Icon = section.icon;
  
  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className={`w-full bg-white rounded-2xl p-5 border transition-all duration-300 text-right ${
          isExpanded 
            ? 'border-[#E9D5FF] shadow-lg ring-2 ring-[var(--souq-primary-light)]/10' 
            : 'border-[#F5F5F4] hover:border-[#E9D5FF] hover:shadow-md'
        }`}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center transition-all"
              style={{ 
                background: isExpanded 
                  ? `linear-gradient(135deg, ${section.color}, ${section.color}dd)` 
                  : `${section.color}15` 
              }}
            >
              <Icon 
                className="w-6 h-6 transition-colors" 
                style={{ color: isExpanded ? 'white' : section.color }} 
              />
            </div>
            <div>
              <h3 className="font-bold text-[#1C1917] text-base">{section.label}</h3>
              <p className="text-xs text-[#78716C]">{section.desc}</p>
            </div>
          </div>
          <div 
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
              isExpanded ? 'bg-[var(--souq-primary-light)] rotate-180' : 'bg-[#F5F5F4]'
            }`}
          >
            <ChevronDown className={`w-4 h-4 ${isExpanded ? 'text-white' : 'text-[#78716C]'}`} />
          </div>
        </div>
      </button>
      
      {/* القائمة المنسدلة */}
      <div className={`overflow-hidden transition-all duration-300 ${
        isExpanded ? 'max-h-[500px] opacity-100 mt-2' : 'max-h-0 opacity-0'
      }`}>
        <div className="bg-[#FAFAF9] rounded-xl border border-[#F5F5F4] p-2 space-y-1">
          {section.items.map((item) => {
            const ItemIcon = item.icon;
            return (
              <Link key={item.id} href={item.href}>
                <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-white transition-all cursor-pointer group">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center transition-all group-hover:scale-105"
                    style={{ background: `${section.color}15` }}
                  >
                    <ItemIcon className="w-5 h-5" style={{ color: section.color }} />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-[#1C1917] text-sm">{item.label}</h4>
                    {item.desc && <p className="text-xs text-[#78716C]">{item.desc}</p>}
                  </div>
                  <ChevronLeft className="w-4 h-4 text-[#A8A29E]" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// مكون زر الإنشاء السريع (+)
// ═══════════════════════════════════════════════════════════════════════════════

function QuickCreateButton() {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <>
      {/* الخلفية المعتمة */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      {/* القائمة المنبثقة */}
      <div className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 ${
        isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
      }`}>
        <div className="bg-white rounded-2xl shadow-2xl border border-[#F5F5F4] p-4 w-72">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[#1C1917]">إنشاء جديد</h3>
            <button 
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 rounded-full bg-[#F5F5F4] flex items-center justify-center hover:bg-[#E7E5E4] transition-colors"
            >
              <X className="w-4 h-4 text-[#78716C]" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {quickCreateItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.id} href={item.href}>
                  <div 
                    className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-[#FAFAF9] transition-all cursor-pointer group"
                    onClick={() => setIsOpen(false)}
                  >
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center transition-all group-hover:scale-110"
                      style={{ background: `${item.color}15` }}
                    >
                      <Icon className="w-6 h-6" style={{ color: item.color }} />
                    </div>
                    <span className="text-xs font-medium text-[#1C1917] text-center">{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
      
      {/* زر + العائم */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-28 left-1/2 -translate-x-1/2 z-50 w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl transition-all duration-300 ${
          isOpen ? 'rotate-45 bg-[var(--red-500)]' : 'bg-gradient-to-l from-[var(--souq-primary-light)] to-[#6366F1] hover:shadow-2xl hover:scale-105'
        }`}
        style={{ boxShadow: isOpen ? '' : '0 8px 32px rgba(139, 92, 246, 0.4)' }}
      >
        <Plus className="w-8 h-8 text-white" />
      </button>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// مكون التنقل السفلي
// ═══════════════════════════════════════════════════════════════════════════════

function BottomNav() {
  const [location] = useLocation();
  
  const navItems = [
    { path: "/vendor", icon: Home, label: "الرئيسية" },
    { path: "/vendor/customers", icon: Users, label: "العملاء" },
    { path: "/vendor/bookings", icon: Calendar, label: "الحجوزات" },
    { path: "/vendor/more", icon: MoreHorizontal, label: "المزيد" },
  ];
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-[#F5F5F4] z-30 safe-area-bottom">
      <div className="flex items-center justify-around py-3 px-4">
        {navItems.map((item) => {
          const isActive = location === item.path || 
            (item.path !== "/vendor" && location.startsWith(item.path));
          const Icon = item.icon;
          
          return (
            <Link key={item.path} href={item.path}>
              <div className={`flex flex-col items-center py-1 px-4 rounded-xl transition-all ${
                isActive ? 'bg-[#FAF5FF]' : ''
              }`}>
                <Icon 
                  className={`w-6 h-6 ${isActive ? 'text-[var(--souq-primary-light)]' : 'text-[#A8A29E]'}`} 
                />
                <span className={`text-xs mt-1 ${
                  isActive ? 'font-bold text-[var(--souq-primary-light)]' : 'text-[#A8A29E]'
                }`}>
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// مكون بطاقة الإحصائية
// ═══════════════════════════════════════════════════════════════════════════════

function StatCard({ 
  title, value, icon: Icon, color, isLoading 
}: { 
  title: string; 
  value: string | number; 
  icon: any; 
  color: string;
  isLoading?: boolean;
}) {
  return (
    <div className="bg-white rounded-xl p-4 border border-[#F5F5F4] hover:border-[#E9D5FF] hover:shadow-md transition-all">
      <div className="flex items-center gap-3">
        <div 
          className="w-10 h-10 rounded-lg flex items-center justify-center"
          style={{ background: `${color}15` }}
        >
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        <div>
          {isLoading ? (
            <div className="h-6 w-16 bg-[#F5F5F4] rounded animate-pulse" />
          ) : (
            <div className="text-xl font-bold text-[#1C1917]">
              {typeof value === 'number' ? toArabicNumber(value) : value}
            </div>
          )}
          <div className="text-xs text-[#78716C]">{title}</div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// المكون الرئيسي
// ═══════════════════════════════════════════════════════════════════════════════

export default function VendorDashboardGrid() {
  const { user, loading } = useAuth();
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  
  const { data: myFacilities } = trpc.facilities.getMyFacilities.useQuery(undefined, {
    enabled: !!user && user.role === 'provider'
  });
  
  const { data: stats, isLoading: statsLoading } = trpc.vendor.getStats.useQuery({
    period: "month"
  }, {
    enabled: !!user && user.role === 'provider'
  });

  const { data: notificationsData } = trpc.vendor.getNotifications.useQuery({
    unreadOnly: true,
    limit: 10
  }, {
    enabled: !!user && user.role === 'provider'
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF9]">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin mx-auto mb-3 text-[var(--souq-primary-light)]" />
          <p className="text-[#78716C]">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'provider') {
    return <Redirect to="/nasaq/login" />;
  }

  const facilities = myFacilities ? [...(myFacilities.owned || []), ...(myFacilities.employed || [])] : [];
  const currentFacility = facilities[0];
  const unreadCount = notificationsData?.unreadCount || 0;

  const toggleSection = (sectionId: string) => {
    setExpandedSection(expandedSection === sectionId ? null : sectionId);
  };

  return (
    <div className="min-h-screen pb-32 bg-[#FAFAF9]" dir="rtl">
      {/* ═══════════════════════════════════════════════════════════════════════
          Header - الهيدر (مطابق لصفحة الهبوط)
          ═══════════════════════════════════════════════════════════════════════ */}
      <header className="sticky top-0 z-40">
        <div 
          className="px-5 py-5"
          style={{ background: 'linear-gradient(to left, #8B5CF6, #6366F1)' }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/nasaq">
                <img 
                  src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/qPHqAErzgXHSQpCO.png" 
                  alt="نَسق" 
                  className="h-10 w-auto brightness-0 invert"
                />
              </Link>
              <div className="h-6 w-px bg-white/30" />
              <div>
                <h1 className="font-bold text-white text-lg">
                  {currentFacility?.name || 'منشأتي'}
                </h1>
                <p className="text-sm text-white/80">مرحباً، {user?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/vendor/notifications">
                <div className="relative w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm hover:bg-white/30 transition-colors">
                  <Bell className="w-5 h-5 text-white" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[var(--red-500)] text-white text-xs font-bold flex items-center justify-center">
                      {toArabicNumber(unreadCount > 9 ? 9 : unreadCount)}{unreadCount > 9 ? '+' : ''}
                    </span>
                  )}
                </div>
              </Link>
              <Link href="/vendor/profile">
                <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm hover:bg-white/30 transition-colors">
                  <User className="w-5 h-5 text-white" />
                </div>
              </Link>
            </div>
          </div>
        </div>
        
        {/* شريط الترحيب */}
        <div className="px-5 py-3 bg-[#FAF5FF] flex items-center gap-2 border-b border-[#E9D5FF]/30">
          <Sparkles className="w-4 h-4 text-[var(--souq-primary-light)]" />
          <span className="text-sm text-[#57534E]">نظام إدارة أعمال متكامل</span>
        </div>
      </header>

      <main className="px-5 py-6 space-y-6">
        {/* ═══════════════════════════════════════════════════════════════════════
            الإحصائيات السريعة
            ═══════════════════════════════════════════════════════════════════════ */}
        <section>
          <div className="grid grid-cols-2 gap-3">
            <StatCard 
              title="الحجوزات" 
              value={stats?.totalBookings || 0} 
              icon={Calendar} 
              color="var(--souq-primary-light)"
              isLoading={statsLoading}
            />
            <StatCard 
              title="الإيرادات" 
              value={`${toArabicNumber(stats?.totalRevenue || 0)} ر.س`} 
              icon={DollarSign} 
              color="#6366F1"
              isLoading={statsLoading}
            />
            <StatCard 
              title="التقييم" 
              value={`${toArabicNumber(stats?.averageRating || 0)}/٥`} 
              icon={Star} 
              color="var(--yellow-500)"
              isLoading={statsLoading}
            />
            <StatCard 
              title="العملاء" 
              value={stats?.totalCustomers || 0} 
              icon={Users} 
              color="var(--green-500)"
              isLoading={statsLoading}
            />
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════════════
            الإجراءات السريعة
            ═══════════════════════════════════════════════════════════════════════ */}
        <section>
          <h2 className="text-lg font-bold text-[#1C1917] mb-4 flex items-center gap-2">
            <span className="w-1 h-6 rounded-full bg-gradient-to-b from-[var(--souq-primary-light)] to-[#6366F1]" />
            إجراءات سريعة
          </h2>
          <div className="grid grid-cols-4 gap-3">
            {[
              { href: "/vendor/bookings", icon: Calendar, label: "الحجوزات", color: "var(--souq-primary-light)" },
              { href: "/vendor/services", icon: Package, label: "الخدمات", color: "#6366F1" },
              { href: "/vendor/messages", icon: MessageSquare, label: "الرسائل", color: "#EC4899" },
              { href: "/vendor/reports", icon: BarChart3, label: "التقارير", color: "var(--green-500)" },
            ].map((action, i) => {
              const Icon = action.icon;
              return (
                <Link key={i} href={action.href}>
                  <div className="bg-white rounded-xl p-4 border border-[#F5F5F4] hover:border-[#E9D5FF] hover:shadow-md transition-all text-center group">
                    <div 
                      className="w-12 h-12 mx-auto rounded-xl flex items-center justify-center mb-2 transition-all group-hover:scale-110"
                      style={{ background: `${action.color}15` }}
                    >
                      <Icon className="w-6 h-6" style={{ color: action.color }} />
                    </div>
                    <span className="text-xs font-medium text-[#1C1917]">{action.label}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════════════
            الإعدادات - المربعات القابلة للفتح
            ═══════════════════════════════════════════════════════════════════════ */}
        <section>
          <h2 className="text-lg font-bold text-[#1C1917] mb-4 flex items-center gap-2">
            <span className="w-1 h-6 rounded-full bg-gradient-to-b from-[#EC4899] to-[var(--yellow-500)]" />
            الإعدادات
          </h2>
          <div className="space-y-3">
            {menuSections.map((section) => (
              <ExpandableCard
                key={section.id}
                section={section}
                isExpanded={expandedSection === section.id}
                onToggle={() => toggleSection(section.id)}
              />
            ))}
          </div>
        </section>
      </main>

      {/* زر الإنشاء السريع */}
      <QuickCreateButton />
      
      {/* التنقل السفلي */}
      <BottomNav />
    </div>
  );
}
