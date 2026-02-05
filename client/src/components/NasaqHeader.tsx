import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { Menu, X, User, Package, BarChart3, Bell, Settings } from "lucide-react";
import { useState } from "react";

export function NasaqHeader() {
  const { user, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-gradient-to-r from-[var(--nasaq-primary)] to-[var(--nasaq-primary-dark)] sticky top-0 z-50 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/nasaq">
            <a className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <img 
                src="/nasaq-logo.png" 
                alt="نسق" 
                className="h-10 w-auto"
              />
              <span className="text-2xl font-bold text-white">نسق</span>
            </a>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/nasaq">
              <a className="text-white/90 hover:text-white font-medium transition-colors">
                الرئيسية
              </a>
            </Link>
            <Link href="/nasaq/manage-offers">
              <a className="text-white/90 hover:text-white font-medium transition-colors flex items-center gap-2">
                <Package className="w-4 h-4" />
                إدارة العروض
              </a>
            </Link>
            <Link href="/nasaq/bookings">
              <a className="text-white/90 hover:text-white font-medium transition-colors flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                الحجوزات
              </a>
            </Link>
            <Link href="/nasaq/analytics">
              <a className="text-white/90 hover:text-white font-medium transition-colors">
                التحليلات
              </a>
            </Link>
          </nav>

          {/* Auth & Actions */}
          <div className="hidden md:flex items-center gap-3">
            {!loading && user && (
              <>
                <Link href="/nasaq/notifications">
                  <Button variant="ghost" size="icon" className="text-white hover:text-white hover:bg-white/10">
                    <Bell className="w-5 h-5" />
                  </Button>
                </Link>
                <Link href="/nasaq/settings">
                  <Button variant="ghost" size="icon" className="text-white hover:text-white hover:bg-white/10">
                    <Settings className="w-5 h-5" />
                  </Button>
                </Link>
                <Link href="/nasaq/profile">
                  <Button variant="ghost" size="icon" className="text-white hover:text-white hover:bg-white/10">
                    <User className="w-5 h-5" />
                  </Button>
                </Link>
              </>
            )}
            {!loading && !user && (
              <a href={`/api/oauth/login?redirect=${encodeURIComponent("/nasaq")}`}>
                <Button className="bg-white hover:bg-white/90 text-[var(--nasaq-primary)] font-semibold">
                  تسجيل الدخول
                </Button>
              </a>
            )}
            {!loading && user && (
              <Link href="/nasaq/add-offer">
                <Button className="bg-white hover:bg-white/90 text-[var(--nasaq-primary)] font-semibold">
                  إضافة عرض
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
              <Link href="/nasaq">
                <a className="text-white/90 hover:text-white font-medium py-2">
                  الرئيسية
                </a>
              </Link>
              <Link href="/nasaq/manage-offers">
                <a className="text-white/90 hover:text-white font-medium py-2 flex items-center gap-2">
                  <Package className="w-4 h-4" />
                  إدارة العروض
                </a>
              </Link>
              <Link href="/nasaq/bookings">
                <a className="text-white/90 hover:text-white font-medium py-2 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" />
                  الحجوزات
                </a>
              </Link>
              <Link href="/nasaq/analytics">
                <a className="text-white/90 hover:text-white font-medium py-2">
                  التحليلات
                </a>
              </Link>
              {!loading && user && (
                <>
                  <Link href="/nasaq/notifications">
                    <a className="text-white/90 hover:text-white font-medium py-2 flex items-center gap-2">
                      <Bell className="w-4 h-4" />
                      الإشعارات
                    </a>
                  </Link>
                  <Link href="/nasaq/settings">
                    <a className="text-white/90 hover:text-white font-medium py-2 flex items-center gap-2">
                      <Settings className="w-4 h-4" />
                      الإعدادات
                    </a>
                  </Link>
                  <Link href="/nasaq/profile">
                    <a className="text-white/90 hover:text-white font-medium py-2 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      الملف الشخصي
                    </a>
                  </Link>
                  <Link href="/nasaq/add-offer">
                    <Button className="bg-white hover:bg-white/90 text-[var(--nasaq-primary)] font-semibold w-full mt-2">
                      إضافة عرض
                    </Button>
                  </Link>
                </>
              )}
              {!loading && !user && (
                <a href={`/api/oauth/login?redirect=${encodeURIComponent("/nasaq")}`} className="mt-2">
                  <Button className="bg-white hover:bg-white/90 text-[var(--nasaq-primary)] font-semibold w-full">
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
