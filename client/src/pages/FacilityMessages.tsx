import { useState } from "react";
import { Link, useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowLeft, MessageSquare, Plus, Trash2, Edit, Loader2, Copy, Info } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

// المتغيرات المتاحة للاستخدام في القوالب
const AVAILABLE_VARIABLES = [
  { code: "{{customer_name}}", label: "اسم العميل", description: "اسم العميل الكامل" },
  { code: "{{task_name}}", label: "اسم المهمة", description: "اسم المهمة أو الخدمة" },
  { code: "{{delivery_date}}", label: "تاريخ التسليم", description: "تاريخ التسليم المحدد" },
  { code: "{{invoice_number}}", label: "رقم الفاتورة", description: "رقم الفاتورة" },
  { code: "{{total_amount}}", label: "المبلغ الإجمالي", description: "المبلغ الإجمالي للفاتورة" },
  { code: "{{facility_name}}", label: "اسم المنشأة", description: "اسم منشأتك" },
  { code: "{{facility_phone}}", label: "رقم المنشأة", description: "رقم هاتف المنشأة" },
  { code: "{{booking_date}}", label: "تاريخ الحجز", description: "تاريخ الحجز" },
  { code: "{{booking_time}}", label: "وقت الحجز", description: "وقت الحجز" },
];

const TEMPLATE_TYPES = [
  { value: "booking_confirmation", label: "تأكيد الحجز" },
  { value: "booking_reminder", label: "تذكير بالحجز" },
  { value: "payment_confirmation", label: "تأكيد الدفع" },
  { value: "task_assignment", label: "تعيين مهمة" },
  { value: "task_reminder", label: "تذكير بالمهمة" },
  { value: "invoice_sent", label: "إرسال فاتورة" },
  { value: "custom", label: "مخصص" },
];

const RECIPIENT_TYPES = [
  { value: "customer", label: "العميل", description: "يتضمن صورة الفاتورة" },
  { value: "external_vendor", label: "جهة خارجية", description: "بدون صورة الفاتورة" },
];

