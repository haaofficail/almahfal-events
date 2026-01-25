import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { Star, Users, Upload, X, Image as ImageIcon } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { useToast } from "@/contexts/ToastContext";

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

  const utils = trpc.useUtils();

  const { data: reviewsData, isLoading } = trpc.reviews.getByServiceId.useQuery({
    serviceId,
    sortBy,
    limit: 10,
    offset: 0,
  });

  const createReview = trpc.reviews.create.useMutation({
    onSuccess: () => {
      toast.success("تم إضافة تقييمك بنجاح", "شكراً لمشاركتك رأيك معنا");
      setRating(0);
      setComment("");
      setImages([]);
      utils.reviews.getByServiceId.invalidate({ serviceId });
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
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (images.length >= 5) {
        toast.warning("الحد الأقصى 5 صور");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.warning("حجم الصورة يجب أن يكون أقل من 5MB");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(",")[1];
        setImages((prev) => [
          ...prev,
          {
            base64,
            mimeType: file.type,
            preview: reader.result as string,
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
    if (rating === 0) {
      toast.warning("الرجاء اختيار التقييم");
      return;
    }

    createReview.mutate({
      serviceId,
      rating,
      comment: comment || undefined,
      images: images.length > 0 ? images : undefined,
    });
  };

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
          <div className="bg-muted/30 p-4 rounded-lg space-y-4">
            <h3 className="font-medium">اكتب تقييمك</h3>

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
                onChange={handleImageUpload}
                className="hidden"
              />

              {images.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  {images.map((img, idx) => (
                    <div key={idx} className="relative w-20 h-20 rounded border">
                      <img
                        src={img.preview}
                        alt=""
                        className="w-full h-full object-cover rounded"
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
              disabled={createReview.isPending || rating === 0}
              className="w-full"
            >
              {createReview.isPending ? "جاري الإرسال..." : "إرسال التقييم"}
            </Button>
          </div>
        ) : (
          <div className="bg-muted/30 p-4 rounded-lg text-center">
            <p className="text-sm text-muted-foreground mb-2">
              سجل دخولك لكتابة تقييم
            </p>
            <a href={getLoginUrl()}>
              <Button variant="outline" size="sm">
                تسجيل الدخول
              </Button>
            </a>
          </div>
        )}

        {/* Reviews List */}
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">جاري التحميل...</div>
        ) : reviewsData && reviewsData.reviews.length > 0 ? (
          <div className="space-y-4">
            {reviewsData.reviews.map((review) => (
              <div key={review.id} className="border-b pb-4 last:border-0">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      {review.userAvatar ? (
                        <img
                          src={review.userAvatar}
                          alt=""
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <Users className="w-5 h-5 text-primary" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{review.userName || "مستخدم"}</p>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${
                              i < review.rating
                                ? "fill-secondary text-secondary"
                                : "text-muted"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(review.createdAt).toLocaleDateString("ar-SA")}
                  </span>
                </div>

                {review.comment && (
                  <p className="text-sm text-muted-foreground mb-2">{review.comment}</p>
                )}

                {/* Review Images */}
                {review.images && review.images.length > 0 && (
                  <div className="flex gap-2 mb-2 overflow-x-auto">
                    {review.images.map((img) => (
                      <img
                        key={img.id}
                        src={img.imageUrl}
                        alt=""
                        className="w-24 h-24 object-cover rounded border cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => window.open(img.imageUrl, "_blank")}
                      />
                    ))}
                  </div>
                )}

                {review.response && (
                  <div className="bg-muted p-3 rounded-lg mr-12">
                    <p className="text-sm font-medium mb-1">رد المورّد:</p>
                    <p className="text-sm text-muted-foreground">{review.response}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-8">لا توجد تقييمات بعد</p>
        )}
      </CardContent>
    </Card>
  );
}
