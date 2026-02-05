import { Link } from "wouter";
import { ArrowRight, FileText, Sparkles, ChevronLeft, FolderOpen } from "lucide-react";

export default function PlanChoice() {
  return (
    <div className="min-h-screen bg-[#FAFAFA]" dir="rtl">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="container">
          <div className="flex items-center justify-between h-14">
            <Link href="/">
              <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors">
                <ArrowRight className="w-4 h-4" />
                رجوع
              </button>
            </Link>
            <span className="text-sm font-bold text-[var(--mahfal-primary)]">خطط مناسبتك</span>
            <div className="w-16" />
          </div>
        </div>
      </header>

      <div className="container pt-24 pb-12 px-5">
        {/* العنوان الرئيسي */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[var(--mahfal-primary)] to-[#6B102B] flex items-center justify-center shadow-lg shadow-[var(--mahfal-primary)]/20">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">كيف تريد التخطيط؟</h1>
          <p className="text-gray-500">اختر الطريقة المناسبة لك</p>
        </div>

        {/* الخيارات */}
        <div className="max-w-md mx-auto space-y-4">
          {/* خيار القوالب الجاهزة */}
          <Link href="/plan/templates">
            <div className="group relative bg-white rounded-2xl p-6 border-2 border-gray-100 hover:border-[var(--mahfal-primary)]/30 hover:shadow-xl transition-all cursor-pointer">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-100 to-amber-50 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-7 h-7 text-amber-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-[var(--mahfal-primary)] transition-colors">
                    اختر من القوالب الجاهزة
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    قوالب احترافية جاهزة للمناسبات الشائعة مع مهام وتكاليف تقديرية
                  </p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <span className="text-xs px-2 py-1 rounded-full bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)]">حفل زفاف</span>
                    <span className="text-xs px-2 py-1 rounded-full bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)]">عقد قران</span>
                    <span className="text-xs px-2 py-1 rounded-full bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)]">عزيمة</span>
                    <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-500">+المزيد</span>
                  </div>
                </div>
                <ChevronLeft className="w-5 h-5 text-gray-300 group-hover:text-[var(--mahfal-primary)] transition-colors mt-1" />
              </div>
              {/* شارة "الأكثر استخداماً" */}
              <div className="absolute -top-2 -right-2 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-white text-xs font-medium shadow-md">
                ⭐ الأكثر استخداماً
              </div>
            </div>
          </Link>

          {/* خيار التصميم المخصص */}
          <Link href="/plan/custom">
            <div className="group relative bg-white rounded-2xl p-6 border-2 border-gray-100 hover:border-[var(--mahfal-primary)]/30 hover:shadow-xl transition-all cursor-pointer">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-100 to-purple-50 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-7 h-7 text-purple-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-[var(--mahfal-primary)] transition-colors">
                    صمم مناسبتك بنفسك
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    ابدأ من الصفر وأضف المهام والتفاصيل حسب احتياجك الخاص
                  </p>
                  <div className="flex items-center gap-2 mt-3 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400"></span>
                      تحكم كامل
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                      مرونة عالية
                    </span>
                  </div>
                </div>
                <ChevronLeft className="w-5 h-5 text-gray-300 group-hover:text-[var(--mahfal-primary)] transition-colors mt-1" />
              </div>
            </div>
          </Link>
        </div>

        {/* رابط المسودات المحفوظة */}
        <div className="max-w-md mx-auto mt-6">
          <Link href="/plan/drafts">
            <div className="group flex items-center justify-between p-4 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 transition-all cursor-pointer">
              <div className="flex items-center gap-3">
                <FolderOpen className="w-5 h-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">المسودات المحفوظة</span>
              </div>
              <ChevronLeft className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
            </div>
          </Link>
        </div>

        {/* نصيحة */}
        <div className="max-w-md mx-auto mt-6 p-4 rounded-xl bg-blue-50 border border-blue-100">
          <p className="text-sm text-blue-700 text-center">
            💡 <span className="font-medium">نصيحة:</span> إذا كنت غير متأكد، ابدأ بالقوالب الجاهزة ويمكنك تعديلها لاحقاً
          </p>
        </div>
      </div>
    </div>
  );
}
