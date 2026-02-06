import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { 
  LayoutDashboard, Users, Building2, Calendar, 
  CreditCard, BarChart3, Settings, Search,
  Menu, X, LogOut, Eye, CheckCircle2, XCircle,
  Clock, AlertCircle, Download, Loader2, Filter,
  ChevronLeft, ChevronRight, Package, Ban, RotateCcw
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

// القائمة الجانبية
const sidebarItems = [
  { path: "/admin/dashboard", icon: LayoutDashboard, label: "الرئيسية" },
  { path: "/admin/users-management", icon: Users, label: "المستخدمين" },
  { path: "/admin/facilities", icon: Building2, label: "المنشآت" },
  { path: "/admin/all-bookings", icon: Calendar, label: "الحجوزات" },
  { path: "/admin/payments", icon: CreditCard, label: "المدفوعات" },
  { path: "/admin/plans", icon: Package, label: "الباقات" },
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
              <div className="w-10 h-10 rounded-xl bg-[var(--mahfal-primary)] flex items-center justify-center">
                <span className="text-white font-bold">ن</span>
              </div>
              <div>
                <h1 className="text-white font-bold">نسق</h1>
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
  { id: 'all', label: 'الكل', color: 'bg-gray-100 text-gray-700', icon: null },
  { id: 'pending', label: 'معلق', color: 'bg-amber-100 text-amber-700', icon: Clock },
  { id: 'confirmed', label: 'مؤكد', color: 'bg-blue-100 text-blue-700', icon: CheckCircle2 },
  { id: 'completed', label: 'مكتمل', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  { id: 'cancelled', label: 'ملغي', color: 'bg-red-100 text-red-700', icon: Ban },
];

export default function AdminAllBookings() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [newStatus, setNewStatus] = useState<string>("");
  
  const pageSize = 10;
  
  // جلب جميع الحجوزات
  const { data: bookingsData, isLoading, refetch } = trpc.admin.getAllBookings.useQuery({ page: 1, limit: 100 });
  const bookings = bookingsData?.bookings || [];
  
  // mutation لتحديث حالة الحجز
  const updateStatusMutation = trpc.admin.updateBookingStatus.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث حالة الحجز بنجاح");
      refetch();
      setShowStatusDialog(false);
    },
    onError: (error) => {
      toast.error(error.message || "فشل تحديث حالة الحجز");
    },
  });

  const filteredBookings = useMemo(() => {
    if (!bookings || bookings.length === 0) return [];
    
    let filtered = bookings.filter((b: any) => {
      const matchesSearch = 
        b.id?.toString().includes(searchQuery) ||
        b.user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.service?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.organization?.name?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = selectedStatus === 'all' || b.status === selectedStatus;
      
      return matchesSearch && matchesStatus;
    });
    
    return filtered;
  }, [bookings, searchQuery, selectedStatus]);

  const paginatedBookings = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredBookings.slice(startIndex, startIndex + pageSize);
  }, [filteredBookings, currentPage]);

  const totalPages = Math.ceil(filteredBookings.length / pageSize);

  const stats = useMemo(() => {
    if (!bookings) return { total: 0, pending: 0, confirmed: 0, completed: 0, cancelled: 0 };
    
    return {
      total: bookings.length,
      pending: bookings.filter((b: any) => b.status === 'pending').length,
      confirmed: bookings.filter((b: any) => b.status === 'confirmed').length,
      completed: bookings.filter((b: any) => b.status === 'completed').length,
      cancelled: bookings.filter((b: any) => b.status === 'cancelled').length,
    };
  }, [bookings]);

  const getStatusStyle = (status: string) => {
    const s = bookingStatuses.find(opt => opt.id === status);
    return s?.color || 'bg-gray-100 text-gray-700';
  };

  const getStatusLabel = (status: string) => {
    const s = bookingStatuses.find(opt => opt.id === status);
    return s?.label || status;
  };
  
  const formatDate = (date: Date | string | null) => {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('ar-SA', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric'
    });
  };

  const formatDateTime = (date: Date | string | null) => {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('ar-SA', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  const handleUpdateStatus = () => {
    if (!selectedBooking || !newStatus) return;
    
    updateStatusMutation.mutate({
      bookingId: selectedBooking.id,
      status: newStatus as any,
    });
  };

  const handleViewDetails = (booking: any) => {
    setSelectedBooking(booking);
    setShowDetailsDialog(true);
  };

  const handleChangeStatus = (booking: any) => {
    setSelectedBooking(booking);
    setNewStatus(booking.status);
    setShowStatusDialog(true);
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
                  <p className="text-sm text-gray-500">جميع الحجوزات في النظام</p>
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
              <div className="text-2xl font-bold text-[#1A1A1A]">
                {isLoading ? '...' : toArabicNumber(stats.total)}
              </div>
              <div className="text-sm text-gray-500">إجمالي الحجوزات</div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-amber-600">
                {isLoading ? '...' : toArabicNumber(stats.pending)}
              </div>
              <div className="text-sm text-gray-500">معلق</div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-blue-600">
                {isLoading ? '...' : toArabicNumber(stats.confirmed)}
              </div>
              <div className="text-sm text-gray-500">مؤكد</div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-green-600">
                {isLoading ? '...' : toArabicNumber(stats.completed)}
              </div>
              <div className="text-sm text-gray-500">مكتمل</div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-red-600">
                {isLoading ? '...' : toArabicNumber(stats.cancelled)}
              </div>
              <div className="text-sm text-gray-500">ملغي</div>
            </div>
          </div>

          {/* البحث والفلترة */}
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex flex-col md:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="ابحث عن حجز (رقم الحجز، اسم العميل، الخدمة، المنشأة)..."
                  className="pr-10 rounded-xl"
                />
              </div>
              <div className="flex items-center gap-2 w-full md:w-auto">
                <Filter className="w-5 h-5 text-gray-400" />
                <Select value={selectedStatus} onValueChange={(value) => {
                  setSelectedStatus(value);
                  setCurrentPage(1);
                }}>
                  <SelectTrigger className="w-full md:w-[180px] rounded-xl">
                    <SelectValue placeholder="الحالة" />
                  </SelectTrigger>
                  <SelectContent>
                    {bookingStatuses.map((status) => (
                      <SelectItem key={status.id} value={status.id}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* جدول الحجوزات */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[var(--mahfal-primary)]" />
              </div>
            ) : paginatedBookings.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500">لا توجد نتائج</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">رقم الحجز</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">العميل</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">المنشأة</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الخدمة</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">التاريخ</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الحالة</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {paginatedBookings.map((booking: any) => (
                        <tr key={booking.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div className="font-mono font-medium text-gray-900">
                              #{toArabicNumber(booking.id)}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <div className="font-medium text-gray-900">{booking.user?.name || 'بدون اسم'}</div>
                              <div className="text-sm text-gray-500">{booking.user?.phone || '-'}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700">
                            {booking.organization?.name || '-'}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700">
                            {booking.service?.name || '-'}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700">
                            {formatDate(booking.startDate)}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(booking.status)}`}>
                              {getStatusLabel(booking.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleViewDetails(booking)}
                                className="rounded-lg"
                                title="عرض التفاصيل"
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleChangeStatus(booking)}
                                className="rounded-lg text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                title="تغيير الحالة"
                              >
                                <RotateCcw className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between px-6 py-4 border-t">
                    <div className="text-sm text-gray-500">
                      عرض {toArabicNumber((currentPage - 1) * pageSize + 1)} - {toArabicNumber(Math.min(currentPage * pageSize, filteredBookings.length))} من {toArabicNumber(filteredBookings.length)}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="rounded-lg"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          let pageNum;
                          if (totalPages <= 5) {
                            pageNum = i + 1;
                          } else if (currentPage <= 3) {
                            pageNum = i + 1;
                          } else if (currentPage >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                          } else {
                            pageNum = currentPage - 2 + i;
                          }
                          
                          return (
                            <Button
                              key={pageNum}
                              variant={currentPage === pageNum ? "default" : "outline"}
                              size="sm"
                              onClick={() => setCurrentPage(pageNum)}
                              className={`rounded-lg w-10 ${currentPage === pageNum ? 'bg-[var(--mahfal-primary)] hover:bg-[#6B0F2B]' : ''}`}
                            >
                              {toArabicNumber(pageNum)}
                            </Button>
                          );
                        })}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="rounded-lg"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {/* Dialog: تفاصيل الحجز */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>تفاصيل الحجز</DialogTitle>
          </DialogHeader>
          
          {selectedBooking && (
            <div className="space-y-4 py-4">
              <div className="pb-4 border-b">
                <div className="text-lg font-bold text-gray-900">
                  حجز رقم #{toArabicNumber(selectedBooking.id)}
                </div>
                <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(selectedBooking.status)}`}>
                  {getStatusLabel(selectedBooking.status)}
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <Label className="text-xs text-gray-500">العميل</Label>
                  <p className="font-medium">{selectedBooking.user?.name || 'بدون اسم'}</p>
                  <p className="text-sm text-gray-500">{selectedBooking.user?.phone || '-'}</p>
                </div>

                <div>
                  <Label className="text-xs text-gray-500">المنشأة</Label>
                  <p className="font-medium">{selectedBooking.organization?.name || '-'}</p>
                </div>

                <div>
                  <Label className="text-xs text-gray-500">الخدمة</Label>
                  <p className="font-medium">{selectedBooking.service?.name || '-'}</p>
                </div>

                <div>
                  <Label className="text-xs text-gray-500">تاريخ البدء</Label>
                  <p className="font-medium">{formatDateTime(selectedBooking.startDate)}</p>
                </div>

                <div>
                  <Label className="text-xs text-gray-500">تاريخ الانتهاء</Label>
                  <p className="font-medium">{formatDateTime(selectedBooking.endDate)}</p>
                </div>

                {selectedBooking.notes && (
                  <div>
                    <Label className="text-xs text-gray-500">ملاحظات</Label>
                    <p className="font-medium text-sm">{selectedBooking.notes}</p>
                  </div>
                )}

                <div>
                  <Label className="text-xs text-gray-500">تاريخ الإنشاء</Label>
                  <p className="font-medium">{formatDateTime(selectedBooking.createdAt)}</p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetailsDialog(false)}>إغلاق</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: تغيير الحالة */}
      <Dialog open={showStatusDialog} onOpenChange={setShowStatusDialog}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>تغيير حالة الحجز</DialogTitle>
            <DialogDescription>اختر الحالة الجديدة للحجز</DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <Label>الحالة الجديدة</Label>
            <Select value={newStatus} onValueChange={setNewStatus}>
              <SelectTrigger className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">معلق</SelectItem>
                <SelectItem value="confirmed">مؤكد</SelectItem>
                <SelectItem value="completed">مكتمل</SelectItem>
                <SelectItem value="cancelled">ملغي</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowStatusDialog(false)}>إلغاء</Button>
            <Button
              onClick={handleUpdateStatus}
              disabled={updateStatusMutation.isPending || !newStatus}
              className="bg-[var(--mahfal-primary)] hover:bg-[#6B0F2B]"
            >
              {updateStatusMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "حفظ"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
