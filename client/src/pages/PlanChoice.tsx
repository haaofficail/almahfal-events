import { Link } from "wouter";
import { FileText, Sparkles, ChevronLeft, FolderOpen } from "lucide-react";

export default function PlanChoice() {
  return (
    <div className="bg-background" dir="rtl">
      {/* AutoAppShell يتولى Header/Footer — لا نضيف header هنا */}

      <div className="container pt-8 pb-12 px-5">
        {/* العنوان الرئيسي */}
        <div className="text-center mb-10">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-primary-hover)] flex items-center justify-center shadow-lg shadow-[var(--mahfal-primary)]/20">
            <Sparkles className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">كيف تريد التخطيط؟</h1>
          <p className="text-muted-foreground text-sm">اختر الطريقة المناسبة لك</p>
        </div>

        {/* الخيارات */}
        <div className="max-w-md mx-auto space-y-4">
          {/* خيار القوالب الجاهزة */}
          <Link href="/mahfal/plan/templates">
            <div className="group relative bg-card rounded-2xl p-5 border border-border hover:border-[var(--mahfal-primary)]/30 hover:shadow-lg transition-all cursor-pointer">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[var(--mahfal-primary)]/10 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-6 h-6 text-[var(--mahfal-primary)]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-bold text-foreground mb-1 group-hover:text-[var(--mahfal-primary)] transition-colors">
                    اختر من القوالب الجاهزة
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    قوالب احترافية جاهزة للمناسبات الشائعة مع مهام وتكاليف تقديرية
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)]">حفل زفاف</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)]">عقد قران</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)]">عزيمة</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">+المزيد</span>
                  </div>
                </div>
                <ChevronLeft className="w-5 h-5 text-muted-foreground group-hover:text-[var(--mahfal-primary)] transition-colors mt-1 flex-shrink-0" />
              </div>
              {/* شارة */}
              <div className="absolute -top-2 -right-2 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[var(--mahfal-gold)] to-amber-500 text-white text-[11px] font-medium shadow-sm">
                الأكثر استخداماً
              </div>
            </div>
          </Link>

          {/* خيار التصميم المخصص */}
          <Link href="/mahfal/plan/custom">
            <div className="group relative bg-card rounded-2xl p-5 border border-border hover:border-[var(--mahfal-primary)]/30 hover:shadow-lg transition-all cursor-pointer">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[var(--mahfal-primary)]/10 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-6 h-6 text-[var(--mahfal-primary)]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-bold text-foreground mb-1 group-hover:text-[var(--mahfal-primary)] transition-colors">
                    صمم مناسبتك بنفسك
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    ابدأ من الصفر وأضف المهام والتفاصيل حسب احتياجك الخاص
                  </p>
                  <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                      تحكم كامل
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--mahfal-primary)]"></span>
                      مرونة عالية
                    </span>
                  </div>
                </div>
                <ChevronLeft className="w-5 h-5 text-muted-foreground group-hover:text-[var(--mahfal-primary)] transition-colors mt-1 flex-shrink-0" />
              </div>
            </div>
          </Link>
        </div>

        {/* رابط المسودات المحفوظة */}
        <div className="max-w-md mx-auto mt-5">
          <Link href="/mahfal/plan/drafts">
            <div className="group flex items-center justify-between p-3.5 rounded-xl bg-muted/50 hover:bg-muted border border-border transition-all cursor-pointer">
              <div className="flex items-center gap-3">
                <FolderOpen className="w-4.5 h-4.5 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">المسودات المحفوظة</span>
              </div>
              <ChevronLeft className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
            </div>
          </Link>
        </div>

        {/* نصيحة */}
        <div className="max-w-md mx-auto mt-5 p-3.5 rounded-xl bg-[var(--mahfal-primary)]/5 border border-[var(--mahfal-primary)]/10">
          <p className="text-sm text-[var(--mahfal-primary)] text-center">
            <span className="font-medium">نصيحة:</span> إذا كنت غير متأكد، ابدأ بالقوالب الجاهزة ويمكنك تعديلها لاحقاً
          </p>
        </div>
      </div>
    </div>
  );
}
