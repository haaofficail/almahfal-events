import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Edit, Package, Plus, Trash2, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Link, Redirect } from "wouter";
import { toast } from "sonner";

export default function AdminServices() {
  const { user, loading } = useAuth();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<any>(null);
  
  const { data: services, refetch } = trpc.services.list.useQuery({});
  const { data: categories } = trpc.categories.getAll.useQuery();
  
  const createService = trpc.services.create.useMutation({
    onSuccess: () => {
      toast.success("تم إضافة الخدمة بنجاح");
      setIsAddDialogOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل في إضافة الخدمة");
    },
  });
  
  const updateService = trpc.services.update.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث الخدمة بنجاح");
      setIsEditDialogOpen(false);
      setSelectedService(null);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل في تحديث الخدمة");
    },
  });
  
  const deleteService = trpc.services.delete.useMutation({
    onSuccess: () => {
      toast.success("تم حذف الخدمة بنجاح");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل في حذف الخدمة");
    },
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return <Redirect to="/" />;
  }

  const handleAddService = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    createService.mutate({
      title: formData.get('name') as string,
      description: formData.get('description') as string,
      categoryId: parseInt(formData.get('categoryId') as string),
      pricePerDay: formData.get('price') as string,
      city: formData.get('city') as string,
      location: formData.get('address') as string,
      latitude: formData.get('latitude') as string,
      longitude: formData.get('longitude') as string,
      capacity: parseInt(formData.get('capacity') as string),
      supplierName: 'مورد افتراضي',
      supplierPhone: '0500000000',
    });
  };

  const handleUpdateService = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedService) return;
    
    const formData = new FormData(e.currentTarget);
    
    updateService.mutate({
      id: selectedService.id,
      title: formData.get('name') as string,
      description: formData.get('description') as string,
      categoryId: parseInt(formData.get('categoryId') as string),
      pricePerDay: formData.get('price') as string,
      city: formData.get('city') as string,
      location: formData.get('address') as string,
      latitude: formData.get('latitude') as string,
      longitude: formData.get('longitude') as string,
      capacity: parseInt(formData.get('capacity') as string),
    });
  };

  const handleDeleteService = (id: number) => {
    if (confirm("هل أنت متأكد من حذف هذه الخدمة؟")) {
      deleteService.mutate({ id });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-saudi">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Package className="w-8 h-8" />
              <div>
                <h1 className="text-2xl font-bold">إدارة الخدمات</h1>
                <p className="text-sm opacity-90">إضافة وتعديل وحذف الخدمات</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/admin">
                <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
                  <ArrowRight className="w-4 h-4 ml-2" />
                  العودة للوحة الإدارة
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* إضافة خدمة جديدة */}
        <div className="mb-6">
          <Button onClick={() => setIsAddDialogOpen(true)} size="lg">
            <Plus className="w-5 h-5 ml-2" />
            إضافة خدمة جديدة
          </Button>
        </div>

        {/* قائمة الخدمات */}
        <div className="grid grid-cols-1 gap-6">
          {services && services.length > 0 ? (
            services.map((service: any) => (
              <Card key={service.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle>{service.name}</CardTitle>
                      <CardDescription className="mt-2">
                        {service.description}
                      </CardDescription>
                      <div className="flex items-center gap-4 mt-4 text-sm">
                        <span className="text-muted-foreground">
                          الفئة: {service.categoryName}
                        </span>
                        <span className="text-muted-foreground">
                          المدينة: {service.city}
                        </span>
                        <span className="font-bold text-primary">
                          {service.price} ر.س
                        </span>
                        <span className="text-muted-foreground">
                          السعة: {service.capacity} شخص
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => {
                          setSelectedService(service);
                          setIsEditDialogOpen(true);
                        }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => handleDeleteService(service.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">لا توجد خدمات حالياً</p>
                <Button onClick={() => setIsAddDialogOpen(true)} className="mt-4">
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة أول خدمة
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Dialog إضافة خدمة */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>إضافة خدمة جديدة</DialogTitle>
            <DialogDescription>
              أدخل تفاصيل الخدمة الجديدة
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddService}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">اسم الخدمة</Label>
                <Input id="name" name="name" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">الوصف</Label>
                <Textarea id="description" name="description" required rows={3} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="categoryId">الفئة</Label>
                  <Select name="categoryId" required>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الفئة" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((cat: any) => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="price">السعر (ر.س)</Label>
                  <Input id="price" name="price" type="number" step="0.01" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="city">المدينة</Label>
                  <Input id="city" name="city" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="capacity">السعة</Label>
                  <Input id="capacity" name="capacity" type="number" required />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="address">العنوان</Label>
                <Input id="address" name="address" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="latitude">خط العرض</Label>
                  <Input id="latitude" name="latitude" type="number" step="any" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="longitude">خط الطول</Label>
                  <Input id="longitude" name="longitude" type="number" step="any" required />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                إلغاء
              </Button>
              <Button type="submit" disabled={createService.isPending}>
                {createService.isPending ? "جاري الإضافة..." : "إضافة"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog تعديل خدمة */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>تعديل الخدمة</DialogTitle>
            <DialogDescription>
              قم بتعديل تفاصيل الخدمة
            </DialogDescription>
          </DialogHeader>
          {selectedService && (
            <form onSubmit={handleUpdateService}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-name">اسم الخدمة</Label>
                  <Input id="edit-name" name="name" defaultValue={selectedService.name} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-description">الوصف</Label>
                  <Textarea id="edit-description" name="description" defaultValue={selectedService.description} required rows={3} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="edit-categoryId">الفئة</Label>
                    <Select name="categoryId" defaultValue={selectedService.categoryId?.toString()} required>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categories?.map((cat: any) => (
                          <SelectItem key={cat.id} value={cat.id.toString()}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-price">السعر (ر.س)</Label>
                    <Input id="edit-price" name="price" type="number" step="0.01" defaultValue={selectedService.price} required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="edit-city">المدينة</Label>
                    <Input id="edit-city" name="city" defaultValue={selectedService.city} required />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-capacity">السعة</Label>
                    <Input id="edit-capacity" name="capacity" type="number" defaultValue={selectedService.capacity} required />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-address">العنوان</Label>
                  <Input id="edit-address" name="address" defaultValue={selectedService.address} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="edit-latitude">خط العرض</Label>
                    <Input id="edit-latitude" name="latitude" type="number" step="any" defaultValue={selectedService.latitude} required />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-longitude">خط الطول</Label>
                    <Input id="edit-longitude" name="longitude" type="number" step="any" defaultValue={selectedService.longitude} required />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => {
                  setIsEditDialogOpen(false);
                  setSelectedService(null);
                }}>
                  إلغاء
                </Button>
                <Button type="submit" disabled={updateService.isPending}>
                  {updateService.isPending ? "جاري التحديث..." : "تحديث"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
