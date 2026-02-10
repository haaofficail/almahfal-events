import { useState } from "react";
import { Save, Building2, MapPin, Phone, Mail, Globe, Clock, DollarSign } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/nasaq";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function VendorSettingsEnterprise() {
  const { data: profile } = trpc.vendor.getProfile.useQuery();
  const updateProfile = trpc.vendor.updateProfile.useMutation();

  const [formData, setFormData] = useState({
    facilityName: profile?.name || "",
    description: profile?.description || "",
    address: profile?.address || "",
    city: profile?.city || "",
    phone: profile?.phone || "",
    email: profile?.email || "",
    website: profile?.website || "",
    workingHours: "",
    cancellationPolicy: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile.mutateAsync(formData);
      toast.success("تم حفظ الإعدادات بنجاح");
    } catch (error) {
      toast.error("حدث خطأ أثناء الحفظ");
    }
  };

  return (
    <div className="p-5 space-y-4">
      <PageHeader title="الإعدادات" description="إدارة معلومات المنشأة والإعدادات العامة" />

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* معلومات المنشأة */}
        <div className="nasaq-bg-surface rounded-lg border nasaq-border-default p-5">
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="w-5 h-5 text-[var(--nasaq-primary)]" />
            <h3 className="text-lg font-semibold nasaq-text-primary">معلومات المنشأة</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="facilityName">اسم المنشأة</Label>
              <Input
                id="facilityName"
                value={formData.facilityName}
                onChange={(e) => setFormData({ ...formData, facilityName: e.target.value })}
                placeholder="أدخل اسم المنشأة"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="city">المدينة</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="أدخل المدينة"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">الوصف</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="أدخل وصف المنشأة"
                rows={3}
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="address">العنوان</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="أدخل العنوان الكامل"
              />
            </div>
          </div>
        </div>

        {/* معلومات الاتصال */}
        <div className="nasaq-bg-surface rounded-lg border nasaq-border-default p-5">
          <div className="flex items-center gap-2 mb-4">
            <Phone className="w-5 h-5 text-[var(--nasaq-primary)]" />
            <h3 className="text-lg font-semibold nasaq-text-primary">معلومات الاتصال</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone">رقم الجوال</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="05xxxxxxxx"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="example@domain.com"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="website">الموقع الإلكتروني</Label>
              <Input
                id="website"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                placeholder="https://example.com"
              />
            </div>
          </div>
        </div>

        {/* سياسات العمل */}
        <div className="nasaq-bg-surface rounded-lg border nasaq-border-default p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-[var(--nasaq-primary)]" />
            <h3 className="text-lg font-semibold nasaq-text-primary">سياسات العمل</h3>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="workingHours">ساعات العمل</Label>
              <Input
                id="workingHours"
                value={formData.workingHours}
                onChange={(e) => setFormData({ ...formData, workingHours: e.target.value })}
                placeholder="مثال: من 9 صباحاً إلى 6 مساءً"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cancellationPolicy">سياسة الإلغاء</Label>
              <Textarea
                id="cancellationPolicy"
                value={formData.cancellationPolicy}
                onChange={(e) => setFormData({ ...formData, cancellationPolicy: e.target.value })}
                placeholder="أدخل سياسة الإلغاء والاسترجاع"
                rows={3}
              />
            </div>
          </div>
        </div>

        {/* زر الحفظ */}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline">
            إلغاء
          </Button>
          <Button type="submit" disabled={updateProfile.isPending} className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)]">
            <Save className="w-4 h-4 ml-2" />
            {updateProfile.isPending ? "جاري الحفظ..." : "حفظ التغييرات"}
          </Button>
        </div>
      </form>
    </div>
  );
}
