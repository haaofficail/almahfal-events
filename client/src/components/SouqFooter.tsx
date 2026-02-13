import { Link } from "wouter";
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from "lucide-react";

export function SouqFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-br from-[var(--souq-primary)] via-[var(--souq-primary-dark)] to-[var(--souq-primary)] text-white">
      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* About Section */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src="https://files.manuscdn.com/user_upload_by_module/session_file/116034946/gLUiqmJbNYxnmNun.png" alt="سوق" className="h-16 w-auto" />
            </div>
            <h3 className="text-xl font-bold mb-2">سوق | منصة الحفلات والمناسبات</h3>
            <p className="text-white/80 leading-relaxed">
              سوق متكامل للعروض والخدمات المتعلقة بالفعاليات والمناسبات مع أفضل الموردين
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-bold mb-4">روابط سريعة</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/souq" className="text-white/80 hover:text-white transition-colors">الرئيسية</Link>
              </li>
              <li>
                <Link href="/souq/marketplace" className="text-white/80 hover:text-white transition-colors">السوق</Link>
              </li>
              <li>
                <Link href="/souq/vendors" className="text-white/80 hover:text-white transition-colors">الموردين</Link>
              </li>
              <li>
                <Link href="/souq/offers" className="text-white/80 hover:text-white transition-colors">العروض</Link>
              </li>
            </ul>
          </div>

          {/* Our Systems */}
          <div>
            <h4 className="text-lg font-bold mb-4">أنظمتنا</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/mahfal" className="text-white/80 hover:text-white transition-colors">محفل - تنظيم المناسبات</Link>
              </li>
              <li>
                <Link href="/nasaq" className="text-white/80 hover:text-white transition-colors">نسق - للموردين</Link>
              </li>
              <li>
                <Link href="/souq" className="text-white/80 hover:text-white transition-colors">سوق - التسوق الذكي</Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-lg font-bold mb-4">الفئات</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/souq/marketplace?category=venues" className="text-white/80 hover:text-white transition-colors">قاعات الأفراح</Link>
              </li>
              <li>
                <Link href="/souq/marketplace?category=catering" className="text-white/80 hover:text-white transition-colors">خدمات الطعام</Link>
              </li>
              <li>
                <Link href="/souq/marketplace?category=photography" className="text-white/80 hover:text-white transition-colors">التصوير</Link>
              </li>
              <li>
                <Link href="/souq/marketplace?category=entertainment" className="text-white/80 hover:text-white transition-colors">الترفيه</Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-bold mb-4">تواصل معنا</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-white/80">
                <Phone className="w-4 h-4" />
                <span>+966 50 987 6543</span>
              </li>
              <li className="flex items-center gap-2 text-white/80">
                <Mail className="w-4 h-4" />
                <span>info@souq.sa</span>
              </li>
              <li className="flex items-start gap-2 text-white/80">
                <MapPin className="w-4 h-4 mt-1" />
                <span>جدة، المملكة العربية السعودية</span>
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
              © {currentYear} سوق. جميع الحقوق محفوظة.
            </p>
            <p className="flex items-center gap-2">
              <span>مدعوم بنظام</span>
              <Link href="/facility" className="text-white hover:text-white/80 font-semibold transition-colors">
                  نسق®
                </Link>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
