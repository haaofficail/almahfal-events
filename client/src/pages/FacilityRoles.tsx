import { useState } from "react";
import { Link, useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowLeft, Shield, Plus, Trash2, Edit, Loader2, Check } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

export default function FacilityRoles() {
  const params = useParams();
  const facilityId = parseInt(params.id || "0");
  const { showToast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newRole, setNewRole] = useState({
    name: "",
    description: "",
    permissionCodes: [] as string[],
  });

  // Get facility details
  const { data: facility } = trpc.facilities.getById.useQuery({ facilityId });
  
  // Get roles
  const { data: roles, isLoading, refetch } = trpc.facilities.getRoles.useQuery({ facilityId });
  
  // Get all permissions
  const { data: permissionsData } = trpc.facilities.getAllPermissions.useQuery();

  const createRole = trpc.facilities.createRole.useMutation({
    onSuccess: () => {
      showToast({ title: "تم إنشاء الدور بنجاح", type: "success" });
      setIsAddDialogOpen(false);
      setNewRole({ name: "", description: "", permissionCodes: [] });
      refetch();
    },
    onError: (error) => {
      showToast({ title: "حدث خطأ: " + error.message, type: "error" });
    },
  });

  const deleteRole = trpc.facilities.deleteRole.useMutation({
    onSuccess: () => {
      showToast({ title: "تم حذف الدور بنجاح", type: "success" });
      refetch();
    },
    onError: (error) => {
      showToast({ title: "حدث خطأ: " + error.message, type: "error" });
    },
  });

  const handleCreateRole = () => {
    if (!newRole.name) {
      showToast({ title: "يرجى إدخال اسم الدور", type: "error" });
      return;
    }
    createRole.mutate({
      facilityId,
      name: newRole.name,
      description: newRole.description,
      permissionCodes: newRole.permissionCodes,
    });
  };

  const handleDeleteRole = (roleId: number) => {
    if (confirm("هل أنت متأكد من حذف هذا الدور؟")) {
      deleteRole.mutate({ roleId });
    }
  };

  const togglePermission = (code: string) => {
    setNewRole(prev => ({
      ...prev,
      permissionCodes: prev.permissionCodes.includes(code)
        ? prev.permissionCodes.filter(c => c !== code)
        : [...prev.permissionCodes, code],
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-[#7F011A] text-white py-4">
        <div className="container">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/souq/facilities/dashboard">
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold">إدارة الأدوار والصلاحيات</h1>
                <p className="text-white/80">{facility?.name}</p>
              </div>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-white text-[#7F011A] hover:bg-white/90">
                  <Plus className="h-4 w-4 ml-2" />
                  إنشاء دور جديد
                </Button>
              </DialogTrigger>
              <DialogContent dir="rtl" className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>إنشاء دور جديد</DialogTitle>
                  <DialogDescription>
                    أنشئ دوراً بأي اسم وحدد الصلاحيات المناسبة
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>اسم الدور *</Label>
                    <Input
                      value={newRole.name}
                      onChange={(e) => setNewRole({ ...newRole, name: e.target.value })}
                      placeholder="مثال: مدير المبيعات، محاسب، مشرف..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>وصف الدور</Label>
                    <Textarea
                      value={newRole.description}
                      onChange={(e) => setNewRole({ ...newRole, description: e.target.value })}
                      placeholder="وصف مختصر لمهام هذا الدور..."
                      rows={2}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>الصلاحيات</Label>
                    <div className="border rounded-lg p-4 bg-gray-50">
                      <Accordion type="multiple" className="w-full">
                        {permissionsData?.categories && Object.entries(permissionsData.categories).map(([code, category]: [string, any]) => (
                          <AccordionItem key={code} value={code}>
                            <AccordionTrigger className="text-sm font-medium">
                              {category.nameAr}
                            </AccordionTrigger>
                            <AccordionContent>
                              <div className="space-y-2 pr-4">
                                {permissionsData?.permissions
                                  .filter((p: any) => p.category === code)
                                  .map((permission: any) => (
                                    <div key={permission.code} className="flex items-center gap-2">
                                      <Checkbox
                                        id={permission.code}
                                        checked={newRole.permissionCodes.includes(permission.code)}
                                        onCheckedChange={() => togglePermission(permission.code)}
                                      />
                                      <label
                                        htmlFor={permission.code}
                                        className="text-sm cursor-pointer"
                                      >
                                        {permission.nameAr}
                                      </label>
                                    </div>
                                  ))}
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </div>
                    <p className="text-sm text-gray-500">
                      تم اختيار {newRole.permissionCodes.length} صلاحية
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={handleCreateRole}
                    className="flex-1 bg-[#7F011A] hover:bg-[#5a0112]"
                    disabled={createRole.isPending}
                  >
                    {createRole.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "إنشاء الدور"
                    )}
                  </Button>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    إلغاء
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <main className="container py-5">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              الأدوار المتاحة
            </CardTitle>
            <CardDescription>
              أنشئ أدواراً مخصصة بأي اسم وحدد الصلاحيات لكل دور
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-5">
                <Loader2 className="h-8 w-8 animate-spin text-[#7F011A]" />
              </div>
            ) : roles?.length === 0 ? (
              <div className="text-center py-5">
                <Shield className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">لا توجد أدوار حالياً</p>
                <p className="text-sm text-gray-500">ابدأ بإنشاء أدوار لتعيينها للموظفين</p>
              </div>
            ) : (
              <div className="space-y-4">
                {roles?.map((role: any) => (
                  <div
                    key={role.id}
                    className="border rounded-lg p-4 hover:border-[#7F011A]/30 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{role.name}</h3>
                        {role.description && (
                          <p className="text-gray-600 text-sm mt-1">{role.description}</p>
                        )}
                        <div className="flex flex-wrap gap-2 mt-3">
                          {role.permissions?.slice(0, 5).map((perm: any) => (
                            <span
                              key={perm.id}
                              className="bg-[#7F011A]/10 text-[#7F011A] text-xs px-2 py-1 rounded"
                            >
                              {perm.name}
                            </span>
                          ))}
                          {role.permissions?.length > 5 && (
                            <span className="text-gray-500 text-xs px-2 py-1">
                              +{role.permissions.length - 5} صلاحية أخرى
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => handleDeleteRole(role.id)}
                          disabled={role.isDefault}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
