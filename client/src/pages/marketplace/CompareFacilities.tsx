import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { 
  Star, MapPin, ArrowLeft, X, Plus, CheckCircle, XCircle, 
  Calendar, DollarSign, Users, Clock, Award, Share2, Building2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useToast } from "@/hooks/use-toast";

export default function CompareFacilities() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  
  // الحصول على IDs من URL
  const [facilityIds, setFacilityIds] = useState<number[]>([]);
  
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const idsParam = params.get("ids");
    if (idsParam) {
      const ids = idsParam.split(",").map(id => parseInt(id)).filter(id => !isNaN(id));
      setFacilityIds(ids.slice(0, 3)); // حد أقصى 3 منشآت
    }
  }, []);

  // جلب بيانات المنشآت
  const facilities = facilityIds.map(id => 
    trpc.facilities.getById.useQuery({ facilityId: id }, { enabled: !!id })
  );

  const isLoading = facilities.some(f => f.isLoading);
  const facilitiesData = facilities.map(f => f.data).filter(Boolean);

  const handleRemoveFacility = (id: number) => {
    const newIds = facilityIds.filter(fid => fid !== id);
    setFacilityIds(newIds);
    
    // تحديث URL
    const params = new URLSearchParams();
    if (newIds.length > 0) {
      params.set("ids", newIds.join(","));
      window.history.replaceState({}, "", `${window.location.pathname}?${params}`);
    } else {
      navigate("/marketplace");
    }
  };

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({
        title: "مقارنة المنشآت",
        text: "قارن بين هذه المنشآت",
        url: url,
      });
    } else {
      navigator.clipboard.writeText(url);
      toast({
        title: "تم النسخ",
        description: "تم نسخ رابط المقارنة للحافظة",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">جاري تحميل المقارنة...</p>
        </div>
      </div>
    );
  }

  if (facilitiesData.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">لا توجد منشآت للمقارنة</h2>
          <p className="text-gray-600 mb-6">اختر منشآتين على الأقل للمقارنة بينهما</p>
          <Link href="/marketplace">
            <Button className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white">
              <ArrowLeft className="w-4 h-4 ml-2" />
              العودة للسوق
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50" dir="rtl">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-purple-100 shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/marketplace")}
                className="text-purple-600 hover:bg-purple-50"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">مقارنة المنشآت</h1>
                <p className="text-sm text-gray-600">قارن بين {facilitiesData.length} منشآت</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={handleShare}
                className="border-2 border-purple-200 text-purple-600 hover:bg-purple-50"
              >
                <Share2 className="w-5 h-5" />
              </Button>
              {facilitiesData.length < 3 && (
                <Link href="/marketplace">
                  <Button 
                    variant="outline"
                    className="border-2 border-purple-200 text-purple-600 hover:bg-purple-50"
                  >
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة منشأة
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* جدول المقارنة */}
      <div className="container mx-auto px-6 py-12">
        <div className="bg-white rounded-2xl shadow-lg border-2 border-purple-100 overflow-hidden">
          {/* Mobile View */}
          <div className="lg:hidden">
            {facilitiesData.map((facility: any, index) => (
              <div key={facility.id} className="p-6 border-b border-gray-100 last:border-0">
                <div className="relative mb-4">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveFacility(facility.id)}
                    className="absolute top-0 left-0 z-10 bg-white/90 hover:bg-red-50 text-red-600"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                  <div className="aspect-video rounded-xl overflow-hidden bg-gradient-to-br from-purple-100 to-violet-100">
                    {facility.images?.[0] ? (
                      <img
                        src={facility.images[0]}
                        alt={facility.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Building2 className="w-12 h-12 text-purple-300" />
                      </div>
                    )}
                  </div>
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-2">{facility.name}</h3>
                
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">التقييم</span>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-bold">{facility.rating || "5.0"}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">الموقع</span>
                    <span className="font-medium">{facility.city || "الرياض"}</span>
                  </div>
                  
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">السعة</span>
                    <span className="font-medium">{facility.capacity || "500"} شخص</span>
                  </div>
                  
                  <div className="flex items-center justify-between py-2">
                    <span className="text-gray-600">السعر</span>
                    <span className="font-bold text-purple-600">{(facility as any).price || "500"} ريال/يوم</span>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <Link href={`/facility/${facility.id}`}>
                    <Button 
                      variant="outline"
                      className="w-full border-2 border-purple-200 text-purple-600 hover:bg-purple-50"
                    >
                      عرض التفاصيل
                    </Button>
                  </Link>
                  <Link href={`/booking/new?facilityId=${facility.id}`}>
                    <Button 
                      className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white"
                    >
                      <Calendar className="w-4 h-4 ml-2" />
                      احجز الآن
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop View */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-purple-50 to-violet-50">
                  <th className="p-6 text-right text-gray-700 font-bold sticky right-0 bg-gradient-to-r from-purple-50 to-violet-50 z-10">
                    المعيار
                  </th>
                  {facilitiesData.map((facility: any) => (
                    <th key={facility.id} className="p-6 min-w-[300px]">
                      <div className="relative">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveFacility(facility.id)}
                          className="absolute -top-2 -left-2 z-10 bg-white hover:bg-red-50 text-red-600 shadow-lg"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                        <div className="aspect-video rounded-xl overflow-hidden bg-gradient-to-br from-purple-100 to-violet-100 mb-4">
                          {facility.images?.[0] ? (
                            <img
                              src={facility.images[0]}
                              alt={facility.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Building2 className="w-12 h-12 text-purple-300" />
                            </div>
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">{facility.name}</h3>
                        {facility.isVerified && (
                          <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white">
                            <Award className="w-3 h-3 ml-1" />
                            مميز
                          </Badge>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* التقييم */}
                <tr className="border-b border-gray-100">
                  <td className="p-6 font-medium text-gray-700 sticky right-0 bg-white z-10">
                    <div className="flex items-center gap-2">
                      <Star className="w-5 h-5 text-purple-600" />
                      التقييم
                    </div>
                  </td>
                  {facilitiesData.map((facility: any) => (
                    <td key={facility.id} className="p-6 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                        <span className="text-xl font-bold text-gray-900">{facility.rating || "5.0"}</span>
                        <span className="text-sm text-gray-500">({facility.totalReviews || "0"})</span>
                      </div>
                    </td>
                  ))}
                </tr>

                {/* الموقع */}
                <tr className="border-b border-gray-100 bg-purple-50/30">
                  <td className="p-6 font-medium text-gray-700 sticky right-0 bg-purple-50/30 z-10">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-purple-600" />
                      الموقع
                    </div>
                  </td>
                  {facilitiesData.map((facility: any) => (
                    <td key={facility.id} className="p-6 text-center">
                      <span className="text-gray-900">{facility.city || "الرياض"}</span>
                    </td>
                  ))}
                </tr>

                {/* السعة */}
                <tr className="border-b border-gray-100">
                  <td className="p-6 font-medium text-gray-700 sticky right-0 bg-white z-10">
                    <div className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-purple-600" />
                      السعة
                    </div>
                  </td>
                  {facilitiesData.map((facility: any) => (
                    <td key={facility.id} className="p-6 text-center">
                      <span className="text-gray-900 font-medium">{facility.capacity || "500"} شخص</span>
                    </td>
                  ))}
                </tr>

                {/* السعر */}
                <tr className="border-b border-gray-100 bg-purple-50/30">
                  <td className="p-6 font-medium text-gray-700 sticky right-0 bg-purple-50/30 z-10">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-purple-600" />
                      السعر
                    </div>
                  </td>
                  {facilitiesData.map((facility: any) => (
                    <td key={facility.id} className="p-6 text-center">
                      <div className="text-2xl font-bold text-purple-600">
                        {(facility as any).price || "500"} ريال
                      </div>
                      <div className="text-sm text-gray-500">لليوم الواحد</div>
                    </td>
                  ))}
                </tr>

                {/* مواقف السيارات */}
                <tr className="border-b border-gray-100">
                  <td className="p-6 font-medium text-gray-700 sticky right-0 bg-white z-10">
                    مواقف سيارات
                  </td>
                  {facilitiesData.map((facility: any) => (
                    <td key={facility.id} className="p-6 text-center">
                      <CheckCircle className="w-6 h-6 text-green-500 mx-auto" />
                    </td>
                  ))}
                </tr>

                {/* تكييف */}
                <tr className="border-b border-gray-100 bg-purple-50/30">
                  <td className="p-6 font-medium text-gray-700 sticky right-0 bg-purple-50/30 z-10">
                    تكييف مركزي
                  </td>
                  {facilitiesData.map((facility: any) => (
                    <td key={facility.id} className="p-6 text-center">
                      <CheckCircle className="w-6 h-6 text-green-500 mx-auto" />
                    </td>
                  ))}
                </tr>

                {/* واي فاي */}
                <tr className="border-b border-gray-100">
                  <td className="p-6 font-medium text-gray-700 sticky right-0 bg-white z-10">
                    واي فاي مجاني
                  </td>
                  {facilitiesData.map((facility: any) => (
                    <td key={facility.id} className="p-6 text-center">
                      <CheckCircle className="w-6 h-6 text-green-500 mx-auto" />
                    </td>
                  ))}
                </tr>

                {/* مطبخ */}
                <tr className="border-b border-gray-100 bg-purple-50/30">
                  <td className="p-6 font-medium text-gray-700 sticky right-0 bg-purple-50/30 z-10">
                    مطبخ مجهز
                  </td>
                  {facilitiesData.map((facility: any, index) => (
                    <td key={facility.id} className="p-6 text-center">
                      {index === 0 ? (
                        <CheckCircle className="w-6 h-6 text-green-500 mx-auto" />
                      ) : (
                        <XCircle className="w-6 h-6 text-gray-300 mx-auto" />
                      )}
                    </td>
                  ))}
                </tr>

                {/* الأزرار */}
                <tr>
                  <td className="p-6 sticky right-0 bg-white z-10"></td>
                  {facilitiesData.map((facility: any) => (
                    <td key={facility.id} className="p-6">
                      <div className="space-y-3">
                        <Link href={`/facility/${facility.id}`}>
                          <Button 
                            variant="outline"
                            className="w-full border-2 border-purple-200 text-purple-600 hover:bg-purple-50"
                          >
                            عرض التفاصيل
                          </Button>
                        </Link>
                        <Link href={`/booking/new?facilityId=${facility.id}`}>
                          <Button 
                            className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white"
                          >
                            <Calendar className="w-4 h-4 ml-2" />
                            احجز الآن
                          </Button>
                        </Link>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* CTA للعودة */}
        <div className="text-center mt-12">
          <Link href="/marketplace">
            <Button 
              size="lg"
              variant="outline"
              className="border-2 border-purple-200 text-purple-600 hover:bg-purple-50"
            >
              <ArrowLeft className="w-5 h-5 ml-2" />
              العودة للسوق
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
