import { useState } from "react";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { 
  Gift, Search, Filter, CheckCircle, XCircle, Clock,
  Eye, Package, Percent, Building2, User, Calendar,
  Loader2, AlertTriangle, TrendingUp, MoreVertical,
  ChevronLeft, ChevronRight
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// مكون شارة الحالة
function StatusBadge({ status }: { status: string }) {
  const statusConfig: Record<string, { label: string; className: string; icon: any }> = {
    pending: { 
      label: "قيد المراجعة", 
      className: "bg-amber-100 text-amber-700",
      icon: Clock
    },
    approved: { 
      label: "موافق عليه", 
      className: "bg-green-100 text-green-700",
      icon: CheckCircle
    },
    rejected: { 
      label: "مرفوض", 
      className: "bg-red-100 text-red-700",
      icon: XCircle
    },
  };
  
  const config = statusConfig[status] || statusConfig.pending;
  const Icon = config.icon;
  
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${config.className}`}>
      <Icon className="w-3.5 h-3.5" />
      {config.label}
    </span>
  );
}

// مكون بطاقة الإحصائيات
function StatCard({ title, value, icon: Icon, color }: { 
  title: string; 
  value: number; 
  icon: any; 
  color: string;
}) {
  const colorClasses: Record<string, string> = {
    blue: "bg-blue-100 text-blue-600",
    amber: "bg-amber-100 text-amber-600",
    green: "bg-green-100 text-green-600",
    red: "bg-red-100 text-red-600",
  };
  
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg ${colorClasses[color]} flex items-center justify-center`}>
          <Icon className="w-5 h-5" />
        </div>
        <TrendingUp className="w-4 h-4 text-gray-400" />
      </div>
      <p className="text-2xl font-bold text-[#1A1A1A]">{toArabicNumber(value)}</p>
      <span className="text-sm text-gray-500">{title}</span>
    </div>
  );
}

