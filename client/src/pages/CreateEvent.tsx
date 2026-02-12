import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
// Header handled by AutoAppShell

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  ArrowLeft, PartyPopper, Heart, GraduationCap, Baby, Briefcase, Star, Clock,
  Users, Plane, Tent, Mic, Wrench, Rocket, Building, Award, Palette, FileText,
  Film, Trophy, Utensils, Flame, Waves, Moon, Gift, BookOpen, Activity,
  HeartHandshake, Sparkles, Music, Camera, MapPin, Flower2, Shirt, Car, UserPlus,
  Cake, Bird, Building2, Medal, Palette as PaletteIcon, Baby as BabyIcon, FileSignature,
  Clapperboard, Trophy as TrophyIcon, UtensilsCrossed, Beef, CloudMoon, Croissant,
  PartyPopper as PartyIcon, Book, Dumbbell, PersonStanding, Heart as HeartIcon, Handshake,
  Circle
} from "lucide-react";
import { useToast } from "@/contexts/ToastContext";
import { CountdownTimer } from "@/components/CountdownTimer";
import { mahfalEventDraft } from "@/lib/preauthDraft";

// أيقونات القوالب - أيقونات احترافية من lucide-react
const templateIcons: Record<string, any> = {
  // مناسبات شخصية
  wedding: Heart,
  baby_shower: Baby,
  graduation: GraduationCap,
  marriage_contract: Sparkles,
  birthday: Cake,
  funeral: Bird,
  
  // مناسبات عمل
  corporate_meeting: Briefcase,
  seminar: BookOpen,
  retirement: Medal,
  promotion: Trophy,
  
  // مناسبات عائلية
  family_gathering: Users,
  family_dinner: Utensils,
  family_trip: Plane,
  camping: Tent,
  
  // مناسبات مهنية
  conference: Mic,
  workshop: Wrench,
  product_launch: Rocket,
  branch_opening: Building,
  engagement: HeartIcon,
  employee_recognition: Award,
  exhibition: Palette,
  baby_naming: BabyIcon,
  agreement_signing: FileSignature,
  inauguration: Clapperboard,
  awards_ceremony: TrophyIcon,
  
  // مناسبات اجتماعية
  invitation: UtensilsCrossed,
  barbecue: Beef,
  pool_party: Waves, // حفلة مسبح
  evening_gathering: CloudMoon,
  ramadan_iftar: Croissant,
  eid_celebration: PartyIcon,
  quran_completion: Book,
  
  // مناسبات رياضية وخيرية
  sports_tournament: Circle, // رياضة
  marathon: Activity,
  charity_event: HeartHandshake,
  charity_auction: Handshake,
  
  // افتراضي
  default: PartyPopper,
  custom: Star,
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

  // تعبئة بيانات سريعة إذا المستخدم جاي من صفحة Preview
  useEffect(() => {
    const fromPreview = urlParams.get("from") === "preview";
    if (!fromPreview) return;
    const draft = mahfalEventDraft.get();
    if (!draft) return;

    setFormData((prev) => ({
      ...prev,
      name: draft.name ?? prev.name,
      eventDate: draft.eventDate ?? prev.eventDate,
      location: draft.location ?? prev.location,
      budget: draft.budget ?? prev.budget,
      eventType: draft.eventType ?? prev.eventType,
    }));

    mahfalEventDraft.clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

      {/* Header */}
      <header className="bg-[var(--mahfal-primary)] text-white py-4" style={{ backgroundColor: 'var(--mahfal-primary)' }}>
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
                <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: 'var(--mahfal-primary)' }}></div>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
                {/* خيار بدون قالب */}
                <Card 
                  className={`cursor-pointer transition-all ${
                    selectedTemplate === null ? "ring-2" : ""
                  }`}
                  style={{
                    borderColor: selectedTemplate === null ? 'var(--mahfal-primary)' : undefined,
                    '--tw-ring-color': 'var(--mahfal-primary)'
                  } as any}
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
                      className={`cursor-pointer transition-all ${
                        selectedTemplate === template.id ? "ring-2" : ""
                      }`}
                      style={{
                        borderColor: selectedTemplate === template.id ? 'var(--mahfal-primary)' : undefined,
                        '--tw-ring-color': 'var(--mahfal-primary)'
                      } as any}
                      onClick={() => setSelectedTemplate(template.id)}
                    >
                      <CardContent className="p-4 text-center">
                        <div 
                          className="w-16 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
                          style={{ backgroundColor: template.color ? `${template.color}20` : 'var(--mahfal-primary)' }}
                        >
                          <IconComponent 
                            className="w-8 h-8" 
                            style={{ color: template.color || 'var(--mahfal-primary)' }} 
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
                className="bg-[var(--mahfal-primary)] hover:opacity-90"
                style={{ backgroundColor: 'var(--mahfal-primary)' }}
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
                  className="bg-[var(--mahfal-primary)] hover:opacity-90"
                style={{ backgroundColor: 'var(--mahfal-primary)' }}
                >
                  {createEvent.isPending ? "جاري الإنشاء..." : "إنشاء المناسبة"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

    </div>
  );
}
