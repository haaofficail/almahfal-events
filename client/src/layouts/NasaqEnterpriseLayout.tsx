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

const NASAQ_BLUE = "oklch(0.52 0.18 240)";
const NASAQ_BLUE_DARK = "oklch(0.44 0.18 240)";
const NASAQ_BLUE_LIGHT = "oklch(0.92 0.04 240)";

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

  const sidebarWidth = sidebarCollapsed ? "w-16" : "w-56";

  return (
    <div className="min-h-screen bg-[oklch(0.97_0.005_240)] flex" dir="rtl">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/30 z-40 md:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`${sidebarWidth} bg-white border-l border-[oklch(0.92_0.04_240)] flex-col fixed right-0 top-0 h-screen z-50 transition-all duration-200 hidden md:flex`}>
        {/* Logo */}
        <div className="h-12 flex items-center justify-between border-b border-[oklch(0.92_0.04_240)] px-3">
          <Link href="/nasaq/dashboard">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold" style={{ background: `linear-gradient(135deg, ${NASAQ_BLUE}, ${NASAQ_BLUE_DARK})` }}>
                ن
              </div>
              {!sidebarCollapsed && <span className="text-sm font-bold" style={{ color: NASAQ_BLUE }}>نَسق</span>}
            </div>
          </Link>
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="w-6 h-6 rounded flex items-center justify-center hover:bg-[oklch(0.92_0.04_240)] transition-colors"
          >
            {sidebarCollapsed ? <ChevronLeft className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href || (item.href !== "/nasaq/dashboard" && location.startsWith(item.href + "/"));
            return (
              <Link key={item.href} href={item.href}>
                <div className={`flex items-center gap-2.5 px-3 py-2 mx-1.5 my-0.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? "bg-[oklch(0.92_0.04_240)] text-[oklch(0.44_0.18_240)]"
                    : "text-muted-foreground hover:bg-muted/50"
                }`}>
                  <Icon className="w-4 h-4 shrink-0" />
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* User Info */}
        {!sidebarCollapsed && (
          <div className="border-t border-[oklch(0.92_0.04_240)] p-3">
            <div className="flex items-center gap-2 text-xs">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-white" style={{ background: `linear-gradient(135deg, ${NASAQ_BLUE}, ${NASAQ_BLUE_DARK})` }}>
                <User className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground truncate">{user?.name || "مورد"}</p>
                <p className="text-[10px] text-muted-foreground truncate">{user?.email}</p>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Sidebar */}
      <aside className={`fixed right-0 top-0 h-screen w-56 bg-white border-l border-[oklch(0.92_0.04_240)] z-50 transition-transform duration-200 md:hidden ${mobileOpen ? "translate-x-0" : "translate-x-full"}`}>
        <div className="h-12 flex items-center justify-between border-b border-[oklch(0.92_0.04_240)] px-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold" style={{ background: `linear-gradient(135deg, ${NASAQ_BLUE}, ${NASAQ_BLUE_DARK})` }}>
              ن
            </div>
            <span className="text-sm font-bold" style={{ color: NASAQ_BLUE }}>نَسق</span>
          </div>
          <button onClick={() => setMobileOpen(false)} className="w-6 h-6 rounded flex items-center justify-center">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto py-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href || (item.href !== "/nasaq/dashboard" && location.startsWith(item.href + "/"));
            return (
              <Link key={item.href} href={item.href}>
                <div onClick={() => setMobileOpen(false)} className={`flex items-center gap-2.5 px-3 py-2 mx-1.5 my-0.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  isActive ? "bg-[oklch(0.92_0.04_240)] text-[oklch(0.44_0.18_240)]" : "text-muted-foreground hover:bg-muted/50"
                }`}>
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className={`flex-1 transition-all duration-200 ${sidebarCollapsed ? "md:mr-16" : "md:mr-56"}`}>
        {/* Top Bar */}
        <header className={`h-12 bg-white/80 backdrop-blur-sm border-b border-[oklch(0.92_0.04_240)] fixed top-0 left-0 z-30 transition-all duration-200 ${sidebarCollapsed ? "md:right-16" : "md:right-56"} right-0`}>
          <div className="h-full px-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button onClick={() => setMobileOpen(true)} className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors">
                <Menu className="w-4 h-4" />
              </button>
              <Button variant="ghost" size="sm" onClick={() => window.history.back()} className="text-xs gap-1 h-7">
                <ChevronLeft className="w-3.5 h-3.5" />
                رجوع
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <NotificationDropdown />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <User className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href="/vendor/profile" className="flex items-center gap-2 w-full text-xs">
                      <User className="w-3.5 h-3.5" /> الملف الشخصي
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/vendor/settings" className="flex items-center gap-2 w-full text-xs">
                      <Settings className="w-3.5 h-3.5" /> الإعدادات
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600 text-xs">
                    <LogOut className="w-3.5 h-3.5 ml-2" /> تسجيل الخروج
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="pt-12 min-h-screen">
          {children}
        </main>
      </div>
    </div>
  );
}
