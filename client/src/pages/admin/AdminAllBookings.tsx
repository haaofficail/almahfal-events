import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { 
  LayoutDashboard, Users, Building2, Calendar, 
  CreditCard, BarChart3, Settings, Search,
  Menu, X, LogOut, Eye, CheckCircle2, XCircle,
  Clock, AlertCircle, Download, Loader2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// القائمة الجانبية
const sidebarItems = [
  { path: "/admin/dashboard", icon: LayoutDashboard, label: "الرئيسية" },
  { path: "/admin/users-management", icon: Users, label: "المستخدمين" },
  { path: "/admin/facilities", icon: Building2, label: "المنشآت" },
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
      {isOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />}
      
      <aside className={`fixed top-0 right-0 h-full w-64 bg-[#1A1A1A] z-50 transform transition-transform duration-300
        lg:translate-x-0 ${isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#8B1538] flex items-center justify-center">
                <span className="text-white font-bold">م</span>
              </div>
              <div>
                <h1 className="text-white font-bold">محفل</h1>
                <p className="text-white/50 text-xs">لوحة الإدارة</p>
              </div>
            </div>
            <button onClick={onClose} className="lg:hidden text-white/50"><X className="w-5 h-5" /></button>
          </div>
        </div>

        <nav className="p-3 space-y-1">
          {sidebarItems.map((item) => {
            const isActive = location === item.path || location.startsWith(item.path + '/');
            const Icon = item.icon;
            return (
              <Link key={item.path} href={item.path}>
                <div className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                  ${isActive ? 'bg-[#8B1538] text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}>
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-5 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-[#8B1538] flex items-center justify-center">
              <span className="text-white font-bold">{user?.name?.charAt(0) || 'أ'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium truncate">{user?.name || 'المدير'}</p>
              <p className="text-white/50 text-xs">مدير النظام</p>
            </div>
          </div>
          <button onClick={() => logout()} className="w-full flex items-center justify-center gap-2 py-2 text-red-400 hover:bg-red-500/10 rounded-lg">
            <LogOut className="w-4 h-4" /><span className="text-sm">تسجيل الخروج</span>
          </button>
        </div>
      </aside>
    </>
  );
}

// حالات الحجوزات
const bookingStatuses = [
  { id: 'all', label: 'الكل' },
  { id: 'pending', label: 'معلق', color: 'bg-amber-100 text-amber-700' },
  { id: 'confirmed', label: 'مؤكد', color: 'bg-blue-100 text-blue-700' },
  { id: 'completed', label: 'مكتمل', color: 'bg-green-100 text-green-700' },
  { id: 'cancelled', label: 'ملغي', color: 'bg-red-100 text-red-700' },
];

export default function AdminAllBookings() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [newStatus, setNewStatus] = useState<string>("");
  
  // جلب جميع الحجوزات من قاعدة البيانات
  const { data: allBookings, isLoading, refetch } = trpc.bookings.listAll.useQuery();
  
  // جلب جميع المستخدمين للحصول على أسماء العملاء
  const { data: allUsers } = trpc.admin.getAllUsers.useQuery();
  
  // جلب جميع الخدمات للحصول على أسماء الخدمات
  const { data: allServices } = trpc.services.list.useQuery({});
  
  // mutation لتحديث حالة الحجز
  const updateStatusMutation = trpc.bookings.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث حالة الحجز بنجاح");
      refetch();
      setShowStatusDialog(false);
    },
    onError: (error) => {
      toast.error(error.message || "فشل تحديث حالة الحجز");
    },
  });
  
  // دمج البيانات مع أسماء العملاء والخدمات
  const enrichedBookings = useMemo(() => {
    if (!allBookings) return [];
    
    return allBookings.map((booking: any) => {
      const customer = allUsers?.find((u: any) => u.id === booking.userId);
      const service = allServices?.find((s: any) => s.id === booking.serviceId);
      
      return {
        ...booking,
        customerName: customer?.name || 'عميل غير معروف',
        customerPhone: customer?.phone || '',
        serviceName: service?.title || 'خدمة غير معروفة',
        facilityName: service?.supplierName || 'منشأة غير معروفة',
      };
    });
  }, [allBookings, allUsers, allServices]);

  const filteredBookings = useMemo(() => {
    return enrichedBookings.filter((b: any) => {
      const matchesSearch = 
        b.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        b.facilityName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        b.id?.toString().includes(searchQuery);
      const matchesStatus = selectedStatus === 'all' || b.status === selectedStatus;
      return matchesSearch && matchesStatus;
    });
  }, [enrichedBookings, searchQuery, selectedStatus]);

  const stats = useMemo(() => {
    const total = enrichedBookings.length;
    const pending = enrichedBookings.filter((b: any) => b.status === 'pending').length;
    const confirmed = enrichedBookings.filter((b: any) => b.status === 'confirmed').length;
    const completed = enrichedBookings.filter((b: any) => b.status === 'completed').length;
    const totalAmount = enrichedBookings
      .filter((b: any) => b.status !== 'cancelled')
      .reduce((sum: number, b: any) => sum + parseFloat(b.totalPrice || '0'), 0);
    
    return { total, pending, confirmed, completed, totalAmount };
  }, [enrichedBookings]);

  const getStatusStyle = (status: string) => {
    const s = bookingStatuses.find(bs => bs.id === status);
    return s?.color || 'bg-gray-100 text-gray-700';
  };

  const getStatusLabel = (status: string) => {
    const s = bookingStatuses.find(bs => bs.id === status);
    return s?.label || status;
  };
  
  const formatDate = (timestamp: number | string | null) => {
    if (!timestamp) return '-';
    const date = new Date(Number(timestamp));
    return date.toLocaleDateString('ar-SA', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };
  
  const formatTime = (timestamp: number | string | null) => {
    if (!timestamp) return '';
    const date = new Date(Number(timestamp));
    return date.toLocaleTimeString('ar-SA', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };
  
  const handleUpdateStatus = () => {
    if (!selectedBooking || !newStatus) return;
    
    updateStatusMutation.mutate({
      id: selectedBooking.id,
      status: newStatus as any,
    });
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
                  <h1 className="text-xl font-bold text-[#1A1A1A]">إدارة الحجوزات</h1>
                  <p className="text-sm text-gray-500">{toArabicNumber(stats.total)} حجز</p>
                </div>
              </div>
              <Button variant="outline" className="rounded-xl">
                <Download className="w-4 h-4 ml-1" />
                تصدير
              </Button>
            </div>
          </div>
        </header>

        <main className="p-5 space-y-6">
          {/* إحصائيات */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-[#1A1A1A]">{toArabicNumber(stats.total)}</div>
              <div className="text-sm text-gray-500">إجمالي الحجوزات</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-amber-600">{toArabicNumber(stats.pending)}</div>
              <div className="text-sm text-gray-500">معلق</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-blue-600">{toArabicNumber(stats.confirmed)}</div>
              <div className="text-sm text-gray-500">مؤكد</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-green-600">{toArabicNumber(stats.completed)}</div>
              <div className="text-sm text-gray-500">مكتمل</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-[#8B1538]">{toArabicNumber(Math.round(stats.totalAmount).toLocaleString())}</div>
              <div className="text-sm text-gray-500">إجمالي المبالغ (ر.س)</div>
            </div>
          </div>

          {/* البحث والفلاتر */}
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="بحث برقم الحجز أو اسم العميل أو المنشأة..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10 bg-gray-50 border-0 rounded-xl"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto">
                {bookingStatuses.map((status) => (
                  <button
                    key={status.id}
                    onClick={() => setSelectedStatus(status.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                      selectedStatus === status.id 
                        ? 'bg-[#8B1538] text-white' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {status.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* جدول الحجوزات */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-[#8B1538]" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">رقم الحجز</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">العميل</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">المنشأة</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">الخدمة</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">التاريخ</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">المبلغ</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">الحالة</th>
                      <th className="text-right py-4 px-4 font-medium text-gray-600">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((booking: any) => (
                      <tr key={booking.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-4 font-medium text-[#8B1538]">#{toArabicNumber(booking.id)}</td>
                        <td className="py-4 px-4 text-[#1A1A1A]">{booking.customerName}</td>
                        <td className="py-4 px-4 text-gray-600">{booking.facilityName}</td>
                        <td className="py-4 px-4 text-gray-600">{booking.serviceName}</td>
                        <td className="py-4 px-4 text-gray-500">
                          <div>{formatDate(booking.startDate)}</div>
                          <div className="text-xs">{formatTime(booking.startDate)}</div>
                        </td>
                        <td className="py-4 px-4 font-medium text-[#1A1A1A]">
                          {toArabicNumber(Math.round(parseFloat(booking.totalPrice || '0')).toLocaleString())} ر.س
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(booking.status)}`}>
                            {getStatusLabel(booking.status)}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex gap-2">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="rounded-lg"
                              onClick={() => {
                                setSelectedBooking(booking);
                                setNewStatus(booking.status);
                                setShowStatusDialog(true);
                              }}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {!isLoading && filteredBookings.length === 0 && (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">لا توجد حجوزات مطابقة للبحث</p>
              </div>
            )}
          </div>
        </main>
      </div>
      
      {/* Dialog لتحديث حالة الحجز */}
      <Dialog open={showStatusDialog} onOpenChange={setShowStatusDialog}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>تفاصيل الحجز #{selectedBooking?.id}</DialogTitle>
            <DialogDescription>
              يمكنك تحديث حالة الحجز من هنا
            </DialogDescription>
          </DialogHeader>
          
          {selectedBooking && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">العميل:</span>
                  <p className="font-medium">{selectedBooking.customerName}</p>
                </div>
                <div>
                  <span className="text-gray-500">الخدمة:</span>
                  <p className="font-medium">{selectedBooking.serviceName}</p>
                </div>
                <div>
                  <span className="text-gray-500">التاريخ:</span>
                  <p className="font-medium">{formatDate(selectedBooking.startDate)}</p>
                </div>
                <div>
                  <span className="text-gray-500">المبلغ:</span>
                  <p className="font-medium">{toArabicNumber(Math.round(parseFloat(selectedBooking.totalPrice || '0')))} ر.س</p>
                </div>
              </div>
              
              <div>
                <label className="text-sm text-gray-500 mb-2 block">تحديث الحالة:</label>
                <div className="flex gap-2 flex-wrap">
                  {bookingStatuses.filter(s => s.id !== 'all').map((status) => (
                    <button
                      key={status.id}
                      onClick={() => setNewStatus(status.id)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                        newStatus === status.id 
                          ? 'bg-[#8B1538] text-white' 
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {status.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowStatusDialog(false)}>
              إلغاء
            </Button>
            <Button 
              onClick={handleUpdateStatus}
              disabled={updateStatusMutation.isPending || newStatus === selectedBooking?.status}
              className="bg-[#8B1538] hover:bg-[#6B0F2B]"
            >
              {updateStatusMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin ml-2" />
              ) : null}
              حفظ التغييرات
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
