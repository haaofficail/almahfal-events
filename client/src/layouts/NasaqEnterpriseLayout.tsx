import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Package, 
  Calendar, 
  Users, 
  Settings, 
  FileText, 
  BarChart3,
  Bell,
  User,
  LogOut,
  ChevronLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

interface NasaqEnterpriseLayoutProps {
  children: ReactNode;
}

// Navigation items for Nasaq Portal
const navigationItems = [
  { icon: LayoutDashboard, label: "لوحة التحكم", href: "/vendor/dashboard" },
  { icon: Package, label: "الخدمات", href: "/vendor/services" },
  { icon: Calendar, label: "الحجوزات", href: "/vendor/bookings" },
  { icon: Users, label: "العملاء", href: "/vendor/customers" },
  { icon: BarChart3, label: "التقارير", href: "/vendor/reports" },
  { icon: FileText, label: "الفواتير", href: "/vendor/invoices" },
  { icon: Settings, label: "الإعدادات", href: "/vendor/settings" },
];

export default function NasaqEnterpriseLayout({ children }: NasaqEnterpriseLayoutProps) {
  const [location] = useLocation();
  const { user } = useAuth();
  const logoutMutation = trpc.auth.logout.useMutation();

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    window.location.href = "/vendor/login";
  };

  return (
    <div className="min-h-screen bg-gray-50 flex" dir="rtl">
      {/* Sidebar - Right Side */}
      <aside className="w-64 bg-white border-l border-gray-200 flex flex-col fixed right-0 top-0 h-screen z-40">
        {/* Logo */}
        <div className="h-16 flex items-center justify-center border-b border-gray-200 px-4">
          <Link href="/vendor/dashboard">
            <img 
              src="https://cdn.manus.space/almahfal-events/nasaq-logo-official.png" 
              alt="نسق" 
              className="h-8"
            />
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href || location.startsWith(item.href + "/");
            
            return (
              <Link key={item.href} href={item.href}>
                <a
                  className={`
                    flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-sm font-medium transition-colors
                    ${isActive 
                      ? "bg-purple-50 text-purple-700" 
                      : "text-gray-700 hover:bg-gray-50"
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </a>
              </Link>
            );
          })}
        </nav>

        {/* User Info at Bottom */}
        <div className="border-t border-gray-200 p-4">
          <div className="flex items-center gap-3 text-sm">
            <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
              <User className="w-4 h-4 text-purple-700" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 truncate">{user?.name || "مورد"}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 mr-64">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-gray-200 fixed top-0 left-0 right-64 z-30">
          <div className="h-full px-6 flex items-center justify-between">
            {/* Left Side - Actions */}
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={() => window.history.back()}>
                <ChevronLeft className="w-4 h-4 ml-1" />
                رجوع
              </Button>
            </div>

            {/* Right Side - Notifications & User */}
            <div className="flex items-center gap-3">
              {/* Notifications */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80">
                  <div className="p-3 border-b">
                    <h3 className="font-semibold">الإشعارات</h3>
                  </div>
                  <div className="p-4 text-center text-sm text-gray-500">
                    لا توجد إشعارات جديدة
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <User className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href="/vendor/profile">
                      <a className="flex items-center gap-2 w-full">
                        <User className="w-4 h-4" />
                        الملف الشخصي
                      </a>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/vendor/settings">
                      <a className="flex items-center gap-2 w-full">
                        <Settings className="w-4 h-4" />
                        الإعدادات
                      </a>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                    <LogOut className="w-4 h-4 ml-2" />
                    تسجيل الخروج
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="pt-16 min-h-screen">
          {children}
        </main>
      </div>
    </div>
  );
}
