import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Wallet, Search, CheckCircle, XCircle, Clock, DollarSign } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const ADMIN_COLORS = {
  primary: "#1E40AF",
  secondary: "#64748B",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
};

export default function AdminWithdrawals() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const stats = [
    { title: "إجمالي الطلبات", value: "234", icon: Wallet, color: ADMIN_COLORS.primary },
    { title: "معتمدة", value: "189", icon: CheckCircle, color: ADMIN_COLORS.success },
    { title: "قيد المراجعة", value: "34", icon: Clock, color: ADMIN_COLORS.warning },
    { title: "مرفوضة", value: "11", icon: XCircle, color: ADMIN_COLORS.danger },
  ];

  const withdrawals = [
    {
      id: 1,
      provider: "قاعة الأمير للاحتفالات",
      amount: "25,000",
      bankAccount: "SA12 3456 7890 1234 5678",
      status: "pending",
      requestedAt: "2026-02-05",
    },
    {
      id: 2,
      provider: "مطعم الذواقة",
      amount: "18,500",
      bankAccount: "SA98 7654 3210 9876 5432",
      status: "approved",
      requestedAt: "2026-02-03",
      processedAt: "2026-02-04",
    },
    {
      id: 3,
      provider: "استديو التصوير",
      amount: "12,000",
      bankAccount: "SA45 6789 0123 4567 8901",
      status: "approved",
      requestedAt: "2026-02-01",
      processedAt: "2026-02-02",
    },
  ];

  const filteredWithdrawals = withdrawals.filter((withdrawal) => {
    const matchesSearch = withdrawal.provider
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || withdrawal.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: ADMIN_COLORS.primary }}>
            إدارة طلبات السحب
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            مراجعة والموافقة على طلبات سحب الأرباح
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                </div>
                <div
                  className="p-3 rounded-lg"
                  style={{ backgroundColor: `${stat.color}20` }}
                >
                  <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="بحث بالمورد..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="pending">قيد المراجعة</SelectItem>
                <SelectItem value="approved">معتمدة</SelectItem>
                <SelectItem value="rejected">مرفوضة</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>قائمة طلبات السحب</CardTitle>
          <CardDescription>
            عرض {filteredWithdrawals.length} من {withdrawals.length} طلب
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-right p-3 font-semibold">المورد</th>
                  <th className="text-right p-3 font-semibold">المبلغ</th>
                  <th className="text-right p-3 font-semibold">الحساب البنكي</th>
                  <th className="text-right p-3 font-semibold">الحالة</th>
                  <th className="text-right p-3 font-semibold">تاريخ الطلب</th>
                  <th className="text-right p-3 font-semibold">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filteredWithdrawals.map((withdrawal) => (
                  <tr key={withdrawal.id} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-medium">{withdrawal.provider}</td>
                    <td className="p-3">
                      <span className="flex items-center gap-1 font-semibold">
                        <DollarSign className="w-4 h-4" />
                        {withdrawal.amount} ر.س
                      </span>
                    </td>
                    <td className="p-3 text-sm font-mono">{withdrawal.bankAccount}</td>
                    <td className="p-3">
                      {withdrawal.status === "approved" && (
                        <Badge
                          className="text-white"
                          style={{ backgroundColor: ADMIN_COLORS.success }}
                        >
                          <CheckCircle className="w-3 h-3 ml-1" />
                          معتمد
                        </Badge>
                      )}
                      {withdrawal.status === "pending" && (
                        <Badge
                          className="text-white"
                          style={{ backgroundColor: ADMIN_COLORS.warning }}
                        >
                          <Clock className="w-3 h-3 ml-1" />
                          قيد المراجعة
                        </Badge>
                      )}
                      {withdrawal.status === "rejected" && (
                        <Badge
                          className="text-white"
                          style={{ backgroundColor: ADMIN_COLORS.danger }}
                        >
                          <XCircle className="w-3 h-3 ml-1" />
                          مرفوض
                        </Badge>
                      )}
                    </td>
                    <td className="p-3 text-sm text-gray-600">
                      <div>
                        <p>الطلب: {withdrawal.requestedAt}</p>
                        {withdrawal.processedAt && (
                          <p className="text-xs text-gray-500">
                            المعالجة: {withdrawal.processedAt}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="p-3">
                      {withdrawal.status === "pending" && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            style={{ backgroundColor: ADMIN_COLORS.success }}
                            className="text-white"
                            onClick={() => toast.success("تم اعتماد الطلب")}
                          >
                            <CheckCircle className="w-4 h-4 ml-1" />
                            اعتماد
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            style={{
                              borderColor: ADMIN_COLORS.danger,
                              color: ADMIN_COLORS.danger,
                            }}
                            onClick={() => toast.success("تم رفض الطلب")}
                          >
                            <XCircle className="w-4 h-4 ml-1" />
                            رفض
                          </Button>
                        </div>
                      )}
                      {withdrawal.status !== "pending" && (
                        <Button size="sm" variant="outline">
                          عرض
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
