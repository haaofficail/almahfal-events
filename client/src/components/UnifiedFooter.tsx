import { Link } from "wouter";

export function UnifiedFooter() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-white border-t border-[#E5E5E5] py-6 mt-auto" dir="rtl">
      <div className="container px-5">
        <div className="flex flex-col items-center gap-4">
          {/* الشعار والحقوق */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-3">
            <img src="/logo.png" alt="محفل®" className="h-8 w-auto" />
            <span className="text-sm text-[#999]">
              © {currentYear} محفل®. جميع الحقوق محفوظة.
            </span>
          </div>
          
          {/* روابط سريعة */}
          <div className="flex items-center gap-4 text-sm text-[#666]">
            <Link href="/about">
              <span className="hover:text-[#8B1538] transition-colors">عن محفل</span>
            </Link>
            <Link href="/privacy">
              <span className="hover:text-[#8B1538] transition-colors">سياسة الخصوصية</span>
            </Link>
            <Link href="/terms">
              <span className="hover:text-[#8B1538] transition-colors">الشروط والأحكام</span>
            </Link>
          </div>
          
          {/* عبارة نسق كمشغل */}
          <div className="flex items-center gap-2 text-xs text-[#AAA] pt-2 border-t border-[#F0F0F0] w-full justify-center">
            <span>تشغيل وإدارة</span>
            <Link href="/nasaq">
              <span className="text-[#8B5CF6] hover:text-[#7C3AED] transition-colors font-medium">نَسق®</span>
            </Link>
            <span>لحلول الأعمال</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default UnifiedFooter;
