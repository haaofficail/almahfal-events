import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, FolderKanban, AlertCircle, Calendar, User, DollarSign } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";

export default function VendorProjects() {
  const [statusFilter, setStatusFilter] = useState("all");
  const { data, isLoading, error } = trpc.project.getVendorProjects.useQuery();

  const projectsList: any[] = Array.isArray(data) ? data : (data as any)?.all?.map((item: any) => ({ ...item.project, stats: item.stats })) || [];
  const filtered = statusFilter === "all"
    ? projectsList
    : projectsList.filter((p: any) => p.status === statusFilter);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending": return <Badge className="bg-blue-100 text-[color:var(--nasaq-primary-dark)]">جديد</Badge>;
      case "confirmed": return <Badge className="bg-yellow-100 text-yellow-700">قيد التنفيذ</Badge>;
      case "completed": return <Badge className="bg-emerald-100 text-emerald-700">مكتمل</Badge>;
      case "cancelled": return <Badge className="bg-red-100 text-red-700">ملغي</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-5">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <FolderKanban className="w-6 h-6 text-purple-600" />
          المشاريع
        </h1>
        <p className="text-gray-500 text-sm mt-1">إدارة مشاريعك وتتبع حالتها</p>
      </div>

      {/* Filter */}
      <Card className="p-4 mb-6">
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">الحالة:</span>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">الكل</SelectItem>
              <SelectItem value="pending">جديد</SelectItem>
              <SelectItem value="confirmed">قيد التنفيذ</SelectItem>
              <SelectItem value="completed">مكتمل</SelectItem>
              <SelectItem value="cancelled">ملغي</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
          <p className="mr-4 text-lg text-gray-600">جاري تحميل المشاريع...</p>
        </div>
      ) : error ? (
        <Card className="p-12 text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">حدث خطأ</h3>
          <p className="text-gray-500 text-sm">لم نتمكن من جلب المشاريع. يرجى المحاولة لاحقاً.</p>
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <FolderKanban className="w-16 h-14 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">لا توجد مشاريع</h3>
          <p className="text-gray-500 text-sm">ستظهر مشاريعك هنا عند إنشائها</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project: any) => (
            <Card key={project.id} className="p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-bold text-gray-900 truncate flex-1">{project.name || project.title || "مشروع"}</h3>
                {getStatusBadge(project.status)}
              </div>

              {project.description && (
                <p className="text-sm text-gray-500 line-clamp-2 mb-4">{project.description}</p>
              )}

              <div className="space-y-2 text-sm text-gray-600">
                {project.customerName && (
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400" />
                    <span>{project.customerName}</span>
                  </div>
                )}
                {project.date && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span>{new Date(project.date).toLocaleDateString("ar-SA")}</span>
                  </div>
                )}
                {project.budget && (
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-gray-400" />
                    <span>{Number(project.budget).toLocaleString("ar-SA")} ر.س</span>
                  </div>
                )}
              </div>

              {project.stats && (
                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-4 text-xs text-gray-400">
                  <span>المهام: {project.stats.totalTasks || 0}</span>
                  <span>المكتملة: {project.stats.completedTasks || 0}</span>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
