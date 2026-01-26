import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft,
  FolderOpen,
  ListTodo,
  FileText,
  Bell,
  ChevronLeft
} from "lucide-react";

export default function MyProjects() {
  const { user, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("active");
  
  // جلب المشاريع من project router
  const { data: projectsData, isLoading } = trpc.project.getMyProjects.useQuery(
    undefined,
    { enabled: !!user }
  );

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <p className="text-gray-600 mb-4">يرجى تسجيل الدخول لعرض مشاريعك</p>
            <Link href="/auth/login">
              <Button>تسجيل الدخول</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const projects = projectsData?.all || [];
  
  // تصنيف المشاريع
  const activeProjects = projects.filter((p: any) => 
    ["pending", "confirmed"].includes(p.project.status)
  );
  const completedProjects = projects.filter((p: any) => p.project.status === "completed");
  const cancelledProjects = projects.filter((p: any) => 
    ["cancelled", "rejected"].includes(p.project.status)
  );

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      pending: { label: "في الانتظار", variant: "secondary" },
      confirmed: { label: "مؤكد", variant: "default" },
      completed: { label: "مكتمل", variant: "outline" },
      cancelled: { label: "ملغي", variant: "destructive" },
      rejected: { label: "مرفوض", variant: "destructive" },
    };
    const config = statusMap[status] || { label: status, variant: "secondary" as const };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  const getDaysUntil = (timestamp: number) => {
    const now = Date.now();
    const diff = timestamp - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    if (days < 0) return "انتهى";
    if (days === 0) return "اليوم";
    if (days === 1) return "غداً";
    return `بعد ${days} يوم`;
  };

  const ProjectCard = ({ item }: { item: any }) => {
    const project = item.project;
    const stats = item.stats;
    return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <FolderOpen className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-lg">{project.name}</h3>
            </div>
            <p className="text-sm text-gray-500">{project.serviceName}</p>
          </div>
          {getStatusBadge(project.status)}
        </div>

        {/* معلومات التاريخ */}
        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span>{formatDate(project.startDate)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span className={stats.daysUntilStart <= 3 ? "text-orange-600 font-medium" : ""}>
              {getDaysUntil(project.startDate)}
            </span>
          </div>
        </div>

        {/* شريط التقدم */}
        <div className="mb-3">
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="text-gray-600">تقدم المهام</span>
            <span className="font-medium">{stats.progressPercentage}%</span>
          </div>
          <Progress value={stats.progressPercentage} className="h-2" />
        </div>

        {/* إحصائيات سريعة */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="bg-gray-50 rounded p-2 text-center">
            <ListTodo className="h-4 w-4 mx-auto mb-1 text-blue-600" />
            <p className="text-xs text-gray-500">المهام</p>
            <p className="font-semibold text-sm">{stats.completedTasks}/{stats.totalTasks}</p>
          </div>
          <div className="bg-gray-50 rounded p-2 text-center">
            <FileText className="h-4 w-4 mx-auto mb-1 text-green-600" />
            <p className="text-xs text-gray-500">الفاتورة</p>
            <p className="font-semibold text-sm">{project.paymentStatus === "paid" ? "مدفوعة" : "معلقة"}</p>
          </div>
          <div className="bg-gray-50 rounded p-2 text-center">
            <Clock className="h-4 w-4 mx-auto mb-1 text-orange-600" />
            <p className="text-xs text-gray-500">الأيام</p>
            <p className="font-semibold text-sm">{stats.daysUntilStart > 0 ? stats.daysUntilStart : 0}</p>
          </div>
        </div>

        {/* زر التفاصيل */}
        <Link href={`/booking-details/${project.id}`}>
          <Button variant="outline" className="w-full">
            عرض تفاصيل المشروع
            <ChevronLeft className="h-4 w-4 mr-2" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
  };

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold">مشاريعي</h1>
              <p className="text-sm text-gray-500">إدارة ومتابعة جميع حجوزاتك</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* إحصائيات عامة */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-primary">{activeProjects.length}</div>
              <p className="text-sm text-gray-500">مشاريع نشطة</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-green-600">{completedProjects.length}</div>
              <p className="text-sm text-gray-500">مكتملة</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-gray-400">{projects.length}</div>
              <p className="text-sm text-gray-500">إجمالي</p>
            </CardContent>
          </Card>
        </div>

        {/* التبويبات */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full mb-4">
            <TabsTrigger value="active" className="flex-1">
              نشطة ({activeProjects.length})
            </TabsTrigger>
            <TabsTrigger value="completed" className="flex-1">
              مكتملة ({completedProjects.length})
            </TabsTrigger>
            <TabsTrigger value="cancelled" className="flex-1">
              ملغية ({cancelledProjects.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active">
            {activeProjects.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <FolderOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500 mb-4">لا توجد مشاريع نشطة حالياً</p>
                  <Link href="/marketplace">
                    <Button>تصفح الخدمات</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {activeProjects.map((item: any) => (
                  <ProjectCard key={item.project.id} item={item} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed">
            {completedProjects.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">لا توجد مشاريع مكتملة</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {completedProjects.map((item: any) => (
                  <ProjectCard key={item.project.id} item={item} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="cancelled">
            {cancelledProjects.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <AlertCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">لا توجد مشاريع ملغية</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {cancelledProjects.map((item: any) => (
                  <ProjectCard key={item.project.id} item={item} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
