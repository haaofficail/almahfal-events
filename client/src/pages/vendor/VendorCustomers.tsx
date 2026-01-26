import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  Search, Phone, Mail, ChevronLeft, Star,
  ArrowLeft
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
            <span className="text-[#8B1538] font-bold text-lg">
              {customer.name.charAt(0)}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <h4 className="font-bold text-[#1A1A1A] truncate">{customer.name}</h4>
              <ChevronLeft className="w-5 h-5 text-gray-400 flex-shrink-0" />
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <Phone className="w-4 h-4" />
              <span dir="ltr">{customer.phone}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">
                {toArabicNumber(customer.bookingsCount)} حجز
              </span>
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span className="text-sm font-medium">{toArabicNumber(customer.rating)}</span>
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
  
  // بيانات تجريبية للعملاء
  const customers = [
    { id: 1, name: 'أحمد محمد العمري', phone: '+966 50 123 4567', bookingsCount: 5, rating: 4.8, totalSpent: 15000 },
    { id: 2, name: 'سارة علي السعيد', phone: '+966 55 987 6543', bookingsCount: 3, rating: 5.0, totalSpent: 8500 },
    { id: 3, name: 'خالد عبدالله الفهد', phone: '+966 54 456 7890', bookingsCount: 8, rating: 4.5, totalSpent: 25000 },
    { id: 4, name: 'نورة سعد القحطاني', phone: '+966 56 321 0987', bookingsCount: 2, rating: 4.9, totalSpent: 6000 },
    { id: 5, name: 'محمد فهد الدوسري', phone: '+966 59 654 3210', bookingsCount: 12, rating: 4.7, totalSpent: 42000 },
    { id: 6, name: 'فاطمة أحمد الشمري', phone: '+966 58 789 0123', bookingsCount: 4, rating: 5.0, totalSpent: 12000 },
  ];
  
  const filteredCustomers = customers.filter(c => 
    c.name.includes(searchQuery) || c.phone.includes(searchQuery)
  );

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
            <div className="text-2xl font-bold text-[#8B1538]">{toArabicNumber(customers.length)}</div>
            <div className="text-xs text-gray-500">إجمالي العملاء</div>
          </div>
          <div className="bg-white rounded-xl p-3 text-center shadow-sm">
            <div className="text-2xl font-bold text-green-600">{toArabicNumber(3)}</div>
            <div className="text-xs text-gray-500">عملاء جدد</div>
          </div>
          <div className="bg-white rounded-xl p-3 text-center shadow-sm">
            <div className="text-2xl font-bold text-blue-600">{toArabicNumber(2)}</div>
            <div className="text-xs text-gray-500">عملاء VIP</div>
          </div>
        </div>

        {/* قائمة العملاء */}
        <div className="space-y-3">
          {filteredCustomers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">لا يوجد عملاء مطابقين للبحث</p>
            </div>
          ) : (
            filteredCustomers.map((customer) => (
              <CustomerCard key={customer.id} customer={customer} />
            ))
          )}
        </div>
      </main>

      {/* التنقل السفلي */}
      <BottomNav />
    </div>
  );
}
