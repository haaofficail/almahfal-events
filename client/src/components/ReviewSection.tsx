import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { Star, Users, Upload, X, Image as ImageIcon, CheckCircle, AlertCircle } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { useToast } from "@/contexts/ToastContext";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

interface ReviewSectionProps {
  serviceId: number;
}

export function ReviewSection({ serviceId }: ReviewSectionProps) {
  const { user } = useAuth();
  const toast = useToast();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [images, setImages] = useState<{ base64: string; mimeType: string; preview: string }[]>([]);
  const [sortBy, setSortBy] = useState<"recent" | "highest" | "lowest">("recent");
  const [selectedBookingId, setSelectedBookingId] = useState<string>("");

  const utils = trpc.useUtils();

  const { data: reviewsData, isLoading } = trpc.reviews.getByServiceId.useQuery({
    serviceId,
    sortBy,
    limit: 10,
    offset: 0,
  });

  // جلب الحجوزات المكتملة للمستخدم لهذه الخدمة
  const { data: completedBookings } = trpc.bookings.getCompletedForReview.useQuery(
    { serviceId },
    { enabled: !!user }
  );

  const createReview = trpc.reviews.create.useMutation({
    onSuccess: () => {
      toast.success("تم إضافة تقييمك بنجاح", "شكراً لمشاركتك رأيك معنا");
      setRating(0);
      setComment("");
      setImages([]);
      setSelectedBookingId("");
      utils.reviews.getByServiceId.invalidate({ serviceId });
      utils.bookings.getCompletedForReview.invalidate({ serviceId });
    },
    onError: (error) => {
      toast.error("فشل إضافة التقييم", error.message);
    },
  });

  const addResponse = trpc.reviews.addResponse.useMutation({
    onSuccess: () => {
      toast.success("تم إضافة الرد بنجاح");
      utils.reviews.getByServiceId.invalidate({ serviceId });
    },
    onError: (error) => {
      toast.error("فشل إضافة الرد", error.message);
    },
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const remainingSlots = 5 - images.length;
    const filesToProcess = Array.from(files).slice(0, remainingSlots);

    filesToProcess.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(",")[1];
        setImages((prev) => [
          ...prev,
          {
            base64,
            mimeType: file.type,
            preview: URL.createObjectURL(file),
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (!selectedBookingId) {
      toast.warning("الرجاء اختيار الحجز المراد تقييمه");
      return;
    }
    if (rating === 0) {
      toast.warning("الرجاء اختيار التقييم");
      return;
    }

    createReview.mutate({
      serviceId,
      bookingId: parseInt(selectedBookingId),
      rating,
      comment: comment || undefined,
      images: images.length > 0 ? images.map(img => ({ base64: img.base64, mimeType: img.mimeType })) : undefined,
    });
  };

  const availableBookingsForReview = completedBookings?.filter(b => !b.hasReview) || [];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>التقييمات والمراجعات</CardTitle>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="text-sm border rounded px-3 py-1"
          >
            <option value="recent">الأحدث</option>
            <option value="highest">الأعلى تقييماً</option>
            <option value="lowest">الأقل تقييماً</option>
          </select>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Write Review Form */}
        {user ? (
          availableBookingsForReview.length > 0 ? (
            <div className="bg-muted/30 p-4 rounded-lg space-y-4">
              <h3 className="font-medium">اكتب تقييمك</h3>
              
              {/* اختيار الحجز */}
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground">اختر الحجز المراد تقييمه:</label>
                <Select value={selectedBookingId} onValueChange={setSelectedBookingId}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر حجزاً..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availableBookingsForReview.map((booking) => (
                      <SelectItem key={booking.id} value={booking.id.toString()}>
                        حجز #{booking.id} - {new Date(booking.startDate).toLocaleDateString('ar-SA')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Star Rating */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">التقييم:</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= (hoverRating || rating)
                            ? "fill-secondary text-secondary"
                            : "text-muted"
                        }`}
                      />
                    </button>
                  ))}
                </div>
                {rating > 0 && (
                  <span className="text-sm text-muted-foreground">
                    ({rating === 5 ? "ممتاز" : rating === 4 ? "جيد جداً" : rating === 3 ? "جيد" : rating === 2 ? "مقبول" : "ضعيف"})
                  </span>
                )}
              </div>

              {/* Comment */}
              <Textarea
                placeholder="شاركنا تجربتك مع هذه الخدمة..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
              />

              {/* Image Upload */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="review-images"
                    className="cursor-pointer flex items-center gap-2 text-sm text-primary hover:underline"
                  >
                    <ImageIcon className="w-4 h-4" />
                    إضافة صور (اختياري)
                  </label>
                  <span className="text-xs text-muted-foreground">
                    {images.length}/5
                  </span>
                </div>
                <input
                  id="review-images"
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleImageUpload}
                  disabled={images.length >= 5}
                />
                {images.length > 0 && (
                  <div className="flex gap-2 flex-wrap">
                    {images.map((img, idx) => (
                      <div key={idx} className="relative">
                        <img
                          src={img.preview}
                          alt={`صورة ${idx + 1}`}
                          className="w-20 h-20 object-cover rounded"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Button
                onClick={handleSubmit}
                disabled={createReview.isPending || !selectedBookingId}
                className="w-full"
              >
                {createReview.isPending ? "جاري الإرسال..." : "إرسال التقييم"}
              </Button>
            </div>
          ) : (
            <div className="bg-muted/30 p-4 rounded-lg text-center">
              <AlertCircle className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">
                يمكنك تقييم هذه الخدمة فقط بعد إتمام حجز لديها
              </p>
              {completedBookings && completedBookings.length > 0 && completedBookings.every(b => b.hasReview) && (
                <p className="text-sm text-green-600 mt-2 flex items-center justify-center gap-1">
                  <CheckCircle className="w-4 h-4" />
                  لقد قمت بتقييم جميع حجوزاتك لهذه الخدمة
                </p>
              )}
            </div>
          )
        ) : (
          <div className="bg-muted/30 p-4 rounded-lg text-center">
            <Users className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground mb-3">
              سجل دخولك لتتمكن من كتابة تقييم
            </p>
            <Button asChild variant="outline">
              <a href={getLoginUrl('souq')}>تسجيل الدخول</a>
            </Button>
          </div>
        )}

        {/* Reviews List */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            </div>
          ) : reviewsData?.reviews && reviewsData.reviews.length > 0 ? (
            <>
              <div className="flex items-center gap-4 pb-4 border-b">
                <div className="text-center">
                  <div className="text-3xl font-bold">
                    {reviewsData.reviews.length > 0
                      ? (
                          reviewsData.reviews.reduce((sum, r) => sum + r.rating, 0) /
                          reviewsData.reviews.length
                        ).toFixed(1)
                      : "0.0"}
                  </div>
                  <div className="flex gap-0.5 justify-center">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <=
                          Math.round(
                            reviewsData.reviews.reduce((sum, r) => sum + r.rating, 0) /
                              reviewsData.reviews.length
                          )
                            ? "fill-secondary text-secondary"
                            : "text-muted"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {reviewsData.total} تقييم
                  </div>
                </div>
              </div>

              {reviewsData.reviews.map((review) => (
                <div key={review.id} className="border-b pb-4 last:border-0">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      {review.userAvatar ? (
                        <img
                          src={review.userAvatar}
                          alt={review.userName || "مستخدم"}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-primary font-medium">
                          {(review.userName || "م").charAt(0)}
                        </span>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{review.userName || "مستخدم"}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(review.createdAt).toLocaleDateString("ar-SA")}
                        </span>
                      </div>
                      <div className="flex gap-0.5 my-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${
                              star <= review.rating
                                ? "fill-secondary text-secondary"
                                : "text-muted"
                            }`}
                          />
                        ))}
                      </div>
                      {review.comment && (
                        <p className="text-sm text-muted-foreground mt-2">
                          {review.comment}
                        </p>
                      )}
                      {review.images && review.images.length > 0 && (
                        <div className="flex gap-2 mt-2 flex-wrap">
                          {review.images.map((img, idx) => (
                            <img
                              key={idx}
                              src={img.imageUrl}
                              alt={`صورة التقييم ${idx + 1}`}
                              className="w-16 h-16 object-cover rounded cursor-pointer hover:opacity-80"
                              onClick={() => window.open(img.imageUrl, "_blank")}
                            />
                          ))}
                        </div>
                      )}
                      {review.response && (
                        <div className="mt-3 bg-muted/50 p-3 rounded-lg">
                          <span className="text-xs font-medium text-primary">رد المورّد:</span>
                          <p className="text-sm text-muted-foreground mt-1">
                            {review.response}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Star className="w-12 h-12 mx-auto mb-2 text-muted" />
              <p>لا توجد تقييمات بعد</p>
              <p className="text-sm">كن أول من يقيّم هذه الخدمة</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
