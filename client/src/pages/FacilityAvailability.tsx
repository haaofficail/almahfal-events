import { useState } from "react";
import { Link, useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Calendar, Plus, Trash2, Loader2, Clock } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

const DAYS_OF_WEEK = [
  { value: "0", label: "الأحد" },
  { value: "1", label: "الاثنين" },
  { value: "2", label: "الثلاثاء" },
  { value: "3", label: "الأربعاء" },
  { value: "4", label: "الخميس" },
  { value: "5", label: "الجمعة" },
  { value: "6", label: "السبت" },
];

export default function FacilityAvailability() {
  const params = useParams();
  const facilityId = parseInt(params.id || "0");
  const { showToast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newAvailability, setNewAvailability] = useState({
    dayOfWeek: "",
    startTime: "09:00",
    endTime: "17:00",
    maxBookings: 1,
    isAvailable: true,
  });

  // Get facility details
  const { data: facility } = trpc.facilities.getById.useQuery({ facilityId });
  
  // Get availability
  const { data: availability, isLoading, refetch } = trpc.facilities.getAvailability.useQuery({ facilityId });

  const setAvailability = trpc.facilities.setAvailability.useMutation({
    onSuccess: () => {
      showToast({ title: "تم إضافة التوفر بنجاح", type: "success" });
      setIsAddDialogOpen(false);
      setNewAvailability({
        dayOfWeek: "",
        startTime: "09:00",
        endTime: "17:00",
        maxBookings: 1,
        isAvailable: true,
      });
      refetch();
    },
    onError: (error: any) => {
      showToast({ title: "حدث خطأ: " + error.message, type: "error" });
    },
  });

  const deleteAvailability = trpc.facilities.deleteAvailability.useMutation({
    onSuccess: () => {
      showToast({ title: "تم حذف التوفر بنجاح", type: "success" });
      refetch();
    },
    onError: (error: any) => {
      showToast({ title: "حدث خطأ: " + error.message, type: "error" });
    },
  });

  const handleAddAvailability = () => {
    if (!newAvailability.dayOfWeek) {
      showToast({ title: "يرجى اختيار اليوم", type: "error" });
      return;
    }
    setAvailability.mutate({
      facilityId,
      dayOfWeek: parseInt(newAvailability.dayOfWeek),
      startTime: newAvailability.startTime,
      endTime: newAvailability.endTime,
      maxBookings: newAvailability.maxBookings,
      isAvailable: newAvailability.isAvailable,
    });
  };

  const handleDeleteAvailability = (availabilityId: number) => {
    if (confirm("هل أنت متأكد من حذف هذا التوفر؟")) {
      deleteAvailability.mutate({ availabilityId });
    }
  };

  const getDayName = (dayOfWeek: number | null) => {
    if (dayOfWeek === null) return "تاريخ محدد";
    return DAYS_OF_WEEK.find(d => d.value === dayOfWeek.toString())?.label || "";
  };

  // Group availability by day
  const groupedAvailability = availability?.reduce((acc: any, item: any) => {
    const day = item.dayOfWeek !== null ? item.dayOfWeek : "specific";
    if (!acc[day]) acc[day] = [];
    acc[day].push(item);
    return acc;
  }, {}) || {};

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-[#7F011A] text-white py-6">
        <div className="container">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href={`/facility/${facilityId}/dashboard`}>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">إدارة التوفر</h1>
                <p className="text-white/80">{facility?.name}</p>
              </div>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-white text-[#7F011A] hover:bg-white/90">
                  <Plus className="h-4 w-4 ml-2" />
                  إضافة وقت عمل
                </Button>
              </DialogTrigger>
              <DialogContent dir="rtl" className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>إضافة وقت عمل</DialogTitle>
                  <DialogDescription>
                    حدد أوقات العمل المتاحة للحجز
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>اليوم *</Label>
                    <Select
                      value={newAvailability.dayOfWeek}
                      onValueChange={(value) => setNewAvailability({ ...newAvailability, dayOfWeek: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="اختر اليوم..." />
                      </SelectTrigger>
                      <SelectContent>
                        {DAYS_OF_WEEK.map((day) => (
                          <SelectItem key={day.value} value={day.value}>
                            {day.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>وقت البداية</Label>
                      <Input
                        type="time"
                        value={newAvailability.startTime}
                        onChange={(e) => setNewAvailability({ ...newAvailability, startTime: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>وقت النهاية</Label>
                      <Input
                        type="time"
                        value={newAvailability.endTime}
                        onChange={(e) => setNewAvailability({ ...newAvailability, endTime: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>الحد الأقصى للحجوزات</Label>
                    <Input
                      type="number"
                      min="1"
                      value={newAvailability.maxBookings}
                      onChange={(e) => setNewAvailability({ ...newAvailability, maxBookings: parseInt(e.target.value) || 1 })}
                    />
                    <p className="text-sm text-gray-500">
                      عدد الحجوزات المسموح بها في نفس الوقت
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      id="isAvailable"
                      checked={newAvailability.isAvailable}
                      onCheckedChange={(checked) => setNewAvailability({ ...newAvailability, isAvailable: checked })}
                    />
                    <Label htmlFor="isAvailable">متاح للحجز</Label>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={handleAddAvailability}
                    className="flex-1 bg-[#7F011A] hover:bg-[#5a0112]"
                    disabled={setAvailability.isPending}
                  >
                    {setAvailability.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "إضافة"
                    )}
                  </Button>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    إلغاء
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <main className="container py-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              جدول التوفر
            </CardTitle>
            <CardDescription>
              حدد أوقات العمل المتاحة للحجز في كل يوم
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-[#7F011A]" />
              </div>
            ) : Object.keys(groupedAvailability).length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">لا توجد أوقات عمل محددة</p>
                <p className="text-sm text-gray-500">ابدأ بإضافة أوقات العمل المتاحة</p>
              </div>
            ) : (
              <div className="space-y-6">
                {DAYS_OF_WEEK.map((day) => {
                  const dayAvailability = groupedAvailability[parseInt(day.value)] || [];
                  return (
                    <div key={day.value} className="border-b pb-4 last:border-0">
                      <h3 className="font-semibold text-lg mb-3">{day.label}</h3>
                      {dayAvailability.length === 0 ? (
                        <p className="text-gray-500 text-sm">غير محدد</p>
                      ) : (
                        <div className="space-y-2">
                          {dayAvailability.map((item: any) => (
                            <div
                              key={item.id}
                              className={`flex items-center justify-between p-3 rounded-lg ${
                                item.isAvailable ? "bg-green-50" : "bg-gray-100"
                              }`}
                            >
                              <div className="flex items-center gap-4">
                                <Clock className={`h-5 w-5 ${item.isAvailable ? "text-green-600" : "text-gray-400"}`} />
                                <span className="font-medium">
                                  {item.startTime} - {item.endTime}
                                </span>
                                <span className="text-sm text-gray-600">
                                  (حد أقصى: {item.maxBookings} حجز)
                                </span>
                                {!item.isAvailable && (
                                  <span className="bg-gray-200 text-gray-600 text-xs px-2 py-1 rounded">
                                    غير متاح
                                  </span>
                                )}
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => handleDeleteAvailability(item.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
