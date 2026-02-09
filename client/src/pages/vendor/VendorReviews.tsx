import { useState } from "react";
import { trpc } from "@/lib/trpc";
// DashboardLayout removed - using NasaqEnterpriseLayout from App.tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Star, MessageSquare, CheckCircle, Clock, XCircle, Reply, AlertCircle } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";
import { toast } from "sonner";

export default function VendorReviews() {
  const [selectedReview, setSelectedReview] = useState<any>(null);
  const [responseText, setResponseText] = useState("");
  const [showResponseDialog, setShowResponseDialog] = useState(false);

  const { data, isLoading, refetch } = trpc.reviews.getMyReviews.useQuery({});
  const respondMutation = trpc.reviews.respond.useMutation({
    onSuccess: () => {
      toast.success("تم إرسال الرد بنجاح");
      setShowResponseDialog(false);
      setResponseText("");
      setSelectedReview(null);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleRespond = () => {
    if (!selectedReview || !responseText.trim()) return;
    respondMutation.mutate({
      reviewId: selectedReview.id,
      response: responseText,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]"><CheckCircle className="w-3 h-3 ml-1" />معتمد</Badge>;
      case "pending":
        return <Badge className="bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]"><Clock className="w-3 h-3 ml-1" />قيد المراجعة</Badge>;
      case "rejected":
        return <Badge className="bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]"><XCircle className="w-3 h-3 ml-1" />مرفوض</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${star <= rating ? "fill-yellow-400 text-[var(--nasaq-primary)]" : "text-gray-300"}`}
          />
        ))}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const reviews = data?.reviews || [];
  const stats = data?.stats || { total: 0, pending: 0, approved: 0, rejected: 0, averageRating: 0 };

  return (
    <div className="space-y-4">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold">التقييمات</h1>
          <p className="text-muted-foreground">إدارة تقييمات العملاء والرد عليها</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card>
            <CardContent className="pt-4">
              <div className="text-center">
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-sm text-muted-foreground">إجمالي التقييمات</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-[var(--nasaq-primary)]">{stats.pending}</div>
                <div className="text-sm text-muted-foreground">قيد المراجعة</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-[var(--nasaq-primary)]">{stats.approved}</div>
                <div className="text-sm text-muted-foreground">معتمدة</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-[var(--nasaq-primary)]">{stats.rejected}</div>
                <div className="text-sm text-muted-foreground">مرفوضة</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1">
                  <span className="text-2xl font-bold">{stats.averageRating?.toFixed(1) || "0.0"}</span>
                  <Star className="w-5 h-5 fill-yellow-400 text-[var(--nasaq-primary)]" />
                </div>
                <div className="text-sm text-muted-foreground">متوسط التقييم</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Reviews List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              قائمة التقييمات
            </CardTitle>
          </CardHeader>
          <CardContent>
            {reviews.length === 0 ? (
              <div className="text-center py-12">
                <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium">لا توجد تقييمات بعد</h3>
                <p className="text-muted-foreground">ستظهر هنا تقييمات العملاء عند إضافتها</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review: any) => (
                  <div key={review.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{review.customerName || "عميل"}</span>
                          {review.isVerifiedPurchase && (
                            <Badge variant="outline" className="text-xs">
                              <CheckCircle className="w-3 h-3 ml-1" />
                              شراء موثق
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {renderStars(review.rating)}
                          <span className="text-sm text-muted-foreground">
                            {new Date(review.createdAt).toLocaleDateString("ar-SA")}
                          </span>
                        </div>
                      </div>
                      {getStatusBadge(review.status)}
                    </div>

                    {review.comment && (
                      <p className="text-sm">{review.comment}</p>
                    )}

                    {review.serviceName && (
                      <div className="text-xs text-muted-foreground">
                        الخدمة: {review.serviceName}
                      </div>
                    )}

                    {/* Response Section */}
                    {review.response ? (
                      <div className="bg-muted/50 rounded-lg p-3 mt-2">
                        <div className="flex items-center gap-2 text-sm font-medium mb-1">
                          <Reply className="w-4 h-4" />
                          ردك
                        </div>
                        <p className="text-sm">{review.response}</p>
                        {review.responseAt && (
                          <div className="text-xs text-muted-foreground mt-1">
                            {new Date(review.responseAt).toLocaleDateString("ar-SA")}
                          </div>
                        )}
                      </div>
                    ) : review.status === "approved" ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedReview(review);
                          setShowResponseDialog(true);
                        }}
                      >
                        <Reply className="w-4 h-4 ml-2" />
                        الرد على التقييم
                      </Button>
                    ) : null}

                    {review.status === "rejected" && review.rejectionReason && (
                      <div className="bg-[var(--nasaq-primary)] border border-[var(--nasaq-primary)] rounded-lg p-3 mt-2">
                        <div className="flex items-center gap-2 text-sm font-medium text-[var(--nasaq-primary)] mb-1">
                          <AlertCircle className="w-4 h-4" />
                          سبب الرفض
                        </div>
                        <p className="text-sm text-[var(--nasaq-primary)]">{review.rejectionReason}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Response Dialog */}
        <Dialog open={showResponseDialog} onOpenChange={setShowResponseDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>الرد على التقييم</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedReview && (
              <div className="bg-muted/50 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-medium">{selectedReview.customerName || "عميل"}</span>
                  {renderStars(selectedReview.rating)}
                </div>
                <p className="text-sm">{selectedReview.comment}</p>
              </div>
            )}
            <Textarea
              placeholder="اكتب ردك هنا..."
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowResponseDialog(false)}>
              إلغاء
            </Button>
            <Button 
              onClick={handleRespond} 
              disabled={!responseText.trim() || respondMutation.isPending}
            >
              {respondMutation.isPending ? "جاري الإرسال..." : "إرسال الرد"}
            </Button>
          </DialogFooter>
        </DialogContent>
        </Dialog>
      </div>
    );
}
