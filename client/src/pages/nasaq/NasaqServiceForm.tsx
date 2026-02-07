import { useState } from "react";
import { useParams, useRouter } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight, Upload, X, MapPin, DollarSign, Users, Package } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function NasaqServiceForm() {
  const params = useParams();
  const [, navigate] = useRouter();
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

  const [featureInput, setFeatureInput] = useState("");
  const [imageInput, setImageInput] = useState("");

  const createMutation = trpc.vendor.createService.useMutation({
    onSuccess: () => {
      toast({ title: "تم إنشاء الخدمة بنجاح" });
      navigate("/nasaq/services");
    },
    onError: (error) => {
      toast({ title: "خطأ في إنشاء الخدمة", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = trpc.vendor.updateService.useMutation({
    onSuccess: () => {
      toast({ title: "تم تحديث الخدمة بنجاح" });
      navigate("/nasaq/services");
    },
    onError: (error) => {
      toast({ title: "خطأ في تحديث الخدمة", description: error.message, variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...formData,
      pricePerDay: parseFloat(formData.pricePerDay),
      pricePerHour: formData.pricePerHour ? parseFloat(formData.pricePerHour) : undefined,
      deposit: formData.deposit ? parseFloat(formData.deposit) : undefined,
      capacity: formData.capacity ? parseInt(formData.capacity) : undefined,
    };
    if (isEdit) {
      updateMutation.mutate({ id: parseInt(params.id!), ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Button variant="ghost" onClick={() => navigate("/nasaq/services")} className="mb-4">
            <ArrowRight className="ml-2 h-4 w-4" />
            رجوع للخدمات
          </Button>
          <h1 className="text-4xl font-bold text-blue-900">{isEdit ? "تعديل الخدمة" : "إضافة خدمة جديدة"}</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader><CardTitle>المعلومات الأساسية</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">عنوان الخدمة *</Label>
                <Input id="title" value={formData.title} onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))} required />
              </div>
              <div>
                <Label htmlFor="description">الوصف *</Label>
                <Textarea id="description" value={formData.description} onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))} rows={4} required />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>التسعير</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="pricePerDay">السعر لليوم (ريال) *</Label>
                  <Input id="pricePerDay" type="number" step="0.01" value={formData.pricePerDay} onChange={(e) => setFormData(prev => ({ ...prev, pricePerDay: e.target.value }))} required />
                </div>
                <div>
                  <Label htmlFor="city">المدينة *</Label>
                  <Input id="city" value={formData.city} onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))} required />
                </div>
                <div>
                  <Label htmlFor="location">العنوان *</Label>
                  <Input id="location" value={formData.location} onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))} required />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button type="submit" size="lg" className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600" disabled={createMutation.isPending || updateMutation.isPending}>
              {createMutation.isPending || updateMutation.isPending ? "جاري الحفظ..." : isEdit ? "حفظ التعديلات" : "إضافة الخدمة"}
            </Button>
            <Button type="button" variant="outline" size="lg" onClick={() => navigate("/nasaq/services")}>إلغاء</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
