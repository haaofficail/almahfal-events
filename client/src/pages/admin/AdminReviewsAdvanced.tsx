/**
 * صفحة التقييمات والشكاوى المتقدمة
 * Advanced Reviews & Complaints Page
 */

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Star, MessageSquare, AlertTriangle, Search, Filter,
  Eye, Trash2, CheckCircle, XCircle, Clock, Flag,
  ThumbsUp, ThumbsDown, ChevronLeft, ChevronRight,
  RefreshCw, MoreVertical, User, Building2, Calendar
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";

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
      <span className="mr-2 text-sm font-medium">{rating.toFixed(1)}</span>
    </div>
  );
}

// مكون بطاقة التقييم
function ReviewCard({ review, onView, onApprove, onReject, onDelete }: {
  review: any;
  onView: () => void;
  onApprove: () => void;
  onReject: () => void;
  onDelete: () => void;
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
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold">{review.user_name}</h4>
              <p className="text-sm text-muted-foreground">{review.service_title}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={statusColors[review.status] || statusColors.pending}>
              {statusLabels[review.status] || review.status}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onView}>
                  <Eye className="h-4 w-4 ml-2" />
                  عرض
                </DropdownMenuItem>
                {review.status === 'pending' && (
                  <>
                    <DropdownMenuItem onClick={onApprove} className="text-green-600">
                      <CheckCircle className="h-4 w-4 ml-2" />
                      قبول
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={onReject} className="text-red-600">
                      <XCircle className="h-4 w-4 ml-2" />
                      رفض
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuItem onClick={onDelete} className="text-red-600">
                  <Trash2 className="h-4 w-4 ml-2" />
                  حذف
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="mb-3">
          <StarRating rating={review.rating} />
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {review.comment || 'لا يوجد تعليق'}
        </p>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{review.createdAt ? new Date(review.createdAt).toLocaleDateString('ar-SA') : 'غير محدد'}</span>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <ThumbsUp className="h-3 w-3" />
              {review.helpfulCount || 0}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// مكون بطاقة الشكوى
function ComplaintCard({ complaint, onView, onResolve, onEscalate }: {
  complaint: any;
  onView: () => void;
  onResolve: () => void;
  onEscalate: () => void;
}) {
  const statusColors: Record<string, string> = {
    open: "bg-red-100 text-red-700",
    in_progress: "bg-yellow-100 text-yellow-700",
    resolved: "bg-green-100 text-green-700",
    closed: "bg-gray-100 text-gray-700",
  };

  const statusLabels: Record<string, string> = {
    open: "مفتوحة",
    in_progress: "قيد المعالجة",
    resolved: "تم الحل",
    closed: "مغلقة",
  };

  const priorityColors: Record<string, string> = {
    low: "bg-blue-100 text-blue-700",
    medium: "bg-yellow-100 text-yellow-700",
    high: "bg-orange-100 text-orange-700",
    urgent: "bg-red-100 text-red-700",
  };

  const priorityLabels: Record<string, string> = {
    low: "منخفضة",
    medium: "متوسطة",
    high: "عالية",
    urgent: "عاجلة",
  };

  return (
    <Card className={`hover:shadow-md transition-shadow ${complaint.priority === 'urgent' ? 'border-red-300' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              complaint.priority === 'urgent' ? 'bg-red-100' : 'bg-orange-100'
            }`}>
              <AlertTriangle className={`h-5 w-5 ${
                complaint.priority === 'urgent' ? 'text-red-600' : 'text-orange-600'
              }`} />
            </div>
            <div>
              <h4 className="font-semibold">{complaint.subject}</h4>
              <p className="text-sm text-muted-foreground">#{complaint.id}</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <Badge className={statusColors[complaint.status] || statusColors.open}>
              {statusLabels[complaint.status] || complaint.status}
            </Badge>
            <Badge variant="outline" className={priorityColors[complaint.priority] || priorityColors.medium}>
              {priorityLabels[complaint.priority] || complaint.priority}
            </Badge>
          </div>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {complaint.description}
        </p>

        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
          <span className="flex items-center gap-1">
            <User className="h-3 w-3" />
            {complaint.user_name}
          </span>
          <span className="flex items-center gap-1">
            <Building2 className="h-3 w-3" />
            {complaint.vendor_name || 'غير محدد'}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {new Date(complaint.created_at).toLocaleDateString('ar-SA')}
          </span>
        </div>

        {complaint.status !== 'resolved' && complaint.status !== 'closed' && (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={onView}>
              <Eye className="h-4 w-4 ml-1" />
              عرض
            </Button>
            <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700" onClick={onResolve}>
              <CheckCircle className="h-4 w-4 ml-1" />
              حل
            </Button>
            {complaint.priority !== 'urgent' && (
              <Button variant="outline" size="sm" className="text-orange-600" onClick={onEscalate}>
                <Flag className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// نافذة تفاصيل التقييم
function ReviewDetailsDialog({ review, open, onClose }: {
  review: any;
  open: boolean;
  onClose: () => void;
}) {
  if (!review) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>تفاصيل التقييم</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold">{review.user_name}</h4>
              <p className="text-sm text-muted-foreground">{review.user_email}</p>
            </div>
          </div>

          <div className="p-4 bg-muted/50 rounded-lg">
            <Label className="text-muted-foreground">الخدمة</Label>
            <p className="font-medium">{review.service_title}</p>
            <p className="text-sm text-muted-foreground">{review.vendor_name}</p>
          </div>

          <div className="p-4 bg-muted/50 rounded-lg">
            <Label className="text-muted-foreground">التقييم</Label>
            <div className="mt-2">
              <StarRating rating={review.rating} />
            </div>
          </div>

          <div className="p-4 bg-muted/50 rounded-lg">
            <Label className="text-muted-foreground">التعليق</Label>
            <p className="mt-2">{review.comment || 'لا يوجد تعليق'}</p>
          </div>

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>تاريخ التقييم: {new Date(review.created_at).toLocaleString('ar-SA')}</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// نافذة حل الشكوى
function ResolveComplaintDialog({ complaint, open, onClose, onResolve }: {
  complaint: any;
  open: boolean;
  onClose: () => void;
  onResolve: (resolution: string) => void;
}) {
  const [resolution, setResolution] = useState("");

  if (!complaint) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>حل الشكوى</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="p-4 bg-muted/50 rounded-lg">
            <Label className="text-muted-foreground">الشكوى</Label>
            <h4 className="font-semibold mt-1">{complaint.subject}</h4>
            <p className="text-sm mt-2">{complaint.description}</p>
          </div>

          <div className="space-y-2">
            <Label>الحل المقترح</Label>
            <Textarea
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
              placeholder="اكتب تفاصيل الحل..."
              rows={4}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>إلغاء</Button>
          <Button 
            className="bg-green-600 hover:bg-green-700"
            onClick={() => {
              onResolve(resolution);
              setResolution("");
            }}
            disabled={!resolution.trim()}
          >
            <CheckCircle className="h-4 w-4 ml-2" />
            تأكيد الحل
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminReviewsAdvanced() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("reviews");
  const [reviewStatus, setReviewStatus] = useState("all");
  const [complaintStatus, setComplaintStatus] = useState("open");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedReview, setSelectedReview] = useState<any>(null);
  const [selectedComplaint, setSelectedComplaint] = useState<any>(null);
  const [showReviewDetails, setShowReviewDetails] = useState(false);
  const [showResolveDialog, setShowResolveDialog] = useState(false);

  // جلب البيانات
  const { data: reviewsData, refetch: refetchReviews } = trpc.adminReviews.listReviews.useQuery({
    page,
    limit: 12,
    status: reviewStatus === 'all' ? undefined : reviewStatus as any,
  });

  const { data: complaintsData, refetch: refetchComplaints } = trpc.adminReviews.listComplaints.useQuery({
    page,
    limit: 12,
    status: complaintStatus as any,
  });

  const { data: stats } = trpc.adminReviews.getStats.useQuery();

  // Mutations
  const approveReviewMutation = trpc.adminReviews.approveReview.useMutation({
    onSuccess: () => {
      toast({ title: "تم قبول التقييم" });
      refetchReviews();
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const rejectReviewMutation = trpc.adminReviews.rejectReview.useMutation({
    onSuccess: () => {
      toast({ title: "تم رفض التقييم" });
      refetchReviews();
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const deleteReviewMutation = trpc.adminReviews.deleteReview.useMutation({
    onSuccess: () => {
      toast({ title: "تم حذف التقييم" });
      refetchReviews();
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const resolveComplaintMutation = trpc.adminReviews.updateComplaintStatus.useMutation({
    onSuccess: () => {
      toast({ title: "تم حل الشكوى" });
      refetchComplaints();
      setShowResolveDialog(false);
      setSelectedComplaint(null);
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const escalateComplaintMutation = trpc.adminReviews.updateComplaintPriority.useMutation({
    onSuccess: () => {
      toast({ title: "تم تصعيد الشكوى" });
      refetchComplaints();
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  return (
    <div className="min-h-screen bg-gray-50/50 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">التقييمات والشكاوى</h1>
          <p className="text-muted-foreground">إدارة تقييمات العملاء والشكاوى</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">إجمالي التقييمات</p>
                <p className="text-2xl font-bold">{stats?.totalReviews || 0}</p>
              </div>
              <Star className="h-8 w-8 text-yellow-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-yellow-600">تقييمات معلقة</p>
                <p className="text-2xl font-bold text-yellow-700">{stats?.pendingReviews || 0}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600">شكاوى مفتوحة</p>
                <p className="text-2xl font-bold text-red-700">{stats?.openComplaints || 0}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">متوسط التقييم</p>
                <p className="text-2xl font-bold text-green-700">{stats?.averageRating?.toFixed(1) || '0.0'}</p>
              </div>
              <Star className="h-8 w-8 text-green-500 opacity-50 fill-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="reviews">
            <Star className="h-4 w-4 ml-2" />
            التقييمات
          </TabsTrigger>
          <TabsTrigger value="complaints">
            <AlertTriangle className="h-4 w-4 ml-2" />
            الشكاوى
          </TabsTrigger>
        </TabsList>

        {/* Reviews Tab */}
        <TabsContent value="reviews">
          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-[200px]">
                  <div className="relative">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="بحث..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pr-10"
                    />
                  </div>
                </div>
                <Select value={reviewStatus} onValueChange={setReviewStatus}>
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
                <Button variant="outline" onClick={() => refetchReviews()}>
                  <RefreshCw className="h-4 w-4 ml-2" />
                  تحديث
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Reviews Grid */}
          {reviewsData?.reviews && reviewsData.reviews.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                {reviewsData.reviews.map((review: any) => (
                  <ReviewCard
                    key={review.id}
                    review={review}
                    onView={() => {
                      setSelectedReview(review);
                      setShowReviewDetails(true);
                    }}
                    onApprove={() => approveReviewMutation.mutate({ id: review.id })}
                    onReject={() => rejectReviewMutation.mutate({ id: review.id, reason: 'مخالف للسياسات' })}
                    onDelete={() => deleteReviewMutation.mutate({ id: review.id, reason: 'تم الحذف بواسطة الأدمن' })}
                  />
                ))}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  عرض {((page - 1) * 12) + 1} - {Math.min(page * 12, reviewsData.pagination?.total || 0)} من {reviewsData.pagination?.total || 0}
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
                    disabled={page >= (reviewsData.pagination?.totalPages || 1)}
                    onClick={() => setPage(p => p + 1)}
                  >
                    التالي
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                </div>
              </div>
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
        </TabsContent>

        {/* Complaints Tab */}
        <TabsContent value="complaints">
          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-4">
                <Select value={complaintStatus} onValueChange={setComplaintStatus}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="الحالة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">مفتوحة</SelectItem>
                    <SelectItem value="in_progress">قيد المعالجة</SelectItem>
                    <SelectItem value="resolved">تم الحل</SelectItem>
                    <SelectItem value="closed">مغلقة</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" onClick={() => refetchComplaints()}>
                  <RefreshCw className="h-4 w-4 ml-2" />
                  تحديث
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Complaints Grid */}
          {complaintsData?.complaints && complaintsData.complaints.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                {complaintsData.complaints.map((complaint: any) => (
                  <ComplaintCard
                    key={complaint.id}
                    complaint={complaint}
                    onView={() => {
                      setSelectedComplaint(complaint);
                    }}
                    onResolve={() => {
                      setSelectedComplaint(complaint);
                      setShowResolveDialog(true);
                    }}
                    onEscalate={() => escalateComplaintMutation.mutate({ id: complaint.id, priority: 'urgent' })}
                  />
                ))}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  عرض {((page - 1) * 12) + 1} - {Math.min(page * 12, complaintsData.pagination?.total || 0)} من {complaintsData.pagination?.total || 0}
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
                    disabled={page >= (complaintsData.pagination?.totalPages || 1)}
                    onClick={() => setPage(p => p + 1)}
                  >
                    التالي
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <AlertTriangle className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">لا توجد شكاوى</h3>
                <p className="text-muted-foreground">لم يتم العثور على شكاوى بالحالة المحددة</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Review Details Dialog */}
      <ReviewDetailsDialog
        review={selectedReview}
        open={showReviewDetails}
        onClose={() => {
          setShowReviewDetails(false);
          setSelectedReview(null);
        }}
      />

      {/* Resolve Complaint Dialog */}
      <ResolveComplaintDialog
        complaint={selectedComplaint}
        open={showResolveDialog}
        onClose={() => {
          setShowResolveDialog(false);
          setSelectedComplaint(null);
        }}
        onResolve={(resolution) => {
          if (selectedComplaint) {
            resolveComplaintMutation.mutate({ id: selectedComplaint.id, status: 'resolved', resolution });
          }
        }}
      />
    </div>
  );
}
