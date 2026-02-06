import { ArrowLeft, Calendar, Clock, MapPin, Users, Plus, Edit, Trash2 } from "lucide-react";
import { useLocation, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export default function EventTimeline() {
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/event/:id/timeline");
  const eventId = params?.id ? parseInt(params.id) : null;

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newActivity, setNewActivity] = useState({
    title: "",
    description: "",
    startTime: "",
    endTime: "",
    location: "",
  });

  // جلب الجدول الزمني من Backend (افتراضي)
  const { data: timeline, isLoading, refetch } = trpc.events.getEventTimeline.useQuery(
    { eventId: eventId! },
    { enabled: !!eventId }
  );

  const createActivityMutation = trpc.events.createTimelineActivity.useMutation({
    onSuccess: () => {
      toast.success("تم إضافة النشاط بنجاح");
      setIsAddDialogOpen(false);
      setNewActivity({ title: "", description: "", startTime: "", endTime: "", location: "" });
      refetch();
    },
    onError: () => {
      toast.error("فشل إضافة النشاط");
    },
  });

  const handleAddActivity = () => {
    if (!eventId) return;
    createActivityMutation.mutate({
      eventId,
      ...newActivity,
    });
  };

  const formatTime = (time: string) => {
    if (!time) return "";
    const date = new Date(time);
    return date.toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" });
  };

  if (!eventId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 p-8">
        <div className="max-w-5xl mx-auto">
          <Card className="p-6">
            <p className="text-center text-gray-600">لم يتم العثور على المناسبة</p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 p-8">
      <div className="max-w-5xl mx-auto">
        <Button variant="ghost" onClick={() => setLocation("/my-events")} className="mb-4">
          <ArrowLeft className="w-4 h-4 ml-2" />
          العودة للمناسبات
        </Button>

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-[var(--mahfal-primary)]">الجدول الزمني</h1>
          <Button onClick={() => setIsAddDialogOpen(true)} className="bg-[var(--mahfal-primary)]">
            <Plus className="w-4 h-4 ml-2" />
            إضافة نشاط
          </Button>
        </div>

        {isLoading ? (
          <Card className="p-6">
            <p className="text-center text-gray-600">جاري التحميل...</p>
          </Card>
        ) : timeline && timeline.length > 0 ? (
          <div className="relative">
            {/* الخط الزمني */}
            <div className="absolute right-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[var(--mahfal-primary)] to-amber-400"></div>

            <div className="space-y-8">
              {timeline.map((activity: any, index: number) => (
                <div key={activity.id} className="relative pr-16">
                  {/* النقطة على الخط الزمني */}
                  <div className="absolute right-6 top-6 w-5 h-5 rounded-full bg-[var(--mahfal-primary)] border-4 border-white shadow-lg"></div>

                  <Card className="p-6 hover:shadow-xl transition-shadow">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-xl font-semibold text-[var(--mahfal-primary)]">
                        {activity.title}
                      </h3>
                      <Badge className="bg-amber-100 text-amber-700">
                        {index + 1}
                      </Badge>
                    </div>

                    {activity.description && (
                      <p className="text-gray-600 mb-4">{activity.description}</p>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                      {activity.startTime && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <Clock className="w-4 h-4 text-[var(--mahfal-primary)]" />
                          <span>البداية: {formatTime(activity.startTime)}</span>
                        </div>
                      )}
                      {activity.endTime && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <Clock className="w-4 h-4 text-[var(--mahfal-primary)]" />
                          <span>النهاية: {formatTime(activity.endTime)}</span>
                        </div>
                      )}
                      {activity.location && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <MapPin className="w-4 h-4 text-[var(--mahfal-primary)]" />
                          <span>{activity.location}</span>
                        </div>
                      )}
                    </div>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <Card className="p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">لا توجد أنشطة بعد</h3>
            <p className="text-gray-600 mb-4">ابدأ بإضافة أنشطة لتنظيم جدول مناسبتك الزمني</p>
            <Button onClick={() => setIsAddDialogOpen(true)} className="bg-[var(--mahfal-primary)]">
              <Plus className="w-4 h-4 ml-2" />
              إضافة أول نشاط
            </Button>
          </Card>
        )}

        {/* Dialog إضافة نشاط */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>إضافة نشاط جديد</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>عنوان النشاط</Label>
                <Input
                  value={newActivity.title}
                  onChange={(e) => setNewActivity({ ...newActivity, title: e.target.value })}
                  placeholder="مثال: استقبال الضيوف"
                />
              </div>
              <div>
                <Label>الوصف</Label>
                <Textarea
                  value={newActivity.description}
                  onChange={(e) => setNewActivity({ ...newActivity, description: e.target.value })}
                  placeholder="تفاصيل النشاط..."
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>وقت البداية</Label>
                  <Input
                    type="time"
                    value={newActivity.startTime}
                    onChange={(e) => setNewActivity({ ...newActivity, startTime: e.target.value })}
                  />
                </div>
                <div>
                  <Label>وقت النهاية</Label>
                  <Input
                    type="time"
                    value={newActivity.endTime}
                    onChange={(e) => setNewActivity({ ...newActivity, endTime: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label>الموقع</Label>
                <Input
                  value={newActivity.location}
                  onChange={(e) => setNewActivity({ ...newActivity, location: e.target.value })}
                  placeholder="مثال: القاعة الرئيسية"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                إلغاء
              </Button>
              <Button
                onClick={handleAddActivity}
                disabled={!newActivity.title || createActivityMutation.isPending}
                className="bg-[var(--mahfal-primary)]"
              >
                {createActivityMutation.isPending ? "جاري الإضافة..." : "إضافة"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
