/**
 * صفحة إدارة التقييمات للمورد
 * Vendor Reviews Management Page
 */

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { 
  Star, MessageSquare, Search, Eye, Clock, CheckCircle, XCircle,
  ThumbsUp, ChevronLeft, ChevronRight, RefreshCw, MoreVertical,
  User, Calendar, TrendingUp, Send, ArrowRight
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

// مكون التقييم بالنجوم
function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
        />
      ))}
      <span className="mr-2 text-sm font-medium">{rating}</span>
    </div>
  );
}

// مكون بطاقة التقييم
function ReviewCard({ review, onRespond }: {
  review: any;
  onRespond: () => void;
}) {
  const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
  };

  const statusLabels: Record<string, string> = {
    pending: "قيد المراجعة",
    approved: "منشور",
    rejected: "مرفوض",
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            {review.userAvatar ? (
              <img src={review.userAvatar} alt="" className="w-10 h-10 rounded-full object-cover" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-5 w-5 text-primary" />
              </div>
            )}
            <div>
              <h4 className="font-semibold">{review.userName || 'عميل'}</h4>
              <p className="text-sm text-muted-foreground">{review.serviceName}</p>
            </div>
          </div>
          <Badge className={statusColors[review.status] || statusColors.pending}>
            {statusLabels[review.status] || review.status}
          </Badge>
        </div>

        <div className="mb-3">
          <StarRating rating={review.rating} />
        </div>

        <p className="text-sm text-muted-foreground mb-3">
          {review.comment || 'لا يوجد تعليق'}
        </p>

        {/* رد المورد */}
        {review.response && (
          <div className="bg-primary/5 p-3 rounded-lg mb-3 border-r-4 border-primary">
            <p className="text-xs text-muted-foreground mb-1">ردك:</p>
            <p className="text-sm">{review.response}</p>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {new Date(review.createdAt).toLocaleDateString('ar-SA')}
            </span>
            <span className="flex items-center gap-1">
              <ThumbsUp className="h-3 w-3" />
              {review.helpfulCount || 0}
            </span>
            {review.isVerifiedPurchase && (
              <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                <CheckCircle className="h-3 w-3 ml-1" />
                مشتري موثق
              </Badge>
            )}
          </div>
          
          {!review.response && review.status === 'approved' && (
            <Button variant="outline" size="sm" onClick={onRespond}>
              <MessageSquare className="h-4 w-4 ml-1" />
              رد
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// نافذة الرد على التقييم
function RespondDialog({ review, open, onClose, onSubmit }: {
  review: any;
  open: boolean;
  onClose: () => void;
  onSubmit: (response: string) => void;
}) {
  const [response, setResponse] = useState("");

  if (!review) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>الرد على التقييم</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* التقييم الأصلي */}
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h4 className="font-semibold text-sm">{review.userName}</h4>
                <StarRating rating={review.rating} />
              </div>
            </div>
            <p className="text-sm">{review.comment || 'لا يوجد تعليق'}</p>
          </div>

          {/* حقل الرد */}
          <div>
            <Textarea
              placeholder="اكتب ردك هنا... (سيظهر للعملاء)"
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              rows={4}
            />
            <p className="text-xs text-muted-foreground mt-1">
              نصيحة: كن مهذباً واشكر العميل على ملاحظاته
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>إلغاء</Button>
          <Button 
            onClick={() => {
              onSubmit(response);
              setResponse("");
            }}
            disabled={!response.trim()}
            className="bg-primary"
          >
            <Send className="h-4 w-4 ml-2" />
            إرسال الرد
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function VendorReviews() {
  const { toast } = useToast();
  const [status, setStatus] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [selectedReview, setSelectedReview] = useState<any>(null);
  const [showRespondDialog, setShowRespondDialog] = useState(false);

  // جلب التقييمات
  const { data, isLoading, refetch } = trpc.reviews.getForVendor.useQuery({
    status: status as any,
    limit: 12,
    offset: (page - 1) * 12,
  });

  // mutation للرد على التقييم
  const respondMutation = trpc.reviews.addResponse.useMutation({
    onSuccess: () => {
      toast({ title: "تم إرسال الرد بنجاح" });
      setShowRespondDialog(false);
      setSelectedReview(null);
      refetch();
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const stats = data?.stats || { total: 0, pending: 0, approved: 0, rejected: 0, avgRating: "0.0" };

  return (
    <div className="min-h-screen bg-gray-50/50 p-4 md:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">التقييمات</h1>
          <p className="text-muted-foreground">إدارة تقييمات العملاء والرد عليها</p>
        </div>
        <Link href="/vendor">
          <Button variant="outline">
            <ArrowRight className="h-4 w-4 ml-2" />
            العودة
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">الإجمالي</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <Star className="h-8 w-8 text-gray-300" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-yellow-600">قيد المراجعة</p>
                <p className="text-2xl font-bold text-yellow-700">{stats.pending}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-green-600">منشور</p>
                <p className="text-2xl font-bold text-green-700">{stats.approved}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-red-600">مرفوض</p>
                <p className="text-2xl font-bold text-red-700">{stats.rejected}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-primary">متوسط التقييم</p>
                <p className="text-2xl font-bold text-primary">{stats.avgRating}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4">
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="pending">قيد المراجعة</SelectItem>
                <SelectItem value="approved">منشور</SelectItem>
                <SelectItem value="rejected">مرفوض</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => refetch()}>
              <RefreshCw className="h-4 w-4 ml-2" />
              تحديث
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Reviews Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="h-20 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : data?.reviews && data.reviews.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {data.reviews.map((review: any) => (
              <ReviewCard
                key={review.id}
                review={review}
                onRespond={() => {
                  setSelectedReview(review);
                  setShowRespondDialog(true);
                }}
              />
            ))}
          </div>

          {/* Pagination */}
          {data.total > 12 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                عرض {((page - 1) * 12) + 1} - {Math.min(page * 12, data.total)} من {data.total}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage(p => p - 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                  السابق
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!data.hasMore}
                  onClick={() => setPage(p => p + 1)}
                >
                  التالي
                  <ChevronLeft className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <Star className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">لا توجد تقييمات</h3>
            <p className="text-muted-foreground">لم يتم العثور على تقييمات بالمعايير المحددة</p>
          </CardContent>
        </Card>
      )}

      {/* Respond Dialog */}
      <RespondDialog
        review={selectedReview}
        open={showRespondDialog}
        onClose={() => {
          setShowRespondDialog(false);
          setSelectedReview(null);
        }}
        onSubmit={(response) => {
          if (selectedReview) {
            respondMutation.mutate({ reviewId: selectedReview.id, response });
          }
        }}
      />
    </div>
  );
}
