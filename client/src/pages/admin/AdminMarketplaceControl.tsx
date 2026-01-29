/**
 * صفحة إدارة عرض المنشآت في السوق
 * 
 * المبادئ:
 * - الأدمن يتحكم بتفعيل/إيقاف عرض المنشأة في السوق
 * - التفعيل مرتبط بنوع الاشتراك (يجب أن يسمح الاشتراك بالعرض في السوق)
 * - المورد لا يرى واجهة السوق، فقط يرى حالة الظهور في لوحته
 */

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { 
  Store, 
  Building2, 
  Users, 
  Search, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  CreditCard,
  TrendingUp,
  Settings
} from "lucide-react";

export default function AdminMarketplaceControl() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [marketplaceFilter, setMarketplaceFilter] = useState<'all' | 'enabled' | 'disabled'>('all');

  // جلب الإحصائيات
  const { data: stats, isLoading: statsLoading } = trpc.marketplaceAdmin.getMarketplaceStats.useQuery();

  // جلب المنشآت
  const { data: facilitiesData, isLoading: facilitiesLoading, refetch: refetchFacilities } = 
    trpc.marketplaceAdmin.getFacilitiesWithMarketplaceStatus.useQuery({
      page,
      limit: 20,
      search: search || undefined,
      marketplaceFilter,
    });

  // جلب خطط الاشتراك
  const { data: plans, isLoading: plansLoading, refetch: refetchPlans } = 
    trpc.marketplaceAdmin.getPlansWithMarketplaceStatus.useQuery();

  // تفعيل/إيقاف عرض منشأة
  const toggleVisibilityMutation = trpc.marketplaceAdmin.toggleMarketplaceVisibility.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      refetchFacilities();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  // تحديث صلاحية خطة
  const updatePlanMutation = trpc.marketplaceAdmin.updatePlanMarketplaceAccess.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      refetchPlans();
      refetchFacilities();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleToggleVisibility = (facilityId: number, currentStatus: boolean) => {
    toggleVisibilityMutation.mutate({
      facilityId,
      enabled: !currentStatus,
    });
  };

  const handleTogglePlanAccess = (planId: number, currentAccess: boolean) => {
    updatePlanMutation.mutate({
      planId,
      marketplaceAccess: !currentAccess,
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* العنوان */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Store className="h-6 w-6" />
              إدارة عرض المنشآت في السوق
            </h1>
            <p className="text-muted-foreground mt-1">
              تحكم بظهور منشآت الموردين في سوق محفل
            </p>
          </div>
        </div>

        {/* الإحصائيات */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">إجمالي المنشآت</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalFacilities || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">معروضة في السوق</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats?.enabledInMarketplace || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">غير معروضة</CardTitle>
              <XCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.disabledInMarketplace || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">مؤهلون للعرض</CardTitle>
              <Users className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats?.subscribersEligibleForMarketplace || 0}</div>
              <p className="text-xs text-muted-foreground">مشتركين في خطط تسمح بالسوق</p>
            </CardContent>
          </Card>
        </div>

        {/* التبويبات */}
        <Tabs defaultValue="facilities" className="space-y-4">
          <TabsList>
            <TabsTrigger value="facilities" className="flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              المنشآت
            </TabsTrigger>
            <TabsTrigger value="plans" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              خطط الاشتراك
            </TabsTrigger>
          </TabsList>

          {/* تبويب المنشآت */}
          <TabsContent value="facilities" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>المنشآت</CardTitle>
                <CardDescription>
                  تحكم بظهور كل منشأة في السوق. يجب أن يكون للمورد اشتراك يسمح بالعرض في السوق.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* البحث والفلترة */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="البحث عن منشأة..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pr-10"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant={marketplaceFilter === 'all' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setMarketplaceFilter('all')}
                    >
                      الكل
                    </Button>
                    <Button
                      variant={marketplaceFilter === 'enabled' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setMarketplaceFilter('enabled')}
                    >
                      معروضة
                    </Button>
                    <Button
                      variant={marketplaceFilter === 'disabled' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setMarketplaceFilter('disabled')}
                    >
                      غير معروضة
                    </Button>
                  </div>
                </div>

                {/* جدول المنشآت */}
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-right">المنشأة</TableHead>
                        <TableHead className="text-right">المالك</TableHead>
                        <TableHead className="text-right">الاشتراك</TableHead>
                        <TableHead className="text-right">أهلية السوق</TableHead>
                        <TableHead className="text-right">العرض في السوق</TableHead>
                        <TableHead className="text-right">الإجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {facilitiesLoading ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8">
                            جاري التحميل...
                          </TableCell>
                        </TableRow>
                      ) : facilitiesData?.facilities.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            لا توجد منشآت
                          </TableCell>
                        </TableRow>
                      ) : (
                        facilitiesData?.facilities.map((facility) => (
                          <TableRow key={facility.id}>
                            <TableCell>
                              <div className="font-medium">{facility.name}</div>
                              <div className="text-sm text-muted-foreground">{facility.city}</div>
                            </TableCell>
                            <TableCell>
                              <div>{facility.owner?.name || 'غير معروف'}</div>
                              <div className="text-sm text-muted-foreground">{facility.owner?.phone}</div>
                            </TableCell>
                            <TableCell>
                              {facility.subscription ? (
                                <div>
                                  <Badge variant="outline">{facility.subscription.planName}</Badge>
                                  <div className="text-xs text-muted-foreground mt-1">
                                    {facility.subscription.status === 'active' ? 'نشط' : 'غير نشط'}
                                  </div>
                                </div>
                              ) : (
                                <Badge variant="secondary">بدون اشتراك</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              {facility.canEnableMarketplace ? (
                                <Badge className="bg-green-100 text-green-800">
                                  <CheckCircle2 className="h-3 w-3 ml-1" />
                                  مؤهل
                                </Badge>
                              ) : (
                                <Badge variant="secondary">
                                  <AlertCircle className="h-3 w-3 ml-1" />
                                  غير مؤهل
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              {facility.marketplaceEnabled ? (
                                <Badge className="bg-green-500 text-white">معروض</Badge>
                              ) : (
                                <Badge variant="outline">غير معروض</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Switch
                                  checked={facility.marketplaceEnabled || false}
                                  onCheckedChange={() => handleToggleVisibility(facility.id, facility.marketplaceEnabled || false)}
                                  disabled={!facility.canEnableMarketplace && !facility.marketplaceEnabled}
                                />
                                <span className="text-sm">
                                  {facility.marketplaceEnabled ? 'إيقاف' : 'تفعيل'}
                                </span>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>

                {/* التصفح */}
                {facilitiesData && facilitiesData.totalPages > 1 && (
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      صفحة {page} من {facilitiesData.totalPages}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                      >
                        السابق
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(p => Math.min(facilitiesData.totalPages, p + 1))}
                        disabled={page === facilitiesData.totalPages}
                      >
                        التالي
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* تبويب خطط الاشتراك */}
          <TabsContent value="plans" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>خطط الاشتراك</CardTitle>
                <CardDescription>
                  حدد الخطط التي تسمح للموردين بعرض منشآتهم في السوق
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-right">الخطة</TableHead>
                        <TableHead className="text-right">السعر</TableHead>
                        <TableHead className="text-right">الفئة المستهدفة</TableHead>
                        <TableHead className="text-right">صلاحية السوق</TableHead>
                        <TableHead className="text-right">الإجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {plansLoading ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8">
                            جاري التحميل...
                          </TableCell>
                        </TableRow>
                      ) : plans?.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                            لا توجد خطط اشتراك
                          </TableCell>
                        </TableRow>
                      ) : (
                        plans?.map((plan) => (
                          <TableRow key={plan.id}>
                            <TableCell>
                              <div className="font-medium">{plan.nameAr}</div>
                              <div className="text-sm text-muted-foreground">{plan.name}</div>
                            </TableCell>
                            <TableCell>
                              <div className="font-medium">{plan.price} ر.س</div>
                              <div className="text-xs text-muted-foreground">شهرياً</div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {plan.targetRole === 'provider' ? 'الموردين' : 
                                 plan.targetRole === 'user' ? 'العملاء' : 'الجميع'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {plan.marketplaceAccess ? (
                                <Badge className="bg-green-500 text-white">
                                  <CheckCircle2 className="h-3 w-3 ml-1" />
                                  مفعلة
                                </Badge>
                              ) : (
                                <Badge variant="secondary">
                                  <XCircle className="h-3 w-3 ml-1" />
                                  غير مفعلة
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Switch
                                  checked={plan.marketplaceAccess || false}
                                  onCheckedChange={() => handleTogglePlanAccess(plan.id, plan.marketplaceAccess || false)}
                                />
                                <span className="text-sm">
                                  {plan.marketplaceAccess ? 'إيقاف' : 'تفعيل'}
                                </span>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>

                <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5" />
                    <div>
                      <p className="font-medium">ملاحظة مهمة</p>
                      <p className="text-sm text-muted-foreground">
                        عند إلغاء صلاحية السوق من خطة معينة، سيتم إيقاف عرض جميع منشآت المشتركين بهذه الخطة تلقائياً.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
