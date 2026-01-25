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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle, DollarSign } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface CancelBookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: {
    id: number;
    serviceName: string;
    startDate: number;
    endDate: number;
    totalPrice: number;
  };
  onConfirm: (reason: string) => Promise<void>;
}

export function CancelBookingDialog({
  open,
  onOpenChange,
  booking,
  onConfirm,
}: CancelBookingDialogProps) {
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // حساب نسبة الاسترداد المتوقعة
  const calculateRefund = () => {
    const now = Date.now();
    const daysUntilStart = Math.floor((booking.startDate - now) / (1000 * 60 * 60 * 24));
    
    if (daysUntilStart >= 7) {
      return { percentage: 100, amount: booking.totalPrice };
    } else if (daysUntilStart >= 3) {
      return { percentage: 50, amount: booking.totalPrice * 0.5 };
    } else {
      return { percentage: 0, amount: 0 };
    }
  };

  const refund = calculateRefund();

  const handleSubmit = async () => {
    if (!reason.trim()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onConfirm(reason);
      setReason("");
      onOpenChange(false);
    } catch (error) {
      console.error("فشل إلغاء الحجز:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-2xl">إلغاء الحجز</DialogTitle>
          <DialogDescription>
            هل أنت متأكد من رغبتك في إلغاء هذا الحجز؟
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* تفاصيل الحجز */}
          <div className="rounded-lg border p-4 space-y-2">
            <h4 className="font-semibold">{booking.serviceName}</h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>
                <span className="font-medium">تاريخ البداية:</span>{" "}
                {new Date(booking.startDate).toLocaleDateString("ar-SA")}
              </p>
              <p>
                <span className="font-medium">تاريخ النهاية:</span>{" "}
                {new Date(booking.endDate).toLocaleDateString("ar-SA")}
              </p>
              <p>
                <span className="font-medium">المبلغ الإجمالي:</span>{" "}
                {booking.totalPrice.toLocaleString("ar-SA")} ريال
              </p>
            </div>
          </div>

          {/* معلومات الاسترداد */}
          <Alert>
            <DollarSign className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-1">
                <p className="font-semibold">مبلغ الاسترداد المتوقع:</p>
                <p className="text-lg">
                  {refund.amount.toLocaleString("ar-SA")} ريال ({refund.percentage}%)
                </p>
                {refund.percentage === 0 && (
                  <p className="text-sm text-muted-foreground">
                    لا يمكن استرداد المبلغ عند الإلغاء قبل أقل من 3 أيام من موعد الحجز
                  </p>
                )}
              </div>
            </AlertDescription>
          </Alert>

          {/* سبب الإلغاء */}
          <div className="space-y-2">
            <Label htmlFor="reason">سبب الإلغاء *</Label>
            <Textarea
              id="reason"
              placeholder="الرجاء توضيح سبب إلغاء الحجز..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              className="resize-none"
            />
          </div>

          {/* تحذير */}
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              هذا الإجراء لا يمكن التراجع عنه. سيتم إلغاء حجزك نهائياً.
            </AlertDescription>
          </Alert>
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
            variant="destructive"
            onClick={handleSubmit}
            disabled={!reason.trim() || isSubmitting}
          >
            {isSubmitting ? "جاري الإلغاء..." : "تأكيد الإلغاء"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
