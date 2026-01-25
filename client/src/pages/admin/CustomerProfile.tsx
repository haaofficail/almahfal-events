import { useParams, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  User,
  Mail,
  Phone,
  Calendar,
  DollarSign,
  ShoppingBag,
  Star,
  Ticket,
  TrendingUp,
  ArrowRight,
  Award,
} from "lucide-react";

const tierConfig = {
  bronze: { label: "برونزي", color: "bg-orange-700", icon: Award },
  silver: { label: "فضي", color: "bg-gray-400", icon: Award },
  gold: { label: "ذهبي", color: "bg-yellow-500", icon: Award },
  platinum: { label: "بلاتيني", color: "bg-purple-600", icon: Award },
};

export default function CustomerProfilePage() {
  const { id } = useParams();
  const userId = Number(id);

  const { data: profile, isLoading } = trpc.customer.getProfile.useQuery(
    { userId },
    { enabled: !!userId }
  );

  const { data: timeline } = trpc.customer.getTimeline.useQuery(
    { userId, limit: 10 },
    { enabled: !!userId }
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">العميل غير موجود</p>
            <Link href="/admin/users">
              <Button variant="outline" className="mt-4">
                العودة للمستخدمين
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { user, statistics } = profile;
  const tierInfo = tierConfig[statistics.customerTier];

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/users">
            <Button variant="ghost">
              <ArrowRight className="w-4 h-4 ml-2" />
              العودة
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">ملف العميل</h1>
            <p className="text-muted-foreground mt-1">معلومات شاملة عن العميل</p>
          </div>
        </div>
        <Badge className={`${tierInfo.color} text-white`}>
          <tierInfo.icon className="w-4 h-4 ml-1" />
          {tierInfo.label}
        </Badge>
      </div>

      {/* Customer Info */}
      <Card>
        <CardHeader>
          <CardTitle>المعلومات الأساسية</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">الاسم</p>
                <p className="font-medium">{user.name || "غير متوفر"}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Mail className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">البريد الإلكتروني</p>
                <p className="font-medium">{user.email || "غير متوفر"}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Phone className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">رقم الجوال</p>
                <p className="font-medium">{user.phone || "غير متوفر"}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">تاريخ التسجيل</p>
                <p className="font-medium">
                  {new Date(user.createdAt).toLocaleDateString("ar-SA")}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              القيمة الدائمة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Number(statistics.lifetimeValue).toFixed(2)} ريال
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              إجمالي الإنفاق
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              الحجوزات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statistics.bookings.totalBookings}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {statistics.bookings.completedBookings} مكتمل
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Star className="h-4 w-4" />
              التقييمات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Number(statistics.reviews.averageRating).toFixed(1)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {statistics.reviews.totalReviews} تقييم
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Ticket className="h-4 w-4" />
              الكوبونات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statistics.coupons.totalCouponsUsed}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              وفر {Number(statistics.coupons.totalSavings).toFixed(2)} ريال
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Booking Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>تفاصيل الحجوزات</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">إجمالي الحجوزات</span>
              <span className="font-bold">{statistics.bookings.totalBookings}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">الحجوزات المكتملة</span>
              <span className="font-bold text-green-600">
                {statistics.bookings.completedBookings}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">الحجوزات الملغاة</span>
              <span className="font-bold text-red-600">
                {statistics.bookings.cancelledBookings}
              </span>
            </div>
            <div className="flex justify-between items-center pt-4 border-t">
              <span className="text-muted-foreground">متوسط قيمة الحجز</span>
              <span className="font-bold">
                {Number(statistics.bookings.averageBookingValue).toFixed(2)} ريال
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>المدفوعات</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">إجمالي المدفوعات</span>
              <span className="font-bold text-green-600">
                {Number(statistics.payments.totalPaid).toFixed(2)} ريال
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">إجمالي المبالغ المستردة</span>
              <span className="font-bold text-orange-600">
                {Number(statistics.payments.totalRefunded).toFixed(2)} ريال
              </span>
            </div>
            <div className="flex justify-between items-center pt-4 border-t">
              <span className="text-muted-foreground">صافي الإيرادات</span>
              <span className="font-bold">
                {(
                  Number(statistics.payments.totalPaid) -
                  Number(statistics.payments.totalRefunded)
                ).toFixed(2)}{" "}
                ريال
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>النشاط الأخير</CardTitle>
          <CardDescription>آخر 10 أنشطة</CardDescription>
        </CardHeader>
        <CardContent>
          {!timeline || timeline.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              لا يوجد نشاط حتى الآن
            </div>
          ) : (
            <div className="space-y-4">
              {timeline.map((activity) => (
                <div
                  key={`${activity.type}-${activity.id}`}
                  className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg"
                >
                  <div className="flex-shrink-0">
                    {activity.type === "booking" ? (
                      <ShoppingBag className="w-5 h-5 text-primary" />
                    ) : (
                      <Star className="w-5 h-5 text-yellow-500" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{activity.description}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(activity.createdAt).toLocaleDateString("ar-SA", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  {activity.amount && (
                    <div className="text-left font-bold">
                      {Number(activity.amount).toFixed(2)} ريال
                    </div>
                  )}
                  <Badge
                    variant={
                      activity.status === "completed"
                        ? "default"
                        : activity.status === "cancelled"
                        ? "destructive"
                        : "secondary"
                    }
                  >
                    {activity.status === "completed"
                      ? "مكتمل"
                      : activity.status === "cancelled"
                      ? "ملغي"
                      : activity.status === "pending"
                      ? "قيد الانتظار"
                      : activity.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
