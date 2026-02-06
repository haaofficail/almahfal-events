import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Users, Shield, User, ArrowRight, AlertCircle, Eye, Search, UserCheck, UserX } from "lucide-react";
import { useState } from "react";
import { Link, Redirect } from "wouter";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export default function AdminUsers() {
  const { user, loading } = useAuth();
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: usersData, refetch } = trpc.admin.listUsers.useQuery({ page: 1, limit: 100 });
  const users = usersData?.users || [];
  
  const updateUserRole = trpc.admin.updateUser.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث صلاحيات المستخدم بنجاح");
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "فشل في تحديث صلاحيات المستخدم");
    },
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return <Redirect to="/" />;
  }

  const handleRoleChange = (userId: number, newRole: string) => {
    if (userId === user.id) {
      toast.error("لا يمكنك تغيير صلاحياتك الخاصة");
      return;
    }
    
    if (confirm(`هل أنت متأكد من تغيير صلاحيات هذا المستخدم إلى "${newRole === 'admin' ? 'مسؤول' : 'مستخدم عادي'}"؟`)) {
      updateUserRole.mutate({
        id: userId,
        role: newRole as 'admin' | 'user',
      });
    }
  };

  const filteredUsers = users?.filter((u: any) => {
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    const matchesSearch = !searchQuery || 
      u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRole && matchesSearch;
  });

  // Calculate stats
  const stats = {
    total: users?.length || 0,
    admins: users?.filter((u: any) => u.role === 'admin').length || 0,
    users: users?.filter((u: any) => u.role === 'user').length || 0,
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">إدارة المستخدمين</h1>
                <p className="text-sm text-muted-foreground">عرض وإدارة حسابات المستخدمين</p>
              </div>
            </div>
            <Link href="/admin">
              <Button variant="ghost" className="gap-2">
                <ArrowRight className="w-4 h-4" />
                العودة للوحة الإدارة
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => setRoleFilter("all")}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-1">إجمالي المستخدمين</p>
              <p className="text-2xl font-bold text-foreground">{stats.total}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => setRoleFilter("admin")}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-purple-600" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-1">المسؤولون</p>
              <p className="text-2xl font-bold text-foreground">{stats.admins}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={() => setRoleFilter("user")}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-1">المستخدمون</p>
              <p className="text-2xl font-bold text-foreground">{stats.users}</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="البحث في المستخدمين..." 
              className="pr-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="تصفية حسب الصلاحية" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع المستخدمين</SelectItem>
              <SelectItem value="user">مستخدمون عاديون</SelectItem>
              <SelectItem value="admin">مسؤولون</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Users List */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">قائمة المستخدمين</CardTitle>
            <CardDescription>عرض {filteredUsers?.length || 0} مستخدم</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredUsers && filteredUsers.length > 0 ? (
              <div className="space-y-4">
                {filteredUsers.map((u: any) => (
                  <div 
                    key={u.id} 
                    className="flex items-center justify-between p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        u.role === 'admin' ? 'bg-purple-100' : 'bg-blue-100'
                      }`}>
                        {u.role === 'admin' ? (
                          <Shield className="w-6 h-6 text-purple-600" />
                        ) : (
                          <User className="w-6 h-6 text-blue-600" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-foreground">{u.name || 'مستخدم'}</span>
                          {u.id === user.id && (
                            <Badge variant="outline" className="text-xs">أنت</Badge>
                          )}
                          <Badge className={u.role === 'admin' ? 'bg-purple-100 text-purple-800 hover:bg-purple-100' : 'bg-blue-100 text-blue-800 hover:bg-blue-100'}>
                            {u.role === 'admin' ? 'مسؤول' : 'مستخدم'}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{u.email}</p>
                        <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                          <span>طريقة الدخول: {u.loginMethod || 'غير محدد'}</span>
                          <span>آخر دخول: {new Date(u.lastSignedIn).toLocaleDateString('ar-SA')}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link href={`/admin/customer/${u.id}`}>
                        <Button variant="outline" size="sm" className="gap-1">
                          <Eye className="w-4 h-4" />
                          عرض
                        </Button>
                      </Link>
                      {u.id !== user.id && (
                        <Select
                          value={u.role}
                          onValueChange={(newRole) => handleRoleChange(u.id, newRole)}
                          disabled={updateUserRole.isPending}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="user">مستخدم</SelectItem>
                            <SelectItem value="admin">مسؤول</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-2xl bg-muted mx-auto mb-4 flex items-center justify-center">
                  <AlertCircle className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground">
                  {roleFilter === "all" && !searchQuery 
                    ? "لا يوجد مستخدمون حالياً" 
                    : "لا توجد نتائج مطابقة للبحث"}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
