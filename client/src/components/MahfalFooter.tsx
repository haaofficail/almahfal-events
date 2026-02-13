import { Link } from "wouter";
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from "lucide-react";

export function MahfalFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-br from-[var(--mahfal-primary)] via-[var(--mahfal-primary-hover)] to-[var(--mahfal-primary)] text-white">
      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* About Section */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/YwNoUhRIFnhYiWEU.png" alt="محفل" className="h-20 w-auto" />
              <h3 className="text-2xl font-bold text-[var(--yellow-500)]">محفل</h3>
            </div>
            <p className="text-white/80 leading-relaxed">
              منصة رائدة لتخطيط وتنظيم الفعاليات والمناسبات الخاصة في المملكة العربية السعودية
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-bold mb-4 text-[var(--yellow-500)]">روابط سريعة</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/mahfal" className="text-white/80 hover:text-[var(--yellow-500)] transition-colors">الرئيسية</Link>
              </li>
              <li>
                <Link href="/mahfal/events" className="text-white/80 hover:text-[var(--yellow-500)] transition-colors">فعالياتي</Link>
              </li>
              <li>
                <Link href="/mahfal/browse-offers" className="text-white/80 hover:text-[var(--yellow-500)] transition-colors">تصفح العروض</Link>
              </li>
              <li>
                <Link href="/mahfal/browse-vendors" className="text-white/80 hover:text-[var(--yellow-500)] transition-colors">الموردين</Link>
              </li>
            </ul>
          </div>

          {/* Our Systems */}
          <div>
            <h4 className="text-lg font-bold mb-4 text-[var(--yellow-500)]">أنظمتنا</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/mahfal" className="text-white/80 hover:text-[var(--yellow-500)] transition-colors">محفل - تنظيم المناسبات</Link>
              </li>
              <li>
                <Link href="/nasaq" className="text-white/80 hover:text-[var(--yellow-500)] transition-colors">نسق - للموردين</Link>
              </li>
              <li>
                <Link href="/souq" className="text-white/80 hover:text-[var(--yellow-500)] transition-colors">سوق - التسوق الذكي</Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-lg font-bold mb-4 text-[var(--yellow-500)]">خدماتنا</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/mahfal/create-event" className="text-white/80 hover:text-[var(--yellow-500)] transition-colors">إنشاء فعالية</Link>
              </li>
              <li>
                <Link href="/mahfal/plan" className="text-white/80 hover:text-[var(--yellow-500)] transition-colors">تخطيط الفعالية</Link>
              </li>
              <li>
                <Link href="/mahfal/calendar" className="text-white/80 hover:text-[var(--yellow-500)] transition-colors">التقويم</Link>
              </li>
              <li>
                <Link href="/mahfal/favorites" className="text-white/80 hover:text-[var(--yellow-500)] transition-colors">المفضلة</Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-bold mb-4 text-[var(--yellow-500)]">تواصل معنا</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-white/80">
                <Phone className="w-4 h-4 text-[var(--yellow-500)]" />
                <span>+966 50 123 4567</span>
              </li>
              <li className="flex items-center gap-2 text-white/80">
                <Mail className="w-4 h-4 text-[var(--yellow-500)]" />
                <span>info@mahfal.sa</span>
              </li>
              <li className="flex items-start gap-2 text-white/80">
                <MapPin className="w-4 h-4 text-[var(--yellow-500)] mt-1" />
                <span>الرياض، المملكة العربية السعودية</span>
              </li>
            </ul>

            {/* Social Media */}
            <div className="flex gap-3 mt-4">
              <span className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center cursor-default opacity-60" aria-label="Facebook" title="قريباً">
                <Facebook className="w-4 h-4" />
              </span>
              <span className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center cursor-default opacity-60" aria-label="Twitter" title="قريباً">
                <Twitter className="w-4 h-4" />
              </span>
              <span className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center cursor-default opacity-60" aria-label="Instagram" title="قريباً">
                <Instagram className="w-4 h-4" />
              </span>
              <span className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center cursor-default opacity-60" aria-label="LinkedIn" title="قريباً">
                <Linkedin className="w-4 h-4" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-white/70">
            <p>
              © {currentYear} محفل. جميع الحقوق محفوظة.
            </p>
            <p className="flex items-center gap-2">
              <span>مدعوم بنظام</span>
              <Link href="/facility" className="text-[var(--yellow-500)] hover:text-[var(--yellow-500)]/80 font-semibold transition-colors">
                  نسق®
                </Link>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
