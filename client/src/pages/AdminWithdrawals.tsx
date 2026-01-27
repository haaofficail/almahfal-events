import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Clock, CheckCircle, XCircle, Building2, TrendingUp, Users, DollarSign } from "lucide-react";
import { toArabicNumber } from "@/lib/arabicNumbers";

export default function AdminWithdrawals() {
  const { toast } = useToast();
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [actionType, setActionType] = useState<"approve" | "reject" | null>(null);
  const [transactionReference, setTransactionReference] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [statusFilter, setStatusFilter] = useState<"pending" | "processing" | "completed" | "rejected" | undefined>(undefined);

  const { data: stats } = trpc.adminFinance.getOverallFinancialStats.useQuery();
  const { data: requests, isLoading, refetch } = trpc.adminFinance.getAllWithdrawalRequests.useQuery({ page: 1, limit: 50, status: statusFilter });

  const processMutation = trpc.adminFinance.processWithdrawal.useMutation({
    onSuccess: (data) => {
      toast({ title: "تم", description: data.message });
      setSelectedRequest(null);
      setActionType(null);
      refetch();
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    },
  });

  const handleProcess = () => {
    if (!selectedRequest || !actionType) return;
    processMutation.mutate({
      requestId: selectedRequest.id,
      action: actionType,
      transactionReference: actionType === "approve" ? transactionReference : undefined,
      rejectionReason: actionType === "reject" ? rejectionReason : undefined,
    });
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      pending: { label: "قيد الانتظار", variant: "secondary" },
      processing: { label: "قيد المعالجة", variant: "default" },
      completed: { label: "مكتمل", variant: "default" },
      rejected: { label: "مرفوض", variant: "destructive" },
    };
    return badges[status] || { label: status, variant: "outline" as const };
  };

  return (
    <div className="container mx-auto p-6 space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold">إدارة طلبات السحب</h1>
        <p className="text-muted-foreground">مراجعة ومعالجة طلبات سحب الموردين</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الأرباح</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{toArabicNumber(stats?.totalEarnings || 0)} ر.س</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">إجمالي العمولات</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{toArabicNumber(stats?.totalCommissions || 0)} ر.س</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">طلبات معلقة</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{toArabicNumber(stats?.pendingWithdrawalsCount || 0)}</div>
            <p className="text-xs text-muted-foreground">بقيمة {toArabicNumber(stats?.pendingWithdrawalsAmount || 0)} ر.س</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">الموردين النشطين</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{toArabicNumber(stats?.activeVendorsCount || 0)}</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-2 flex-wrap">
        <Button variant={statusFilter === undefined ? "default" : "outline"} onClick={() => setStatusFilter(undefined)}>الكل</Button>
        <Button variant={statusFilter === "pending" ? "default" : "outline"} onClick={() => setStatusFilter("pending")}>قيد الانتظار</Button>
        <Button variant={statusFilter === "completed" ? "default" : "outline"} onClick={() => setStatusFilter("completed")}>مكتمل</Button>
        <Button variant={statusFilter === "rejected" ? "default" : "outline"} onClick={() => setStatusFilter("rejected")}>مرفوض</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>طلبات السحب</CardTitle>
          <CardDescription>جميع طلبات السحب من الموردين</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
          ) : !requests || requests.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">لا توجد طلبات سحب</div>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => {
                const statusInfo = getStatusBadge(request.status);
                return (
                  <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-full bg-blue-100">
                        {request.status === "completed" ? <CheckCircle className="h-5 w-5 text-green-600" /> : request.status === "rejected" ? <XCircle className="h-5 w-5 text-red-600" /> : <Clock className="h-5 w-5 text-blue-600" />}
                      </div>
                      <div>
                        <p className="font-medium">طلب #{request.id} - {request.vendor?.name || "مورد"}</p>
                        <p className="text-sm text-muted-foreground">{new Date(request.createdAt).toLocaleDateString("ar-SA")}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-left">
                        <p className="font-bold">{toArabicNumber(parseFloat(request.amount as string))} ر.س</p>
                        <p className="text-xs text-muted-foreground">{request.bankName}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                        {request.status === "pending" && (
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="text-green-600" onClick={() => { setSelectedRequest(request); setActionType("approve"); }}>موافقة</Button>
                            <Button size="sm" variant="outline" className="text-red-600" onClick={() => { setSelectedRequest(request); setActionType("reject"); }}>رفض</Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selectedRequest && !!actionType} onOpenChange={() => { setSelectedRequest(null); setActionType(null); }}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle>{actionType === "approve" ? "الموافقة على طلب السحب" : "رفض طلب السحب"}</DialogTitle>
            <DialogDescription>طلب #{selectedRequest?.id} - {toArabicNumber(parseFloat(selectedRequest?.amount || "0"))} ر.س</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {actionType === "approve" ? (
              <div className="space-y-2">
                <Label>رقم مرجع التحويل</Label>
                <Input value={transactionReference} onChange={(e) => setTransactionReference(e.target.value)} placeholder="رقم العملية البنكية" />
              </div>
            ) : (
              <div className="space-y-2">
                <Label>سبب الرفض *</Label>
                <Textarea value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} placeholder="اكتب سبب رفض الطلب..." rows={3} />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setSelectedRequest(null); setActionType(null); }}>إلغاء</Button>
            <Button onClick={handleProcess} disabled={processMutation.isPending || (actionType === "reject" && !rejectionReason)} variant={actionType === "approve" ? "default" : "destructive"}>
              {processMutation.isPending ? "جاري المعالجة..." : "تأكيد"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
