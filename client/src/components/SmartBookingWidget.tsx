import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calendar, Clock, CalendarDays, AlertCircle, Check, Sparkles } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

interface BookingSettings {
  allowDailyBooking: boolean;
  allowHourlyBooking: boolean;
  allowMultipleDays: boolean;
  minHours: number;
  examples: Array<{
    id: string;
    title: string;
    description?: string;
    durationType: "daily" | "hourly" | "multiple_days";
    duration: number;
    price: number;
  }>;
}

interface SmartBookingWidgetProps {
  serviceId: number;
  serviceName: string;
  pricePerDay: number;
  pricePerHour?: number;
  bookingSettings: BookingSettings;
  onBookingSubmit: (bookingData: any) => void;
}

export default function SmartBookingWidget({
  serviceId,
  serviceName,
  pricePerDay,
  pricePerHour,
  bookingSettings,
  onBookingSubmit,
}: SmartBookingWidgetProps) {
  const [bookingType, setBookingType] = useState<"daily" | "hourly" | "multiple_days" | null>(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [hours, setHours] = useState(bookingSettings.minHours || 2);
  const [calculatedPrice, setCalculatedPrice] = useState(0);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [selectedExample, setSelectedExample] = useState<string | null>(null);

  // حساب السعر تلقائياً
  useEffect(() => {
    if (!bookingType) return;

    let price = 0;

    if (bookingType === "daily") {
      price = pricePerDay;
    } else if (bookingType === "hourly" && pricePerHour) {
      price = pricePerHour * hours;
    } else if (bookingType === "multiple_days" && startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      price = pricePerDay * days;
    }

    setCalculatedPrice(price);
  }, [bookingType, startDate, endDate, hours, pricePerDay, pricePerHour]);

  // اقتراح الخيار الأوفر
  const getSavingSuggestion = () => {
    if (bookingType === "hourly" && pricePerHour && hours >= 8) {
      const hourlyTotal = pricePerHour * hours;
      if (hourlyTotal > pricePerDay) {
        const savings = hourlyTotal - pricePerDay;
        return `💡 حجز يوم كامل أوفر بـ ${savings} ريال!`;
      }
    }
    return null;
  };

  // تطبيق مثال جاهز
  const applyExample = (example: any) => {
    setSelectedExample(example.id);
    setBookingType(example.durationType);
    
    if (example.durationType === "daily") {
      // تعيين تاريخ اليوم
      const today = new Date().toISOString().split("T")[0];
      setStartDate(today);
      setEndDate(today);
    } else if (example.durationType === "hourly") {
      setHours(example.duration);
    } else if (example.durationType === "multiple_days") {
      const today = new Date();
      const endDay = new Date(today);
      endDay.setDate(today.getDate() + example.duration - 1);
      setStartDate(today.toISOString().split("T")[0]);
      setEndDate(endDay.toISOString().split("T")[0]);
    }
  };

  // التحقق من صحة البيانات
  const validateBooking = () => {
    if (!bookingType) return false;

    if (bookingType === "daily" || bookingType === "multiple_days") {
      if (!startDate) return false;
      if (bookingType === "multiple_days" && !endDate) return false;
    }

    return true;
  };

  // عرض تأكيد ذكي
  const handleSubmit = () => {
    if (!validateBooking()) return;

    // تأكيد ذكي
    if (bookingType === "daily" && startDate === endDate) {
      setShowConfirmation(true);
      return;
    }

    if (bookingType === "multiple_days" && startDate && endDate) {
      const days = Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1;
      if (days > 1) {
        setShowConfirmation(true);
        return;
      }
    }

    submitBooking();
  };

  const submitBooking = () => {
    const bookingData = {
      serviceId,
      bookingType,
      startDate: bookingType !== "hourly" ? startDate : undefined,
      endDate: bookingType === "multiple_days" ? endDate : undefined,
      hours: bookingType === "hourly" ? hours : undefined,
      totalPrice: calculatedPrice,
    };

    onBookingSubmit(bookingData);
  };

  // عدد الخيارات المتاحة
  const availableOptions = [
    bookingSettings.allowDailyBooking,
    bookingSettings.allowHourlyBooking,
    bookingSettings.allowMultipleDays,
  ].filter(Boolean).length;

  if (availableOptions === 0) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          عذراً، الحجز غير متاح حالياً لهذه الخدمة.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          احجز الآن - {serviceName}
        </CardTitle>
        <CardDescription>
          اختر نوع الحجز المناسب لك
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* الأمثلة الجاهزة */}
        {bookingSettings.examples && bookingSettings.examples.length > 0 && (
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              أمثلة شائعة - نقرة واحدة
            </Label>
            <div className="grid grid-cols-1 gap-2">
              {bookingSettings.examples.map((example) => (
                <Button
                  key={example.id}
                  variant={selectedExample === example.id ? "default" : "outline"}
                  className="justify-start h-auto py-3"
                  onClick={() => applyExample(example)}
                >
                  <div className="text-right w-full">
                    <p className="font-semibold">{example.title}</p>
                    <p className="text-sm opacity-80">
                      {example.duration} {example.durationType === "daily" ? "يوم" : example.durationType === "hourly" ? "ساعة" : "أيام"} - {example.price} ريال
                    </p>
                  </div>
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* نوع الحجز */}
        <div className="space-y-3">
          <Label>كيف تريد الحجز؟</Label>
          <RadioGroup value={bookingType || ""} onValueChange={(value: any) => setBookingType(value)}>
            {bookingSettings.allowDailyBooking && (
              <div className="flex items-center space-x-2 space-x-reverse p-4 border rounded-lg hover:bg-accent cursor-pointer">
                <RadioGroupItem value="daily" id="daily" />
                <Label htmlFor="daily" className="flex items-center gap-3 cursor-pointer flex-1">
                  <Calendar className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">يوم واحد</p>
                    <p className="text-sm text-muted-foreground">{pricePerDay} ريال/يوم</p>
                  </div>
                </Label>
              </div>
            )}

            {bookingSettings.allowHourlyBooking && pricePerHour && (
              <div className="flex items-center space-x-2 space-x-reverse p-4 border rounded-lg hover:bg-accent cursor-pointer">
                <RadioGroupItem value="hourly" id="hourly" />
                <Label htmlFor="hourly" className="flex items-center gap-3 cursor-pointer flex-1">
                  <Clock className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">ساعات محددة</p>
                    <p className="text-sm text-muted-foreground">{pricePerHour} ريال/ساعة (الحد الأدنى {bookingSettings.minHours} ساعات)</p>
                  </div>
                </Label>
              </div>
            )}

            {bookingSettings.allowMultipleDays && (
              <div className="flex items-center space-x-2 space-x-reverse p-4 border rounded-lg hover:bg-accent cursor-pointer">
                <RadioGroupItem value="multiple_days" id="multiple_days" />
                <Label htmlFor="multiple_days" className="flex items-center gap-3 cursor-pointer flex-1">
                  <CalendarDays className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">عدة أيام</p>
                    <p className="text-sm text-muted-foreground">{pricePerDay} ريال/يوم</p>
                  </div>
                </Label>
              </div>
            )}
          </RadioGroup>
        </div>

        {/* حقول التاريخ والوقت */}
        {bookingType && (
          <div className="space-y-4 p-4 bg-accent/50 rounded-lg">
            {bookingType === "daily" && (
              <div>
                <Label htmlFor="date">تاريخ الحجز</Label>
                <Input
                  id="date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="mt-2"
                />
              </div>
            )}

            {bookingType === "hourly" && (
              <div>
                <Label htmlFor="hours">عدد الساعات (الحد الأدنى {bookingSettings.minHours})</Label>
                <Input
                  id="hours"
                  type="number"
                  value={hours}
                  onChange={(e) => setHours(Math.max(bookingSettings.minHours, Number(e.target.value)))}
                  min={bookingSettings.minHours}
                  max={24}
                  className="mt-2"
                />
              </div>
            )}

            {bookingType === "multiple_days" && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startDate">من تاريخ</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="endDate">إلى تاريخ</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    min={startDate || new Date().toISOString().split("T")[0]}
                    className="mt-2"
                  />
                </div>
              </div>
            )}

            {/* عرض السعر المحسوب */}
            {calculatedPrice > 0 && (
              <div className="p-4 bg-primary/10 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="font-medium">السعر الإجمالي:</span>
                  <span className="text-2xl font-bold text-primary">{calculatedPrice} ريال</span>
                </div>
                {getSavingSuggestion() && (
                  <Badge variant="secondary" className="mt-2 w-full justify-center">
                    {getSavingSuggestion()}
                  </Badge>
                )}
              </div>
            )}
          </div>
        )}

        {/* التأكيد الذكي */}
        {showConfirmation && (
          <Alert>
            <AlertCircle className="h-4 h-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>
                {bookingType === "daily" && "هل تقصد يوم واحد فقط؟"}
                {bookingType === "multiple_days" && `هل تريد الحجز لمدة ${Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1} أيام؟`}
              </span>
              <div className="flex gap-2">
                <Button size="sm" onClick={submitBooking}>
                  <Check className="w-4 h-4 ml-1" />
                  نعم، تأكيد
                </Button>
                <Button size="sm" variant="outline" onClick={() => setShowConfirmation(false)}>
                  تعديل
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* زر الحجز */}
        {!showConfirmation && (
          <Button
            className="w-full"
            size="lg"
            onClick={handleSubmit}
            disabled={!validateBooking()}
          >
            احجز الآن - {calculatedPrice} ريال
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
