import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Star, Search, CheckCircle, XCircle, AlertCircle, MessageSquare } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const ADMIN_COLORS = {
  primary: "#1E40AF",
  secondary: "#64748B",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
};

export default function AdminReviews() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const stats = [
    { title: "إجمالي التقييمات", value: "2,345", icon: MessageSquare, color: ADMIN_COLORS.primary },
    { title: "معتمدة", value: "2,120", icon: CheckCircle, color: ADMIN_COLORS.success },
    { title: "قيد المراجعة", value: "189", icon: AlertCircle, color: ADMIN_COLORS.warning },
    { title: "مرفوضة", value: "36", icon: XCircle, color: ADMIN_COLORS.danger },
  ];

  const reviews = [
    {
      id: 1,
      user: "أحمد محمد",
      provider: "قاعة الأمير للاحتفالات",
      rating: 5,
      comment: "خدمة ممتازة وتعامل راقي، أنصح بشدة",
      status: "approved",
      createdAt: "2026-02-05",
    },
    {
      id: 2,
      user: "فاطمة علي",
      provider: "مطعم الذواقة",
      rating: 4,
      comment: "طعام لذيذ لكن التأخير في التقديم كان ملحوظاً",
      status: "approved",
      createdAt: "2026-02-04",
    },
    {
      id: 3,
      user: "خالد سعيد",
      provider: "استديو التصوير",
      rating: 2,
      comment: "جودة الصور لم تكن كما توقعت",
      status: "pending",
      createdAt: "2026-02-06",
    },
  ];

  const filteredReviews = reviews.filter((review) => {
    const matchesSearch =
      review.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.provider.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || review.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: ADMIN_COLORS.primary }}>
            إدارة المراجعات والتقييمات
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            مراجعة والموافقة على تقييمات المستخدمين
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                </div>
                <div
                  className="p-3 rounded-lg"
                  style={{ backgroundColor: `${stat.color}20` }}
                >
                  <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="بحث بالمستخدم أو المورد..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="approved">معتمدة</SelectItem>
                <SelectItem value="pending">قيد المراجعة</SelectItem>
                <SelectItem value="rejected">مرفوضة</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>قائمة التقييمات</CardTitle>
          <CardDescription>
            عرض {filteredReviews.length} من {reviews.length} تقييم
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredReviews.map((review) => (
              <div key={review.id} className="border rounded-lg p-4 hover:bg-gray-50">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium">{review.user}</p>
                    <p className="text-sm text-gray-600">{review.provider}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                    {review.status === "approved" && (
                      <Badge
                        className="text-white"
                        style={{ backgroundColor: ADMIN_COLORS.success }}
                      >
                        معتمد
                      </Badge>
                    )}
                    {review.status === "pending" && (
                      <Badge
                        className="text-white"
                        style={{ backgroundColor: ADMIN_COLORS.warning }}
                      >
                        قيد المراجعة
                      </Badge>
                    )}
                    {review.status === "rejected" && (
                      <Badge
                        className="text-white"
                        style={{ backgroundColor: ADMIN_COLORS.danger }}
                      >
                        مرفوض
                      </Badge>
                    )}
                  </div>
                </div>
                <p className="text-sm text-gray-700 mb-3">{review.comment}</p>
                <div className="flex justify-between items-center">
                  <p className="text-xs text-gray-500">{review.createdAt}</p>
                  {review.status === "pending" && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        style={{ backgroundColor: ADMIN_COLORS.success }}
                        className="text-white"
                        onClick={() => toast.success("تم قبول التقييم")}
                      >
                        <CheckCircle className="w-4 h-4 ml-1" />
                        قبول
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        style={{ borderColor: ADMIN_COLORS.danger, color: ADMIN_COLORS.danger }}
                        onClick={() => toast.success("تم رفض التقييم")}
                      >
                        <XCircle className="w-4 h-4 ml-1" />
                        رفض
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
