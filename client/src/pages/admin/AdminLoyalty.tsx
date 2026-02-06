import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Users, TrendingUp, Award, Gift } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminLoyalty() {
  const { toast } = useToast();
  const [isAddPointsDialogOpen, setIsAddPointsDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [pointsToAdd, setPointsToAdd] = useState("");
  const [pointsDescription, setPointsDescription] = useState("");

  const utils = trpc.useUtils();

  // Queries
  const { data: stats, isLoading } = trpc.loyalty.getStatistics.useQuery();
  const { data: usersWithPoints, isLoading: isLoadingUsers } = trpc.loyalty.getAllUsersWithPoints.useQuery();
  const addPointsMutation = trpc.loyalty.addPointsToUser.useMutation({
    onSuccess: () => {
      toast({ title: "✅ تم إضافة النقاط بنجاح" });
      utils.loyalty.getStatistics.invalidate();
      utils.loyalty.getAllUsersWithPoints.invalidate();
      handleCloseAddPointsDialog();
    },
    onError: (error) => {
      toast({ title: "❌ فشل إضافة النقاط", description: error.message, variant: "destructive" });
    },
  });

  const handleOpenAddPointsDialog = (userId: number) => {
    setSelectedUserId(userId);
    setPointsToAdd("");
    setPointsDescription("");
    setIsAddPointsDialogOpen(true);
  };

  const handleCloseAddPointsDialog = () => {
    setIsAddPointsDialogOpen(false);
    setSelectedUserId(null);
    setPointsToAdd("");
    setPointsDescription("");
  };

  const handleAddPoints = () => {
    if (!selectedUserId || !pointsToAdd) return;

    addPointsMutation.mutate({
      userId: selectedUserId,
      points: parseInt(pointsToAdd),
      description: pointsDescription || "تعديل يدوي من الأدمن",
    });
  };

  const getTierBadge = (tier: string) => {
    const colors = {
      bronze: "bg-amber-700 text-white",
      silver: "bg-gray-400 text-white",
      gold: "bg-yellow-500 text-white",
      platinum: "bg-purple-600 text-white",
    };
    const labels = {
      bronze: "برونزي",
      silver: "فضي",
      gold: "ذهبي",
      platinum: "بلاتيني",
    };
    return (
      <Badge className={colors[tier as keyof typeof colors] || "bg-gray-500"}>
        {labels[tier as keyof typeof labels] || tier}
      </Badge>
    );
  };

  return (
    <div className="container py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">إدارة نقاط الولاء</h1>
        <p className="text-slate-600 mt-1">إدارة نقاط المستخدمين والمكافآت</p>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">إجمالي المستخدمين</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-slate-800">{stats.totalUsers}</p>
                <Users className="w-5 h-5 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">إجمالي النقاط الممنوحة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-slate-800">{stats.totalPointsIssued.toLocaleString()}</p>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">النقاط النشطة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-slate-800">{stats.totalPointsActive?.toLocaleString() || 0}</p>
                <Gift className="w-5 h-5 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">إجمالي النقاط</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-slate-800">{stats.totalPointsIssued?.toLocaleString() || 0}</p>
                <Award className="w-5 h-5 text-amber-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs */}
      <Tabs defaultValue="users" className="space-y-4">
        <TabsList>
          <TabsTrigger value="users">المستخدمون</TabsTrigger>
          <TabsTrigger value="tiers">المستويات</TabsTrigger>
        </TabsList>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>نقاط المستخدمين</CardTitle>
              <CardDescription>جميع المستخدمين ونقاطهم</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingUsers ? (
                <div className="text-center py-12">
                  <p className="text-slate-500">جاري التحميل...</p>
                </div>
              ) : !usersWithPoints || usersWithPoints.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-slate-500">لا توجد بيانات حالياً</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>المستخدم</TableHead>
                        <TableHead>المستوى</TableHead>
                        <TableHead>النقاط الحالية</TableHead>
                        <TableHead>إجمالي النقاط</TableHead>
                        <TableHead className="text-left">الإجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {usersWithPoints.map((user: any) => (
                        <TableRow key={user.userId}>
                          <TableCell className="font-medium">
                            <div>
                              <p className="font-semibold">{user.userName || `مستخدم #${user.userId}`}</p>
                              <p className="text-sm text-slate-500">{user.userEmail || "-"}</p>
                            </div>
                          </TableCell>
                          <TableCell>{getTierBadge(user.tier)}</TableCell>
                          <TableCell className="font-semibold text-blue-600">
                            {user.points.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-slate-600">
                            {user.lifetimePoints.toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenAddPointsDialog(user.userId)}
                            >
                              <Plus className="w-4 h-4 ml-1" />
                              إضافة نقاط
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tiers Tab */}
        <TabsContent value="tiers" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Bronze */}
            <Card className="border-amber-700">
              <CardHeader className="bg-amber-700 text-white">
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  برونزي
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <p className="text-sm text-slate-600">الحد الأدنى</p>
                  <p className="text-2xl font-bold">0 نقطة</p>
                  <p className="text-sm text-slate-500 mt-4">المستوى الأساسي لجميع المستخدمين</p>

                </div>
              </CardContent>
            </Card>

            {/* Silver */}
            <Card className="border-gray-400">
              <CardHeader className="bg-gray-400 text-white">
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  فضي
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <p className="text-sm text-slate-600">الحد الأدنى</p>
                  <p className="text-2xl font-bold">2,000 نقطة</p>
                  <p className="text-sm text-slate-500 mt-4">خصومات إضافية ومكافآت حصرية</p>

                </div>
              </CardContent>
            </Card>

            {/* Gold */}
            <Card className="border-yellow-500">
              <CardHeader className="bg-yellow-500 text-white">
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  ذهبي
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <p className="text-sm text-slate-600">الحد الأدنى</p>
                  <p className="text-2xl font-bold">5,000 نقطة</p>
                  <p className="text-sm text-slate-500 mt-4">أولوية في الحجز وخصومات مميزة</p>

                </div>
              </CardContent>
            </Card>

            {/* Platinum */}
            <Card className="border-purple-600">
              <CardHeader className="bg-purple-600 text-white">
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  بلاتيني
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <p className="text-sm text-slate-600">الحد الأدنى</p>
                  <p className="text-2xl font-bold">10,000 نقطة</p>
                  <p className="text-sm text-slate-500 mt-4">المستوى الأعلى مع مزايا حصرية</p>

                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Add Points Dialog */}
      <Dialog open={isAddPointsDialogOpen} onOpenChange={setIsAddPointsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>إضافة نقاط للمستخدم</DialogTitle>
            <DialogDescription>
              أدخل عدد النقاط التي تريد إضافتها (استخدم قيمة سالبة للخصم)
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="points">عدد النقاط *</Label>
              <Input
                id="points"
                type="number"
                placeholder="100"
                value={pointsToAdd}
                onChange={(e) => setPointsToAdd(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">الوصف *</Label>
              <Textarea
                id="description"
                placeholder="سبب إضافة/خصم النقاط..."
                value={pointsDescription}
                onChange={(e) => setPointsDescription(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseAddPointsDialog}>
              إلغاء
            </Button>
            <Button
              onClick={handleAddPoints}
              disabled={!pointsToAdd || addPointsMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              إضافة
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
