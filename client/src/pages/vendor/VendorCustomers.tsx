import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  Search, Phone, Mail, ChevronLeft, Star,
  ArrowLeft, Loader2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { toArabicNumber } from "@/lib/arabicNumbers";

// مكون التنقل السفلي
function BottomNav() {
  const [location] = useLocation();
  
  const navItems = [
    { path: "/vendor", icon: Home, label: "الرئيسية" },
    { path: "/vendor/customers", icon: Users, label: "العملاء" },
    { path: "/vendor/add", icon: Plus, label: "إضافة", isMain: true },
    { path: "/vendor/bookings", icon: Calendar, label: "الحجوزات" },
    { path: "/vendor/more", icon: MoreHorizontal, label: "المزيد" },
  ];
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50 safe-area-bottom">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const isActive = location === item.path || 
            (item.path !== "/vendor" && location.startsWith(item.path));
          const Icon = item.icon;
          
          if (item.isMain) {
            return (
              <Link key={item.path} href={item.path}>
                <div className="flex flex-col items-center -mt-6">
                  <div className="w-14 h-14 rounded-full bg-[#8B1538] flex items-center justify-center shadow-lg">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-xs text-[#8B1538] font-medium mt-1">{item.label}</span>
                </div>
              </Link>
            );
          }
          
          return (
            <Link key={item.path} href={item.path}>
              <div className="flex flex-col items-center py-2 px-4">
                <Icon className={`w-6 h-6 ${isActive ? 'text-[#8B1538]' : 'text-gray-400'}`} />
                <span className={`text-xs mt-1 ${isActive ? 'text-[#8B1538] font-medium' : 'text-gray-400'}`}>
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

// مكون بطاقة العميل
function CustomerCard({ customer }: { customer: any }) {
  return (
    <Link href={`/vendor/customers/${customer.id}`}>
      <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-full bg-[#8B1538]/10 flex items-center justify-center flex-shrink-0">
            {customer.avatar ? (
              <img src={customer.avatar} alt={customer.name} className="w-full h-full rounded-full object-cover" />
            ) : (
              <span className="text-[#8B1538] font-bold text-lg">
                {customer.name?.charAt(0) || '؟'}
              </span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <h4 className="font-bold text-[#1A1A1A] truncate">{customer.name}</h4>
              <ChevronLeft className="w-5 h-5 text-gray-400 flex-shrink-0" />
            </div>
            {customer.phone && (
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                <Phone className="w-4 h-4" />
                <span dir="ltr">{customer.phone}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">
                {toArabicNumber(customer.bookingsCount || 0)} حجز
              </span>
              <div className="flex items-center gap-2">
                {customer.totalSpent > 0 && (
                  <span className="text-xs text-green-600 font-medium">
                    {toArabicNumber(customer.totalSpent)} ر.س
                  </span>
                )}
                {customer.averageRating > 0 && (
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    <span className="text-sm font-medium">{toArabicNumber(customer.averageRating.toFixed(1))}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function VendorCustomers() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  
  // جلب العملاء من قاعدة البيانات
  const { data: customersData, isLoading } = trpc.vendor.getCustomers.useQuery({
    search: searchQuery || undefined,
    limit: 20,
    page: currentPage
  });

  const customers = customersData?.customers || [];
  // حساب الإحصائيات من البيانات
  const allCustomers = customersData?.customers || [];
  const stats = {
    total: customersData?.total || 0,
    newThisMonth: allCustomers.filter((c: any) => {
      const lastMonth = new Date();
      lastMonth.setMonth(lastMonth.getMonth() - 1);
      return new Date(c.lastBooking) > lastMonth;
    }).length,
    vipCount: allCustomers.filter((c: any) => c.totalSpent > 10000).length
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
      {/* Header */}
      <header className="bg-white sticky top-0 z-40 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/vendor">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
              </div>
            </Link>
            <h1 className="text-xl font-bold text-[#1A1A1A]">العملاء</h1>
          </div>
          
          {/* البحث */}
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="بحث بالاسم أو رقم الجوال..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 bg-gray-50 border-0 rounded-xl"
            />
          </div>
        </div>
      </header>

      <main className="px-5 py-6">
        {/* إحصائيات سريعة */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-white rounded-xl p-3 text-center shadow-sm">
            <div className="text-2xl font-bold text-[#8B1538]">{toArabicNumber(stats.total)}</div>
            <div className="text-xs text-gray-500">إجمالي العملاء</div>
          </div>
          <div className="bg-white rounded-xl p-3 text-center shadow-sm">
            <div className="text-2xl font-bold text-green-600">{toArabicNumber(stats.newThisMonth)}</div>
            <div className="text-xs text-gray-500">عملاء جدد</div>
          </div>
          <div className="bg-white rounded-xl p-3 text-center shadow-sm">
            <div className="text-2xl font-bold text-blue-600">{toArabicNumber(stats.vipCount)}</div>
            <div className="text-xs text-gray-500">عملاء VIP</div>
          </div>
        </div>

        {/* قائمة العملاء */}
        <div className="space-y-3">
          {isLoading ? (
            // Skeleton loading
            Array(5).fill(0).map((_, i) => (
              <div key={i} className="bg-white rounded-xl p-4 shadow-sm animate-pulse">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-full bg-gray-200" />
                  <div className="flex-1">
                    <div className="h-5 bg-gray-200 rounded w-1/2 mb-2" />
                    <div className="h-4 bg-gray-100 rounded w-1/3" />
                  </div>
                </div>
              </div>
            ))
          ) : customers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">
                {searchQuery ? 'لا يوجد عملاء مطابقين للبحث' : 'لا يوجد عملاء حتى الآن'}
              </p>
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="mt-2 text-[#8B1538] text-sm"
                >
                  مسح البحث
                </button>
              )}
            </div>
          ) : (
            <>
              {customers.map((customer: any) => (
                <CustomerCard key={customer.id} customer={customer} />
              ))}
              
              {/* Pagination */}
              {customersData && customersData.pages > 1 && (
                <div className="flex justify-center gap-2 mt-6">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => p - 1)}
                    className="px-4 py-2 text-sm bg-white rounded-lg shadow-sm disabled:opacity-50"
                  >
                    السابق
                  </button>
                  <span className="px-4 py-2 text-sm">
                    {toArabicNumber(currentPage)} / {toArabicNumber(customersData.pages)}
                  </span>
                  <button
                    disabled={currentPage === customersData.pages}
                    onClick={() => setCurrentPage(p => p + 1)}
                    className="px-4 py-2 text-sm bg-white rounded-lg shadow-sm disabled:opacity-50"
                  >
                    التالي
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* التنقل السفلي */}
      <BottomNav />
    </div>
  );
}
