import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { MahfalHeader } from "@/components/MahfalHeader";
import { MahfalFooter } from "@/components/MahfalFooter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, PartyPopper, Heart, GraduationCap, Baby, Briefcase, Star, Clock } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";
import { CountdownTimer } from "@/components/CountdownTimer";

// أيقونات القوالب
const templateIcons: Record<string, any> = {
  wedding: Heart,
  graduation: GraduationCap,
  baby: Baby,
  corporate: Briefcase,
  default: PartyPopper,
};

export default function CreateEvent() {
  const [, navigate] = useLocation();
  const { showToast } = useToast();
  const [step, setStep] = useState(1);
  const [selectedTemplate, setSelectedTemplate] = useState<number | null>(null);
  
  // قراءة نوع المناسبة من URL
  const urlParams = new URLSearchParams(window.location.search);
  const eventTypeFromUrl = urlParams.get('type') || '';
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    eventDate: "",
    location: "",
    budget: "",
    eventType: eventTypeFromUrl, // تحديد نوع المناسبة تلقائياً
  });

  const { data: templates, isLoading: templatesLoading } = trpc.tasks.getTemplates.useQuery();
  const createEvent = trpc.events.create.useMutation({
    onSuccess: (data) => {
      showToast({ type: "success", title: "نجاح", message: "تم إنشاء المناسبة بنجاح" });
      navigate(`/events/${data.event.id}`);
    },
    onError: (error) => {
      showToast({ type: "error", title: "خطأ", message: error.message || "حدث خطأ أثناء إنشاء المناسبة" });
    },
  });

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      showToast({ type: "error", title: "خطأ", message: "يرجى إدخال اسم المناسبة" });
      return;
    }

    // تحويل أنواع المناسبات من URL إلى الأنواع المسموحة
    const eventTypeMap: Record<string, string> = {
      'wedding': 'wedding',
      'birthday': 'birthday',
      'graduation': 'graduation',
      'corporate': 'corporate',
      'baby_shower': 'other',
      'engagement': 'engagement',
    };
    const eventType = eventTypeMap[formData.eventType] || 'other';
    
    createEvent.mutate({
      title: formData.name,
      type: eventType as any, // استخدام نوع المناسبة من النموذج
      description: formData.description || undefined,
      startDate: formData.eventDate ? new Date(formData.eventDate).getTime() : Date.now(),
      endDate: formData.eventDate ? new Date(formData.eventDate).getTime() + 86400000 : Date.now() + 86400000,
      location: formData.location || undefined,
      budget: formData.budget ? parseFloat(formData.budget) : undefined,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <MahfalHeader />
      {/* Header */}
      <header className="bg-[#7F011A] text-white py-4">
        <div className="container">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">إنشاء مناسبة جديدة</h1>
              <p className="text-white/80 mt-1">الخطوة {step} من 2</p>
            </div>
            <Link href="/mahfal/events">
              <Button variant="outline" className="border-white text-white hover:bg-white/10">
                <ArrowLeft className="w-4 h-4 ml-2" />
                رجوع
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container py-5 max-w-4xl">
        {step === 1 && (
          <div>
            <h2 className="text-xl font-bold mb-6">اختر نوع المناسبة (اختياري)</h2>
            <p className="text-gray-600 mb-8">
              اختيار قالب سيساعدك بإضافة مهام افتراضية مناسبة لنوع مناسبتك
            </p>

            {templatesLoading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7F011A]"></div>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
                {/* خيار بدون قالب */}
                <Card 
                  className={`cursor-pointer transition-all hover:border-[#7F011A] ${
                    selectedTemplate === null ? "border-[#7F011A] ring-2 ring-[#7F011A]/20" : ""
                  }`}
                  onClick={() => setSelectedTemplate(null)}
                >
                  <CardContent className="p-4 text-center">
                    <div className="w-16 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Star className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="font-semibold">مناسبة مخصصة</h3>
                    <p className="text-sm text-gray-500 mt-1">أضف مهامك بنفسك</p>
                  </CardContent>
                </Card>

                {templates?.map((template) => {
                  const IconComponent = templateIcons[template.icon || "default"] || PartyPopper;
                  return (
                    <Card 
                      key={template.id}
                      className={`cursor-pointer transition-all hover:border-[#7F011A] ${
                        selectedTemplate === template.id ? "border-[#7F011A] ring-2 ring-[#7F011A]/20" : ""
                      }`}
                      onClick={() => setSelectedTemplate(template.id)}
                    >
                      <CardContent className="p-4 text-center">
                        <div 
                          className="w-16 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
                          style={{ backgroundColor: `${template.color || "#7F011A"}20` }}
                        >
                          <IconComponent 
                            className="w-8 h-8" 
                            style={{ color: template.color || "#7F011A" }} 
                          />
                        </div>
                        <h3 className="font-semibold">{template.name}</h3>
                        {template.description && (
                          <p className="text-sm text-gray-500 mt-1 line-clamp-2">{template.description}</p>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}

            <div className="flex justify-end">
              <Button 
                onClick={() => setStep(2)}
                className="bg-[#7F011A] hover:bg-[#6a0116]"
              >
                التالي
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>تفاصيل المناسبة</CardTitle>
              <CardDescription>أدخل المعلومات الأساسية لمناسبتك</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">اسم المناسبة *</Label>
                <Input
                  id="name"
                  placeholder="مثال: حفل زفاف أحمد وسارة"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">وصف المناسبة</Label>
                <Textarea
                  id="description"
                  placeholder="أضف تفاصيل إضافية عن مناسبتك..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="eventDate">تاريخ المناسبة</Label>
                <Input
                  id="eventDate"
                  type="date"
                  value={formData.eventDate}
                  onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                />
                
                {/* عداد تنازلي فاخر */}
                {formData.eventDate && (
                  <div className="mt-6 p-4 bg-gradient-to-br from-[var(--mahfal-primary)]/5 to-[var(--mahfal-gold)]/5 rounded-xl border-2 border-[var(--mahfal-primary)]/20">
                    <div className="flex items-center gap-2 mb-4">
                      <Clock className="w-5 h-5 text-[var(--mahfal-primary)]" />
                      <h3 className="font-bold text-[var(--mahfal-primary)]">الوقت المتبقي للمناسبة</h3>
                    </div>
                    <CountdownTimer 
                      targetDate={new Date(formData.eventDate)} 
                      size="md"
                      showLabels={true}
                    />
                  </div>
                )}
              </div>

                <div className="space-y-2">
                  <Label htmlFor="budget">الميزانية المتوقعة (ر.س)</Label>
                  <Input
                    id="budget"
                    type="number"
                    placeholder="0"
                    value={formData.budget}
                    onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">موقع المناسبة</Label>
                <Input
                  id="location"
                  placeholder="مثال: فندق الريتز كارلتون، الرياض"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>

              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={() => setStep(1)}>
                  السابق
                </Button>
                <Button 
                  onClick={handleSubmit}
                  disabled={createEvent.isPending}
                  className="bg-[#7F011A] hover:bg-[#6a0116]"
                >
                  {createEvent.isPending ? "جاري الإنشاء..." : "إنشاء المناسبة"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      <MahfalFooter />
    </div>
  );
}
