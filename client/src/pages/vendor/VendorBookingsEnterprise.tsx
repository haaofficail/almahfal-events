import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Loader2, Frown, ChevronLeft, ChevronRight } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";

const BOOKING_STATUSES = [
  { value: "all", label: "الكل" },
  { value: "pending", label: "قيد الانتظار" },
  { value: "confirmed", label: "مؤكد" },
  { value: "cancelled", label: "ملغي" },
  { value: "completed", label: "مكتمل" },
];

type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";

const VendorBookingsEnterprise = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>("all");

  const { data, isLoading, isError } = trpc.vendorBooking.listMyBookings.useQuery({
    page,
    limit: 20,
    status: status as "all" | "pending" | "confirmed" | "cancelled" | "completed",
  });

  const handleStatusChange = (newStatus: string) => {
    setStatus(newStatus);
    setPage(1);
  };

  const bookingsList = data?.bookings || [];
  const totalPages = data?.pagination?.totalPages || 1;

  const filteredBookings = searchTerm
    ? bookingsList.filter((b: typeof bookingsList[number]) =>
        b.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.id.toString().includes(searchTerm)
      )
    : bookingsList;

  return (
    <div className="space-y-4 rtl">
      <Card>
        <CardHeader>
          <CardTitle>إدارة الحجوزات</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Input
                placeholder="ابحث برقم الحجز أو اسم العميل..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
              <Search className="absolute top-1/2 right-3 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
            <Select value={status} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="فلتر بالحالة" />
              </SelectTrigger>
              <SelectContent>
                {BOOKING_STATUSES.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-12 w-12 animate-spin text-purple-600" />
            </div>
          ) : isError || filteredBookings.length === 0 ? (
            <div className="flex flex-col justify-center items-center h-64 text-center">
              <Frown className="h-14 w-16 text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold">لا توجد حجوزات</h3>
              <p className="text-gray-500">لم يتم العثور على حجوزات تطابق معايير البحث.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>رقم الحجز</TableHead>
                    <TableHead>العميل</TableHead>
                    <TableHead>الخدمة</TableHead>
                    <TableHead>التاريخ</TableHead>
                    <TableHead>المبلغ</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBookings.map((booking: typeof bookingsList[number]) => (
                    <TableRow key={booking.id}>
                      <TableCell className="font-medium">#{booking.id}</TableCell>
                      <TableCell>{booking.customerName}</TableCell>
                      <TableCell>{booking.serviceName}</TableCell>
                      <TableCell>{new Date(booking.startDate).toLocaleDateString("ar-SA")}</TableCell>
                      <TableCell>{parseFloat(booking.totalPrice).toLocaleString('ar-SA')} ر.س</TableCell>
                      <TableCell>
                        <Badge
                          variant={booking.status === 'confirmed' ? 'default' : booking.status === 'pending' ? 'secondary' : 'destructive'}
                          className={
                            booking.status === 'confirmed' ? 'bg-green-500 text-white' :
                            booking.status === 'completed' ? 'bg-[color:var(--nasaq-primary)] text-white' :
                            booking.status === 'pending' ? 'bg-yellow-500 text-white' : ''
                          }
                        >
                          {BOOKING_STATUSES.find(s => s.value === booking.status)?.label || booking.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Link href={`/vendor/bookings/${booking.id}`}>
                          <Button variant="outline" size="sm">التفاصيل</Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-6">
              <Button variant="outline" size="icon" onClick={() => setPage(p => p - 1)} disabled={page <= 1}>
                <ChevronRight className="h-5 w-5" />
              </Button>
              <span className="text-sm font-medium">صفحة {page} من {totalPages}</span>
              <Button variant="outline" size="icon" onClick={() => setPage(p => p + 1)} disabled={page >= totalPages}>
                <ChevronLeft className="h-5 w-5" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default VendorBookingsEnterprise;
