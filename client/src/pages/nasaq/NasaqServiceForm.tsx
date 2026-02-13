import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight, Upload, X, MapPin, DollarSign, Users, Package, Clock, Calendar, Settings, Plus, Trash2 } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

export default function NasaqServiceForm() {
  const params = useParams() as { id: string };
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const isEdit = !!params.id;
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    categoryId: 1,
    pricePerDay: "",
    pricePerHour: "",
    deposit: "",
    location: "",
    city: "",
    capacity: "",
    features: [] as string[],
    images: [] as string[],
  });

  // إعدادات الحجز
  const [bookingSettings, setBookingSettings] = useState({
    allowDailyBooking: true,
    allowHourlyBooking: false,
    allowMultipleDays: true,
    minHours: 2,
  });

  // الأمثلة الجاهزة
  const [examples, setExamples] = useState<any[]>([]);
  const [newExample, setNewExample] = useState({
    title: "",
    description: "",
    durationType: "daily" as "daily" | "hourly" | "multiple_days",
    duration: 1,
    price: 0,
  });

  const [featureInput, setFeatureInput] = useState("");
  const [imageInput, setImageInput] = useState("");

  const createMutation = trpc.vendor.createService.useMutation({
    onSuccess: async (data) => {
      // حفظ إعدادات الحجز بعد إنشاء الخدمة
      if (data?.id) {
        await updateBookingSettingsMutation.mutateAsync({
          serviceId: data.id,
          ...bookingSettings,
        });
      }
      toast({ title: "تم إنشاء الخدمة بنجاح" });
      setLocation("/nasaq/services");
    },
    onError: (error) => {
      toast({ title: "خطأ في إنشاء الخدمة", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = trpc.vendor.updateService.useMutation({
    onSuccess: () => {
      toast({ title: "تم تحديث الخدمة بنجاح" });
      setLocation("/nasaq/services");
    },
    onError: (error) => {
      toast({ title: "خطأ في تحديث الخدمة", description: error.message, variant: "destructive" });
    },
  });

  const updateBookingSettingsMutation = trpc.vendor.updateBookingSettings.useMutation();
  const addExampleMutation = trpc.vendor.addBookingExample.useMutation();
  const deleteExampleMutation = trpc.vendor.deleteBookingExample.useMutation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const data = {
      ...formData,
      categoryId: Number(formData.categoryId),
      pricePerDay: Number(formData.pricePerDay),
      pricePerHour: formData.pricePerHour ? Number(formData.pricePerHour) : undefined,
      deposit: formData.deposit ? Number(formData.deposit) : undefined,
      capacity: formData.capacity ? Number(formData.capacity) : undefined,
    };

    if (isEdit && params.id) {
      updateMutation.mutate({ id: Number(params.id), ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const addFeature = () => {
    if (featureInput.trim()) {
      setFormData({ ...formData, features: [...formData.features, featureInput.trim()] });
      setFeatureInput("");
    }
  };

  const removeFeature = (index: number) => {
    setFormData({ ...formData, features: formData.features.filter((_, i) => i !== index) });
  };

  const addImage = () => {
    if (imageInput.trim()) {
      setFormData({ ...formData, images: [...formData.images, imageInput.trim()] });
      setImageInput("");
    }
  };

  const removeImage = (index: number) => {
    setFormData({ ...formData, images: formData.images.filter((_, i) => i !== index) });
  };

  const handleAddExample = async () => {
    if (!newExample.title || !params.id) return;
    
    try {
      await addExampleMutation.mutateAsync({
        serviceId: Number(params.id),
        ...newExample,
      });
      toast({ title: "تم إضافة المثال بنجاح" });
      setNewExample({
        title: "",
        description: "",
        durationType: "daily",
        duration: 1,
        price: 0,
      });
      // إعادة تحميل الأمثلة
      // TODO: refetch examples
    } catch (error: any) {
      toast({ title: "خطأ في إضافة المثال", description: error.message, variant: "destructive" });
    }
  };

  const handleDeleteExample = async (exampleId: string) => {
    if (!params.id) return;
    
    try {
      await deleteExampleMutation.mutateAsync({
        serviceId: Number(params.id),
        exampleId,
      });
      toast({ title: "تم حذف المثال بنجاح" });
      setExamples(examples.filter(ex => ex.id !== exampleId));
    } catch (error: any) {
      toast({ title: "خطأ في حذف المثال", description: error.message, variant: "destructive" });
    }
  };

  const handleSaveBookingSettings = async () => {
    if (!params.id) return;
    
    try {
      await updateBookingSettingsMutation.mutateAsync({
        serviceId: Number(params.id),
        ...bookingSettings,
      });
      toast({ title: "تم حفظ إعدادات الحجز بنجاح" });
    } catch (error: any) {
      toast({ title: "خطأ في حفظ الإعدادات", description: error.message, variant: "destructive" });
    }
  };

  return (
    <div className="container mx-auto py-5 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[color:var(--nasaq-primary)] mb-2">
          {isEdit ? "تعديل الخدمة" : "إضافة خدمة جديدة"}
        </h1>
        <p className="nasaq-text-sec">
          {isEdit ? "قم بتعديل بيانات الخدمة وإعدادات الحجز" : "أضف خدمة جديدة مع إعدادات الحجز المناسبة"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* معلومات الخدمة الأساسية */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5 text-[color:var(--nasaq-primary)]" />
              معلومات الخدمة الأساسية
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="title">عنوان الخدمة *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="مثال: قاعة أفراح فاخرة"
                required
              />
            </div>

            <div>
              <Label htmlFor="description">الوصف *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="اكتب وصفاً تفصيلياً للخدمة..."
                rows={4}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="city">المدينة *</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="الرياض"
                  required
                />
              </div>

              <div>
                <Label htmlFor="location">الموقع *</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="حي النخيل، شارع الملك فهد"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="capacity">السعة (عدد الأشخاص)</Label>
              <Input
                id="capacity"
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                placeholder="500"
              />
            </div>
          </CardContent>
        </Card>

        {/* التسعير */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-[color:var(--nasaq-primary)]" />
              التسعير
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="pricePerDay">السعر لليوم الواحد (ريال) *</Label>
                <Input
                  id="pricePerDay"
                  type="number"
                  value={formData.pricePerDay}
                  onChange={(e) => setFormData({ ...formData, pricePerDay: e.target.value })}
                  placeholder="5000"
                  required
                />
              </div>

              <div>
                <Label htmlFor="pricePerHour">السعر للساعة (ريال)</Label>
                <Input
                  id="pricePerHour"
                  type="number"
                  value={formData.pricePerHour}
                  onChange={(e) => setFormData({ ...formData, pricePerHour: e.target.value })}
                  placeholder="500"
                />
              </div>

              <div>
                <Label htmlFor="deposit">العربون (ريال)</Label>
                <Input
                  id="deposit"
                  type="number"
                  value={formData.deposit}
                  onChange={(e) => setFormData({ ...formData, deposit: e.target.value })}
                  placeholder="1000"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* إعدادات الحجز الذكي */}
        <Card className="border-blue-200 bg-[background-color:var(--nasaq-bg-light)]/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[color:var(--nasaq-primary)]">
              <Settings className="w-5 h-5" />
              إعدادات الحجز الذكي
            </CardTitle>
            <CardDescription>
              حدد أنواع الحجز المتاحة للعملاء لهذه الخدمة
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* خيارات الحجز */}
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 nasaq-bg-surface rounded-lg border">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-[color:var(--nasaq-primary)]" />
                  <div>
                    <p className="font-medium">الحجز اليومي</p>
                    <p className="text-sm nasaq-text-sec">السماح بحجز يوم واحد فقط</p>
                  </div>
                </div>
                <Switch
                  checked={bookingSettings.allowDailyBooking}
                  onCheckedChange={(checked) => setBookingSettings({ ...bookingSettings, allowDailyBooking: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 nasaq-bg-surface rounded-lg border">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-[color:var(--nasaq-primary)]" />
                  <div>
                    <p className="font-medium">الحجز بالساعات</p>
                    <p className="text-sm nasaq-text-sec">السماح بحجز عدد ساعات محدد</p>
                  </div>
                </div>
                <Switch
                  checked={bookingSettings.allowHourlyBooking}
                  onCheckedChange={(checked) => setBookingSettings({ ...bookingSettings, allowHourlyBooking: checked })}
                />
              </div>

              {bookingSettings.allowHourlyBooking && (
                <div className="mr-8 p-4 nasaq-bg-surface rounded-lg border">
                  <Label htmlFor="minHours">الحد الأدنى للساعات</Label>
                  <Input
                    id="minHours"
                    type="number"
                    value={bookingSettings.minHours}
                    onChange={(e) => setBookingSettings({ ...bookingSettings, minHours: Number(e.target.value) })}
                    min={1}
                    max={24}
                    className="mt-2"
                  />
                </div>
              )}

              <div className="flex items-center justify-between p-4 nasaq-bg-surface rounded-lg border">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-[color:var(--nasaq-primary)]" />
                  <div>
                    <p className="font-medium">الحجز لعدة أيام</p>
                    <p className="text-sm nasaq-text-sec">السماح بحجز أكثر من يوم متتالي</p>
                  </div>
                </div>
                <Switch
                  checked={bookingSettings.allowMultipleDays}
                  onCheckedChange={(checked) => setBookingSettings({ ...bookingSettings, allowMultipleDays: checked })}
                />
              </div>
            </div>

            {isEdit && (
              <Button
                type="button"
                onClick={handleSaveBookingSettings}
                variant="outline"
                className="w-full"
              >
                حفظ إعدادات الحجز
              </Button>
            )}

            <Separator />

            {/* الأمثلة الجاهزة */}
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg mb-2">الأمثلة الجاهزة</h3>
                <p className="text-sm nasaq-text-sec mb-4">
                  أضف أمثلة شائعة لتسهيل الحجز على العملاء (مثال: حفل زواج، اجتماع عمل)
                </p>
              </div>

              {examples.length > 0 && (
                <div className="space-y-2">
                  {examples.map((example) => (
                    <div key={example.id} className="flex items-center justify-between p-3 nasaq-bg-surface rounded-lg border">
                      <div>
                        <p className="font-medium">{example.title}</p>
                        <p className="text-sm nasaq-text-sec">
                          {example.duration} {example.durationType === "daily" ? "يوم" : example.durationType === "hourly" ? "ساعة" : "أيام"} - {example.price} ريال
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteExample(example.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {isEdit && (
                <div className="p-4 nasaq-bg-surface rounded-lg border space-y-3">
                  <Input
                    placeholder="عنوان المثال (مثال: حفل زواج)"
                    value={newExample.title}
                    onChange={(e) => setNewExample({ ...newExample, title: e.target.value })}
                  />
                  
                  <div className="grid grid-cols-3 gap-2">
                    <Select
                      value={newExample.durationType}
                      onValueChange={(value: any) => setNewExample({ ...newExample, durationType: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">يومي</SelectItem>
                        <SelectItem value="hourly">ساعات</SelectItem>
                        <SelectItem value="multiple_days">عدة أيام</SelectItem>
                      </SelectContent>
                    </Select>

                    <Input
                      type="number"
                      placeholder="المدة"
                      value={newExample.duration}
                      onChange={(e) => setNewExample({ ...newExample, duration: Number(e.target.value) })}
                    />

                    <Input
                      type="number"
                      placeholder="السعر"
                      value={newExample.price}
                      onChange={(e) => setNewExample({ ...newExample, price: Number(e.target.value) })}
                    />
                  </div>

                  <Button
                    type="button"
                    onClick={handleAddExample}
                    variant="outline"
                    className="w-full"
                    disabled={!newExample.title}
                  >
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة مثال
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* المميزات */}
        <Card>
          <CardHeader>
            <CardTitle>المميزات</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={featureInput}
                onChange={(e) => setFeatureInput(e.target.value)}
                placeholder="أضف ميزة (مثال: موقف سيارات مجاني)"
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addFeature())}
              />
              <Button type="button" onClick={addFeature}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {formData.features.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2 px-3 py-1 bg-[background-color:var(--nasaq-bg-light)] text-[color:var(--nasaq-primary-dark)] rounded-full">
                    <span className="text-sm">{feature}</span>
                    <button type="button" onClick={() => removeFeature(index)}>
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* الصور */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5 text-[color:var(--nasaq-primary)]" />
              الصور
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={imageInput}
                onChange={(e) => setImageInput(e.target.value)}
                placeholder="رابط الصورة (URL)"
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addImage())}
              />
              <Button type="button" onClick={addImage}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {formData.images.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {formData.images.map((image, index) => (
                  <div key={index} className="relative group">
                    <img src={image} alt={`صورة ${index + 1}`} className="w-full h-32 object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* أزرار الحفظ */}
        <div className="flex gap-4">
          <Button
            type="submit"
            className="flex-1 bg-[color:var(--nasaq-primary)] hover:bg-[color:var(--nasaq-primary-dark)]"
            disabled={createMutation.isPending || updateMutation.isPending}
          >
            {isEdit ? "حفظ التعديلات" : "إنشاء الخدمة"}
            <ArrowRight className="w-4 h-4 mr-2" />
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setLocation("/nasaq/services")}
          >
            إلغاء
          </Button>
        </div>
      </form>
    </div>
  );
}
