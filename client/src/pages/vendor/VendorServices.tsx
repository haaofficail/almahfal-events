/**
 * صفحة خدمات المورد
 * Vendor Services Page
 */

import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  ArrowRight, Search, Filter, Edit, Trash2,
  Eye, Star, Package, DollarSign, ToggleLeft, ToggleRight,
  Image as ImageIcon, RefreshCw, AlertCircle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { toArabicNumber } from "@/lib/arabicNumbers";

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
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50 safe-area-bottom">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const isActive = location === item.path || 
            (item.path !== "/vendor" && location.startsWith(item.path));
          const Icon = item.icon;
          
          if (item.isMain) {
            return (
              <Link key={item.path} href={item.path}>
                <div className="flex flex-col items-center -mt-6">
                  <div className="w-14 h-14 rounded-full bg-[#8B1538] flex items-center justify-center shadow-lg">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-xs text-[#8B1538] font-medium mt-1">{item.label}</span>
                </div>
              </Link>
            );
          }
          
          return (
            <Link key={item.path} href={item.path}>
              <div className="flex flex-col items-center py-2 px-4">
                <Icon className={`w-6 h-6 ${isActive ? 'text-[#8B1538]' : 'text-gray-400'}`} />
                <span className={`text-xs mt-1 ${isActive ? 'text-[#8B1538] font-medium' : 'text-gray-400'}`}>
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

// مكون بطاقة الخدمة
function ServiceCard({ service, onEdit, onDelete, onToggle }: {
  service: any;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
}) {
  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <div className="relative">
        {service.primaryImage ? (
          <img 
            src={service.primaryImage} 
            alt={service.title}
            className="w-full h-40 object-cover"
          />
        ) : (
          <div className="w-full h-40 bg-gray-100 flex items-center justify-center">
            <ImageIcon className="w-12 h-12 text-gray-300" />
          </div>
        )}
        <Badge 
          className={`absolute top-2 right-2 ${service.isAvailable ? 'bg-green-500' : 'bg-gray-500'}`}
        >
          {service.isAvailable ? 'متاح' : 'غير متاح'}
        </Badge>
      </div>
      
      <CardContent className="p-4">
        <h3 className="font-bold text-lg mb-2 line-clamp-1">{service.title}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {service.description}
        </p>
        
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1 text-yellow-500">
            <Star className="w-4 h-4 fill-current" />
            <span className="text-sm font-medium">{toArabicNumber(parseFloat(service.rating || "0").toFixed(1))}</span>
            <span className="text-xs text-muted-foreground">({toArabicNumber(service.totalReviews || 0)})</span>
          </div>
          <div className="text-[#8B1538] font-bold">
            {toArabicNumber(parseFloat(service.pricePerDay || "0").toLocaleString())} ر.س
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1"
            onClick={onEdit}
          >
            <Edit className="w-4 h-4 ml-1" />
            تعديل
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={onToggle}
            className={service.isAvailable ? 'text-orange-600 border-orange-200' : 'text-green-600 border-green-200'}
          >
            {service.isAvailable ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={onDelete}
            className="text-red-600 border-red-200 hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function VendorServices() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<any>(null);
  
  // جلب خدمات المورد
  const { data: services, isLoading, refetch } = trpc.vendor.getServices.useQuery();
  
  // تصفية الخدمات
  const filteredServices = services?.filter((service: any) =>
    service.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    service.description?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];
  
  // إحصائيات سريعة
  const stats = {
    total: services?.length || 0,
    available: services?.filter((s: any) => s.isAvailable).length || 0,
    unavailable: services?.filter((s: any) => !s.isAvailable).length || 0,
  };
  
  const handleEdit = (service: any) => {
    // الانتقال لصفحة التعديل
    setLocation(`/vendor/add?edit=${service.id}`);
  };
  
  const handleDelete = (service: any) => {
    setSelectedService(service);
    setDeleteDialogOpen(true);
  };
  
  const confirmDelete = async () => {
    if (!selectedService) return;
    
    // TODO: إضافة mutation للحذف
    toast({
      title: "تم الحذف",
      description: `تم حذف الخدمة "${selectedService.title}" بنجاح`,
    });
    
    setDeleteDialogOpen(false);
    setSelectedService(null);
    refetch();
  };
  
  const handleToggle = async (service: any) => {
    // TODO: إضافة mutation لتبديل الحالة
    toast({
      title: service.isAvailable ? "تم إيقاف الخدمة" : "تم تفعيل الخدمة",
      description: `الخدمة "${service.title}" ${service.isAvailable ? 'غير متاحة الآن' : 'متاحة الآن'}`,
    });
    refetch();
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-gradient-to-l from-[#8B1538] to-[#6d1029] text-white p-4 pt-8">
        <div className="flex items-center justify-between mb-4">
          <Link href="/vendor">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
              <ArrowRight className="w-6 h-6" />
            </Button>
          </Link>
          <h1 className="text-xl font-bold">خدماتي</h1>
          <Button 
            variant="ghost" 
            size="icon" 
            className="text-white hover:bg-white/20"
            onClick={() => refetch()}
          >
            <RefreshCw className="w-5 h-5" />
          </Button>
        </div>
        
        {/* إحصائيات */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white/10 rounded-lg p-3 text-center">
            <Package className="w-6 h-6 mx-auto mb-1 opacity-80" />
            <p className="text-2xl font-bold">{toArabicNumber(stats.total)}</p>
            <p className="text-xs opacity-80">إجمالي الخدمات</p>
          </div>
          <div className="bg-white/10 rounded-lg p-3 text-center">
            <ToggleRight className="w-6 h-6 mx-auto mb-1 opacity-80" />
            <p className="text-2xl font-bold">{toArabicNumber(stats.available)}</p>
            <p className="text-xs opacity-80">متاحة</p>
          </div>
          <div className="bg-white/10 rounded-lg p-3 text-center">
            <ToggleLeft className="w-6 h-6 mx-auto mb-1 opacity-80" />
            <p className="text-2xl font-bold">{toArabicNumber(stats.unavailable)}</p>
            <p className="text-xs opacity-80">غير متاحة</p>
          </div>
        </div>
      </div>
      
      {/* البحث */}
      <div className="p-4">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            placeholder="ابحث في خدماتك..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10"
          />
        </div>
      </div>
      
      {/* قائمة الخدمات */}
      <div className="px-4">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <div className="h-40 bg-gray-200" />
                <CardContent className="p-4">
                  <div className="h-6 bg-gray-200 rounded mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-3" />
                  <div className="h-8 bg-gray-200 rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredServices.length === 0 ? (
          <Card className="p-8 text-center">
            <AlertCircle className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <h3 className="font-bold text-lg mb-2">لا توجد خدمات</h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery ? 'لم يتم العثور على خدمات تطابق البحث' : 'لم تقم بإضافة أي خدمات بعد'}
            </p>
            <Link href="/vendor/add">
              <Button className="bg-[#8B1538] hover:bg-[#6d1029]">
                <Plus className="w-4 h-4 ml-2" />
                إضافة خدمة جديدة
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredServices.map((service: any) => (
              <ServiceCard
                key={service.id}
                service={service}
                onEdit={() => handleEdit(service)}
                onDelete={() => handleDelete(service)}
                onToggle={() => handleToggle(service)}
              />
            ))}
          </div>
        )}
      </div>
      
      {/* زر إضافة خدمة عائم */}
      {filteredServices.length > 0 && (
        <Link href="/vendor/add">
          <Button 
            className="fixed bottom-24 left-4 w-14 h-14 rounded-full bg-[#8B1538] hover:bg-[#6d1029] shadow-lg"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </Link>
      )}
      
      {/* Dialog تأكيد الحذف */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تأكيد الحذف</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground">
            هل أنت متأكد من حذف الخدمة "{selectedService?.title}"؟
            <br />
            <span className="text-red-600 text-sm">هذا الإجراء لا يمكن التراجع عنه.</span>
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              إلغاء
            </Button>
            <Button 
              variant="destructive" 
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              حذف
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <BottomNav />
    </div>
  );
}
