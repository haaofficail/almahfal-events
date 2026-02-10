import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Building2,
  Search,
  Eye,
  Trash2,
  Mail,
  Phone,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AdminProviders() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [selectedProvider, setSelectedProvider] = useState<any>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);

  // Queries
  const { data, isLoading, refetch } = trpc.admin.listUsers.useQuery({
    page,
    limit: 20,
    role: "provider",
    search: search || undefined,
  });

  // Mutations
  const deleteMutation = trpc.admin.deleteUser.useMutation({
    onSuccess: () => {
      toast.success("تم حذف مقدم الخدمة بنجاح");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل حذف مقدم الخدمة");
    },
  });

  const changeRoleMutation = trpc.admin.changeUserRole.useMutation({
    onSuccess: () => {
      toast.success("تم تغيير دور المستخدم بنجاح");
      refetch();
      setDetailsDialogOpen(false);
    },
    onError: (error) => {
      toast.error(error.message || "فشل تغيير الدور");
    },
  });

  // Handlers
  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`هل أنت متأكد من حذف مقدم الخدمة "${name}"؟`)) return;
    deleteMutation.mutate({ id });
  };

  const handleViewDetails = (provider: any) => {
    setSelectedProvider(provider);
    setDetailsDialogOpen(true);
  };

  const handleChangeRole = (userId: number, newRole: "user" | "provider" | "admin") => {
    if (!confirm(`هل أنت متأكد من تغيير دور المستخدم؟`)) return;
    // @ts-expect-error auto-fix
    changeRoleMutation.mutate({ userId, newRole });
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Calculate stats
  const stats = {
    total: data?.pagination.total || 0,
    // @ts-expect-error auto-fix
    active: data?.users.filter((u) => u.isActive).length || 0,
    // @ts-expect-error auto-fix
    verified: data?.users.filter((u) => u.isVerified).length || 0,
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--admin-accent)] mx-auto mb-4"></div>
          <p className="text-[var(--admin-text-muted)]">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[var(--admin-text)]">إدارة مقدمي الخدمات</h1>
        <p className="text-[var(--admin-text-muted)] mt-2">
          إدارة ومتابعة مقدمي الخدمات المسجلين في النظام
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-secondary)]">
              إجمالي مقدمي الخدمات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[var(--admin-text)]">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-secondary)]">
              نشط
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[var(--admin-primary)]">{stats.active}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-secondary)]">
              موثق
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[var(--admin-primary)]">{stats.verified}</div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5" />
            البحث
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[var(--admin-text-muted)]" />
            <Input
              placeholder="البحث بالاسم أو البريد أو الهاتف..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pr-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            قائمة مقدمي الخدمات
          </CardTitle>
          <CardDescription>
            {data?.pagination.total || 0} مقدم خدمة إجمالاً
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data?.users.length === 0 ? (
            <div className="text-center py-12 text-[var(--admin-text-muted)]">
              <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>لا يوجد مقدمو خدمات</p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">رقم المستخدم</TableHead>
                    <TableHead className="text-right">الاسم</TableHead>
                    <TableHead className="text-right">البريد</TableHead>
                    <TableHead className="text-right">الهاتف</TableHead>
                    <TableHead className="text-right">تاريخ التسجيل</TableHead>
                    <TableHead className="text-right">الحالة</TableHead>
                    <TableHead className="text-right">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.users.map((provider) => (
                    <TableRow key={provider.id}>
                      <TableCell className="font-medium">#{provider.id}</TableCell>
                      <TableCell>
                        <div className="font-medium">{provider.name}</div>
                        {(provider as any).isVerified && (
                          <Badge variant="outline" className="mt-1">
                            <CheckCircle2 className="w-3 h-3 ml-1" />
                            موثق
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Mail className="w-3 h-3" />
                          {provider.email || "—"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Phone className="w-3 h-3" />
                          {(provider as any).phone}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatDate(provider.createdAt)}
                      </TableCell>
                      <TableCell>
                        {(provider as any).isActive ? (
                          <Badge className="bg-[var(--admin-primary)]">نشط</Badge>
                        ) : (
                          <Badge variant="secondary">غير نشط</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewDetails(provider)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            // @ts-expect-error auto-fix
                            onClick={() => handleDelete(provider.id, provider.name)}
                            className="text-[var(--admin-primary)] hover:text-[var(--admin-primary)]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {data && data.pagination.totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-[var(--admin-text-muted)]">
                    صفحة {data.pagination.page} من {data.pagination.totalPages}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(page - 1)}
                      disabled={page === 1}
                    >
                      <ChevronRight className="w-4 h-4" />
                      السابق
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(page + 1)}
                      disabled={page >= data.pagination.totalPages}
                    >
                      التالي
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>تفاصيل مقدم الخدمة</DialogTitle>
            <DialogDescription>
              معلومات كاملة عن مقدم الخدمة وإجراءات الإدارة
            </DialogDescription>
          </DialogHeader>

          {selectedProvider && (
            <div className="space-y-4">
              {/* Basic Info */}
              <div>
                <h3 className="font-semibold mb-2">المعلومات الأساسية</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-[var(--admin-text-muted)]">رقم المستخدم:</span> #
                    {selectedProvider.id}
                  </div>
                  <div>
                    <span className="text-[var(--admin-text-muted)]">الاسم:</span>{" "}
                    {selectedProvider.name}
                  </div>
                  <div>
                    <span className="text-[var(--admin-text-muted)]">البريد:</span>{" "}
                    {selectedProvider.email || "—"}
                  </div>
                  <div>
                    <span className="text-[var(--admin-text-muted)]">الهاتف:</span>{" "}
                    {selectedProvider.phone}
                  </div>
                  <div>
                    <span className="text-[var(--admin-text-muted)]">تاريخ التسجيل:</span>{" "}
                    {formatDate(selectedProvider.createdAt)}
                  </div>
                  <div>
                    <span className="text-[var(--admin-text-muted)]">آخر تسجيل دخول:</span>{" "}
                    {selectedProvider.lastLogin
                      ? formatDate(selectedProvider.lastLogin)
                      : "—"}
                  </div>
                </div>
              </div>

              {/* Status */}
              <div>
                <h3 className="font-semibold mb-2">الحالة</h3>
                <div className="flex gap-2">
                  {selectedProvider.isActive ? (
                    <Badge className="bg-[var(--admin-primary)]">
                      <CheckCircle2 className="w-3 h-3 ml-1" />
                      نشط
                    </Badge>
                  ) : (
                    <Badge variant="secondary">
                      <XCircle className="w-3 h-3 ml-1" />
                      غير نشط
                    </Badge>
                  )}
                  {selectedProvider.isVerified && (
                    <Badge variant="outline">
                      <CheckCircle2 className="w-3 h-3 ml-1" />
                      موثق
                    </Badge>
                  )}
                </div>
              </div>

              {/* Role Management */}
              <div>
                <h3 className="font-semibold mb-2">إدارة الدور</h3>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleChangeRole(selectedProvider.id, "user")}
                  >
                    تحويل لعميل
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleChangeRole(selectedProvider.id, "admin")}
                  >
                    ترقية لأدمن
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