// مكون صف العرض في الجدول
function OfferRow({ offer, onApprove, onReject, onView }: { 
  offer: any; 
  onApprove: () => void;
  onReject: () => void;
  onView: () => void;
}) {
  const validUntil = new Date(offer.validUntil);
  const isExpired = validUntil < new Date();
  
  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
      <td className="py-4 px-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[var(--mahfal-primary)]/10 to-[var(--mahfal-primary)]/5 flex items-center justify-center overflow-hidden">
            {offer.imageUrl ? (
              <img src={offer.imageUrl} alt={offer.title} className="w-full h-full object-cover" />
            ) : (
              <Gift className="w-6 h-6 text-[var(--mahfal-primary)]/50" />
            )}
          </div>
          <div>
            <h4 className="font-medium text-[#1A1A1A] line-clamp-1">{offer.title}</h4>
            <p className="text-xs text-gray-500 line-clamp-1">{offer.description || 'بدون وصف'}</p>
          </div>
        </div>
      </td>
      <td className="py-4 px-4">
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-[#1A1A1A]">{offer.facilityName || '-'}</span>
        </div>
      </td>
      <td className="py-4 px-4">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-[#1A1A1A]">{offer.vendorName || '-'}</span>
        </div>
      </td>
      <td className="py-4 px-4">
        <div className="flex items-center gap-2">
          {offer.discountPercent && (
            <span className="bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)] px-2 py-0.5 rounded-full text-xs font-bold">
              {toArabicNumber(offer.discountPercent)}%
            </span>
          )}
          <div className="text-sm">
            <span className="font-bold text-[var(--mahfal-primary)]">
              {toArabicNumber(parseFloat(offer.discountedPrice || 0))} ر.س
            </span>
            {offer.originalPrice && (
              <span className="text-gray-400 line-through mr-2 text-xs">
                {toArabicNumber(parseFloat(offer.originalPrice))}
              </span>
            )}
          </div>
        </div>
      </td>
      <td className="py-4 px-4">
        <div className={`text-sm ${isExpired ? 'text-red-600' : 'text-gray-600'}`}>
          {isExpired ? 'منتهي' : validUntil.toLocaleDateString('ar-SA')}
        </div>
      </td>
      <td className="py-4 px-4">
        <StatusBadge status={offer.status || 'pending'} />
      </td>
      <td className="py-4 px-4">
        <div className="flex items-center gap-2">
          {offer.status === 'pending' && (
            <>
              <Button 
                size="sm" 
                variant="outline"
                onClick={onApprove}
                className="text-[#7c1d47] border-[#7c1d47] hover:bg-[#f8e8ef]"
              >
                <CheckCircle className="w-4 h-4" />
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={onReject}
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                <XCircle className="w-4 h-4" />
              </Button>
            </>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onView}>
                <Eye className="w-4 h-4 ml-2" />
                عرض التفاصيل
              </DropdownMenuItem>
              {offer.status !== 'approved' && (
                <DropdownMenuItem onClick={onApprove} className="text-[#7c1d47]">
                  <CheckCircle className="w-4 h-4 ml-2" />
                  موافقة
                </DropdownMenuItem>
              )}
              {offer.status !== 'rejected' && (
                <DropdownMenuItem onClick={onReject} className="text-red-600">
                  <XCircle className="w-4 h-4 ml-2" />
                  رفض
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </td>
    </tr>
  );
}

export default function AdminOffers() {
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [selectedOffer, setSelectedOffer] = useState<any>(null);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [offerToReject, setOfferToReject] = useState<any>(null);
  
  const limit = 20;
  
  // جلب العروض
  const { data: offersData, isLoading, refetch } = trpc.offers.adminList.useQuery({
    status: filter === 'all' ? undefined : filter,
    search: search || undefined,
    limit,
    offset: page * limit,
  });
  
  // Mutations
  const approveOffer = trpc.offers.approve.useMutation({
    onSuccess: () => {
      toast.success('تم الموافقة على العرض بنجاح');
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ');
    }
  });
  
  const rejectOffer = trpc.offers.reject.useMutation({
    onSuccess: () => {
      toast.success('تم رفض العرض');
      setShowRejectDialog(false);
      setOfferToReject(null);
      setRejectionReason('');
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ');
    }
  });
  
  const handleApprove = (offerId: number) => {
    if (confirm('هل أنت متأكد من الموافقة على هذا العرض؟')) {
      approveOffer.mutate({ id: offerId });
    }
  };
  
  const handleRejectClick = (offer: any) => {
    setOfferToReject(offer);
    setShowRejectDialog(true);
  };
  
  const handleRejectConfirm = () => {
    if (!rejectionReason.trim()) {
      toast.error('يرجى إدخال سبب الرفض');
      return;
    }
    rejectOffer.mutate({ id: offerToReject.id, reason: rejectionReason });
  };
  
  const stats = offersData?.stats || { total: 0, pending: 0, approved: 0, rejected: 0 };
  const offers = offersData?.offers || [];
  const hasMore = offersData?.hasMore || false;

  return (
    <DashboardLayout>
      <div className="p-6" dir="rtl">
        {/* العنوان */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1A1A1A] flex items-center gap-2">
            <Gift className="w-7 h-7 text-[var(--mahfal-primary)]" />
            إدارة العروض
          </h1>
          <p className="text-gray-500 mt-1">مراجعة وإدارة عروض مقدمي الخدمات</p>
        </div>
        
        {/* الإحصائيات */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <StatCard title="إجمالي العروض" value={stats.total} icon={Package} color="blue" />
          <StatCard title="قيد المراجعة" value={stats.pending} icon={Clock} color="amber" />
          <StatCard title="موافق عليها" value={stats.approved} icon={CheckCircle} color="green" />
          <StatCard title="مرفوضة" value={stats.rejected} icon={XCircle} color="red" />
        </div>
        
        {/* شريط البحث والفلاتر */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="ابحث عن عرض..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
                className="pr-10"
              />
            </div>
            
            <div className="flex gap-2">
              {[
                { key: 'all', label: 'الكل' },
                { key: 'pending', label: 'قيد المراجعة' },
                { key: 'approved', label: 'موافق عليها' },
                { key: 'rejected', label: 'مرفوضة' },
              ].map((item) => (
                <Button
                  key={item.key}
                  variant={filter === item.key ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => {
                    setFilter(item.key as any);
                    setPage(0);
                  }}
                  className={filter === item.key ? 'bg-[var(--mahfal-primary)] hover:bg-[#6B0F2B]' : ''}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
        
        {/* جدول العروض */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-[var(--mahfal-primary)]" />
            </div>
          ) : offers.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">العرض</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">المنشأة</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">المورد</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">السعر</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">الصلاحية</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">الحالة</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {offers.map((offer: any) => (
                      <OfferRow
                        key={offer.id}
                        offer={offer}
                        onApprove={() => handleApprove(offer.id)}
                        onReject={() => handleRejectClick(offer)}
                        onView={() => setSelectedOffer(offer)}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* التصفح */}
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                <div className="text-sm text-gray-500">
                  عرض {toArabicNumber(page * limit + 1)} - {toArabicNumber(Math.min((page + 1) * limit, stats.total))} من {toArabicNumber(stats.total)}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.max(0, p - 1))}
                    disabled={page === 0}
                  >
                    <ChevronRight className="w-4 h-4" />
                    السابق
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => p + 1)}
                    disabled={!hasMore}
                  >
                    التالي
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <Gift className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 font-medium">لا توجد عروض</p>
              <p className="text-sm text-gray-400 mt-1">
                {filter !== 'all' ? 'لا توجد عروض في هذه الفئة' : 'لم يتم إنشاء أي عروض بعد'}
              </p>
            </div>
          )}
        </div>
        
        {/* نافذة تفاصيل العرض */}
        <Dialog open={!!selectedOffer} onOpenChange={() => setSelectedOffer(null)}>
          <DialogContent className="sm:max-w-lg" dir="rtl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Gift className="w-5 h-5 text-[var(--mahfal-primary)]" />
                تفاصيل العرض
              </DialogTitle>
            </DialogHeader>
            
            {selectedOffer && (
              <div className="space-y-4 py-4">
                {selectedOffer.imageUrl && (
                  <div className="h-40 rounded-lg overflow-hidden">
                    <img src={selectedOffer.imageUrl} alt={selectedOffer.title} className="w-full h-full object-cover" />
                  </div>
                )}
                
                <div>
                  <h3 className="font-bold text-lg text-[#1A1A1A]">{selectedOffer.title}</h3>
                  <p className="text-gray-500 mt-1">{selectedOffer.description || 'بدون وصف'}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <span className="text-xs text-gray-500">المنشأة</span>
                    <p className="font-medium text-[#1A1A1A]">{selectedOffer.facilityName || '-'}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <span className="text-xs text-gray-500">المورد</span>
                    <p className="font-medium text-[#1A1A1A]">{selectedOffer.vendorName || '-'}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <span className="text-xs text-gray-500">السعر الأصلي</span>
                    <p className="font-bold text-gray-400 line-through">
                      {selectedOffer.originalPrice ? `${toArabicNumber(parseFloat(selectedOffer.originalPrice))} ر.س` : '-'}
                    </p>
                  </div>
                  <div className="bg-[var(--mahfal-primary)]/10 rounded-lg p-3 text-center">
                    <span className="text-xs text-[var(--mahfal-primary)]">السعر بعد الخصم</span>
                    <p className="font-bold text-[var(--mahfal-primary)]">
                      {toArabicNumber(parseFloat(selectedOffer.discountedPrice || 0))} ر.س
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <span className="text-xs text-gray-500">نسبة الخصم</span>
                    <p className="font-bold text-[#1A1A1A]">
                      {selectedOffer.discountPercent ? `${toArabicNumber(selectedOffer.discountPercent)}%` : '-'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">الحالة:</span>
                  <StatusBadge status={selectedOffer.status || 'pending'} />
                </div>
                
                {selectedOffer.terms && (
                  <div className="bg-gray-50 rounded-lg p-3">
                    <span className="text-xs text-gray-500">الشروط والأحكام</span>
                    <p className="text-sm text-[#1A1A1A] mt-1">{selectedOffer.terms}</p>
                  </div>
                )}
              </div>
            )}
            
            <DialogFooter>
              {selectedOffer?.status === 'pending' && (
                <>
                  <Button 
                    variant="outline" 
                    onClick={() => handleRejectClick(selectedOffer)}
                    className="text-red-600 border-red-200 hover:bg-red-50"
                  >
                    <XCircle className="w-4 h-4 ml-2" />
                    رفض
                  </Button>
                  <Button 
                    onClick={() => {
                      handleApprove(selectedOffer.id);
                      setSelectedOffer(null);
                    }}
                    className="bg-[#7c1d47] hover:bg-[#5c1535]"
                  >
                    <CheckCircle className="w-4 h-4 ml-2" />
                    موافقة
                  </Button>
                </>
              )}
              <Button variant="outline" onClick={() => setSelectedOffer(null)}>
                إغلاق
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        
        {/* نافذة الرفض */}
        <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
          <DialogContent className="sm:max-w-md" dir="rtl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="w-5 h-5" />
                رفض العرض
              </DialogTitle>
              <DialogDescription>
                يرجى إدخال سبب الرفض ليتم إرساله للمورد
              </DialogDescription>
            </DialogHeader>
            
            <div className="py-4">
              <Label>سبب الرفض *</Label>
              <Textarea
                placeholder="اكتب سبب رفض العرض..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={4}
                className="mt-2"
              />
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
                إلغاء
              </Button>
              <Button 
                onClick={handleRejectConfirm}
                disabled={rejectOffer.isPending}
                className="bg-red-600 hover:bg-red-700"
              >
                {rejectOffer.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin ml-2" />
                ) : null}
                تأكيد الرفض
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
