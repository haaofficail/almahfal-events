import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { AlertCircle, Calendar as CalendarIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface ModifyBookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: {
    id: number;
    serviceId: number;
    serviceName: string;
    startDate: number;
    endDate: number;
    totalPrice: number;
    pricePerDay: number;
  };
  onConfirm: (newStartDate: number, newEndDate: number) => Promise<void>;
}

export function ModifyBookingDialog({
  open,
  onOpenChange,
  booking,
  onConfirm,
}: ModifyBookingDialogProps) {
  const [newStartDate, setNewStartDate] = useState<Date | undefined>(
    new Date(booking.startDate)
  );
  const [newEndDate, setNewEndDate] = useState<Date | undefined>(
    new Date(booking.endDate)
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  // التحقق من التوافر - سيتم التحقق عند التأكيد
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [availability, setAvailability] = useState<boolean | null>(null);

  // حساب السعر الجديد
  const calculateNewPrice = () => {
    if (!newStartDate || !newEndDate) return booking.totalPrice;
    
    const days = Math.ceil(
      (newEndDate.getTime() - newStartDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    return days * booking.pricePerDay;
  };

  const newPrice = calculateNewPrice();
  const priceDifference = newPrice - booking.totalPrice;

  const handleSubmit = async () => {
    if (!newStartDate || !newEndDate) {
      toast.error("الرجاء اختيار تواريخ صحيحة");
      return;
    }

    if (newStartDate >= newEndDate) {
      toast.error("تاريخ النهاية يجب أن يكون بعد تاريخ البداية");
      return;
    }



    setIsSubmitting(true);
    try {
      await onConfirm(newStartDate.getTime(), newEndDate.getTime());
      onOpenChange(false);
    } catch (error) {
      console.error("فشل تعديل الحجز:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-2xl">تعديل تواريخ الحجز</DialogTitle>
          <DialogDescription>
            اختر تواريخ جديدة لحجزك
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* تفاصيل الحجز الحالي */}
          <div className="rounded-lg border p-4 space-y-2">
            <h4 className="font-semibold">{booking.serviceName}</h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>
                <span className="font-medium">التواريخ الحالية:</span>{" "}
                {new Date(booking.startDate).toLocaleDateString("ar-SA")} -{" "}
                {new Date(booking.endDate).toLocaleDateString("ar-SA")}
              </p>
              <p>
                <span className="font-medium">السعر الحالي:</span>{" "}
                {booking.totalPrice.toLocaleString("ar-SA")} ريال
              </p>
            </div>
          </div>

          {/* اختيار التواريخ الجديدة */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4" />
                تاريخ البداية الجديد
              </Label>
              <Calendar
                mode="single"
                selected={newStartDate}
                onSelect={setNewStartDate}
                disabled={(date) => date < new Date()}
                className="rounded-md border"
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4" />
                تاريخ النهاية الجديد
              </Label>
              <Calendar
                mode="single"
                selected={newEndDate}
                onSelect={setNewEndDate}
                disabled={(date) => {
                  if (date < new Date()) return true;
                  if (newStartDate && date <= newStartDate) return true;
                  return false;
                }}
                className="rounded-md border"
              />
            </div>
          </div>

          {/* معلومات السعر الجديد */}
          {newStartDate && newEndDate && newStartDate < newEndDate && (
            <div className="rounded-lg border p-4 space-y-2">
              <h4 className="font-semibold">ملخص التعديل</h4>
              <div className="text-sm space-y-1">
                <p>
                  <span className="font-medium">التواريخ الجديدة:</span>{" "}
                  {newStartDate.toLocaleDateString("ar-SA")} -{" "}
                  {newEndDate.toLocaleDateString("ar-SA")}
                </p>
                <p>
                  <span className="font-medium">السعر الجديد:</span>{" "}
                  {newPrice.toLocaleString("ar-SA")} ريال
                </p>
                <p className={priceDifference >= 0 ? "text-red-600" : "text-green-600"}>
                  <span className="font-medium">الفرق:</span>{" "}
                  {priceDifference >= 0 ? "+" : ""}
                  {priceDifference.toLocaleString("ar-SA")} ريال
                </p>
              </div>
            </div>
          )}


        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            إلغاء
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={
              !newStartDate ||
              !newEndDate ||
              newStartDate >= newEndDate ||
              isSubmitting
            }
          >
            {isSubmitting ? "جاري التعديل..." : "تأكيد التعديل"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
