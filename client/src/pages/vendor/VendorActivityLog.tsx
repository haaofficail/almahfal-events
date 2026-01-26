import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  ArrowLeft, History, Filter, Search, CheckCircle2,
  XCircle, Edit, DollarSign, User, Settings,
  Bell, FileText, Star
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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

// أنواع الأنشطة
const activityTypes = [
  { id: 'all', label: 'الكل' },
  { id: 'booking', label: 'حجوزات' },
  { id: 'payment', label: 'مدفوعات' },
  { id: 'service', label: 'خدمات' },
  { id: 'review', label: 'تقييمات' },
  { id: 'settings', label: 'إعدادات' },
];

// مكون عنصر النشاط
function ActivityItem({ activity }: { activity: any }) {
  const getIcon = () => {
    switch (activity.type) {
      case 'booking_created': return <Calendar className="w-5 h-5 text-blue-600" />;
      case 'booking_confirmed': return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'booking_cancelled': return <XCircle className="w-5 h-5 text-red-600" />;
      case 'payment_received': return <DollarSign className="w-5 h-5 text-green-600" />;
      case 'service_added': return <Plus className="w-5 h-5 text-purple-600" />;
      case 'service_updated': return <Edit className="w-5 h-5 text-amber-600" />;
      case 'review_received': return <Star className="w-5 h-5 text-amber-500" />;
      case 'settings_updated': return <Settings className="w-5 h-5 text-gray-600" />;
      default: return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  const getBgColor = () => {
    switch (activity.type) {
      case 'booking_created': return 'bg-blue-100';
      case 'booking_confirmed': return 'bg-green-100';
      case 'booking_cancelled': return 'bg-red-100';
      case 'payment_received': return 'bg-green-100';
      case 'service_added': return 'bg-purple-100';
      case 'service_updated': return 'bg-amber-100';
      case 'review_received': return 'bg-amber-100';
      case 'settings_updated': return 'bg-gray-100';
      default: return 'bg-gray-100';
    }
  };

  return (
    <div className="flex items-start gap-4 p-4 bg-white rounded-xl shadow-sm">
      <div className={`w-12 h-12 rounded-xl ${getBgColor()} flex items-center justify-center flex-shrink-0`}>
        {getIcon()}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-[#1A1A1A]">{activity.title}</p>
        <p className="text-sm text-gray-500 mt-1">{activity.description}</p>
        {activity.details && (
          <div className="mt-2 p-2 bg-gray-50 rounded-lg text-sm text-gray-600">
            {activity.details}
          </div>
        )}
      </div>
      <div className="text-left flex-shrink-0">
        <p className="text-xs text-gray-400">{activity.time}</p>
        <p className="text-xs text-gray-400">{activity.date}</p>
      </div>
    </div>
  );
}

export default function VendorActivityLog() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  
  // بيانات تجريبية
  const activities = [
    { 
      id: 1, 
      type: 'booking_confirmed', 
      title: 'تم تأكيد الحجز #١٠٠١', 
      description: 'حجز أحمد محمد لخدمة استقبال مواليد',
      details: 'المبلغ: ٨٠٠ ر.س | التاريخ: ٢٨ يناير ٢٠٢٦',
      time: '١٠:٣٠ ص',
      date: '٢٦ يناير ٢٠٢٦',
      category: 'booking'
    },
    { 
      id: 2, 
      type: 'payment_received', 
      title: 'تم استلام دفعة جديدة', 
      description: 'دفعة من حجز #١٠٠١',
      details: 'المبلغ: ٨٠٠ ر.س | طريقة الدفع: بطاقة ائتمان',
      time: '١٠:٣٥ ص',
      date: '٢٦ يناير ٢٠٢٦',
      category: 'payment'
    },
    { 
      id: 3, 
      type: 'booking_created', 
      title: 'حجز جديد #١٠٠٢', 
      description: 'سارة علي طلبت حجز تصوير حفل زفاف',
      time: '٩:١٥ ص',
      date: '٢٦ يناير ٢٠٢٦',
      category: 'booking'
    },
    { 
      id: 4, 
      type: 'review_received', 
      title: 'تقييم جديد ⭐⭐⭐⭐⭐', 
      description: 'خالد عبدالله قيّم خدمة قاعة VIP',
      details: '"خدمة ممتازة وتنظيم رائع، شكراً لكم"',
      time: '٣:٤٥ م',
      date: '٢٥ يناير ٢٠٢٦',
      category: 'review'
    },
    { 
      id: 5, 
      type: 'service_updated', 
      title: 'تم تحديث خدمة', 
      description: 'تم تعديل سعر خدمة استقبال مواليد',
      details: 'السعر القديم: ٧٠٠ ر.س → السعر الجديد: ٨٠٠ ر.س',
      time: '١١:٠٠ ص',
      date: '٢٥ يناير ٢٠٢٦',
      category: 'service'
    },
    { 
      id: 6, 
      type: 'booking_cancelled', 
      title: 'تم إلغاء الحجز #٩٩٨', 
      description: 'محمد فهد ألغى حجز حفل تخرج',
      details: 'سبب الإلغاء: تغيير في الموعد',
      time: '٢:٣٠ م',
      date: '٢٤ يناير ٢٠٢٦',
      category: 'booking'
    },
    { 
      id: 7, 
      type: 'service_added', 
      title: 'تم إضافة خدمة جديدة', 
      description: 'خدمة تصوير حفلات تخرج',
      details: 'السعر: ٢,٥٠٠ ر.س | المدة: ٤ ساعات',
      time: '٤:٠٠ م',
      date: '٢٣ يناير ٢٠٢٦',
      category: 'service'
    },
    { 
      id: 8, 
      type: 'settings_updated', 
      title: 'تم تحديث الإعدادات', 
      description: 'تم تغيير رقم الجوال',
      time: '١٠:٠٠ ص',
      date: '٢٢ يناير ٢٠٢٦',
      category: 'settings'
    },
  ];

  const filteredActivities = activities.filter(a => {
    const matchesSearch = a.title.includes(searchQuery) || a.description.includes(searchQuery);
    const matchesType = selectedType === 'all' || a.category === selectedType;
    return matchesSearch && matchesType;
  });

  // تجميع الأنشطة حسب التاريخ
  const groupedActivities = filteredActivities.reduce((groups: any, activity) => {
    const date = activity.date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(activity);
    return groups;
  }, {});

  return (
    <div className="min-h-screen bg-[#FAFAFA] pb-24" dir="rtl">
      {/* Header */}
      <header className="bg-white sticky top-0 z-40 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/vendor/more">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
              </div>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-[#1A1A1A]">سجل النشاط</h1>
              <p className="text-sm text-gray-500">جميع العمليات والتغييرات</p>
            </div>
          </div>
          
          {/* البحث */}
          <div className="relative mb-4">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="بحث في السجل..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 bg-gray-50 border-0 rounded-xl"
            />
          </div>

          {/* فلاتر */}
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-5 px-5">
            {activityTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => setSelectedType(type.id)}
                className={`
                  px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all
                  ${selectedType === type.id 
                    ? 'bg-[#8B1538] text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}
                `}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="px-5 py-6">
        {Object.keys(groupedActivities).length === 0 ? (
          <div className="text-center py-12">
            <History className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">لا توجد أنشطة</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedActivities).map(([date, activities]: [string, any]) => (
              <div key={date}>
                <h3 className="text-sm font-medium text-gray-500 mb-3">{date}</h3>
                <div className="space-y-3">
                  {activities.map((activity: any) => (
                    <ActivityItem key={activity.id} activity={activity} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* التنقل السفلي */}
      <BottomNav />
    </div>
  );
}
