import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { 
  LayoutDashboard, Users, Building2, Calendar, 
  CreditCard, BarChart3, Settings, Bell, Search,
  Menu, X, ChevronLeft, LogOut, Filter,
  MoreVertical, Mail, Phone, Shield, Ban,
  CheckCircle2, Eye, UserPlus, Download
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toArabicNumber } from "@/lib/arabicNumbers";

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
function UserRow({ user, onView, onToggleStatus }: { user: any; onView: () => void; onToggleStatus: () => void }) {
  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50">
      <td className="py-4 px-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#8B1538]/10 flex items-center justify-center">
            <span className="text-[#8B1538] font-bold">{user.name.charAt(0)}</span>
          </div>
          <div>
            <p className="font-medium text-[#1A1A1A]">{user.name}</p>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
        </div>
      </td>
      <td className="py-4 px-4">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          user.type === 'customer' ? 'bg-blue-100 text-blue-700' :
          user.type === 'vendor' ? 'bg-purple-100 text-purple-700' :
          'bg-amber-100 text-amber-700'
        }`}>
          {user.type === 'customer' ? 'عميل' : user.type === 'vendor' ? 'مقدم خدمة' : 'مدير'}
        </span>
      </td>
      <td className="py-4 px-4 text-gray-500" dir="ltr">{user.phone}</td>
      <td className="py-4 px-4 text-gray-500">{user.joinDate}</td>
      <td className="py-4 px-4">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          user.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {user.status === 'active' ? 'نشط' : 'موقوف'}
        </span>
      </td>
      <td className="py-4 px-4">
        <div className="flex items-center gap-2">
          <button onClick={onView} className="p-2 hover:bg-gray-100 rounded-lg">
            <Eye className="w-4 h-4 text-gray-500" />
          </button>
          <button onClick={onToggleStatus} className="p-2 hover:bg-gray-100 rounded-lg">
            {user.status === 'active' ? 
              <Ban className="w-4 h-4 text-red-500" /> : 
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            }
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
  
  // بيانات تجريبية
  const [users, setUsers] = useState([
    { id: 1, name: 'أحمد محمد العمري', email: 'ahmed@example.com', phone: '+966 50 123 4567', type: 'customer', joinDate: '١٥ يناير ٢٠٢٦', status: 'active' },
    { id: 2, name: 'سارة علي السعيد', email: 'sara@example.com', phone: '+966 55 987 6543', type: 'vendor', joinDate: '١٠ يناير ٢٠٢٦', status: 'active' },
    { id: 3, name: 'خالد عبدالله الفهد', email: 'khaled@example.com', phone: '+966 54 456 7890', type: 'customer', joinDate: '٥ يناير ٢٠٢٦', status: 'suspended' },
    { id: 4, name: 'نورة سعد القحطاني', email: 'noura@example.com', phone: '+966 56 321 0987', type: 'vendor', joinDate: '١ يناير ٢٠٢٦', status: 'active' },
    { id: 5, name: 'محمد فهد الدوسري', email: 'mohammed@example.com', phone: '+966 59 654 3210', type: 'admin', joinDate: '٢٠ ديسمبر ٢٠٢٥', status: 'active' },
    { id: 6, name: 'فاطمة أحمد الشمري', email: 'fatima@example.com', phone: '+966 58 789 0123', type: 'customer', joinDate: '١٥ ديسمبر ٢٠٢٥', status: 'active' },
  ]);

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.includes(searchQuery) || u.email.includes(searchQuery) || u.phone.includes(searchQuery);
    const matchesType = selectedType === 'all' || u.type === selectedType;
    return matchesSearch && matchesType;
  });

  const toggleUserStatus = (id: number) => {
    setUsers(prev => prev.map(u => 
      u.id === id ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' } : u
    ));
  };

  // إحصائيات
  const stats = {
    total: users.length,
    customers: users.filter(u => u.type === 'customer').length,
    vendors: users.filter(u => u.type === 'vendor').length,
    active: users.filter(u => u.status === 'active').length,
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
                <Button className="bg-[#8B1538] hover:bg-[#6B0F2B] rounded-xl">
                  <UserPlus className="w-4 h-4 ml-1" />
                  إضافة مستخدم
                </Button>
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
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">المستخدم</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">النوع</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">الجوال</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">تاريخ الانضمام</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">الحالة</th>
                    <th className="text-right py-4 px-4 font-medium text-gray-600">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <UserRow 
                      key={user.id} 
                      user={user}
                      onView={() => navigate(`/admin/users/${user.id}`)}
                      onToggleStatus={() => toggleUserStatus(user.id)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
            
            {filteredUsers.length === 0 && (
              <div className="text-center py-12">
                <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">لا يوجد مستخدمين مطابقين للبحث</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
