/**
 * صفحة مشاريع المورد - منصة محفل
 * عرض الحجوزات كمشاريع مستقلة
 */

import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft,
  User,
  Phone,
  MapPin,
  FileText,
  ChevronLeft
} from "lucide-react";

// تنسيق التاريخ
function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("ar-SA", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// حساب الأيام المتبقية
function getDaysRemaining(timestamp: number): { days: number; label: string; isUrgent: boolean } {
  const now = Date.now();
  const diff = timestamp - now;
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  
  if (days < 0) {
    return { days: Math.abs(days), label: `منذ ${Math.abs(days)} يوم`, isUrgent: false };
  } else if (days === 0) {
    return { days: 0, label: "اليوم", isUrgent: true };
  } else if (days === 1) {
    return { days: 1, label: "غداً", isUrgent: true };
  } else if (days <= 3) {
    return { days, label: `${days} أيام`, isUrgent: true };
  } else if (days <= 7) {
    return { days, label: `${days} أيام`, isUrgent: false };
  } else {
    return { days, label: `${days} يوم`, isUrgent: false };
  }
}

// ألوان الحالات
const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed: "bg-green-100 text-green-800 border-green-200",
  completed: "bg-blue-100 text-blue-800 border-blue-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
};

const statusLabels: Record<string, string> = {
  pending: "بانتظار التأكيد",
  confirmed: "مؤكد",
  completed: "مكتمل",
  cancelled: "ملغي",
};

// بطاقة المشروع
function ProjectCard({ project, stats }: { project: any; stats: any }) {
  const daysInfo = getDaysRemaining(project.startDate);
  
  return (
    <Link href={`/vendor/projects/${project.id}`}>
      <Card className="cursor-pointer hover:shadow-lg transition-shadow border-r-4 border-r-primary">
        <CardContent className="p-4">
          {/* الرأس */}
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="font-bold text-lg">{project.service?.title}</h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                <User className="h-4 w-4" />
                <span>{project.customer?.name || "عميل"}</span>
                {project.customer?.phone && (
                  <>
                    <Phone className="h-4 w-4 mr-2" />
                    <span dir="ltr">{project.customer.phone}</span>
                  </>
                )}
              </div>
            </div>
            <Badge className={statusColors[project.status]}>
              {statusLabels[project.status]}
            </Badge>
          </div>

          {/* التاريخ والعد التنازلي */}
          <div className="flex items-center gap-4 mb-3 text-sm">
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4 text-primary" />
              <span>{formatDate(project.startDate)}</span>
            </div>
            <div className={`flex items-center gap-1 ${daysInfo.isUrgent ? "text-red-600 font-bold" : "text-muted-foreground"}`}>
              <Clock className="h-4 w-4" />
              <span>{daysInfo.label}</span>
            </div>
          </div>

          {/* تقدم المهام */}
          <div className="mb-3">
            <div className="flex justify-between text-sm mb-1">
              <span>تقدم المهام</span>
              <span>{stats.completedTasks}/{stats.totalTasks}</span>
            </div>
            <Progress value={stats.progressPercentage} className="h-2" />
          </div>

          {/* إحصائيات سريعة */}
          <div className="flex gap-4 text-xs">
            {stats.pendingTasks > 0 && (
              <div className="flex items-center gap-1 text-yellow-600">
                <AlertCircle className="h-3 w-3" />
                <span>{stats.pendingTasks} قيد الانتظار</span>
              </div>
            )}
            {stats.inProgressTasks > 0 && (
              <div className="flex items-center gap-1 text-blue-600">
                <Clock className="h-3 w-3" />
                <span>{stats.inProgressTasks} قيد التنفيذ</span>
              </div>
            )}
            {stats.blockedTasks > 0 && (
              <div className="flex items-center gap-1 text-red-600">
                <AlertCircle className="h-3 w-3" />
                <span>{stats.blockedTasks} متوقف</span>
              </div>
            )}
          </div>

          {/* السعر */}
          <div className="mt-3 pt-3 border-t flex justify-between items-center">
            <span className="text-sm text-muted-foreground">إجمالي الحجز</span>
            <span className="font-bold text-lg">{project.totalPrice} ر.س</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

// Skeleton للتحميل
function ProjectCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div>
            <Skeleton className="h-6 w-40 mb-2" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-6 w-20" />
        </div>
        <Skeleton className="h-4 w-48 mb-3" />
        <Skeleton className="h-2 w-full mb-3" />
        <Skeleton className="h-4 w-32" />
      </CardContent>
    </Card>
  );
}