export default function FacilityMessages() {
  const params = useParams();
  const facilityId = parseInt(params.id || "0");
  const { showToast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newTemplate, setNewTemplate] = useState({
    name: "",
    type: "",
    recipientType: "customer",
    subject: "",
    content: "",
    whatsappContent: "",
  });

  // Get facility details
  const { data: facility } = trpc.facilities.getById.useQuery({ facilityId });

  // Placeholder templates
  const templates = [
    {
      id: 1,
      name: "تأكيد الحجز للعميل",
      type: "booking_confirmation",
      recipientType: "customer",
      subject: "تأكيد حجزك في {{facility_name}}",
      content: "مرحباً {{customer_name}}،\n\nتم تأكيد حجزك بنجاح.\n\nتفاصيل الحجز:\n- الخدمة: {{task_name}}\n- التاريخ: {{booking_date}}\n- الوقت: {{booking_time}}\n- رقم الفاتورة: {{invoice_number}}\n- المبلغ: {{total_amount}} ر.س\n\nشكراً لاختيارك {{facility_name}}!",
      isDefault: true,
    },
    {
      id: 2,
      name: "إشعار للجهة الخارجية",
      type: "task_assignment",
      recipientType: "external_vendor",
      subject: "طلب جديد - {{task_name}}",
      content: "السلام عليكم،\n\nيوجد طلب جديد:\n- اسم الطلب: {{task_name}}\n- تاريخ التسليم: {{delivery_date}}\n- رقم الفاتورة: {{invoice_number}}\n\nيرجى التواصل للتأكيد.",
      isDefault: true,
    },
  ];

  const isLoading = false;

  const insertVariable = (variable: string) => {
    setNewTemplate({
      ...newTemplate,
      content: newTemplate.content + variable,
    });
  };

  const handleCreateTemplate = () => {
    if (!newTemplate.name || !newTemplate.type || !newTemplate.content) {
      showToast({ title: "يرجى ملء جميع الحقول المطلوبة", type: "error" });
      return;
    }
    showToast({ title: "تم إنشاء القالب بنجاح", type: "success" });
    setIsAddDialogOpen(false);
    setNewTemplate({
      name: "",
      type: "",
      recipientType: "customer",
      subject: "",
      content: "",
      whatsappContent: "",
    });
  };

  const getTypeBadge = (type: string) => {
    const typeInfo = TEMPLATE_TYPES.find(t => t.value === type);
    return <Badge variant="outline">{typeInfo?.label || type}</Badge>;
  };

  const getRecipientBadge = (recipientType: string) => {
    if (recipientType === "customer") {
      return <Badge className="bg-green-100 text-green-700">العميل</Badge>;
    }
    return <Badge className="bg-blue-100 text-blue-700">جهة خارجية</Badge>;
  };

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-[#7F011A] text-white py-6">
        <div className="container">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href={`/facility/${facilityId}/dashboard`}>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">قوالب الرسائل</h1>
                <p className="text-white/80">{facility?.name}</p>
              </div>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-white text-[#7F011A] hover:bg-white/90">
                  <Plus className="h-4 w-4 ml-2" />
                  إنشاء قالب جديد
                </Button>
              </DialogTrigger>
              <DialogContent dir="rtl" className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>إنشاء قالب رسالة</DialogTitle>
                  <DialogDescription>
                    أنشئ قالب رسالة مخصص مع متغيرات ديناميكية
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>اسم القالب *</Label>
                      <Input
                        value={newTemplate.name}
                        onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                        placeholder="مثال: تأكيد الحجز"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>نوع القالب *</Label>
                      <Select
                        value={newTemplate.type}
                        onValueChange={(value) => setNewTemplate({ ...newTemplate, type: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="اختر النوع..." />
                        </SelectTrigger>
                        <SelectContent>
                          {TEMPLATE_TYPES.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>نوع المستلم *</Label>
                    <div className="grid grid-cols-2 gap-4">
                      {RECIPIENT_TYPES.map((type) => (
                        <div
                          key={type.value}
                          className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                            newTemplate.recipientType === type.value
                              ? "border-[#7F011A] bg-[#7F011A]/5"
                              : "hover:border-gray-400"
                          }`}
                          onClick={() => setNewTemplate({ ...newTemplate, recipientType: type.value })}
                        >
                          <div className="font-medium">{type.label}</div>
                          <div className="text-sm text-gray-500">{type.description}</div>
                        </div>
                      ))}
                    </div>
                    {newTemplate.recipientType === "external_vendor" && (
                      <div className="flex items-center gap-2 p-3 bg-yellow-50 rounded-lg text-yellow-800 text-sm">
                        <Info className="h-4 w-4" />
                        <span>ملاحظة: رسائل الجهات الخارجية لا تتضمن صور الفواتير أبداً</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>عنوان الرسالة (للبريد الإلكتروني)</Label>
                    <Input
                      value={newTemplate.subject}
                      onChange={(e) => setNewTemplate({ ...newTemplate, subject: e.target.value })}
                      placeholder="مثال: تأكيد حجزك في {{facility_name}}"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>محتوى الرسالة *</Label>
                      <span className="text-sm text-gray-500">استخدم المتغيرات أدناه</span>
                    </div>
                    <Textarea
                      value={newTemplate.content}
                      onChange={(e) => setNewTemplate({ ...newTemplate, content: e.target.value })}
                      placeholder="اكتب محتوى الرسالة هنا..."
                      rows={6}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>المتغيرات المتاحة</Label>
                    <div className="flex flex-wrap gap-2 p-3 bg-gray-50 rounded-lg">
                      {AVAILABLE_VARIABLES.map((variable) => (
                        <Button
                          key={variable.code}
                          type="button"
                          variant="outline"
                          size="sm"
                          className="text-xs"
                          onClick={() => insertVariable(variable.code)}
                          title={variable.description}
                        >
                          <Copy className="h-3 w-3 ml-1" />
                          {variable.label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>محتوى رسالة الواتساب (اختياري)</Label>
                    <Textarea
                      value={newTemplate.whatsappContent}
                      onChange={(e) => setNewTemplate({ ...newTemplate, whatsappContent: e.target.value })}
                      placeholder="اكتب نسخة مختصرة للواتساب..."
                      rows={3}
                    />
                    <p className="text-sm text-gray-500">
                      إذا تركت هذا الحقل فارغاً، سيتم استخدام المحتوى الأساسي
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={handleCreateTemplate}
                    className="flex-1 bg-[#7F011A] hover:bg-[#5a0112]"
                  >
                    إنشاء القالب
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

      <main className="container py-8">
        {/* Important Notice */}
        <Card className="mb-6 border-yellow-200 bg-yellow-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div>
                <h3 className="font-semibold text-yellow-800">قواعد مهمة للرسائل</h3>
                <ul className="text-sm text-yellow-700 mt-1 space-y-1">
                  <li>• رسائل العملاء: تتضمن اسم المهمة + التاريخ + رقم الفاتورة + صورة الفاتورة</li>
                  <li>• رسائل الجهات الخارجية: تتضمن اسم الطلب + تاريخ التسليم + رقم الفاتورة فقط (بدون صورة الفاتورة)</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              قوالب الرسائل
            </CardTitle>
            <CardDescription>
              قوالب الرسائل المخصصة للتواصل مع العملاء والجهات الخارجية
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-[#7F011A]" />
              </div>
            ) : templates.length === 0 ? (
              <div className="text-center py-8">
                <MessageSquare className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">لا توجد قوالب رسائل</p>
                <p className="text-sm text-gray-500">ابدأ بإنشاء قالب رسالة مخصص</p>
              </div>
            ) : (
              <div className="space-y-4">
                {templates.map((template) => (
                  <div
                    key={template.id}
                    className="border rounded-lg p-4 hover:border-[#7F011A]/30 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold">{template.name}</h3>
                          {getTypeBadge(template.type)}
                          {getRecipientBadge(template.recipientType)}
                          {template.isDefault && (
                            <Badge variant="secondary">افتراضي</Badge>
                          )}
                        </div>
                        {template.subject && (
                          <p className="text-sm text-gray-600 mb-2">
                            العنوان: {template.subject}
                          </p>
                        )}
                        <p className="text-sm text-gray-500 line-clamp-2 whitespace-pre-line">
                          {template.content}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon">
                          <Edit className="h-4 w-4" />
                        </Button>
                        {!template.isDefault && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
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
