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
import { trpc } from "@/lib/trpc";
import { Users, Shield, User, ArrowRight, AlertCircle, Eye } from "lucide-react";
import { useState } from "react";
import { Link, Redirect } from "wouter";
import { toast } from "sonner";

export default function AdminUsers() {
  const { user, loading } = useAuth();
  const [roleFilter, setRoleFilter] = useState<string>("all");
  
  const { data: users, refetch } = trpc.admin.getAllUsers.useQuery();
  
  const updateUserRole = trpc.admin.updateUserRole.useMutation({
    onSuccess: () => {
      toast.success("تم تحديث صلاحيات المستخدم بنجاح");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل في تحديث صلاحيات المستخدم");
    },
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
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
        userId,
        role: newRole as 'admin' | 'user',
      });
    }
  };

  const filteredUsers = users?.filter((u: any) => {
    if (roleFilter === "all") return true;
    return u.role === roleFilter;
  });

  const getRoleBadgeClass = (role: string) => {
    return role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800';
  };

  const getRoleText = (role: string) => {
    return role === 'admin' ? 'مسؤول' : 'مستخدم';
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-saudi">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8" />
              <div>
                <h1 className="text-2xl font-bold">إدارة المستخدمين</h1>
                <p className="text-sm opacity-90">عرض وإدارة حسابات المستخدمين</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/admin">
                <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10">
                  <ArrowRight className="w-4 h-4 ml-2" />
                  العودة للوحة الإدارة
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* الفلترة */}
        <div className="mb-6 flex items-center gap-4">
          <label className="text-sm font-medium">تصفية حسب الصلاحية:</label>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع المستخدمين</SelectItem>
              <SelectItem value="user">مستخدمون عاديون</SelectItem>
              <SelectItem value="admin">مسؤولون</SelectItem>
            </SelectContent>
          </Select>
          <div className="mr-auto text-sm text-muted-foreground">
            عدد المستخدمين: {filteredUsers?.length || 0}
          </div>
        </div>

        {/* قائمة المستخدمين */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredUsers && filteredUsers.length > 0 ? (
            filteredUsers.map((u: any) => (
              <Card key={u.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        {u.role === 'admin' ? (
                          <Shield className="w-6 h-6 text-primary" />
                        ) : (
                          <User className="w-6 h-6 text-primary" />
                        )}
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-lg">{u.name || 'مستخدم'}</CardTitle>
                        <CardDescription>
                          <div className="mt-2 space-y-1">
                            <p className="text-sm">{u.email}</p>
                            <p className="text-sm text-muted-foreground">
                              طريقة الدخول: {u.loginMethod || 'غير محدد'}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              آخر دخول: {new Date(u.lastSignedIn).toLocaleDateString('ar-SA')}
                            </p>
                          </div>
                        </CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className={`px-3 py-1 rounded-full text-sm ${getRoleBadgeClass(u.role)}`}>
                      {getRoleText(u.role)}
                    </span>
                    <div className="flex items-center gap-2">
                      <Link href={`/admin/customer/${u.id}`}>
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 ml-1" />
                          عرض الملف
                        </Button>
                      </Link>
                      {u.id !== user.id && (
                        <Select
                          value={u.role}
                          onValueChange={(newRole) => handleRoleChange(u.id, newRole)}
                          disabled={updateUserRole.isPending}
                        >
                          <SelectTrigger className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="user">مستخدم عادي</SelectItem>
                            <SelectItem value="admin">مسؤول</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                      {u.id === user.id && (
                        <span className="text-sm text-muted-foreground">(أنت)</span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="col-span-2">
              <CardContent className="text-center py-12">
                <AlertCircle className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">
                  {roleFilter === "all" ? "لا يوجد مستخدمون حالياً" : `لا يوجد ${getRoleText(roleFilter)}ون`}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
