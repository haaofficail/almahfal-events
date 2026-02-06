import { ArrowLeft, Building2, Phone, Mail, MapPin, Star, CheckCircle, Plus } from "lucide-react";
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

  // جلب الموردين المرتبطين بالمناسبة
  const { data: vendors, isLoading } = trpc.events.getEventVendors.useQuery(
    { eventId: eventId! },
    { enabled: !!eventId }
  );

  const removeVendorMutation = trpc.events.removeEventVendor.useMutation({
    onSuccess: () => {
      toast.success("تم إزالة المورد بنجاح");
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 p-8" dir="rtl">
      <div className="max-w-7xl mx-auto">
        <Button variant="ghost" onClick={() => setLocation("/mahfal/events")} className="mb-4">
          <ArrowLeft className="w-4 h-4 ml-2" />
          العودة للمناسبات
        </Button>

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-[var(--mahfal-primary)]">موردو المناسبة</h1>
          <Button onClick={() => setLocation("/souq")} className="bg-[var(--mahfal-primary)]">
            <Plus className="w-4 h-4 ml-2" />
            إضافة مورد
          </Button>
        </div>

        {isLoading ? (
          <Card className="p-6">
            <p className="text-center text-gray-600">جاري التحميل...</p>
          </Card>
        ) : vendors && vendors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vendors.map((vendor: any) => (
              <Card key={vendor.id} className="p-6 hover:shadow-xl transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--mahfal-primary)] to-amber-500 flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{vendor.name}</h3>
                      {vendor.category && (
                        <Badge className="bg-amber-100 text-amber-700 text-xs">
                          {vendor.category}
                        </Badge>
                      )}
                    </div>
                  </div>
                  {vendor.isConfirmed && (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  )}
                </div>

                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  {vendor.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-[var(--mahfal-primary)]" />
                      <span dir="ltr">{vendor.phone}</span>
                    </div>
                  )}
                  {vendor.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-[var(--mahfal-primary)]" />
                      <span>{vendor.email}</span>
                    </div>
                  )}
                  {vendor.city && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[var(--mahfal-primary)]" />
                      <span>{vendor.city}</span>
                    </div>
                  )}
                  {vendor.rating && (
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                      <span>{vendor.rating.toFixed(1)}</span>
                    </div>
                  )}
                </div>

                {vendor.serviceType && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600">
                      <span className="font-semibold">الخدمة:</span> {vendor.serviceType}
                    </p>
                  </div>
                )}

                {vendor.price && (
                  <div className="mb-4">
                    <p className="text-lg font-bold text-[var(--mahfal-primary)]">
                      {vendor.price.toLocaleString()} ريال
                    </p>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setLocation(`/souq/facilities/${vendor.facilityId}`)}
                    className="flex-1"
                  >
                    عرض التفاصيل
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeVendorMutation.mutate({ vendorId: vendor.id })}
                    className="text-red-600 hover:text-red-700"
                  >
                    إزالة
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">لا يوجد موردون بعد</h3>
            <p className="text-gray-600 mb-4">
              ابدأ بإضافة موردين لمناسبتك من السوق
            </p>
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
