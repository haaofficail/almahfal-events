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
              <img src="/souq-logo.png" alt="السوق" className="h-12 w-auto" />
              <h3 className="text-2xl font-bold">السوق</h3>
            </div>
            <p className="text-white/80 leading-relaxed">
              سوق متكامل للعروض والخدمات المتعلقة بالفعاليات والمناسبات مع أفضل الموردين
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-bold mb-4">روابط سريعة</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/souq">
                  <a className="text-white/80 hover:text-white transition-colors">الرئيسية</a>
                </Link>
              </li>
              <li>
                <Link href="/souq/marketplace">
                  <a className="text-white/80 hover:text-white transition-colors">السوق</a>
                </Link>
              </li>
              <li>
                <Link href="/souq/vendors">
                  <a className="text-white/80 hover:text-white transition-colors">الموردين</a>
                </Link>
              </li>
              <li>
                <Link href="/souq/offers">
                  <a className="text-white/80 hover:text-white transition-colors">العروض</a>
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-lg font-bold mb-4">الفئات</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/souq/marketplace?category=venues">
                  <a className="text-white/80 hover:text-white transition-colors">قاعات الأفراح</a>
                </Link>
              </li>
              <li>
                <Link href="/souq/marketplace?category=catering">
                  <a className="text-white/80 hover:text-white transition-colors">خدمات الطعام</a>
                </Link>
              </li>
              <li>
                <Link href="/souq/marketplace?category=photography">
                  <a className="text-white/80 hover:text-white transition-colors">التصوير</a>
                </Link>
              </li>
              <li>
                <Link href="/souq/marketplace?category=entertainment">
                  <a className="text-white/80 hover:text-white transition-colors">الترفيه</a>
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
              © {currentYear} السوق. جميع الحقوق محفوظة.
            </p>
            <p className="flex items-center gap-2">
              <span>مدعوم بنظام</span>
              <Link href="/facility">
                <a className="text-white hover:text-white/80 font-semibold transition-colors">
                  نسق®
                </a>
              </Link>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
