import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Percent, Info, CreditCard, Wallet, TrendingUp, HelpCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export default function CommissionsSettings() {
  // نسب العمولة الثابتة حسب نوع الاشتراك
  const commissionRates = {
    free: {
      name: "المبتدئ",
      bookingCommission: 10,
      productCommission: 8,
      paymentProcessing: 2.5,
      withdrawalFee: 1,
    },
    pro: {
      name: "الاحترافي",
      bookingCommission: 7,
      productCommission: 5,
      paymentProcessing: 2.5,
      withdrawalFee: 0.5,
    },
    enterprise: {
      name: "المؤسسي",
      bookingCommission: 5,
      productCommission: 3,
      paymentProcessing: 2,
      withdrawalFee: 0,
    },
  };

  // افتراض أن المورد في الباقة الاحترافية
  const currentPlan = "pro";
  const rates = commissionRates[currentPlan];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-slate-50" dir="rtl">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-purple-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Link href="/nasaq/dashboard">
              <button className="p-2 hover:bg-purple-50 rounded-xl transition-colors">
                <ArrowRight className="w-5 h-5 text-[var(--nasaq-primary)]" />
              </button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900">العمولات والرسوم</h1>
              <p className="text-sm text-gray-500">عرض نسب العمولة والرسوم المطبقة على حسابك</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Current Plan Badge */}
        <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-violet-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-[var(--nasaq-primary)] rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">باقتك الحالية</p>
                  <p className="text-lg font-bold text-purple-700">{rates.name}</p>
                </div>
              </div>
              <Link href="/vendor/subscription">
                <button className="px-4 py-2 bg-[var(--nasaq-primary)] text-white rounded-xl text-sm font-medium hover:bg-purple-700 transition-colors">
                  ترقية الباقة
                </button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Commission Rates */}
        <div className="grid gap-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Percent className="w-5 h-5 text-[var(--nasaq-primary)]" />
            نسب العمولة
          </h2>

          <div className="grid md:grid-cols-2 gap-4">
            {/* Booking Commission */}
            <Card className="border-gray-200 hover:border-purple-300 transition-colors">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-blue-600" />
                  </div>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <HelpCircle className="w-4 h-4 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="max-w-xs text-sm">تُخصم من قيمة كل حجز مكتمل</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">عمولة الحجوزات</h3>
                <p className="text-sm text-gray-500 mb-3">تُخصم عند إتمام كل حجز</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-[var(--nasaq-primary)]">{rates.bookingCommission}</span>
                  <span className="text-lg text-gray-500">%</span>
                </div>
              </CardContent>
            </Card>

            {/* Product Commission */}
            <Card className="border-gray-200 hover:border-purple-300 transition-colors">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                    <Wallet className="w-5 h-5 text-green-600" />
                  </div>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <HelpCircle className="w-4 h-4 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="max-w-xs text-sm">تُخصم من قيمة كل عملية بيع منتج</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">عمولة المنتجات</h3>
                <p className="text-sm text-gray-500 mb-3">تُخصم عند بيع المنتجات</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-green-600">{rates.productCommission}</span>
                  <span className="text-lg text-gray-500">%</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Processing Fees */}
        <div className="grid gap-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[var(--nasaq-primary)]" />
            رسوم المعالجة
          </h2>

          <div className="grid md:grid-cols-2 gap-4">
            {/* Payment Processing */}
            <Card className="border-gray-200">
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">رسوم بوابة الدفع</h3>
                    <p className="text-sm text-gray-500">Stripe / مدى</p>
                  </div>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-orange-600">{rates.paymentProcessing}</span>
                  <span className="text-lg text-gray-500">%</span>
                  <span className="text-sm text-gray-400 mr-2">+ 1 ر.س لكل عملية</span>
                </div>
              </CardContent>
            </Card>

            {/* Withdrawal Fee */}
            <Card className="border-gray-200">
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center">
                    <Wallet className="w-5 h-5 text-teal-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">رسوم السحب</h3>
                    <p className="text-sm text-gray-500">تحويل للحساب البنكي</p>
                  </div>
                </div>
                <div className="flex items-baseline gap-1">
                  {rates.withdrawalFee === 0 ? (
                    <Badge className="bg-green-100 text-green-700">مجاني</Badge>
                  ) : (
                    <>
                      <span className="text-2xl font-bold text-teal-600">{rates.withdrawalFee}</span>
                      <span className="text-lg text-gray-500">%</span>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Comparison Table */}
        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg">مقارنة الباقات</CardTitle>
            <CardDescription>اختر الباقة المناسبة لحجم أعمالك</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-right py-3 px-2 font-medium text-gray-600">الميزة</th>
                    <th className="text-center py-3 px-2 font-medium text-gray-600">المبتدئ</th>
                    <th className="text-center py-3 px-2 font-medium text-[var(--nasaq-primary)] bg-purple-50 rounded-t-lg">الاحترافي</th>
                    <th className="text-center py-3 px-2 font-medium text-gray-600">المؤسسي</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-100">
                    <td className="py-3 px-2 text-gray-700">عمولة الحجوزات</td>
                    <td className="text-center py-3 px-2">{commissionRates.free.bookingCommission}%</td>
                    <td className="text-center py-3 px-2 bg-purple-50 font-medium text-purple-700">{commissionRates.pro.bookingCommission}%</td>
                    <td className="text-center py-3 px-2">{commissionRates.enterprise.bookingCommission}%</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-3 px-2 text-gray-700">عمولة المنتجات</td>
                    <td className="text-center py-3 px-2">{commissionRates.free.productCommission}%</td>
                    <td className="text-center py-3 px-2 bg-purple-50 font-medium text-purple-700">{commissionRates.pro.productCommission}%</td>
                    <td className="text-center py-3 px-2">{commissionRates.enterprise.productCommission}%</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-3 px-2 text-gray-700">رسوم بوابة الدفع</td>
                    <td className="text-center py-3 px-2">{commissionRates.free.paymentProcessing}%</td>
                    <td className="text-center py-3 px-2 bg-purple-50 font-medium text-purple-700">{commissionRates.pro.paymentProcessing}%</td>
                    <td className="text-center py-3 px-2">{commissionRates.enterprise.paymentProcessing}%</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-2 text-gray-700">رسوم السحب</td>
                    <td className="text-center py-3 px-2">{commissionRates.free.withdrawalFee}%</td>
                    <td className="text-center py-3 px-2 bg-purple-50 font-medium text-purple-700">{commissionRates.pro.withdrawalFee}%</td>
                    <td className="text-center py-3 px-2">
                      <Badge className="bg-green-100 text-green-700 text-xs">مجاني</Badge>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Info Note */}
        <Card className="border-blue-200 bg-blue-50/50">
          <CardContent className="p-4">
            <div className="flex gap-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">ملاحظة مهمة</p>
                <p className="text-blue-700">
                  يتم خصم العمولات تلقائياً من كل عملية ناجحة. يمكنك متابعة تفاصيل العمولات المخصومة من صفحة التقارير المالية.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
