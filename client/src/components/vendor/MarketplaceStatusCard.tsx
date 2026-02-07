/**
 * بطاقة حالة ظهور المنشأة في السوق
 * تظهر للمورد في لوحة التحكم - للعرض فقط
 */

import { trpc } from "@/lib/trpc";
import { Store, CheckCircle2, AlertCircle, Info, Crown } from "lucide-react";

export function MarketplaceStatusCard() {
  const { data: status, isLoading } = trpc.vendorMarketplaceStatus.getMarketplaceStatus.useQuery();

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl p-5 shadow-sm animate-pulse">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-gray-200" />
          <div className="h-5 bg-gray-200 rounded w-32" />
        </div>
        <div className="h-4 bg-gray-200 rounded w-full" />
      </div>
    );
  }

  if (!status) return null;

  // تحديد الأيقونة واللون حسب الحالة
  const getStatusIcon = () => {
    if (status.marketplaceEnabled) {
      return <CheckCircle2 className="w-5 h-5 text-green-600" />;
    }
    if (!status.hasActiveSubscription) {
      return <AlertCircle className="w-5 h-5 text-amber-600" />;
    }
    if (!status.planAllowsMarketplace) {
      return <Crown className="w-5 h-5 text-[var(--nasaq-primary)]" />;
    }
    return <Info className="w-5 h-5 text-blue-600" />;
  };

  const getStatusColor = () => {
    if (status.marketplaceEnabled) return "bg-green-50 border-green-200";
    if (!status.hasActiveSubscription) return "bg-amber-50 border-amber-200";
    if (!status.planAllowsMarketplace) return "bg-purple-50 border-purple-200";
    return "bg-blue-50 border-blue-200";
  };

  const getIconBgColor = () => {
    if (status.marketplaceEnabled) return "bg-green-100";
    if (!status.hasActiveSubscription) return "bg-amber-100";
    if (!status.planAllowsMarketplace) return "bg-[var(--nasaq-bg-light)]";
    return "bg-blue-100";
  };

  return (
    <div className={`rounded-2xl p-5 shadow-sm border ${getStatusColor()}`}>
      <div className="flex items-start gap-4">
        <div className={`w-12 h-12 rounded-xl ${getIconBgColor()} flex items-center justify-center flex-shrink-0`}>
          <Store className="w-6 h-6 text-[var(--nasaq-primary)]" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="font-bold text-foreground">الظهور في السوق</h3>
            {getStatusIcon()}
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">
            {status.message}
          </p>
          
          {/* عرض حالة الاشتراك */}
          {status.hasActiveSubscription && status.subscriptionPlanName && (
            <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
              <span className="px-2 py-1 bg-white/50 rounded-full">
                {status.subscriptionPlanName}
              </span>
              {status.planAllowsMarketplace && (
                <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full">
                  يدعم السوق
                </span>
              )}
            </div>
          )}
          
          {/* رسالة الترقية */}
          {status.hasActiveSubscription && !status.planAllowsMarketplace && (
            <div className="mt-3">
              <button className="text-sm text-[var(--nasaq-primary)] font-medium hover:underline">
                ترقية الاشتراك للظهور في السوق
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
