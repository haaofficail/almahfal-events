import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Plus,
  Edit2,
  Trash2,
  HelpCircle,
  DollarSign,
  Loader2,
  ChevronLeft,
  GripVertical,
  Type,
  Hash,
  Calendar,
  List,
  CheckSquare,
  MapPin,
  Image as ImageIcon,
  FileText,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// أنواع الحقول
const FIELD_TYPES = [
  { value: 'text', label: 'نص', icon: Type, description: 'إدخال نص حر' },
  { value: 'number', label: 'رقم', icon: Hash, description: 'إدخال رقمي' },
  { value: 'date', label: 'تاريخ', icon: Calendar, description: 'اختيار تاريخ' },
  { value: 'dropdown', label: 'قائمة منسدلة', icon: List, description: 'اختيار واحد من قائمة' },
  { value: 'multi_select', label: 'اختيار متعدد', icon: CheckSquare, description: 'اختيار عدة خيارات' },
  { value: 'location', label: 'موقع', icon: MapPin, description: 'تحديد موقع على الخريطة' },
  { value: 'image', label: 'صورة', icon: ImageIcon, description: 'رفع صورة' },
  { value: 'file', label: 'ملف', icon: FileText, description: 'رفع ملف' },
];

// نطاقات الحقول
const FIELD_SCOPES = [
  { value: 'booking', label: 'الحجز', description: 'يظهر عند إتمام الحجز' },
  { value: 'event', label: 'الفعالية', description: 'معلومات عن الفعالية' },
  { value: 'service', label: 'الخدمة', description: 'متطلبات الخدمة' },
];

interface FieldFormData {
  label: string;
  labelEn: string;
  fieldType: string;
  scope: string;
  placeholder: string;
  helperText: string;
  options: string[];
  allowedTypes: string;
  maxFileSize: number;
  isPriced: boolean;
  pricingType: 'flat' | 'per_unit';
  price: string;
  isRequired: boolean;
  isEnabled: boolean;
  minValue: string;
  maxValue: string;
  serviceId?: number;
}

const defaultFormData: FieldFormData = {
  label: '',
  labelEn: '',
  fieldType: 'text',
  scope: 'booking',
  placeholder: '',
  helperText: '',
  options: [],
  allowedTypes: '',
  maxFileSize: 5,
  isPriced: false,
  pricingType: 'flat',
  price: '0',
  isRequired: false,
  isEnabled: true,
  minValue: '',
  maxValue: '',
};

