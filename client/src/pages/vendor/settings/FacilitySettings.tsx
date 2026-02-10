import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  ArrowRight, 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  Camera,
  Save,
  Loader2
} from "lucide-react";

// ألوان نسق الرسمية
export default function FacilitySettings() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  // بيانات المنشأة
  const [facilityData, setFacilityData] = useState({
    name: "",
    nameEn: "",
    description: "",
    category: "",
    subcategory: "",
    phone: "",
    email: "",
    website: "",
    address: "",
    city: "",
    district: "",
    postalCode: "",
    latitude: "",
    longitude: "",
    logo: "",
    coverImage: "",
    commercialRegister: "",
    vatNumber: "",
  });

  // جلب بيانات المنشأة الحالية
  const { data: vendor } = trpc.vendor.getProfile.useQuery();
  
  useEffect(() => {
    if (vendor) {
      setFacilityData({
        name: vendor.name || "",
        nameEn: "",
        description: vendor.description || "",
        category: String(vendor.category || ""),
        subcategory: "",
        phone: vendor.phone || "",
        email: vendor.email || "",
        website: vendor.website || "",
        address: vendor.address || "",
        city: vendor.city || "",
        district: "",
        postalCode: "",
        latitude: "",
        longitude: "",
        logo: vendor.logo || "",
        coverImage: vendor.coverImage || "",
        commercialRegister: vendor.commercialRegister || "",
        vatNumber: vendor.taxNumber || "",
      });
    }
  }, [vendor]);

  const updateProfile = trpc.vendor.updateProfile.useMutation({
    onSuccess: () => {
      toast({
        title: "تم الحفظ",
        description: "تم تحديث بيانات المنشأة بنجاح",
      });
    },
    onError: (error: any) => {
      toast({
        title: "خطأ",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await updateProfile.mutateAsync({
        name: facilityData.name,
        description: facilityData.description,
        category: facilityData.category,
        phone: facilityData.phone,
        email: facilityData.email,
        website: facilityData.website,
        address: facilityData.address,
        city: facilityData.city,
        logo: facilityData.logo,
        coverImage: facilityData.coverImage,
        commercialRegister: facilityData.commercialRegister,
        taxNumber: facilityData.vatNumber,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const categories = [
    { value: "venues", label: "قاعات ومناسبات" },
    { value: "catering", label: "ضيافة وتموين" },
    { value: "photography", label: "تصوير وفيديو" },
    { value: "decoration", label: "ديكور وتنسيق" },
    { value: "entertainment", label: "ترفيه وفعاليات" },
    { value: "beauty", label: "تجميل وعناية" },
    { value: "fashion", label: "أزياء وإكسسوارات" },
    { value: "transport", label: "نقل وسيارات" },
    { value: "gifts", label: "هدايا وتوزيعات" },
    { value: "other", label: "أخرى" },
  ];

  const cities = [
    "الرياض", "جدة", "مكة المكرمة", "المدينة المنورة", "الدمام",
    "الخبر", "الظهران", "الطائف", "تبوك", "بريدة", "حائل", "أبها"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white" dir="rtl">
      {/* الهيدر */}
      <div 
        className="sticky top-0 z-50 px-4 py-3 text-white"
        style={{ background: "var(--nasaq-gradient)" }}
      >
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <button 
            onClick={() => navigate("/vendor")}
            className="p-2 hover:nasaq-bg-surface/20 rounded-full transition-colors"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold">بيانات المنشأة</h1>
            <p className="text-sm text-white/80">معلومات المنشأة الأساسية</p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-4 pb-24">
        {/* معلومات أساسية */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Building2 className="w-5 h-5" style={{ color: "var(--nasaq-primary)" }} />
              المعلومات الأساسية
            </CardTitle>
            <CardDescription>اسم المنشأة ووصفها</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>اسم المنشأة (عربي) *</Label>
                <Input
                  value={facilityData.name}
                  onChange={(e) => setFacilityData({ ...facilityData, name: e.target.value })}
                  placeholder="مثال: قاعة الماسة"
                  className="nasaq-border-default focus:border-[var(--nasaq-primary)]"
                />
              </div>
              <div className="space-y-2">
                <Label>اسم المنشأة (إنجليزي)</Label>
                <Input
                  value={facilityData.nameEn}
                  onChange={(e) => setFacilityData({ ...facilityData, nameEn: e.target.value })}
                  placeholder="e.g. Al Masa Hall"
                  className="nasaq-border-default focus:border-[var(--nasaq-primary)]"
                  dir="ltr"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>وصف المنشأة</Label>
              <Textarea
                value={facilityData.description}
                onChange={(e) => setFacilityData({ ...facilityData, description: e.target.value })}
                placeholder="وصف تفصيلي عن المنشأة وخدماتها..."
                rows={4}
                className="nasaq-border-default focus:border-[var(--nasaq-primary)]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>التصنيف الرئيسي *</Label>
                <Select
                  value={facilityData.category}
                  onValueChange={(value) => setFacilityData({ ...facilityData, category: value })}
                >
                  <SelectTrigger className="nasaq-border-default focus:border-[var(--nasaq-primary)]">
                    <SelectValue placeholder="اختر التصنيف" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>التصنيف الفرعي</Label>
                <Input
                  value={facilityData.subcategory}
                  onChange={(e) => setFacilityData({ ...facilityData, subcategory: e.target.value })}
                  placeholder="مثال: قاعات أفراح"
                  className="nasaq-border-default focus:border-[var(--nasaq-primary)]"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* معلومات التواصل */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Phone className="w-5 h-5" style={{ color: "var(--nasaq-primary)" }} />
              معلومات التواصل
            </CardTitle>
            <CardDescription>طرق التواصل مع المنشأة</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>رقم الجوال *</Label>
                <Input
                  value={facilityData.phone}
                  onChange={(e) => setFacilityData({ ...facilityData, phone: e.target.value })}
                  placeholder="05xxxxxxxx"
                  className="nasaq-border-default focus:border-[var(--nasaq-primary)]"
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label>البريد الإلكتروني</Label>
                <Input
                  type="email"
                  value={facilityData.email}
                  onChange={(e) => setFacilityData({ ...facilityData, email: e.target.value })}
                  placeholder="info@example.com"
                  className="nasaq-border-default focus:border-[var(--nasaq-primary)]"
                  dir="ltr"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>الموقع الإلكتروني</Label>
              <Input
                value={facilityData.website}
                onChange={(e) => setFacilityData({ ...facilityData, website: e.target.value })}
                placeholder="https://www.example.com"
                className="nasaq-border-default focus:border-[var(--nasaq-primary)]"
                dir="ltr"
              />
            </div>
          </CardContent>
        </Card>

        {/* الموقع الجغرافي */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <MapPin className="w-5 h-5" style={{ color: "var(--nasaq-primary)" }} />
              الموقع الجغرافي
            </CardTitle>
            <CardDescription>عنوان وموقع المنشأة</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>المدينة *</Label>
                <Select
                  value={facilityData.city}
                  onValueChange={(value) => setFacilityData({ ...facilityData, city: value })}
                >
                  <SelectTrigger className="nasaq-border-default focus:border-[var(--nasaq-primary)]">
                    <SelectValue placeholder="اختر المدينة" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((city) => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>الحي</Label>
                <Input
                  value={facilityData.district}
                  onChange={(e) => setFacilityData({ ...facilityData, district: e.target.value })}
                  placeholder="مثال: حي النرجس"
                  className="nasaq-border-default focus:border-[var(--nasaq-primary)]"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>العنوان التفصيلي</Label>
              <Textarea
                value={facilityData.address}
                onChange={(e) => setFacilityData({ ...facilityData, address: e.target.value })}
                placeholder="العنوان الكامل..."
                rows={2}
                className="nasaq-border-default focus:border-[var(--nasaq-primary)]"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>الرمز البريدي</Label>
                <Input
                  value={facilityData.postalCode}
                  onChange={(e) => setFacilityData({ ...facilityData, postalCode: e.target.value })}
                  placeholder="12345"
                  className="nasaq-border-default focus:border-[var(--nasaq-primary)]"
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label>خط العرض</Label>
                <Input
                  value={facilityData.latitude}
                  onChange={(e) => setFacilityData({ ...facilityData, latitude: e.target.value })}
                  placeholder="24.7136"
                  className="nasaq-border-default focus:border-[var(--nasaq-primary)]"
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label>خط الطول</Label>
                <Input
                  value={facilityData.longitude}
                  onChange={(e) => setFacilityData({ ...facilityData, longitude: e.target.value })}
                  placeholder="46.6753"
                  className="nasaq-border-default focus:border-[var(--nasaq-primary)]"
                  dir="ltr"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* الصور والشعار */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Camera className="w-5 h-5" style={{ color: "var(--nasaq-primary)" }} />
              الصور والشعار
            </CardTitle>
            <CardDescription>شعار المنشأة وصورة الغلاف</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>رابط الشعار</Label>
                <Input
                  value={facilityData.logo}
                  onChange={(e) => setFacilityData({ ...facilityData, logo: e.target.value })}
                  placeholder="https://..."
                  className="nasaq-border-default focus:border-[var(--nasaq-primary)]"
                  dir="ltr"
                />
                {facilityData.logo && (
                  <img 
                    src={facilityData.logo} 
                    alt="شعار المنشأة" 
                    className="w-20 h-16 object-contain rounded-lg border"
                  />
                )}
              </div>
              <div className="space-y-2">
                <Label>رابط صورة الغلاف</Label>
                <Input
                  value={facilityData.coverImage}
                  onChange={(e) => setFacilityData({ ...facilityData, coverImage: e.target.value })}
                  placeholder="https://..."
                  className="nasaq-border-default focus:border-[var(--nasaq-primary)]"
                  dir="ltr"
                />
                {facilityData.coverImage && (
                  <img 
                    src={facilityData.coverImage} 
                    alt="صورة الغلاف" 
                    className="w-full h-24 object-cover rounded-lg border"
                  />
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* المعلومات التجارية */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Globe className="w-5 h-5" style={{ color: "var(--nasaq-primary)" }} />
              المعلومات التجارية
            </CardTitle>
            <CardDescription>السجل التجاري والرقم الضريبي</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>رقم السجل التجاري</Label>
                <Input
                  value={facilityData.commercialRegister}
                  onChange={(e) => setFacilityData({ ...facilityData, commercialRegister: e.target.value })}
                  placeholder="1010xxxxxx"
                  className="nasaq-border-default focus:border-[var(--nasaq-primary)]"
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label>الرقم الضريبي (VAT)</Label>
                <Input
                  value={facilityData.vatNumber}
                  onChange={(e) => setFacilityData({ ...facilityData, vatNumber: e.target.value })}
                  placeholder="3xxxxxxxxxxxxxxx"
                  className="nasaq-border-default focus:border-[var(--nasaq-primary)]"
                  dir="ltr"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* زر الحفظ الثابت */}
      <div className="fixed bottom-0 left-0 right-0 p-4 nasaq-bg-surface border-t shadow-lg">
        <div className="max-w-4xl mx-auto">
          <Button
            onClick={handleSave}
            disabled={isLoading}
            className="w-full h-12 text-lg font-semibold text-white"
            style={{ background: "var(--nasaq-gradient)" }}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                جاري الحفظ...
              </>
            ) : (
              <>
                <Save className="w-5 h-5 ml-2" />
                حفظ التغييرات
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
