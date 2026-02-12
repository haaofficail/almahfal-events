import { useMemo, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { mahfalEventDraft } from "@/lib/preauthDraft";
import { normalizeNumerals, parseLocalizedInt } from "@/lib/localeNumbers";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Calendar, MapPin, Users, Wallet } from "lucide-react";
import { Link } from "wouter";

export default function MahfalPreview() {
  const { user } = useAuth();
  const [name, setName] = useState("مناسبتي");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("الرياض");
  const [guests, setGuests] = useState("150");
  const [budget, setBudget] = useState("25000");

  // قوالب حقيقية (Read-only) من قاعدة البيانات
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
  const { data: templates, isLoading: templatesLoading } = trpc.tasks.getTemplates.useQuery();
  const { data: templateTasks, isLoading: templateTasksLoading } = trpc.tasks.getTemplateTasks.useQuery(
    { templateId: selectedTemplateId ?? 0 },
    { enabled: selectedTemplateId !== null }
  );

  const readiness = useMemo(() => {
    // مؤشر توضيحي فقط (مو رقم حقيقي)
    let score = 35;
    if (name.trim().length >= 3) score += 15;
    if (eventDate) score += 20;
    if (location.trim().length >= 2) score += 10;
    if (parseLocalizedInt(guests || "0") > 0) score += 10;
    if (parseLocalizedInt(budget || "0") > 0) score += 10;
    return Math.min(100, score);
  }, [name, eventDate, location, guests, budget]);

  const startNow = () => {
    // نحفظ المسودة عشان بعد التسجيل تتعبّى مباشرة
    mahfalEventDraft.set({
      name,
      eventDate: eventDate || undefined,
      location: location || undefined,
      budget: budget ? normalizeNumerals(budget) : undefined,
    });

    const returnTo = "/mahfal/events/new?from=preview";
    if (!user) {
      window.location.href = `${getLoginUrl("mahfal")}?returnTo=${encodeURIComponent(returnTo)}`;
      return;
    }
    window.location.href = returnTo;
  };

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/mahfal">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="w-5 h-5" />
              رجوع
            </Button>
          </Link>
          <div className="text-sm text-gray-500">تجربة قبل التسجيل (Preview)</div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">شف محفل قبل ما تسجّل</h1>
              <p className="text-gray-600 mb-6">
                عَبّ بيانات بسيطة… وبنوريك شكل خطتك تلقائي. التسجيل يكون آخر خطوة.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>اسم المناسبة</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} className="text-right" />
                </div>

                <div className="space-y-2">
                  <Label>تاريخ المناسبة</Label>
                  <Input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="text-right" />
                </div>

                <div className="space-y-2">
                  <Label>المدينة / الموقع</Label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
                    <Input value={location} onChange={(e) => setLocation(e.target.value)} className="text-right pr-10" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>عدد الضيوف (تقريبي)</Label>
                  <div className="relative">
                    <Users className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
                    <Input value={guests} onChange={(e) => setGuests(e.target.value)} className="text-right pr-10" inputMode="numeric" />
                  </div>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label>ميزانية تقديرية (اختياري)</Label>
                  <div className="relative">
                    <Wallet className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
                    <Input value={budget} onChange={(e) => setBudget(e.target.value)} className="text-right pr-10" inputMode="numeric" />
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">قوالب المهام الحقيقية (Preview)</h2>
              <p className="text-gray-600 mb-5">
                تقدر تختار قالب مهام حقيقي من النظام وتشوفه بالكامل قبل التسجيل (عرض فقط).
              </p>

              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="font-semibold text-gray-900">قوالب المهام</div>
                  <div className="text-sm text-gray-500">
                    {templatesLoading ? "جاري التحميل…" : `${templates?.length ?? 0} قالب`}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedTemplateId(null)}
                    className={`text-right p-4 rounded-lg border transition ${
                      selectedTemplateId === null ? "border-[var(--mahfal-primary)] bg-white" : "border-gray-200 bg-white"
                    }`}
                  >
                    <div className="font-semibold text-gray-900">بدون قالب</div>
                    <div className="text-sm text-gray-500 mt-1">يعرض لك النظام مهام مخصصة لاحقًا</div>
                  </button>

                  {(templates ?? []).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTemplateId(t.id)}
                      className={`text-right p-4 rounded-lg border transition ${
                        selectedTemplateId === t.id ? "border-[var(--mahfal-primary)] bg-white" : "border-gray-200 bg-white"
                      }`}
                    >
                      <div className="font-semibold text-gray-900">{t.name}</div>
                      <div className="text-sm text-gray-500 mt-1">
                        {typeof (t as any).taskCount === "number" ? `${(t as any).taskCount} مهام` : "قالب"}
                      </div>
                    </button>
                  ))}
                </div>

                {selectedTemplateId ? (
                  <div className="p-4 rounded-lg bg-white border border-gray-200">
                    <div className="flex items-center justify-between mb-3">
                      <div className="font-semibold text-gray-900">مهام القالب</div>
                      <div className="text-sm text-gray-500">
                        {templateTasksLoading ? "جاري التحميل…" : `${templateTasks?.length ?? 0} مهمة`}
                      </div>
                    </div>

                    {templateTasksLoading ? (
                      <div className="text-sm text-gray-600">لحظة…</div>
                    ) : (templateTasks?.length ?? 0) === 0 ? (
                      <div className="text-sm text-gray-600">ما لقينا مهام لهذا القالب.</div>
                    ) : (
                      <ul className="divide-y divide-gray-100">
                        {(templateTasks ?? []).slice(0, 12).map((task) => (
                          <li key={task.id} className="py-3">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <div className="font-medium text-gray-900">{task.name}</div>
                                <div className="text-xs text-gray-500 mt-1">
                                  {task.category ? `تصنيف: ${task.category}` : ""}
                                  {typeof task.defaultDaysBeforeEvent === "number" ? ` • قبل المناسبة بـ ${task.defaultDaysBeforeEvent} يوم` : ""}
                                  {task.isRequired ? " • أساسية" : ""}
                                </div>
                              </div>
                              <div className="text-xs text-gray-500 whitespace-nowrap">
                                {task.costEconomy ? `اقتصادي: ${task.costEconomy}` : ""}
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}

                    {(templateTasks?.length ?? 0) > 12 ? (
                      <div className="text-xs text-gray-500 mt-3">عرضنا أول 12 مهمة فقط (Preview).</div>
                    ) : null}
                  </div>
                ) : (
                  <div className="p-4 rounded-lg bg-white border border-gray-200 text-sm text-gray-600">
                    إذا اخترت قالب، بنعرض لك المهام الحقيقية هنا. بدون تسجيل.
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-24">
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-[var(--mahfal-primary)]" />
                <div className="font-semibold text-gray-900">جاهزية الخطة</div>
              </div>

              <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--mahfal-primary)]"
                  style={{ width: `${readiness}%` }}
                />
              </div>
              <div className="mt-2 text-sm text-gray-600">{readiness}% (مؤشر توضيحي)</div>

              <div className="mt-6 space-y-3">
                <Button
                  onClick={startNow}
                  className="w-full bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-hover)] text-white py-6 text-lg"
                >
                  {user ? "ابدأ إنشاء المناسبة" : "آخر خطوة: سجّل وابدأ"}
                </Button>
                <Link href="/souq/services">
                  <Button variant="outline" className="w-full py-6 text-lg">
                    تصفّح سوق الخدمات
                  </Button>
                </Link>
              </div>

              <p className="text-xs text-gray-500 mt-4">
                ما فيه تحقق/OTP الآن. الهدف تجربة التطوير. السوبر أدمن يقدر يضيف حسابات بدون تحقق.
              </p>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
