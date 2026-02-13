/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة التقويم الشخصي
 * Personal Calendar Page
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Calendar as CalendarIcon, ChevronLeft, ChevronRight,
  Plus, Clock, MapPin, Loader2, CalendarDays
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/contexts/ToastContext";

// ألوان محفل
const MAHFAL_COLORS = {
  maroon: "var(--mahfal-primary)",
  maroonLight: "#A91D45",
  gold: "var(--mahfal-gold)",
};

const WEEKDAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
];

interface CalendarEvent {
  id: number;
  title: string;
  description: string | null;
  eventDate: Date;
  endDate: Date | null;
  eventType: 'booking' | 'reminder' | 'personal';
  color: string | null;
  isAllDay: boolean;
}

export default function Calendar() {
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const utils = trpc.useUtils();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    eventDate: '',
    color: "var(--mahfal-primary)",
  });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;

  const { data: events, isLoading } = trpc.calendar.getMonthEvents.useQuery(
    { year, month },
    { enabled: !!user }
  );

  const { data: upcomingEvents } = trpc.calendar.getUpcoming.useQuery(
    { limit: 5 },
    { enabled: !!user }
  );

  const addEventMutation = trpc.calendar.addEvent.useMutation({
    onSuccess: () => {
      toast.success('تمت إضافة الحدث');
      setIsAddDialogOpen(false);
      setNewEvent({ title: '', description: '', eventDate: '', color: "var(--mahfal-primary)" });
      utils.calendar.getMonthEvents.invalidate();
      utils.calendar.getUpcoming.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const deleteEventMutation = trpc.calendar.deleteEvent.useMutation({
    onSuccess: () => {
      toast.success('تم حذف الحدث');
      utils.calendar.getMonthEvents.invalidate();
      utils.calendar.getUpcoming.invalidate();
    },
  });

  // حساب أيام الشهر
  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    const daysInMonth = lastDay.getDate();
    const startDayOfWeek = firstDay.getDay();
    
    const days: { date: number; isCurrentMonth: boolean; events: CalendarEvent[] }[] = [];
    
    // أيام الشهر السابق
    const prevMonthLastDay = new Date(year, month - 1, 0).getDate();
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      days.push({ date: prevMonthLastDay - i, isCurrentMonth: false, events: [] });
    }
    
    // أيام الشهر الحالي
    for (let i = 1; i <= daysInMonth; i++) {
      const dayEvents = events?.filter(e => {
        const eventDate = new Date(e.eventDate);
        return eventDate.getDate() === i;
      }) || [];
      days.push({ date: i, isCurrentMonth: true, events: dayEvents as unknown as CalendarEvent[] });
    }
    
    // أيام الشهر التالي
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push({ date: i, isCurrentMonth: false, events: [] });
    }
    
    return days;
  }, [year, month, events]);

  const goToPrevMonth = () => {
    setCurrentDate(new Date(year, month - 2, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month, 1));
  };

  const handleAddEvent = () => {
    if (!newEvent.title || !newEvent.eventDate) {
      toast.error('الرجاء ملء الحقول المطلوبة');
      return;
    }
    addEventMutation.mutate({
      title: newEvent.title,
      description: newEvent.description || undefined,
      eventDate: newEvent.eventDate,
      color: newEvent.color,
      eventType: 'personal',
      isAllDay: false,
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center" dir="rtl">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: MAHFAL_COLORS.maroon }} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4" dir="rtl">
        <Card className="max-w-md w-full text-center p-8">
          <CalendarIcon className="w-16 h-16 mx-auto mb-4" style={{ color: MAHFAL_COLORS.maroon }} />
          <h2 className="text-xl font-bold text-foreground mb-2">سجل دخولك لعرض التقويم</h2>
          <p className="text-muted-foreground mb-6">نظم مناسباتك ومواعيدك في مكان واحد</p>
          <Link href="/auth/login">
            <Button 
              className="text-white"
              style={{ backgroundColor: MAHFAL_COLORS.maroon }}
            >
              تسجيل الدخول
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <div 
        className="py-6 px-4"
        style={{
          background: `linear-gradient(135deg, ${MAHFAL_COLORS.maroon} 0%, ${MAHFAL_COLORS.maroonLight} 100%)`
        }}
      >
        <div className="container max-w-6xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-white">
              <CalendarIcon className="w-6 h-6" />
              <h1 className="text-2xl font-bold">التقويم</h1>
            </div>
            
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-white text-[var(--mahfal-primary)] hover:bg-white/90">
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة حدث
                </Button>
              </DialogTrigger>
              <DialogContent dir="rtl">
                <DialogHeader>
                  <DialogTitle>إضافة حدث جديد</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div>
                    <Label htmlFor="title">عنوان الحدث *</Label>
                    <Input
                      id="title"
                      value={newEvent.title}
                      onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                      placeholder="مثال: موعد مع المصور"
                    />
                  </div>
                  <div>
                    <Label htmlFor="eventDate">التاريخ والوقت *</Label>
                    <Input
                      id="eventDate"
                      type="datetime-local"
                      value={newEvent.eventDate}
                      onChange={(e) => setNewEvent({...newEvent, eventDate: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">ملاحظات</Label>
                    <Textarea
                      id="description"
                      value={newEvent.description}
                      onChange={(e) => setNewEvent({...newEvent, description: e.target.value})}
                      placeholder="تفاصيل إضافية..."
                    />
                  </div>
                  <div>
                    <Label htmlFor="color">اللون</Label>
                    <div className="flex gap-2 mt-2">
                      {["var(--mahfal-primary)", "var(--mahfal-gold)", "var(--green-500)", 'var(--color-primary)', "var(--yellow-500)"].map(color => (
                        <button
                          key={color}
                          className={`w-8 h-8 rounded-full border-2 ${newEvent.color === color ? 'border-gray-800' : 'border-transparent'}`}
                          style={{ backgroundColor: color }}
                          onClick={() => setNewEvent({...newEvent, color})}
                        />
                      ))}
                    </div>
                  </div>
                  <Button 
                    className="w-full text-white"
                    style={{ backgroundColor: MAHFAL_COLORS.maroon }}
                    onClick={handleAddEvent}
                    disabled={addEventMutation.isPending}
                  >
                    {addEventMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      'إضافة الحدث'
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      <div className="container max-w-6xl py-6 px-4">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Calendar Grid */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <Button variant="ghost" size="icon" onClick={goToPrevMonth}>
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                  <CardTitle className="text-lg">
                    {MONTHS[month - 1]} {year}
                  </CardTitle>
                  <Button variant="ghost" size="icon" onClick={goToNextMonth}>
                    <ChevronLeft className="w-5 h-5" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {/* Weekday Headers */}
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {WEEKDAYS.map(day => (
                    <div key={day} className="text-center text-xs font-medium text-muted-foreground py-2">
                      {day}
                    </div>
                  ))}
                </div>
                
                {/* Calendar Days */}
                <div className="grid grid-cols-7 gap-1">
                  {calendarDays.map((day, index) => {
                    const isToday = day.isCurrentMonth && 
                      day.date === new Date().getDate() && 
                      month === new Date().getMonth() + 1 && 
                      year === new Date().getFullYear();
                    
                    return (
                      <div
                        key={index}
                        className={`
                          min-h-[80px] p-1 rounded-lg border transition-colors cursor-pointer
                          ${day.isCurrentMonth ? 'bg-white hover:bg-gray-50' : 'bg-gray-50 text-gray-400'}
                          ${isToday ? 'ring-2 ring-[var(--mahfal-primary)]' : 'border-gray-100'}
                        `}
                        onClick={() => day.isCurrentMonth && setSelectedDate(new Date(year, month - 1, day.date))}
                      >
                        <div className={`text-sm font-medium ${isToday ? 'text-[var(--mahfal-primary)]' : ''}`}>
                          {day.date}
                        </div>
                        <div className="mt-1 space-y-0.5">
                          {day.events.slice(0, 2).map(event => (
                            <div
                              key={event.id}
                              className="text-[10px] px-1 py-0.5 rounded truncate text-white"
                              style={{ backgroundColor: event.color || "var(--mahfal-primary)" }}
                            >
                              {event.title}
                            </div>
                          ))}
                          {day.events.length > 2 && (
                            <div className="text-[10px] text-muted-foreground">
                              +{day.events.length - 2} المزيد
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Upcoming Events Sidebar */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <CalendarDays className="w-4 h-4" />
                  الأحداث القادمة
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto" style={{ color: MAHFAL_COLORS.maroon }} />
                  </div>
                ) : !upcomingEvents || upcomingEvents.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <CalendarIcon className="w-10 h-10 mx-auto mb-2 text-[var(--color-surface)]" />
                    <p className="text-sm">لا توجد أحداث قادمة</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {upcomingEvents.map(event => (
                      <div
                        key={event.id}
                        className="p-3 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors"
                      >
                        <div className="flex items-start gap-2">
                          <div
                            className="w-3 h-3 rounded-full mt-1 flex-shrink-0"
                            style={{ backgroundColor: event.color || "var(--mahfal-primary)" }}
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-sm text-foreground truncate">
                              {event.title}
                            </h4>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                              <Clock className="w-3 h-3" />
                              {new Date(event.eventDate).toLocaleDateString('ar-SA', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
