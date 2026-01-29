import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { 
  Search, Phone, ChevronLeft, Star, Users
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { NasaqLayout, nasaqColors } from "@/components/nasaq";
import { NasaqCard } from "@/components/nasaq";

// مكون بطاقة العميل بهوية نسق
function CustomerCard({ customer }: { customer: any }) {
  return (
    <Link href={`/vendor/customers/${customer.id}`}>
      <NasaqCard hover className="p-3">
        <div className="flex items-start gap-3">
          <div 
            className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: '#e2e8f0' }}
          >
            {customer.avatar ? (
              <img src={customer.avatar} alt={customer.name} className="w-full h-full rounded-full object-cover" />
            ) : (
              <span className="font-bold text-sm" style={{ color: nasaqColors.primary }}>
                {customer.name?.charAt(0) || '؟'}
              </span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <h4 className="font-semibold text-sm truncate" style={{ color: nasaqColors.text }}>
                {customer.name}
              </h4>
              <ChevronLeft className="w-4 h-4 flex-shrink-0" style={{ color: nasaqColors.textMuted }} />
            </div>
            {customer.phone && (
              <div className="flex items-center gap-1 text-xs mb-1" style={{ color: nasaqColors.textMuted }}>
                <Phone className="w-3 h-3" />
                <span dir="ltr">{customer.phone}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-xs" style={{ color: nasaqColors.textMuted }}>
                {toArabicNumber(customer.bookingsCount || 0)} حجز
              </span>
              <div className="flex items-center gap-2">
                {customer.totalSpent > 0 && (
                  <span className="text-xs font-medium text-emerald-600">
                    {toArabicNumber(customer.totalSpent)} ر.س
                  </span>
                )}
                {customer.averageRating > 0 && (
                  <div className="flex items-center gap-0.5">
                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                    <span className="text-xs font-medium">{toArabicNumber(customer.averageRating.toFixed(1))}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </NasaqCard>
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
    <NasaqLayout title="العملاء" showBackButton backUrl="/vendor">
      <div className="px-4 py-4" dir="rtl">
        {/* البحث */}
        <div className="relative mb-4">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: nasaqColors.textMuted }} />
          <Input
            placeholder="بحث بالاسم أو رقم الجوال..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10 bg-white border-slate-200 rounded-lg text-sm"
          />
        </div>

        {/* إحصائيات سريعة */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <NasaqCard className="p-2 text-center">
            <div className="text-lg font-bold" style={{ color: nasaqColors.primary }}>
              {toArabicNumber(stats.total)}
            </div>
            <div className="text-[10px]" style={{ color: nasaqColors.textMuted }}>إجمالي العملاء</div>
          </NasaqCard>
          <NasaqCard className="p-2 text-center">
            <div className="text-lg font-bold text-emerald-600">{toArabicNumber(stats.newThisMonth)}</div>
            <div className="text-[10px]" style={{ color: nasaqColors.textMuted }}>عملاء جدد</div>
          </NasaqCard>
          <NasaqCard className="p-2 text-center">
            <div className="text-lg font-bold text-blue-600">{toArabicNumber(stats.vipCount)}</div>
            <div className="text-[10px]" style={{ color: nasaqColors.textMuted }}>عملاء VIP</div>
          </NasaqCard>
        </div>

        {/* قائمة العملاء */}
        <div className="space-y-2">
          {isLoading ? (
            Array(5).fill(0).map((_, i) => (
              <NasaqCard key={i} className="p-3 animate-pulse">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-200" />
                  <div className="flex-1">
                    <div className="h-4 bg-slate-200 rounded w-1/2 mb-2" />
                    <div className="h-3 bg-slate-100 rounded w-1/3" />
                  </div>
                </div>
              </NasaqCard>
            ))
          ) : customers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-12 h-12 mx-auto mb-3" style={{ color: nasaqColors.textMuted }} />
              <p className="text-sm" style={{ color: nasaqColors.textMuted }}>
                {searchQuery ? 'لا يوجد عملاء مطابقين للبحث' : 'لا يوجد عملاء حتى الآن'}
              </p>
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="mt-2 text-sm"
                  style={{ color: nasaqColors.primary }}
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
                <div className="flex justify-center gap-2 mt-4">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => p - 1)}
                    className="px-3 py-1.5 text-xs bg-white rounded-lg border border-slate-200 disabled:opacity-50"
                  >
                    السابق
                  </button>
                  <span className="px-3 py-1.5 text-xs" style={{ color: nasaqColors.textMuted }}>
                    {toArabicNumber(currentPage)} / {toArabicNumber(customersData.pages)}
                  </span>
                  <button
                    disabled={currentPage === customersData.pages}
                    onClick={() => setCurrentPage(p => p + 1)}
                    className="px-3 py-1.5 text-xs bg-white rounded-lg border border-slate-200 disabled:opacity-50"
                  >
                    التالي
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </NasaqLayout>
  );
}
