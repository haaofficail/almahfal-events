import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { 
  Globe, 
  Link2, 
  QrCode, 
  Settings, 
  Clock, 
  Calendar,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Save,
  Smartphone,
  Share2,
  Home,
  Users,
  Plus,
  MoreHorizontal
} from "lucide-react";
import { Link, useLocation } from "wouter";
import VendorQRCode from "@/components/VendorQRCode";

// مكون التنقل السفلي
function BottomNav() {
  const [location] = useLocation();
  
  const navItems = [
    { path: "/vendor", icon: Home, label: "الرئيسية" },
    { path: "/vendor/customers", icon: Users, label: "العملاء" },
    { path: "/vendor/add", icon: Plus, label: "إضافة", isMain: true },
    { path: "/vendor/bookings", icon: Calendar, label: "الحجوزات" },
    { path: "/vendor/more", icon: MoreHorizontal, label: "المزيد" },
  ];
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const isActive = location === item.path || 
            (item.path !== "/vendor" && location.startsWith(item.path));
          const Icon = item.icon;
          
          if (item.isMain) {
            return (
              <Link key={item.path} href={item.path}>
                <div className="flex flex-col items-center -mt-6">
                  <div className="w-14 h-14 rounded-full bg-amber-600 flex items-center justify-center shadow-lg">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-xs text-amber-600 font-medium mt-1">{item.label}</span>
                </div>
              </Link>
            );
          }
          
          return (
            <Link key={item.path} href={item.path}>
              <div className="flex flex-col items-center py-2 px-4">
                <Icon className={`w-6 h-6 ${isActive ? 'text-amber-600' : 'text-gray-400'}`} />
                <span className={`text-xs mt-1 ${isActive ? 'text-amber-600 font-medium' : 'text-gray-400'}`}>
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

export default function MicrositeSettings() {
  const [activeTab, setActiveTab] = useState("general");
  
  // Form state
  const [slug, setSlug] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [description, setDescription] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [cancellationPolicy, setCancellationPolicy] = useState("");
  const [depositPercentage, setDepositPercentage] = useState(50);
  const [autoAcceptBookings, setAutoAcceptBookings] = useState(false);
  const [maxDailyBookings, setMaxDailyBookings] = useState(10);
  const [workingHours, setWorkingHours] = useState<Record<string, { start: string; end: string; isOpen: boolean }>>({
    sunday: { start: "09:00", end: "21:00", isOpen: true },
    monday: { start: "09:00", end: "21:00", isOpen: true },
    tuesday: { start: "09:00", end: "21:00", isOpen: true },
    wednesday: { start: "09:00", end: "21:00", isOpen: true },
    thursday: { start: "09:00", end: "21:00", isOpen: true },
    friday: { start: "14:00", end: "21:00", isOpen: true },
    saturday: { start: "09:00", end: "21:00", isOpen: true },
  });

  // Fetch existing settings
  const { data: settings, isLoading, refetch } = trpc.microsite.getSettings.useQuery();

  // Mutations
  const upsertSettings = trpc.microsite.upsertSettings.useMutation({
    onSuccess: () => {
      toast.success("تم حفظ الإعدادات بنجاح");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء الحفظ");
    }
  });

  const updateStatus = trpc.microsite.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث حالة النشر");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ");
    }
  });

  // Load existing settings
  useEffect(() => {
    if (settings) {
      setSlug(settings.slug || "");
      setDisplayName(settings.displayName || "");
      setDescription(settings.description || "");
      setShortDescription(settings.shortDescription || "");
      setWhatsappNumber(settings.whatsappNumber || "");
      setPhoneNumber(settings.phoneNumber || "");
      setEmail(settings.email || "");
      setCancellationPolicy(settings.cancellationPolicy || "");
      setDepositPercentage(settings.depositPercentage ?? 50);
      setAutoAcceptBookings(settings.autoAcceptBookings ?? false);
      setMaxDailyBookings(settings.maxDailyBookings ?? 10);
      if (settings.workingHours) {
        setWorkingHours(settings.workingHours as typeof workingHours);
      }
    }
  }, [settings]);

  const handleSave = () => {
    if (!slug) {
      toast.error("يرجى إدخال رابط الصفحة");
      return;
    }

    upsertSettings.mutate({
      slug,
      displayName: displayName || undefined,
      description: description || undefined,
      shortDescription: shortDescription || undefined,
      whatsappNumber: whatsappNumber || undefined,
      phoneNumber: phoneNumber || undefined,
      email: email || undefined,
      cancellationPolicy: cancellationPolicy || undefined,
      depositPercentage,
      autoAcceptBookings,
      maxDailyBookings,
      workingHours
    });
  };

  const handlePublish = () => {
    if (!settings) {
      toast.error("يرجى حفظ الإعدادات أولاً");
      return;
    }
    updateStatus.mutate({ status: "published" });
  };

  const handleUnpublish = () => {
    updateStatus.mutate({ status: "paused" });
  };

  const copyLink = () => {
    const url = `${window.location.origin}/b/${slug}`;
    navigator.clipboard.writeText(url);
    toast.success("تم نسخ الرابط");
  };

  const openPage = () => {
    window.open(`/b/${slug}`, '_blank');
  };

  const dayNames: Record<string, string> = {
    sunday: "الأحد",
    monday: "الإثنين",
    tuesday: "الثلاثاء",
    wednesday: "الأربعاء",
    thursday: "الخميس",
    friday: "الجمعة",
    saturday: "السبت"
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20" dir="rtl">
        <div className="bg-gradient-to-l from-amber-600 to-amber-500 text-white p-6">
          <Skeleton className="h-8 w-48 bg-white/20" />
        </div>
        <div className="container py-6">
          <Skeleton className="h-64 w-full" />
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-l from-amber-600 to-amber-500 text-white p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Globe className="h-8 w-8" />
            <div>
              <h1 className="text-xl font-bold">صفحتي الخارجية</h1>
              <p className="text-amber-100 text-sm">إدارة موقعك للعملاء</p>
            </div>
          </div>
          {settings && (
            <Badge 
              variant={settings.status === "published" ? "default" : "secondary"}
              className={settings.status === "published" ? "bg-green-500" : ""}
            >
              {settings.status === "published" ? "منشور" : settings.status === "paused" ? "متوقف" : "مسودة"}
            </Badge>
          )}
        </div>
      </div>

      <div className="container py-6">
        {/* Quick Actions */}
        {settings && settings.slug && (
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="flex-1 w-full">
                  <Label className="text-muted-foreground text-sm">رابط صفحتك</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="flex-1 bg-muted px-3 py-2 rounded text-sm truncate">
                      {window.location.origin}/b/{settings.slug}
                    </code>
                    <Button variant="outline" size="icon" onClick={copyLink}>
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={openPage}>
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex gap-2">
                  {settings.status === "published" ? (
                    <Button variant="outline" onClick={handleUnpublish}>
                      <EyeOff className="h-4 w-4 ml-2" />
                      إيقاف
                    </Button>
                  ) : (
                    <Button onClick={handlePublish} className="bg-green-600 hover:bg-green-700">
                      <Eye className="h-4 w-4 ml-2" />
                      نشر
                    </Button>
                  )}
                </div>
              </div>

              {/* Stats */}
              {settings.status === "published" && (
                <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t">
                  <div className="text-center">
                    <p className="text-2xl font-bold">{settings.totalViews || 0}</p>
                    <p className="text-sm text-muted-foreground">مشاهدة</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">{settings.totalBookings || 0}</p>
                    <p className="text-sm text-muted-foreground">حجز</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">
                      {settings.totalViews && settings.totalBookings 
                        ? ((settings.totalBookings / settings.totalViews) * 100).toFixed(1) 
                        : 0}%
                    </p>
                    <p className="text-sm text-muted-foreground">تحويل</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Settings Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="general">
              <Settings className="h-4 w-4 ml-1" />
              عام
            </TabsTrigger>
            <TabsTrigger value="booking">
              <Calendar className="h-4 w-4 ml-1" />
              الحجز
            </TabsTrigger>
            <TabsTrigger value="hours">
              <Clock className="h-4 w-4 ml-1" />
              الأوقات
            </TabsTrigger>
            <TabsTrigger value="share">
              <Share2 className="h-4 w-4 ml-1" />
              مشاركة
            </TabsTrigger>
          </TabsList>

          {/* General Settings */}
          <TabsContent value="general">
            <Card>
              <CardHeader>
                <CardTitle>الإعدادات العامة</CardTitle>
                <CardDescription>معلومات صفحتك الأساسية</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="slug">رابط الصفحة *</Label>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground text-sm">/b/</span>
                    <Input
                      id="slug"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                      placeholder="my-business"
                      dir="ltr"
                      className="text-left"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    أحرف إنجليزية صغيرة وأرقام وشرطات فقط
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="displayName">اسم العرض</Label>
                  <Input
                    id="displayName"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="اسم منشأتك"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="shortDescription">وصف مختصر</Label>
                  <Input
                    id="shortDescription"
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    placeholder="وصف قصير يظهر في البطاقة"
                    maxLength={300}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">الوصف الكامل</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="وصف تفصيلي عن خدماتك..."
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="whatsapp">رقم الواتساب</Label>
                    <Input
                      id="whatsapp"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="966500000000"
                      dir="ltr"
                      className="text-left"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">رقم الهاتف</Label>
                    <Input
                      id="phone"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="0500000000"
                      dir="ltr"
                      className="text-left"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">البريد الإلكتروني</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="info@example.com"
                    dir="ltr"
                    className="text-left"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Booking Settings */}
          <TabsContent value="booking">
            <Card>
              <CardHeader>
                <CardTitle>إعدادات الحجز</CardTitle>
                <CardDescription>تحكم في كيفية استقبال الحجوزات</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>قبول الحجوزات تلقائياً</Label>
                    <p className="text-sm text-muted-foreground">
                      تأكيد الحجوزات فور استلامها
                    </p>
                  </div>
                  <Switch
                    checked={autoAcceptBookings}
                    onCheckedChange={setAutoAcceptBookings}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxDaily">الحد الأقصى للحجوزات اليومية</Label>
                  <Input
                    id="maxDaily"
                    type="number"
                    value={maxDailyBookings}
                    onChange={(e) => setMaxDailyBookings(Number(e.target.value))}
                    min={1}
                    max={100}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deposit">نسبة العربون (%)</Label>
                  <Input
                    id="deposit"
                    type="number"
                    value={depositPercentage}
                    onChange={(e) => setDepositPercentage(Number(e.target.value))}
                    min={0}
                    max={100}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cancellation">سياسة الإلغاء</Label>
                  <Textarea
                    id="cancellation"
                    value={cancellationPolicy}
                    onChange={(e) => setCancellationPolicy(e.target.value)}
                    placeholder="اكتب سياسة الإلغاء الخاصة بك..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Working Hours */}
          <TabsContent value="hours">
            <Card>
              <CardHeader>
                <CardTitle>ساعات العمل</CardTitle>
                <CardDescription>حدد أوقات استقبال الحجوزات</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(workingHours).map(([day, hours]) => (
                    <div key={day} className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
                      <div className="w-24">
                        <span className="font-medium">{dayNames[day]}</span>
                      </div>
                      <Switch
                        checked={hours.isOpen}
                        onCheckedChange={(checked) => 
                          setWorkingHours(prev => ({
                            ...prev,
                            [day]: { ...prev[day], isOpen: checked }
                          }))
                        }
                      />
                      {hours.isOpen && (
                        <>
                          <Input
                            type="time"
                            value={hours.start}
                            onChange={(e) => 
                              setWorkingHours(prev => ({
                                ...prev,
                                [day]: { ...prev[day], start: e.target.value }
                              }))
                            }
                            className="w-32"
                          />
                          <span>-</span>
                          <Input
                            type="time"
                            value={hours.end}
                            onChange={(e) => 
                              setWorkingHours(prev => ({
                                ...prev,
                                [day]: { ...prev[day], end: e.target.value }
                              }))
                            }
                            className="w-32"
                          />
                        </>
                      )}
                      {!hours.isOpen && (
                        <span className="text-muted-foreground">مغلق</span>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Share */}
          <TabsContent value="share">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Link2 className="h-5 w-5" />
                    رابط الصفحة
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 bg-muted px-3 py-2 rounded text-sm">
                      {window.location.origin}/b/{slug || "your-slug"}
                    </code>
                    <Button variant="outline" size="icon" onClick={copyLink} disabled={!slug}>
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    شارك هذا الرابط مع عملائك للحجز مباشرة
                  </p>
                </CardContent>
              </Card>

              {slug ? (
                <VendorQRCode 
                  slug={slug} 
                  vendorName={displayName || "منشأتي"} 
                />
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <QrCode className="h-5 w-5" />
                      رمز QR
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-48 h-48 bg-muted rounded-lg flex items-center justify-center">
                        <p className="text-muted-foreground text-center text-sm">
                          أدخل رابط الصفحة أولاً
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Smartphone className="h-5 w-5" />
                    رابط Bio
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    أضف هذا الرابط في Bio حساباتك على وسائل التواصل الاجتماعي
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 bg-muted px-3 py-2 rounded text-sm">
                      {window.location.origin}/b/{slug || "your-slug"}?source=bio
                    </code>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      onClick={() => {
                        navigator.clipboard.writeText(`${window.location.origin}/b/${slug}?source=bio`);
                        toast.success("تم نسخ الرابط");
                      }}
                      disabled={!slug}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Save Button */}
        <div className="fixed bottom-20 left-0 right-0 p-4 bg-white border-t">
          <Button 
            className="w-full" 
            size="lg"
            onClick={handleSave}
            disabled={upsertSettings.isPending}
          >
            <Save className="h-4 w-4 ml-2" />
            {upsertSettings.isPending ? "جاري الحفظ..." : "حفظ الإعدادات"}
          </Button>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
