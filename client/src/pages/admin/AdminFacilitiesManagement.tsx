import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { 
  LayoutDashboard, Users, Building2, Calendar, 
  CreditCard, BarChart3, Settings, Search,
  Menu, X, LogOut, Filter, Eye, Star,
  CheckCircle2, XCircle, MapPin, Phone, Clock, Loader2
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
              <div className="w-10 h-10 rounded-xl bg-[var(--mahfal-primary)] flex items-center justify-center">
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
  { id: 'active', label: 'نشطة' },
  { id: 'inactive', label: 'غير نشطة' },
  { id: 'featured', label: 'مميزة' },
  { id: 'verified', label: 'موثقة' },
];

// مكون بطاقة المنشأة
function FacilityCard({ facility, onView }: { 
  facility: any; 
  onView: () => void;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <div className="aspect-video bg-gray-100 relative">
        {facility.coverImage || facility.logo ? (
          <img src={facility.coverImage || facility.logo} alt={facility.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Building2 className="w-12 h-12 text-gray-300" />
          </div>
        )}
        <div className="absolute top-3 right-3 flex gap-2">
          {facility.isActive ? (
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">نشطة</span>
          ) : (
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">غير نشطة</span>
          )}
          {facility.isFeatured && (
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">مميزة</span>
          )}
        </div>
        {facility.isVerified && (
          <div className="absolute top-3 left-3 bg-blue-500 text-white p-1.5 rounded-full">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        )}
      </div>
      
      <div className="p-4">
        <h3 className="font-bold text-[#1A1A1A] mb-1">{facility.name}</h3>
        <p className="text-sm text-gray-500 mb-3 line-clamp-2">{facility.shortDescription || facility.description || 'لا يوجد وصف'}</p>
        
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <MapPin className="w-4 h-4" />
            <span>{facility.city || 'غير محدد'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Phone className="w-4 h-4" />
            <span dir="ltr">{facility.phone || 'غير محدد'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Star className="w-4 h-4 text-amber-500" />
            <span>{toArabicNumber(facility.rating || 0)} ({toArabicNumber(facility.totalReviews || 0)} تقييم)</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Clock className="w-4 h-4" />
            <span>انضم في {facility.createdAt ? new Date(facility.createdAt).toLocaleDateString('ar-SA') : 'غير محدد'}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={onView} variant="outline" size="sm" className="flex-1 rounded-lg">
            <Eye className="w-4 h-4 ml-1" />
            عرض التفاصيل
          </Button>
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
  
  // جلب المنشآت من قاعدة البيانات
  const { data: facilitiesData, isLoading, refetch } = trpc.facilities.getAll.useQuery({
    search: searchQuery || undefined,
    featured: selectedStatus === 'featured' ? true : undefined,
    verified: selectedStatus === 'verified' ? true : undefined,
    limit: 100,
    offset: 0,
  });

  const facilities = facilitiesData?.facilities || [];
  
  // فلترة إضافية حسب الحالة
  const filteredFacilities = facilities.filter((f: any) => {
    if (selectedStatus === 'all') return true;
    if (selectedStatus === 'active') return f.isActive;
    if (selectedStatus === 'inactive') return !f.isActive;
    if (selectedStatus === 'featured') return f.isFeatured;
    if (selectedStatus === 'verified') return f.isVerified;
    return true;
  });

  const stats = {
    total: facilitiesData?.total || 0,
    active: facilities.filter((f: any) => f.isActive).length,
    featured: facilities.filter((f: any) => f.isFeatured).length,
    verified: facilities.filter((f: any) => f.isVerified).length,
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
              <Link href="/admin/facilities/create">
                <Button className="bg-[var(--mahfal-primary)] hover:bg-[#6B1028] text-white rounded-lg">
                  <Building2 className="w-4 h-4 ml-2" />
                  إضافة منشأة
                </Button>
              </Link>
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
              <div className="text-2xl font-bold text-green-600">{toArabicNumber(stats.active)}</div>
              <div className="text-sm text-gray-500">منشآت نشطة</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-amber-600">{toArabicNumber(stats.featured)}</div>
              <div className="text-sm text-gray-500">منشآت مميزة</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-2xl font-bold text-blue-600">{toArabicNumber(stats.verified)}</div>
              <div className="text-sm text-gray-500">منشآت موثقة</div>
            </div>
          </div>

          {/* البحث والفلترة */}
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="البحث عن منشأة..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10 rounded-lg"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
                {facilityStatuses.map((status) => (
                  <button
                    key={status.id}
                    onClick={() => setSelectedStatus(status.id)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors
                      ${selectedStatus === status.id 
                        ? 'bg-[var(--mahfal-primary)] text-white' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >
                    {status.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* قائمة المنشآت */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-[var(--mahfal-primary)]" />
            </div>
          ) : filteredFacilities.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center shadow-sm">
              <Building2 className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">لا توجد منشآت</h3>
              <p className="text-gray-500">لم يتم العثور على منشآت تطابق معايير البحث</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredFacilities.map((facility: any) => (
                <FacilityCard
                  key={facility.id}
                  facility={facility}
                  onView={() => navigate(`/vendor/${facility.slug || facility.id}`)}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
