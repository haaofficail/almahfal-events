import { Link } from "wouter";
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from "lucide-react";

export function MahfalFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-br from-[#8B1538] via-[#6B1028] to-[#8B1538] text-white">
      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* About Section */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src="/mahfal-logo.png" alt="محفل" className="h-12 w-auto" />
              <h3 className="text-2xl font-bold text-[#F59E0B]">محفل</h3>
            </div>
            <p className="text-white/80 leading-relaxed">
              منصة رائدة لتخطيط وتنظيم الفعاليات والمناسبات الخاصة في المملكة العربية السعودية
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-bold mb-4 text-[#F59E0B]">روابط سريعة</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/mahfal">
                  <a className="text-white/80 hover:text-[#F59E0B] transition-colors">الرئيسية</a>
                </Link>
              </li>
              <li>
                <Link href="/mahfal/events">
                  <a className="text-white/80 hover:text-[#F59E0B] transition-colors">فعالياتي</a>
                </Link>
              </li>
              <li>
                <Link href="/mahfal/browse-offers">
                  <a className="text-white/80 hover:text-[#F59E0B] transition-colors">تصفح العروض</a>
                </Link>
              </li>
              <li>
                <Link href="/mahfal/browse-vendors">
                  <a className="text-white/80 hover:text-[#F59E0B] transition-colors">الموردين</a>
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-lg font-bold mb-4 text-[#F59E0B]">خدماتنا</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/mahfal/create-event">
                  <a className="text-white/80 hover:text-[#F59E0B] transition-colors">إنشاء فعالية</a>
                </Link>
              </li>
              <li>
                <Link href="/mahfal/plan">
                  <a className="text-white/80 hover:text-[#F59E0B] transition-colors">تخطيط الفعالية</a>
                </Link>
              </li>
              <li>
                <Link href="/mahfal/calendar">
                  <a className="text-white/80 hover:text-[#F59E0B] transition-colors">التقويم</a>
                </Link>
              </li>
              <li>
                <Link href="/mahfal/favorites">
                  <a className="text-white/80 hover:text-[#F59E0B] transition-colors">المفضلة</a>
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-bold mb-4 text-[#F59E0B]">تواصل معنا</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-white/80">
                <Phone className="w-4 h-4 text-[#F59E0B]" />
                <span>+966 50 123 4567</span>
              </li>
              <li className="flex items-center gap-2 text-white/80">
                <Mail className="w-4 h-4 text-[#F59E0B]" />
                <span>info@mahfal.sa</span>
              </li>
              <li className="flex items-start gap-2 text-white/80">
                <MapPin className="w-4 h-4 text-[#F59E0B] mt-1" />
                <span>الرياض، المملكة العربية السعودية</span>
              </li>
            </ul>

            {/* Social Media */}
            <div className="flex gap-3 mt-4">
              <a href="#" className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#F59E0B] flex items-center justify-center transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#F59E0B] flex items-center justify-center transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#F59E0B] flex items-center justify-center transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#F59E0B] flex items-center justify-center transition-colors">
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
              © {currentYear} محفل. جميع الحقوق محفوظة.
            </p>
            <p className="flex items-center gap-2">
              <span>مدعوم بنظام</span>
              <Link href="/facility">
                <a className="text-[#F59E0B] hover:text-[#F59E0B]/80 font-semibold transition-colors">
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
