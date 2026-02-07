import { Link } from "wouter";
import { ArrowRight, FileText, Shield, AlertCircle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function TermsAndConditions() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              منصة محفل
            </Link>
          <Link href="/">
            <Button variant="outline" size="sm">
              <ArrowRight className="h-4 w-4 ml-2" />
              العودة للرئيسية
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-block p-4 bg-white/10 rounded-2xl mb-6">
              <FileText className="h-16 w-16" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              الشروط والأحكام
            </h1>
            <p className="text-xl opacity-90">
              آخر تحديث: 05 فبراير 2026
            </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Introduction */}
            <Card className="p-8 border-2 border-purple-100">
              <div className="flex items-start gap-4 mb-4">
                <div className="p-2 bg-[var(--nasaq-bg-light)] rounded-lg">
                  <AlertCircle className="h-6 w-6 text-[var(--nasaq-primary)]" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-800 mb-3">مقدمة</h2>
                  <p className="text-slate-600 leading-relaxed">
                    مرحباً بك في منصة محفل. باستخدامك لهذه المنصة، فإنك توافق على الالتزام بالشروط والأحكام التالية. يرجى قراءتها بعناية قبل استخدام خدماتنا.
                  </p>
                </div>
              </div>
            </Card>

            {/* Section 1 */}
            <Card className="p-8">
              <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-3">
                <span className="flex items-center justify-center w-8 h-8 bg-[var(--nasaq-primary)] text-white rounded-full text-sm">1</span>
                تعريف الخدمات
              </h2>
              <div className="space-y-3 text-slate-600 leading-relaxed mr-11">
                <p>
                  منصة محفل هي منصة إلكترونية متكاملة تقدم ثلاثة أنظمة رئيسية:
                </p>
                <ul className="space-y-2 mr-6">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span><strong>محفل:</strong> نظام تخطيط المناسبات للعملاء</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span><strong>السوق:</strong> سوق إلكتروني لخدمات ومنتجات المناسبات</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <span><strong>نسق:</strong> نظام إدارة للموردين والمنشآت</span>
                  </li>
                </ul>
              </div>
            </Card>

            {/* Section 2 */}
            <Card className="p-8">
              <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-3">
                <span className="flex items-center justify-center w-8 h-8 bg-[var(--nasaq-primary)] text-white rounded-full text-sm">2</span>
                شروط الاستخدام
              </h2>
              <div className="space-y-3 text-slate-600 leading-relaxed mr-11">
                <p>
                  عند استخدام منصة محفل، فإنك توافق على:
                </p>
                <ul className="space-y-2 mr-6">
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>تقديم معلومات دقيقة وصحيحة عند التسجيل</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>الحفاظ على سرية بيانات حسابك وكلمة المرور</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>عدم استخدام المنصة لأغراض غير قانونية أو غير أخلاقية</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>احترام حقوق الملكية الفكرية للمنصة والمستخدمين الآخرين</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>الالتزام بجميع القوانين والأنظمة المعمول بها في المملكة العربية السعودية</span>
                  </li>
                </ul>
              </div>
            </Card>

            {/* Section 3 */}
            <Card className="p-8">
              <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-3">
                <span className="flex items-center justify-center w-8 h-8 bg-[var(--nasaq-primary)] text-white rounded-full text-sm">3</span>
                الحجوزات والمدفوعات
              </h2>
              <div className="space-y-3 text-slate-600 leading-relaxed mr-11">
                <p>
                  جميع الحجوزات والمدفوعات تخضع للشروط التالية:
                </p>
                <ul className="space-y-2 mr-6">
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>الأسعار المعروضة قابلة للتغيير دون إشعار مسبق</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>يجب إتمام الدفع خلال المدة المحددة لتأكيد الحجز</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>سياسة الإلغاء والاسترجاع تخضع لشروط كل مورد على حدة</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>المنصة تعمل كوسيط بين العملاء والموردين ولا تتحمل مسؤولية جودة الخدمات المقدمة</span>
                  </li>
                </ul>
              </div>
            </Card>

            {/* Section 4 */}
            <Card className="p-8">
              <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-3">
                <span className="flex items-center justify-center w-8 h-8 bg-[var(--nasaq-primary)] text-white rounded-full text-sm">4</span>
                مسؤوليات الموردين
              </h2>
              <div className="space-y-3 text-slate-600 leading-relaxed mr-11">
                <p>
                  الموردون المسجلون في نظام نسق يلتزمون بـ:
                </p>
                <ul className="space-y-2 mr-6">
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>تقديم معلومات دقيقة عن خدماتهم ومنتجاتهم</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>الالتزام بالمواعيد والجودة المتفق عليها</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>الرد على استفسارات العملاء في الوقت المناسب</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>امتلاك التراخيص والتصاريح اللازمة لمزاولة نشاطهم</span>
                  </li>
                </ul>
              </div>
            </Card>

            {/* Section 5 */}
            <Card className="p-8">
              <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-3">
                <span className="flex items-center justify-center w-8 h-8 bg-[var(--nasaq-primary)] text-white rounded-full text-sm">5</span>
                الخصوصية وحماية البيانات
              </h2>
              <div className="space-y-3 text-slate-600 leading-relaxed mr-11">
                <p>
                  نحن نلتزم بحماية خصوصيتك وفقاً لسياسة الخصوصية الخاصة بنا:
                </p>
                <ul className="space-y-2 mr-6">
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>نجمع ونستخدم بياناتك الشخصية فقط للأغراض المحددة</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>لن نشارك بياناتك مع أطراف ثالثة دون موافقتك</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>نستخدم تقنيات أمان متقدمة لحماية بياناتك</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>لك الحق في الوصول إلى بياناتك وتعديلها أو حذفها</span>
                  </li>
                </ul>
              </div>
            </Card>

            {/* Section 6 */}
            <Card className="p-8">
              <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-3">
                <span className="flex items-center justify-center w-8 h-8 bg-[var(--nasaq-primary)] text-white rounded-full text-sm">6</span>
                إخلاء المسؤولية
              </h2>
              <div className="space-y-3 text-slate-600 leading-relaxed mr-11">
                <p>
                  المنصة تقدم الخدمات "كما هي" دون أي ضمانات:
                </p>
                <ul className="space-y-2 mr-6">
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>لا نضمن توفر الخدمة بشكل دائم أو خالي من الأخطاء</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>لا نتحمل مسؤولية أي أضرار مباشرة أو غير مباشرة ناتجة عن استخدام المنصة</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--nasaq-primary)]">•</span>
                    <span>المعاملات تتم بين العملاء والموردين مباشرة، والمنصة ليست طرفاً فيها</span>
                  </li>
                </ul>
              </div>
            </Card>

            {/* Section 7 */}
            <Card className="p-8">
              <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-3">
                <span className="flex items-center justify-center w-8 h-8 bg-[var(--nasaq-primary)] text-white rounded-full text-sm">7</span>
                التعديلات على الشروط والأحكام
              </h2>
              <div className="space-y-3 text-slate-600 leading-relaxed mr-11">
                <p>
                  نحتفظ بالحق في تعديل هذه الشروط والأحكام في أي وقت. سيتم إشعارك بأي تغييرات جوهرية عبر البريد الإلكتروني أو من خلال إشعار على المنصة. استمرارك في استخدام المنصة بعد التعديلات يعني موافقتك على الشروط الجديدة.
                </p>
              </div>
            </Card>

            {/* Section 8 */}
            <Card className="p-8 border-2 border-purple-100">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-[var(--nasaq-bg-light)] rounded-lg">
                  <Shield className="h-6 w-6 text-[var(--nasaq-primary)]" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-800 mb-3">القانون الحاكم</h2>
                  <p className="text-slate-600 leading-relaxed">
                    تخضع هذه الشروط والأحكام وتفسر وفقاً لقوانين المملكة العربية السعودية. أي نزاع ينشأ عن هذه الشروط يخضع للاختصاص القضائي الحصري للمحاكم السعودية.
                  </p>
                </div>
              </div>
            </Card>

            {/* Contact */}
            <Card className="p-8 bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-100">
              <h2 className="text-2xl font-bold text-slate-800 mb-4">تواصل معنا</h2>
              <p className="text-slate-600 leading-relaxed mb-4">
                إذا كان لديك أي استفسارات حول هذه الشروط والأحكام، يرجى التواصل معنا عبر:
              </p>
              <div className="space-y-2 text-slate-600">
                <p><strong>البريد الإلكتروني:</strong> support@mahfal.sa</p>
                <p><strong>الهاتف:</strong> +966 XX XXX XXXX</p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-8 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-slate-400">
            © 2026 منصة محفل. جميع الحقوق محفوظة.
          </p>
          <p className="text-sm text-slate-500 mt-2">
            مدعوم بنظام نسق
          </p>
        </div>
      </footer>
    </div>
  );
}
