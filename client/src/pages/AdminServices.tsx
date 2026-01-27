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
import { Edit, Package, Plus, Trash2, ArrowRight, Search, Filter, MoreVertical } from "lucide-react";
import { useState } from "react";
import { Link, Redirect } from "wouter";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export default function AdminServices() {
  const { user, loading } = useAuth();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  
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
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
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

  // Filter services based on search query
  const filteredServices = services?.filter((service: any) => 
    service.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    service.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    service.city?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <Package className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">إدارة الخدمات</h1>
                <p className="text-sm text-muted-foreground">إضافة وتعديل وحذف الخدمات</p>
              </div>
            </div>
            <Link href="/admin">
              <Button variant="ghost" className="gap-2">
                <ArrowRight className="w-4 h-4" />
                العودة للوحة الإدارة
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* Actions Bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="البحث في الخدمات..." 
              className="pr-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button onClick={() => setIsAddDialogOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            إضافة خدمة جديدة
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-1">إجمالي الخدمات</p>
              <p className="text-2xl font-bold text-foreground">{services?.length || 0}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-1">الفئات</p>
              <p className="text-2xl font-bold text-foreground">{categories?.length || 0}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-1">نتائج البحث</p>
              <p className="text-2xl font-bold text-foreground">{filteredServices.length}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-1">المدن</p>
              <p className="text-2xl font-bold text-foreground">
                {new Set(services?.map((s: any) => s.city).filter(Boolean)).size || 0}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* قائمة الخدمات */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">قائمة الخدمات</CardTitle>
            <CardDescription>جميع الخدمات المتاحة في المنصة</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredServices.length > 0 ? (
              <div className="space-y-4">
                {filteredServices.map((service: any) => (
                  <div 
                    key={service.id} 
                    className="flex items-start justify-between p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-medium text-foreground">{service.name}</h3>
                        <Badge variant="secondary" className="text-xs">
                          {service.categoryName}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                        {service.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-sm">
                        <span className="text-muted-foreground">
                          المدينة: <span className="text-foreground">{service.city}</span>
                        </span>
                        <span className="font-bold text-primary">
                          {service.price} ر.س
                        </span>
                        <span className="text-muted-foreground">
                          السعة: <span className="text-foreground">{service.capacity} شخص</span>
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mr-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedService(service);
                          setIsEditDialogOpen(true);
                        }}
                        className="gap-1"
                      >
                        <Edit className="w-4 h-4" />
                        تعديل
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteService(service.id)}
                        className="gap-1 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                        حذف
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-2xl bg-muted mx-auto mb-4 flex items-center justify-center">
                  <Package className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground mb-4">
                  {searchQuery ? "لا توجد نتائج مطابقة للبحث" : "لا توجد خدمات حالياً"}
                </p>
                <Button onClick={() => setIsAddDialogOpen(true)} className="gap-2">
                  <Plus className="w-4 h-4" />
                  إضافة أول خدمة
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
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
