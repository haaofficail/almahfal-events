import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Check, Clock, Gift } from "lucide-react";

export default function ReferralsAdmin() {
  const { data: stats, isLoading: statsLoading } = trpc.referrals.getAdminStats.useQuery();
  const { data: referrals, isLoading: referralsLoading } = trpc.referrals.getAllReferrals.useQuery();

  if (statsLoading || referralsLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">جاري التحميل...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">إدارة الإحالات</h1>
        <p className="text-[var(--admin-text-muted)]">
          متابعة وإدارة برنامج إحالة الأصدقاء
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-muted)]">
              إجمالي الإحالات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Users className="w-8 h-8 text-[var(--admin-primary)]" />
              <span className="text-3xl font-bold">{stats?.totalReferrals || 0}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-muted)]">
              الإحالات المكتملة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Check className="w-8 h-8 text-[var(--admin-primary)]" />
              <span className="text-3xl font-bold">{stats?.completedReferrals || 0}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-muted)]">
              قيد الانتظار
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Clock className="w-8 h-8 text-amber-600" />
              <span className="text-3xl font-bold">{stats?.pendingReferrals || 0}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-[var(--admin-text-muted)]">
              المكافآت الممنوحة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Gift className="w-8 h-8 text-[var(--admin-primary)]" />
              <span className="text-3xl font-bold">{stats?.rewardedReferrals || 0}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Referrals Table */}
      <Card>
        <CardHeader>
          <CardTitle>جميع الإحالات</CardTitle>
          <CardDescription>قائمة بجميع الإحالات في المنصة</CardDescription>
        </CardHeader>
        <CardContent>
          {referrals && referrals.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-right p-3 font-semibold">المُحيل</th>
                    <th className="text-right p-3 font-semibold">المستخدم الجديد</th>
                    <th className="text-right p-3 font-semibold">التاريخ</th>
                    <th className="text-right p-3 font-semibold">الحالة</th>
                    <th className="text-right p-3 font-semibold">المكافأة</th>
                  </tr>
                </thead>
                <tbody>
                  {referrals.map((referral) => (
                    <tr key={referral.id} className="border-b hover:bg-muted/50">
                      <td className="p-3">
                        <div>
                          <p className="font-medium">{referral.referrerName || "غير معروف"}</p>
                          <p className="text-sm text-[var(--admin-text-muted)]">ID: {referral.referrerId}</p>
                        </div>
                      </td>
                      <td className="p-3">
                        <div>
                          <p className="font-medium">{referral.referredUserName || "غير معروف"}</p>
                          <p className="text-sm text-[var(--admin-text-muted)]">
                            ID: {referral.referredUserId}
                          </p>
                        </div>
                      </td>
                      <td className="p-3">
                        <p className="text-sm">
                          {new Date(referral.createdAt).toLocaleDateString("ar-SA")}
                        </p>
                        <p className="text-xs text-[var(--admin-text-muted)]">
                          {new Date(referral.createdAt).toLocaleTimeString("ar-SA")}
                        </p>
                      </td>
                      <td className="p-3">
                        {referral.status === "rewarded" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[var(--admin-primary)] text-[var(--admin-primary)] text-sm">
                            <Check className="w-3 h-3" />
                            مكتملة
                          </span>
                        ) : referral.status === "completed" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[var(--admin-primary)] text-[var(--admin-primary)] text-sm">
                            <Check className="w-3 h-3" />
                            مكتملة
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-100 text-amber-700 text-sm">
                            <Clock className="w-3 h-3" />
                            قيد الانتظار
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        {referral.rewardGiven ? (
                          <span className="inline-flex items-center gap-1 text-sm font-medium text-[var(--admin-primary)]">
                            <Gift className="w-4 h-4" />
                            تم المنح
                          </span>
                        ) : (
                          <span className="text-sm text-[var(--admin-text-muted)]">لم يتم بعد</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-[var(--admin-text-muted)]">
              لا توجد إحالات حتى الآن
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
