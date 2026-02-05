import { useState } from "react";
import { Link, useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Users, Plus, Trash2, Edit, Loader2 } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

export default function FacilityEmployees() {
  const params = useParams();
  const facilityId = parseInt(params.id || "0");
  const { showToast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newEmployee, setNewEmployee] = useState({
    email: "",
    roleId: 0,
  });

  // Get facility details
  const { data: facility } = trpc.facilities.getById.useQuery({ facilityId });
  
  // Get employees
  const { data: employees, isLoading, refetch } = trpc.facilities.getEmployees.useQuery({ facilityId });
  
  // Get roles for dropdown
  const { data: roles } = trpc.facilities.getRoles.useQuery({ facilityId });

  const addEmployee = trpc.facilities.addEmployee.useMutation({
    onSuccess: () => {
      showToast({ title: "تمت إضافة الموظف بنجاح", type: "success" });
      setIsAddDialogOpen(false);
      setNewEmployee({ email: "", roleId: 0 });
      refetch();
    },
    onError: (error) => {
      showToast({ title: "حدث خطأ: " + error.message, type: "error" });
    },
  });

  const removeEmployee = trpc.facilities.removeEmployee.useMutation({
    onSuccess: () => {
      showToast({ title: "تم حذف الموظف بنجاح", type: "success" });
      refetch();
    },
    onError: (error) => {
      showToast({ title: "حدث خطأ: " + error.message, type: "error" });
    },
  });

  const handleAddEmployee = () => {
    if (!newEmployee.email || !newEmployee.roleId) {
      showToast({ title: "يرجى ملء جميع الحقول", type: "error" });
      return;
    }
    // Note: Need to find user by email first, for now using placeholder
    showToast({ title: "هذه الميزة قيد التطوير - يجب البحث عن المستخدم بالبريد أولاً", type: "info" });
  };

  const handleRemoveEmployee = (employeeId: number) => {
    if (confirm("هل أنت متأكد من حذف هذا الموظف؟")) {
      removeEmployee.mutate({ employeeId });
    }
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
                <h1 className="text-xl font-bold">إدارة الموظفين</h1>
                <p className="text-white/80">{facility?.name}</p>
              </div>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-white text-[#7F011A] hover:bg-white/90">
                  <Plus className="h-4 w-4 ml-2" />
                  إضافة موظف
                </Button>
              </DialogTrigger>
              <DialogContent dir="rtl">
                <DialogHeader>
                  <DialogTitle>إضافة موظف جديد</DialogTitle>
                  <DialogDescription>
                    أدخل بريد الموظف واختر دوره في المنشأة
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>البريد الإلكتروني للموظف</Label>
                    <Input
                      type="email"
                      value={newEmployee.email}
                      onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
                      placeholder="employee@example.com"
                      dir="ltr"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>الدور</Label>
                    <Select
                      value={newEmployee.roleId.toString()}
                      onValueChange={(value) => setNewEmployee({ ...newEmployee, roleId: parseInt(value) })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="اختر الدور" />
                      </SelectTrigger>
                      <SelectContent>
                        {roles?.map((role: any) => (
                          <SelectItem key={role.id} value={role.id.toString()}>
                            {role.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-gray-500">
                      لا يوجد أدوار؟{" "}
                      <Link href={`/facility/${facilityId}/roles`} className="text-[#7F011A] underline">
                        أنشئ دوراً جديداً
                      </Link>
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={handleAddEmployee}
                    className="flex-1 bg-[#7F011A] hover:bg-[#5a0112]"
                    disabled={addEmployee.isPending}
                  >
                    {addEmployee.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "إضافة"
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
              <Users className="h-5 w-5" />
              قائمة الموظفين
            </CardTitle>
            <CardDescription>
              إدارة موظفي المنشأة وصلاحياتهم
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-5">
                <Loader2 className="h-8 w-8 animate-spin text-[#7F011A]" />
              </div>
            ) : employees?.length === 0 ? (
              <div className="text-center py-5">
                <Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">لا يوجد موظفين حالياً</p>
                <p className="text-sm text-gray-500">ابدأ بإضافة موظفين لمنشأتك</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">الاسم</TableHead>
                    <TableHead className="text-right">البريد الإلكتروني</TableHead>
                    <TableHead className="text-right">الدور</TableHead>
                    <TableHead className="text-right">تاريخ الإضافة</TableHead>
                    <TableHead className="text-right">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employees?.map((employee: any) => (
                    <TableRow key={employee.id}>
                      <TableCell>{employee.user?.name || "—"}</TableCell>
                      <TableCell dir="ltr" className="text-left">{employee.user?.email}</TableCell>
                      <TableCell>{employee.role?.name || "بدون دور"}</TableCell>
                      <TableCell>{new Date(employee.createdAt).toLocaleDateString("ar-SA")}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleRemoveEmployee(employee.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
