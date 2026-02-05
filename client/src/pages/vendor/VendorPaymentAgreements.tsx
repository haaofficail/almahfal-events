/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Vendor Payment Agreements - اتفاقيات الدفع لمقدم الخدمة
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * صفحة عرض جميع اتفاقيات الدفع المرتبطة بمنشآت مقدم الخدمة
 * - عرض قائمة الاتفاقيات مع فلترة حسب الحالة
 * - عرض الإثباتات المعلقة التي تحتاج مراجعة
 * - الانتقال لتفاصيل الاتفاقية لمراجعة الإثباتات
 */

import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  FileText, Clock, CheckCircle2, AlertCircle, Eye,
  Filter, Search, DollarSign, Calendar
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function VendorPaymentAgreements() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // جلب اتفاقيات الدفع
  const { data, isLoading } = trpc.paymentAgreements.getVendorAgreements.useQuery({
    status: statusFilter === "all" ? undefined : statusFilter as any,
    limit: 50,
    offset: 0,
  });

  // جلب الإثباتات المعلقة
  const { data: pendingProofs } = trpc.paymentAgreements.getPendingProofs.useQuery();

  const agreements = data?.agreements || [];
  const pendingCount = pendingProofs?.proofs?.length || 0;

  // فلترة الاتفاقيات حسب البحث
  const filteredAgreements = agreements.filter((agreement: any) =>
    agreement.id.toString().includes(searchQuery) ||
    agreement.bookingId.toString().includes(searchQuery)
  );

  // مكون Badge للحالة
  const StatusBadge = ({ status }: { status: string }) => {
    const statusConfig = {
      pending: { label: "معلق", className: "bg-yellow-100 text-yellow-800" },
      partial: { label: "مدفوع جزئياً", className: "bg-blue-100 text-blue-800" },
      completed: { label: "مكتمل", className: "bg-green-100 text-green-800" },
      disputed: { label: "متنازع عليه", className: "bg-red-100 text-red-800" },
      cancelled: { label: "ملغي", className: "bg-gray-100 text-gray-800" },
    };
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  // مكون Badge لطريقة الدفع
  const PaymentMethodBadge = ({ method }: { method: string }) => {
    const methodLabels: Record<string, string> = {
      cash: "نقدي",
      bank_transfer: "تحويل بنكي",
      installments: "أقساط",
      check: "شيك",
      deferred: "آجل",
      mixed: "مختلط",
    };
    return (
      <Badge variant="outline" className="text-xs">
        {methodLabels[method] || method}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">اتفاقيات الدفع</h1>
        <p className="text-gray-600">إدارة ومراجعة اتفاقيات الدفع مع العملاء</p>
      </div>

      {/* إحصائيات سريعة */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">إجمالي الاتفاقيات</p>
                <p className="text-2xl font-bold text-gray-900">{agreements.length}</p>
              </div>
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">إثباتات معلقة</p>
                <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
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
                  {agreements.filter((a: any) => a.status === "completed").length}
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
                  {agreements.filter((a: any) => a.status === "disputed").length}
                </p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* فلاتر وبحث */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  placeholder="بحث برقم الاتفاقية أو الحجز..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10"
                />
              </div>
            </div>
            <div className="w-full md:w-48">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="الحالة" />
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
          </div>
        </CardContent>
      </Card>

      {/* قائمة الاتفاقيات */}
      <div className="space-y-4">
        {filteredAgreements.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">لا توجد اتفاقيات دفع</p>
            </CardContent>
          </Card>
        ) : (
          filteredAgreements.map((agreement: any) => (
            <Card key={agreement.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        اتفاقية #{agreement.id}
                      </h3>
                      <StatusBadge status={agreement.status} />
                      <PaymentMethodBadge method={agreement.paymentMethod} />
                    </div>
                    <p className="text-sm text-gray-600 mb-3">
                      حجز رقم #{agreement.bookingId}
                    </p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">المبلغ الإجمالي</p>
                        <p className="font-semibold text-gray-900">
                          {parseFloat(agreement.totalAmount).toLocaleString()} ر.س
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">المدفوع</p>
                        <p className="font-semibold text-green-600">
                          {parseFloat(agreement.paidAmount).toLocaleString()} ر.س
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">المتبقي</p>
                        <p className="font-semibold text-orange-600">
                          {(parseFloat(agreement.totalAmount) - parseFloat(agreement.paidAmount)).toLocaleString()} ر.س
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">تاريخ الإنشاء</p>
                        <p className="font-semibold text-gray-900">
                          {new Date(agreement.createdAt).toLocaleDateString('ar-SA')}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link href={`/vendor/payments/${agreement.id}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 ml-2" />
                        عرض التفاصيل
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
