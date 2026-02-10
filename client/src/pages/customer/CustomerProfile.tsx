/**
 * CustomerProfile.tsx
 * صفحة بروفايل العميل الاحترافي
 */

import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import { 
  User, 
  MapPin, 
  Heart, 
  Receipt, 
  Settings,
  CreditCard,
  Bell,
  Shield,
  Gift,
  Star,
  Calendar,
  ChevronRight,
  ArrowRight,
  Home,
  Search,
  Plus,
  MoreHorizontal,
  ArrowLeft,
  Edit,
  Camera,
  Phone,
  Mail,
  Building2,
  Crown,
  Sparkles,
  CheckCircle2,
  Clock,
  AlertCircle,
  Trash2,
  ExternalLink
} from "lucide-react";
import { toArabicNumber } from "@/lib/arabicNumbers";

// المدن السعودية
const SAUDI_CITIES = [
  "الرياض", "جدة", "مكة المكرمة", "المدينة المنورة", "الدمام",
  "الخبر", "الظهران", "الأحساء", "الطائف", "تبوك",
  "بريدة", "خميس مشيط", "حائل", "نجران", "جازان",
  "أبها", "الجبيل", "ينبع", "القطيف", "الخرج"
];

// أنواع المناسبات المفضلة
const EVENT_TYPES = [
  { value: "wedding", label: "زفاف", icon: "💍" },
  { value: "engagement", label: "خطوبة", icon: "💐" },
  { value: "birthday", label: "عيد ميلاد", icon: "🎂" },
  { value: "graduation", label: "تخرج", icon: "🎓" },
  { value: "corporate", label: "مؤتمرات", icon: "🏢" },
  { value: "baby_shower", label: "استقبال مولود", icon: "👶" },
  { value: "eid", label: "عيد", icon: "🌙" },
  { value: "national_day", label: "يوم وطني", icon: "🇸🇦" },
];