export default function VendorCustomFields() {
  const [, navigate] = useLocation();
  const { user, loading: authLoading } = useAuth();
  const [showDialog, setShowDialog] = useState(false);
  const [editingField, setEditingField] = useState<any>(null);
  const [formData, setFormData] = useState<FieldFormData>(defaultFormData);
  const [newOption, setNewOption] = useState('');
  const [selectedScope, setSelectedScope] = useState<string>('all');

  // جلب بيانات المنشأة
  const { data: myFacilities, isLoading: facilitiesLoading } = trpc.facilities.getMyFacilities.useQuery(undefined, {
    enabled: !!user && user.role === 'provider',
  });

  const facility = myFacilities?.owned?.[0];

  // جلب الخدمات
  const { data: services } = trpc.vendor.getServices.useQuery(undefined, {
    enabled: !!user && user.role === 'provider' && !!facility,
  });

  // جلب الأسئلة المخصصة
  const { data: customFields, isLoading: fieldsLoading, refetch: refetchFields } = trpc.customFields.getByFacility.useQuery(
    { facilityId: facility?.id || 0 },
    { enabled: !!facility }
  );

  // Mutations
  const createField = trpc.customFields.create.useMutation({
    onSuccess: () => {
      toast.success('تم إنشاء السؤال بنجاح');
      setShowDialog(false);
      setFormData(defaultFormData);
      refetchFields();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء إنشاء السؤال');
    },
  });

  const updateField = trpc.customFields.update.useMutation({
    onSuccess: () => {
      toast.success('تم تحديث السؤال بنجاح');
      setShowDialog(false);
      setEditingField(null);
      setFormData(defaultFormData);
      refetchFields();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء تحديث السؤال');
    },
  });

  const deleteField = trpc.customFields.delete.useMutation({
    onSuccess: () => {
      toast.success('تم حذف السؤال بنجاح');
      refetchFields();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء حذف السؤال');
    },
  });

  const handleOpenCreate = () => {
    setEditingField(null);
    setFormData(defaultFormData);
    setShowDialog(true);
  };

  const handleOpenEdit = (field: any) => {
    setEditingField(field);
    let parsedOptions: string[] = [];
    try {
      if (field.options) {
        parsedOptions = typeof field.options === 'string' ? JSON.parse(field.options) : field.options;
      }
    } catch {
      parsedOptions = [];
    }
    
    setFormData({
      label: field.label || '',
      labelEn: field.labelEn || '',
      fieldType: field.fieldType || 'text',
      scope: field.scope || 'booking',
      placeholder: field.placeholder || '',
      helperText: field.helperText || '',
      options: parsedOptions,
      allowedTypes: field.allowedTypes || '',
      maxFileSize: field.maxFileSize || 5,
      isPriced: field.isPriced || false,
      pricingType: field.pricingType || 'flat',
      price: field.price || '0',
      isRequired: field.isRequired || false,
      isEnabled: field.isEnabled ?? true,
      minValue: field.minValue || '',
      maxValue: field.maxValue || '',
      serviceId: field.serviceId,
    });
    setShowDialog(true);
  };

  const handleSubmit = () => {
    if (!formData.label.trim()) {
      toast.error('يرجى إدخال نص السؤال');
      return;
    }

    const data: any = {
      ...formData,
      facilityId: facility!.id,
      fieldType: formData.fieldType as any,
      scope: formData.scope as any,
      options: formData.options.length > 0 ? formData.options : undefined,
    };

    if (editingField) {
      updateField.mutate({
        id: editingField.id,
        ...data,
      });
    } else {
      createField.mutate(data);
    }
  };

  const handleDelete = (fieldId: number) => {
    if (confirm('هل أنت متأكد من حذف هذا السؤال؟')) {
      deleteField.mutate({ id: fieldId });
    }
  };

  const addOption = () => {
    if (newOption.trim() && !formData.options.includes(newOption.trim())) {
      setFormData({ ...formData, options: [...formData.options, newOption.trim()] });
      setNewOption('');
    }
  };

  const removeOption = (index: number) => {
    setFormData({
      ...formData,
      options: formData.options.filter((_, i) => i !== index),
    });
  };

  const getFieldTypeIcon = (type: string) => {
    const fieldType = FIELD_TYPES.find(f => f.value === type);
    return fieldType?.icon || Type;
  };

  const getFieldTypeLabel = (type: string) => {
    const fieldType = FIELD_TYPES.find(f => f.value === type);
    return fieldType?.label || type;
  };

  const getScopeLabel = (scope: string) => {
    const scopeObj = FIELD_SCOPES.find(s => s.value === scope);
    return scopeObj?.label || scope;
  };

  // تصفية الحقول
  const filteredFields = customFields?.filter((field: any) => {
    if (selectedScope === 'all') return true;
    return field.scope === selectedScope;
  });

  if (authLoading || facilitiesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg nasaq-gradient-primary">
            <Sparkles className="w-7 h-7 text-white" />
          </div>
          <p className="nasaq-text-sec font-medium">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'provider') {
    navigate('/vendor/login');
    return null;
  }

  if (!facility) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <AlertCircle className="w-16 h-14 text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold nasaq-text-primary mb-2">لا توجد منشأة</h2>
          <p className="nasaq-text-sec mb-4">يجب إنشاء منشأة أولاً لإدارة الأسئلة</p>
          <Button onClick={() => navigate('/vendor/dashboard')}>
            العودة للوحة التحكم
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 nasaq-bg-surface/80 backdrop-blur-xl border-b nasaq-border-subtle">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/vendor/dashboard')}
                className="w-10 h-10 rounded-xl nasaq-bg-light flex items-center justify-center hover:nasaq-nasaq-bg-light transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-xl font-bold nasaq-text-primary">الأسئلة المخصصة</h1>
                <p className="text-sm nasaq-text-sec">أسئلة إضافية لجمع معلومات من العملاء</p>
              </div>
            </div>
            <Button
              onClick={handleOpenCreate}
              className="nasaq-gradient-primary text-white rounded-xl"
            >
              <Plus className="w-4 h-4 ml-2" />
              سؤال جديد
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-4">
        {/* Filter by Scope */}
        <div className="nasaq-bg-surface rounded-2xl p-4 mb-6 shadow-sm border nasaq-border-subtle">
          <Label className="text-sm nasaq-text-sec mb-2 block">تصفية حسب النطاق</Label>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedScope === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedScope('all')}
              className={cn(
                "rounded-lg",
                selectedScope === 'all' && "nasaq-gradient-primary text-white"
              )}
            >
              الكل
            </Button>
            {FIELD_SCOPES.map((scope) => (
              <Button
                key={scope.value}
                variant={selectedScope === scope.value ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedScope(scope.value)}
                className={cn(
                  "rounded-lg",
                  selectedScope === scope.value && "nasaq-gradient-primary text-white"
                )}
              >
                {scope.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Fields List */}
        {fieldsLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[var(--nasaq-primary)]" />
          </div>
        ) : !filteredFields || filteredFields.length === 0 ? (
          <div className="nasaq-bg-surface rounded-2xl p-12 text-center shadow-sm border nasaq-border-subtle">
            <HelpCircle className="w-16 h-14 nasaq-text-muted mx-auto mb-4" />
            <h3 className="text-lg font-semibold nasaq-text-primary mb-2">لا توجد أسئلة</h3>
            <p className="nasaq-text-sec mb-6">أضف أسئلة مخصصة لجمع معلومات إضافية من العملاء</p>
            <Button onClick={handleOpenCreate} className="nasaq-gradient-primary text-white rounded-xl">
              <Plus className="w-4 h-4 ml-2" />
              إضافة سؤال
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredFields.map((field: any) => {
              const FieldIcon = getFieldTypeIcon(field.fieldType);
              return (
                <div
                  key={field.id}
                  className={cn(
                    "nasaq-bg-surface rounded-2xl p-5 shadow-sm border nasaq-border-subtle hover:shadow-md transition-all",
                    !field.isEnabled && "opacity-60"
                  )}
                >
                  <div className="flex items-start gap-4">
                    {/* Drag Handle */}
                    <div className="pt-2 cursor-grab">
                      <GripVertical className="w-5 h-5 nasaq-text-muted" />
                    </div>

                    {/* Icon */}
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center flex-shrink-0">
                      <FieldIcon className="w-6 h-6 text-[var(--nasaq-primary)]" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold nasaq-text-primary">{field.label}</h3>
                          {field.helperText && (
                            <p className="text-sm nasaq-text-sec mt-1">{field.helperText}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenEdit(field)}
                            className="h-9 w-9 rounded-lg"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(field.id)}
                            className="h-9 w-9 rounded-lg text-[var(--nasaq-primary)] hover:text-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      {/* Meta */}
                      <div className="flex flex-wrap items-center gap-3 mt-3">
                        <span className="px-2 py-0.5 nasaq-bg-light nasaq-text-sec text-xs rounded-full">
                          {getFieldTypeLabel(field.fieldType)}
                        </span>
                        
                        <span className="px-2 py-0.5 bg-[var(--nasaq-primary)] text-[color:var(--nasaq-primary-dark)] text-xs rounded-full">
                          {getScopeLabel(field.scope)}
                        </span>
                        
                        {field.isRequired && (
                          <span className="px-2 py-0.5 bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)] text-xs rounded-full">
                            إلزامي
                          </span>
                        )}
                        
                        {field.isPriced && (
                          <span className="px-2 py-0.5 bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)] text-xs rounded-full flex items-center gap-1">
                            <DollarSign className="w-3 h-3" />
                            {field.price} ر.س
                          </span>
                        )}
                        
                        <span className={cn(
                          "px-2 py-0.5 text-xs rounded-full",
                          field.isEnabled 
                            ? "bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]" 
                            : "nasaq-bg-light nasaq-text-sec"
                        )}>
                          {field.isEnabled ? 'مفعّل' : 'معطّل'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingField ? 'تعديل السؤال' : 'سؤال جديد'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Label */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>نص السؤال بالعربية *</Label>
                <Input
                  value={formData.label}
                  onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                  placeholder="مثال: ما هو عدد الضيوف؟"
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label>نص السؤال بالإنجليزية</Label>
                <Input
                  value={formData.labelEn}
                  onChange={(e) => setFormData({ ...formData, labelEn: e.target.value })}
                  placeholder="Number of guests?"
                  className="mt-1.5"
                />
              </div>
            </div>

            {/* Field Type */}
            <div>
              <Label>نوع الحقل *</Label>
              <Select
                value={formData.fieldType}
                onValueChange={(value) => setFormData({ ...formData, fieldType: value })}
              >
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FIELD_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center gap-2">
                        <type.icon className="w-4 h-4" />
                        <span>{type.label}</span>
                        <span className="text-xs nasaq-text-muted">- {type.description}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Scope */}
            <div>
              <Label>نطاق الظهور *</Label>
              <Select
                value={formData.scope}
                onValueChange={(value) => setFormData({ ...formData, scope: value })}
              >
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FIELD_SCOPES.map((scope) => (
                    <SelectItem key={scope.value} value={scope.value}>
                      <div>
                        <span>{scope.label}</span>
                        <span className="text-xs nasaq-text-muted mr-2">- {scope.description}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Options for dropdown/multi_select */}
            {(formData.fieldType === 'dropdown' || formData.fieldType === 'multi_select') && (
              <div>
                <Label>الخيارات</Label>
                <div className="mt-1.5 space-y-2">
                  <div className="flex gap-2">
                    <Input
                      value={newOption}
                      onChange={(e) => setNewOption(e.target.value)}
                      placeholder="أضف خياراً..."
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addOption())}
                    />
                    <Button type="button" onClick={addOption} variant="outline">
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  {formData.options.length > 0 && (
                    <div className="flex flex-wrap gap-2 p-3 nasaq-bg-page rounded-lg">
                      {formData.options.map((option, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 nasaq-bg-surface rounded-full text-sm flex items-center gap-2 border"
                        >
                          {option}
                          <button
                            type="button"
                            onClick={() => removeOption(index)}
                            className="nasaq-text-muted hover:text-[var(--nasaq-primary)]"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Placeholder & Helper */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>نص توضيحي (Placeholder)</Label>
                <Input
                  value={formData.placeholder}
                  onChange={(e) => setFormData({ ...formData, placeholder: e.target.value })}
                  placeholder="أدخل نصاً..."
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label>نص مساعد</Label>
                <Input
                  value={formData.helperText}
                  onChange={(e) => setFormData({ ...formData, helperText: e.target.value })}
                  placeholder="معلومات إضافية..."
                  className="mt-1.5"
                />
              </div>
            </div>

            {/* Min/Max for number type */}
            {formData.fieldType === 'number' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>الحد الأدنى</Label>
                  <Input
                    value={formData.minValue}
                    onChange={(e) => setFormData({ ...formData, minValue: e.target.value })}
                    placeholder="0"
                    className="mt-1.5"
                    type="number"
                  />
                </div>
                <div>
                  <Label>الحد الأقصى</Label>
                  <Input
                    value={formData.maxValue}
                    onChange={(e) => setFormData({ ...formData, maxValue: e.target.value })}
                    placeholder="100"
                    className="mt-1.5"
                    type="number"
                  />
                </div>
              </div>
            )}

            {/* File settings */}
            {(formData.fieldType === 'file' || formData.fieldType === 'image') && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>أنواع الملفات المسموحة</Label>
                  <Input
                    value={formData.allowedTypes}
                    onChange={(e) => setFormData({ ...formData, allowedTypes: e.target.value })}
                    placeholder="pdf,doc,docx"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label>الحد الأقصى للحجم (MB)</Label>
                  <Input
                    type="number"
                    value={formData.maxFileSize}
                    onChange={(e) => setFormData({ ...formData, maxFileSize: parseInt(e.target.value) || 5 })}
                    className="mt-1.5"
                    min="1"
                    max="50"
                  />
                </div>
              </div>
            )}

            {/* Pricing */}
            <div className="space-y-4 pt-2 border-t">
              <div className="flex items-center justify-between">
                <div>
                  <Label>تسعير إضافي</Label>
                  <p className="text-xs nasaq-text-sec">إضافة رسوم على هذا الحقل</p>
                </div>
                <Switch
                  checked={formData.isPriced}
                  onCheckedChange={(checked) => setFormData({ ...formData, isPriced: checked })}
                />
              </div>

              {formData.isPriced && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>السعر (ر.س)</Label>
                    <Input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="mt-1.5"
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div>
                    <Label>نوع التسعير</Label>
                    <Select
                      value={formData.pricingType}
                      onValueChange={(value: 'flat' | 'per_unit') => 
                        setFormData({ ...formData, pricingType: value })
                      }
                    >
                      <SelectTrigger className="mt-1.5">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="flat">سعر ثابت</SelectItem>
                        <SelectItem value="per_unit">لكل وحدة</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </div>

            {/* Toggles */}
            <div className="space-y-4 pt-2 border-t">
              <div className="flex items-center justify-between">
                <div>
                  <Label>إلزامي</Label>
                  <p className="text-xs nasaq-text-sec">يجب على العميل الإجابة</p>
                </div>
                <Switch
                  checked={formData.isRequired}
                  onCheckedChange={(checked) => setFormData({ ...formData, isRequired: checked })}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <Label>مفعّل</Label>
                  <p className="text-xs nasaq-text-sec">إظهار السؤال للعملاء</p>
                </div>
                <Switch
                  checked={formData.isEnabled}
                  onCheckedChange={(checked) => setFormData({ ...formData, isEnabled: checked })}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              إلغاء
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createField.isPending || updateField.isPending}
              className="nasaq-gradient-primary text-white"
            >
              {(createField.isPending || updateField.isPending) && (
                <Loader2 className="w-4 h-4 ml-2 animate-spin" />
              )}
              {editingField ? 'حفظ التغييرات' : 'إنشاء السؤال'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