export default function VendorProjects() {
  const [activeTab, setActiveTab] = useState("upcoming");
  
  const { data, isLoading, error } = trpc.project.getVendorProjects.useQuery();

  if (error) {
    return (
      <div className="container py-8">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-red-800 mb-2">حدث خطأ</h3>
            <p className="text-red-600">{error.message}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* الرأس */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="container py-4">
          <div className="flex items-center gap-4">
            <Link href="/nasaq/dashboard">
              <Button variant="ghost" size="icon">
                <ChevronLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold">مشاريعي</h1>
              <p className="text-sm text-muted-foreground">إدارة الحجوزات والمهام</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-6">
        {/* ملخص الإحصائيات */}
        {data && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-3xl font-bold text-primary">{data.summary.total}</div>
                <div className="text-sm text-muted-foreground">إجمالي المشاريع</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-3xl font-bold text-yellow-600">{data.summary.upcoming}</div>
                <div className="text-sm text-muted-foreground">قادمة</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-3xl font-bold text-blue-600">{data.summary.ongoing}</div>
                <div className="text-sm text-muted-foreground">جارية</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-3xl font-bold text-green-600">{data.summary.past}</div>
                <div className="text-sm text-muted-foreground">مكتملة</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* التبويبات */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full grid grid-cols-3 mb-6">
            <TabsTrigger value="upcoming" className="gap-2">
              <Calendar className="h-4 w-4" />
              قادمة ({data?.summary.upcoming || 0})
            </TabsTrigger>
            <TabsTrigger value="ongoing" className="gap-2">
              <Clock className="h-4 w-4" />
              جارية ({data?.summary.ongoing || 0})
            </TabsTrigger>
            <TabsTrigger value="past" className="gap-2">
              <CheckCircle2 className="h-4 w-4" />
              مكتملة ({data?.summary.past || 0})
            </TabsTrigger>
          </TabsList>

          {isLoading ? (
            <div className="grid gap-4">
              {[1, 2, 3].map(i => <ProjectCardSkeleton key={i} />)}
            </div>
          ) : (
            <>
              <TabsContent value="upcoming">
                {data?.upcoming.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="font-bold mb-2">لا توجد مشاريع قادمة</h3>
                      <p className="text-sm text-muted-foreground">ستظهر هنا الحجوزات القادمة</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4">
                    {data?.upcoming.map(({ project, stats }) => (
                      <ProjectCard key={project.id} project={project} stats={stats} />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="ongoing">
                {data?.ongoing.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="font-bold mb-2">لا توجد مشاريع جارية</h3>
                      <p className="text-sm text-muted-foreground">ستظهر هنا الحجوزات الجارية حالياً</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4">
                    {data?.ongoing.map(({ project, stats }) => (
                      <ProjectCard key={project.id} project={project} stats={stats} />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="past">
                {data?.past.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <CheckCircle2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="font-bold mb-2">لا توجد مشاريع مكتملة</h3>
                      <p className="text-sm text-muted-foreground">ستظهر هنا الحجوزات المكتملة</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4">
                    {data?.past.map(({ project, stats }) => (
                      <ProjectCard key={project.id} project={project} stats={stats} />
                    ))}
                  </div>
                )}
              </TabsContent>
            </>
          )}
        </Tabs>
      </div>
    </div>
  );
}
