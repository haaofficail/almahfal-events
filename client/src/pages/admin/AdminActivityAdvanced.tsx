/**
 * صفحة سجل النشاط والأمان المتقدمة
 * Advanced Activity Log & Security Page
 */

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Activity, Shield, Users, Lock, AlertTriangle, Eye,
  Search, Filter, RefreshCw, ChevronLeft, ChevronRight,
  Clock, User, Globe, Monitor, Smartphone, Key,
  CheckCircle, XCircle, LogIn, LogOut, Settings,
  FileText, Trash2, Edit, Plus, Download
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// قائمة الصلاحيات المتاحة
const AVAILABLE_PERMISSIONS = [
  { key: "users.view", label: "عرض المستخدمين", category: "المستخدمين" },
  { key: "users.create", label: "إنشاء مستخدم", category: "المستخدمين" },
  { key: "users.edit", label: "تعديل مستخدم", category: "المستخدمين" },
  { key: "users.delete", label: "حذف مستخدم", category: "المستخدمين" },
  { key: "vendors.view", label: "عرض الموردين", category: "الموردين" },
  { key: "vendors.approve", label: "الموافقة على الموردين", category: "الموردين" },
  { key: "vendors.suspend", label: "تعليق الموردين", category: "الموردين" },
  { key: "bookings.view", label: "عرض الحجوزات", category: "الحجوزات" },
  { key: "bookings.manage", label: "إدارة الحجوزات", category: "الحجوزات" },
  { key: "finance.view", label: "عرض المالية", category: "المالية" },
  { key: "finance.withdraw", label: "معالجة السحب", category: "المالية" },
  { key: "settings.view", label: "عرض الإعدادات", category: "الإعدادات" },
  { key: "settings.edit", label: "تعديل الإعدادات", category: "الإعدادات" },
  { key: "reports.view", label: "عرض التقارير", category: "التقارير" },
  { key: "reports.export", label: "تصدير التقارير", category: "التقارير" },
];