// مكون التنقل السفلي للعميل
function BottomNav() {
  const [location] = useLocation();
  
  const navItems = [
    { path: "/", icon: Home, label: "الرئيسية" },
    { path: "/search", icon: Search, label: "البحث" },
    { path: "/my-bookings", icon: Calendar, label: "حجوزاتي" },
    { path: "/customer/profile", icon: User, label: "حسابي" },
  ];
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50 safe-area-bottom">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const isActive = location === item.path;
          const Icon = item.icon;
          
          return (
            <Link key={item.path} href={item.path}>
              <div className="flex flex-col items-center py-2 px-4">
                <Icon className={`w-6 h-6 ${isActive ? 'text-[var(--mahfal-primary)]' : 'text-gray-400'}`} />
                <span className={`text-xs mt-1 ${isActive ? 'text-[var(--mahfal-primary)] font-medium' : 'text-gray-400'}`}>
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default function CustomerProfile() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  
  // جلب البيانات
  const { data: profile, isLoading: profileLoading, refetch: refetchProfile } = trpc.customerProfile.getProfile.useQuery();
  const { data: addresses, refetch: refetchAddresses } = trpc.customerProfile.getAddresses.useQuery();
  const { data: preferences, refetch: refetchPreferences } = trpc.customerProfile.getPreferences.useQuery();
  const { data: paymentMethods, refetch: refetchPayments } = trpc.customerProfile.getPaymentMethods.useQuery();
  const { data: stats } = trpc.customerProfile.getStats.useQuery();

  // Mutations
  const updateProfile = trpc.customerProfile.updateProfile.useMutation({
    onSuccess: () => {
      toast.success("تم حفظ البيانات");
      refetchProfile();
    },
    onError: (err) => toast.error(err.message),
  });

  const updatePreferences = trpc.customerProfile.updatePreferences.useMutation({
    onSuccess: () => {
      toast.success("تم حفظ التفضيلات");
      refetchPreferences();
    },
    onError: (err) => toast.error(err.message),
  });

  // حساب نسبة الاكتمال
  const calculateCompletion = () => {
    let completed = 0;
    let total = 5;

    if (profile?.profile?.fullNameAr) completed++;
    if (profile?.user?.phone) completed++;
    if (profile?.user?.email) completed++;
    if (addresses && addresses.length > 0) completed++;
    if (preferences?.preferredEventTypes && preferences.preferredEventTypes.length > 0) completed++;

    return Math.round((completed / total) * 100);
  };

  const completion = calculateCompletion();

  // مستوى الولاء
  const getLoyaltyLevel = () => {
    const points = stats?.loyaltyPoints || 0;
    if (points >= 10000) return { level: "بلاتيني", color: "text-purple-600", bg: "bg-purple-100", icon: "👑" };
    if (points >= 5000) return { level: "ذهبي", color: "text-amber-600", bg: "bg-amber-100", icon: "🥇" };
    if (points >= 2000) return { level: "فضي", color: "text-gray-500", bg: "bg-gray-100", icon: "🥈" };
    return { level: "برونزي", color: "text-orange-600", bg: "bg-orange-100", icon: "🥉" };
  };

  const loyalty = getLoyaltyLevel();

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24" dir="rtl">
      {/* Header */}
      <header className="bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--color-primary)] text-white">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold">حسابي</h1>
            <Link href="/settings">
              <Settings className="w-6 h-6" />
            </Link>
          </div>
        </div>

        {/* بطاقة المستخدم */}
        <div className="px-5 pb-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar className="w-20 h-20 border-4 border-white/20">
                <AvatarImage src={user?.avatar || ""} />
                <AvatarFallback className="bg-white/20 text-white text-2xl">
                  {(profile?.profile?.fullNameAr || user?.name || "م").charAt(0)}
                </AvatarFallback>
              </Avatar>
              <button className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-white text-[var(--mahfal-primary)] flex items-center justify-center shadow-lg">
                <Camera className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold">{profile?.profile?.fullNameAr || user?.name || "مستخدم"}</h2>
              <p className="text-white/80 text-sm">{user?.phone || user?.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge className={`${loyalty.bg} ${loyalty.color} border-0`}>
                  <span className="ml-1">{loyalty.icon}</span>
                  {loyalty.level}
                </Badge>
                <span className="text-white/60 text-sm">
                  {toArabicNumber(stats?.loyaltyPoints || 0)} نقطة
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* إحصائيات سريعة */}
        <div className="bg-white/10 backdrop-blur-sm mx-5 rounded-xl p-4 -mb-8 relative z-10">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold">{toArabicNumber(stats?.totalBookings || 0)}</p>
              <p className="text-white/70 text-xs">حجز</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{toArabicNumber(stats?.totalEvents || 0)}</p>
              <p className="text-white/70 text-xs">مناسبة</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{toArabicNumber(stats?.savedAmount || 0)}</p>
              <p className="text-white/70 text-xs">ر.س وفرت</p>
            </div>
          </div>
        </div>
      </header>

      {/* المحتوى */}
      <main className="px-5 pt-12 pb-6">
        {/* نسبة الاكتمال */}
        {completion < 100 && (
          <Card className="mb-4 border-amber-200 bg-amber-50">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-amber-900">أكمل بياناتك</span>
                <span className="text-sm font-bold text-amber-600">{completion}%</span>
              </div>
              <Progress value={completion} className="h-2" />
              <p className="text-xs text-amber-700 mt-2">
                أكمل بياناتك للحصول على تجربة أفضل وعروض حصرية
              </p>
            </CardContent>
          </Card>
        )}

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full grid grid-cols-4 h-auto p-1 mb-4">
            <TabsTrigger value="profile" className="flex flex-col gap-1 py-2">
              <User className="w-4 h-4" />
              <span className="text-xs">البيانات</span>
            </TabsTrigger>
            <TabsTrigger value="addresses" className="flex flex-col gap-1 py-2">
              <MapPin className="w-4 h-4" />
              <span className="text-xs">العناوين</span>
            </TabsTrigger>
            <TabsTrigger value="preferences" className="flex flex-col gap-1 py-2">
              <Heart className="w-4 h-4" />
              <span className="text-xs">التفضيلات</span>
            </TabsTrigger>
            <TabsTrigger value="payments" className="flex flex-col gap-1 py-2">
              <CreditCard className="w-4 h-4" />
              <span className="text-xs">الدفع</span>
            </TabsTrigger>
          </TabsList>

          {/* البيانات الشخصية */}
          <TabsContent value="profile">
            <ProfileTab 
              profile={profile} 
              onSave={(data) => updateProfile.mutate(data)}
              isLoading={updateProfile.isPending}
            />
          </TabsContent>

          {/* العناوين */}
          <TabsContent value="addresses">
            <AddressesTab 
              addresses={addresses || []} 
              onRefetch={refetchAddresses}
            />
          </TabsContent>

          {/* التفضيلات */}
          <TabsContent value="preferences">
            <PreferencesTab 
              preferences={preferences} 
              onSave={(data) => updatePreferences.mutate(data)}
              isLoading={updatePreferences.isPending}
            />
          </TabsContent>

          {/* طرق الدفع */}
          <TabsContent value="payments">
            <PaymentMethodsTab 
              methods={paymentMethods || []} 
              onRefetch={refetchPayments}
            />
          </TabsContent>
        </Tabs>

        {/* روابط سريعة */}
        <div className="mt-6 space-y-3">
          <h3 className="font-bold text-gray-900">روابط سريعة</h3>
          
          <Link href="/mahfal/bookings">
            <div className="flex items-center justify-between p-4 bg-white rounded-xl shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-blue-600" />
                </div>
                <span className="font-medium">حجوزاتي</span>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 rotate-180" />
            </div>
          </Link>

          <Link href="/loyalty">
            <div className="flex items-center justify-between p-4 bg-white rounded-xl shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                  <Gift className="w-5 h-5 text-amber-600" />
                </div>
                <span className="font-medium">برنامج الولاء</span>
              </div>
              <Badge variant="secondary">{toArabicNumber(stats?.loyaltyPoints || 0)} نقطة</Badge>
            </div>
          </Link>

          <Link href="/referrals">
            <div className="flex items-center justify-between p-4 bg-white rounded-xl shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-green-600" />
                </div>
                <span className="font-medium">دعوة الأصدقاء</span>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 rotate-180" />
            </div>
          </Link>

          <Link href="/notifications">
            <div className="flex items-center justify-between p-4 bg-white rounded-xl shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-purple-600" />
                </div>
                <span className="font-medium">الإشعارات</span>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 rotate-180" />
            </div>
          </Link>
        </div>
      </main>

      {/* التنقل السفلي */}
      <BottomNav />
    </div>
  );
}

