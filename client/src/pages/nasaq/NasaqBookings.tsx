/**
 * Nasaq Bookings Management Page
 * صفحة إدارة الحجوزات في نسق
 */
import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  Calendar, Search, Filter, MoreVertical, Eye, CheckCircle,
  XCircle, Clock, AlertCircle, Phone, Mail, MapPin, DollarSign
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const NASAQ_BLUE = "var(--nasaq-primary)";

const STATUS_CONFIG = {
  pending: {
    label: "معلق",
    color: "var(--color-warning)",
    icon: Clock,
    variant: "secondary" as const,
  },
  confirmed: {
    label: "مؤكد",
    color: "var(--color-success)",
    icon: CheckCircle,
    variant: "default" as const,
  },
  completed: {
    label: "مكتمل",
    color: "var(--nasaq-primary)",
    icon: CheckCircle,
    variant: "default" as const,
  },
  cancelled: {
    label: "ملغي",
    color: "var(--color-danger)",
    icon: XCircle,
    variant: "destructive" as const,
  },
};

export default function NasaqBookings() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // Fetch bookings
  const { data: bookingsData, isLoading, refetch } = trpc.vendor.getBookings.useQuery({
    page: 1,
    limit: 50,
    search: searchQuery,
    status: filterStatus === "all" ? undefined : (filterStatus as "pending" | "confirmed" | "cancelled" | "completed"),
  });

  const bookings = bookingsData?.bookings || [];

  const handleStatusChange = (id: number, status: string) => {
    toast({ title: "سيتم تفعيل هذه الميزة قريباً" });
  };

  // Calculate stats
  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === "pending").length,
    confirmed: bookings.filter(b => b.status === "confirmed").length,
    completed: bookings.filter(b => b.status === "completed").length,
  };

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Calendar className="h-6 w-6" style={{ color: NASAQ_BLUE }} />
          إدارة الحجوزات
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          متابعة وإدارة جميع الحجوزات الواردة
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: "إجمالي الحجوزات", value: stats.total, icon: Calendar, color: NASAQ_BLUE },
          { label: "معلقة", value: stats.pending, icon: Clock, color: "var(--color-warning)" },
          { label: "مؤكدة", value: stats.confirmed, icon: CheckCircle, color: "var(--color-success)" },
          { label: "مكتملة", value: stats.completed, icon: CheckCircle, color: "var(--nasaq-primary)" },
        ].map((stat, i) => (
          <div key={i} className="bg-card rounded-lg border border-border p-4">
            <div className="flex items-center justify-between mb-2">
              <stat.icon className="h-5 w-5" style={{ color: stat.color }} />
            </div>
            <div className="text-2xl font-bold text-foreground">{stat.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex flex-1 gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial sm:w-80">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="بحث عن حجز..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setFilterStatus("all")}>
                جميع الحجوزات
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus("pending")}>
                المعلقة فقط
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus("confirmed")}>
                المؤكدة فقط
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus("completed")}>
                المكتملة فقط
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Button variant="outline" style={{ borderColor: NASAQ_BLUE, color: NASAQ_BLUE }}>
          <Calendar className="h-4 w-4 ml-2" />
          عرض التقويم
        </Button>
      </div>

      {/* Bookings Table */}
      <div className="bg-card rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">رقم الحجز</TableHead>
              <TableHead className="text-right">العميل</TableHead>
              <TableHead className="text-right">الخدمة</TableHead>
              <TableHead className="text-right">التاريخ</TableHead>
              <TableHead className="text-right">المبلغ</TableHead>
              <TableHead className="text-right">الحالة</TableHead>
              <TableHead className="text-right w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-5 text-muted-foreground">
                  جاري التحميل...
                </TableCell>
              </TableRow>
            ) : bookings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-5">
                  <Calendar className="h-12 w-12 mx-auto mb-2 text-muted-foreground/30" />
                  <p className="text-sm text-muted-foreground">لا توجد حجوزات</p>
                </TableCell>
              </TableRow>
            ) : (
              bookings.map((booking: any) => {
                const statusInfo = STATUS_CONFIG[booking.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.pending;
                const StatusIcon = statusInfo.icon;
                
                return (
                  <TableRow key={booking.id}>
                    <TableCell>
                      <span className="font-mono text-sm font-semibold">
                        #{booking.id.toString().padStart(5, "0")}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm">{booking.customerName}</p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                          {booking.customerPhone && (
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {booking.customerPhone}
                            </span>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm">{booking.serviceName}</p>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm font-medium">
                          {new Date(booking.bookingDate).toLocaleDateString("ar-SA")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {booking.bookingTime || "غير محدد"}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold text-sm">
                        {parseFloat(booking.totalPrice || "0").toLocaleString()} ر.س
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={statusInfo.variant}
                        className="flex items-center gap-1 w-fit"
                        style={
                          statusInfo.variant === "secondary"
                            ? { backgroundColor: `${statusInfo.color}20`, color: statusInfo.color }
                            : {}
                        }
                      >
                        <StatusIcon className="h-3 w-3" />
                        {statusInfo.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/vendor/bookings/${booking.id}`} className="cursor-pointer">
                              <Eye className="ml-2 h-4 w-4" />
                              عرض التفاصيل
                            </Link>
                          </DropdownMenuItem>
                          {booking.status === "pending" && (
                            <>
                              <DropdownMenuItem
                                onClick={() => handleStatusChange(booking.id, "confirmed")}
                                className="text-green-600"
                              >
                                <CheckCircle className="ml-2 h-4 w-4" />
                                تأكيد الحجز
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleStatusChange(booking.id, "cancelled")}
                                className="text-red-600"
                              >
                                <XCircle className="ml-2 h-4 w-4" />
                                إلغاء الحجز
                              </DropdownMenuItem>
                            </>
                          )}
                          {booking.status === "confirmed" && (
                            <DropdownMenuItem
                              onClick={() => handleStatusChange(booking.id, "completed")}
                              className="text-[color:var(--nasaq-primary)]"
                            >
                              <CheckCircle className="ml-2 h-4 w-4" />
                              تم الإنجاز
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