// مكون بطاقة سجل النشاط
function ActivityLogCard({ log }: { log: any }) {
  const actionColors: Record<string, string> = {
    login: "bg-green-100 text-green-700",
    logout: "bg-gray-100 text-gray-700",
    create: "bg-blue-100 text-blue-700",
    update: "bg-yellow-100 text-yellow-700",
    delete: "bg-red-100 text-red-700",
    view: "bg-purple-100 text-purple-700",
  };

  const actionIcons: Record<string, any> = {
    login: LogIn,
    logout: LogOut,
    create: Plus,
    update: Edit,
    delete: Trash2,
    view: Eye,
  };

  const ActionIcon = actionIcons[log.action] || Activity;

  return (
    <div className="flex items-start gap-4 p-4 border-b last:border-b-0 hover:bg-muted/50">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${actionColors[log.action] || 'bg-gray-100'}`}>
        <ActionIcon className="h-5 w-5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-medium">{log.user_name || 'مستخدم غير معروف'}</span>
          <Badge variant="outline" className="text-xs">{log.action}</Badge>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-1">{log.description}</p>
        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {new Date(log.created_at).toLocaleString('ar-SA')}
          </span>
          <span className="flex items-center gap-1">
            <Globe className="h-3 w-3" />
            {log.ip_address || 'غير معروف'}
          </span>
          <span className="flex items-center gap-1">
            {log.device_type === 'mobile' ? <Smartphone className="h-3 w-3" /> : <Monitor className="h-3 w-3" />}
            {log.device_type || 'غير معروف'}
          </span>
        </div>
      </div>
      <div className="text-left text-xs text-muted-foreground">
        {log.entity_type && (
          <Badge variant="outline">{log.entity_type}</Badge>
        )}
      </div>
    </div>
  );
}

// مكون بطاقة الصلاحية
function PermissionCard({ permission, onEdit, onDelete }: {
  permission: any;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
              <Key className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <h4 className="font-semibold">{permission.name || permission.label}</h4>
              <p className="text-sm text-muted-foreground">{permission.code || permission.key}</p>
            </div>
          </div>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {permission.description || permission.category || 'لا يوجد وصف'}
        </p>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex-1" onClick={onEdit}>
            <Edit className="h-4 w-4 ml-1" />
            تعديل
          </Button>
          <Button variant="ghost" size="sm" className="text-red-600" onClick={onDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// مكون بطاقة الدور
function RoleCard({ role, onEdit, onDelete }: {
  role: any;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <Shield className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h4 className="font-semibold">{role.name}</h4>
              <p className="text-sm text-muted-foreground">{role.users_count || 0} مستخدم</p>
            </div>
          </div>
          {role.is_system && (
            <Badge variant="outline">نظام</Badge>
          )}
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {role.description || 'لا يوجد وصف'}
        </p>

        <div className="flex flex-wrap gap-1 mb-3">
          {role.permissions?.slice(0, 3).map((p: string, i: number) => (
            <Badge key={i} variant="secondary" className="text-xs">{p}</Badge>
          ))}
          {role.permissions?.length > 3 && (
            <Badge variant="secondary" className="text-xs">+{role.permissions.length - 3}</Badge>
          )}
        </div>

        {!role.is_system && (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={onEdit}>
              <Edit className="h-4 w-4 ml-1" />
              تعديل
            </Button>
            <Button variant="ghost" size="sm" className="text-red-600" onClick={onDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// مكون بطاقة تنبيه الأمان
function SecurityAlertCard({ alert }: { alert: any }) {
  const severityColors: Record<string, string> = {
    low: "bg-blue-100 text-blue-700 border-blue-200",
    medium: "bg-yellow-100 text-yellow-700 border-yellow-200",
    high: "bg-orange-100 text-orange-700 border-orange-200",
    critical: "bg-red-100 text-red-700 border-red-200",
  };

  const severityLabels: Record<string, string> = {
    low: "منخفض",
    medium: "متوسط",
    high: "عالي",
    critical: "حرج",
  };

  return (
    <Card className={`border-r-4 ${alert.severity === 'critical' ? 'border-r-red-500' : alert.severity === 'high' ? 'border-r-orange-500' : 'border-r-yellow-500'}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-3">
            <AlertTriangle className={`h-5 w-5 ${
              alert.severity === 'critical' ? 'text-red-600' :
              alert.severity === 'high' ? 'text-orange-600' :
              'text-yellow-600'
            }`} />
            <div>
              <h4 className="font-semibold">{alert.title}</h4>
              <p className="text-sm text-muted-foreground">
                {new Date(alert.created_at).toLocaleString('ar-SA')}
              </p>
            </div>
          </div>
          <Badge className={severityColors[alert.severity] || severityColors.medium}>
            {severityLabels[alert.severity] || alert.severity}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">{alert.description}</p>
        {alert.ip_address && (
          <div className="mt-2 text-xs text-muted-foreground flex items-center gap-1">
            <Globe className="h-3 w-3" />
            {alert.ip_address}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function AdminActivityAdvanced() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("activity");
  const [page, setPage] = useState(1);
  const [actionFilter, setActionFilter] = useState("all");
  const [search, setSearch] = useState("");
  
  // حالة الـ Dialogs
  const [showAddRoleDialog, setShowAddRoleDialog] = useState(false);
  const [showAddPermissionDialog, setShowAddPermissionDialog] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleDescription, setNewRoleDescription] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [newPermissionName, setNewPermissionName] = useState("");
  const [newPermissionCode, setNewPermissionCode] = useState("");
  const [newPermissionDescription, setNewPermissionDescription] = useState("");

  // جلب البيانات
  const { data: activityData, refetch: refetchActivity } = trpc.adminActivity.getAdminActivityLog.useQuery({
    page,
    limit: 20,
    activityType: actionFilter === 'all' ? undefined : actionFilter,
  });

  const { data: rolesData, refetch: refetchRoles } = trpc.adminActivity.listRoles.useQuery();
  const { data: permissionsData, refetch: refetchPermissions } = trpc.adminActivity.listPermissions.useQuery();
  const { data: alertsData, refetch: refetchAlerts } = trpc.adminActivity.getFailedLogins.useQuery({
    limit: 10,
  });
  const { data: stats } = trpc.adminActivity.getActivityStats.useQuery({});

  // Mutations
  const createRoleMutation = trpc.adminActivity.createRole.useMutation({
    onSuccess: () => {
      toast({ title: "تم بنجاح", description: "تم إنشاء الدور الجديد" });
      setShowAddRoleDialog(false);
      setNewRoleName("");
      setNewRoleDescription("");
      setSelectedPermissions([]);
      refetchRoles();
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  // ملاحظة: لا توجد procedures لإنشاء/حذف الصلاحيات في الـ router - سيتم إضافتها لاحقاً
  // للآن سنستخدم toast لإظهار رسالة

  // تصدير السجل
  const handleExportLog = () => {
    const logs = activityData?.logs || [];
    if (logs.length === 0) {
      toast({ title: "لا توجد بيانات", description: "لا توجد سجلات للتصدير" });
      return;
    }

    // إنشاء CSV
    const headers = ["التاريخ", "المستخدم", "النشاط", "الوصف", "IP", "الجهاز"];
    const rows = logs.map((log: any) => [
      new Date(log.created_at).toLocaleString('ar-SA'),
      log.admin_name || log.user_name || 'غير معروف',
      log.activity_type || log.action || '',
      log.description || '',
      log.ip_address || '',
      log.device_type || ''
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row: string[]) => row.map(cell => `"${cell}"`).join(","))
    ].join("\n");

    // تحميل الملف
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `activity_log_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    toast({ title: "تم التصدير", description: "تم تحميل ملف السجل بنجاح" });
  };

  // إضافة دور جديد
  const handleAddRole = () => {
    if (!newRoleName.trim()) {
      toast({ title: "خطأ", description: "يرجى إدخال اسم الدور", variant: "destructive" });
      return;
    }
    createRoleMutation.mutate({
      name: newRoleName,
      nameAr: newRoleName, // استخدام نفس الاسم للعربية
      description: newRoleDescription,
      permissions: selectedPermissions,
    });
  };

  // إضافة صلاحية جديدة
  const handleAddPermission = () => {
    if (!newPermissionName.trim() || !newPermissionCode.trim()) {
      toast({ title: "خطأ", description: "يرجى إدخال اسم ورمز الصلاحية", variant: "destructive" });
      return;
    }
    // سيتم إضافة الـ API لاحقاً
    toast({ title: "قيد التطوير", description: "سيتم إضافة هذه الميزة قريباً" });
    setShowAddPermissionDialog(false);
    setNewPermissionName("");
    setNewPermissionCode("");
    setNewPermissionDescription("");
  };

  // تبديل اختيار الصلاحية
  const togglePermission = (permKey: string) => {
    setSelectedPermissions(prev => 
      prev.includes(permKey) 
        ? prev.filter(p => p !== permKey)
        : [...prev, permKey]
    );
  };

  return (
    <div className="min-h-screen bg-gray-50/50 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">سجل النشاط والأمان</h1>
          <p className="text-muted-foreground">مراقبة نشاط المستخدمين وإدارة الصلاحيات</p>
        </div>
        <Button variant="outline" onClick={handleExportLog}>
          <Download className="h-4 w-4 ml-2" />
          تصدير السجل
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">إجمالي الأنشطة</p>
                <p className="text-2xl font-bold">{stats?.total?.total || 0}</p>
              </div>
              <Activity className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">أنشطة اليوم</p>
                <p className="text-2xl font-bold">{Array.isArray(stats?.daily) ? stats?.daily?.[0]?.count || 0 : 0}</p>
              </div>
              <Clock className="h-8 w-8 text-blue-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600">تنبيهات أمنية</p>
                <p className="text-2xl font-bold text-red-700">{alertsData?.logs?.length || 0}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">المستخدمين النشطين</p>
                <p className="text-2xl font-bold">{stats?.total?.active_admins || 0}</p>
              </div>
              <Users className="h-8 w-8 text-green-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="activity">
            <Activity className="h-4 w-4 ml-2" />
            سجل النشاط
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="h-4 w-4 ml-2" />
            الأمان
          </TabsTrigger>
          <TabsTrigger value="roles">
            <Users className="h-4 w-4 ml-2" />
            الأدوار
          </TabsTrigger>
          <TabsTrigger value="permissions">
            <Key className="h-4 w-4 ml-2" />
            الصلاحيات
          </TabsTrigger>
        </TabsList>

        {/* Activity Log Tab */}
        <TabsContent value="activity">
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-[200px]">
                  <div className="relative">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="بحث..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pr-10"
                    />
                  </div>
                </div>
                <Select value={actionFilter} onValueChange={setActionFilter}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="نوع النشاط" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">جميع الأنشطة</SelectItem>
                    <SelectItem value="login">تسجيل دخول</SelectItem>
                    <SelectItem value="logout">تسجيل خروج</SelectItem>
                    <SelectItem value="create">إنشاء</SelectItem>
                    <SelectItem value="update">تحديث</SelectItem>
                    <SelectItem value="delete">حذف</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" onClick={() => refetchActivity()}>
                  <RefreshCw className="h-4 w-4 ml-2" />
                  تحديث
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              {activityData?.logs && activityData.logs.length > 0 ? (
                activityData.logs.map((log: any) => (
                  <ActivityLogCard key={log.id} log={log} />
                ))
              ) : (
                <div className="p-12 text-center">
                  <Activity className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">لا توجد أنشطة</h3>
                  <p className="text-muted-foreground">لم يتم تسجيل أي أنشطة بعد</p>
                </div>
              )}
            </CardContent>
          </Card>

          {activityData?.pagination && activityData.pagination.total > 0 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground">
                عرض {((page - 1) * 20) + 1} - {Math.min(page * 20, activityData.pagination.total)} من {activityData.pagination.total}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage(p => p - 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                  السابق
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= activityData.pagination.totalPages}
                  onClick={() => setPage(p => p + 1)}
                >
                  التالي
                  <ChevronLeft className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>تنبيهات الأمان</CardTitle>
                <CardDescription>أحدث التنبيهات الأمنية</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {alertsData?.logs && alertsData.logs.length > 0 ? (
                  alertsData.logs.map((alert: any) => (
                    <SecurityAlertCard key={alert.id} alert={alert} />
                  ))
                ) : (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 mx-auto mb-3 text-green-500" />
                    <p className="text-muted-foreground">لا توجد تنبيهات أمنية</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>إحصائيات الأمان</CardTitle>
                <CardDescription>نظرة عامة على حالة الأمان</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span>محاولات تسجيل دخول ناجحة</span>
                    <span className="font-bold text-green-700">{stats?.total?.total || 0}</span>
                  </div>
                </div>
                <div className="p-4 bg-red-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span>محاولات تسجيل دخول فاشلة</span>
                    <span className="font-bold text-red-700">{alertsData?.logs?.length || 0}</span>
                  </div>
                </div>
                <div className="p-4 bg-yellow-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span>المستخدمين النشطين</span>
                    <span className="font-bold text-yellow-700">{stats?.total?.active_admins || 0}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Roles Tab */}
        <TabsContent value="roles">
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => refetchRoles()}>
                  <RefreshCw className="h-4 w-4 ml-2" />
                  تحديث
                </Button>
                <Button onClick={() => setShowAddRoleDialog(true)}>
                  <Plus className="h-4 w-4 ml-2" />
                  إضافة دور جديد
                </Button>
              </div>
            </CardContent>
          </Card>

          {rolesData?.roles && rolesData.roles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {rolesData.roles.map((role: any) => (
                <RoleCard
                  key={role.id}
                  role={role}
                  onEdit={() => toast({ title: "قريباً", description: "ميزة التعديل قيد التطوير" })}
                  onDelete={() => {
                    if (confirm("هل أنت متأكد من حذف هذا الدور؟")) {
                      toast({ title: "قيد التطوير", description: "سيتم إضافة هذه الميزة قريباً" });
                    }
                  }}
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <Shield className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">لا توجد أدوار</h3>
                <p className="text-muted-foreground mb-4">لم يتم إنشاء أي أدوار بعد</p>
                <Button onClick={() => setShowAddRoleDialog(true)}>
                  <Plus className="h-4 w-4 ml-2" />
                  إضافة دور جديد
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Permissions Tab */}
        <TabsContent value="permissions">
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => refetchPermissions()}>
                  <RefreshCw className="h-4 w-4 ml-2" />
                  تحديث
                </Button>
                <Button onClick={() => setShowAddPermissionDialog(true)}>
                  <Plus className="h-4 w-4 ml-2" />
                  إضافة صلاحية جديدة
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {AVAILABLE_PERMISSIONS.map((permission) => (
              <PermissionCard
                key={permission.key}
                permission={permission}
                onEdit={() => toast({ title: "قريباً", description: "ميزة التعديل قيد التطوير" })}
                onDelete={() => toast({ title: "غير مسموح", description: "لا يمكن حذف الصلاحيات الافتراضية" })}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialog إضافة دور جديد */}
      <Dialog open={showAddRoleDialog} onOpenChange={setShowAddRoleDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>إضافة دور جديد</DialogTitle>
            <DialogDescription>
              أنشئ دوراً جديداً وحدد الصلاحيات المرتبطة به
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="roleName">اسم الدور *</Label>
              <Input
                id="roleName"
                placeholder="مثال: مدير المحتوى"
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="roleDescription">وصف الدور</Label>
              <Textarea
                id="roleDescription"
                placeholder="وصف مختصر لمهام هذا الدور..."
                value={newRoleDescription}
                onChange={(e) => setNewRoleDescription(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>الصلاحيات</Label>
              <div className="border rounded-lg p-4 max-h-[300px] overflow-y-auto">
                {Object.entries(
                  AVAILABLE_PERMISSIONS.reduce((acc, perm) => {
                    if (!acc[perm.category]) acc[perm.category] = [];
                    acc[perm.category].push(perm);
                    return acc;
                  }, {} as Record<string, typeof AVAILABLE_PERMISSIONS>)
                ).map(([category, perms]) => (
                  <div key={category} className="mb-4 last:mb-0">
                    <h4 className="font-semibold text-sm mb-2 text-muted-foreground">{category}</h4>
                    <div className="space-y-2">
                      {perms.map((perm) => (
                        <div key={perm.key} className="flex items-center gap-2">
                          <Checkbox
                            id={perm.key}
                            checked={selectedPermissions.includes(perm.key)}
                            onCheckedChange={() => togglePermission(perm.key)}
                          />
                          <label htmlFor={perm.key} className="text-sm cursor-pointer">
                            {perm.label}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                تم اختيار {selectedPermissions.length} صلاحية
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddRoleDialog(false)}>
              إلغاء
            </Button>
            <Button onClick={handleAddRole} disabled={createRoleMutation.isPending}>
              {createRoleMutation.isPending ? "جاري الإنشاء..." : "إنشاء الدور"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog إضافة صلاحية جديدة */}
      <Dialog open={showAddPermissionDialog} onOpenChange={setShowAddPermissionDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>إضافة صلاحية جديدة</DialogTitle>
            <DialogDescription>
              أنشئ صلاحية جديدة يمكن تعيينها للأدوار
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="permissionName">اسم الصلاحية *</Label>
              <Input
                id="permissionName"
                placeholder="مثال: إدارة الحملات"
                value={newPermissionName}
                onChange={(e) => setNewPermissionName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="permissionCode">رمز الصلاحية *</Label>
              <Input
                id="permissionCode"
                placeholder="مثال: campaigns.manage"
                value={newPermissionCode}
                onChange={(e) => setNewPermissionCode(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                استخدم صيغة: category.action (مثال: users.create)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="permissionDescription">وصف الصلاحية</Label>
              <Textarea
                id="permissionDescription"
                placeholder="وصف مختصر لما تتيحه هذه الصلاحية..."
                value={newPermissionDescription}
                onChange={(e) => setNewPermissionDescription(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddPermissionDialog(false)}>
              إلغاء
            </Button>
            <Button onClick={handleAddPermission}>
              إنشاء الصلاحية
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
