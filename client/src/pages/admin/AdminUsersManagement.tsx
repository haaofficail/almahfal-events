import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { 
  LayoutDashboard, Users, Building2, Calendar, 
  CreditCard, BarChart3, Settings, Search,
  Menu, X, LogOut, Ban, Loader2,
  CheckCircle2, Eye, UserPlus, Download
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// القائمة الجانبية
const sidebarItems = [
  { path: "/admin/dashboard", icon: LayoutDashboard, label: "الرئيسية" },
  { path: "/admin/users-management", icon: Users, label: "المستخدمين" },
  { path: "/admin/facilities", icon: Building2, label: "المنشآت" },
  { path: "/admin/all-bookings", icon: Calendar, label: "الحجوزات" },
  { path: "/admin/payments", icon: CreditCard, label: "المدفوعات" },
  { path: "/admin/subscriptions", icon: Building2, label: "الاشتراكات" },
  { path: "/admin/reports-dashboard", icon: BarChart3, label: "التقارير" },
  { path: "/admin/settings", icon: Settings, label: "الإعدادات" },
];

// مكون القائمة الجانبية
function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      <aside className={`
        fixed top-0 right-0 h-full w-64 bg-[#1A1A1A] z-50 transform transition-transform duration-300
        lg:translate-x-0 ${isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#8B1538] flex items-center justify-center">
                <span className="text-white font-bold">م</span>
              </div>
              <div>
                <h1 className="text-white font-bold">محفل</h1>
                <p className="text-white/50 text-xs">لوحة الإدارة</p>
              </div>
            </div>
            <button onClick={onClose} className="lg:hidden text-white/50">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <nav className="p-3 space-y-1">
          {sidebarItems.map((item) => {
            const isActive = location === item.path || location.startsWith(item.path + '/');
            const Icon = item.icon;
            
            return (
              <Link key={item.path} href={item.path}>
                <div className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                  ${isActive 
                    ? 'bg-[#8B1538] text-white' 
                    : 'text-white/60 hover:bg-white/5 hover:text-white'}
                `}>
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-5 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-[#8B1538] flex items-center justify-center">
              <span className="text-white font-bold">{user?.name?.charAt(0) || 'أ'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium truncate">{user?.name || 'المدير'}</p>
              <p className="text-white/50 text-xs">مدير النظام</p>
            </div>
          </div>
          <button 
            onClick={() => logout()}
            className="w-full flex items-center justify-center gap-2 py-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">تسجيل الخروج</span>
          </button>
        </div>
      </aside>
    </>
  );
}

// أنواع المستخدمين
const userTypes = [
  { id: 'all', label: 'الكل' },
  { id: 'customer', label: 'عملاء' },
  { id: 'vendor', label: 'مقدمي خدمة' },
  { id: 'admin', label: 'مديرين' },
];

// مكون صف المستخدم
function UserRow({ user, onView, onToggleStatus, isUpdating }: { user: any; onView: () => void; onToggleStatus: () => void; isUpdating?: boolean }) {
  const formatDate = (date: Date | string | null) => {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const getUserType = () => {
    if (user.role === 'admin') return 'admin';
    if (user.userType === 'vendor') return 'vendor';
    return 'customer';
  };

  const type = getUserType();
  const isActive = user.status !== 'suspended' && user.status !== 'inactive';

  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50">
      <td className="py-4 px-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#8B1538]/10 flex items-center justify-center">
            <span className="text-[#8B1538] font-bold">{(user.name || user.email || '?').charAt(0)}</span>
          </div>
          <div>
            <p className="font-medium text-[#1A1A1A]">{user.name || 'بدون اسم'}</p>
            <p className="text-sm text-gray-500">{user.email || '-'}</p>
          </div>
        </div>
      </td>
      <td className="py-4 px-4">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          type === 'customer' ? 'bg-blue-100 text-blue-700' :
          type === 'vendor' ? 'bg-purple-100 text-purple-700' :
          'bg-amber-100 text-amber-700'
        }`}>
          {type === 'customer' ? 'عميل' : type === 'vendor' ? 'مقدم خدمة' : 'مدير'}
        </span>
      </td>
      <td className="py-4 px-4 text-gray-500" dir="ltr">{user.phone || '-'}</td>
      <td className="py-4 px-4 text-gray-500">{formatDate(user.createdAt)}</td>
      <td className="py-4 px-4">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {isActive ? 'نشط' : 'موقوف'}
        </span>
      </td>
      <td className="py-4 px-4">
        <div className="flex items-center gap-2">
          <button onClick={onView} className="p-2 hover:bg-gray-100 rounded-lg">
            <Eye className="w-4 h-4 text-gray-500" />
          </button>
          <button 
            onClick={onToggleStatus} 
            className="p-2 hover:bg-gray-100 rounded-lg"
            disabled={isUpdating}
          >
            {isUpdating ? (
              <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
            ) : isActive ? (
              <Ban className="w-4 h-4 text-red-500" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            )}
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function AdminUsersManagement() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    phone: "",
    email: "",
    role: "user" as "user" | "provider" | "admin",
    isActive: true,
    adminNotes: "",
  });
  
  // جلب المستخدمين من قاعدة البيانات
  const { data: usersData, isLoading, refetch } = trpc.admin.getAllUsers.useQuery();
  
  // تحديث حالة المستخدم
  const updateStatusMutation = trpc.admin.updateUserStatus.useMutation({
    onSuccess: () => {
      toast({ title: "تم تحديث حالة المستخدم بنجاح" });
      refetch();
    },
    onError: (error: any) => {
      toast({ title: "حدث خطأ", description: error.message, variant: "destructive" });
    },
  });

  // إنشاء مستخدم جديد
  const createUserMutation = trpc.admin.createUser.useMutation({
    onSuccess: (data) => {
      toast({ title: "تم إنشاء المستخدم بنجاح", description: data.message });
      setCreateDialogOpen(false);
      setNewUser({
        name: "",
        phone: "",
        email: "",
        role: "user",
        isActive: true,
        adminNotes: "",
      });
      refetch();
    },
    onError: (error: any) => {
      toast({ title: "حدث خطأ", description: error.message, variant: "destructive" });
    },
  });

  const handleCreateUser = () => {
    if (!newUser.name || !newUser.phone) {
      toast({ title: "خطأ", description: "الرجاء إدخال الاسم ورقم الجوال", variant: "destructive" });
      return;
    }
    createUserMutation.mutate(newUser);
  };

  const users = usersData || [];

  const filteredUsers = useMemo(() => {
    return users.filter((u: any) => {
      const name = u.name || '';
      const email = u.email || '';
      const phone = u.phone || '';
      const matchesSearch = name.includes(searchQuery) || email.includes(searchQuery) || phone.includes(searchQuery);
      
      let userType = 'customer';
      if (u.role === 'admin') userType = 'admin';
      else if (u.userType === 'vendor') userType = 'vendor';
      
      const matchesType = selectedType === 'all' || userType === selectedType;
      return matchesSearch && matchesType;
    });
  }, [users, searchQuery, selectedType]);

  const toggleUserStatus = (userId: number, currentStatus: string) => {
    const newStatus = currentStatus === 'suspended' || currentStatus === 'inactive' ? 'active' : 'suspended';
    updateStatusMutation.mutate({ userId, status: newStatus });
  };

  // إحصائيات
  const stats = useMemo(() => {
    const customers = users.filter((u: any) => u.userType !== 'vendor' && u.role !== 'admin').length;
    const vendors = users.filter((u: any) => u.userType === 'vendor').length;
    const active = users.filter((u: any) => u.status !== 'suspended' && u.status !== 'inactive').length;
    
    return {
      total: users.length,
      customers,
      vendors,
      active,
    };
  }, [users]);

  return (
    <div className="min-h-screen bg-[#F5F5F5]" dir="rtl">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:mr-64">
        {/* Header */}
        <header className="bg-white sticky top-0 z-30 shadow-sm">
          <div className="px-5 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center"
                >
                  <Menu className="w-5 h-5 text-gray-600" />
                </button>
                <div>
                  <h1 className="text-xl font-bold text-[#1A1A1A]">إدارة المستخدمين</h1>
                  <p className="text-sm text-gray-500">{toArabicNumber(stats.total)} مستخدم</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="outline" className="rounded-xl">
                  <Download className="w-4 h-4 ml-1" />
                  تصدير
                </Button>
                <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-[#8B1538] hover:bg-[#6B0F2B] rounded-xl">
                      <UserPlus className="w-4 h-4 ml-1" />
                      إضافة مستخدم
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[500px]" dir="rtl">
                    <DialogHeader>
                      <DialogTitle>إضافة مستخدم جديد</DialogTitle>
                      <DialogDescription>
                        أدخل بيانات المستخدم الجديد
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">الاسم *</Label>
                        <Input
                          id="name"
                          placeholder="أدخل الاسم"
                          value={newUser.name}
                          onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">رقم الجوال *</Label>
                        <Input
                          id="phone"
                          placeholder="05xxxxxxxx"
                          value={newUser.phone}
                          onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">البريد الإلكتروني</Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="example@domain.com"
                          value={newUser.email}
                          onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="role">الدور *</Label>
                        <Select
                          value={newUser.role}
                          onValueChange={(value: "user" | "provider" | "admin") => setNewUser({ ...newUser, role: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الدور" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="user">عميل</SelectItem>
                            <SelectItem value="provider">مقدم خدمة</SelectItem>
                            <SelectItem value="admin">مدير</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="notes">ملاحظات الأدمن</Label>
                        <Input
                          id="notes"
                          placeholder="ملاحظات اختيارية"
                          value={newUser.adminNotes}
                          onChange={(e) => setNewUser({ ...newUser, adminNotes: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-3">
                      <Button
                        variant="outline"
                        onClick={() => setCreateDialogOpen(false)}
                        disabled={createUserMutation.isPending}
                      >
                        إلغاء
                      </Button>
                      <Button
                        onClick={handleCreateUser}
                        disabled={createUserMutation.isPending}
                        className="bg-[#8B1538] hover:bg-[#6B0F2B]"
                      >
                        {createUserMutation.isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 ml-1 animate-spin" />
                            جاري الإنشاء...
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-4 h-4 ml-1" />
                            إنشاء المستخدم
                          </>
                        )}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>
        </header>

        <main className="p-5 space-y-6">
          {/* إحصائيات سريعة */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-[#1A1A1A]">{toArabicNumber(stats.total)}</div>
              <div className="text-sm text-gray-500">إجمالي المستخدمين</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-blue-600">{toArabicNumber(stats.customers)}</div>
              <div className="text-sm text-gray-500">عملاء</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-purple-600">{toArabicNumber(stats.vendors)}</div>
              <div className="text-sm text-gray-500">مقدمي خدمة</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-green-600">{toArabicNumber(stats.active)}</div>
              <div className="text-sm text-gray-500">نشط</div>
            </div>
          </div>

          {/* البحث والفلاتر */}
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="بحث بالاسم أو البريد أو الجوال..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10 bg-gray-50 border-0 rounded-xl"
                />
              </div>
              <div className="flex gap-2">
                {userTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setSelectedType(type.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                      selectedType === type.id
                        ? 'bg-[#8B1538] text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* جدول المستخدمين */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-[#8B1538]" />
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-20">
                <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">لا يوجد مستخدمين</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">المستخدم</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">النوع</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">الجوال</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">تاريخ التسجيل</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">الحالة</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user: any) => (
                      <UserRow
                        key={user.id}
                        user={user}
                        onView={() => navigate(`/admin/customer/${user.id}`)}
                        onToggleStatus={() => toggleUserStatus(user.id, user.status)}
                        isUpdating={updateStatusMutation.isPending}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
