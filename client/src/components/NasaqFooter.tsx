import { Link } from "wouter";
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from "lucide-react";

export function NasaqFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-br from-[var(--nasaq-primary)] via-[var(--nasaq-primary-dark)] to-[var(--nasaq-primary)] text-white">
      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* About Section */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src="/nasaq-logo.png" alt="نسق" className="h-12 w-auto" />
              <h3 className="text-2xl font-bold">نسق</h3>
            </div>
            <p className="text-white/80 leading-relaxed">
              نظام متكامل لإدارة الموردين والعروض والحجوزات للمنشآت والخدمات
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-bold mb-4">روابط سريعة</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/nasaq">
                  <a className="text-white/80 hover:text-white transition-colors">الرئيسية</a>
                </Link>
              </li>
              <li>
                <Link href="/nasaq/manage-offers">
                  <a className="text-white/80 hover:text-white transition-colors">إدارة العروض</a>
                </Link>
              </li>
              <li>
                <Link href="/nasaq/bookings">
                  <a className="text-white/80 hover:text-white transition-colors">الحجوزات</a>
                </Link>
              </li>
              <li>
                <Link href="/nasaq/analytics">
                  <a className="text-white/80 hover:text-white transition-colors">التحليلات</a>
                </Link>
              </li>
            </ul>
          </div>

          {/* Tools */}
          <div>
            <h4 className="text-lg font-bold mb-4">الأدوات</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/nasaq/add-offer">
                  <a className="text-white/80 hover:text-white transition-colors">إضافة عرض جديد</a>
                </Link>
              </li>
              <li>
                <Link href="/nasaq/calendar">
                  <a className="text-white/80 hover:text-white transition-colors">التقويم</a>
                </Link>
              </li>
              <li>
                <Link href="/nasaq/reports">
                  <a className="text-white/80 hover:text-white transition-colors">التقارير</a>
                </Link>
              </li>
              <li>
                <Link href="/nasaq/settings">
                  <a className="text-white/80 hover:text-white transition-colors">الإعدادات</a>
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-bold mb-4">تواصل معنا</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-white/80">
                <Phone className="w-4 h-4" />
                <span>+966 50 555 7777</span>
              </li>
              <li className="flex items-center gap-2 text-white/80">
                <Mail className="w-4 h-4" />
                <span>support@nasaq.sa</span>
              </li>
              <li className="flex items-start gap-2 text-white/80">
                <MapPin className="w-4 h-4 mt-1" />
                <span>الدمام، المملكة العربية السعودية</span>
              </li>
            </ul>

            {/* Social Media */}
            <div className="flex gap-3 mt-4">
              <a href="#" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-white/70">
            <p>
              © {currentYear} نسق®. جميع الحقوق محفوظة.
            </p>
            <p>
              نظام إدارة متكامل للموردين والمنشآت
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
