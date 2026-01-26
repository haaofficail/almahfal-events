import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  Search, Filter, Clock, CheckCircle2, XCircle,
  ArrowLeft, Phone, ChevronDown, Check, X,
  Play, AlertCircle, Loader2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { useToast } from "@/contexts/ToastContext";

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

// حالات الحجز
const bookingStatuses = [
  { id: 'all', label: 'الكل', color: 'bg-gray-100 text-gray-700' },
  { id: 'pending', label: 'جديد', color: 'bg-amber-100 text-amber-700', icon: AlertCircle },
  { id: 'confirmed', label: 'مؤكد', color: 'bg-blue-100 text-blue-700', icon: Check },
  { id: 'in_progress', label: 'قيد التنفيذ', color: 'bg-purple-100 text-purple-700', icon: Play },
  { id: 'completed', label: 'مكتمل', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  { id: 'cancelled', label: 'ملغي', color: 'bg-red-100 text-red-700', icon: XCircle },
];

// تنسيق التاريخ
function formatDate(dateValue: any) {
  if (!dateValue) return '';
  const date = new Date(typeof dateValue === 'number' ? dateValue : dateValue);
  return date.toLocaleDateString('ar-SA', { day: 'numeric', month: 'long', year: 'numeric' });
}

function formatTime(dateValue: any) {
  if (!dateValue) return '';
  const date = new Date(typeof dateValue === 'number' ? dateValue : dateValue);
  return date.toLocaleTimeString('ar-SA', { hour: 'numeric', minute: '2-digit', hour12: true });
}

// مكون بطاقة الحجز
function BookingCard({ booking, onAccept, onReject, onUpdateStatus, isUpdating }: { 
  booking: any; 
  onAccept: () => void;
  onReject: () => void;
  onUpdateStatus: (status: string) => void;
  isUpdating: boolean;
}) {
  const status = bookingStatuses.find(s => s.id === booking.status);
  
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h4 className="font-bold text-[#1A1A1A]">{booking.serviceName}</h4>
            <p className="text-sm text-gray-500">#{toArabicNumber(booking.id)}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${status?.color}`}>
            {status?.label}
          </span>
        </div>
        
        {/* معلومات العميل */}
        <div className="flex items-center gap-3 mt-3">
          <div className="w-10 h-10 rounded-full bg-[#8B1538]/10 flex items-center justify-center">
            <span className="text-[#8B1538] font-bold">{booking.customerName?.charAt(0) || '؟'}</span>
          </div>
          <div className="flex-1">
            <p className="font-medium text-[#1A1A1A]">{booking.customerName}</p>
            {booking.customerPhone && (
              <div className="flex items-center gap-1 text-sm text-gray-500">
                <Phone className="w-3 h-3" />
                <span dir="ltr">{booking.customerPhone}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* التفاصيل */}
      <div className="p-4 bg-gray-50">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">التاريخ</span>
            <p className="font-medium text-[#1A1A1A]">{formatDate(booking.startDate)}</p>
          </div>
          <div>
            <span className="text-gray-500">الوقت</span>
            <p className="font-medium text-[#1A1A1A]">{formatTime(booking.startDate)}</p>
          </div>
          <div>
            <span className="text-gray-500">المبلغ</span>
            <p className="font-bold text-[#8B1538]">{toArabicNumber(parseFloat(booking.totalPrice || '0'))} ر.س</p>
          </div>
          <div>
            <span className="text-gray-500">حالة الدفع</span>
            <p className={`font-medium ${booking.paymentStatus === 'paid' ? 'text-green-600' : 'text-amber-600'}`}>
              {booking.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}
            </p>
          </div>
        </div>

        {/* ملاحظات العميل */}
        {booking.notes && (
          <div className="mt-3 p-3 bg-white rounded-lg">
            <span className="text-xs text-gray-500">ملاحظات العميل:</span>
            <p className="text-sm text-[#1A1A1A]">{booking.notes}</p>
          </div>
        )}
      </div>

      {/* الإجراءات */}
      <div className="p-4 border-t border-gray-100">
        {booking.status === 'pending' ? (
          <div className="flex gap-3">
            <Button 
              onClick={onAccept}
              disabled={isUpdating}
              className="flex-1 bg-green-600 hover:bg-green-700 rounded-xl"
            >
              {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                <>
                  <Check className="w-4 h-4 ml-1" />
                  قبول
                </>
              )}
            </Button>
            <Button 
              onClick={onReject}
              disabled={isUpdating}
              variant="outline"
              className="flex-1 border-red-200 text-red-600 hover:bg-red-50 rounded-xl"
            >
              <X className="w-4 h-4 ml-1" />
              رفض
            </Button>
          </div>
        ) : booking.status === 'confirmed' ? (
          <Button 
            onClick={() => onUpdateStatus('in_progress')}
            disabled={isUpdating}
            className="w-full bg-purple-600 hover:bg-purple-700 rounded-xl"
          >
            {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : (
              <>
                <Play className="w-4 h-4 ml-1" />
                بدء التنفيذ
              </>
            )}
          </Button>
        ) : booking.status === 'in_progress' ? (
          <Button 
            onClick={() => onUpdateStatus('completed')}
            disabled={isUpdating}
            className="w-full bg-green-600 hover:bg-green-700 rounded-xl"
          >
            {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : (
              <>
                <CheckCircle2 className="w-4 h-4 ml-1" />
                إتمام الحجز
              </>
            )}
          </Button>
        ) : (
          <Link href={`/vendor/bookings/${booking.id}`}>
            <Button variant="outline" className="w-full rounded-xl">
              عرض التفاصيل
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}

export default function VendorBookings() {
  const toast = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  
  const utils = trpc.useUtils();
  
  // جلب الحجوزات من قاعدة البيانات
  const { data: bookingsData, isLoading } = trpc.vendor.getBookings.useQuery({
    status: selectedStatus as any,
    search: searchQuery || undefined,
    limit: 20,
    page: currentPage
  });

  // mutation لتحديث حالة الحجز
  const updateStatusMutation = trpc.vendor.updateBookingStatus.useMutation({
    onSuccess: () => {
      utils.vendor.getBookings.invalidate();
      utils.vendor.getStats.invalidate();
      toast.success("تم التحديث", "تم تحديث حالة الحجز بنجاح");
      setUpdatingId(null);
    },
    onError: (error) => {
      toast.error("خطأ", error.message || "حدث خطأ أثناء تحديث الحجز");
      setUpdatingId(null);
    }
  });

  const handleAccept = (id: number) => {
    setUpdatingId(id);
    updateStatusMutation.mutate({ bookingId: id, status: 'confirmed' });
  };

  const handleReject = (id: number) => {
    setUpdatingId(id);
    updateStatusMutation.mutate({ bookingId: id, status: 'cancelled' });
  };

  const handleUpdateStatus = (id: number, status: string) => {
    setUpdatingId(id);
    updateStatusMutation.mutate({ bookingId: id, status: status as any });
  };

  const bookings = bookingsData?.bookings || [];
  // حساب الإحصائيات من البيانات
  const allBookings = bookingsData?.bookings || [];
  const stats = {
    pending: allBookings.filter((b: any) => b.status === 'pending').length,
    confirmed: allBookings.filter((b: any) => b.status === 'confirmed').length,
    in_progress: allBookings.filter((b: any) => b.status === 'in_progress').length,
    completed: allBookings.filter((b: any) => b.status === 'completed').length,
    cancelled: allBookings.filter((b: any) => b.status === 'cancelled').length,
    total: bookingsData?.total || 0
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
      {/* Header */}
      <header className="bg-white sticky top-0 z-40 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/vendor">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
              </div>
            </Link>
            <h1 className="text-xl font-bold text-[#1A1A1A]">الحجوزات</h1>
          </div>
          
          {/* البحث */}
          <div className="relative mb-4">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="بحث برقم الحجز أو اسم العميل..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 bg-gray-50 border-0 rounded-xl"
            />
          </div>

          {/* فلاتر الحالة */}
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-5 px-5">
            {bookingStatuses.map((status) => (
              <button
                key={status.id}
                onClick={() => {
                  setSelectedStatus(status.id);
                  setCurrentPage(1);
                }}
                className={`
                  px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all
                  ${selectedStatus === status.id 
                    ? 'bg-[#8B1538] text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}
                `}
              >
                {status.label}
                {status.id !== 'all' && (
                  <span className="mr-1">
                    ({toArabicNumber((stats as any)[status.id] || 0)})
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="px-5 py-6">
        {/* إحصائيات سريعة */}
        <div className="grid grid-cols-4 gap-2 mb-6">
          <div className="bg-amber-50 rounded-xl p-3 text-center">
            <div className="text-xl font-bold text-amber-600">{toArabicNumber(stats.pending)}</div>
            <div className="text-xs text-amber-700">جديد</div>
          </div>
          <div className="bg-blue-50 rounded-xl p-3 text-center">
            <div className="text-xl font-bold text-blue-600">{toArabicNumber(stats.confirmed)}</div>
            <div className="text-xs text-blue-700">مؤكد</div>
          </div>
          <div className="bg-purple-50 rounded-xl p-3 text-center">
            <div className="text-xl font-bold text-purple-600">{toArabicNumber(stats.in_progress)}</div>
            <div className="text-xs text-purple-700">قيد التنفيذ</div>
          </div>
          <div className="bg-green-50 rounded-xl p-3 text-center">
            <div className="text-xl font-bold text-green-600">{toArabicNumber(stats.completed)}</div>
            <div className="text-xs text-green-700">مكتمل</div>
          </div>
        </div>

        {/* قائمة الحجوزات */}
        <div className="space-y-4">
          {isLoading ? (
            // Skeleton loading
            Array(3).fill(0).map((_, i) => (
              <div key={i} className="bg-white rounded-xl p-4 shadow-sm animate-pulse">
                <div className="h-5 bg-gray-200 rounded w-1/2 mb-3" />
                <div className="h-4 bg-gray-100 rounded w-1/3 mb-2" />
                <div className="h-10 bg-gray-100 rounded w-full" />
              </div>
            ))
          ) : bookings.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">لا توجد حجوزات</p>
              {selectedStatus !== 'all' && (
                <button 
                  onClick={() => setSelectedStatus('all')}
                  className="mt-2 text-[#8B1538] text-sm"
                >
                  عرض جميع الحجوزات
                </button>
              )}
            </div>
          ) : (
            <>
              {bookings.map((booking: any) => (
                <BookingCard 
                  key={booking.id} 
                  booking={booking}
                  onAccept={() => handleAccept(booking.id)}
                  onReject={() => handleReject(booking.id)}
                  onUpdateStatus={(status) => handleUpdateStatus(booking.id, status)}
                  isUpdating={updatingId === booking.id}
                />
              ))}
              
              {/* Pagination */}
              {bookingsData && bookingsData.pages > 1 && (
                <div className="flex justify-center gap-2 mt-6">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => p - 1)}
                  >
                    السابق
                  </Button>
                  <span className="px-4 py-2 text-sm">
                    {toArabicNumber(currentPage)} / {toArabicNumber(bookingsData.pages)}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === bookingsData.pages}
                    onClick={() => setCurrentPage(p => p + 1)}
                  >
                    التالي
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* التنقل السفلي */}
      <BottomNav />
    </div>
  );
}
