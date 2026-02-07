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
          <Link href="/nasaq" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <img 
                src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/hHLDikuLyAztVMhv.png" 
                alt="نسق" 
                className="h-10 w-auto"
              />
              <span className="text-2xl font-bold text-white">نسق</span>
            </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/nasaq" className="text-white/90 hover:text-white font-medium transition-colors">
                الرئيسية
              </Link>
            <Link href="/nasaq/manage-offers" className="text-white/90 hover:text-white font-medium transition-colors flex items-center gap-2">
                <Package className="w-4 h-4" />
                إدارة العروض
              </Link>
            <Link href="/nasaq/bookings" className="text-white/90 hover:text-white font-medium transition-colors flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                الحجوزات
              </Link>
            <Link href="/nasaq/analytics" className="text-white/90 hover:text-white font-medium transition-colors">
                التحليلات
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
              <Link href="/nasaq" className="text-white/90 hover:text-white font-medium py-2">
                  الرئيسية
                </Link>
              <Link href="/nasaq/manage-offers" className="text-white/90 hover:text-white font-medium py-2 flex items-center gap-2">
                  <Package className="w-4 h-4" />
                  إدارة العروض
                </Link>
              <Link href="/nasaq/bookings" className="text-white/90 hover:text-white font-medium py-2 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" />
                  الحجوزات
                </Link>
              <Link href="/nasaq/analytics" className="text-white/90 hover:text-white font-medium py-2">
                  التحليلات
                </Link>
              {!loading && user && (
                <>
                  <Link href="/nasaq/notifications" className="text-white/90 hover:text-white font-medium py-2 flex items-center gap-2">
                      <Bell className="w-4 h-4" />
                      الإشعارات
                    </Link>
                  <Link href="/nasaq/settings" className="text-white/90 hover:text-white font-medium py-2 flex items-center gap-2">
                      <Settings className="w-4 h-4" />
                      الإعدادات
                    </Link>
                  <Link href="/nasaq/profile" className="text-white/90 hover:text-white font-medium py-2 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      الملف الشخصي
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
