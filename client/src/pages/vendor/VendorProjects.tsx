import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { 
  FolderKanban, Search, Plus, Calendar, User, DollarSign,
  Clock, CheckCircle, XCircle, AlertCircle, Edit2, Trash2,
  Eye, MoreVertical, Download, TrendingUp, Loader2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const PROJECT_STATUS = {
  pending: { label: "جديد", color: "bg-[var(--nasaq-primary)]", textColor: "text-[var(--nasaq-primary)]" },
  in_progress: { label: "قيد التنفيذ", color: "bg-[var(--nasaq-primary)]", textColor: "text-[var(--nasaq-primary)]" },
  completed: { label: "مكتمل", color: "bg-[var(--nasaq-primary)]", textColor: "text-[var(--nasaq-primary)]" },
  cancelled: { label: "ملغي", color: "bg-[var(--nasaq-primary)]", textColor: "text-[var(--nasaq-primary)]" },
  on_hold: { label: "معلق", color: "nasaq-bg-page0", textColor: "nasaq-text-sec" },
};

export default function VendorProjects() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [projectDialog, setProjectDialog] = useState<{ open: boolean; project: any | null }>({ 
    open: false, 
    project: null 
  });
  const [detailsDialog, setDetailsDialog] = useState<{ open: boolean; project: any | null }>({ 
    open: false, 
    project: null 
  });
  const [projectForm, setProjectForm] = useState({
    name: "",
    description: "",
    customerName: "",
    customerPhone: "",
    budget: "",
    startDate: "",
    endDate: "",
    status: "pending" as keyof typeof PROJECT_STATUS,
  });

  // Queries
  const { data: projects, isLoading, refetch } = trpc.project.getVendorProjects.useQuery();
  const { data: stats } = trpc.project.getProjectsStats.useQuery();

  // Mutations
  const createProject = trpc.project.createProject.useMutation({
    onSuccess: () => {
      toast.success("تم إنشاء المشروع بنجاح");
      setProjectDialog({ open: false, project: null });
      resetForm();
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل إنشاء المشروع");
    },
  });

  const updateProject = trpc.project.updateProject.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث المشروع بنجاح");
      setProjectDialog({ open: false, project: null });
      resetForm();
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل تحديث المشروع");
    },
  });

  const deleteProject = trpc.project.deleteProject.useMutation({
    onSuccess: () => {
      toast.success("تم حذف المشروع بنجاح");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل حذف المشروع");
    },
  });

  const updateStatus = trpc.project.updateProjectStatus.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث حالة المشروع");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل تحديث الحالة");
    },
  });

  const projectsList = Array.isArray(projects) 
    ? projects 
    : (projects as any)?.all?.map?.((item: any) => ({ ...item.project, stats: item.stats })) || [];

  const filteredProjects = projectsList.filter((project: any) => {
    const matchesSearch = project.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         project.customerName?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || project.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const resetForm = () => {
    setProjectForm({
      name: "",
      description: "",
      customerName: "",
      customerPhone: "",
      budget: "",
      startDate: "",
      endDate: "",
      status: "pending",
    });
  };

  const handleOpenDialog = (project: any | null = null) => {
    if (project) {
      setProjectForm({
        name: project.name || "",
        description: project.description || "",
        customerName: project.customerName || "",
        customerPhone: project.customerPhone || "",
        budget: project.budget?.toString() || "",
        startDate: project.startDate ? new Date(project.startDate).toISOString().split('T')[0] : "",
        endDate: project.endDate ? new Date(project.endDate).toISOString().split('T')[0] : "",
        status: project.status || "pending",
      });
    } else {
      resetForm();
    }
    setProjectDialog({ open: true, project });
  };

  const handleSubmit = () => {
    if (!projectForm.name.trim() || !projectForm.customerName.trim()) {
      toast.error("يرجى إدخال اسم المشروع واسم العميل");
      return;
    }

    const data = {
      ...projectForm,
      budget: projectForm.budget ? parseFloat(projectForm.budget) : undefined,
    };

    if (projectDialog.project) {
      updateProject.mutate({ projectId: projectDialog.project.id, ...data });
    } else {
      // @ts-expect-error auto-fix
      createProject.mutate(data);
    }
  };

  const handleDelete = (projectId: number) => {
    if (confirm("هل أنت متأكد من حذف هذا المشروع؟")) {
      deleteProject.mutate({ projectId });
    }
  };

  const handleStatusChange = (projectId: number, status: string) => {
    // @ts-expect-error auto-fix
    updateStatus.mutate({ projectId, status });
  };

  const handleExport = () => {
    if (!filteredProjects || filteredProjects.length === 0) {
      toast.error("لا توجد بيانات للتصدير");
      return;
    }

    const csv = [
      ["ID", "الاسم", "العميل", "الميزانية", "الحالة", "تاريخ البدء", "تاريخ الانتهاء"].join(","),
      ...filteredProjects.map((p: any) => [
        p.id,
        `"${p.name}"`,
        `"${p.customerName}"`,
        p.budget || 0,
        PROJECT_STATUS[p.status as keyof typeof PROJECT_STATUS]?.label || p.status,
        p.startDate ? new Date(p.startDate).toLocaleDateString('ar-SA') : "-",
        p.endDate ? new Date(p.endDate).toLocaleDateString('ar-SA') : "-"
      ].join(","))
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `projects_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success("تم تصدير البيانات بنجاح");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="nasaq-text-sec">جارٍ تحميل المشاريع...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <FolderKanban className="w-8 h-8 text-[var(--nasaq-primary)]" />
            المشاريع
          </h1>
          <p className="nasaq-text-sec mt-2">
            إدارة مشاريعك وتتبع حالتها
          </p>
        </div>
        <Button onClick={() => handleOpenDialog()}>
          <Plus className="w-4 h-4 ml-2" />
          مشروع جديد
        </Button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="nasaq-bg-surface rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm nasaq-text-sec">إجمالي المشاريع</p>
                <p className="text-2xl font-bold mt-1">{toArabicNumber(stats.total)}</p>
              </div>
              <FolderKanban className="w-10 h-10 text-primary opacity-20" />
            </div>
          </div>

          <div className="nasaq-bg-surface rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm nasaq-text-sec">قيد التنفيذ</p>
                // @ts-expect-error auto-fix
                <p className="text-2xl font-bold mt-1 text-[var(--nasaq-primary)]">{toArabicNumber(stats.active)}</p>
              </div>
              <Clock className="w-10 h-10 text-[var(--nasaq-primary)] opacity-20" />
            </div>
          </div>

          <div className="nasaq-bg-surface rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm nasaq-text-sec">مكتملة</p>
                <p className="text-2xl font-bold mt-1 text-[var(--nasaq-primary)]">{toArabicNumber(stats.completed)}</p>
              </div>
              <CheckCircle className="w-10 h-10 text-[var(--nasaq-primary)] opacity-20" />
            </div>
          </div>

          <div className="nasaq-bg-surface rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm nasaq-text-sec">ملغية</p>
                <p className="text-2xl font-bold mt-1 text-[var(--nasaq-primary)]">{toArabicNumber(stats.cancelled)}</p>
              </div>
              <XCircle className="w-10 h-10 text-[var(--nasaq-primary)] opacity-20" />
            </div>
          </div>

          <div className="nasaq-bg-surface rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm nasaq-text-sec">إجمالي الميزانية</p>
                // @ts-expect-error auto-fix
                <p className="text-2xl font-bold mt-1">{toArabicNumber(stats.total)} ر.س</p>
              </div>
              <DollarSign className="w-10 h-10 text-primary opacity-20" />
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="nasaq-bg-surface rounded-lg border p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 nasaq-text-sec" />
              <Input
                placeholder="بحث بالاسم أو العميل..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="الحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الحالات</SelectItem>
              {Object.entries(PROJECT_STATUS).map(([key, value]) => (
                <SelectItem key={key} value={key}>
                  {value.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t">
          <p className="text-sm nasaq-text-sec">
            عرض {toArabicNumber(filteredProjects.length)} من {toArabicNumber(projectsList.length)} مشروع
          </p>
          <Button onClick={handleExport} variant="outline" size="sm">
            <Download className="w-4 h-4 ml-2" />
            تصدير CSV
          </Button>
        </div>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProjects.map((project: any) => {
            const statusInfo = PROJECT_STATUS[project.status as keyof typeof PROJECT_STATUS] || PROJECT_STATUS.pending;
            
            return (
              <div key={project.id} className="nasaq-bg-surface rounded-lg border p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-lg truncate">{project.name}</h3>
                    <Badge className={`${statusInfo.color} text-white mt-1`}>
                      {statusInfo.label}
                    </Badge>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setDetailsDialog({ open: true, project })}>
                        <Eye className="w-4 h-4 ml-2" />
                        عرض التفاصيل
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleOpenDialog(project)}>
                        <Edit2 className="w-4 h-4 ml-2" />
                        تعديل
                      </DropdownMenuItem>
                      
                      <DropdownMenuSeparator />
                      
                      <DropdownMenuItem onClick={() => handleStatusChange(project.id, 'in_progress')}>
                        قيد التنفيذ
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleStatusChange(project.id, 'completed')}>
                        إكمال
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleStatusChange(project.id, 'on_hold')}>
                        تعليق
                      </DropdownMenuItem>
                      
                      <DropdownMenuSeparator />
                      
                      <DropdownMenuItem 
                        onClick={() => handleDelete(project.id)}
                        className="text-destructive"
                      >
                        <Trash2 className="w-4 h-4 ml-2" />
                        حذف
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {project.description && (
                  <p className="text-sm nasaq-text-sec line-clamp-2 mb-3">
                    {project.description}
                  </p>
                )}

                <div className="space-y-2 text-sm">
                  {project.customerName && (
                    <div className="flex items-center gap-2 nasaq-text-sec">
                      <User className="w-4 h-4" />
                      <span>{project.customerName}</span>
                    </div>
                  )}
                  
                  {project.budget && (
                    <div className="flex items-center gap-2 nasaq-text-sec">
                      <DollarSign className="w-4 h-4" />
                      <span>{toArabicNumber(project.budget)} ر.س</span>
                    </div>
                  )}
                  
                  {project.startDate && (
                    <div className="flex items-center gap-2 nasaq-text-sec">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(project.startDate).toLocaleDateString('ar-SA')}</span>
                    </div>
                  )}
                </div>

                {project.stats && (
                  <div className="mt-3 pt-3 border-t flex items-center gap-4 text-xs nasaq-text-sec">
                    <span>المهام: {toArabicNumber(project.stats.totalTasks || 0)}</span>
                    <span>المكتملة: {toArabicNumber(project.stats.completedTasks || 0)}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 nasaq-bg-surface rounded-lg border">
          <FolderKanban className="w-16 h-16 mx-auto mb-4 nasaq-text-sec opacity-20" />
          <h3 className="text-lg font-semibold mb-2">لا توجد مشاريع</h3>
          <p className="nasaq-text-sec mb-4">
            {searchQuery || statusFilter !== "all"
              ? "لم يتم العثور على نتائج مطابقة"
              : "ابدأ بإنشاء مشروعك الأول"}
          </p>
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="w-4 h-4 ml-2" />
            مشروع جديد
          </Button>
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={projectDialog.open} onOpenChange={(open) => setProjectDialog({ ...projectDialog, open })}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {projectDialog.project ? 'تعديل المشروع' : 'مشروع جديد'}
            </DialogTitle>
            <DialogDescription>
              {projectDialog.project ? 'تحديث معلومات المشروع' : 'إنشاء مشروع جديد'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">اسم المشروع *</Label>
                <Input
                  id="name"
                  placeholder="اسم المشروع"
                  value={projectForm.name}
                  onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">الحالة</Label>
                <Select 
                  value={projectForm.status} 
                  onValueChange={(value: any) => setProjectForm({ ...projectForm, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PROJECT_STATUS).map(([key, value]) => (
                      <SelectItem key={key} value={key}>
                        {value.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">الوصف</Label>
              <Textarea
                id="description"
                placeholder="وصف المشروع"
                value={projectForm.description}
                onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customerName">اسم العميل *</Label>
                <Input
                  id="customerName"
                  placeholder="اسم العميل"
                  value={projectForm.customerName}
                  onChange={(e) => setProjectForm({ ...projectForm, customerName: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customerPhone">هاتف العميل</Label>
                <Input
                  id="customerPhone"
                  placeholder="05xxxxxxxx"
                  value={projectForm.customerPhone}
                  onChange={(e) => setProjectForm({ ...projectForm, customerPhone: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="budget">الميزانية (ر.س)</Label>
                <Input
                  id="budget"
                  type="number"
                  placeholder="0"
                  value={projectForm.budget}
                  onChange={(e) => setProjectForm({ ...projectForm, budget: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="startDate">تاريخ البدء</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={projectForm.startDate}
                  onChange={(e) => setProjectForm({ ...projectForm, startDate: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endDate">تاريخ الانتهاء</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={projectForm.endDate}
                  onChange={(e) => setProjectForm({ ...projectForm, endDate: e.target.value })}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setProjectDialog({ open: false, project: null })}>
              إلغاء
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={createProject.isPending || updateProject.isPending}
            >
              {projectDialog.project ? 'تحديث' : 'إنشاء'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Details Dialog */}
      <Dialog open={detailsDialog.open} onOpenChange={(open) => setDetailsDialog({ ...detailsDialog, open })}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>تفاصيل المشروع</DialogTitle>
          </DialogHeader>

          {detailsDialog.project && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 p-4 nasaq-bg-light rounded-lg">
                <div>
                  <p className="text-sm nasaq-text-sec">اسم المشروع</p>
                  <p className="font-semibold">{detailsDialog.project.name}</p>
                </div>
                <div>
                  <p className="text-sm nasaq-text-sec">الحالة</p>
                  <Badge className={`${PROJECT_STATUS[detailsDialog.project.status as keyof typeof PROJECT_STATUS]?.color || 'nasaq-bg-page0'} text-white`}>
                    {PROJECT_STATUS[detailsDialog.project.status as keyof typeof PROJECT_STATUS]?.label || detailsDialog.project.status}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm nasaq-text-sec">العميل</p>
                  <p className="font-semibold">{detailsDialog.project.customerName}</p>
                </div>
                <div>
                  <p className="text-sm nasaq-text-sec">الهاتف</p>
                  <p className="font-semibold" dir="ltr">{detailsDialog.project.customerPhone || "-"}</p>
                </div>
                <div>
                  <p className="text-sm nasaq-text-sec">الميزانية</p>
                  <p className="font-semibold">{toArabicNumber(detailsDialog.project.budget || 0)} ر.س</p>
                </div>
                <div>
                  <p className="text-sm nasaq-text-sec">تاريخ البدء</p>
                  <p className="font-semibold">
                    {detailsDialog.project.startDate 
                      ? new Date(detailsDialog.project.startDate).toLocaleDateString('ar-SA') 
                      : "-"}
                  </p>
                </div>
              </div>

              {detailsDialog.project.description && (
                <div>
                  <h4 className="font-semibold mb-2">الوصف</h4>
                  <p className="nasaq-text-sec p-3 nasaq-bg-light rounded-lg">
                    {detailsDialog.project.description}
                  </p>
                </div>
              )}

              {detailsDialog.project.stats && (
                <div>
                  <h4 className="font-semibold mb-2">الإحصائيات</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 nasaq-bg-light rounded-lg">
                      <p className="text-sm nasaq-text-sec">إجمالي المهام</p>
                      <p className="text-2xl font-bold">{toArabicNumber(detailsDialog.project.stats.totalTasks || 0)}</p>
                    </div>
                    <div className="p-3 nasaq-bg-light rounded-lg">
                      <p className="text-sm nasaq-text-sec">المهام المكتملة</p>
                      <p className="text-2xl font-bold text-[var(--nasaq-primary)]">{toArabicNumber(detailsDialog.project.stats.completedTasks || 0)}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
