import { useState, useEffect } from "react";
import { Link } from "wouter";
import { ArrowRight, Clock, Calendar, Plus, Trash2, Copy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";

const DAYS = [
  { id: "sunday", name: "الأحد", nameEn: "Sunday" },
  { id: "monday", name: "الاثنين", nameEn: "Monday" },
  { id: "tuesday", name: "الثلاثاء", nameEn: "Tuesday" },
  { id: "wednesday", name: "الأربعاء", nameEn: "Wednesday" },
  { id: "thursday", name: "الخميس", nameEn: "Thursday" },
  { id: "friday", name: "الجمعة", nameEn: "Friday" },
  { id: "saturday", name: "السبت", nameEn: "Saturday" },
];

interface TimeSlot {
  from: string;
  to: string;
}

interface DaySchedule {
  enabled: boolean;
  slots: TimeSlot[];
}

type WeekSchedule = Record<string, DaySchedule>;

export default function WorkingHoursSettings() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  const [schedule, setSchedule] = useState<WeekSchedule>({
    sunday: { enabled: true, slots: [{ from: "09:00", to: "17:00" }] },
    monday: { enabled: true, slots: [{ from: "09:00", to: "17:00" }] },
    tuesday: { enabled: true, slots: [{ from: "09:00", to: "17:00" }] },
    wednesday: { enabled: true, slots: [{ from: "09:00", to: "17:00" }] },
    thursday: { enabled: true, slots: [{ from: "09:00", to: "17:00" }] },
    friday: { enabled: false, slots: [] },
    saturday: { enabled: false, slots: [] },
  });

  const toggleDay = (dayId: string) => {
    setSchedule(prev => ({
      ...prev,
      [dayId]: {
        ...prev[dayId],
        enabled: !prev[dayId].enabled,
        slots: !prev[dayId].enabled ? [{ from: "09:00", to: "17:00" }] : prev[dayId].slots
      }
    }));
  };

  const updateSlot = (dayId: string, slotIndex: number, field: "from" | "to", value: string) => {
    setSchedule(prev => ({
      ...prev,
      [dayId]: {
        ...prev[dayId],
        slots: prev[dayId].slots.map((slot, i) => 
          i === slotIndex ? { ...slot, [field]: value } : slot
        )
      }
    }));
  };

  const addSlot = (dayId: string) => {
    setSchedule(prev => ({
      ...prev,
      [dayId]: {
        ...prev[dayId],
        slots: [...prev[dayId].slots, { from: "13:00", to: "17:00" }]
      }
    }));
  };

  const removeSlot = (dayId: string, slotIndex: number) => {
    setSchedule(prev => ({
      ...prev,
      [dayId]: {
        ...prev[dayId],
        slots: prev[dayId].slots.filter((_, i) => i !== slotIndex)
      }
    }));
  };

  const copyToAll = (dayId: string) => {
    const sourceDay = schedule[dayId];
    setSchedule(prev => {
      const newSchedule = { ...prev };
      DAYS.forEach(day => {
        if (day.id !== dayId) {
          newSchedule[day.id] = { ...sourceDay };
        }
      });
      return newSchedule;
    });
    toast({
      title: "تم النسخ",
      description: "تم نسخ ساعات العمل لجميع الأيام",
    });
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // TODO: حفظ في قاعدة البيانات
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast({
        title: "تم الحفظ",
        description: "تم تحديث ساعات العمل بنجاح",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getWorkingDaysCount = () => {
    return Object.values(schedule).filter(day => day.enabled).length;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-slate-50" dir="rtl">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-purple-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/nasaq/dashboard">
                <button className="p-2 hover:bg-purple-50 rounded-xl transition-colors">
                  <ArrowRight className="w-5 h-5 text-[var(--nasaq-primary)]" />
                </button>
              </Link>
              <div>
                <h1 className="text-xl font-bold text-gray-900">ساعات العمل</h1>
                <p className="text-sm text-gray-500">تحديد أوقات العمل والإجازات</p>
              </div>
            </div>
            <Button 
              onClick={handleSave} 
              disabled={isLoading}
              className="bg-[var(--nasaq-primary)] hover:bg-purple-700"
            >
              {isLoading ? "جاري الحفظ..." : "حفظ التغييرات"}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Summary Card */}
        <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-violet-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-[var(--nasaq-primary)] rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">أيام العمل</p>
                  <p className="text-lg font-bold text-purple-700">{getWorkingDaysCount()} أيام في الأسبوع</p>
                </div>
              </div>
              <Badge className="bg-green-100 text-green-700">
                {getWorkingDaysCount() > 0 ? "مفتوح" : "مغلق"}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Weekly Schedule */}
        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[var(--nasaq-primary)]" />
              جدول الأسبوع
            </CardTitle>
            <CardDescription>حدد ساعات العمل لكل يوم</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {DAYS.map((day) => (
              <div 
                key={day.id}
                className={`p-4 rounded-xl border transition-colors ${
                  schedule[day.id].enabled 
                    ? "border-purple-200 bg-purple-50/30" 
                    : "border-gray-100 bg-gray-50/50"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={schedule[day.id].enabled}
                      onCheckedChange={() => toggleDay(day.id)}
                    />
                    <div>
                      <h3 className={`font-semibold ${schedule[day.id].enabled ? "text-gray-900" : "text-gray-400"}`}>
                        {day.name}
                      </h3>
                      <p className="text-xs text-gray-500">{day.nameEn}</p>
                    </div>
                  </div>
                  {schedule[day.id].enabled && (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToAll(day.id)}
                        className="text-[var(--nasaq-primary)] hover:text-purple-700 hover:bg-[var(--nasaq-bg-light)]"
                      >
                        <Copy className="w-4 h-4 ml-1" />
                        نسخ للكل
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => addSlot(day.id)}
                        className="text-[var(--nasaq-primary)] hover:text-purple-700 hover:bg-[var(--nasaq-bg-light)]"
                      >
                        <Plus className="w-4 h-4 ml-1" />
                        فترة
                      </Button>
                    </div>
                  )}
                </div>

                {schedule[day.id].enabled && (
                  <div className="space-y-2 mr-10">
                    {schedule[day.id].slots.map((slot, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className="flex items-center gap-2 flex-1">
                          <span className="text-sm text-gray-500 w-8">من</span>
                          <Input
                            type="time"
                            value={slot.from}
                            onChange={(e) => updateSlot(day.id, index, "from", e.target.value)}
                            className="w-32 text-center"
                          />
                          <span className="text-sm text-gray-500 w-8">إلى</span>
                          <Input
                            type="time"
                            value={slot.to}
                            onChange={(e) => updateSlot(day.id, index, "to", e.target.value)}
                            className="w-32 text-center"
                          />
                        </div>
                        {schedule[day.id].slots.length > 1 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeSlot(day.id, index)}
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {!schedule[day.id].enabled && (
                  <p className="text-sm text-gray-400 mr-10">مغلق</p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
