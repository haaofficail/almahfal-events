/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * شريط التنقل الموحد - Mobile-First Design
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * تصميم مضغوط للجوال - شريط علوي فقط بدون شريط سفلي
 * مع شريط بحث سريع للوصول السريع للخدمات
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { 
  Home, Store, Calendar, User, Plus, Bell,
  ArrowRight, Search, X, MapPin, Star
} from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toArabicNumber } from "@/lib/arabicNumbers";

interface UnifiedHeaderProps {
  showBack?: boolean;
  backHref?: string;
  title?: string;
}

// مكون جرس الإشعارات - مضغوط
function NotificationBell() {
  const { data: unreadCount } = trpc.notifications.getUnreadCount.useQuery();
  const count = unreadCount?.count || 0;
  
  return (
    <Link href="/notifications">
      <div className="relative">
        <div className="w-7 h-7 rounded-full bg-[#F5F5F5] flex items-center justify-center">
          <Bell className="w-3.5 h-3.5 text-[#666]" />
        </div>
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-0.5 bg-[#8B1538] rounded-full text-white text-[10px] flex items-center justify-center font-bold">
            {toArabicNumber(count > 99 ? 99 : count)}{count > 99 ? '+' : ''}
          </span>
        )}
      </div>
    </Link>
  );
}

