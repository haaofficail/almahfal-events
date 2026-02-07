import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar, Clock, Users, DollarSign, CheckCircle2, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface BookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  offerId: number;
  offerTitle: string;
  basePrice: number | string;
  vendorId: number;
}

export function BookingDialog({
  open,
  onOpenChange,
  offerId,
  offerTitle,
  basePrice,
  vendorId,
}: BookingDialogProps) {
  const [step, setStep] = useState<"form" | "success">("form");
  const [bookingId, setBookingId] = useState<number | null>(null);

  // Form state
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [duration, setDuration] = useState("1");
  const [notes, setNotes] = useState("");

  const createBookingMutation = trpc.bookings.createOfferBooking.useMutation({
    onSuccess: (data) => {
      setBookingId(data.bookingId);
      setStep("success");
      toast.success("تم تأكيد الحجز بنجاح!");
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء الحجز");
    },
  });

  // حساب السعر الإجمالي
  const basePriceNum = typeof basePrice === 'string' ? parseFloat(basePrice) : basePrice;
  const totalPrice = basePriceNum * parseInt(duration || "1");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!eventDate || !eventTime || !guestCount) {
      toast.error("الرجاء ملء جميع الحقول المطلوبة");
      return;
    }

    // إنشاء الحجز
    createBookingMutation.mutate({
      offerId,
      vendorId,
      eventDate: new Date(`${eventDate}T${eventTime}`).getTime(),
      guestCount: parseInt(guestCount),
      duration: parseInt(duration),
      notes,
      totalPrice,
      status: "pending",
    });
  };

  const handleClose = () => {
    onOpenChange(false);
    // Reset form after closing
    setTimeout(() => {
      setStep("form");
      setEventDate("");
      setEventTime("");
      setGuestCount("");
      setDuration("1");
      setNotes("");
      setBookingId(null);
    }, 300);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        {step === "form" ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-purple-900">
                احجز الآن
              </DialogTitle>
              <DialogDescription className="text-purple-700">
                {offerTitle}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-6 mt-4">
              {/* تاريخ المناسبة */}
              <div className="space-y-2">
                <Label htmlFor="eventDate" className="flex items-center gap-2 text-purple-900">
                  <Calendar className="h-4 w-4" />
                  تاريخ المناسبة <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="eventDate"
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  required
                  className="border-purple-200 focus:border-purple-500"
                />
              </div>

              {/* وقت المناسبة */}
              <div className="space-y-2">
                <Label htmlFor="eventTime" className="flex items-center gap-2 text-purple-900">
                  <Clock className="h-4 w-4" />
                  وقت المناسبة <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="eventTime"
                  type="time"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  required
                  className="border-purple-200 focus:border-purple-500"
                />
              </div>

              {/* عدد الضيوف */}
              <div className="space-y-2">
                <Label htmlFor="guestCount" className="flex items-center gap-2 text-purple-900">
                  <Users className="h-4 w-4" />
                  عدد الضيوف <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="guestCount"
                  type="number"
                  min="1"
                  value={guestCount}
                  onChange={(e) => setGuestCount(e.target.value)}
                  placeholder="مثال: 100"
                  required
                  className="border-purple-200 focus:border-purple-500"
                />
              </div>

              {/* المدة (بالأيام) */}
              <div className="space-y-2">
                <Label htmlFor="duration" className="flex items-center gap-2 text-purple-900">
                  <Clock className="h-4 w-4" />
                  المدة (بالأيام)
                </Label>
                <Input
                  id="duration"
                  type="number"
                  min="1"
                  max="30"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="border-purple-200 focus:border-purple-500"
                />
              </div>

              {/* ملاحظات إضافية */}
              <div className="space-y-2">
                <Label htmlFor="notes" className="text-purple-900">
                  ملاحظات إضافية (اختياري)
                </Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="أي طلبات أو ملاحظات خاصة..."
                  rows={3}
                  className="border-purple-200 focus:border-purple-500 resize-none"
                />
              </div>

              {/* ملخص السعر */}
              <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-purple-700">السعر الأساسي:</span>
                  <span className="font-semibold text-purple-900">{basePrice} ريال/يوم</span>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-purple-700">المدة:</span>
                  <span className="font-semibold text-purple-900">{duration} يوم</span>
                </div>
                <div className="h-px bg-purple-200 my-3"></div>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-purple-900 flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    الإجمالي:
                  </span>
                  <span className="text-2xl font-bold text-[var(--nasaq-primary)]">
                    {totalPrice.toLocaleString("ar-SA")} ريال
                  </span>
                </div>
              </div>

              {/* أزرار الإجراءات */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClose}
                  className="flex-1 border-purple-200 text-purple-900 hover:bg-purple-50"
                  disabled={createBookingMutation.isPending}
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white"
                  disabled={createBookingMutation.isPending}
                >
                  {createBookingMutation.isPending ? (
                    <>
                      <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                      جاري الحجز...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="ml-2 h-4 w-4" />
                      تأكيد الحجز
                    </>
                  )}
                </Button>
              </div>
            </form>
          </>
        ) : (
          <>
            <DialogHeader>
              <div className="mx-auto mb-4">
                <div className="w-20 h-20 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="h-12 w-12 text-white" />
                </div>
              </div>
              <DialogTitle className="text-2xl font-bold text-center text-purple-900">
                تم تأكيد الحجز بنجاح!
              </DialogTitle>
              <DialogDescription className="text-center text-purple-700 space-y-2">
                <p className="text-lg">رقم الحجز: <span className="font-bold text-purple-900">#{bookingId}</span></p>
                <p>تم إرسال تفاصيل الحجز إلى بريدك الإلكتروني</p>
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 mt-6">
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 space-y-2">
                <p className="text-sm text-purple-700">
                  <strong>العرض:</strong> {offerTitle}
                </p>
                <p className="text-sm text-purple-700">
                  <strong>التاريخ:</strong> {new Date(eventDate).toLocaleDateString("ar-SA")}
                </p>
                <p className="text-sm text-purple-700">
                  <strong>الوقت:</strong> {eventTime}
                </p>
                <p className="text-sm text-purple-700">
                  <strong>عدد الضيوف:</strong> {guestCount}
                </p>
                <p className="text-sm text-purple-700">
                  <strong>الإجمالي:</strong> {totalPrice.toLocaleString("ar-SA")} ريال
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  💡 <strong>ملاحظة:</strong> سيتواصل معك المورد قريباً لتأكيد التفاصيل النهائية
                </p>
              </div>

              <Button
                onClick={handleClose}
                className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white"
              >
                حسناً، شكراً
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
