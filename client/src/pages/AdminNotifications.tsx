import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/contexts/ToastContext';
import { 
  Send, Bell, BarChart3, FileText, Users, 
  Mail, MessageCircle, Smartphone, MessageSquare 
} from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';

export default function AdminNotifications() {
  const { success, error } = useToast();
  const utils = trpc.useUtils();
  
  const { data: stats } = trpc.notifications.getStatistics.useQuery();
  const { data: logs = [] } = trpc.notifications.getNotificationLogs.useQuery({ limit: 50 });
  const { data: templates = [] } = trpc.notifications.getAllTemplates.useQuery();
  
  const sendNotification = trpc.notifications.sendCustomNotification.useMutation({
    onSuccess: (data) => {
      success('تم الإرسال', `تم إرسال الإشعار إلى ${data.sentTo} مستخدم`);
      utils.notifications.getStatistics.invalidate();
      utils.notifications.getNotificationLogs.invalidate();
      setFormData({
        title: '',
        message: '',
        type: 'custom',
        priority: 'medium',
        channels: [],
        actionUrl: '',
        imageUrl: '',
        userIds: [],
      });
    },
    onError: () => {
      error('خطأ', 'فشل إرسال الإشعار');
    },
  });

  const [formData, setFormData] = useState({
    title: '',
    message: '',
    type: 'custom' as any,
    priority: 'medium' as any,
    channels: [] as string[],
    actionUrl: '',
    imageUrl: '',
    userIds: [] as number[],
  });

  const handleChannelToggle = (channel: string) => {
    setFormData((prev) => ({
      ...prev,
      channels: prev.channels.includes(channel)
        ? prev.channels.filter((c) => c !== channel)
        : [...prev.channels, channel],
    }));
  };

  const handleSend = () => {
    if (!formData.title || !formData.message) {
      error('خطأ', 'يرجى ملء العنوان والرسالة');
      return;
    }
    if (formData.channels.length === 0) {
      error('خطأ', 'يرجى اختيار قناة واحدة على الأقل');
      return;
    }
    sendNotification.mutate(formData as any);
  };

  return (
    <div className="container max-w-7xl py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">إدارة الإشعارات</h1>
        <p className="text-muted-foreground">
          إرسال وإدارة الإشعارات للمستخدمين عبر قنوات متعددة
        </p>
      </div>

      <Tabs defaultValue="send" className="space-y-6">
        <TabsList className="grid w-full max-w-2xl grid-cols-3">
          <TabsTrigger value="send">
            <Send className="w-4 h-4 ml-2" />
            إرسال إشعار
          </TabsTrigger>
          <TabsTrigger value="stats">
            <BarChart3 className="w-4 h-4 ml-2" />
            الإحصائيات
          </TabsTrigger>
          <TabsTrigger value="logs">
            <FileText className="w-4 h-4 ml-2" />
            السجلات
          </TabsTrigger>
        </TabsList>

        {/* Send Notification Tab */}
        <TabsContent value="send">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>محتوى الإشعار</CardTitle>
                <CardDescription>أدخل تفاصيل الإشعار الذي تريد إرساله</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="title">العنوان *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="عنوان الإشعار"
                  />
                </div>

                <div>
                  <Label htmlFor="message">الرسالة *</Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="نص الإشعار"
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="type">النوع</Label>
                    <Select
                      value={formData.type}
                      onValueChange={(value) => setFormData({ ...formData, type: value as any })}
                    >
                      <SelectTrigger id="type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="custom">مخصص</SelectItem>
                        <SelectItem value="announcement">إعلان</SelectItem>
                        <SelectItem value="promotion">عرض ترويجي</SelectItem>
                        <SelectItem value="system">نظام</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="priority">الأولوية</Label>
                    <Select
                      value={formData.priority}
                      onValueChange={(value) => setFormData({ ...formData, priority: value as any })}
                    >
                      <SelectTrigger id="priority">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">منخفضة</SelectItem>
                        <SelectItem value="medium">متوسطة</SelectItem>
                        <SelectItem value="high">عالية</SelectItem>
                        <SelectItem value="urgent">عاجلة</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="actionUrl">رابط الإجراء (اختياري)</Label>
                  <Input
                    id="actionUrl"
                    value={formData.actionUrl}
                    onChange={(e) => setFormData({ ...formData, actionUrl: e.target.value })}
                    placeholder="https://example.com/action"
                  />
                </div>

                <div>
                  <Label htmlFor="imageUrl">رابط الصورة (اختياري)</Label>
                  <Input
                    id="imageUrl"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>قنوات الإرسال</CardTitle>
                <CardDescription>اختر القنوات التي تريد إرسال الإشعار عبرها</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <Checkbox
                      id="channel-in_app"
                      checked={formData.channels.includes('in_app')}
                      onCheckedChange={() => handleChannelToggle('in_app')}
                    />
                    <Bell className="w-5 h-5 text-primary" />
                    <div className="flex-1">
                      <Label htmlFor="channel-in_app" className="cursor-pointer">
                        داخل التطبيق
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        يظهر في أيقونة الجرس
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <Checkbox
                      id="channel-email"
                      checked={formData.channels.includes('email')}
                      onCheckedChange={() => handleChannelToggle('email')}
                    />
                    <Mail className="w-5 h-5 text-primary" />
                    <div className="flex-1">
                      <Label htmlFor="channel-email" className="cursor-pointer">
                        البريد الإلكتروني
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        يرسل إلى بريد المستخدم
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <Checkbox
                      id="channel-whatsapp"
                      checked={formData.channels.includes('whatsapp')}
                      onCheckedChange={() => handleChannelToggle('whatsapp')}
                    />
                    <MessageCircle className="w-5 h-5 text-primary" />
                    <div className="flex-1">
                      <Label htmlFor="channel-whatsapp" className="cursor-pointer">
                        الواتساب
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        يرسل عبر واتساب
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <Checkbox
                      id="channel-push"
                      checked={formData.channels.includes('push')}
                      onCheckedChange={() => handleChannelToggle('push')}
                    />
                    <Smartphone className="w-5 h-5 text-primary" />
                    <div className="flex-1">
                      <Label htmlFor="channel-push" className="cursor-pointer">
                        Push Notifications
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        إشعارات المتصفح
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <Checkbox
                      id="channel-sms"
                      checked={formData.channels.includes('sms')}
                      onCheckedChange={() => handleChannelToggle('sms')}
                    />
                    <MessageSquare className="w-5 h-5 text-primary" />
                    <div className="flex-1">
                      <Label htmlFor="channel-sms" className="cursor-pointer">
                        الرسائل النصية (SMS)
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        يرسل عبر SMS
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <Label htmlFor="recipients">المستلمون</Label>
                  <Select
                    value={formData.userIds.length === 0 ? 'all' : 'specific'}
                    onValueChange={(value) => {
                      if (value === 'all') {
                        setFormData({ ...formData, userIds: [] });
                      }
                    }}
                  >
                    <SelectTrigger id="recipients">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          جميع المستخدمين
                        </div>
                      </SelectItem>
                      <SelectItem value="specific">مستخدمون محددون</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-2">
                    {formData.userIds.length === 0
                      ? 'سيتم إرسال الإشعار لجميع المستخدمين'
                      : `سيتم إرسال الإشعار لـ ${formData.userIds.length} مستخدم`}
                  </p>
                </div>

                <Button
                  onClick={handleSend}
                  disabled={sendNotification.isPending}
                  className="w-full"
                  size="lg"
                >
                  <Send className="w-4 h-4 ml-2" />
                  {sendNotification.isPending ? 'جاري الإرسال...' : 'إرسال الإشعار'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Statistics Tab */}
        <TabsContent value="stats">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-muted-foreground">إجمالي الإشعارات</p>
                  <Bell className="w-5 h-5 text-primary" />
                </div>
                <p className="text-3xl font-bold">{stats?.total || 0}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-muted-foreground">مقروءة</p>
                  <Bell className="w-5 h-5 text-primary" />
                </div>
                <p className="text-3xl font-bold">{stats?.read || 0}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-muted-foreground">غير مقروءة</p>
                  <Bell className="w-5 h-5 text-secondary" />
                </div>
                <p className="text-3xl font-bold">{stats?.unread || 0}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-muted-foreground">معدل القراءة</p>
                  <BarChart3 className="w-5 h-5 text-primary" />
                </div>
                <p className="text-3xl font-bold">
                  {stats?.total ? Math.round((stats.read / stats.total) * 100) : 0}%
                </p>
              </CardContent>
            </Card>
          </div>

          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>حسب النوع</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {Object.entries(stats.byType || {}).map(([type, count]) => (
                      <div key={type} className="flex items-center justify-between p-2 border-b">
                        <span className="text-sm">{type}</span>
                        <span className="font-bold">{count as number}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>حسب القناة</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {Object.entries(stats.byChannel || {}).map(([channel, count]) => (
                      <div key={channel} className="flex items-center justify-between p-2 border-b">
                        <span className="text-sm">{channel}</span>
                        <span className="font-bold">{count as number}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* Logs Tab */}
        <TabsContent value="logs">
          <Card>
            <CardHeader>
              <CardTitle>سجل الإشعارات</CardTitle>
              <CardDescription>آخر 50 إشعار تم إرساله</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {logs.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">لا توجد سجلات بعد</p>
                ) : (
                  logs.map((log: any) => (
                    <div key={log.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium">{log.notificationId}</p>
                        <p className="text-sm text-muted-foreground">
                          {log.channel} • {new Date(log.createdAt).toLocaleString('ar-SA')}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          log.status === 'sent'
                            ? 'bg-primary/10 text-primary'
                            : log.status === 'failed'
                            ? 'bg-destructive/10 text-destructive'
                            : 'bg-secondary/10 text-secondary'
                        }`}
                      >
                        {log.status === 'sent' ? 'تم الإرسال' : log.status === 'failed' ? 'فشل' : 'قيد الإرسال'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
