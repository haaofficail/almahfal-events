import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Edit, Trash2, MoveUp, MoveDown, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

export default function CategoriesAdmin() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);

  const { data: categories, isLoading, refetch } = trpc.categories.getAll.useQuery();
  const createMutation = trpc.categories.create.useMutation();
  const updateMutation = trpc.categories.update.useMutation();
  const deleteMutation = trpc.categories.delete.useMutation();

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    try {
      await createMutation.mutateAsync({
        name: formData.get("name") as string,
        nameAr: formData.get("nameAr") as string,
        slug: formData.get("slug") as string,
        description: formData.get("description") as string || undefined,
        icon: formData.get("icon") as string || undefined,
        image: formData.get("image") as string || undefined,
        displayOrder: parseInt(formData.get("displayOrder") as string) || 0,
      });
      
      toast.success("تم إنشاء التصنيف بنجاح");
      setIsCreateOpen(false);
      refetch();
    } catch (error: any) {
      toast.error(error.message || "فشل إنشاء التصنيف");
    }
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingCategory) return;
    
    const formData = new FormData(e.currentTarget);
    
    try {
      await updateMutation.mutateAsync({
        id: editingCategory.id,
        name: formData.get("name") as string,
        nameAr: formData.get("nameAr") as string,
        slug: formData.get("slug") as string,
        description: formData.get("description") as string || undefined,
        icon: formData.get("icon") as string || undefined,
        image: formData.get("image") as string || undefined,
        displayOrder: parseInt(formData.get("displayOrder") as string),
      });
      
      toast.success("تم تحديث التصنيف بنجاح");
      setEditingCategory(null);
      refetch();
    } catch (error: any) {
      toast.error(error.message || "فشل تحديث التصنيف");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذا التصنيف؟")) return;
    
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("تم حذف التصنيف بنجاح");
      refetch();
    } catch (error: any) {
      toast.error(error.message || "فشل حذف التصنيف");
    }
  };

  const handleToggleActive = async (category: any) => {
    try {
      await updateMutation.mutateAsync({
        id: category.id,
        isActive: !category.isActive,
      });
      toast.success(category.isActive ? "تم إخفاء التصنيف" : "تم تفعيل التصنيف");
      refetch();
    } catch (error: any) {
      toast.error(error.message || "فشل تحديث التصنيف");
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">جاري التحميل...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--mahfal-primary-dark)' }}>إدارة التصنيفات</h1>
          <p className="text-muted-foreground mt-2">
            إدارة تصنيفات الخدمات (تنسيق، قاعات، مكياج، جلسات، إلخ)
          </p>
        </div>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button style={{ backgroundColor: 'var(--mahfal-primary-dark)' }} className="text-white hover:opacity-90">
              <Plus className="ml-2 h-4 w-4" />
              إضافة تصنيف جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>إضافة تصنيف جديد</DialogTitle>
              <DialogDescription>
                أضف تصنيف جديد للخدمات (مثل: تنسيق حفلات، قاعات، مكياج، جلسات تصوير)
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="nameAr">الاسم بالعربية *</Label>
                  <Input id="nameAr" name="nameAr" required placeholder="مثال: تنسيق حفلات" />
                </div>
                <div>
                  <Label htmlFor="name">الاسم بالإنجليزية *</Label>
                  <Input id="name" name="name" required placeholder="Example: Event Planning" />
                </div>
              </div>
              
              <div>
                <Label htmlFor="slug">الرابط (Slug) *</Label>
                <Input id="slug" name="slug" required placeholder="event-planning" />
                <p className="text-sm text-muted-foreground mt-1">
                  يُستخدم في الرابط: /services/category/event-planning
                </p>
              </div>
              
              <div>
                <Label htmlFor="description">الوصف</Label>
                <Textarea id="description" name="description" placeholder="وصف التصنيف..." rows={3} />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="icon">الأيقونة</Label>
                  <Input id="icon" name="icon" placeholder="lucide-icon-name" />
                  <p className="text-sm text-muted-foreground mt-1">
                    اسم أيقونة من Lucide Icons
                  </p>
                </div>
                <div>
                  <Label htmlFor="displayOrder">الترتيب</Label>
                  <Input id="displayOrder" name="displayOrder" type="number" defaultValue="0" />
                </div>
              </div>
              
              <div>
                <Label htmlFor="image">رابط الصورة</Label>
                <Input id="image" name="image" placeholder="https://..." />
              </div>
              
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                  إلغاء
                </Button>
                <Button type="submit" style={{ backgroundColor: 'var(--mahfal-primary-dark)' }} className="text-white">
                  إنشاء التصنيف
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {categories?.map((category) => (
          <Card key={category.id} className={!category.isActive ? "opacity-50" : ""}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <CardTitle className="flex items-center gap-2">
                    {category.nameAr}
                    {!category.isActive && (
                      <span className="text-sm font-normal text-muted-foreground">(مخفي)</span>
                    )}
                  </CardTitle>
                  <CardDescription>{category.name}</CardDescription>
                  {category.description && (
                    <p className="text-sm text-muted-foreground mt-2">{category.description}</p>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleToggleActive(category)}
                    title={category.isActive ? "إخفاء" : "إظهار"}
                  >
                    {category.isActive ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setEditingCategory(category)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleDelete(category.id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 text-sm text-muted-foreground">
                <span>الترتيب: {category.displayOrder}</span>
                <span>الرابط: /services/category/{category.slug}</span>
                {category.icon && <span>الأيقونة: {category.icon}</span>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingCategory} onOpenChange={() => setEditingCategory(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>تعديل التصنيف</DialogTitle>
          </DialogHeader>
          {editingCategory && (
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-nameAr">الاسم بالعربية *</Label>
                  <Input
                    id="edit-nameAr"
                    name="nameAr"
                    required
                    defaultValue={editingCategory.nameAr}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-name">الاسم بالإنجليزية *</Label>
                  <Input
                    id="edit-name"
                    name="name"
                    required
                    defaultValue={editingCategory.name}
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="edit-slug">الرابط (Slug) *</Label>
                <Input
                  id="edit-slug"
                  name="slug"
                  required
                  defaultValue={editingCategory.slug}
                />
              </div>
              
              <div>
                <Label htmlFor="edit-description">الوصف</Label>
                <Textarea
                  id="edit-description"
                  name="description"
                  defaultValue={editingCategory.description || ""}
                  rows={3}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-icon">الأيقونة</Label>
                  <Input
                    id="edit-icon"
                    name="icon"
                    defaultValue={editingCategory.icon || ""}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-displayOrder">الترتيب</Label>
                  <Input
                    id="edit-displayOrder"
                    name="displayOrder"
                    type="number"
                    defaultValue={editingCategory.displayOrder}
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="edit-image">رابط الصورة</Label>
                <Input
                  id="edit-image"
                  name="image"
                  defaultValue={editingCategory.image || ""}
                />
              </div>
              
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setEditingCategory(null)}>
                  إلغاء
                </Button>
                <Button type="submit" style={{ backgroundColor: 'var(--mahfal-primary-dark)' }} className="text-white">
                  حفظ التغييرات
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
