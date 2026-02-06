import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { 
  LayoutDashboard, Users, Building2, Calendar, 
  CreditCard, BarChart3, Settings, Search,
  Menu, X, LogOut, UserPlus, Edit, Trash2, Eye,
  Shield, User, Crown, Filter, Download, Loader2,
  ChevronLeft, ChevronRight, Package, Zap
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// القائمة الجانبية
const sidebarItems = [
  { path: "/admin/dashboard", icon: LayoutDashboard, label: "الرئيسية" },
  { path: "/admin/users-management", icon: Users, label: "المستخدمين" },
  { path: "/admin/facilities", icon: Building2, label: "المنشآت" },
  { path: "/admin/all-bookings", icon: Calendar, label: "الحجوزات" },
  { path: "/admin/payments", icon: CreditCard, label: "المدفوعات" },
  { path: "/admin/plans", icon: Package, label: "الباقات" },
  { path: "/admin/subscriptions", icon: Building2, label: "الاشتراكات" },
  { path: "/admin/reports-dashboard", icon: BarChart3, label: "التقارير" },
  { path: "/admin/settings", icon: Settings, label: "الإعدادات" },
];

function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />}
      
      <aside className={`fixed top-0 right-0 h-full w-64 bg-[#1A1A1A] z-50 transform transition-transform duration-300
        lg:translate-x-0 ${isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--mahfal-primary)] flex items-center justify-center">
                <span className="text-white font-bold">ن</span>
              </div>
              <div>
                <h1 className="text-white font-bold">نسق</h1>
                <p className="text-white/50 text-xs">لوحة الإدارة</p>
              </div>
            </div>
            <button onClick={onClose} className="lg:hidden text-white/50"><X className="w-5 h-5" /></button>
          </div>
        </div>

        <nav className="p-3 space-y-1">
          {sidebarItems.map((item) => {
            const isActive = location === item.path || location.startsWith(item.path + '/');
            const Icon = item.icon;
            return (
              <Link key={item.path} href={item.path}>
                <div className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                  ${isActive ? 'bg-[var(--mahfal-primary)] text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}>
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-5 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-[var(--mahfal-primary)] flex items-center justify-center">
              <span className="text-white font-bold">{user?.name?.charAt(0) || 'أ'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium truncate">{user?.name || 'المدير'}</p>
              <p className="text-white/50 text-xs">مدير النظام</p>
            </div>
          </div>
          <button onClick={() => logout()} className="w-full flex items-center justify-center gap-2 py-2 text-red-400 hover:bg-red-500/10 rounded-lg">
            <LogOut className="w-4 h-4" /><span className="text-sm">تسجيل الخروج</span>
          </button>
        </div>
      </aside>
    </>
  );
}

// أيقونات الأدوار
const roleIcons: Record<string, any> = {
  admin: Shield,
  vendor: Crown,
  user: User,
};

const roleColors: Record<string, string> = {
  admin: 'from-red-500 to-red-600',
  vendor: 'from-amber-500 to-amber-600',
  user: 'from-blue-500 to-blue-600',
};

const roleLabels: Record<string, string> = {
  admin: 'مدير',
  vendor: 'مورد',
  user: 'عميل',
};

export default function AdminUsersManagement() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showTrialDialog, setShowTrialDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [trialDuration, setTrialDuration] = useState<string>("7");
  const [customDuration, setCustomDuration] = useState<string>("");
  
  const pageSize = 10;
  
  // Form state
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    role: "user" as "admin" | "provider" | "user",
  });
  
  // جلب جميع المستخدمين
  const { data: usersData, isLoading, refetch } = trpc.admin.listUsers.useQuery();
  
  // Mutations
  const createUserMutation = trpc.admin.createUser.useMutation({
    onSuccess: () => {
      toast.success("تم إنشاء المستخدم بنجاح");
      refetch();
      setShowCreateDialog(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.message || "فشل إنشاء المستخدم");
    },
  });

  const activateTrialMutation = trpc.admin.activateTrial.useMutation({
    onSuccess: (data: any) => {
      toast.success(data.message);
      refetch();
      setShowTrialDialog(false);
      setTrialDuration("7");
      setCustomDuration("");
    },
    onError: (error: any) => {
      toast.error(error.message || "فشل تفعيل التجربة");
    },
  });
  
  // TODO: إضافة deleteUser في db.ts إذا لزم الأمر

  // فلترة وترقيم المستخدمين
  const filteredUsers = useMemo(() => {
    if (!usersData || !usersData.users) return [];
    
    let filtered = usersData.users.filter((u: any) => {
      const matchesSearch = 
        u.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        u.phone?.includes(searchQuery) ||
        u.email?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesRole = roleFilter === "all" || u.role === roleFilter;
      
      return matchesSearch && matchesRole;
    });
    
    return filtered;
  }, [usersData, searchQuery, roleFilter]);

  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredUsers.slice(startIndex, startIndex + pageSize);
  }, [filteredUsers, currentPage]);

  const totalPages = Math.ceil(filteredUsers.length / pageSize);

  // إحصائيات
  const stats = useMemo(() => {
    if (!usersData || !usersData.users) return { total: 0, admins: 0, vendors: 0, users: 0 };
    
    return {
      total: usersData.users.length,
      admins: usersData.users.filter((u: any) => u.role === 'admin').length,
      vendors: usersData.users.filter((u: any) => u.role === 'provider').length,
      users: usersData.users.filter((u: any) => u.role === 'user').length,
    };
  }, [usersData]);

  const resetForm = () => {
    setFormData({
      name: "",
      phone: "",
      email: "",
      password: "",
      role: "user",
    });
  };

  const handleCreate = () => {
    createUserMutation.mutate(formData);
  };

  // TODO: إضافة handleDelete عندما يتم إضافة deleteUser في db.ts

  const handleViewDetails = (user: any) => {
    setSelectedUser(user);
    setShowDetailsDialog(true);
  };

  const handleActivateTrial = (user: any) => {
    setSelectedUser(user);
    setShowTrialDialog(true);
  };

  const handleConfirmTrial = () => {
    if (!selectedUser) return;

    const duration = trialDuration === "custom" 
      ? parseInt(customDuration) 
      : parseInt(trialDuration);

    if (isNaN(duration) || duration < 1 || duration > 365) {
      toast.error("الرجاء إدخال مدة صحيحة (1-365 يوم)");
      return;
    }

    activateTrialMutation.mutate({
      userId: selectedUser.id,
      durationDays: duration,
    });
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('ar-SA', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5]" dir="rtl">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:mr-64">
        {/* Header */}
        <header className="bg-white sticky top-0 z-30 shadow-sm">
          <div className="px-5 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button onClick={() => setSidebarOpen(true)} className="lg:hidden w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                  <Menu className="w-5 h-5 text-gray-600" />
                </button>
                <div>
                  <h1 className="text-xl font-bold text-[#1A1A1A]">إدارة المستخدمين</h1>
                  <p className="text-sm text-gray-500">إدارة حسابات المستخدمين والصلاحيات</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" className="rounded-xl">
                  <Download className="w-4 h-4 ml-1" />
                  تصدير
                </Button>
                <Button onClick={() => setShowCreateDialog(true)} className="bg-[var(--mahfal-primary)] hover:bg-[#6B0F2B] rounded-xl">
                  <UserPlus className="w-4 h-4 ml-1" />
                  إضافة مستخدم
                </Button>
              </div>
            </div>
          </div>
        </header>

        <main className="p-5 space-y-6">
          {/* إحصائيات */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-l from-blue-500 to-blue-600 rounded-xl p-4 text-white">
              <div className="flex items-center justify-between mb-2">
                <Users className="w-8 h-8 opacity-80" />
              </div>
              <div className="text-2xl font-bold">
                {isLoading ? '...' : toArabicNumber(stats.total)}
              </div>
              <div className="text-blue-100 text-sm">إجمالي المستخدمين</div>
            </div>

            <div className="bg-gradient-to-l from-red-500 to-red-600 rounded-xl p-4 text-white">
              <div className="flex items-center justify-between mb-2">
                <Shield className="w-8 h-8 opacity-80" />
              </div>
              <div className="text-2xl font-bold">
                {isLoading ? '...' : toArabicNumber(stats.admins)}
              </div>
              <div className="text-red-100 text-sm">المديرون</div>
            </div>

            <div className="bg-gradient-to-l from-amber-500 to-amber-600 rounded-xl p-4 text-white">
              <div className="flex items-center justify-between mb-2">
                <Crown className="w-8 h-8 opacity-80" />
              </div>
              <div className="text-2xl font-bold">
                {isLoading ? '...' : toArabicNumber(stats.vendors)}
              </div>
              <div className="text-amber-100 text-sm">الموردون</div>
            </div>

            <div className="bg-gradient-to-l from-green-500 to-green-600 rounded-xl p-4 text-white">
              <div className="flex items-center justify-between mb-2">
                <User className="w-8 h-8 opacity-80" />
              </div>
              <div className="text-2xl font-bold">
                {isLoading ? '...' : toArabicNumber(stats.users)}
              </div>
              <div className="text-green-100 text-sm">العملاء</div>
            </div>
          </div>

          {/* البحث والفلترة */}
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex flex-col md:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="ابحث عن مستخدم (الاسم، رقم الجوال، البريد الإلكتروني)..."
                  className="pr-10 rounded-xl"
                />
              </div>
              <div className="flex items-center gap-2 w-full md:w-auto">
                <Filter className="w-5 h-5 text-gray-400" />
                <Select value={roleFilter} onValueChange={(value) => {
                  setRoleFilter(value);
                  setCurrentPage(1);
                }}>
                  <SelectTrigger className="w-full md:w-[180px] rounded-xl">
                    <SelectValue placeholder="الدور" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">جميع الأدوار</SelectItem>
                    <SelectItem value="admin">مدير</SelectItem>
                    <SelectItem value="provider">مورد</SelectItem>
                    <SelectItem value="user">عميل</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* جدول المستخدمين */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[var(--mahfal-primary)]" />
              </div>
            ) : paginatedUsers.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500">لا توجد نتائج</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">المستخدم</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الدور</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">رقم الجوال</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">البريد الإلكتروني</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">تاريخ التسجيل</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {paginatedUsers.map((user: any) => {
                        const Icon = roleIcons[user.role] || User;
                        const colorClass = roleColors[user.role] || 'from-gray-400 to-gray-500';
                        
                        return (
                          <tr key={user.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colorClass} flex items-center justify-center`}>
                                  <Icon className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                  <div className="font-medium text-gray-900">{user.name || 'بدون اسم'}</div>
                                  <div className="text-sm text-gray-500">#{toArabicNumber(user.id)}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-l ${colorClass} text-white`}>
                                {roleLabels[user.role] || user.role}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-700 font-mono">
                              {user.phone || '-'}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-700">
                              {user.email || '-'}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-500">
                              {formatDate(user.createdAt)}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleViewDetails(user)}
                                  className="rounded-lg"
                                  title="عرض التفاصيل"
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleActivateTrial(user)}
                                  className="rounded-lg text-green-600 hover:text-green-700 hover:bg-green-50"
                                  title="تفعيل تجربة مجانية"
                                >
                                  <Zap className="w-4 h-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between px-6 py-4 border-t">
                    <div className="text-sm text-gray-500">
                      عرض {toArabicNumber((currentPage - 1) * pageSize + 1)} - {toArabicNumber(Math.min(currentPage * pageSize, filteredUsers.length))} من {toArabicNumber(filteredUsers.length)}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="rounded-lg"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          let pageNum;
                          if (totalPages <= 5) {
                            pageNum = i + 1;
                          } else if (currentPage <= 3) {
                            pageNum = i + 1;
                          } else if (currentPage >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                          } else {
                            pageNum = currentPage - 2 + i;
                          }
                          
                          return (
                            <Button
                              key={pageNum}
                              variant={currentPage === pageNum ? "default" : "outline"}
                              size="sm"
                              onClick={() => setCurrentPage(pageNum)}
                              className={`rounded-lg w-10 ${currentPage === pageNum ? 'bg-[var(--mahfal-primary)] hover:bg-[#6B0F2B]' : ''}`}
                            >
                              {toArabicNumber(pageNum)}
                            </Button>
                          );
                        })}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="rounded-lg"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {/* Dialog: إنشاء مستخدم */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>إضافة مستخدم جديد</DialogTitle>
            <DialogDescription>أدخل بيانات المستخدم الجديد</DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <Label>الاسم *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="محمد أحمد"
              />
            </div>

            <div>
              <Label>رقم الجوال *</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="0535334370"
                dir="ltr"
                className="text-right"
              />
            </div>

            <div>
              <Label>البريد الإلكتروني</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="user@example.com"
                dir="ltr"
                className="text-right"
              />
            </div>

            <div>
              <Label>كلمة المرور *</Label>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
              />
            </div>

            <div>
              <Label>الدور *</Label>
              <Select
                value={formData.role}
                onValueChange={(value: any) => setFormData({ ...formData, role: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">عميل</SelectItem>
                  <SelectItem value="provider">مورد</SelectItem>
                  <SelectItem value="admin">مدير</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>إلغاء</Button>
            <Button
              onClick={handleCreate}
              disabled={createUserMutation.isPending || !formData.name || !formData.phone || !formData.password}
              className="bg-[var(--mahfal-primary)] hover:bg-[#6B0F2B]"
            >
              {createUserMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "إنشاء"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: تفاصيل المستخدم */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>تفاصيل المستخدم</DialogTitle>
          </DialogHeader>
          
          {selectedUser && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-4 pb-4 border-b">
                <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${roleColors[selectedUser.role]} flex items-center justify-center`}>
                  {(() => {
                    const Icon = roleIcons[selectedUser.role] || User;
                    return <Icon className="w-8 h-8 text-white" />;
                  })()}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{selectedUser.name || 'بدون اسم'}</h3>
                  <p className="text-sm text-gray-500">{roleLabels[selectedUser.role]}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <Label className="text-xs text-gray-500">رقم الجوال</Label>
                  <p className="font-medium font-mono">{selectedUser.phone || '-'}</p>
                </div>

                <div>
                  <Label className="text-xs text-gray-500">البريد الإلكتروني</Label>
                  <p className="font-medium">{selectedUser.email || '-'}</p>
                </div>

                <div>
                  <Label className="text-xs text-gray-500">تاريخ التسجيل</Label>
                  <p className="font-medium">{formatDate(selectedUser.createdAt)}</p>
                </div>

                <div>
                  <Label className="text-xs text-gray-500">آخر تحديث</Label>
                  <p className="font-medium">{formatDate(selectedUser.updatedAt)}</p>
                </div>

                <div>
                  <Label className="text-xs text-gray-500">معرف المستخدم</Label>
                  <p className="font-medium font-mono">#{toArabicNumber(selectedUser.id)}</p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetailsDialog(false)}>إغلاق</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Trial Activation Modal */}
      <Dialog open={showTrialDialog} onOpenChange={setShowTrialDialog}>
        <DialogContent className="sm:max-w-[500px]" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-gray-900">
              تفعيل تجربة مجانية
            </DialogTitle>
            <DialogDescription>
              اختر مدة التجربة للمستخدم: <span className="font-bold text-gray-900">{selectedUser?.name}</span>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Radio Buttons for Duration */}
            <div className="space-y-3">
              <Label className="text-sm font-medium text-gray-700">مدة التجربة</Label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "3", label: "3 أيام" },
                  { value: "7", label: "7 أيام" },
                  { value: "14", label: "14 يوم" },
                  { value: "30", label: "30 يوم" },
                ].map((option) => (
                  <label
                    key={option.value}
                    className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 cursor-pointer transition-all ${
                      trialDuration === option.value
                        ? "border-[var(--mahfal-primary)] bg-[var(--mahfal-primary)]/5 text-[var(--mahfal-primary)] font-medium"
                        : "border-gray-200 hover:border-gray-300 text-gray-700"
                    }`}
                  >
                    <input
                      type="radio"
                      name="trialDuration"
                      value={option.value}
                      checked={trialDuration === option.value}
                      onChange={(e) => setTrialDuration(e.target.value)}
                      className="sr-only"
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>

              {/* Custom Duration */}
              <label
                className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 cursor-pointer transition-all ${
                  trialDuration === "custom"
                    ? "border-[var(--mahfal-primary)] bg-[var(--mahfal-primary)]/5"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name="trialDuration"
                  value="custom"
                  checked={trialDuration === "custom"}
                  onChange={(e) => setTrialDuration(e.target.value)}
                  className="w-4 h-4 text-[var(--mahfal-primary)]"
                />
                <span className="text-gray-700 font-medium">مدة مخصصة</span>
                {trialDuration === "custom" && (
                  <Input
                    type="number"
                    min="1"
                    max="365"
                    value={customDuration}
                    onChange={(e) => setCustomDuration(e.target.value)}
                    placeholder="عدد الأيام (1-365)"
                    className="mr-auto w-40"
                  />
                )}
              </label>
            </div>

            {/* Info Message */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                • سيتم تفعيل الاشتراك فوراً بحالة "trial"<br/>
                • يمكن للمستخدم الوصول للمنصة فوراً<br/>
                • سيتم إيقاف الوصول تلقائياً عند انتهاء المدة
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTrialDialog(false)}>
              إلغاء
            </Button>
            <Button
              onClick={handleConfirmTrial}
              disabled={activateTrialMutation.isPending}
              className="bg-[var(--mahfal-primary)] hover:bg-[#6B0F2B]"
            >
              {activateTrialMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                  جاري التفعيل...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 ml-2" />
                  تفعيل التجربة
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
