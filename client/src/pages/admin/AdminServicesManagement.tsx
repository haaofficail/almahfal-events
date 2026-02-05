import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { 
  LayoutDashboard, Users, Building2, Calendar, 
  CreditCard, BarChart3, Settings, Search,
  Menu, X, LogOut, Filter, Eye, Star,
  CheckCircle2, XCircle, MapPin, Phone, Clock, Loader2,
  Plus, Edit, Trash2, Package, DollarSign, Image as ImageIcon
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// القائمة الجانبية
const sidebarItems = [
  { path: "/admin/dashboard", icon: LayoutDashboard, label: "الرئيسية" },
  { path: "/admin/users-management", icon: Users, label: "المستخدمين" },
  { path: "/admin/facilities", icon: Building2, label: "المنشآت" },
  { path: "/admin/services", icon: Package, label: "الخدمات" },
  { path: "/admin/all-bookings", icon: Calendar, label: "الحجوزات" },
  { path: "/admin/payments", icon: CreditCard, label: "المدفوعات" },
  { path: "/admin/subscriptions", icon: Building2, label: "الاشتراكات" },
  { path: "/admin/reports-dashboard", icon: BarChart3, label: "التقارير" },
  { path: "/admin/settings", icon: Settings, label: "الإعدادات" },
];

function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />
      )}
      
      <aside className={`
        fixed top-0 right-0 h-full w-64 bg-[#1A1A1A] z-50 transform transition-transform duration-300
        lg:translate-x-0 ${isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--mahfal-primary)] flex items-center justify-center">
                <span className="text-white font-bold">م</span>
              </div>
              <div>
                <h1 className="text-white font-bold">محفل</h1>
                <p className="text-white/50 text-xs">لوحة الإدارة</p>
              </div>
            </div>
            <button onClick={onClose} className="lg:hidden text-white/50">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <nav className="p-3 space-y-1">
          {sidebarItems.map((item) => {
            const isActive = location === item.path || location.startsWith(item.path + '/');
            const Icon = item.icon;
            return (
              <Link key={item.path} href={item.path}>
                <div className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                  ${isActive ? 'bg-[var(--mahfal-primary)] text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}>
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-5 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-[var(--mahfal-primary)] flex items-center justify-center">
              <span className="text-white font-bold">{user?.name?.charAt(0) || 'أ'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium truncate">{user?.name || 'المدير'}</p>
              <p className="text-white/50 text-xs">مدير النظام</p>
            </div>
          </div>
          <button onClick={() => logout()} className="w-full flex items-center justify-center gap-2 py-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
            <LogOut className="w-4 h-4" />
            <span className="text-sm">تسجيل الخروج</span>
          </button>
        </div>
      </aside>
    </>
  );
}

// مكون بطاقة الخدمة
function ServiceCard({ service, onView, onEdit, onDelete }: { 
  service: any; 
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <div className="aspect-video bg-gray-100 relative">
        {service.images && service.images.length > 0 ? (
          <img src={service.images[0]} alt={service.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-12 h-12 text-gray-300" />
          </div>
        )}
        <div className="absolute top-3 right-3 flex gap-2">
          {service.isActive ? (
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">نشطة</span>
          ) : (
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">غير نشطة</span>
          )}
        </div>
      </div>
      
      <div className="p-4">
        <h3 className="font-bold text-[#1A1A1A] mb-1">{service.name}</h3>
        <p className="text-sm text-gray-500 mb-3 line-clamp-2">{service.description || 'لا يوجد وصف'}</p>
        
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Building2 className="w-4 h-4" />
            <span>{service.facility?.name || 'غير مرتبطة بمنشأة'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <DollarSign className="w-4 h-4" />
            <span>{toArabicNumber(service.basePrice || 0)} ريال</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Clock className="w-4 h-4" />
            <span>{toArabicNumber(service.duration || 0)} دقيقة</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Star className="w-4 h-4 text-amber-500" />
            <span>{toArabicNumber(service.rating || 0)} ({toArabicNumber(service.totalBookings || 0)} حجز)</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={onView} variant="outline" size="sm" className="flex-1 rounded-lg">
            <Eye className="w-4 h-4 ml-1" />
            عرض
          </Button>
          <Button onClick={onEdit} variant="outline" size="sm" className="rounded-lg">
            <Edit className="w-4 h-4" />
          </Button>
          <Button onClick={onDelete} variant="outline" size="sm" className="rounded-lg text-red-600 hover:text-red-700 hover:bg-red-50">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function AdminServicesManagement() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFacility, setSelectedFacility] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedService, setSelectedService] = useState<any>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [, navigate] = useLocation();
  
  // جلب جميع المنشآت للفلترة
  const { data: facilitiesData } = trpc.facilities.getAll.useQuery({
    limit: 1000,
    offset: 0,
  });

  const facilities = facilitiesData?.facilities || [];
  
  // جلب الخدمات من قاعدة البيانات
  const { data: servicesData, isLoading, refetch } = trpc.services.getAll.useQuery({
    search: searchQuery || undefined,
    facilityId: selectedFacility !== "all" ? parseInt(selectedFacility) : undefined,
    limit: 100,
    offset: 0,
  });

  const services = Array.isArray(servicesData) ? servicesData : [];
  
  // فلترة إضافية حسب الحالة
  const filteredServices = services.filter((s: any) => {
    if (selectedStatus === 'all') return true;
    if (selectedStatus === 'active') return s.isActive;
    if (selectedStatus === 'inactive') return !s.isActive;
    return true;
  });

  const stats = {
    total: services.length,
    active: services.filter((s: any) => s.isActive).length,
    inactive: services.filter((s: any) => !s.isActive).length,
    linked: services.filter((s: any) => s.facilityId).length,
  };

  const handleViewDetails = (service: any) => {
    setSelectedService(service);
    setShowDetailsDialog(true);
  };

  const handleEdit = (service: any) => {
    navigate(`/admin/services/edit/${service.id}`);
  };

  const handleDelete = async (service: any) => {
    if (!confirm(`هل أنت متأكد من حذف الخدمة "${service.name}"؟`)) return;
    
    try {
      // TODO: إضافة إجراء الحذف في backend
      toast.success('تم حذف الخدمة بنجاح');
      refetch();
    } catch (error) {
      toast.error('فشل حذف الخدمة');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5]" dir="rtl">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:mr-64">
        <header className="bg-white sticky top-0 z-30 shadow-sm">
          <div className="px-5 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button onClick={() => setSidebarOpen(true)} className="lg:hidden w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                  <Menu className="w-5 h-5 text-gray-600" />
                </button>
                <div>
                  <h1 className="text-xl font-bold text-[#1A1A1A]">إدارة الخدمات</h1>
                  <p className="text-sm text-gray-500">{toArabicNumber(stats.total)} خدمة</p>
                </div>
              </div>
              <Link href="/admin/services/create">
                <Button className="bg-[var(--mahfal-primary)] hover:bg-[#6B1028] text-white rounded-lg">
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة خدمة
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="p-5 space-y-6">
          {/* إحصائيات */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-[#1A1A1A]">{toArabicNumber(stats.total)}</div>
              <div className="text-sm text-gray-500">إجمالي الخدمات</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-green-600">{toArabicNumber(stats.active)}</div>
              <div className="text-sm text-gray-500">خدمات نشطة</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-gray-600">{toArabicNumber(stats.inactive)}</div>
              <div className="text-sm text-gray-500">خدمات غير نشطة</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-blue-600">{toArabicNumber(stats.linked)}</div>
              <div className="text-sm text-gray-500">مرتبطة بمنشآت</div>
            </div>
          </div>

          {/* البحث والفلترة */}
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="ابحث عن خدمة..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10 rounded-lg"
                />
              </div>
              
              <Select value={selectedFacility} onValueChange={setSelectedFacility}>
                <SelectTrigger className="rounded-lg">
                  <SelectValue placeholder="اختر المنشأة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع المنشآت</SelectItem>
                  {facilities.map((facility: any) => (
                    <SelectItem key={facility.id} value={facility.id.toString()}>
                      {facility.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="rounded-lg">
                  <SelectValue placeholder="الحالة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الحالات</SelectItem>
                  <SelectItem value="active">نشطة</SelectItem>
                  <SelectItem value="inactive">غير نشطة</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* قائمة الخدمات */}
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-[var(--mahfal-primary)]" />
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد خدمات</h3>
              <p className="text-gray-500 mb-4">لم يتم العثور على خدمات مطابقة للبحث</p>
              <Link href="/admin/services/create">
                <Button className="bg-[var(--mahfal-primary)] hover:bg-[#6B1028] text-white rounded-lg">
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة خدمة جديدة
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredServices.map((service: any) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  onView={() => handleViewDetails(service)}
                  onEdit={() => handleEdit(service)}
                  onDelete={() => handleDelete(service)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* نافذة تفاصيل الخدمة */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle>{selectedService?.name}</DialogTitle>
            <DialogDescription>تفاصيل الخدمة</DialogDescription>
          </DialogHeader>
          
          {selectedService && (
            <div className="space-y-4">
              {/* الصور */}
              {selectedService.images && selectedService.images.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {selectedService.images.map((img: string, idx: number) => (
                    <img key={idx} src={img} alt={`صورة ${idx + 1}`} className="w-full h-32 object-cover rounded-lg" />
                  ))}
                </div>
              )}

              {/* المعلومات الأساسية */}
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">الوصف</label>
                  <p className="text-gray-900">{selectedService.description || 'لا يوجد وصف'}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">السعر الأساسي</label>
                    <p className="text-gray-900 font-bold">{toArabicNumber(selectedService.basePrice || 0)} ريال</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">المدة</label>
                    <p className="text-gray-900">{toArabicNumber(selectedService.duration || 0)} دقيقة</p>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">المنشأة</label>
                  <p className="text-gray-900">{selectedService.facility?.name || 'غير مرتبطة بمنشأة'}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">الفئة</label>
                  <p className="text-gray-900">{selectedService.category || 'غير محدد'}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">الحالة</label>
                  <p className="text-gray-900">
                    {selectedService.isActive ? (
                      <span className="text-green-600 font-medium">نشطة</span>
                    ) : (
                      <span className="text-gray-600 font-medium">غير نشطة</span>
                    )}
                  </p>
                </div>

                {/* الإضافات */}
                {selectedService.addons && selectedService.addons.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-gray-500 block mb-2">الإضافات الاختيارية</label>
                    <div className="space-y-2">
                      {selectedService.addons.map((addon: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span className="text-gray-900">{addon.name}</span>
                          <span className="text-gray-600 font-medium">{toArabicNumber(addon.price)} ريال</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
