import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal,
  Phone, User, MapPin, Clock, DollarSign,
  CheckCircle2, XCircle, AlertCircle, Edit,
  Trash2, Search, Filter, ChevronLeft, ExternalLink
} from "lucide-react";
import { toArabicNumber } from "@/lib/arabicNumbers";

// مكون التنقل السفلي
function BottomNav() {
  const [location] = useLocation();
  
  const navItems = [
    { path: "/vendor", icon: Home, label: "الرئيسية" },
    { path: "/vendor/customers", icon: Users, label: "العملاء" },
    { path: "/vendor/add", icon: Plus, label: "إضافة", isMain: true },
    { path: "/vendor/bookings", icon: Calendar, label: "الحجوزات" },
    { path: "/vendor/more", icon: MoreHorizontal, label: "المزيد" },
  ];
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const isActive = location === item.path || 
            (item.path !== "/vendor" && location.startsWith(item.path));
          const Icon = item.icon;
          
          if (item.isMain) {
            return (
              <Link key={item.path} href={item.path}>
                <div className="flex flex-col items-center -mt-6">
                  <div className="w-14 h-14 rounded-full bg-amber-600 flex items-center justify-center shadow-lg">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-xs text-amber-600 font-medium mt-1">{item.label}</span>
                </div>
              </Link>
            );
          }
          
          return (
            <Link key={item.path} href={item.path}>
              <div className="flex flex-col items-center py-2 px-4">
                <Icon className={`w-6 h-6 ${isActive ? 'text-amber-600' : 'text-gray-400'}`} />
                <span className={`text-xs mt-1 ${isActive ? 'text-amber-600 font-medium' : 'text-gray-400'}`}>
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default function ExternalBookings() {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  
  // Form state for new booking
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [eventType, setEventType] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [source, setSource] = useState("phone");

  // Fetch external bookings
  const { data: bookings, isLoading, refetch } = trpc.externalBookings.list.useQuery({
    status: statusFilter === "all" ? undefined : statusFilter as any,
    limit: 50
  });

  // Fetch services for selection
  const { data: services } = trpc.vendor.getServices.useQuery();

  // Mutations
  const createBooking = trpc.externalBookings.create.useMutation({
    onSuccess: () => {
      toast.success("تم إضافة الحجز بنجاح");
      setShowAddDialog(false);
      resetForm();
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "حدث خطأ أثناء إضافة الحجز");
    }
  });

  const updateStatus = trpc.externalBookings.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث حالة الحجز");
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "حدث خطأ");
    }
  });

  const resetForm = () => {
    setCustomerName("");
    setCustomerPhone("");
    setCustomerEmail("");
    setEventDate("");
    setEventTime("");
    setEventType("");
    setGuestCount("");
    setTotalAmount("");
    setDepositAmount("");
    setNotes("");
    setSource("phone");
  };

  const handleSubmit = () => {
    if (!customerName || !customerPhone || !eventDate || !totalAmount) {
      toast.error("يرجى ملء الحقول المطلوبة");
      return;
    }

    createBooking.mutate({
      customerName,
      customerPhone,
      customerEmail: customerEmail || undefined,
      bookingDate: eventDate,
      startTime: eventTime || undefined,
      serviceName: eventType || undefined,
      totalPrice: Number(totalAmount),
      depositAmount: depositAmount ? Number(depositAmount) : undefined,
      notes: notes || undefined,
      source: source as any
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">قيد الانتظار</Badge>;
      case "confirmed":
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">مؤكد</Badge>;
      case "completed":
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">مكتمل</Badge>;
      case "cancelled":
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">ملغي</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getSourceLabel = (source: string) => {
    switch (source) {
      case "phone": return "هاتف";
      case "whatsapp": return "واتساب";
      case "walk_in": return "حضوري";
      case "referral": return "إحالة";
      case "social": return "سوشيال";
      case "other": return "أخرى";
      default: return source;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20" dir="rtl">
        <div className="bg-gradient-to-l from-amber-600 to-amber-500 text-white p-6">
          <Skeleton className="h-8 w-48 bg-white/20" />
        </div>
        <div className="container py-6 space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-l from-amber-600 to-amber-500 text-white p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/vendor/bookings">
              <ChevronLeft className="h-6 w-6 rotate-180" />
            </Link>
            <div>
              <h1 className="text-xl font-bold">الحجوزات الخارجية</h1>
              <p className="text-amber-100 text-sm">حجوزات من خارج المنصة</p>
            </div>
          </div>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button variant="secondary" size="sm">
                <Plus className="h-4 w-4 ml-1" />
                إضافة حجز
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto" dir="rtl">
              <DialogHeader>
                <DialogTitle>إضافة حجز خارجي</DialogTitle>
                <DialogDescription>
                  أضف حجز من عميل تواصل معك خارج المنصة
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
                {/* Customer Info */}
                <div className="space-y-4">
                  <h4 className="font-medium text-sm text-muted-foreground">معلومات العميل</h4>
                  
                  <div className="space-y-2">
                    <Label htmlFor="customerName">اسم العميل *</Label>
                    <Input
                      id="customerName"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="أدخل اسم العميل"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="customerPhone">رقم الجوال *</Label>
                      <Input
                        id="customerPhone"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="05xxxxxxxx"
                        dir="ltr"
                        className="text-left"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="customerEmail">البريد الإلكتروني</Label>
                      <Input
                        id="customerEmail"
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="email@example.com"
                        dir="ltr"
                        className="text-left"
                      />
                    </div>
                  </div>
                </div>

                {/* Event Info */}
                <div className="space-y-4 pt-4 border-t">
                  <h4 className="font-medium text-sm text-muted-foreground">تفاصيل المناسبة</h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="eventDate">تاريخ المناسبة *</Label>
                      <Input
                        id="eventDate"
                        type="date"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="eventTime">الوقت</Label>
                      <Input
                        id="eventTime"
                        type="time"
                        value={eventTime}
                        onChange={(e) => setEventTime(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="eventType">نوع المناسبة</Label>
                      <Select value={eventType} onValueChange={setEventType}>
                        <SelectTrigger>
                          <SelectValue placeholder="اختر النوع" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="wedding">زفاف</SelectItem>
                          <SelectItem value="engagement">خطوبة</SelectItem>
                          <SelectItem value="birthday">عيد ميلاد</SelectItem>
                          <SelectItem value="corporate">شركات</SelectItem>
                          <SelectItem value="graduation">تخرج</SelectItem>
                          <SelectItem value="other">أخرى</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="guestCount">عدد الضيوف</Label>
                      <Input
                        id="guestCount"
                        type="number"
                        value={guestCount}
                        onChange={(e) => setGuestCount(e.target.value)}
                        placeholder="100"
                      />
                    </div>
                  </div>
                </div>

                {/* Financial Info */}
                <div className="space-y-4 pt-4 border-t">
                  <h4 className="font-medium text-sm text-muted-foreground">المعلومات المالية</h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="totalAmount">المبلغ الإجمالي *</Label>
                      <Input
                        id="totalAmount"
                        type="number"
                        value={totalAmount}
                        onChange={(e) => setTotalAmount(e.target.value)}
                        placeholder="5000"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="depositAmount">العربون المدفوع</Label>
                      <Input
                        id="depositAmount"
                        type="number"
                        value={depositAmount}
                        onChange={(e) => setDepositAmount(e.target.value)}
                        placeholder="2500"
                      />
                    </div>
                  </div>
                </div>

                {/* Source & Notes */}
                <div className="space-y-4 pt-4 border-t">
                  <div className="space-y-2">
                    <Label htmlFor="source">مصدر الحجز</Label>
                    <Select value={source} onValueChange={setSource}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="phone">اتصال هاتفي</SelectItem>
                        <SelectItem value="whatsapp">واتساب</SelectItem>
                        <SelectItem value="walk_in">حضوري</SelectItem>
                        <SelectItem value="referral">إحالة من عميل</SelectItem>
                        <SelectItem value="social">سوشيال ميديا</SelectItem>
                        <SelectItem value="other">أخرى</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">ملاحظات</Label>
                    <Textarea
                      id="notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="أي ملاحظات إضافية..."
                      rows={3}
                    />
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                  إلغاء
                </Button>
                <Button onClick={handleSubmit} disabled={createBooking.isPending}>
                  {createBooking.isPending ? "جاري الإضافة..." : "إضافة الحجز"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="container py-6">
        {/* Search & Filter */}
        <div className="flex gap-3 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="بحث بالاسم أو الجوال..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36">
              <Filter className="h-4 w-4 ml-2" />
              <SelectValue placeholder="الحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">الكل</SelectItem>
              <SelectItem value="pending">قيد الانتظار</SelectItem>
              <SelectItem value="confirmed">مؤكد</SelectItem>
              <SelectItem value="completed">مكتمل</SelectItem>
              <SelectItem value="cancelled">ملغي</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          <Card>
            <CardContent className="pt-4 text-center">
              <p className="text-2xl font-bold text-amber-600">
                {toArabicNumber(bookings?.bookings?.filter((b: any) => b.status === "pending").length || 0)}
              </p>
              <p className="text-xs text-muted-foreground">قيد الانتظار</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 text-center">
              <p className="text-2xl font-bold text-green-600">
                {toArabicNumber(bookings?.bookings?.filter((b: any) => b.status === "confirmed").length || 0)}
              </p>
              <p className="text-xs text-muted-foreground">مؤكد</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 text-center">
              <p className="text-2xl font-bold text-blue-600">
                {toArabicNumber(bookings?.bookings?.filter((b: any) => b.status === "completed").length || 0)}
              </p>
              <p className="text-xs text-muted-foreground">مكتمل</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 text-center">
              <p className="text-2xl font-bold text-gray-600">
                {toArabicNumber(bookings?.total || 0)}
              </p>
              <p className="text-xs text-muted-foreground">الإجمالي</p>
            </CardContent>
          </Card>
        </div>

        {/* Bookings List */}
        <div className="space-y-4">
          {bookings && bookings.bookings && bookings.bookings.length > 0 ? (
            bookings.bookings.map((booking: any) => (
              <Card key={booking.id} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-lg">{booking.customerName}</h3>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {booking.customerPhone}
                      </p>
                    </div>
                    {getStatusBadge(booking.status)}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>{new Date(booking.eventDate).toLocaleDateString('ar-SA')}</span>
                    </div>
                    {booking.eventTime && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{booking.eventTime}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <span>{toArabicNumber(booking.totalAmount)} ر.س</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                      <span>{getSourceLabel(booking.source)}</span>
                    </div>
                  </div>

                  {booking.notes && (
                    <p className="text-sm text-muted-foreground bg-muted p-2 rounded mb-3">
                      {booking.notes}
                    </p>
                  )}

                  {/* Actions */}
                  {booking.status === "pending" && (
                    <div className="flex gap-2 pt-3 border-t">
                      <Button 
                        size="sm" 
                        className="flex-1 bg-green-600 hover:bg-green-700"
                        onClick={() => updateStatus.mutate({ id: booking.id, status: "confirmed" })}
                      >
                        <CheckCircle2 className="h-4 w-4 ml-1" />
                        تأكيد
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="flex-1 text-red-600 border-red-200 hover:bg-red-50"
                        onClick={() => updateStatus.mutate({ id: booking.id, status: "cancelled" })}
                      >
                        <XCircle className="h-4 w-4 ml-1" />
                        إلغاء
                      </Button>
                    </div>
                  )}

                  {booking.status === "confirmed" && (
                    <div className="flex gap-2 pt-3 border-t">
                      <Button 
                        size="sm" 
                        className="flex-1"
                        onClick={() => updateStatus.mutate({ id: booking.id, status: "completed" })}
                      >
                        <CheckCircle2 className="h-4 w-4 ml-1" />
                        تم التنفيذ
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-medium text-lg mb-2">لا توجد حجوزات خارجية</h3>
                <p className="text-muted-foreground mb-4">
                  أضف حجوزات العملاء الذين تواصلوا معك خارج المنصة
                </p>
                <Button onClick={() => setShowAddDialog(true)}>
                  <Plus className="h-4 w-4 ml-1" />
                  إضافة حجز
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
