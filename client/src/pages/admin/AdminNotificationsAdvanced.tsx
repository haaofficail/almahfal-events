/**
 * صفحة الإشعارات والتواصل المتقدمة
 * Advanced Notifications & Communication Page
 */

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Bell, Send, Mail, MessageSquare, Users, Building2,
  Plus, Edit, Trash2, Eye, Clock, CheckCircle,
  Search, Filter, RefreshCw, ChevronLeft, ChevronRight,
  Megaphone, FileText, Calendar
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// مكون بطاقة الإشعار
function NotificationCard({ notification, onView, onDelete }: {
  notification: any;
  onView: () => void;
  onDelete: () => void;
}) {
  const typeColors: Record<string, string> = {
    system: "bg-blue-100 text-blue-700",
    marketing: "bg-purple-100 text-purple-700",
    alert: "bg-red-100 text-red-700",
    info: "bg-green-100 text-green-700",
  };

  const typeLabels: Record<string, string> = {
    system: "نظام",
    marketing: "تسويقي",
    alert: "تنبيه",
    info: "معلومات",
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              notification.type === 'alert' ? 'bg-red-100' : 'bg-primary/10'
            }`}>
              <Bell className={`h-5 w-5 ${notification.type === 'alert' ? 'text-red-600' : 'text-primary'}`} />
            </div>
            <div>
              <h4 className="font-semibold line-clamp-1">{notification.title}</h4>
              <p className="text-sm text-muted-foreground">
                {new Date(notification.created_at).toLocaleDateString('ar-SA')}
              </p>
            </div>
          </div>
          <Badge className={typeColors[notification.type] || typeColors.info}>
            {typeLabels[notification.type] || notification.type}
          </Badge>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {notification.content}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Users className="h-3 w-3" />
            <span>{notification.recipients_count || 0} مستلم</span>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={onView}>
              <Eye className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="text-red-600" onClick={onDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// مكون بطاقة القالب
function TemplateCard({ template, onEdit, onDelete }: {
  template: any;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
              <FileText className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <h4 className="font-semibold">{template.name}</h4>
              <p className="text-sm text-muted-foreground">{template.type}</p>
            </div>
          </div>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {template.subject}
        </p>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex-1" onClick={onEdit}>
            <Edit className="h-4 w-4 ml-1" />
            تعديل
          </Button>
          <Button variant="ghost" size="sm" className="text-red-600" onClick={onDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// نافذة إرسال إشعار جماعي
function SendNotificationDialog({ open, onClose, onSend }: {
  open: boolean;
  onClose: () => void;
  onSend: (data: any) => void;
}) {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    type: 'info',
    targetType: 'all',
    targetIds: [] as string[],
    channels: ['push'] as string[],
  });

  const handleSubmit = () => {
    onSend(formData);
    setFormData({
      title: '',
      content: '',
      type: 'info',
      targetType: 'all',
      targetIds: [],
      channels: ['push'],
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>إرسال إشعار جماعي</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>عنوان الإشعار</Label>
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="أدخل عنوان الإشعار"
            />
          </div>

          <div className="space-y-2">
            <Label>محتوى الإشعار</Label>
            <Textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="أدخل محتوى الإشعار"
              rows={4}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>نوع الإشعار</Label>
              <Select 
                value={formData.type}
                onValueChange={(v) => setFormData({ ...formData, type: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="info">معلومات</SelectItem>
                  <SelectItem value="marketing">تسويقي</SelectItem>
                  <SelectItem value="system">نظام</SelectItem>
                  <SelectItem value="alert">تنبيه</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>المستهدفون</Label>
              <Select 
                value={formData.targetType}
                onValueChange={(v) => setFormData({ ...formData, targetType: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">الجميع</SelectItem>
                  <SelectItem value="users">المستخدمين فقط</SelectItem>
                  <SelectItem value="vendors">الموردين فقط</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>قنوات الإرسال</Label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <Checkbox
                  checked={formData.channels.includes('push')}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setFormData({ ...formData, channels: [...formData.channels, 'push'] });
                    } else {
                      setFormData({ ...formData, channels: formData.channels.filter(c => c !== 'push') });
                    }
                  }}
                />
                <span>إشعار فوري</span>
              </label>
              <label className="flex items-center gap-2">
                <Checkbox
                  checked={formData.channels.includes('email')}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setFormData({ ...formData, channels: [...formData.channels, 'email'] });
                    } else {
                      setFormData({ ...formData, channels: formData.channels.filter(c => c !== 'email') });
                    }
                  }}
                />
                <span>بريد إلكتروني</span>
              </label>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>إلغاء</Button>
          <Button 
            onClick={handleSubmit}
            disabled={!formData.title.trim() || !formData.content.trim()}
          >
            <Send className="h-4 w-4 ml-2" />
            إرسال
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// نافذة إنشاء/تعديل قالب
function TemplateDialog({ template, open, onClose, onSave }: {
  template?: any;
  open: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
}) {
  const [formData, setFormData] = useState({
    name: template?.name || '',
    type: template?.type || 'email',
    subject: template?.subject || '',
    body: template?.body || '',
  });

  const handleSubmit = () => {
    onSave(formData);
    setFormData({ name: '', type: 'email', subject: '', body: '' });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{template ? 'تعديل القالب' : 'إنشاء قالب جديد'}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>اسم القالب</Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="مثال: ترحيب بمستخدم جديد"
            />
          </div>

          <div className="space-y-2">
            <Label>نوع القالب</Label>
            <Select 
              value={formData.type}
              onValueChange={(v) => setFormData({ ...formData, type: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="email">بريد إلكتروني</SelectItem>
                <SelectItem value="sms">رسالة نصية</SelectItem>
                <SelectItem value="push">إشعار فوري</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>العنوان</Label>
            <Input
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              placeholder="عنوان الرسالة"
            />
          </div>

          <div className="space-y-2">
            <Label>المحتوى</Label>
            <Textarea
              value={formData.body}
              onChange={(e) => setFormData({ ...formData, body: e.target.value })}
              placeholder="محتوى الرسالة... يمكنك استخدام {{name}} للمتغيرات"
              rows={6}
            />
            <p className="text-xs text-muted-foreground">
              المتغيرات المتاحة: {'{{name}}'}, {'{{email}}'}, {'{{date}}'}, {'{{amount}}'}
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>إلغاء</Button>
          <Button 
            onClick={handleSubmit}
            disabled={!formData.name.trim() || !formData.subject.trim()}
          >
            {template ? 'حفظ التغييرات' : 'إنشاء القالب'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminNotificationsAdvanced() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("notifications");
  const [page, setPage] = useState(1);
  const [showSendDialog, setShowSendDialog] = useState(false);
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);

  // جلب البيانات
  const { data: notificationsData, refetch: refetchNotifications } = trpc.adminNotifications.listBulkNotifications.useQuery({
    page,
    limit: 12,
  });

  const { data: templatesData, refetch: refetchTemplates } = trpc.adminNotifications.listTemplates.useQuery();

  const { data: stats } = trpc.adminNotifications.getStats.useQuery();

  // Mutations
  const sendNotificationMutation = trpc.adminNotifications.sendBulkNotification.useMutation({
    onSuccess: () => {
      toast({ title: "تم إرسال الإشعار بنجاح" });
      refetchNotifications();
      setShowSendDialog(false);
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const deleteNotificationMutation = trpc.adminNotifications.cancelScheduledNotification.useMutation({
    onSuccess: () => {
      toast({ title: "تم حذف الإشعار" });
      refetchNotifications();
    },
    onError: (error: any) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const createTemplateMutation = trpc.adminNotifications.createTemplate.useMutation({
    onSuccess: () => {
      toast({ title: "تم إنشاء القالب بنجاح" });
      refetchTemplates();
      setShowTemplateDialog(false);
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const updateTemplateMutation = trpc.adminNotifications.updateTemplate.useMutation({
    onSuccess: () => {
      toast({ title: "تم تحديث القالب بنجاح" });
      refetchTemplates();
      setShowTemplateDialog(false);
      setSelectedTemplate(null);
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  const deleteTemplateMutation = trpc.adminNotifications.deleteTemplate.useMutation({
    onSuccess: () => {
      toast({ title: "تم حذف القالب" });
      refetchTemplates();
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    }
  });

  return (
    <div className="min-h-screen bg-gray-50/50 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">الإشعارات والتواصل</h1>
          <p className="text-muted-foreground">إدارة الإشعارات والرسائل الجماعية</p>
        </div>
        <Button onClick={() => setShowSendDialog(true)}>
          <Megaphone className="h-4 w-4 ml-2" />
          إرسال إشعار جماعي
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">إجمالي الإشعارات</p>
                <p className="text-2xl font-bold">{stats?.notifications || 0}</p>
              </div>
              <Bell className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">إشعارات اليوم</p>
                <p className="text-2xl font-bold">{stats?.bulk || 0}</p>
              </div>
              <Calendar className="h-8 w-8 text-blue-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">القوالب</p>
                <p className="text-2xl font-bold">{stats?.templates || 0}</p>
              </div>
              <FileText className="h-8 w-8 text-purple-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">معدل القراءة</p>
                <p className="text-2xl font-bold">85%</p>
              </div>
              <Eye className="h-8 w-8 text-green-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="notifications">
            <Bell className="h-4 w-4 ml-2" />
            الإشعارات
          </TabsTrigger>
          <TabsTrigger value="templates">
            <FileText className="h-4 w-4 ml-2" />
            القوالب
          </TabsTrigger>
        </TabsList>

        {/* Notifications Tab */}
        <TabsContent value="notifications">
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex gap-4">
                <Button variant="outline" onClick={() => refetchNotifications()}>
                  <RefreshCw className="h-4 w-4 ml-2" />
                  تحديث
                </Button>
              </div>
            </CardContent>
          </Card>

          {notificationsData?.notifications && notificationsData.notifications.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                {notificationsData.notifications.map((notification: any) => (
                  <NotificationCard
                    key={notification.id}
                    notification={notification}
                    onView={() => {}}
                    onDelete={() => deleteNotificationMutation.mutate({ id: notification.id })}
                  />
                ))}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  عرض {((page - 1) * 12) + 1} - {Math.min(page * 12, notificationsData.pagination?.total || 0)} من {notificationsData.pagination?.total || 0}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => setPage(p => p - 1)}
                  >
                    <ChevronRight className="h-4 w-4" />
                    السابق
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= (notificationsData.pagination?.totalPages || 1)}
                    onClick={() => setPage(p => p + 1)}
                  >
                    التالي
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <Bell className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">لا توجد إشعارات</h3>
                <p className="text-muted-foreground mb-4">لم يتم إرسال أي إشعارات بعد</p>
                <Button onClick={() => setShowSendDialog(true)}>
                  <Megaphone className="h-4 w-4 ml-2" />
                  إرسال إشعار جديد
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates">
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => refetchTemplates()}>
                  <RefreshCw className="h-4 w-4 ml-2" />
                  تحديث
                </Button>
                <Button onClick={() => {
                  setSelectedTemplate(null);
                  setShowTemplateDialog(true);
                }}>
                  <Plus className="h-4 w-4 ml-2" />
                  إنشاء قالب جديد
                </Button>
              </div>
            </CardContent>
          </Card>

          {templatesData?.templates && templatesData.templates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templatesData.templates.map((template: any) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  onEdit={() => {
                    setSelectedTemplate(template);
                    setShowTemplateDialog(true);
                  }}
                  onDelete={() => deleteTemplateMutation.mutate({ id: template.id })}
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">لا توجد قوالب</h3>
                <p className="text-muted-foreground mb-4">لم يتم إنشاء أي قوالب بعد</p>
                <Button onClick={() => {
                  setSelectedTemplate(null);
                  setShowTemplateDialog(true);
                }}>
                  <Plus className="h-4 w-4 ml-2" />
                  إنشاء قالب جديد
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Send Notification Dialog */}
      <SendNotificationDialog
        open={showSendDialog}
        onClose={() => setShowSendDialog(false)}
        onSend={(data) => sendNotificationMutation.mutate(data)}
      />

      {/* Template Dialog */}
      <TemplateDialog
        template={selectedTemplate}
        open={showTemplateDialog}
        onClose={() => {
          setShowTemplateDialog(false);
          setSelectedTemplate(null);
        }}
        onSave={(data) => {
          if (selectedTemplate) {
            updateTemplateMutation.mutate({ id: selectedTemplate.id, ...data });
          } else {
            createTemplateMutation.mutate(data);
          }
        }}
      />
    </div>
  );
}
