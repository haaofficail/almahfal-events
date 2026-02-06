import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { 
  Users, 
  CreditCard, 
  Store, 
  Settings, 
  BarChart3, 
  Search,
  UserCheck,
  UserX,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  TrendingUp,
  Package,
  Calendar,
  LogOut,
  Home,
  Bell,
  Menu,
  X
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Dialog states
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedSubscription, setSelectedSubscription] = useState<any>(null);
  const [showUserDialog, setShowUserDialog] = useState(false);
  const [showSubscriptionDialog, setShowSubscriptionDialog] = useState(false);
  
  // Queries
  const { data: allUsers, refetch: refetchUsers } = trpc.mahfalAuth.getAllUsers.useQuery();
  const { data: subscriptions, refetch: refetchSubscriptions } = trpc.subscriptions.getAllSubscriptions.useQuery({ 
    status: statusFilter === "all" ? undefined : statusFilter as any 
  });
  const { data: plans } = trpc.subscriptions.getPlans.useQuery();
  
  // Mutations
  const updateUserRole = trpc.mahfalAuth.updateUserRole.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث دور المستخدم بنجاح");
      refetchUsers();
      setShowUserDialog(false);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  
  const updateSubscriptionStatus = trpc.subscriptions.updateSubscriptionStatus.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث حالة الاشتراك بنجاح");
      refetchSubscriptions();
      setShowSubscriptionDialog(false);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  
  // Stats calculations
  const totalUsers = allUsers?.length || 0;
  const activeProviders = allUsers?.filter((u: any) => u.role === "provider").length || 0;
  const activeClients = allUsers?.filter((u: any) => u.role === "user").length || 0;
  const activeSubscriptions = subscriptions?.filter(s => s.status === "active").length || 0;
  const pendingSubscriptions = subscriptions?.filter(s => s.status === "pending").length || 0;
  const expiredSubscriptions = subscriptions?.filter(s => s.status === "expired").length || 0;
  
  // Filter users
  const filteredUsers = allUsers?.filter((user: any) => {
    const matchesSearch = user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.phone?.includes(searchQuery);
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    return matchesSearch && matchesRole;
  }) || [];
  
  const handleLogout = async () => {
    await logout();
    setLocation("/auth/login");
  };
  
  const getRoleLabel = (role: string) => {
    switch (role) {
      case "admin": return "مسؤول";
      case "provider": return "مقدم خدمة";
      case "user": return "عميل";
      default: return role;
    }
  };
  
  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "admin": return "destructive";
      case "provider": return "default";
      case "user": return "secondary";
      default: return "outline";
    }
  };
  
  const getStatusLabel = (status: string) => {
    switch (status) {
      case "active": return "نشط";
      case "expired": return "منتهي";
      case "cancelled": return "ملغي";
      case "pending": return "قيد الانتظار";
      case "trial": return "تجريبي";
      default: return status;
    }
  };
  
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "active": return "default";
      case "expired": return "destructive";
      case "cancelled": return "secondary";
      case "pending": return "outline";
      case "trial": return "default";
      default: return "outline";
    }
  };

  // Check if user is admin
  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50" dir="rtl">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <AlertCircle className="w-16 h-16 mx-auto text-red-500 mb-4" />
            <CardTitle>غير مصرح</CardTitle>
            <CardDescription>
              ليس لديك صلاحية الوصول إلى لوحة التحكم
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button onClick={() => setLocation("/")} variant="outline">
              العودة للرئيسية
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30" dir="rtl">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <aside className={`fixed top-0 right-0 h-full w-64 bg-card border-l border-border shadow-lg z-50 transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-primary">لوحة التحكم</h1>
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(false)}>
              <X className="w-5 h-5" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mt-1">منصة محفل</p>
        </div>
        
        <nav className="p-4 space-y-2">
          <Button 
            variant={activeTab === "overview" ? "default" : "ghost"} 
            className="w-full justify-start"
            onClick={() => { setActiveTab("overview"); setSidebarOpen(false); }}
          >
            <BarChart3 className="w-4 h-4 ml-2" />
            نظرة عامة
          </Button>
          <Button 
            variant={activeTab === "users" ? "default" : "ghost"} 
            className="w-full justify-start"
            onClick={() => { setActiveTab("users"); setSidebarOpen(false); }}
          >
            <Users className="w-4 h-4 ml-2" />
            المستخدمين
          </Button>
          <Button 
            variant={activeTab === "subscriptions" ? "default" : "ghost"} 
            className="w-full justify-start"
            onClick={() => { setActiveTab("subscriptions"); setSidebarOpen(false); }}
          >
            <CreditCard className="w-4 h-4 ml-2" />
            الاشتراكات
          </Button>
          <Button 
            variant={activeTab === "marketplace" ? "default" : "ghost"} 
            className="w-full justify-start"
            onClick={() => { setActiveTab("marketplace"); setSidebarOpen(false); }}
          >
            <Store className="w-4 h-4 ml-2" />
            سوق العروض
          </Button>
          <Button 
            variant={activeTab === "plans" ? "default" : "ghost"} 
            className="w-full justify-start"
            onClick={() => { setActiveTab("plans"); setSidebarOpen(false); }}
          >
            <Package className="w-4 h-4 ml-2" />
            خطط الاشتراك
          </Button>
          
          <div className="border-t my-2 pt-2">
            <p className="text-xs text-muted-foreground px-3 mb-2">الأنظمة المتقدمة</p>
            <Link href="/admin/coupons">
              <Button 
                variant="ghost" 
                className="w-full justify-start"
                onClick={() => setSidebarOpen(false)}
              >
                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
                الكوبونات
              </Button>
            </Link>
            <Link href="/admin/loyalty">
              <Button 
                variant="ghost" 
                className="w-full justify-start"
                onClick={() => setSidebarOpen(false)}
              >
                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
                نقاط الولاء
              </Button>
            </Link>
            <Link href="/admin/referrals">
              <Button 
                variant="ghost" 
                className="w-full justify-start"
                onClick={() => setSidebarOpen(false)}
              >
                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                الإحالات
              </Button>
            </Link>
            <Link href="/admin/invoices">
              <Button 
                variant="ghost" 
                className="w-full justify-start"
                onClick={() => setSidebarOpen(false)}
              >
                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                الفواتير
              </Button>
            </Link>
          </div>
        </nav>
        
        <div className="absolute bottom-0 right-0 left-0 p-4 border-t">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold">
              {user?.name?.charAt(0) || "A"}
            </div>
            <div>
              <p className="font-medium text-sm">{user?.name}</p>
              <p className="text-xs text-muted-foreground">{user?.phone}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={() => setLocation("/")}>
              <Home className="w-4 h-4 ml-1" />
              الرئيسية
            </Button>
            <Button variant="outline" size="sm" className="flex-1" onClick={handleLogout}>
              <LogOut className="w-4 h-4 ml-1" />
              خروج
            </Button>
          </div>
        </div>
      </aside>
      
      {/* Main Content */}
      <main className="lg:mr-64">
        {/* Header */}
        <header className="bg-card border-b border-border px-4 lg:px-6 py-4 sticky top-0 z-30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)}>
                <Menu className="w-5 h-5" />
              </Button>
              <h2 className="text-lg font-semibold">
                {activeTab === "overview" && "نظرة عامة"}
                {activeTab === "users" && "إدارة المستخدمين"}
                {activeTab === "subscriptions" && "إدارة الاشتراكات"}
                {activeTab === "marketplace" && "سوق العروض"}
                {activeTab === "plans" && "خطط الاشتراك"}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon">
                <Bell className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </header>
        
        <div className="p-4 lg:p-6">
          {/* Overview Tab */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">إجمالي المستخدمين</p>
                        <p className="text-2xl font-bold">{totalUsers}</p>
                      </div>
                      <Users className="w-8 h-8 text-primary" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">مقدمي الخدمات</p>
                        <p className="text-2xl font-bold">{activeProviders}</p>
                      </div>
                      <UserCheck className="w-8 h-8 text-green-500" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">العملاء</p>
                        <p className="text-2xl font-bold">{activeClients}</p>
                      </div>
                      <UserX className="w-8 h-8 text-blue-500" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">اشتراكات نشطة</p>
                        <p className="text-2xl font-bold">{activeSubscriptions}</p>
                      </div>
                      <CreditCard className="w-8 h-8 text-orange-500" />
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              {/* Subscription Stats */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircle className="w-6 h-6 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">اشتراكات نشطة</p>
                        <p className="text-xl font-bold">{activeSubscriptions}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center">
                        <Clock className="w-6 h-6 text-yellow-600" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">قيد الانتظار</p>
                        <p className="text-xl font-bold">{pendingSubscriptions}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                        <XCircle className="w-6 h-6 text-red-600" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">منتهية</p>
                        <p className="text-xl font-bold">{expiredSubscriptions}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>إجراءات سريعة</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <Button variant="outline" className="h-auto py-4 flex flex-col gap-2" onClick={() => setActiveTab("users")}>
                      <Users className="w-6 h-6" />
                      <span>إدارة المستخدمين</span>
                    </Button>
                    <Button variant="outline" className="h-auto py-4 flex flex-col gap-2" onClick={() => setActiveTab("subscriptions")}>
                      <CreditCard className="w-6 h-6" />
                      <span>إدارة الاشتراكات</span>
                    </Button>
                    <Button variant="outline" className="h-auto py-4 flex flex-col gap-2" onClick={() => setActiveTab("marketplace")}>
                      <Store className="w-6 h-6" />
                      <span>سوق العروض</span>
                    </Button>
                    <Button variant="outline" className="h-auto py-4 flex flex-col gap-2" onClick={() => setActiveTab("plans")}>
                      <Package className="w-6 h-6" />
                      <span>خطط الاشتراك</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          
          {/* Users Tab */}
          {activeTab === "users" && (
            <div className="space-y-4">
              {/* Filters */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex flex-col lg:flex-row gap-4">
                    <div className="flex-1">
                      <div className="relative">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input 
                          placeholder="بحث بالاسم أو رقم الجوال..." 
                          className="pr-10"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                      </div>
                    </div>
                    <Select value={roleFilter} onValueChange={setRoleFilter}>
                      <SelectTrigger className="w-full lg:w-40">
                        <SelectValue placeholder="الدور" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">جميع الأدوار</SelectItem>
                        <SelectItem value="admin">مسؤول</SelectItem>
                        <SelectItem value="provider">مقدم خدمة</SelectItem>
                        <SelectItem value="user">عميل</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
              
              {/* Users Table */}
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-right">الاسم</TableHead>
                        <TableHead className="text-right">رقم الجوال</TableHead>
                        <TableHead className="text-right">الدور</TableHead>
                        <TableHead className="text-right">تاريخ التسجيل</TableHead>
                        <TableHead className="text-right">الإجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map((user: any) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">{user.name || "غير محدد"}</TableCell>
                          <TableCell dir="ltr" className="text-right">{user.phone}</TableCell>
                          <TableCell>
                            <Badge variant={getRoleBadgeVariant(user.role) as any}>
                              {getRoleLabel(user.role)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {user.createdAt ? new Date(user.createdAt).toLocaleDateString("ar-SA") : "-"}
                          </TableCell>
                          <TableCell>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setSelectedUser(user);
                                setShowUserDialog(true);
                              }}
                            >
                              تعديل
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}
          
          {/* Subscriptions Tab */}
          {activeTab === "subscriptions" && (
            <div className="space-y-4">
              {/* Filters */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex flex-col lg:flex-row gap-4">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-full lg:w-40">
                        <SelectValue placeholder="الحالة" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">جميع الحالات</SelectItem>
                        <SelectItem value="active">نشط</SelectItem>
                        <SelectItem value="pending">قيد الانتظار</SelectItem>
                        <SelectItem value="expired">منتهي</SelectItem>
                        <SelectItem value="cancelled">ملغي</SelectItem>
                        <SelectItem value="trial">تجريبي</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
              
              {/* Subscriptions Table */}
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-right">المستخدم</TableHead>
                        <TableHead className="text-right">الخطة</TableHead>
                        <TableHead className="text-right">الحالة</TableHead>
                        <TableHead className="text-right">تاريخ البدء</TableHead>
                        <TableHead className="text-right">تاريخ الانتهاء</TableHead>
                        <TableHead className="text-right">الإجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {subscriptions?.map((sub) => (
                        <TableRow key={sub.id}>
                          <TableCell className="font-medium">{sub.user?.name || "غير محدد"}</TableCell>
                          <TableCell>{sub.plan?.nameAr || "غير محدد"}</TableCell>
                          <TableCell>
                            <Badge variant={getStatusBadgeVariant(sub.status) as any}>
                              {getStatusLabel(sub.status)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {sub.startDate ? new Date(sub.startDate).toLocaleDateString("ar-SA") : "-"}
                          </TableCell>
                          <TableCell>
                            {sub.endDate ? new Date(sub.endDate).toLocaleDateString("ar-SA") : "-"}
                          </TableCell>
                          <TableCell>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setSelectedSubscription(sub);
                                setShowSubscriptionDialog(true);
                              }}
                            >
                              تعديل
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {(!subscriptions || subscriptions.length === 0) && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            لا توجد اشتراكات
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}
          
          {/* Marketplace Tab */}
          {activeTab === "marketplace" && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>سوق العروض</CardTitle>
                  <CardDescription>إدارة العروض والاشتراكات في سوق العروض</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-green-50 p-4 rounded-lg text-center">
                        <p className="text-2xl font-bold text-green-600">{subscriptions?.filter(s => s.status === 'active').length || 0}</p>
                        <p className="text-sm text-green-700">عروض نشطة</p>
                      </div>
                      <div className="bg-yellow-50 p-4 rounded-lg text-center">
                        <p className="text-2xl font-bold text-yellow-600">{subscriptions?.filter(s => s.status === 'pending').length || 0}</p>
                        <p className="text-sm text-yellow-700">بانتظار الموافقة</p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg text-center">
                        <p className="text-2xl font-bold text-gray-600">{subscriptions?.filter(s => s.status === 'expired').length || 0}</p>
                        <p className="text-sm text-gray-700">منتهية</p>
                      </div>
                    </div>
                    <div className="flex justify-center">
                      <Link href="/admin/offers">
                        <Button>إدارة سوق العروض</Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          
          {/* Plans Tab */}
          {activeTab === "plans" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4">
                {plans?.map((plan) => (
                  <Card key={plan.id} className={plan.isPopular ? "border-[#7c1d47] border-2" : ""}>
                    {plan.isPopular && (
                      <div className="bg-primary text-white text-center py-1 text-sm font-medium">
                        الأكثر شعبية
                      </div>
                    )}
                    <CardHeader>
                      <CardTitle>{plan.nameAr}</CardTitle>
                      <CardDescription>{plan.descriptionAr}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold mb-4">
                        {plan.price} <span className="text-sm font-normal">ر.س/شهرياً</span>
                      </div>
                      {plan.yearlyPrice && (
                        <p className="text-sm text-muted-foreground mb-4">
                          أو {plan.yearlyPrice} ر.س/سنوياً
                        </p>
                      )}
                      <div className="space-y-2">
                        {plan.features?.map((feature: string, index: number) => (
                          <div key={index} className="flex items-center gap-2 text-sm">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span>{feature}</span>
                          </div>
                        ))}
                      </div>
                      {plan.trialDays && plan.trialDays > 0 && (
                        <Badge variant="outline" className="mt-4">
                          {plan.trialDays} يوم تجربة مجانية
                        </Badge>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      
      {/* User Edit Dialog */}
      <Dialog open={showUserDialog} onOpenChange={setShowUserDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تعديل المستخدم</DialogTitle>
            <DialogDescription>
              تعديل بيانات ودور المستخدم
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">الاسم</p>
                <p className="font-medium">{selectedUser.name || "غير محدد"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">رقم الجوال</p>
                <p className="font-medium" dir="ltr">{selectedUser.phone}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">الدور</p>
                <Select 
                  value={selectedUser.role} 
                  onValueChange={(value) => setSelectedUser({ ...selectedUser, role: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">عميل</SelectItem>
                    <SelectItem value="provider">مقدم خدمة</SelectItem>
                    <SelectItem value="admin">مسؤول</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUserDialog(false)}>
              إلغاء
            </Button>
            <Button 
              onClick={() => {
                if (selectedUser) {
                  updateUserRole.mutate({
                    userId: selectedUser.id,
                    role: selectedUser.role,
                  });
                }
              }}
              disabled={updateUserRole.isPending}
            >
              {updateUserRole.isPending ? "جاري الحفظ..." : "حفظ التغييرات"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Subscription Edit Dialog */}
      <Dialog open={showSubscriptionDialog} onOpenChange={setShowSubscriptionDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تعديل الاشتراك</DialogTitle>
            <DialogDescription>
              تعديل حالة الاشتراك
            </DialogDescription>
          </DialogHeader>
          {selectedSubscription && (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">المستخدم</p>
                <p className="font-medium">{selectedSubscription.user?.name || "غير محدد"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">الخطة</p>
                <p className="font-medium">{selectedSubscription.plan?.nameAr || "غير محدد"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">الحالة</p>
                <Select 
                  value={selectedSubscription.status} 
                  onValueChange={(value) => setSelectedSubscription({ ...selectedSubscription, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">نشط</SelectItem>
                    <SelectItem value="pending">قيد الانتظار</SelectItem>
                    <SelectItem value="expired">منتهي</SelectItem>
                    <SelectItem value="cancelled">ملغي</SelectItem>
                    <SelectItem value="trial">تجريبي</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSubscriptionDialog(false)}>
              إلغاء
            </Button>
            <Button 
              onClick={() => {
                if (selectedSubscription) {
                  updateSubscriptionStatus.mutate({
                    subscriptionId: selectedSubscription.id,
                    status: selectedSubscription.status,
                  });
                }
              }}
              disabled={updateSubscriptionStatus.isPending}
            >
              {updateSubscriptionStatus.isPending ? "جاري الحفظ..." : "حفظ التغييرات"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
