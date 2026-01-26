import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { 
  LayoutDashboard, Users, Building2, Calendar, 
  CreditCard, BarChart3, Settings, Search,
  Menu, X, LogOut, Filter, Eye, Star,
  CheckCircle2, XCircle, MapPin, Phone, Clock
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { toast } from "sonner";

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

function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />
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
                <div className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                  ${isActive ? 'bg-[#8B1538] text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}>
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
          <button onClick={() => logout()} className="w-full flex items-center justify-center gap-2 py-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
            <LogOut className="w-4 h-4" />
            <span className="text-sm">تسجيل الخروج</span>
          </button>
        </div>
      </aside>
    </>
  );
}

// حالات المنشآت
const facilityStatuses = [
  { id: 'all', label: 'الكل' },
  { id: 'pending', label: 'بانتظار الموافقة' },
  { id: 'approved', label: 'موافق عليها' },
  { id: 'rejected', label: 'مرفوضة' },
  { id: 'suspended', label: 'موقوفة' },
];

// مكون بطاقة المنشأة
function FacilityCard({ facility, onApprove, onReject, onView }: { 
  facility: any; 
  onApprove: () => void; 
  onReject: () => void;
  onView: () => void;
}) {
  const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    suspended: 'bg-gray-100 text-gray-700',
  };

  const statusLabels: Record<string, string> = {
    pending: 'بانتظار الموافقة',
    approved: 'موافق عليها',
    rejected: 'مرفوضة',
    suspended: 'موقوفة',
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <div className="aspect-video bg-gray-100 relative">
        {facility.image ? (
          <img src={facility.image} alt={facility.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Building2 className="w-12 h-12 text-gray-300" />
          </div>
        )}
        <span className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-medium ${statusColors[facility.status]}`}>
          {statusLabels[facility.status]}
        </span>
        {facility.verified && (
          <div className="absolute top-3 left-3 bg-blue-500 text-white p-1.5 rounded-full">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        )}
      </div>
      
      <div className="p-4">
        <h3 className="font-bold text-[#1A1A1A] mb-1">{facility.name}</h3>
        <p className="text-sm text-gray-500 mb-3">{facility.category}</p>
        
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <MapPin className="w-4 h-4" />
            <span>{facility.location}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Phone className="w-4 h-4" />
            <span dir="ltr">{facility.phone}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Star className="w-4 h-4 text-amber-500" />
            <span>{toArabicNumber(facility.rating)} ({toArabicNumber(facility.reviews)} تقييم)</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Clock className="w-4 h-4" />
            <span>انضم في {facility.joinDate}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={onView} variant="outline" size="sm" className="flex-1 rounded-lg">
            <Eye className="w-4 h-4 ml-1" />
            عرض
          </Button>
          {facility.status === 'pending' && (
            <>
              <Button onClick={onApprove} size="sm" className="flex-1 bg-green-600 hover:bg-green-700 rounded-lg">
                <CheckCircle2 className="w-4 h-4 ml-1" />
                قبول
              </Button>
              <Button onClick={onReject} size="sm" variant="outline" className="flex-1 text-red-600 border-red-200 rounded-lg">
                <XCircle className="w-4 h-4 ml-1" />
                رفض
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminFacilitiesManagement() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [, navigate] = useLocation();
  
  const [facilities, setFacilities] = useState([
    { id: 1, name: 'قاعة الفرح للاحتفالات', category: 'قاعات أفراح', location: 'الرياض - حي النخيل', phone: '+966 50 123 4567', rating: 4.8, reviews: 156, status: 'pending', joinDate: '٢٠ يناير ٢٠٢٦', verified: false },
    { id: 2, name: 'استوديو النجوم للتصوير', category: 'تصوير', location: 'جدة - حي الروضة', phone: '+966 55 987 6543', rating: 4.9, reviews: 89, status: 'approved', joinDate: '١٥ يناير ٢٠٢٦', verified: true },
    { id: 3, name: 'تنسيقات الورد', category: 'تنسيق زهور', location: 'الدمام - حي الفيصلية', phone: '+966 54 456 7890', rating: 4.7, reviews: 67, status: 'pending', joinDate: '١٠ يناير ٢٠٢٦', verified: false },
    { id: 4, name: 'قاعة السعادة', category: 'قاعات أفراح', location: 'الرياض - حي العليا', phone: '+966 56 321 0987', rating: 4.5, reviews: 234, status: 'approved', joinDate: '٥ يناير ٢٠٢٦', verified: true },
    { id: 5, name: 'كيك الأحلام', category: 'حلويات', location: 'جدة - حي السلامة', phone: '+966 59 654 3210', rating: 4.6, reviews: 45, status: 'rejected', joinDate: '١ يناير ٢٠٢٦', verified: false },
    { id: 6, name: 'ديكورات الفخامة', category: 'ديكور', location: 'الرياض - حي الملقا', phone: '+966 58 789 0123', rating: 4.4, reviews: 78, status: 'suspended', joinDate: '٢٥ ديسمبر ٢٠٢٥', verified: false },
  ]);

  const filteredFacilities = facilities.filter(f => {
    const matchesSearch = f.name.includes(searchQuery) || f.category.includes(searchQuery) || f.location.includes(searchQuery);
    const matchesStatus = selectedStatus === 'all' || f.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const handleApprove = (id: number) => {
    setFacilities(prev => prev.map(f => f.id === id ? { ...f, status: 'approved' } : f));
    toast.success('تم قبول المنشأة بنجاح');
  };

  const handleReject = (id: number) => {
    setFacilities(prev => prev.map(f => f.id === id ? { ...f, status: 'rejected' } : f));
    toast.error('تم رفض المنشأة');
  };

  const stats = {
    total: facilities.length,
    pending: facilities.filter(f => f.status === 'pending').length,
    approved: facilities.filter(f => f.status === 'approved').length,
    rejected: facilities.filter(f => f.status === 'rejected').length,
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5]" dir="rtl">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:mr-64">
        <header className="bg-white sticky top-0 z-30 shadow-sm">
          <div className="px-5 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button onClick={() => setSidebarOpen(true)} className="lg:hidden w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                  <Menu className="w-5 h-5 text-gray-600" />
                </button>
                <div>
                  <h1 className="text-xl font-bold text-[#1A1A1A]">إدارة المنشآت</h1>
                  <p className="text-sm text-gray-500">{toArabicNumber(stats.total)} منشأة</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="p-5 space-y-6">
          {/* إحصائيات */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-[#1A1A1A]">{toArabicNumber(stats.total)}</div>
              <div className="text-sm text-gray-500">إجمالي المنشآت</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-amber-600">{toArabicNumber(stats.pending)}</div>
              <div className="text-sm text-gray-500">بانتظار الموافقة</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-green-600">{toArabicNumber(stats.approved)}</div>
              <div className="text-sm text-gray-500">موافق عليها</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-red-600">{toArabicNumber(stats.rejected)}</div>
              <div className="text-sm text-gray-500">مرفوضة</div>
            </div>
          </div>

          {/* البحث والفلاتر */}
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="بحث بالاسم أو الفئة أو الموقع..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10 bg-gray-50 border-0 rounded-xl"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto">
                {facilityStatuses.map((status) => (
                  <button
                    key={status.id}
                    onClick={() => setSelectedStatus(status.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                      selectedStatus === status.id 
                        ? 'bg-[#8B1538] text-white' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {status.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* قائمة المنشآت */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFacilities.map((facility) => (
              <FacilityCard 
                key={facility.id} 
                facility={facility}
                onApprove={() => handleApprove(facility.id)}
                onReject={() => handleReject(facility.id)}
                onView={() => navigate(`/admin/facilities/${facility.id}`)}
              />
            ))}
          </div>

          {filteredFacilities.length === 0 && (
            <div className="text-center py-12 bg-white rounded-xl">
              <Building2 className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">لا توجد منشآت مطابقة للبحث</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
