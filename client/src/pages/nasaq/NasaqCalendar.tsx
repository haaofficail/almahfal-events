import { useState, useMemo } from "react";
import { useRouter } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight, Filter } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";

export default function NasaqCalendar() {
  const routerResult = useRouter();
  const setLocation = routerResult[1];
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedService, setSelectedService] = useState<string>("all");

  const monthStart = useMemo(() => new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getTime(), [currentDate]);
  const monthEnd = useMemo(() => new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59).getTime(), [currentDate]);

  const { data: services } = trpc.vendor.getServices.useQuery();
  const { data: bookings = [], isLoading } = trpc.vendor.getBookingsForCalendar.useQuery({
    startDate: monthStart,
    endDate: monthEnd,
    serviceId: selectedService === "all" ? undefined : parseInt(selectedService),
  });

  const bookingsByDate = useMemo(() => {
    const map = new Map();
    bookings.forEach((booking: any) => {
      const startDate = new Date(Number(booking.startDate));
      const endDate = new Date(Number(booking.endDate));
      let currentDay = new Date(startDate);
      while (currentDay <= endDate) {
        const dateKey = currentDay.toISOString().split('T')[0];
        if (!map.has(dateKey)) map.set(dateKey, []);
        map.get(dateKey).push(booking);
        currentDay.setDate(currentDay.getDate() + 1);
      }
    });
    return map;
  }, [bookings]);

  const calendarDays = useMemo(() => {
    const days = [];
    const start = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const end = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    const startDay = start.getDay();
    for (let i = startDay; i > 0; i--) {
      const day = new Date(start);
      day.setDate(day.getDate() - i);
      days.push(day);
    }
    for (let i = 1; i <= end.getDate(); i++) {
      days.push(new Date(currentDate.getFullYear(), currentDate.getMonth(), i));
    }
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      const day = new Date(end);
      day.setDate(day.getDate() + i);
      days.push(day);
    }
    return days;
  }, [currentDate]);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-300",
      confirmed: "bg-green-100 text-green-800 border-green-300",
      cancelled: "bg-red-100 text-red-800 border-red-300",
      completed: "bg-[background-color:var(--nasaq-bg-light)] text-[color:var(--nasaq-primary-dark)] border-blue-300",
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-300";
  };

  const isCurrentMonth = (date: Date) => date.getMonth() === currentDate.getMonth();
  const isToday = (date: Date) => date.toDateString() === new Date().toDateString();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[background-color:var(--nasaq-bg-light)] via-white to-indigo-50 p-5">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-gray-900 mb-2">تقويم الحجوزات</h1>
          <p className="text-gray-600">عرض شامل لجميع الحجوزات على التقويم</p>
        </div>
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button variant="outline" onClick={() => setCurrentDate(new Date())}>اليوم</Button>
                <Button variant="outline" onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="text-xl font-bold text-text-gray-900 mr-4">
                  {currentDate.toLocaleDateString("ar-SA", { year: "numeric", month: "long" })}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Filter className="h-5 w-5 text-gray-400" />
                <Select value={selectedService} onValueChange={setSelectedService}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="جميع الخدمات" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">جميع الخدمات</SelectItem>
                    {services?.map((service) => (
                      <SelectItem key={service.id} value={service.id.toString()}>{service.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-12 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[color:var(--nasaq-primary)] mx-auto mb-4"></div>
                <p className="text-gray-600">جاري التحميل...</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <div className="min-w-[800px]">
                  <div className="grid grid-cols-7 border-b bg-gray-50">
                    {["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"].map((day) => (
                      <div key={day} className="p-4 text-center font-semibold text-gray-700 border-l last:border-l-0">{day}</div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7">
                    {calendarDays.map((day, index) => {
                      const dateKey = day.toISOString().split('T')[0];
                      const dayBookings = bookingsByDate.get(dateKey) || [];
                      const isOtherMonth = !isCurrentMonth(day);
                      const isTodayDate = isToday(day);
                      return (
                        <div key={index} className={`min-h-[120px] border-b border-l last:border-l-0 p-2 ${isOtherMonth ? "bg-gray-50" : "bg-white"} ${isTodayDate ? "ring-2 ring-blue-400 ring-inset" : ""}`}>
                          <div className={`text-sm font-medium mb-2 ${isOtherMonth ? "text-gray-400" : isTodayDate ? "text-[color:var(--nasaq-primary)] font-bold" : "text-gray-700"}`}>
                            {day.getDate()}
                          </div>
                          <div className="space-y-1">
                            {dayBookings.slice(0, 3).map((booking: any) => (
                              <button key={booking.id} onClick={() => setLocation(`/nasaq/bookings/${booking.id}`)} className={`w-full text-right text-xs p-1.5 rounded border cursor-pointer hover:shadow-md transition-shadow ${getStatusColor(booking.status)}`}>
                                <div className="font-medium truncate">{booking.serviceName}</div>
                                <div className="truncate opacity-75">{booking.customerName}</div>
                              </button>
                            ))}
                            {dayBookings.length > 3 && <div className="text-xs text-gray-500 text-center">+{dayBookings.length - 3} المزيد</div>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
