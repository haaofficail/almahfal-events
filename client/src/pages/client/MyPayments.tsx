/**
 * My Payments - صفحة اتفاقيات الدفع للعميل
 * عرض جميع اتفاقيات الدفع مع حالاتها
 */

import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  FileText, Clock, CheckCircle2, AlertCircle,
  Calendar, DollarSign, Upload, Eye, Filter
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function MyPayments() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  
  const { data, isLoading } = trpc.paymentAgreements.getMyAgreements.useQuery({});
  const agreements = data?.agreements || [];

  // Status Badge Component
  const StatusBadge = ({ status }: { status: string }) => {
    const config = {
      pending: { label: "معلق", color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
      partial: { label: "مدفوع جزئياً", color: "bg-blue-100 text-blue-800 border-blue-200" },
      completed: { label: "مكتمل", color: "bg-green-100 text-green-800 border-green-200" },
      disputed: { label: "متنازع عليه", color: "bg-red-100 text-red-800 border-red-200" },
      cancelled: { label: "ملغي", color: "bg-gray-100 text-gray-800 border-gray-200" },
    };
    const { label, color } = config[status as keyof typeof config] || config.pending;
    return <Badge className={`${color} border`}>{label}</Badge>;
  };

  // Payment Method Icon
  const getPaymentMethodLabel = (method: string) => {
    const labels = {
      cash: "نقدي",
      bank_transfer: "تحويل بنكي",
      installments: "أقساط",
      check: "شيك",
      deferred: "آجل",
      mixed: "مختلط",
    };
    return labels[method as keyof typeof labels] || method;
  };

  // Filter agreements
  const filteredAgreements = (agreements as any)?.filter(
    (agreement: any) => statusFilter === "all" || agreement.status === statusFilter
  );

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">اتفاقيات الدفع</h1>
        <p className="text-gray-600">إدارة جميع اتفاقيات الدفع والأقساط الخاصة بك</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">إجمالي الاتفاقيات</p>
                <p className="text-2xl font-bold">{agreements.length}</p>
              </div>
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">معلقة</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {(agreements as any)?.filter((a: any) => a.status === 'pending').length || 0}
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">مكتملة</p>
                <p className="text-2xl font-bold text-green-600">
                  {(agreements as any)?.filter((a: any) => a.status === 'completed').length || 0}
                </p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">متنازع عليها</p>
                <p className="text-2xl font-bold text-red-600">
                  {agreements?.filter((a: any) => a.status === 'disputed').length || 0}
                </p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6">
        <Filter className="w-5 h-5 text-gray-600" />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="تصفية حسب الحالة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الحالات</SelectItem>
            <SelectItem value="pending">معلق</SelectItem>
            <SelectItem value="partial">مدفوع جزئياً</SelectItem>
            <SelectItem value="completed">مكتمل</SelectItem>
            <SelectItem value="disputed">متنازع عليه</SelectItem>
            <SelectItem value="cancelled">ملغي</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Agreements List */}
      {filteredAgreements && filteredAgreements.length > 0 ? (
        <div className="space-y-4">
          {filteredAgreements.map((agreement: any) => (
            <Card key={agreement.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold">{agreement.title}</h3>
                      <StatusBadge status={agreement.status} />
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{agreement.description}</p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="flex items-center gap-2 text-sm">
                        <DollarSign className="w-4 h-4 text-gray-500" />
                        <div>
                          <p className="text-gray-600">المبلغ الإجمالي</p>
                          <p className="font-semibold">{agreement.totalAmount.toLocaleString()} ر.س</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-gray-500" />
                        <div>
                          <p className="text-gray-600">المدفوع</p>
                          <p className="font-semibold text-green-600">{agreement.paidAmount.toLocaleString()} ر.س</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-gray-500" />
                        <div>
                          <p className="text-gray-600">المتبقي</p>
                          <p className="font-semibold text-orange-600">
                            {(agreement.totalAmount - agreement.paidAmount).toLocaleString()} ر.س
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <div>
                          <p className="text-gray-600">طريقة الدفع</p>
                          <p className="font-semibold">{getPaymentMethodLabel(agreement.paymentMethod)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <Link href={`/client/payments/${agreement.id}`}>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Eye className="w-4 h-4" />
                      التفاصيل
                    </Button>
                  </Link>
                </div>
                
                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-gray-600">نسبة الإنجاز</span>
                    <span className="font-semibold">
                      {((agreement.paidAmount / agreement.totalAmount) * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full transition-all"
                      style={{ width: `${(agreement.paidAmount / agreement.totalAmount) * 100}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-16 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">لا توجد اتفاقيات دفع</h3>
            <p className="text-gray-600">لم تقم بإنشاء أي اتفاقية دفع بعد</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
