import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Package, Calendar, Users, Settings, FileText,
  BarChart3, User, LogOut, ChevronLeft, ChevronRight, Menu, X,
  CreditCard, Bell, Store, Briefcase, MessageSquare, Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import NotificationDropdown from "@/components/NotificationDropdown";

interface NasaqEnterpriseLayoutProps {
  children: ReactNode;
}

const NASAQ_BLUE = "var(--nasaq-primary)";
const NASAQ_BLUE_DARK = "var(--nasaq-primary-dark)";
const NASAQ_BLUE_LIGHT = "var(--nasaq-border)";

const navigationItems = [
  { icon: LayoutDashboard, label: "لوحة التحكم", href: "/nasaq/dashboard" },
  { icon: Package, label: "الخدمات", href: "/vendor/services" },
  { icon: Calendar, label: "الحجوزات", href: "/vendor/bookings" },
  { icon: Users, label: "العملاء", href: "/vendor/customers" },
  { icon: CreditCard, label: "الفواتير", href: "/vendor/invoices" },
  { icon: Wallet, label: "المحفظة", href: "/vendor/wallet" },
  { icon: BarChart3, label: "التقارير", href: "/vendor/reports" },
  { icon: MessageSquare, label: "الرسائل", href: "/vendor/messages" },
  { icon: Settings, label: "الإعدادات", href: "/vendor/settings" },
];

export default function NasaqEnterpriseLayout({ children }: NasaqEnterpriseLayoutProps) {
  const [location] = useLocation();
  const { user } = useAuth();
  const logoutMutation = trpc.auth.logout.useMutation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    window.location.href = "/nasaq/login";
  };

  const sidebarWidth = sidebarCollapsed ? "w-16" : "w-64";

  return (
    <div className="min-h-screen bg-white flex" dir="rtl">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/30 z-40 md:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar - محسّن بهوية getnasaq.com */}
      <aside className={`${sidebarWidth} bg-white border-l border-slate-100 flex-col fixed right-0 top-0 h-screen z-50 transition-all duration-300 ease-in-out hidden md:flex shadow-sm`}>
        {/* Logo - مساحة أكبر */}
        <div className="h-16 flex items-center justify-between border-b border-slate-100 px-4">
          <Link href="/nasaq/dashboard">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-base font-bold shadow-sm" style={{ background: `linear-gradient(135deg, ${NASAQ_BLUE}, ${NASAQ_BLUE_DARK})` }}>
                ن
              </div>
              {!sidebarCollapsed && <span className="text-lg font-bold" style={{ color: NASAQ_BLUE }}>نَسق</span>}
            </div>
          </Link>
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-50 transition-colors"
          >
            {sidebarCollapsed ? <ChevronLeft className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
          </button>
        </div>

        {/* Navigation - spacing أكبر وتأثيرات أنعم */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href || (item.href !== "/nasaq/dashboard" && location.startsWith(item.href + "/"));
            return (
              <Link key={item.href} href={item.href}>
                <div className={`flex items-center gap-3 px-4 py-3 mb-1 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-gradient-to-l from-blue-50 to-transparent text-[var(--nasaq-primary)] shadow-sm border-r-2 border-[var(--nasaq-primary)]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-[var(--nasaq-primary)]"
                }`}>
                  <Icon className="w-5 h-5 shrink-0" />
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* User Info - محسّن */}
        {!sidebarCollapsed && (
          <div className="border-t border-slate-100 p-4">
            <div className="flex items-center gap-3 text-sm">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white shadow-sm" style={{ background: `linear-gradient(135deg, ${NASAQ_BLUE}, ${NASAQ_BLUE_DARK})` }}>
                <User className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-900 truncate">{user?.name || "مورد"}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Sidebar */}
      <aside className={`fixed right-0 top-0 h-screen w-64 bg-white border-l border-slate-100 z-50 transition-transform duration-300 md:hidden shadow-lg ${mobileOpen ? "translate-x-0" : "translate-x-full"}`}>
        <div className="h-16 flex items-center justify-between border-b border-slate-100 px-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-base font-bold shadow-sm" style={{ background: `linear-gradient(135deg, ${NASAQ_BLUE}, ${NASAQ_BLUE_DARK})` }}>
              ن
            </div>
            <span className="text-lg font-bold" style={{ color: NASAQ_BLUE }}>نَسق</span>
          </div>
          <button onClick={() => setMobileOpen(false)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-50">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href || (item.href !== "/nasaq/dashboard" && location.startsWith(item.href + "/"));
            return (
              <Link key={item.href} href={item.href}>
                <div onClick={() => setMobileOpen(false)} className={`flex items-center gap-3 px-4 py-3 mb-1 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                  isActive ? "bg-gradient-to-l from-blue-50 to-transparent text-[var(--nasaq-primary)] shadow-sm border-r-2 border-[var(--nasaq-primary)]" : "text-slate-600 hover:bg-slate-50 hover:text-[var(--nasaq-primary)]"
                }`}>
                  <Icon className="w-5 h-5 shrink-0" />
                  <span>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? "md:mr-16" : "md:mr-64"}`}>
        {/* Top Bar - محسّن */}
        <header className={`h-16 bg-white/95 backdrop-blur-md border-b border-slate-100 fixed top-0 left-0 z-30 transition-all duration-300 shadow-sm ${sidebarCollapsed ? "md:right-16" : "md:right-64"} right-0`}>
          <div className="h-full px-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileOpen(true)} className="md:hidden w-10 h-10 rounded-xl flex items-center justify-center hover:bg-slate-50 transition-colors">
                <Menu className="w-5 h-5" />
              </button>
              <Button variant="ghost" size="sm" onClick={() => window.history.back()} className="text-sm gap-2 h-9 hover:bg-slate-50">
                <ChevronLeft className="w-4 h-4" />
                رجوع
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <NotificationDropdown />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-slate-50">
                    <User className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link href="/vendor/profile" className="flex items-center gap-2 w-full text-sm">
                      <User className="w-4 h-4" /> الملف الشخصي
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/vendor/settings" className="flex items-center gap-2 w-full text-sm">
                      <Settings className="w-4 h-4" /> الإعدادات
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600 text-sm">
                    <LogOut className="w-4 h-4 ml-2" /> تسجيل الخروج
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page Content - خلفية بيضاء نقية */}
        <main className="pt-16 min-h-screen bg-white">
          {children}
        </main>
      </div>
    </div>
  );
}
