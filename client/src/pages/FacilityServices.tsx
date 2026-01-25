import { useState } from "react";
import { Link, useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Package, Plus, Trash2, Edit, Loader2, Search, DollarSign } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

export default function FacilityServices() {
  const params = useParams();
  const facilityId = parseInt(params.id || "0");
  const { showToast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedService, setSelectedService] = useState<any>(null);
  const [customPrice, setCustomPrice] = useState("");

  // Get facility details
  const { data: facility } = trpc.facilities.getById.useQuery({ facilityId });
  
  // Get facility services
  const { data: facilityServices, isLoading, refetch } = trpc.facilities.getServices.useQuery({ facilityId });
  
  // Get all available services to add
  const { data: allServices } = trpc.services.list.useQuery({});

  const addService = trpc.facilities.addService.useMutation({
    onSuccess: () => {
      showToast({ title: "تم إضافة الخدمة بنجاح", type: "success" });
      setIsAddDialogOpen(false);
      setSelectedService(null);
      setCustomPrice("");
      refetch();
    },
    onError: (error) => {
      showToast({ title: "حدث خطأ: " + error.message, type: "error" });
    },
  });

  const removeService = trpc.facilities.removeService.useMutation({
    onSuccess: () => {
      showToast({ title: "تم إزالة الخدمة بنجاح", type: "success" });
      refetch();
    },
    onError: (error) => {
      showToast({ title: "حدث خطأ: " + error.message, type: "error" });
    },
  });

  const updateServiceStatus = trpc.facilities.updateServiceStatus.useMutation({
    onSuccess: () => {
      showToast({ title: "تم تحديث حالة الخدمة", type: "success" });
      refetch();
    },
    onError: (error) => {
      showToast({ title: "حدث خطأ: " + error.message, type: "error" });
    },
  });

  const handleAddService = () => {
    if (!selectedService) {
      showToast({ title: "يرجى اختيار خدمة", type: "error" });
      return;
    }
    addService.mutate({
      facilityId,
      serviceId: parseInt(selectedService),
      customPrice: customPrice || undefined,
    });
  };

  const handleRemoveService = (facilityServiceId: number) => {
    if (confirm("هل أنت متأكد من إزالة هذه الخدمة؟")) {
      removeService.mutate({ facilityServiceId });
    }
  };

  const handleToggleStatus = (facilityServiceId: number, currentStatus: boolean) => {
    updateServiceStatus.mutate({
      facilityServiceId,
      isActive: !currentStatus,
    });
  };

  // Filter services that are not already added
  const availableServices = allServices?.filter(
    (s: any) => !facilityServices?.some((fs: any) => fs.serviceId === s.id)
  ) || [];

  // Filter displayed services by search
  const filteredServices = facilityServices?.filter((fs: any) =>
    fs.service?.title?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-[#7F011A] text-white py-6">
        <div className="container">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href={`/facility/${facilityId}/dashboard`}>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">إدارة الخدمات</h1>
                <p className="text-white/80">{facility?.name}</p>
              </div>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-white text-[#7F011A] hover:bg-white/90">
                  <Plus className="h-4 w-4 ml-2" />
                  إضافة خدمة
                </Button>
              </DialogTrigger>
              <DialogContent dir="rtl" className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>إضافة خدمة للمنشأة</DialogTitle>
                  <DialogDescription>
                    اختر خدمة من القائمة وحدد السعر المخصص إن أردت
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>اختر الخدمة *</Label>
                    <Select value={selectedService} onValueChange={setSelectedService}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر خدمة..." />
                      </SelectTrigger>
                      <SelectContent>
                        {availableServices.map((service: any) => (
                          <SelectItem key={service.id} value={service.id.toString()}>
                            {service.title} - {service.pricePerDay} ر.س/يوم
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>السعر المخصص (اختياري)</Label>
                    <div className="relative">
                      <DollarSign className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type="number"
                        value={customPrice}
                        onChange={(e) => setCustomPrice(e.target.value)}
                        placeholder="اترك فارغاً لاستخدام السعر الأصلي"
                        className="pr-10"
                      />
                    </div>
                    <p className="text-sm text-gray-500">
                      إذا تركت هذا الحقل فارغاً، سيتم استخدام السعر الأصلي للخدمة
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={handleAddService}
                    className="flex-1 bg-[#7F011A] hover:bg-[#5a0112]"
                    disabled={addService.isPending}
                  >
                    {addService.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "إضافة الخدمة"
                    )}
                  </Button>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    إلغاء
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <main className="container py-8">
        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن خدمة..."
              className="pr-10"
            />
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              خدمات المنشأة
            </CardTitle>
            <CardDescription>
              الخدمات المتاحة في منشأتك والتي يمكن للعملاء حجزها
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-[#7F011A]" />
              </div>
            ) : filteredServices.length === 0 ? (
              <div className="text-center py-8">
                <Package className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">لا توجد خدمات حالياً</p>
                <p className="text-sm text-gray-500">ابدأ بإضافة خدمات لمنشأتك</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredServices.map((fs: any) => (
                  <div
                    key={fs.id}
                    className={`border rounded-lg p-4 transition-colors ${
                      fs.isActive ? "hover:border-[#7F011A]/30" : "bg-gray-50 opacity-75"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-lg">{fs.service?.title}</h3>
                          {!fs.isActive && (
                            <span className="bg-gray-200 text-gray-600 text-xs px-2 py-1 rounded">
                              غير نشط
                            </span>
                          )}
                        </div>
                        <p className="text-gray-600 text-sm mt-1 line-clamp-2">
                          {fs.service?.description}
                        </p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-[#7F011A] font-bold">
                            {fs.customPrice || fs.service?.pricePerDay} ر.س/يوم
                          </span>
                          {fs.customPrice && (
                            <span className="text-gray-400 text-sm line-through">
                              {fs.service?.pricePerDay} ر.س
                            </span>
                          )}
                          <span className="text-gray-500 text-sm">
                            {fs.service?.city}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <Label htmlFor={`status-${fs.id}`} className="text-sm text-gray-600">
                            نشط
                          </Label>
                          <Switch
                            id={`status-${fs.id}`}
                            checked={fs.isActive}
                            onCheckedChange={() => handleToggleStatus(fs.id, fs.isActive)}
                          />
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => handleRemoveService(fs.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
