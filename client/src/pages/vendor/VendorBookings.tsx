import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { 
  Search, Clock, CheckCircle2, XCircle,
  Phone, Check, X, Play, AlertCircle, Loader2, Calendar
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { useToast } from "@/contexts/ToastContext";
import { NasaqLayout, nasaqColors } from "@/components/nasaq";
import { NasaqCard } from "@/components/nasaq";

// حالات الحجز
const bookingStatuses = [
  { id: 'all', label: 'الكل', color: 'bg-slate-100 text-slate-700' },
  { id: 'pending', label: 'جديد', color: 'bg-amber-50 text-amber-700', icon: AlertCircle },
  { id: 'confirmed', label: 'مؤكد', color: 'bg-blue-50 text-blue-700', icon: Check },
  { id: 'in_progress', label: 'قيد التنفيذ', color: 'bg-violet-50 text-violet-700', icon: Play },
  { id: 'completed', label: 'مكتمل', color: 'bg-emerald-50 text-emerald-700', icon: CheckCircle2 },
  { id: 'cancelled', label: 'ملغي', color: 'bg-red-50 text-red-700', icon: XCircle },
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

// مكون بطاقة الحجز بهوية نسق
function BookingCard({ booking, onAccept, onReject, onUpdateStatus, isUpdating }: { 
  booking: any; 
  onAccept: () => void;
  onReject: () => void;
  onUpdateStatus: (status: string) => void;
  isUpdating: boolean;
}) {
  const status = bookingStatuses.find(s => s.id === booking.status);
  
  return (
    <NasaqCard padding="none" className="overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b border-slate-100">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h4 className="font-semibold text-sm" style={{ color: nasaqColors.text }}>
              {booking.serviceName}
            </h4>
            <p className="text-xs" style={{ color: nasaqColors.textMuted }}>
              #{toArabicNumber(booking.id)}
            </p>
          </div>
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${status?.color}`}>
            {status?.label}
          </span>
        </div>
        
        {/* معلومات العميل */}
        <div className="flex items-center gap-2 mt-2">
          <div 
            className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
            style={{ backgroundColor: '#e2e8f0', color: nasaqColors.primary }}
          >
            {booking.customerName?.charAt(0) || '؟'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate" style={{ color: nasaqColors.text }}>
              {booking.customerName}
            </p>
            {booking.customerPhone && (
              <div className="flex items-center gap-1 text-xs" style={{ color: nasaqColors.textMuted }}>
                <Phone className="w-3 h-3" />
                <span dir="ltr">{booking.customerPhone}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* التفاصيل */}
      <div className="p-3 bg-slate-50">
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <span style={{ color: nasaqColors.textMuted }}>التاريخ</span>
            <p className="font-medium" style={{ color: nasaqColors.text }}>{formatDate(booking.startDate)}</p>
          </div>
          <div>
            <span style={{ color: nasaqColors.textMuted }}>الوقت</span>
            <p className="font-medium" style={{ color: nasaqColors.text }}>{formatTime(booking.startDate)}</p>
          </div>
          <div>
            <span style={{ color: nasaqColors.textMuted }}>المبلغ</span>
            <p className="font-bold" style={{ color: nasaqColors.primary }}>
              {toArabicNumber(parseFloat(booking.totalPrice || '0'))} ر.س
            </p>
          </div>
          <div>
            <span style={{ color: nasaqColors.textMuted }}>حالة الدفع</span>
            <p className={`font-medium ${booking.paymentStatus === 'paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
              {booking.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}
            </p>
          </div>
        </div>

        {/* ملاحظات العميل */}
        {booking.notes && (
          <div className="mt-2 p-2 bg-white rounded-lg">
            <span className="text-xs" style={{ color: nasaqColors.textMuted }}>ملاحظات:</span>
            <p className="text-xs" style={{ color: nasaqColors.text }}>{booking.notes}</p>
          </div>
        )}
      </div>

      {/* الإجراءات */}
      <div className="p-3 border-t border-slate-100">
        {booking.status === 'pending' ? (
          <div className="flex gap-2">
            <Button 
              onClick={onAccept}
              disabled={isUpdating}
              size="sm"
              className="flex-1 rounded-lg text-xs"
              style={{ backgroundColor: nasaqColors.primary }}
            >
              {isUpdating ? <Loader2 className="w-3 h-3 animate-spin" /> : (
                <>
                  <Check className="w-3 h-3 ml-1" />
                  قبول
                </>
              )}
            </Button>
            <Button 
              onClick={onReject}
              disabled={isUpdating}
              variant="outline"
              size="sm"
              className="flex-1 border-red-200 text-red-600 hover:bg-red-50 rounded-lg text-xs"
            >
              <X className="w-3 h-3 ml-1" />
              رفض
            </Button>
          </div>
        ) : booking.status === 'confirmed' ? (
          <Button 
            onClick={() => onUpdateStatus('in_progress')}
            disabled={isUpdating}
            size="sm"
            className="w-full rounded-lg text-xs"
            style={{ backgroundColor: nasaqColors.primary }}
          >
            {isUpdating ? <Loader2 className="w-3 h-3 animate-spin" /> : (
              <>
                <Play className="w-3 h-3 ml-1" />
                بدء التنفيذ
              </>
            )}
          </Button>
        ) : booking.status === 'in_progress' ? (
          <Button 
            onClick={() => onUpdateStatus('completed')}
            disabled={isUpdating}
            size="sm"
            className="w-full rounded-lg text-xs"
            style={{ backgroundColor: nasaqColors.accent }}
          >
            {isUpdating ? <Loader2 className="w-3 h-3 animate-spin" /> : (
              <>
                <CheckCircle2 className="w-3 h-3 ml-1" />
                إتمام الحجز
              </>
            )}
          </Button>
        ) : (
          <Link href={`/vendor/bookings/${booking.id}`}>
            <Button variant="outline" size="sm" className="w-full rounded-lg text-xs">
              عرض التفاصيل
            </Button>
          </Link>
        )}
      </div>
    </NasaqCard>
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
    <NasaqLayout title="الحجوزات" showBackButton backUrl="/vendor">
      <div className="px-4 py-4" dir="rtl">
        {/* البحث */}
        <div className="relative mb-4">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: nasaqColors.textMuted }} />
          <Input
            placeholder="بحث برقم الحجز أو اسم العميل..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10 bg-white border-slate-200 rounded-lg text-sm"
          />
        </div>

        {/* فلاتر الحالة */}
        <div className="flex gap-2 overflow-x-auto pb-3 -mx-4 px-4 mb-4">
          {bookingStatuses.map((status) => (
            <button
              key={status.id}
              onClick={() => {
                setSelectedStatus(status.id);
                setCurrentPage(1);
              }}
              className={`
                px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all
                ${selectedStatus === status.id 
                  ? 'text-white' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}
              `}
              style={selectedStatus === status.id ? { backgroundColor: nasaqColors.primary } : {}}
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

        {/* إحصائيات سريعة */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          <div className="bg-amber-50 rounded-lg p-2 text-center">
            <div className="text-lg font-bold text-amber-600">{toArabicNumber(stats.pending)}</div>
            <div className="text-[10px] text-amber-700">جديد</div>
          </div>
          <div className="bg-blue-50 rounded-lg p-2 text-center">
            <div className="text-lg font-bold text-blue-600">{toArabicNumber(stats.confirmed)}</div>
            <div className="text-[10px] text-blue-700">مؤكد</div>
          </div>
          <div className="bg-violet-50 rounded-lg p-2 text-center">
            <div className="text-lg font-bold text-violet-600">{toArabicNumber(stats.in_progress)}</div>
            <div className="text-[10px] text-violet-700">قيد التنفيذ</div>
          </div>
          <div className="bg-emerald-50 rounded-lg p-2 text-center">
            <div className="text-lg font-bold text-emerald-600">{toArabicNumber(stats.completed)}</div>
            <div className="text-[10px] text-emerald-700">مكتمل</div>
          </div>
        </div>

        {/* قائمة الحجوزات */}
        <div className="space-y-3">
          {isLoading ? (
            Array(3).fill(0).map((_, i) => (
              <NasaqCard key={i} className="animate-pulse">
                <div className="h-4 bg-slate-200 rounded w-1/2 mb-2" />
                <div className="h-3 bg-slate-100 rounded w-1/3 mb-2" />
                <div className="h-8 bg-slate-100 rounded w-full" />
              </NasaqCard>
            ))
          ) : bookings.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="w-12 h-12 mx-auto mb-3" style={{ color: nasaqColors.textMuted }} />
              <p className="text-sm" style={{ color: nasaqColors.textMuted }}>لا توجد حجوزات</p>
              {selectedStatus !== 'all' && (
                <button 
                  onClick={() => setSelectedStatus('all')}
                  className="mt-2 text-sm"
                  style={{ color: nasaqColors.primary }}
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
                <div className="flex justify-center gap-2 mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => p - 1)}
                    className="rounded-lg text-xs"
                  >
                    السابق
                  </Button>
                  <span className="px-3 py-1 text-xs" style={{ color: nasaqColors.textMuted }}>
                    {toArabicNumber(currentPage)} / {toArabicNumber(bookingsData.pages)}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === bookingsData.pages}
                    onClick={() => setCurrentPage(p => p + 1)}
                    className="rounded-lg text-xs"
                  >
                    التالي
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </NasaqLayout>
  );
}
