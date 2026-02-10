import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { 
  ArrowRight, Plus, Edit2, Trash2, Calendar, Clock, User, Phone, Mail, 
  Palette, Search, MoreVertical, CheckCircle, XCircle
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const DAYS_AR = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const COLORS = ["var(--nasaq-primary)", 'var(--nasaq-danger)', "var(--yellow-500)", "var(--green-500)", "var(--nasaq-primary)", "var(--red-500)", "var(--nasaq-primary-dark)", 'var(--color-success-alt)'];

interface Schedule {
  dayOfWeek: number;
  isWorking: boolean;
  startTime?: string;
  endTime?: string;
  breakStart?: string;
  breakEnd?: string;
}

interface ProviderForm {
  name: string;
  nameEn: string;
  description: string;
  phone: string;
  email: string;
  color: string;
  isActive: boolean;
  schedules: Schedule[];
}

const defaultSchedules: Schedule[] = [
  { dayOfWeek: 0, isWorking: false },
  { dayOfWeek: 1, isWorking: true, startTime: '09:00', endTime: '17:00' },
  { dayOfWeek: 2, isWorking: true, startTime: '09:00', endTime: '17:00' },
  { dayOfWeek: 3, isWorking: true, startTime: '09:00', endTime: '17:00' },
  { dayOfWeek: 4, isWorking: true, startTime: '09:00', endTime: '17:00' },
  { dayOfWeek: 5, isWorking: true, startTime: '09:00', endTime: '17:00' },
  { dayOfWeek: 6, isWorking: false },
];

export default function VendorProviders() {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<any>(null);
  const [formData, setFormData] = useState<ProviderForm>({
    name: '',
    nameEn: '',
    description: '',
    phone: '',
    email: '',
    color: "var(--nasaq-primary)",
    isActive: true,
    schedules: defaultSchedules,
  });

  const { data: providers, isLoading, refetch } = trpc.providers.list.useQuery({});
  const createMutation = trpc.providers.create.useMutation({
    onSuccess: () => {
      toast.success('تم إضافة مقدم الخدمة بنجاح');
      setIsAddDialogOpen(false);
      resetForm();
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء الإضافة');
    },
  });
  const updateMutation = trpc.providers.update.useMutation({
    onSuccess: () => {
      toast.success('تم تحديث مقدم الخدمة بنجاح');
      setIsEditDialogOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء التحديث');
    },
  });
  const deleteMutation = trpc.providers.delete.useMutation({
    onSuccess: () => {
      toast.success('تم حذف مقدم الخدمة بنجاح');
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء الحذف');
    },
  });
  const updateScheduleMutation = trpc.providers.updateSchedule.useMutation({
    onSuccess: () => {
      toast.success('تم تحديث جدول العمل بنجاح');
      setIsScheduleDialogOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء تحديث الجدول');
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      nameEn: '',
      description: '',
      phone: '',
      email: '',
      color: "var(--nasaq-primary)",
      isActive: true,
      schedules: defaultSchedules,
    });
  };

  const handleCreate = () => {
    if (!formData.name.trim()) {
      toast.error('اسم مقدم الخدمة مطلوب');
      return;
    }
    createMutation.mutate(formData);
  };

  const handleUpdate = () => {
    if (!selectedProvider) return;
    updateMutation.mutate({
      id: selectedProvider.id,
      ...formData,
    });
  };

  const handleDelete = (id: number) => {
    if (confirm('هل أنت متأكد من حذف مقدم الخدمة؟')) {
      deleteMutation.mutate({ id });
    }
  };

  const handleUpdateSchedule = () => {
    if (!selectedProvider) return;
    updateScheduleMutation.mutate({
      providerId: selectedProvider.id,
      schedules: formData.schedules,
    });
  };

  const openEditDialog = (provider: any) => {
    setSelectedProvider(provider);
    setFormData({
      name: provider.name || '',
      nameEn: provider.name_en || '',
      description: provider.description || '',
      phone: provider.phone || '',
      email: provider.email || '',
      color: provider.color || "var(--nasaq-primary)",
      isActive: provider.is_active ?? true,
      schedules: defaultSchedules,
    });
    setIsEditDialogOpen(true);
  };

  const openScheduleDialog = (provider: any) => {
    setSelectedProvider(provider);
    // TODO: جلب الجدول الفعلي من الـ API
    setFormData(prev => ({ ...prev, schedules: defaultSchedules }));
    setIsScheduleDialogOpen(true);
  };

  const updateScheduleDay = (dayIndex: number, field: keyof Schedule, value: any) => {
    setFormData(prev => ({
      ...prev,
      schedules: prev.schedules.map((s, i) => 
        i === dayIndex ? { ...s, [field]: value } : s
      ),
    }));
  };

  const filteredProviders = (providers as any[] || []).filter((p: any) =>
    p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.name_en?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getWorkingDays = (provider: any) => {
    // TODO: جلب أيام العمل الفعلية
    return 'الأحد - الخميس';
  };

  return (
    <div className="min-h-screen nasaq-bg-page" dir="rtl">
      {/* Header */}
      <div className="nasaq-bg-surface border-b sticky top-0 z-10">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={() => navigate('/vendor')}>
                <ArrowRight className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold">مقدمي الخدمة</h1>
                <p className="text-sm nasaq-text-sec">إدارة الموظفين والموارد</p>
              </div>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary">
                  <Plus className="h-4 w-4 ml-2" />
                  إضافة مقدم خدمة
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg" dir="rtl">
                <DialogHeader>
                  <DialogTitle>إضافة مقدم خدمة جديد</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>الاسم بالعربية *</Label>
                      <Input
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="مثال: أحمد"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>الاسم بالإنجليزية</Label>
                      <Input
                        value={formData.nameEn}
                        onChange={(e) => setFormData(prev => ({ ...prev, nameEn: e.target.value }))}
                        placeholder="Ahmed"
                        dir="ltr"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>الوصف</Label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="وصف مختصر لمقدم الخدمة..."
                      rows={2}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>رقم الجوال</Label>
                      <Input
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        placeholder="05xxxxxxxx"
                        dir="ltr"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>البريد الإلكتروني</Label>
                      <Input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        placeholder="email@example.com"
                        dir="ltr"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>اللون المميز</Label>
                    <div className="flex gap-2 flex-wrap">
                      {COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          className={`w-8 h-8 rounded-full border-2 transition-all ${
                            formData.color === color ? 'nasaq-border-dark scale-110' : 'border-transparent'
                          }`}
                          style={{ backgroundColor: color }}
                          onClick={() => setFormData(prev => ({ ...prev, color }))}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>نشط</Label>
                    <Switch
                      checked={formData.isActive}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    إلغاء
                  </Button>
                  <Button onClick={handleCreate} disabled={createMutation.isPending}>
                    {createMutation.isPending ? 'جاري الإضافة...' : 'إضافة'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="container py-4">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 nasaq-text-muted" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن مقدم خدمة..."
            className="pr-10"
          />
        </div>
      </div>

      {/* Providers List */}
      <div className="container pb-8">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
            <p className="mt-4 nasaq-text-sec">جاري التحميل...</p>
          </div>
        ) : filteredProviders.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <User className="h-12 w-12 mx-auto nasaq-text-muted mb-4" />
              <h3 className="text-lg font-medium nasaq-text-primary mb-2">لا يوجد مقدمي خدمة</h3>
              <p className="nasaq-text-sec mb-4">أضف مقدمي خدمة لإدارة الحجوزات بشكل أفضل</p>
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="h-4 w-4 ml-2" />
                إضافة مقدم خدمة
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredProviders.map((provider: any) => (
              <Card key={provider.id} className="relative overflow-hidden">
                <div 
                  className="absolute top-0 left-0 right-0 h-1"
                  style={{ backgroundColor: provider.color || "var(--nasaq-primary)" }}
                />
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                        style={{ backgroundColor: provider.color || "var(--nasaq-primary)" }}
                      >
                        {provider.name?.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-semibold">{provider.name}</h3>
                        {provider.name_en && (
                          <p className="text-sm nasaq-text-sec">{provider.name_en}</p>
                        )}
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEditDialog(provider)}>
                          <Edit2 className="h-4 w-4 ml-2" />
                          تعديل
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openScheduleDialog(provider)}>
                          <Calendar className="h-4 w-4 ml-2" />
                          جدول العمل
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-[var(--nasaq-primary)]"
                          onClick={() => handleDelete(provider.id)}
                        >
                          <Trash2 className="h-4 w-4 ml-2" />
                          حذف
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="mt-4 space-y-2 text-sm">
                    {provider.phone && (
                      <div className="flex items-center gap-2 nasaq-text-sec">
                        <Phone className="h-4 w-4" />
                        <span dir="ltr">{provider.phone}</span>
                      </div>
                    )}
                    {provider.email && (
                      <div className="flex items-center gap-2 nasaq-text-sec">
                        <Mail className="h-4 w-4" />
                        <span dir="ltr">{provider.email}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 nasaq-text-sec">
                      <Calendar className="h-4 w-4" />
                      <span>{getWorkingDays(provider)}</span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <Badge variant={provider.is_active ? "default" : "secondary"}>
                      {provider.is_active ? (
                        <><CheckCircle className="h-3 w-3 ml-1" /> نشط</>
                      ) : (
                        <><XCircle className="h-3 w-3 ml-1" /> غير نشط</>
                      )}
                    </Badge>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => openScheduleDialog(provider)}
                    >
                      <Clock className="h-4 w-4 ml-1" />
                      الجدول
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle>تعديل مقدم الخدمة</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>الاسم بالعربية *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>الاسم بالإنجليزية</Label>
                <Input
                  value={formData.nameEn}
                  onChange={(e) => setFormData(prev => ({ ...prev, nameEn: e.target.value }))}
                  dir="ltr"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>الوصف</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>رقم الجوال</Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label>البريد الإلكتروني</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  dir="ltr"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>اللون المميز</Label>
              <div className="flex gap-2 flex-wrap">
                {COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      formData.color === color ? 'nasaq-border-dark scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setFormData(prev => ({ ...prev, color }))}
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Label>نشط</Label>
              <Switch
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              إلغاء
            </Button>
            <Button onClick={handleUpdate} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'جاري الحفظ...' : 'حفظ'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Schedule Dialog */}
      <Dialog open={isScheduleDialogOpen} onOpenChange={setIsScheduleDialogOpen}>
        <DialogContent className="max-w-2xl" dir="rtl">
          <DialogHeader>
            <DialogTitle>جدول العمل - {selectedProvider?.name}</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <div className="space-y-3">
              {formData.schedules.map((schedule, index) => (
                <div 
                  key={index}
                  className={`flex items-center gap-4 p-3 rounded-lg border ${
                    schedule.isWorking ? 'bg-[var(--nasaq-primary)] border-[var(--nasaq-primary)]' : 'nasaq-bg-page nasaq-border-default'
                  }`}
                >
                  <div className="w-24">
                    <span className="font-medium">{DAYS_AR[schedule.dayOfWeek]}</span>
                  </div>
                  <Switch
                    checked={schedule.isWorking}
                    onCheckedChange={(checked) => updateScheduleDay(index, 'isWorking', checked)}
                  />
                  {schedule.isWorking && (
                    <>
                      <div className="flex items-center gap-2">
                        <Label className="text-sm">من</Label>
                        <Input
                          type="time"
                          value={schedule.startTime || '09:00'}
                          onChange={(e) => updateScheduleDay(index, 'startTime', e.target.value)}
                          className="w-28"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Label className="text-sm">إلى</Label>
                        <Input
                          type="time"
                          value={schedule.endTime || '17:00'}
                          onChange={(e) => updateScheduleDay(index, 'endTime', e.target.value)}
                          className="w-28"
                        />
                      </div>
                    </>
                  )}
                  {!schedule.isWorking && (
                    <span className="nasaq-text-sec text-sm">يوم إجازة</span>
                  )}
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsScheduleDialogOpen(false)}>
              إلغاء
            </Button>
            <Button onClick={handleUpdateSchedule} disabled={updateScheduleMutation.isPending}>
              {updateScheduleMutation.isPending ? 'جاري الحفظ...' : 'حفظ الجدول'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
