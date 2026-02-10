/**
 * Nasaq Services Management Page
 * صفحة إدارة الخدمات في نسق
 */
import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  Package, Plus, Search, Filter, MoreVertical, Edit, Trash2,
  Eye, EyeOff, Copy, TrendingUp, Calendar, DollarSign, Star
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

export default function NasaqServices() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive">("all");

  // Fetch services
  const { data: services, isLoading, refetch } = trpc.vendor.getServices.useQuery();

  // Filter services locally
  const filteredServices = (services || []).filter((service: any) => {
    const matchesSearch = !searchQuery || 
      service.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = filterStatus === "all" || 
      (filterStatus === "active" && service.isActive) ||
      (filterStatus === "inactive" && !service.isActive);
    
    return matchesSearch && matchesStatus;
  });

  const handleDelete = (id: number) => {
    if (confirm("هل أنت متأكد من حذف هذه الخدمة؟")) {
      toast({ title: "سيتم تفعيل هذه الميزة قريباً" });
    }
  };

  const handleToggleStatus = (id: number, currentStatus: boolean) => {
    toast({ title: "سيتم تفعيل هذه الميزة قريباً" });
  };

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold nasaq-text-primary flex items-center gap-2">
          <Package className="h-6 w-6" style={{ color: NASAQ_BLUE }} />
          إدارة الخدمات
        </h1>
        <p className="text-sm nasaq-text-sec mt-1">
          إدارة جميع الخدمات والمنتجات المتاحة في منشأتك
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: "إجمالي الخدمات", value: filteredServices.length, icon: Package, color: NASAQ_BLUE },
          { label: "الخدمات النشطة", value: filteredServices.filter((s: any) => s.isActive).length, icon: TrendingUp, color: "var(--nasaq-success)" },
          { label: "الحجوزات هذا الشهر", value: "24", icon: Calendar, color: "var(--nasaq-warning)" },
          { label: "متوسط السعر", value: "1,500 ر.س", icon: DollarSign, color: "var(--nasaq-primary)" },
        ].map((stat, i) => (
          <div key={i} className="nasaq-bg-surface rounded-lg border nasaq-border-default p-4">
            <div className="flex items-center justify-between mb-2">
              <stat.icon className="h-5 w-5" style={{ color: stat.color }} />
            </div>
            <div className="text-2xl font-bold nasaq-text-primary">{stat.value}</div>
            <div className="text-xs nasaq-text-sec mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex flex-1 gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial sm:w-80">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 nasaq-text-sec" />
            <Input
              placeholder="بحث عن خدمة..."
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
                جميع الخدمات
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus("active")}>
                النشطة فقط
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus("inactive")}>
                غير النشطة فقط
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Link href="/vendor/add/service">
          <Button className="w-full sm:w-auto" style={{ background: NASAQ_BLUE }}>
            <Plus className="h-4 w-4 ml-2" />
            إضافة خدمة جديدة
          </Button>
        </Link>
      </div>

      {/* Services Table */}
      <div className="nasaq-bg-surface rounded-lg border nasaq-border-default">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">الخدمة</TableHead>
              <TableHead className="text-right">الفئة</TableHead>
              <TableHead className="text-right">السعر</TableHead>
              <TableHead className="text-right">الحجوزات</TableHead>
              <TableHead className="text-right">التقييم</TableHead>
              <TableHead className="text-right">الحالة</TableHead>
              <TableHead className="text-right w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-5 nasaq-text-sec">
                  جاري التحميل...
                </TableCell>
              </TableRow>
            ) : filteredServices.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-5">
                  <Package className="h-12 w-12 mx-auto mb-2 nasaq-text-sec/30" />
                  <p className="text-sm nasaq-text-sec">لا توجد خدمات</p>
                  <Link href="/vendor/add/service">
                    <Button variant="link" className="mt-2" style={{ color: NASAQ_BLUE }}>
                      إضافة خدمة جديدة
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            ) : (
              filteredServices.map((service: any) => (
                <TableRow key={service.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg nasaq-bg-light flex items-center justify-center overflow-hidden">
                        {service.images?.[0] ? (
                          <img src={service.images[0]} alt={service.name} className="h-full w-full object-cover" />
                        ) : (
                          <Package className="h-5 w-5 nasaq-text-sec" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{service.title}</p>
                        <p className="text-xs nasaq-text-sec line-clamp-1">
                          {service.description}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-xs">
                      {service.category || "عام"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold text-sm">
                      {parseFloat(service.price || "0").toLocaleString()} ر.س
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{service.bookingsCount || 0}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-medium">
                        {(service.rating || 0).toFixed(1)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={service.isActive ? "default" : "secondary"}
                      className={service.isActive ? "bg-green-500" : ""}
                    >
                      {service.isActive ? "نشط" : "غير نشط"}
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
                          <Link href={`/vendor/services/${service.id}/edit`} className="cursor-pointer">
                            <Edit className="ml-2 h-4 w-4" />
                            تعديل
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleToggleStatus(service.id, service.isActive)}
                        >
                          {service.isActive ? (
                            <>
                              <EyeOff className="ml-2 h-4 w-4" />
                              إيقاف
                            </>
                          ) : (
                            <>
                              <Eye className="ml-2 h-4 w-4" />
                              تفعيل
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Copy className="ml-2 h-4 w-4" />
                          نسخ
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDelete(service.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="ml-2 h-4 w-4" />
                          حذف
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