// ============================================
// تبويب البيانات الشخصية
// ============================================

function ProfileTab({ profile, onSave, isLoading }: { 
  profile: any; 
  onSave: (data: any) => void;
  isLoading: boolean;
}) {
  const [formData, setFormData] = useState({
    fullName: profile?.fullName || "",
    phone: profile?.phone || "",
    email: profile?.email || "",
    dateOfBirth: profile?.dateOfBirth || "",
    gender: profile?.gender || "",
    nationalId: profile?.nationalId || "",
    bio: profile?.bio || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">المعلومات الأساسية</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>الاسم الكامل *</Label>
            <Input 
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              placeholder="الاسم الثلاثي"
              required
            />
          </div>

          <div>
            <Label>رقم الجوال</Label>
            <Input 
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="05XXXXXXXX"
              dir="ltr"
            />
          </div>

          <div>
            <Label>البريد الإلكتروني</Label>
            <Input 
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="email@example.com"
              dir="ltr"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>تاريخ الميلاد</Label>
              <Input 
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
              />
            </div>
            <div>
              <Label>الجنس</Label>
              <Select 
                value={formData.gender}
                onValueChange={(value) => setFormData({ ...formData, gender: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">ذكر</SelectItem>
                  <SelectItem value="female">أنثى</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>نبذة عنك (اختياري)</Label>
            <Textarea 
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder="أخبرنا عن نفسك..."
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "جاري الحفظ..." : "حفظ البيانات"}
      </Button>
    </form>
  );
}

// ============================================
// تبويب العناوين
// ============================================

function AddressesTab({ addresses, onRefetch }: {
  addresses: any[];
  onRefetch: () => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    addressLabel: "",
    addressLine1: "",
    city: "",
    district: "",
    postalCode: "",
    isPrimary: false,
  });

  const addAddress = trpc.customerProfile.addAddress.useMutation({
    onSuccess: () => {
      toast.success("تم إضافة العنوان");
      onRefetch();
      setShowForm(false);
      setFormData({
        addressLabel: "",
        addressLine1: "",
        city: "",
        district: "",
        postalCode: "",
        isPrimary: false,
      });
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteAddress = trpc.customerProfile.deleteAddress.useMutation({
    onSuccess: () => {
      toast.success("تم حذف العنوان");
      onRefetch();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addAddress.mutate(formData);
  };

  return (
    <div className="space-y-4">
      {/* العناوين الموجودة */}
      {addresses.map((address) => (
        <Card key={address.id}>
          <CardContent className="pt-4">
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{address.addressLabel || 'عنوان'}</h4>
                    {address.isPrimary && (
                      <Badge variant="secondary" className="text-xs">افتراضي</Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {address.city}، {address.district}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {address.addressLine1}
                  </p>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => deleteAddress.mutate({ id: address.id })}
              >
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* نموذج إضافة عنوان */}
      {showForm ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">إضافة عنوان جديد</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>تسمية العنوان *</Label>
                <Input 
                  value={formData.addressLabel}
                  onChange={(e) => setFormData({ ...formData, addressLabel: e.target.value })}
                  placeholder="مثال: المنزل، العمل"
                  required
                />
              </div>

              <div>
                <Label>المدينة *</Label>
                <Select 
                  value={formData.city}
                  onValueChange={(value) => setFormData({ ...formData, city: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر المدينة" />
                  </SelectTrigger>
                  <SelectContent>
                    {SAUDI_CITIES.map((city) => (
                      <SelectItem key={city} value={city}>{city}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>العنوان *</Label>
                <Input 
                  value={formData.addressLine1}
                  onChange={(e) => setFormData({ ...formData, addressLine1: e.target.value })}
                  placeholder="الشارع، رقم المبنى"
                  required
                />
              </div>

              <div>
                <Label>الحي</Label>
                <Input 
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  placeholder="اسم الحي"
                />
              </div>

              <div>
                <Label>الرمز البريدي</Label>
                <Input 
                  value={formData.postalCode}
                  onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                  placeholder="12345"
                />
              </div>

              <div className="flex items-center gap-2">
                <Switch 
                  checked={formData.isPrimary}
                  onCheckedChange={(checked) => setFormData({ ...formData, isPrimary: checked })}
                />
                <Label>تعيين كعنوان افتراضي</Label>
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={addAddress.isPending} className="flex-1">
                  {addAddress.isPending ? "جاري الإضافة..." : "إضافة العنوان"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  إلغاء
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : (
        <Button 
          variant="outline" 
          className="w-full h-14 border-dashed"
          onClick={() => setShowForm(true)}
        >
          <Plus className="w-5 h-5 ml-2" />
          إضافة عنوان جديد
        </Button>
      )}
    </div>
  );
}

// ============================================
// تبويب التفضيلات
// ============================================

function PreferencesTab({ preferences, onSave, isLoading }: {
  preferences: any;
  onSave: (data: any) => void;
  isLoading: boolean;
}) {
  const [formData, setFormData] = useState({
    favoriteEventTypes: preferences?.favoriteEventTypes || [],
    preferredCity: preferences?.preferredCity || "",
    budgetRange: preferences?.budgetRange || "medium",
    preferredContactMethod: preferences?.preferredContactMethod || "whatsapp",
    receivePromotions: preferences?.receivePromotions ?? true,
    receiveReminders: preferences?.receiveReminders ?? true,
    language: preferences?.language || "ar",
  });

  const toggleEventType = (type: string) => {
    const current = formData.favoriteEventTypes;
    if (current.includes(type)) {
      setFormData({ ...formData, favoriteEventTypes: current.filter((t: string) => t !== type) });
    } else {
      setFormData({ ...formData, favoriteEventTypes: [...current, type] });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">أنواع المناسبات المفضلة</CardTitle>
          <CardDescription>اختر أنواع المناسبات التي تهمك</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {EVENT_TYPES.map((type) => (
              <button
                key={type.value}
                type="button"
                onClick={() => toggleEventType(type.value)}
                className={`p-3 rounded-xl border text-right transition-all ${
                  formData.favoriteEventTypes.includes(type.value)
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <span className="text-2xl">{type.icon}</span>
                <p className="font-medium mt-1">{type.label}</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">تفضيلات البحث</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>المدينة المفضلة</Label>
            <Select 
              value={formData.preferredCity}
              onValueChange={(value) => setFormData({ ...formData, preferredCity: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر المدينة" />
              </SelectTrigger>
              <SelectContent>
                {SAUDI_CITIES.map((city) => (
                  <SelectItem key={city} value={city}>{city}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>نطاق الميزانية</Label>
            <Select 
              value={formData.budgetRange}
              onValueChange={(value) => setFormData({ ...formData, budgetRange: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">اقتصادي (أقل من 5,000 ر.س)</SelectItem>
                <SelectItem value="medium">متوسط (5,000 - 20,000 ر.س)</SelectItem>
                <SelectItem value="high">مرتفع (20,000 - 50,000 ر.س)</SelectItem>
                <SelectItem value="luxury">فاخر (أكثر من 50,000 ر.س)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">إعدادات التواصل</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>طريقة التواصل المفضلة</Label>
            <Select 
              value={formData.preferredContactMethod}
              onValueChange={(value) => setFormData({ ...formData, preferredContactMethod: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="whatsapp">واتساب</SelectItem>
                <SelectItem value="sms">رسائل SMS</SelectItem>
                <SelectItem value="email">البريد الإلكتروني</SelectItem>
                <SelectItem value="call">اتصال هاتفي</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <Label>العروض والتخفيضات</Label>
              <p className="text-sm text-muted-foreground">استلام إشعارات بالعروض الجديدة</p>
            </div>
            <Switch 
              checked={formData.receivePromotions}
              onCheckedChange={(checked) => setFormData({ ...formData, receivePromotions: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>تذكيرات الحجوزات</Label>
              <p className="text-sm text-muted-foreground">تذكير قبل موعد المناسبة</p>
            </div>
            <Switch 
              checked={formData.receiveReminders}
              onCheckedChange={(checked) => setFormData({ ...formData, receiveReminders: checked })}
            />
          </div>
        </CardContent>
      </Card>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "جاري الحفظ..." : "حفظ التفضيلات"}
      </Button>
    </form>
  );
}

// ============================================
// تبويب طرق الدفع
// ============================================

function PaymentMethodsTab({ methods, onRefetch }: {
  methods: any[];
  onRefetch: () => void;
}) {
  // طرق الدفع تُدار عبر Stripe - لا يوجد حذف مباشر

  const getCardIcon = (brand: string) => {
    switch (brand?.toLowerCase()) {
      case "visa": return "💳";
      case "mastercard": return "💳";
      case "mada": return "🏦";
      default: return "💳";
    }
  };

  return (
    <div className="space-y-4">
      {methods.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="w-16 h-16 rounded-full bg-muted mx-auto flex items-center justify-center mb-4">
              <CreditCard className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-medium mb-2">لا توجد طرق دفع محفوظة</h3>
            <p className="text-sm text-muted-foreground mb-4">
              سيتم حفظ طرق الدفع تلقائياً عند إتمام أول عملية دفع
            </p>
          </CardContent>
        </Card>
      ) : (
        methods.map((method) => (
          <Card key={method.id}>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">{getCardIcon(method.cardBrand)}</div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{method.cardBrand}</h4>
                      {method.isDefault && (
                        <Badge variant="secondary" className="text-xs">افتراضي</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground font-mono" dir="ltr">
                      •••• {method.lastFourDigits}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      تنتهي: {method.expiryMonth}/{method.expiryYear}
                    </p>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => toast.info("لإدارة طرق الدفع، زر لوحة تحكم Stripe")}
                >
                  <Trash2 className="w-4 h-4 text-muted-foreground" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))
      )}

      {/* معلومات الأمان */}
      <Card className="border-green-200 bg-green-50/50">
        <CardContent className="pt-4">
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
              <Shield className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h4 className="font-medium text-green-900">بياناتك آمنة</h4>
              <p className="text-sm text-green-700 mt-1">
                نستخدم أعلى معايير الأمان لحماية بيانات الدفع. جميع المعاملات مشفرة ومحمية.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
