import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { Menu, X, User, ShoppingBag, Search, Bell, Store } from "lucide-react";
import { useState } from "react";

export function SouqHeader() {
  const { user, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-gradient-to-r from-[var(--souq-primary)] to-[var(--souq-primary-dark)] sticky top-0 z-50 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/souq">
            <a className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <img 
                src="/souq-logo.png" 
                alt="السوق" 
                className="h-10 w-auto"
              />
              <span className="text-2xl font-bold text-white">السوق</span>
            </a>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/souq">
              <a className="text-white/90 hover:text-white font-medium transition-colors">
                الرئيسية
              </a>
            </Link>
            <Link href="/souq/marketplace">
              <a className="text-white/90 hover:text-white font-medium transition-colors flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" />
                السوق
              </a>
            </Link>
            <Link href="/souq/vendors">
              <a className="text-white/90 hover:text-white font-medium transition-colors flex items-center gap-2">
                <Store className="w-4 h-4" />
                الموردين
              </a>
            </Link>
            <Link href="/souq/offers">
              <a className="text-white/90 hover:text-white font-medium transition-colors flex items-center gap-2">
                <Search className="w-4 h-4" />
                العروض
              </a>
            </Link>
          </nav>

          {/* Auth & Actions */}
          <div className="hidden md:flex items-center gap-3">
            {!loading && user && (
              <>
                <Link href="/souq/notifications">
                  <Button variant="ghost" size="icon" className="text-white hover:text-white hover:bg-white/10">
                    <Bell className="w-5 h-5" />
                  </Button>
                </Link>
                <Link href="/souq/profile">
                  <Button variant="ghost" size="icon" className="text-white hover:text-white hover:bg-white/10">
                    <User className="w-5 h-5" />
                  </Button>
                </Link>
              </>
            )}
            {!loading && !user && (
              <a href={`/api/oauth/login?redirect=${encodeURIComponent("/souq")}`}>
                <Button className="bg-white hover:bg-white/90 text-[var(--souq-primary)] font-semibold">
                  تسجيل الدخول
                </Button>
              </a>
            )}
            {!loading && user && (
              <Link href="/souq/my-bookings">
                <Button className="bg-white hover:bg-white/90 text-[var(--souq-primary)] font-semibold">
                  حجوزاتي
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-white"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-white/20">
            <nav className="flex flex-col gap-3">
              <Link href="/souq">
                <a className="text-white/90 hover:text-white font-medium py-2">
                  الرئيسية
                </a>
              </Link>
              <Link href="/souq/marketplace">
                <a className="text-white/90 hover:text-white font-medium py-2 flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4" />
                  السوق
                </a>
              </Link>
              <Link href="/souq/vendors">
                <a className="text-white/90 hover:text-white font-medium py-2 flex items-center gap-2">
                  <Store className="w-4 h-4" />
                  الموردين
                </a>
              </Link>
              <Link href="/souq/offers">
                <a className="text-white/90 hover:text-white font-medium py-2 flex items-center gap-2">
                  <Search className="w-4 h-4" />
                  العروض
                </a>
              </Link>
              {!loading && user && (
                <>
                  <Link href="/souq/notifications">
                    <a className="text-white/90 hover:text-white font-medium py-2 flex items-center gap-2">
                      <Bell className="w-4 h-4" />
                      الإشعارات
                    </a>
                  </Link>
                  <Link href="/souq/profile">
                    <a className="text-white/90 hover:text-white font-medium py-2 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      الملف الشخصي
                    </a>
                  </Link>
                  <Link href="/souq/my-bookings">
                    <Button className="bg-white hover:bg-white/90 text-[var(--souq-primary)] font-semibold w-full mt-2">
                      حجوزاتي
                    </Button>
                  </Link>
                </>
              )}
              {!loading && !user && (
                <a href={`/api/oauth/login?redirect=${encodeURIComponent("/souq")}`} className="mt-2">
                  <Button className="bg-white hover:bg-white/90 text-[var(--souq-primary)] font-semibold w-full">
                    تسجيل الدخول
                  </Button>
                </a>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
