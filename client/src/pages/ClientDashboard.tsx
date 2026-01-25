import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, CheckCircle2, Clock, AlertTriangle, 
  Wallet, TrendingUp, Plus, ArrowLeft, PartyPopper
} from "lucide-react";

export default function ClientDashboard() {
  const { user } = useAuth();
  const { data: dashboard, isLoading } = trpc.tasks.getDashboard.useQuery();
  const { data: events } = trpc.tasks.getMyEvents.useQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7F011A]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-[#7F011A] text-white py-6">
        <div className="container">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">مرحباً {user?.name || "بك"}</h1>
              <p className="text-white/80 mt-1">لوحة تحكم مناسباتك</p>
            </div>
            <Link href="/">
              <Button variant="outline" className="border-white text-white hover:bg-white/10">
                <ArrowLeft className="w-4 h-4 ml-2" />
                الرئيسية
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* إحصائيات سريعة */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">المناسبات النشطة</p>
                  <p className="text-3xl font-bold text-[#7F011A]">{dashboard?.events.active || 0}</p>
                </div>
                <div className="w-12 h-12 bg-[#7F011A]/10 rounded-full flex items-center justify-center">
                  <PartyPopper className="w-6 h-6 text-[#7F011A]" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">نسبة الإنجاز</p>
                  <p className="text-3xl font-bold text-green-600">{dashboard?.tasks.progressPercent || 0}%</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <Progress value={dashboard?.tasks.progressPercent || 0} className="mt-3" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">إجمالي التكلفة</p>
                  <p className="text-3xl font-bold">{dashboard?.finance.totalCost?.toLocaleString() || 0} ر.س</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">المتبقي للدفع</p>
                  <p className="text-3xl font-bold text-orange-600">{dashboard?.finance.remainingAmount?.toLocaleString() || 0} ر.س</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <Clock className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* المناسبات */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>مناسباتي</CardTitle>
                <Link href="/events/new">
                  <Button size="sm" className="bg-[#7F011A] hover:bg-[#6a0116]">
                    <Plus className="w-4 h-4 ml-2" />
                    مناسبة جديدة
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {events && events.length > 0 ? (
                  <div className="space-y-4">
                    {events.map((event) => (
                      <Link key={event.id} href={`/events/${event.id}`}>
                        <div className="p-4 border rounded-lg hover:border-[#7F011A] transition-colors cursor-pointer">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <h3 className="font-semibold text-lg">{event.name}</h3>
                              {event.template && (
                                <Badge variant="secondary" className="mt-1">
                                  {event.template.name}
                                </Badge>
                              )}
                            </div>
                            <Badge 
                              variant={event.status === "completed" ? "default" : "outline"}
                              className={event.status === "completed" ? "bg-green-600" : ""}
                            >
                              {event.status === "planning" && "تخطيط"}
                              {event.status === "in_progress" && "جاري"}
                              {event.status === "completed" && "مكتمل"}
                              {event.status === "cancelled" && "ملغي"}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center gap-6 text-sm text-gray-500 mb-3">
                            {event.eventDate && (
                              <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {new Date(event.eventDate).toLocaleDateString("ar-SA")}
                              </span>
                            )}
                            <span className="flex items-center gap-1">
                              <CheckCircle2 className="w-4 h-4" />
                              {event.stats.completedTasks}/{event.stats.totalTasks} مهمة
                            </span>
                          </div>
                          
                          <Progress value={event.stats.progressPercent} className="h-2" />
                          
                          <div className="flex items-center justify-between mt-3 text-sm">
                            <span>التكلفة: {event.stats.totalCost.toLocaleString()} ر.س</span>
                            <span className="text-green-600">المدفوع: {event.stats.paidAmount.toLocaleString()} ر.س</span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <PartyPopper className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-600 mb-2">لا توجد مناسبات</h3>
                    <p className="text-gray-500 mb-4">ابدأ بإنشاء مناسبتك الأولى</p>
                    <Link href="/events/new">
                      <Button className="bg-[#7F011A] hover:bg-[#6a0116]">
                        <Plus className="w-4 h-4 ml-2" />
                        إنشاء مناسبة
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* الشريط الجانبي */}
          <div className="space-y-6">
            {/* المهام القادمة */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[#7F011A]" />
                  المهام القادمة
                </CardTitle>
              </CardHeader>
              <CardContent>
                {dashboard?.upcoming && dashboard.upcoming.length > 0 ? (
                  <div className="space-y-3">
                    {dashboard.upcoming.map((task: any) => (
                      <div key={task.id} className="p-3 bg-gray-50 rounded-lg">
                        <p className="font-medium text-sm">{task.name}</p>
                        {task.dueDate && (
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(task.dueDate).toLocaleDateString("ar-SA")}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm text-center py-4">لا توجد مهام قادمة</p>
                )}
              </CardContent>
            </Card>

            {/* المهام المتأخرة */}
            {dashboard?.overdue && dashboard.overdue.length > 0 && (
              <Card className="border-red-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-600">
                    <AlertTriangle className="w-5 h-5" />
                    مهام متأخرة
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {dashboard.overdue.map((task: any) => (
                      <div key={task.id} className="p-3 bg-red-50 rounded-lg">
                        <p className="font-medium text-sm text-red-800">{task.name}</p>
                        {task.dueDate && (
                          <p className="text-xs text-red-600 mt-1">
                            كان مستحقاً في {new Date(task.dueDate).toLocaleDateString("ar-SA")}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* ملخص مالي */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-[#7F011A]" />
                  الملخص المالي
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">إجمالي التكلفة</span>
                    <span className="font-bold">{dashboard?.finance.totalCost?.toLocaleString() || 0} ر.س</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">المدفوع</span>
                    <span className="font-bold text-green-600">{dashboard?.finance.paidAmount?.toLocaleString() || 0} ر.س</span>
                  </div>
                  <hr />
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">المتبقي</span>
                    <span className="font-bold text-orange-600">{dashboard?.finance.remainingAmount?.toLocaleString() || 0} ر.س</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
