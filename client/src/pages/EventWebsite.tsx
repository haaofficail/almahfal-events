import { useState } from "react";
import { ArrowLeft, Globe, Eye, EyeOff, Save, ExternalLink, Calendar, MapPin, Mail, Users } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

export default function EventWebsite() {
  const [, setLocation] = useLocation();
  const { eventId } = useParams<{ eventId: string }>();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  // Dummy data
  const [website, setWebsite] = useState({
    title: "حفل زفاف أحمد وفاطمة",
    subtitle: "نسعد بحضوركم",
    description: "يسرنا دعوتكم لحضور حفل زفافنا المبارك",
    theme: "elegant",
    primaryColor: "#8B1538",
    coverImage: "",
    welcomeMessage: "أهلاً وسهلاً بكم في موقع حفلنا",
    showGuestList: false,
    showTimeline: true,
    showLocation: true,
    showRSVP: true,
    isPublished: false,
  });

  const handleSave = async () => {
    setSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setSaving(false);
    toast({
      title: "تم الحفظ بنجاح",
      description: "تم حفظ تغييرات صفحة الويب",
    });
  };

  const handlePublish = async () => {
    setWebsite({ ...website, isPublished: !website.isPublished });
    toast({
      title: website.isPublished ? "تم إلغاء النشر" : "تم النشر بنجاح",
      description: website.isPublished 
        ? "صفحة الويب غير متاحة للعامة الآن"
        : "صفحة الويب متاحة الآن للمدعوين",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 p-4 md:p-8" dir="rtl">
      {/* Header */}
      <div className="max-w-5xl mx-auto mb-6">
        <Button
          variant="ghost"
          onClick={() => setLocation("/mahfal/events")}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 ml-2" />
          العودة للمناسبات
        </Button>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] flex items-center justify-center">
              <Globe className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                صفحة الويب
              </h1>
              <p className="text-gray-600">أنشئ موقعاً جميلاً لمناسبتك</p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handlePublish}
              className="gap-2"
            >
              {website.isPublished ? (
                <>
                  <EyeOff className="w-4 h-4" />
                  إلغاء النشر
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  نشر
                </>
              )}
            </Button>
            
            <Button
              onClick={handleSave}
              disabled={saving}
              className="gap-2 bg-[var(--mahfal-primary)]"
            >
              <Save className="w-4 h-4" />
              {saving ? "جاري الحفظ..." : "حفظ"}
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Settings Panel */}
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">المعلومات الأساسية</h2>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">عنوان المناسبة *</Label>
                <Input
                  id="title"
                  value={website.title}
                  onChange={(e) => setWebsite({ ...website, title: e.target.value })}
                  placeholder="حفل زفاف أحمد وفاطمة"
                />
              </div>

              <div>
                <Label htmlFor="subtitle">العنوان الفرعي</Label>
                <Input
                  id="subtitle"
                  value={website.subtitle}
                  onChange={(e) => setWebsite({ ...website, subtitle: e.target.value })}
                  placeholder="نسعد بحضوركم"
                />
              </div>

              <div>
                <Label htmlFor="description">الوصف</Label>
                <Textarea
                  id="description"
                  value={website.description}
                  onChange={(e) => setWebsite({ ...website, description: e.target.value })}
                  placeholder="يسرنا دعوتكم..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="welcomeMessage">رسالة الترحيب</Label>
                <Textarea
                  id="welcomeMessage"
                  value={website.welcomeMessage}
                  onChange={(e) => setWebsite({ ...website, welcomeMessage: e.target.value })}
                  placeholder="أهلاً وسهلاً بكم..."
                  rows={2}
                />
              </div>

              <div>
                <Label htmlFor="primaryColor">اللون الأساسي</Label>
                <div className="flex gap-2">
                  <Input
                    id="primaryColor"
                    type="color"
                    value={website.primaryColor}
                    onChange={(e) => setWebsite({ ...website, primaryColor: e.target.value })}
                    className="w-20 h-10"
                  />
                  <Input
                    value={website.primaryColor}
                    onChange={(e) => setWebsite({ ...website, primaryColor: e.target.value })}
                    placeholder="#8B1538"
                  />
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">خيارات العرض</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="showTimeline">عرض الجدول الزمني</Label>
                <Switch
                  id="showTimeline"
                  checked={website.showTimeline}
                  onCheckedChange={(checked) => setWebsite({ ...website, showTimeline: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="showLocation">عرض الموقع</Label>
                <Switch
                  id="showLocation"
                  checked={website.showLocation}
                  onCheckedChange={(checked) => setWebsite({ ...website, showLocation: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="showRSVP">عرض نموذج التأكيد (RSVP)</Label>
                <Switch
                  id="showRSVP"
                  checked={website.showRSVP}
                  onCheckedChange={(checked) => setWebsite({ ...website, showRSVP: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="showGuestList">عرض قائمة المدعوين</Label>
                <Switch
                  id="showGuestList"
                  checked={website.showGuestList}
                  onCheckedChange={(checked) => setWebsite({ ...website, showGuestList: checked })}
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Preview Panel */}
        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">معاينة</h2>
              {website.isPublished && (
                <Button variant="ghost" size="sm" className="gap-2">
                  <ExternalLink className="w-4 h-4" />
                  فتح الموقع
                </Button>
              )}
            </div>

            {/* Preview */}
            <div className="border-2 border-gray-200 rounded-lg overflow-hidden">
              {/* Hero Section */}
              <div 
                className="p-8 text-center text-white"
                style={{ backgroundColor: website.primaryColor }}
              >
                <h1 className="text-3xl font-bold mb-2">{website.title}</h1>
                {website.subtitle && (
                  <p className="text-lg opacity-90">{website.subtitle}</p>
                )}
              </div>

              {/* Content */}
              <div className="p-6 bg-white space-y-4">
                {website.welcomeMessage && (
                  <div className="text-center">
                    <p className="text-gray-700">{website.welcomeMessage}</p>
                  </div>
                )}

                {website.description && (
                  <div className="text-center">
                    <p className="text-gray-600 text-sm">{website.description}</p>
                  </div>
                )}

                {/* Features */}
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {website.showTimeline && (
                    <div className="p-3 bg-gray-50 rounded text-center text-sm flex items-center justify-center gap-2">
                      <Calendar className="w-4 h-4 text-[var(--mahfal-primary)]" />
                      الجدول الزمني
                    </div>
                  )}
                  {website.showLocation && (
                    <div className="p-3 bg-gray-50 rounded text-center text-sm flex items-center justify-center gap-2">
                      <MapPin className="w-4 h-4 text-[var(--mahfal-primary)]" />
                      الموقع
                    </div>
                  )}
                  {website.showRSVP && (
                    <div className="p-3 bg-gray-50 rounded text-center text-sm flex items-center justify-center gap-2">
                      <Mail className="w-4 h-4 text-[var(--mahfal-primary)]" />
                      تأكيد الحضور
                    </div>
                  )}
                  {website.showGuestList && (
                    <div className="p-3 bg-gray-50 rounded text-center text-sm flex items-center justify-center gap-2">
                      <Users className="w-4 h-4 text-[var(--mahfal-primary)]" />
                      المدعوين
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Status */}
            <div className="mt-4 p-3 rounded-lg bg-gray-50">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">الحالة:</span>
                <span className={`font-medium ${website.isPublished ? 'text-green-600' : 'text-gray-500'}`}>
                  {website.isPublished ? "منشور" : "مسودة"}
                </span>
              </div>
              {website.isPublished && (
                <div className="mt-2 text-xs text-gray-500">
                  الرابط: https://mahfal.space/event/ahmad-fatima-123
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
