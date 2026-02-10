import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Building2, Loader2 } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

export default function FacilityNew() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { showToast } = useToast();
  
  const [formData, setFormData] = useState({
    name: "",
    nameEn: "",
    description: "",
    type: "venue" as "venue" | "service" | "catering" | "photography" | "decoration" | "other",
    phone: "",
    email: "",
    website: "",
    address: "",
    city: "",
  });

  const createFacility = trpc.facilities.create.useMutation({
    onSuccess: () => {
      showToast({ title: "تم إنشاء المنشأة بنجاح", type: "success" });
      setLocation("/facility/dashboard");
    },
    onError: (error) => {
      showToast({ title: "حدث خطأ: " + error.message, type: "error" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createFacility.mutate(formData);
  };

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-[var(--mahfal-primary)] text-white py-4">
        <div className="container">
          <div className="flex items-center gap-4">
            <Link href="/souq/facilities/dashboard">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold">إضافة منشأة جديدة</h1>
              <p className="text-white/80">أدخل بيانات منشأتك</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container py-5 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              بيانات المنشأة
            </CardTitle>
            <CardDescription>
              أدخل المعلومات الأساسية لمنشأتك
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">اسم المنشأة (عربي) *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="مثال: قاعة الفخامة"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nameEn">اسم المنشأة (إنجليزي)</Label>
                  <Input
                    id="nameEn"
                    value={formData.nameEn}
                    onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                    placeholder="e.g. Al-Fakhama Hall"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">نوع المنشأة *</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value: any) => setFormData({ ...formData, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر نوع المنشأة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="venue">قاعة / مكان</SelectItem>
                    <SelectItem value="service">خدمات</SelectItem>
                    <SelectItem value="catering">ضيافة</SelectItem>
                    <SelectItem value="photography">تصوير</SelectItem>
                    <SelectItem value="decoration">ديكور</SelectItem>
                    <SelectItem value="other">أخرى</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">وصف المنشأة</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="اكتب وصفاً مختصراً عن منشأتك وخدماتها..."
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">رقم الهاتف</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="05xxxxxxxx"
                    dir="ltr"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">البريد الإلكتروني</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="info@example.com"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="website">الموقع الإلكتروني</Label>
                <Input
                  id="website"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="https://example.com"
                  dir="ltr"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">المدينة</Label>
                  <Select
                    value={formData.city}
                    onValueChange={(value) => setFormData({ ...formData, city: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="اختر المدينة" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="riyadh">الرياض</SelectItem>
                      <SelectItem value="jeddah">جدة</SelectItem>
                      <SelectItem value="makkah">مكة المكرمة</SelectItem>
                      <SelectItem value="madinah">المدينة المنورة</SelectItem>
                      <SelectItem value="dammam">الدمام</SelectItem>
                      <SelectItem value="khobar">الخبر</SelectItem>
                      <SelectItem value="taif">الطائف</SelectItem>
                      <SelectItem value="abha">أبها</SelectItem>
                      <SelectItem value="tabuk">تبوك</SelectItem>
                      <SelectItem value="other">أخرى</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">العنوان</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="الحي، الشارع..."
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  className="flex-1 bg-[var(--mahfal-primary)] hover:bg-[var(--color-primary)]"
                  disabled={createFacility.isPending}
                >
                  {createFacility.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 ml-2 animate-spin" />
                      جاري الإنشاء...
                    </>
                  ) : (
                    "إنشاء المنشأة"
                  )}
                </Button>
                <Link href="/souq/facilities/dashboard">
                  <Button type="button" variant="outline">
                    إلغاء
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
