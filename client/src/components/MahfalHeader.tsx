import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { Menu, X, User, Calendar, Search, Bell } from "lucide-react";
import { useState } from "react";

export function MahfalHeader() {
  const { user, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/mahfal">
            <div className="flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer">
              <img 
                src="/mahfal-logo.png" 
                alt="محفل" 
                className="h-10 w-auto"
              />
              <span className="text-2xl font-bold text-[var(--mahfal-primary)]">محفل</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/mahfal">
              <a className="text-gray-700 hover:text-[var(--mahfal-primary)] font-medium transition-colors">
                الرئيسية
              </a>
            </Link>
            <Link href="/mahfal/events">
              <a className="text-gray-700 hover:text-[var(--mahfal-primary)] font-medium transition-colors flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                فعالياتي
              </a>
            </Link>
            <Link href="/mahfal/browse-offers">
              <a className="text-gray-700 hover:text-[var(--mahfal-primary)] font-medium transition-colors flex items-center gap-2">
                <Search className="w-4 h-4" />
                تصفح العروض
              </a>
            </Link>
            <Link href="/mahfal/browse-vendors">
              <a className="text-gray-700 hover:text-[var(--mahfal-primary)] font-medium transition-colors">
                الموردين
              </a>
            </Link>
          </nav>

          {/* Auth & Actions */}
          <div className="hidden md:flex items-center gap-3">
            {!loading && user && (
              <>
                <Link href="/mahfal/notifications">
                  <Button variant="ghost" size="icon" className="text-gray-700 hover:text-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary)]/5">
                    <Bell className="w-5 h-5" />
                  </Button>
                </Link>
                <Link href="/mahfal/profile">
                  <Button variant="ghost" size="icon" className="text-gray-700 hover:text-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary)]/5">
                    <User className="w-5 h-5" />
                  </Button>
                </Link>
              </>
            )}
            {!loading && !user && (
              <a href={`/api/oauth/login?redirect=${encodeURIComponent("/mahfal")}`}>
                <Button className="bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary)]/90 text-white">
                  تسجيل الدخول
                </Button>
              </a>
            )}
            {!loading && user && (
              <Link href="/mahfal/create-event">
                <Button className="bg-[var(--mahfal-secondary)] hover:bg-[var(--mahfal-secondary)]/90 text-gray-900">
                  إنشاء فعالية
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-gray-700 hover:text-[var(--mahfal-primary)]"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <nav className="flex flex-col gap-3">
              <Link href="/mahfal">
                <a className="text-gray-700 hover:text-[var(--mahfal-primary)] font-medium py-2">
                  الرئيسية
                </a>
              </Link>
              <Link href="/mahfal/events">
                <a className="text-gray-700 hover:text-[var(--mahfal-primary)] font-medium py-2 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  فعالياتي
                </a>
              </Link>
              <Link href="/mahfal/browse-offers">
                <a className="text-gray-700 hover:text-[var(--mahfal-primary)] font-medium py-2 flex items-center gap-2">
                  <Search className="w-4 h-4" />
                  تصفح العروض
                </a>
              </Link>
              <Link href="/mahfal/browse-vendors">
                <a className="text-gray-700 hover:text-[var(--mahfal-primary)] font-medium py-2">
                  الموردين
                </a>
              </Link>
              {!loading && user && (
                <>
                  <Link href="/mahfal/notifications">
                    <a className="text-gray-700 hover:text-[var(--mahfal-primary)] font-medium py-2 flex items-center gap-2">
                      <Bell className="w-4 h-4" />
                      الإشعارات
                    </a>
                  </Link>
                  <Link href="/mahfal/profile">
                    <a className="text-gray-700 hover:text-[var(--mahfal-primary)] font-medium py-2 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      الملف الشخصي
                    </a>
                  </Link>
                  <Link href="/mahfal/create-event">
                    <Button className="bg-[var(--yellow-500)] hover:bg-[var(--yellow-500)]/90 text-white w-full mt-2">
                      إنشاء فعالية
                    </Button>
                  </Link>
                </>
              )}
              {!loading && !user && (
                <a href={`/api/oauth/login?redirect=${encodeURIComponent("/mahfal")}`} className="mt-2">
                  <Button className="bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary)]/90 text-white w-full">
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
