/**
 * صفحة خدمات المورد - بهوية نسق
 * Vendor Services Page - Nasaq Identity
 */

import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { 
  Search, Edit, Trash2, Star, Package, 
  ToggleLeft, ToggleRight, Image as ImageIcon, 
  RefreshCw, AlertCircle, Plus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { toArabicNumber } from "@/lib/arabicNumbers";

import { NasaqCard } from "@/components/nasaq";

// مكون بطاقة الخدمة بهوية نسق
function ServiceCard({ service, onEdit, onDelete, onToggle }: {
  service: any;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
}) {
  return (
    <NasaqCard padding="none" className="overflow-hidden">
      <div className="relative">
        {service.primaryImage ? (
          <img 
            src={service.primaryImage} 
            alt={service.title}
            className="w-full h-28 object-cover"
          />
        ) : (
          <div className="w-full h-28 nasaq-bg-light flex items-center justify-center">
            <ImageIcon className="w-8 h-8" style={{ color: 'var(--nasaq-muted-text)' }} />
          </div>
        )}
        <Badge 
          className={`absolute top-2 right-2 text-[10px] text-white ${service.isAvailable ? 'bg-[var(--nasaq-primary)]' : 'bg-[var(--nasaq-muted-text)]'}`}
        >
          {service.isAvailable ? 'متاح' : 'غير متاح'}
        </Badge>
      </div>
      
      <div className="p-3">
        <h3 className="font-semibold text-sm mb-1 line-clamp-1" style={{ color: 'var(--nasaq-text)', fontFamily: 'var(--nasaq-font-family-heading)' }}>
          {service.title}
        </h3>
        <p className="text-xs line-clamp-2 mb-2" style={{ color: 'var(--nasaq-text-secondary)' }}>
          {service.description}
        </p>
        
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1 text-amber-500">
            <Star className="w-3 h-3 fill-current" />
            <span className="text-xs font-medium">{toArabicNumber(parseFloat(service.rating || "0").toFixed(1))}</span>
            <span className="text-[10px]" style={{ color: 'var(--nasaq-muted-text)' }}>
              ({toArabicNumber(service.totalReviews || 0)})
            </span>
          </div>
          <div className="font-bold text-sm" style={{ color: "var(--nasaq-primary)" }}>
            {toArabicNumber(parseFloat(service.pricePerDay || "0").toLocaleString())} ر.س
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1 h-7 text-xs rounded-lg nasaq-border-default"
            onClick={onEdit}
          >
            <Edit className="w-3 h-3 ml-1" />
            تعديل
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={onToggle}
            className={`h-7 w-7 p-0 rounded-lg ${service.isAvailable ? 'text-amber-600 border-amber-200' : 'text-[var(--nasaq-primary)] border-[var(--nasaq-primary)]'}`}
          >
            {service.isAvailable ? <ToggleRight className="w-3 h-3" /> : <ToggleLeft className="w-3 h-3" />}
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={onDelete}
            className="h-7 w-7 p-0 rounded-lg text-[var(--nasaq-primary)] border-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)]"
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      </div>
    </NasaqCard>
  );
}

export default function VendorServices() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<any>(null);
  
  const [page, setPage] = useState(1);
  
  // جلب خدمات المورد
  // @ts-expect-error auto-fix
  const { data, isLoading, refetch } = trpc.vendorServices.listMyServices.useQuery({
    page,
    limit: 20,
    search: searchQuery || undefined,
  });
  
  const services = data?.services || [];
  const filteredServices = services; // Search يتم في API
  
  // إحصائيات سريعة
  const stats = {
    total: services?.length || 0,
    available: services?.filter((s: any) => s.isAvailable).length || 0,
    unavailable: services?.filter((s: any) => !s.isAvailable).length || 0,
  };
  
  const handleEdit = (service: any) => {
    setLocation(`/vendor/add?edit=${service.id}`);
  };
  
  const handleDelete = (service: any) => {
    setSelectedService(service);
    setDeleteDialogOpen(true);
  };
  
  // @ts-expect-error auto-fix
  const deleteMutation = trpc.vendorServices.deleteService.useMutation({
    onSuccess: () => {
      toast({
        title: "تم الحذف",
        description: `تم حذف الخدمة "${selectedService?.title}" بنجاح`,
      });
      setDeleteDialogOpen(false);
      setSelectedService(null);
      refetch();
    },
    onError: (error: any) => {
      toast({
        title: "فشل الحذف",
        description: error.message || "حدث خطأ أثناء حذف الخدمة",
        variant: "destructive",
      });
    },
  });
  
  const confirmDelete = async () => {
    if (!selectedService) return;
    deleteMutation.mutate({ serviceId: selectedService.id });
  };
  
  // @ts-expect-error auto-fix
  const toggleMutation = trpc.vendorServices.updateService.useMutation({
    onSuccess: () => {
      toast({
        title: "تم التحديث",
        description: "تم تحديث حالة الخدمة بنجاح",
      });
      refetch();
    },
    onError: (error: any) => {
      toast({
        title: "فشل التحديث",
        description: error.message || "حدث خطأ أثناء تحديث الخدمة",
        variant: "destructive",
      });
    },
  });
  
  const handleToggle = async (service: any) => {
    toggleMutation.mutate({
      serviceId: service.id,
      isAvailable: !service.isAvailable,
    });
  };

  // Header مخصص مع إحصائيات
  const customHeader = (
    <div className="p-4 border-b nasaq-border-subtle" style={{ backgroundColor: "var(--nasaq-primary)" }}>
      <div className="flex items-center justify-between mb-3">
        <Link href="/vendor/more">
          <Button variant="ghost" size="sm" className="text-white hover:nasaq-bg-surface/20 h-8 w-8 p-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Button>
        </Link>
        <h1 className="text-lg font-bold text-white">خدماتي</h1>
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-white hover:nasaq-bg-surface/20 h-8 w-8 p-0"
          onClick={() => refetch()}
        >
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>
      
      {/* إحصائيات */}
      <div className="grid grid-cols-3 gap-2">
        <div className="nasaq-bg-surface/10 rounded-lg p-2 text-center">
          <Package className="w-4 h-4 mx-auto mb-1 text-white/80" />
          <p className="text-lg font-bold text-white">{toArabicNumber(stats.total)}</p>
          <p className="text-[10px] text-white/80">إجمالي</p>
        </div>
        <div className="nasaq-bg-surface/10 rounded-lg p-2 text-center">
          <ToggleRight className="w-4 h-4 mx-auto mb-1 text-white/80" />
          <p className="text-lg font-bold text-white">{toArabicNumber(stats.available)}</p>
          <p className="text-[10px] text-white/80">متاحة</p>
        </div>
        <div className="nasaq-bg-surface/10 rounded-lg p-2 text-center">
          <ToggleLeft className="w-4 h-4 mx-auto mb-1 text-white/80" />
          <p className="text-lg font-bold text-white">{toArabicNumber(stats.unavailable)}</p>
          <p className="text-[10px] text-white/80">غير متاحة</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen nasaq-bg-surface" dir="rtl">
      <div className="px-4 py-4" dir="rtl">
        {/* البحث */}
        <div className="relative mb-4">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--nasaq-muted-text)' }} />
          <Input
            placeholder="ابحث في خدماتك..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10 nasaq-bg-surface nasaq-border-default rounded-lg text-sm"
          />
        </div>
        
        {/* قائمة الخدمات */}
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <NasaqCard key={i} padding="none" className="animate-pulse">
                <div className="h-28 nasaq-nasaq-bg-light" />
                <div className="p-3">
                  <div className="h-4 nasaq-nasaq-bg-light rounded mb-2" />
                  <div className="h-3 nasaq-bg-light rounded w-3/4 mb-2" />
                  <div className="h-6 nasaq-bg-light rounded" />
                </div>
              </NasaqCard>
            ))}
          </div>
        ) : filteredServices.length === 0 ? (
          <NasaqCard className="p-5 text-center">
            <AlertCircle className="w-10 h-10 mx-auto mb-3" style={{ color: 'var(--nasaq-muted-text)' }} />
            <h3 className="font-semibold text-sm mb-1" style={{ color: 'var(--nasaq-text)', fontFamily: 'var(--nasaq-font-family-heading)' }}>لا توجد خدمات</h3>
            <p className="text-xs mb-3" style={{ color: 'var(--nasaq-text-secondary)' }}>
              {searchQuery ? 'لم يتم العثور على خدمات تطابق البحث' : 'لم تقم بإضافة أي خدمات بعد'}
            </p>
            <Link href="/vendor/add">
              <Button size="sm" className="rounded-lg text-xs" style={{ backgroundColor: "var(--nasaq-primary)" }}>
                <Plus className="w-3 h-3 ml-1" />
                إضافة خدمة جديدة
              </Button>
            </Link>
          </NasaqCard>
        ) : (
          <div className="grid grid-cols-2 gap-3">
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
        
        {/* زر إضافة خدمة عائم */}
        {filteredServices.length > 0 && (
          <Link href="/vendor/add">
            <Button 
              className="fixed bottom-24 left-4 w-12 h-12 rounded-full shadow-lg"
              style={{ backgroundColor: "var(--nasaq-primary)" }}
            >
              <Plus className="w-5 h-5" />
            </Button>
          </Link>
        )}
      </div>
      
      {/* Dialog تأكيد الحذف */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-sm">تأكيد الحذف</DialogTitle>
          </DialogHeader>
          <p className="text-xs" style={{ color: 'var(--nasaq-text-secondary)' }}>
            هل أنت متأكد من حذف الخدمة "{selectedService?.title}"؟
            <br />
            <span className="text-[var(--nasaq-primary)]">هذا الإجراء لا يمكن التراجع عنه.</span>
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" size="sm" onClick={() => setDeleteDialogOpen(false)} className="rounded-lg text-xs">
              إلغاء
            </Button>
            <Button 
              size="sm"
              onClick={confirmDelete}
              className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] rounded-lg text-xs"
            >
              حذف
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
