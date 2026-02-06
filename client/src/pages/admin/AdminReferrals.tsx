import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Users, TrendingUp, Award, CheckCircle } from "lucide-react";

export default function AdminReferrals() {
  // Queries
  const { data: referrals, isLoading: referralsLoading } = trpc.referrals.getAllReferrals.useQuery();
  const { data: stats, isLoading: statsLoading } = trpc.referrals.getAdminStats.useQuery();

  if (referralsLoading || statsLoading) {
    return (
      <div className="container py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">إدارة الإحالات</h1>
        <p className="text-slate-600 mt-1">متابعة نظام الإحالة والمكافآت</p>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">إجمالي الإحالات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-slate-800">{stats.totalReferrals}</p>
                <Users className="w-5 h-5 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">الإحالات الناجحة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-green-600">{stats.completedReferrals}</p>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">الإحالات المعلقة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-yellow-600">{stats.pendingReferrals}</p>
                <TrendingUp className="w-5 h-5 text-yellow-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">الإحالات المكافأة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-slate-800">{stats.rewardedReferrals}</p>
                <Award className="w-5 h-5 text-amber-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}



      {/* All Referrals */}
      <Card>
        <CardHeader>
          <CardTitle>جميع الإحالات</CardTitle>
          <CardDescription>سجل كامل بجميع الإحالات في النظام</CardDescription>
        </CardHeader>
        <CardContent>
          {!referrals || referrals.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-500">لا توجد إحالات حالياً</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>المُحيل</TableHead>
                    <TableHead>المُحال</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>المكافأة</TableHead>
                    <TableHead>التاريخ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {referrals.map((referral: any) => (
                    <TableRow key={referral.id}>
                      <TableCell className="font-medium">
                        <div>
                          <p className="font-semibold">
                            {referral.referrerName || `مستخدم #${referral.referrerId}`}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-semibold">
                            {referral.referredUserName || `مستخدم #${referral.referredUserId}`}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {referral.status === "completed" || referral.status === "rewarded" ? (
                          <Badge className="bg-green-600">مكتملة</Badge>
                        ) : (
                          <Badge variant="outline">معلقة</Badge>
                        )}
                      </TableCell>
                      <TableCell className="font-semibold text-amber-600">
                        {referral.rewardGiven ? "تم منح المكافأة" : "-"}
                      </TableCell>
                      <TableCell className="text-sm text-slate-600">
                        {new Date(referral.createdAt).toLocaleDateString("ar-SA")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
