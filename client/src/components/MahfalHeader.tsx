import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { Menu, X, User, Calendar, Search, Bell } from "lucide-react";
import { useState } from "react";

export function MahfalHeader() {
  const { user, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header 
      className="sticky top-0 z-50 border-b transition-all duration-300"
      style={{
        background: 'var(--color-bg-elevated)',
        borderColor: 'var(--color-border-light)',
        boxShadow: 'var(--shadow-md)',
      }}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/mahfal">
            <div 
              className="flex items-center gap-3 cursor-pointer transition-all duration-300"
              style={{
                opacity: 1,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '0.8';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '1';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <img 
                src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/CYdhyISqtMSpqjkS.png" 
                alt="محفل" 
                className="h-10 w-auto"
              />
              <span 
                className="text-2xl font-bold"
                style={{ color: 'var(--color-primary)' }}
              >
                محفل
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/mahfal">
              <span 
                className="font-medium transition-all duration-300 cursor-pointer"
                style={{ color: 'var(--color-text-secondary)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--color-primary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--color-text-secondary)';
                }}
              >
                الرئيسية
              </span>
            </Link>
            <Link href="/mahfal/events">
              <span 
                className="font-medium transition-all duration-300 flex items-center gap-2 cursor-pointer"
                style={{ color: 'var(--color-text-secondary)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--color-primary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--color-text-secondary)';
                }}
              >
                <Calendar className="w-4 h-4" />
                فعالياتي
              </span>
            </Link>
            <Link href="/mahfal/browse-offers">
              <span 
                className="font-medium transition-all duration-300 flex items-center gap-2 cursor-pointer"
                style={{ color: 'var(--color-text-secondary)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--color-primary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--color-text-secondary)';
                }}
              >
                <Search className="w-4 h-4" />
                تصفح العروض
              </span>
            </Link>
            <Link href="/mahfal/browse-vendors">
              <span 
                className="font-medium transition-all duration-300 cursor-pointer"
                style={{ color: 'var(--color-text-secondary)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--color-primary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--color-text-secondary)';
                }}
              >
                الموردين
              </span>
            </Link>
          </nav>

          {/* Auth & Actions */}
          <div className="hidden md:flex items-center gap-3">
            {!loading && user && (
              <>
                <Link href="/mahfal/notifications">
                  <Button 
                    variant="ghost" 
                    size="icon"
                    className="transition-all duration-300"
                    style={{
                      color: 'var(--color-text-secondary)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = 'var(--color-primary)';
                      e.currentTarget.style.backgroundColor = 'rgba(var(--color-primary-rgb), 0.05)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = 'var(--color-text-secondary)';
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <Bell className="w-5 h-5" />
                  </Button>
                </Link>
                <Link href="/mahfal/profile">
                  <Button 
                    variant="ghost" 
                    size="icon"
                    className="transition-all duration-300"
                    style={{
                      color: 'var(--color-text-secondary)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = 'var(--color-primary)';
                      e.currentTarget.style.backgroundColor = 'rgba(var(--color-primary-rgb), 0.05)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = 'var(--color-text-secondary)';
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <User className="w-5 h-5" />
                  </Button>
                </Link>
              </>
            )}
            {!loading && !user && (
              <a href={`/api/oauth/login?redirect=${encodeURIComponent("/mahfal")}`}>
                <Button 
                  className="transition-all duration-300"
                  style={{
                    background: 'var(--color-primary-gradient)',
                    color: 'var(--color-text-inverse)',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  تسجيل الدخول
                </Button>
              </a>
            )}
            {!loading && user && (
              <Link href="/mahfal/create-event">
                <Button 
                  className="transition-all duration-300"
                  style={{
                    background: 'var(--color-secondary-gradient)',
                    color: 'var(--color-text-primary)',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  إنشاء فعالية
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden transition-all duration-300"
            style={{ color: 'var(--color-text-secondary)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--color-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--color-text-secondary)';
            }}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div 
            className="md:hidden py-4 border-t"
            style={{ borderColor: 'var(--color-border-light)' }}
          >
            <nav className="flex flex-col gap-3">
              <Link href="/mahfal">
                <span 
                  className="font-medium py-2 cursor-pointer block transition-all duration-300"
                  style={{ color: 'var(--color-text-secondary)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--color-primary)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--color-text-secondary)';
                  }}
                >
                  الرئيسية
                </span>
              </Link>
              <Link href="/mahfal/events">
                <span 
                  className="font-medium py-2 flex items-center gap-2 cursor-pointer transition-all duration-300"
                  style={{ color: 'var(--color-text-secondary)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--color-primary)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--color-text-secondary)';
                  }}
                >
                  <Calendar className="w-4 h-4" />
                  فعالياتي
                </span>
              </Link>
              <Link href="/mahfal/browse-offers">
                <span 
                  className="font-medium py-2 flex items-center gap-2 cursor-pointer transition-all duration-300"
                  style={{ color: 'var(--color-text-secondary)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--color-primary)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--color-text-secondary)';
                  }}
                >
                  <Search className="w-4 h-4" />
                  تصفح العروض
                </span>
              </Link>
              <Link href="/mahfal/browse-vendors">
                <span 
                  className="font-medium py-2 cursor-pointer block transition-all duration-300"
                  style={{ color: 'var(--color-text-secondary)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--color-primary)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--color-text-secondary)';
                  }}
                >
                  الموردين
                </span>
              </Link>
              {!loading && user && (
                <>
                  <Link href="/mahfal/notifications">
                    <span 
                      className="font-medium py-2 flex items-center gap-2 cursor-pointer transition-all duration-300"
                      style={{ color: 'var(--color-text-secondary)' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = 'var(--color-primary)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = 'var(--color-text-secondary)';
                      }}
                    >
                      <Bell className="w-4 h-4" />
                      الإشعارات
                    </span>
                  </Link>
                  <Link href="/mahfal/profile">
                    <span 
                      className="font-medium py-2 flex items-center gap-2 cursor-pointer transition-all duration-300"
                      style={{ color: 'var(--color-text-secondary)' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = 'var(--color-primary)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = 'var(--color-text-secondary)';
                      }}
                    >
                      <User className="w-4 h-4" />
                      الملف الشخصي
                    </span>
                  </Link>
                  <Link href="/mahfal/create-event">
                    <Button 
                      className="w-full mt-2 transition-all duration-300"
                      style={{
                        background: 'var(--color-secondary-gradient)',
                        color: 'var(--color-text-primary)',
                        boxShadow: 'var(--shadow-sm)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                      }}
                    >
                      إنشاء فعالية
                    </Button>
                  </Link>
                </>
              )}
              {!loading && !user && (
                <a href={`/api/oauth/login?redirect=${encodeURIComponent("/mahfal")}`} className="mt-2">
                  <Button 
                    className="w-full transition-all duration-300"
                    style={{
                      background: 'var(--color-primary-gradient)',
                      color: 'var(--color-text-inverse)',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                    }}
                  >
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
