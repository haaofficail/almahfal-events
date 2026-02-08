/**
 * Nasaq Admin Layout
 * Layout قياسي لجميع صفحات Admin مع Header + Sidebar + Content + RTL
 * 
 * ⚠️ CRITICAL:
 * - لا تستخدم أي ألوان مباشرة - استخدم CSS variables فقط
 * - RTL support إجباري
 * - Mobile Sidebar = Drawer Overlay (المرحلة B)
 */

import { ReactNode, useState } from 'react';
import { Menu, X, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { NasaqButton, NasaqSidebarItem } from '../components';

export interface NasaqAdminLayoutProps {
  children: ReactNode;
  sidebarItems: Array<{
    icon: ReactNode;
    label: string;
    href: string;
    active?: boolean;
  }>;
  user?: {
    name: string;
    email?: string;
  };
  onLogout?: () => void;
}

export default function NasaqAdminLayout({
  children,
  sidebarItems,
  user,
  onLogout,
}: NasaqAdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--background)]" dir="rtl">
      {/* Header - ثابت في الأعلى */}
      <header className="fixed top-0 right-0 left-0 z-[var(--z-fixed)] bg-[var(--surface)] border-b border-[var(--border)] shadow-[var(--shadow-sm)]">
        <div className="flex items-center justify-between h-16 px-4">
          {/* Logo + Title */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-[var(--surface-hover)] rounded-[var(--radius-md)] transition-colors"
              aria-label="فتح القائمة"
            >
              <Menu className="w-5 h-5 text-[var(--foreground)]" />
            </button>
            
            <h1 className="text-xl font-bold text-[var(--primary)]">
              لوحة التحكم
            </h1>
          </div>

          {/* User Info + Logout */}
          {user && (
            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-[var(--foreground)]">{user.name}</p>
                {user.email && (
                  <p className="text-xs text-[var(--text-muted)]">{user.email}</p>
                )}
              </div>
              
              {onLogout && (
                <NasaqButton
                  variant="ghost"
                  size="sm"
                  onClick={onLogout}
                  className="gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">تسجيل الخروج</span>
                </NasaqButton>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Sidebar - Desktop: ثابت على اليمين | Mobile: Drawer Overlay */}
      <aside
        className={cn(
          // Base styles
          'fixed top-16 right-0 bottom-0 w-64 bg-[var(--surface)] border-l border-[var(--border)]',
          'overflow-y-auto transition-transform duration-300 ease-in-out',
          'z-[var(--z-sticky)]',
          
          // Desktop: دائماً ظاهر
          'lg:translate-x-0',
          
          // Mobile: Drawer Overlay
          sidebarOpen ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <nav className="p-4 space-y-1">
          {sidebarItems.map((item, index) => (
            <NasaqSidebarItem
              key={index}
              icon={item.icon}
              label={item.label}
              href={item.href}
              active={item.active}
              onClick={() => setSidebarOpen(false)} // إغلاق Sidebar عند النقر (Mobile)
            />
          ))}
        </nav>
      </aside>

      {/* Mobile Overlay - يظهر خلف Sidebar عند الفتح */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[var(--z-modal-backdrop)] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="إغلاق القائمة"
        />
      )}

      {/* Main Content */}
      <main
        className={cn(
          'pt-16', // مساحة للـ Header
          'lg:pr-64', // مساحة للـ Sidebar (Desktop فقط)
          'min-h-screen',
        )}
      >
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
