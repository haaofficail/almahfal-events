/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * نَسق - صفحة إدارة العروض للموردين
 * Nasaq Vendor Offers Management - Professional Purple Design
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/contexts/ToastContext";
import { 
  Plus, Edit2, Trash2, Eye, TrendingUp, Package, 
  DollarSign, Calendar, Users, ArrowLeft, Sparkles,
  CheckCircle2, XCircle, AlertCircle
} from "lucide-react";
import { Link } from "wouter";

export default function ManageOffers() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<any>(null);
  const [selectedFacilityId, setSelectedFacilityId] = useState<number | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    serviceId: 0,
    facilityId: 0,
    title: "",
    description: "",
    originalPrice: "",
    offerPrice: "",
    discountPercentage: 0,
    minGuests: 0,
    maxGuests: 0,
    durationHours: 0,
    saleType: "outside_mahfal" as "inside_mahfal" | "outside_mahfal",
    isActive: true,
  });

  // Fetch user facilities
  const { data: facilities } = trpc.facilities.getMyFacilities.useQuery(undefined, {
    enabled: !!user,
  });

  // Fetch offers for selected facility
  const { data: offers, refetch: refetchOffers } = trpc.serviceOffers.getFacilityOffers.useQuery(
    { facilityId: selectedFacilityId! },
    { enabled: !!selectedFacilityId }
  );

  // Fetch services for selected facility
  const { data: services } = trpc.services.list.useQuery(
    { facilityId: selectedFacilityId! },
    { enabled: !!selectedFacilityId }
  );

  // Mutations
  const createOffer = trpc.serviceOffers.createOffer.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تم إنشاء العرض بنجاح" });
      setIsAddDialogOpen(false);
      refetchOffers();
      resetForm();
    },
    onError: (error) => {
      showToast({ type: "error", title: "خطأ", message: error.message });
    },
  });

  const updateOffer = trpc.serviceOffers.updateOffer.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تم تحديث العرض بنجاح" });
      setIsEditDialogOpen(false);
      refetchOffers();
      setEditingOffer(null);
    },
    onError: (error) => {
      showToast({ type: "error", title: "خطأ", message: error.message });
    },
  });

  const deleteOffer = trpc.serviceOffers.deleteOffer.useMutation({
    onSuccess: () => {
      showToast({ type: "success", title: "تم", message: "تم حذف العرض بنجاح" });
      refetchOffers();
    },
    onError: (error) => {
      showToast({ type: "error", title: "خطأ", message: error.message });
    },
  });

  const resetForm = () => {
    setFormData({
      serviceId: 0,
      facilityId: selectedFacilityId || 0,
      title: "",
      description: "",
      originalPrice: "",
      offerPrice: "",
      discountPercentage: 0,
      minGuests: 0,
      maxGuests: 0,
      durationHours: 0,
      saleType: "outside_mahfal",
      isActive: true,
    });
  };

  const handleCreateOffer = () => {
    if (!formData.title || !formData.offerPrice || !formData.serviceId) {
      showToast({ type: "error", title: "خطأ", message: "يرجى ملء جميع الحقول المطلوبة" });
      return;
    }

    createOffer.mutate({
      ...formData,
      facilityId: selectedFacilityId!,
    });
  };

  const handleUpdateOffer = () => {
    if (!editingOffer) return;

    updateOffer.mutate({
      offerId: editingOffer.id,
      facilityId: selectedFacilityId!,
      title: formData.title,
      description: formData.description,
      originalPrice: formData.originalPrice,
      offerPrice: formData.offerPrice,
      discountPercentage: formData.discountPercentage,
      minGuests: formData.minGuests,
      maxGuests: formData.maxGuests,
      durationHours: formData.durationHours,
      saleType: formData.saleType,
      isActive: formData.isActive,
    });
  };

  const handleEditOffer = (offer: any) => {
    setEditingOffer(offer);
    setFormData({
      serviceId: offer.serviceId,
      facilityId: offer.facilityId,
      title: offer.title,
      description: offer.description || "",
      originalPrice: offer.originalPrice || "",
      offerPrice: offer.offerPrice,
      discountPercentage: offer.discountPercentage || 0,
      minGuests: offer.minGuests || 0,
      maxGuests: offer.maxGuests || 0,
      durationHours: offer.durationHours || 0,
      saleType: offer.saleType || "outside_mahfal",
      isActive: offer.isActive,
    });
    setIsEditDialogOpen(true);
  };

  const handleDeleteOffer = (offerId: number) => {
    if (confirm("هل أنت متأكد من حذف هذا العرض؟")) {
      deleteOffer.mutate({ offerId, facilityId: selectedFacilityId! });
    }
  };

  // Calculate stats
  const totalViews = offers?.reduce((sum, offer) => sum + (offer.viewsCount || 0), 0) || 0;
  const activeOffers = offers?.filter(o => o.isActive).length || 0;

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 flex items-center justify-center" dir="rtl">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-6">
            <p className="text-center text-gray-600 mb-4">يرجى تسجيل الدخول لإدارة العروض</p>
            <Button asChild className="w-full bg-purple-600 hover:bg-purple-700">
              <a href="/api/oauth/login">تسجيل الدخول</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (user.role !== "provider") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 flex items-center justify-center" dir="rtl">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="pt-6">
            <p className="text-center text-gray-600">هذه الصفحة متاحة فقط لمقدمي الخدمات</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-purple-900/80 border-b border-purple-700/50">
        <div className="container mx-auto px-5 py-4">
          <div className="flex items-center justify-between">
            <Link href="/nasaq">
              <Button variant="ghost" className="text-white hover:text-purple-200">
                <ArrowLeft className="w-5 h-5 ml-2" />
                رجوع
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <Sparkles className="w-8 h-8 text-purple-300" />
              <h1 className="text-2xl font-bold text-white">إدارة العروض</h1>
            </div>
            <div className="w-20" />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-5 py-8">
        {/* Facility Selector */}
        <Card className="mb-6 bg-white/95 backdrop-blur-sm border-purple-200">
          <CardHeader>
            <CardTitle className="text-purple-900">اختر المنشأة</CardTitle>
          </CardHeader>
          <CardContent>
            <Select
              value={selectedFacilityId?.toString() || ""}
              onValueChange={(value) => setSelectedFacilityId(parseInt(value))}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="اختر المنشأة" />
              </SelectTrigger>
              <SelectContent>
                {facilities?.owned?.map((facility: any) => (
                  <SelectItem key={facility.id} value={facility.id.toString()}>
                    {facility.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {selectedFacilityId && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card className="bg-gradient-to-br from-purple-500 to-purple-600 border-0 text-white">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm opacity-90 mb-1">إجمالي العروض</p>
                      <p className="text-3xl font-bold">{offers?.length || 0}</p>
                    </div>
                    <Package className="w-12 h-12 opacity-80" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-indigo-500 to-indigo-600 border-0 text-white">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm opacity-90 mb-1">العروض النشطة</p>
                      <p className="text-3xl font-bold">{activeOffers}</p>
                    </div>
                    <CheckCircle2 className="w-12 h-12 opacity-80" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-pink-500 to-pink-600 border-0 text-white">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm opacity-90 mb-1">إجمالي المشاهدات</p>
                      <p className="text-3xl font-bold">{totalViews}</p>
                    </div>
                    <Eye className="w-12 h-12 opacity-80" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-teal-500 to-teal-600 border-0 text-white">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm opacity-90 mb-1">إجمالي المشاهدات</p>
                      <p className="text-3xl font-bold">{totalViews}</p>
                    </div>
                    <TrendingUp className="w-12 h-12 opacity-80" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Add Button */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">العروض الحالية</h2>
              <Button
                onClick={() => {
                  resetForm();
                  setIsAddDialogOpen(true);
                }}
                className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white"
              >
                <Plus className="w-5 h-5 ml-2" />
                إضافة عرض جديد
              </Button>
            </div>

            {/* Offers List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {offers?.map((offer) => (
                <Card key={offer.id} className="bg-white/95 backdrop-blur-sm border-purple-200 hover:shadow-xl transition-all">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg text-purple-900 mb-2">{offer.title}</CardTitle>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant={offer.isActive ? "default" : "secondary"} className={offer.isActive ? "bg-green-500" : "bg-gray-400"}>
                            {offer.isActive ? "نشط" : "غير نشط"}
                          </Badge>
                          <Badge 
                            variant="outline" 
                            className={offer.saleType === "inside_mahfal" ? "border-purple-500 text-purple-700" : "border-blue-500 text-blue-700"}
                          >
                            {offer.saleType === "inside_mahfal" ? "داخل محفل" : "خارج محفل"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">السعر</span>
                        <div className="flex items-center gap-2">
                          {offer.originalPrice && (
                            <span className="text-sm text-gray-400 line-through">{offer.originalPrice} ر.س</span>
                          )}
                          <span className="text-lg font-bold text-purple-600">{offer.offerPrice} ر.س</span>
                        </div>
                      </div>

                      {offer.discountPercentage && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">الخصم</span>
                          <span className="text-sm font-bold text-green-600">{offer.discountPercentage}%</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">المشاهدات</span>
                        <div className="flex items-center gap-1 text-sm text-gray-700">
                          <Eye className="w-4 h-4" />
                          {offer.viewsCount || 0}
                        </div>
                      </div>

                      {(offer.minGuests || offer.maxGuests) && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">عدد الضيوف</span>
                          <div className="flex items-center gap-1 text-sm text-gray-700">
                            <Users className="w-4 h-4" />
                            {offer.minGuests || 0} - {offer.maxGuests || "∞"}
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2 pt-3 border-t border-gray-200">
                        <Button
                          onClick={() => handleEditOffer(offer)}
                          variant="outline"
                          size="sm"
                          className="flex-1 border-purple-300 text-purple-700 hover:bg-purple-50"
                        >
                          <Edit2 className="w-4 h-4 ml-2" />
                          تعديل
                        </Button>
                        <Button
                          onClick={() => handleDeleteOffer(offer.id)}
                          variant="outline"
                          size="sm"
                          className="flex-1 border-red-300 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4 ml-2" />
                          حذف
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {(!offers || offers.length === 0) && (
                <div className="col-span-full">
                  <Card className="bg-white/95 backdrop-blur-sm border-purple-200">
                    <CardContent className="py-12 text-center">
                      <Package className="w-16 h-16 text-purple-300 mx-auto mb-4" />
                      <p className="text-gray-600 mb-4">لا توجد عروض حالياً</p>
                      <Button
                        onClick={() => {
                          resetForm();
                          setIsAddDialogOpen(true);
                        }}
                        className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600"
                      >
                        <Plus className="w-5 h-5 ml-2" />
                        إضافة أول عرض
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Add/Edit Dialog */}
      <Dialog open={isAddDialogOpen || isEditDialogOpen} onOpenChange={(open) => {
        if (!open) {
          setIsAddDialogOpen(false);
          setIsEditDialogOpen(false);
          setEditingOffer(null);
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-purple-900">
              {isEditDialogOpen ? "تعديل العرض" : "إضافة عرض جديد"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Service Selection */}
            <div>
              <Label htmlFor="serviceId">الخدمة *</Label>
              <Select
                value={formData.serviceId.toString()}
                onValueChange={(value) => setFormData({ ...formData, serviceId: parseInt(value) })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر الخدمة" />
                </SelectTrigger>
                <SelectContent>
                  {services?.map((service: any) => (
                    <SelectItem key={service.id} value={service.id.toString()}>
                      {service.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Title */}
            <div>
              <Label htmlFor="title">عنوان العرض *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="مثال: عرض خاص لحفلات الزفاف"
              />
            </div>

            {/* Description */}
            <div>
              <Label htmlFor="description">الوصف</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="وصف تفصيلي للعرض..."
                rows={3}
              />
            </div>

            {/* Prices */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="originalPrice">السعر الأصلي</Label>
                <Input
                  id="originalPrice"
                  value={formData.originalPrice}
                  onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                  placeholder="5000"
                />
              </div>
              <div>
                <Label htmlFor="offerPrice">سعر العرض *</Label>
                <Input
                  id="offerPrice"
                  value={formData.offerPrice}
                  onChange={(e) => setFormData({ ...formData, offerPrice: e.target.value })}
                  placeholder="4000"
                />
              </div>
            </div>

            {/* Discount */}
            <div>
              <Label htmlFor="discountPercentage">نسبة الخصم (%)</Label>
              <Input
                id="discountPercentage"
                type="number"
                value={formData.discountPercentage}
                onChange={(e) => setFormData({ ...formData, discountPercentage: parseInt(e.target.value) || 0 })}
                placeholder="20"
              />
            </div>

            {/* Guests */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="minGuests">الحد الأدنى للضيوف</Label>
                <Input
                  id="minGuests"
                  type="number"
                  value={formData.minGuests}
                  onChange={(e) => setFormData({ ...formData, minGuests: parseInt(e.target.value) || 0 })}
                  placeholder="50"
                />
              </div>
              <div>
                <Label htmlFor="maxGuests">الحد الأقصى للضيوف</Label>
                <Input
                  id="maxGuests"
                  type="number"
                  value={formData.maxGuests}
                  onChange={(e) => setFormData({ ...formData, maxGuests: parseInt(e.target.value) || 0 })}
                  placeholder="200"
                />
              </div>
            </div>

            {/* Duration */}
            <div>
              <Label htmlFor="durationHours">المدة (ساعات)</Label>
              <Input
                id="durationHours"
                type="number"
                value={formData.durationHours}
                onChange={(e) => setFormData({ ...formData, durationHours: parseInt(e.target.value) || 0 })}
                placeholder="4"
              />
            </div>

            {/* Sale Type */}
            <div>
              <Label htmlFor="saleType">نوع البيع *</Label>
              <Select
                value={formData.saleType}
                onValueChange={(value: "inside_mahfal" | "outside_mahfal") => setFormData({ ...formData, saleType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="inside_mahfal">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-purple-600" />
                      <span>داخل محفل (يتحول لمهمة)</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="outside_mahfal">
                    <div className="flex items-center gap-2">
                      <XCircle className="w-4 h-4 text-blue-600" />
                      <span>خارج محفل (ينتهي في السوق)</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500 mt-1">
                {formData.saleType === "inside_mahfal" 
                  ? "عند الحجز، سيتم إنشاء مهمة تلقائياً في مناسبة العميل"
                  : "عند الحجز، سينتهي الأمر في السوق فقط بدون إنشاء مهمة"}
              </p>
            </div>

            {/* Active Status */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="w-4 h-4 text-purple-600 rounded"
              />
              <Label htmlFor="isActive" className="cursor-pointer">نشط</Label>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setIsAddDialogOpen(false);
                setIsEditDialogOpen(false);
                setEditingOffer(null);
              }}
            >
              إلغاء
            </Button>
            <Button
              onClick={isEditDialogOpen ? handleUpdateOffer : handleCreateOffer}
              disabled={createOffer.isPending || updateOffer.isPending}
              className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600"
            >
              {(createOffer.isPending || updateOffer.isPending) ? "جاري الحفظ..." : isEditDialogOpen ? "تحديث" : "إضافة"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