// مكون شريط البحث السريع
function QuickSearchBar() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [, setLocation] = useLocation();
  const inputRef = useRef<HTMLInputElement>(null);
  
  // جلب نتائج البحث
  const { data: searchResults } = trpc.marketplace.search.useQuery(
    { query, limit: 5 },
    { enabled: query.length >= 2 }
  );

  // التركيز على حقل البحث عند الفتح
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // إغلاق البحث عند الضغط على Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        setQuery("");
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  const handleResultClick = (type: string, id: number) => {
    setIsOpen(false);
    setQuery("");
    if (type === "facility") {
      setLocation(`/facility/${id}`);
    } else if (type === "service") {
      setLocation(`/service/${id}`);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setIsOpen(false);
      setLocation(`/marketplace?q=${encodeURIComponent(query)}`);
      setQuery("");
    }
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="w-7 h-7 rounded-full bg-[#F5F5F5] flex items-center justify-center hover:bg-[#8B1538]/10 transition-colors"
      >
        <Search className="w-3.5 h-3.5 text-[#666]" />
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/50" onClick={() => { setIsOpen(false); setQuery(""); }}>
      <div 
        className="bg-white w-full max-w-lg mx-auto mt-2 rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* حقل البحث */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 p-3 border-b">
          <Search className="w-4 h-4 text-[#999] flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن قاعات، خدمات، موردين..."
            className="flex-1 text-sm outline-none bg-transparent placeholder:text-[#999]"
            dir="rtl"
          />
          {query && (
            <button 
              type="button"
              onClick={() => setQuery("")}
              className="w-6 h-6 rounded-full bg-[#F5F5F5] flex items-center justify-center"
            >
              <X className="w-3 h-3 text-[#666]" />
            </button>
          )}
          <button 
            type="button"
            onClick={() => { setIsOpen(false); setQuery(""); }}
            className="text-[#8B1538] text-xs font-medium"
          >
            إلغاء
          </button>
        </form>

        {/* نتائج البحث */}
        {query.length >= 2 && (
          <div className="max-h-[60vh] overflow-y-auto">
            {searchResults?.facilities && searchResults.facilities.length > 0 && (
              <div className="p-2">
                <p className="text-[10px] text-[#999] px-2 mb-1">المنشآت</p>
                {searchResults.facilities.map((facility: any) => (
                  <button
                    key={`facility-${facility.id}`}
                    onClick={() => handleResultClick("facility", facility.id)}
                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-[#F5F5F5] transition-colors text-right"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#8B1538]/10 flex items-center justify-center flex-shrink-0">
                      <Store className="w-4 h-4 text-[#8B1538]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#1A1A1A] truncate">{facility.name}</p>
                      <div className="flex items-center gap-2 text-[10px] text-[#666]">
                        {facility.city && (
                          <span className="flex items-center gap-0.5">
                            <MapPin className="w-2.5 h-2.5" />
                            {facility.city}
                          </span>
                        )}
                        {facility.rating > 0 && (
                          <span className="flex items-center gap-0.5">
                            <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                            {facility.rating}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {searchResults?.services && searchResults.services.length > 0 && (
              <div className="p-2 border-t">
                <p className="text-[10px] text-[#999] px-2 mb-1">الخدمات</p>
                {searchResults.services.map((service: any) => (
                  <button
                    key={`service-${service.id}`}
                    onClick={() => handleResultClick("service", service.id)}
                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-[#F5F5F5] transition-colors text-right"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#8B1538]/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {service.imageUrl ? (
                        <img src={service.imageUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <Store className="w-4 h-4 text-[#8B1538]" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#1A1A1A] truncate">{service.name}</p>
                      <p className="text-[10px] text-[#8B1538] font-medium">
                        {service.price ? `${toArabicNumber(service.price)} ر.س` : "اتصل للسعر"}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {query.length >= 2 && (!searchResults?.facilities?.length && !searchResults?.services?.length) && (
              <div className="p-6 text-center">
                <Search className="w-8 h-8 text-[#CCC] mx-auto mb-2" />
                <p className="text-sm text-[#666]">لا توجد نتائج لـ "{query}"</p>
                <p className="text-[10px] text-[#999] mt-1">جرب كلمات بحث مختلفة</p>
              </div>
            )}

            {/* زر عرض كل النتائج */}
            {query.length >= 2 && (searchResults?.facilities?.length || searchResults?.services?.length) && (
              <div className="p-2 border-t">
                <button
                  onClick={handleSearchSubmit}
                  className="w-full py-2 text-center text-sm text-[#8B1538] font-medium hover:bg-[#8B1538]/5 rounded-lg transition-colors"
                >
                  عرض كل النتائج لـ "{query}"
                </button>
              </div>
            )}
          </div>
        )}

        {/* اقتراحات سريعة */}
        {query.length < 2 && (
          <div className="p-3">
            <p className="text-[10px] text-[#999] mb-2">بحث سريع</p>
            <div className="flex flex-wrap gap-2">
              {["قاعات أفراح", "تصوير", "ضيافة", "زينة", "كوش"].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => setQuery(suggestion)}
                  className="px-3 py-1.5 bg-[#F5F5F5] rounded-full text-xs text-[#666] hover:bg-[#8B1538]/10 hover:text-[#8B1538] transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function UnifiedHeader({ showBack = false, backHref = "/", title }: UnifiedHeaderProps) {
  const [location] = useLocation();
  const { user } = useAuth();

  // إخفاء مناسباتي عن الأدمن والمورد - فقط العملاء يرونها
  const isAdminOrVendor = user?.role === 'admin' || user?.role === 'provider';

  const navItems = [
    { href: "/", icon: Home, label: "الرئيسية", active: location === "/" },
    { href: "/marketplace", icon: Store, label: "السوق", active: location.startsWith("/marketplace") || location.startsWith("/facility") || location.startsWith("/service") },
    { href: "/plan", icon: Plus, label: "جديد", isMain: true },
    // إظهار مناسباتي للعملاء فقط (وليس الأدمن أو المورد)
    ...(!isAdminOrVendor ? [{ href: "/my-events", icon: Calendar, label: "مناسباتي", active: location.startsWith("/my-events") || location.startsWith("/event") }] : []),
    { href: user ? "/dashboard" : "/login", icon: User, label: "حسابي", active: location.startsWith("/dashboard") },
  ];

  return (
    <header className="bg-white sticky top-0 z-50 shadow-sm" dir="rtl">
      {/* الصف الأول: الشعار + البحث + الإشعارات */}
      <div className="h-10 px-3 flex items-center justify-between border-b border-gray-100">
        {showBack ? (
          <div className="flex items-center gap-2">
            <Link href={backHref}>
              <div className="w-7 h-7 rounded-full bg-[#F5F5F5] flex items-center justify-center">
                <ArrowRight className="w-3.5 h-3.5 text-[#666]" />
              </div>
            </Link>
            {title && (
              <h1 className="font-bold text-sm text-[#1A1A1A] truncate max-w-[200px]">{title}</h1>
            )}
          </div>
        ) : (
          <Link href="/">
            <img src="/logo.png" alt="محفل®" className="h-5 w-auto" />
          </Link>
        )}
        
        <div className="flex items-center gap-1">
          <QuickSearchBar />
          {user && <NotificationBell />}
          {!showBack && (
            <Link href={user ? "/dashboard" : "/login"}>
              <div className="w-7 h-7 rounded-full bg-[#F5F5F5] flex items-center justify-center">
                <User className="w-3.5 h-3.5 text-[#666]" />
              </div>
            </Link>
          )}
        </div>
      </div>
      
      {/* الصف الثاني: شريط التنقل الرئيسي - مضغوط */}
      <div className="h-12 px-2 flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          
          if (item.isMain) {
            return (
              <Link key={item.href} href={item.href}>
                <button className="w-11 h-11 rounded-full bg-[#8B1538] flex items-center justify-center shadow-md active:scale-95 transition-transform">
                  <Icon className="w-5 h-5 text-white" />
                </button>
              </Link>
            );
          }
          
          return (
            <Link key={item.href} href={item.href}>
              <button className={`flex flex-col items-center justify-center w-14 h-full gap-0.5 transition-colors ${
                item.active 
                  ? 'text-[#8B1538]' 
                  : 'text-[#666] hover:text-[#8B1538]'
              }`}>
                <Icon className="w-5 h-5" />
                <span className="text-[9px] font-medium">{item.label}</span>
              </button>
            </Link>
          );
        })}
      </div>
    </header>
  );
}

export default UnifiedHeader;
