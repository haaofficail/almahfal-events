/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Footer موحد احترافي - يأخذ الألوان من AutoAppShell
 * Professional Unified Footer with Dynamic Colors & Admin Link
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { Link } from "wouter";
import { Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin, Shield } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";

export function UnifiedFooter() {
  const currentYear = new Date().getFullYear();
  const { user } = useAuth();
  
  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-12 mt-auto" dir="rtl">
      <div className="container px-5">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* القسم الأول: الشعار والوصف */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/YwNoUhRIFnhYiWEU.png" alt="محفل®" className="h-20 w-auto" />
              <div>
                <h3 className="text-xl font-bold text-[var(--primary)]">محفل®</h3>
                <p className="text-xs text-gray-400">منصة تخطيط المناسبات</p>
              </div>
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">
              منصة شاملة لتخطيط وإدارة المناسبات والفعاليات، مع سوق متكامل للخدمات والمنشآت.
            </p>
            {/* وسائل التواصل الاجتماعي */}
            <div className="flex items-center gap-3">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" 
                 className="w-9 h-9 rounded-full bg-gray-700 hover:bg-[var(--primary)] flex items-center justify-center transition-all">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer"
                 className="w-9 h-9 rounded-full bg-gray-700 hover:bg-[var(--primary)] flex items-center justify-center transition-all">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"
                 className="w-9 h-9 rounded-full bg-gray-700 hover:bg-[var(--primary)] flex items-center justify-center transition-all">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer"
                 className="w-9 h-9 rounded-full bg-gray-700 hover:bg-[var(--primary)] flex items-center justify-center transition-all">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* القسم الثاني: روابط سريعة */}
          <div className="space-y-4">
            <h4 className="text-lg font-bold text-[var(--primary)] mb-4">روابط سريعة</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/">
                  <span className="text-gray-300 hover:text-[var(--primary)] transition-colors cursor-pointer">الرئيسية</span>
                </Link>
              </li>
              <li>
                <Link href="/souq">
                  <span className="text-gray-300 hover:text-[var(--primary)] transition-colors cursor-pointer">السوق</span>
                </Link>
              </li>
              <li>
                <Link href="/about">
                  <span className="text-gray-300 hover:text-[var(--primary)] transition-colors cursor-pointer">عن محفل</span>
                </Link>
              </li>
              <li>
                <Link href="/how-it-works">
                  <span className="text-gray-300 hover:text-[var(--primary)] transition-colors cursor-pointer">كيف يعمل</span>
                </Link>
              </li>
              <li>
                <Link href="/pricing">
                  <span className="text-gray-300 hover:text-[var(--primary)] transition-colors cursor-pointer">الأسعار</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* القسم الثالث: الدعم والمساعدة */}
          <div className="space-y-4">
            <h4 className="text-lg font-bold text-[var(--primary)] mb-4">الدعم والمساعدة</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/help">
                  <span className="text-gray-300 hover:text-[var(--primary)] transition-colors cursor-pointer">مركز المساعدة</span>
                </Link>
              </li>
              <li>
                <Link href="/faq">
                  <span className="text-gray-300 hover:text-[var(--primary)] transition-colors cursor-pointer">الأسئلة الشائعة</span>
                </Link>
              </li>
              <li>
                <Link href="/contact">
                  <span className="text-gray-300 hover:text-[var(--primary)] transition-colors cursor-pointer">اتصل بنا</span>
                </Link>
              </li>
              <li>
                <Link href="/privacy">
                  <span className="text-gray-300 hover:text-[var(--primary)] transition-colors cursor-pointer">سياسة الخصوصية</span>
                </Link>
              </li>
              <li>
                <Link href="/terms">
                  <span className="text-gray-300 hover:text-[var(--primary)] transition-colors cursor-pointer">الشروط والأحكام</span>
                </Link>
              </li>
              {/* رابط الأدمن - يظهر للمستخدمين المصرح لهم فقط */}
              {user?.role === 'admin' && (
                <li>
                  <Link href="/admin">
                    <span className="text-amber-400 hover:text-amber-300 transition-colors cursor-pointer flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      لوحة الأدمن
                    </span>
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* القسم الرابع: معلومات الاتصال */}
          <div className="space-y-4">
            <h4 className="text-lg font-bold text-[var(--primary)] mb-4">تواصل معنا</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[var(--primary)] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-300">+966 50 123 4567</p>
                  <p className="text-xs text-gray-400">الأحد - الخميس: 9 صباحاً - 6 مساءً</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[var(--primary)] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-300">info@mahfal.sa</p>
                  <p className="text-xs text-gray-400">نرد خلال 24 ساعة</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[var(--primary)] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-300">الرياض، المملكة العربية السعودية</p>
                  <p className="text-xs text-gray-400">طريق الملك فهد، حي العليا</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* الخط الفاصل */}
        <div className="border-t border-gray-700 pt-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* الحقوق */}
            <p className="text-sm text-gray-400">
              © {currentYear} محفل®. جميع الحقوق محفوظة.
            </p>
            
            {/* عبارة نسق كمشغل */}
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <span>تشغيل وإدارة</span>
              <Link href="/nasaq">
                <span className="text-[var(--primary)] hover:opacity-80 transition-opacity font-medium cursor-pointer">نَسق®</span>
              </Link>
              <span>لحلول الأعمال</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default UnifiedFooter;
