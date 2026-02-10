import { ArrowLeft, Building2, Phone, Mail, MessageCircle, CheckCircle, Clock, Plus, DollarSign, Tag, ExternalLink, Star } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function EventVendors() {
  const [, setLocation] = useLocation();
  const { eventId: eventIdParam } = useParams<{ eventId: string }>();
  const eventId = eventIdParam ? parseInt(eventIdParam) : null;

  const { data: vendors, isLoading, refetch } = trpc.events.getEventVendors.useQuery(
    { eventId: eventId! },
    { enabled: !!eventId }
  );

  const removeVendorMutation = trpc.events.removeEventVendor.useMutation({
    onSuccess: () => {
      toast.success("تم إزالة المورد بنجاح");
      refetch();
    },
  });

  if (!eventId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 p-8" dir="rtl">
        <div className="max-w-7xl mx-auto">
          <Card className="p-6">
            <p className="text-center text-gray-600">لم يتم العثور على المناسبة</p>
          </Card>
        </div>
      </div>
    );
  }

  const totalCost = vendors?.reduce((sum: number, v: any) => sum + (v.estimatedCost || 0), 0) || 0;
  const confirmedCount = vendors?.filter((v: any) => v.status === 'confirmed').length || 0;
  const pendingCount = vendors?.filter((v: any) => v.status === 'pending').length || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 p-4 md:p-8" dir="rtl">
      <div className="max-w-7xl mx-auto">
        <Button variant="ghost" onClick={() => setLocation(`/mahfal/events/${eventId}`)} className="mb-4">
          <ArrowLeft className="w-4 h-4 ml-2" />
          العودة للمناسبة
        </Button>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--mahfal-primary)] to-amber-500 flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">مقدمو الخدمات</h1>
              <p className="text-gray-600">إدارة مقدمي الخدمات والحجوزات المرتبطة بالمناسبة</p>
            </div>
          </div>
          <Button onClick={() => setLocation("/souq")} className="bg-[var(--mahfal-primary)]">
            <Plus className="w-4 h-4 ml-2" />
            إضافة مقدم خدمة من السوق
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="p-4 text-center">
            <div className="text-3xl font-bold text-[var(--mahfal-primary)]">{vendors?.length || 0}</div>
            <div className="text-sm text-gray-600 mt-1">إجمالي مقدمي الخدمات</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-3xl font-bold text-green-600">{confirmedCount}</div>
            <div className="text-sm text-gray-600 mt-1">مؤكد</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-3xl font-bold text-yellow-600">{pendingCount}</div>
            <div className="text-sm text-gray-600 mt-1">قيد الانتظار</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-3xl font-bold text-[var(--mahfal-primary)]">{totalCost.toLocaleString()}</div>
            <div className="text-sm text-gray-600 mt-1">إجمالي التكلفة (ر.س)</div>
          </Card>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--mahfal-primary)]"></div>
          </div>
        ) : vendors && vendors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {vendors.map((vendor: any) => (
              <Card key={vendor.id} className="overflow-hidden hover:shadow-xl transition-shadow border-r-4" style={{ borderRightColor: vendor.status === 'confirmed' ? 'var(--color-text)' : '#eab308' }}>
                {/* Header */}
                <div className="p-5 pb-3">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[var(--mahfal-primary)] to-amber-500 flex items-center justify-center shadow-md">
                        <Building2 className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-gray-900">{vendor.vendorName}</h3>
                        {vendor.serviceName && vendor.serviceName !== vendor.vendorName && (
                          <p className="text-sm text-gray-500">{vendor.serviceName}</p>
                        )}
                        <Badge className="bg-amber-100 text-amber-700 text-xs mt-1">
                          <Tag className="w-3 h-3 ml-1" />
                          {vendor.category}
                        </Badge>
                      </div>
                    </div>
                    {vendor.status === 'confirmed' ? (
                      <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                        <CheckCircle className="w-3 h-3 ml-1" />
                        مؤكد
                      </Badge>
                    ) : (
                      <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">
                        <Clock className="w-3 h-3 ml-1" />
                        قيد التأكيد
                      </Badge>
                    )}
                  </div>

                  {/* Contact Info */}
                  <div className="bg-gray-50 rounded-lg p-3 space-y-2 mb-3">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">بيانات التواصل</p>
                    {vendor.contactPhone && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="w-4 h-4 text-[var(--mahfal-primary)] shrink-0" />
                        <a href={`tel:${vendor.contactPhone}`} className="text-gray-700 hover:text-[var(--mahfal-primary)] transition-colors" dir="ltr">{vendor.contactPhone}</a>
                      </div>
                    )}
                    {vendor.contactEmail && (
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="w-4 h-4 text-[var(--mahfal-primary)] shrink-0" />
                        <a href={`mailto:${vendor.contactEmail}`} className="text-gray-700 hover:text-[var(--mahfal-primary)] transition-colors">{vendor.contactEmail}</a>
                      </div>
                    )}
                    {vendor.contactWhatsapp && (
                      <div className="flex items-center gap-2 text-sm">
                        <MessageCircle className="w-4 h-4 text-green-600 shrink-0" />
                        <a href={`https://wa.me/${vendor.contactWhatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="text-gray-700 hover:text-green-600 transition-colors" dir="ltr">
                          {vendor.contactWhatsapp}
                        </a>
                      </div>
                    )}
                    {!vendor.contactPhone && !vendor.contactEmail && !vendor.contactWhatsapp && (
                      <p className="text-sm text-gray-400">لا توجد بيانات تواصل</p>
                    )}
                  </div>

                  {/* Cost */}
                  {vendor.estimatedCost > 0 && (
                    <div className="flex items-center gap-2 mb-3 bg-blue-50 rounded-lg p-3">
                      <DollarSign className="w-5 h-5 text-blue-600" />
                      <span className="text-sm text-gray-600">التكلفة:</span>
                      <span className="font-bold text-blue-700 text-lg">{vendor.estimatedCost.toLocaleString()} ر.س</span>
                    </div>
                  )}

                  {vendor.bookingId && (
                    <Badge variant="outline" className="text-[var(--mahfal-primary)] border-[var(--mahfal-primary)] mb-3">
                      <Star className="w-3 h-3 ml-1" />
                      محجوز عبر محفل
                    </Badge>
                  )}
                </div>

                {/* Actions */}
                <div className="border-t bg-gray-50/50 p-3 flex gap-2">
                  {vendor.facilityPageUrl && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setLocation(vendor.facilityPageUrl)}
                      className="flex-1 text-[var(--mahfal-primary)] border-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary)]/10"
                    >
                      <ExternalLink className="w-4 h-4 ml-1" />
                      صفحة المنشأة
                    </Button>
                  )}
                  {vendor.bookingId ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setLocation(`/mahfal/bookings`)}
                      className="flex-1"
                    >
                      عرض الحجز
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setLocation(`/souq`)}
                      className="flex-1"
                    >
                      البحث في السوق
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (confirm("هل تريد إزالة مقدم الخدمة هذا؟")) {
                        removeVendorMutation.mutate({ vendorId: vendor.id });
                      }
                    }}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    إزالة
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">لا يوجد مقدمو خدمات بعد</h3>
            <p className="text-gray-500 mb-4">ابدأ بإضافة مقدمي خدمات لمناسبتك من السوق</p>
            <Button onClick={() => setLocation("/souq")} className="bg-[var(--mahfal-primary)]">
              <Plus className="w-4 h-4 ml-2" />
              تصفح السوق
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
