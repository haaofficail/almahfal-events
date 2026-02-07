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
import { Clock, CheckCircle, XCircle, TrendingUp, Users, DollarSign, ArrowRight, Wallet, Search } from "lucide-react";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { Link } from "wouter";

export default function AdminWithdrawals() {
  const { toast } = useToast();
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [actionType, setActionType] = useState<"approve" | "reject" | null>(null);
  const [transactionReference, setTransactionReference] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [statusFilter, setStatusFilter] = useState<"pending" | "processing" | "completed" | "rejected" | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: stats } = trpc.adminFinance.getOverallFinancialStats.useQuery();
  const { data: requests, isLoading, refetch } = trpc.adminFinance.getAllWithdrawalRequests.useQuery({ page: 1, limit: 50, status: statusFilter });

  const processMutation = trpc.adminFinance.processWithdrawal.useMutation({
    onSuccess: (data) => {
      toast({ title: "تم", description: data.message });
      setSelectedRequest(null);
      setActionType(null);
      setTransactionReference("");
      setRejectionReason("");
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
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">قيد الانتظار</Badge>;
      case 'processing':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">قيد المعالجة</Badge>;
      case 'completed':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">مكتمل</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">مرفوض</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const filteredRequests = requests?.filter((request: any) => {
    if (!searchQuery) return true;
    return request.vendor?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
           request.id.toString().includes(searchQuery);
  });

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">طلبات السحب</h1>
                <p className="text-sm text-muted-foreground">مراجعة ومعالجة طلبات سحب الموردين</p>
              </div>
            </div>
            <Link href="/admin">
              <Button variant="ghost" className="gap-2">
                <ArrowRight className="w-4 h-4" />
                العودة للوحة الإدارة
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-1">إجمالي الأرباح</p>
              <p className="text-2xl font-bold text-green-600">{toArabicNumber(stats?.totalEarnings || 0)} ر.س</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-primary" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-1">إجمالي العمولات</p>
              <p className="text-2xl font-bold text-primary">{toArabicNumber(stats?.totalCommissions || 0)} ر.س</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-yellow-600" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-1">طلبات معلقة</p>
              <p className="text-2xl font-bold text-foreground">{toArabicNumber(stats?.pendingWithdrawalsCount || 0)}</p>
              <p className="text-xs text-muted-foreground">بقيمة {toArabicNumber(stats?.pendingWithdrawalsAmount || 0)} ر.س</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-[var(--nasaq-bg-light)] flex items-center justify-center">
                  <Users className="w-5 h-5 text-[var(--nasaq-primary)]" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-1">الموردين النشطين</p>
              <p className="text-2xl font-bold text-foreground">{toArabicNumber(stats?.activeVendorsCount || 0)}</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="البحث في الطلبات..." 
              className="pr-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button 
              variant={statusFilter === undefined ? "default" : "outline"} 
              size="sm"
              onClick={() => setStatusFilter(undefined)}
            >
              الكل
            </Button>
            <Button 
              variant={statusFilter === "pending" ? "default" : "outline"} 
              size="sm"
              onClick={() => setStatusFilter("pending")}
            >
              قيد الانتظار
            </Button>
            <Button 
              variant={statusFilter === "completed" ? "default" : "outline"} 
              size="sm"
              onClick={() => setStatusFilter("completed")}
            >
              مكتمل
            </Button>
            <Button 
              variant={statusFilter === "rejected" ? "default" : "outline"} 
              size="sm"
              onClick={() => setStatusFilter("rejected")}
            >
              مرفوض
            </Button>
          </div>
        </div>

        {/* Requests List */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">طلبات السحب</CardTitle>
            <CardDescription>جميع طلبات السحب من الموردين</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : !filteredRequests || filteredRequests.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-2xl bg-muted mx-auto mb-4 flex items-center justify-center">
                  <Wallet className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground">لا توجد طلبات سحب</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredRequests.map((request: any) => (
                  <div 
                    key={request.id} 
                    className="flex flex-col lg:flex-row lg:items-center justify-between p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        request.status === "completed" ? 'bg-green-100' : 
                        request.status === "rejected" ? 'bg-red-100' : 'bg-yellow-100'
                      }`}>
                        {request.status === "completed" ? (
                          <CheckCircle className="w-6 h-6 text-green-600" />
                        ) : request.status === "rejected" ? (
                          <XCircle className="w-6 h-6 text-red-600" />
                        ) : (
                          <Clock className="w-6 h-6 text-yellow-600" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-foreground">طلب #{request.id}</span>
                          {getStatusBadge(request.status)}
                        </div>
                        <p className="text-sm text-muted-foreground">{request.vendor?.name || "مورد"}</p>
                        <p className="text-xs text-muted-foreground">{new Date(request.createdAt).toLocaleDateString("ar-SA")}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-left">
                        <p className="text-xl font-bold text-primary">{toArabicNumber(parseFloat(request.amount as string))} ر.س</p>
                        <p className="text-xs text-muted-foreground">{request.bankName}</p>
                      </div>
                      {request.status === "pending" && (
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            onClick={() => { setSelectedRequest(request); setActionType("approve"); }}
                            className="gap-1"
                          >
                            <CheckCircle className="w-4 h-4" />
                            موافقة
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => { setSelectedRequest(request); setActionType("reject"); }}
                            className="gap-1 text-destructive hover:text-destructive"
                          >
                            <XCircle className="w-4 h-4" />
                            رفض
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Process Dialog */}
      <Dialog open={!!selectedRequest && !!actionType} onOpenChange={() => { setSelectedRequest(null); setActionType(null); }}>
        <DialogContent>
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
            <Button 
              onClick={handleProcess} 
              disabled={processMutation.isPending || (actionType === "reject" && !rejectionReason)} 
              variant={actionType === "approve" ? "default" : "destructive"}
            >
              {processMutation.isPending ? "جاري المعالجة..." : "تأكيد"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
