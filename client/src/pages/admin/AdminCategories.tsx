import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search,
  Tag,
  Grid3x3,
  Layers,
  Eye,
  EyeOff
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

// Mock categories data
const mockCategories = [
  {
    id: 1,
    name: "قاعات الأفراح",
    description: "قاعات وصالات لحفلات الزفاف والمناسبات الكبرى",
    itemCount: 45,
    isActive: true,
    color: "var(--mahfal-primary)"
  },
  {
    id: 2,
    name: "التصوير والفيديو",
    description: "خدمات التصوير الفوتوغرافي وتصوير الفيديو",
    itemCount: 32,
    isActive: true,
    color: "var(--nasaq-primary)"
  },
  {
    id: 3,
    name: "الضيافة والطعام",
    description: "خدمات تقديم الطعام والمشروبات والحلويات",
    itemCount: 28,
    isActive: true,
    color: "#F59E0B"
  },
  {
    id: 4,
    name: "الديكور والتنسيق",
    description: "تنسيق وتزيين القاعات والمناسبات",
    itemCount: 19,
    isActive: true,
    color: "var(--souq-primary)"
  },
  {
    id: 5,
    name: "الموسيقى والترفيه",
    description: "فرق موسيقية، DJs، وعروض ترفيهية",
    itemCount: 15,
    isActive: true,
    color: "#EC4899"
  },
  {
    id: 6,
    name: "النقل والمواصلات",
    description: "خدمات نقل الضيوف والعرسان",
    itemCount: 12,
    isActive: true,
    color: "#10B981"
  },
  {
    id: 7,
    name: "الأزياء والتجميل",
    description: "فساتين، بدلات، مكياج، وتصفيف شعر",
    itemCount: 24,
    isActive: true,
    color: "#EF4444"
  },
  {
    id: 8,
    name: "الهدايا والتوزيعات",
    description: "هدايا المناسبات والتوزيعات للضيوف",
    itemCount: 18,
    isActive: false,
    color: "#6B7280"
  }
];

export default function AdminCategories() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    color: "var(--mahfal-primary)",
    isActive: true
  });

  const filteredCategories = mockCategories.filter(cat =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cat.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddNew = () => {
    setEditingCategory(null);
    setFormData({
      name: "",
      description: "",
      color: "var(--mahfal-primary)",
      isActive: true
    });
    setIsDialogOpen(true);
  };

  const handleEdit = (category: any) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description,
      color: category.color,
      isActive: category.isActive
    });
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    // Here you would call the API to save the category
    console.log("Saving category:", formData);
    setIsDialogOpen(false);
  };

  return (
    <div className="container mx-auto p-6" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">إدارة الفئات</h1>
          <p className="text-gray-600">تصنيف وتنظيم الخدمات والمنشآت</p>
        </div>
        <Button onClick={handleAddNew} className="gap-2">
          <Plus className="h-4 w-4" />
          إضافة فئة جديدة
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">إجمالي الفئات</p>
                <p className="text-2xl font-bold">{mockCategories.length}</p>
              </div>
              <Layers className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">فئات نشطة</p>
                <p className="text-2xl font-bold text-green-600">
                  {mockCategories.filter(c => c.isActive).length}
                </p>
              </div>
              <Eye className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">إجمالي العناصر</p>
                <p className="text-2xl font-bold">
                  {mockCategories.reduce((sum, cat) => sum + cat.itemCount, 0)}
                </p>
              </div>
              <Grid3x3 className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="بحث في الفئات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCategories.map((category) => (
          <Card key={category.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: category.color + "20" }}
                  >
                    <Tag className="h-5 w-5" style={{ color: category.color }} />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{category.name}</CardTitle>
                    <Badge variant={category.isActive ? "default" : "secondary"} className="mt-1">
                      {category.isActive ? (
                        <><Eye className="h-3 w-3 ml-1" /> نشط</>
                      ) : (
                        <><EyeOff className="h-3 w-3 ml-1" /> غير نشط</>
                      )}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">{category.description}</p>
              
              <div className="flex items-center justify-between mb-4">
                <div className="text-sm">
                  <span className="text-gray-600">عدد العناصر: </span>
                  <span className="font-semibold">{category.itemCount}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleEdit(category)}
                >
                  <Edit className="h-4 w-4 ml-1" />
                  تعديل
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredCategories.length === 0 && (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <Tag className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">لا توجد فئات مطابقة للبحث</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]" dir="rtl">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "تعديل الفئة" : "إضافة فئة جديدة"}
            </DialogTitle>
            <DialogDescription>
              أدخل معلومات الفئة أدناه
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">اسم الفئة</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="مثال: قاعات الأفراح"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">الوصف</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="وصف مختصر للفئة"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="color">اللون</Label>
              <div className="flex gap-2">
                <Input
                  id="color"
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="w-20 h-10"
                />
                <Input
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  placeholder="var(--mahfal-primary)"
                  className="flex-1"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="active">الحالة</Label>
              <Switch
                id="active"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              إلغاء
            </Button>
            <Button onClick={handleSave}>
              {editingCategory ? "حفظ التعديلات" : "إضافة الفئة"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
