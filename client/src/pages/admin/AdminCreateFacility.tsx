/**
 * صفحة إنشاء منشأة جديدة - Wizard احترافي من 5 خطوات
 * Professional Facility Creation Wizard
 */

import React, { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { 
  ArrowRight,
  ArrowLeft,
  Save,
  Building2, 
  MapPin,
  Image as ImageIcon,
  Settings,
  DollarSign,
  Check,
  Loader2,
  Upload,
  X
} from "lucide-react";
import { MapView } from "@/components/Map";

// أنواع الخطوات
type Step = 1 | 2 | 3 | 4 | 5;

// بيانات المنشأة
interface FacilityData {
  // الخطوة 1: معلومات أساسية
  name: string;
  nameEn: string;
  description: string;
  shortDescription: string;
  categoryId: number | null | undefined;
  
  // الخطوة 2: الموقع
  address: string;
  city: string;
  region: string;
  latitude: string;
  longitude: string;
  
  // الخطوة 3: الصور
  logo: string;
  coverImage: string;
  gallery: string[]; // مصفوفة روابط الصور
  
  // الخطوة 4: المرافق والتواصل
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  instagram: string;
  twitter: string;
  
  // الخطوة 5: إعدادات إضافية
  commercialRegister: string;
  taxNumber: string;
  workingHours: string; // JSON
}

export default function AdminCreateFacility() {
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // بيانات المنشأة
  const [facilityData, setFacilityData] = useState<FacilityData>({
    name: "",
    nameEn: "",
    description: "",
    shortDescription: "",
    categoryId: null,
    address: "",
    city: "",
    region: "",
    latitude: "",
    longitude: "",
    logo: "",
    coverImage: "",
    gallery: [],
    phone: "",
    whatsapp: "",
    email: "",
    website: "",
    instagram: "",
    twitter: "",
    commercialRegister: "",
    taxNumber: "",
    workingHours: JSON.stringify({
      saturday: { open: "09:00", close: "22:00", closed: false },
      sunday: { open: "09:00", close: "22:00", closed: false },
      monday: { open: "09:00", close: "22:00", closed: false },
      tuesday: { open: "09:00", close: "22:00", closed: false },
      wednesday: { open: "09:00", close: "22:00", closed: false },
      thursday: { open: "09:00", close: "22:00", closed: false },
      friday: { open: "16:00", close: "23:00", closed: false },
    }),
  });
  
  // جلب التصنيفات
  const { data: categories } = trpc.categories.getAll.useQuery();
  
  // رفع صورة
  const uploadImage = trpc.upload.uploadImage.useMutation();
  
  // إنشاء منشأة
  const createFacility = trpc.facilities.create.useMutation({
    onSuccess: () => {
      toast.success("تم إنشاء المنشأة بنجاح");
      navigate("/admin/facilities");
    },
    onError: (error) => {
      toast.error(error.message || "فشل في إنشاء المنشأة");
      setIsSubmitting(false);
    },
  });
  
  // تحديث حقل
  const updateField = (field: keyof FacilityData, value: any) => {
    setFacilityData(prev => ({ ...prev, [field]: value }));
  };
  
  // التحقق من الخطوة الحالية
  const validateStep = (step: Step): boolean => {
    switch (step) {
      case 1:
        if (!facilityData.name.trim()) {
          toast.error("يرجى إدخال اسم المنشأة");
          return false;
        }
        if (!facilityData.description.trim()) {
          toast.error("يرجى إدخال وصف المنشأة");
          return false;
        }
        if (!facilityData.categoryId) {
          toast.error("يرجى اختيار تصنيف المنشأة");
          return false;
        }
        return true;
        
      case 2:
        if (!facilityData.address.trim()) {
          toast.error("يرجى إدخال العنوان");
          return false;
        }
        if (!facilityData.city.trim()) {
          toast.error("يرجى إدخال المدينة");
          return false;
        }
        if (!facilityData.latitude || !facilityData.longitude) {
          toast.error("يرجى تحديد الموقع على الخريطة");
          return false;
        }
        return true;
        
      case 3:
        if (!facilityData.logo) {
          toast.error("يرجى رفع شعار المنشأة");
          return false;
        }
        if (!facilityData.coverImage) {
          toast.error("يرجى رفع صورة الغلاف");
          return false;
        }
        return true;
        
      case 4:
        if (!facilityData.phone.trim()) {
          toast.error("يرجى إدخال رقم الهاتف");
          return false;
        }
        return true;
        
      case 5:
        return true;
        
      default:
        return true;
    }
  };
  
  // الانتقال للخطوة التالية
  const nextStep = () => {
    if (validateStep(currentStep)) {
      if (currentStep < 5) {
        setCurrentStep((currentStep + 1) as Step);
      }
    }
  };
  
  // الرجوع للخطوة السابقة
  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((currentStep - 1) as Step);
    }
  };
  
  // رفع صورة واحدة
  const handleImageUpload = async (file: File, field: 'logo' | 'coverImage') => {
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64 = reader.result as string;
        const result = await uploadImage.mutateAsync({ 
          image: base64,
          folder: 'facilities'
        });
        updateField(field, result.url);
        toast.success("تم رفع الصورة بنجاح");
      };
    } catch (error) {
      toast.error("فشل في رفع الصورة");
    }
  };
  
  // رفع صور المعرض
  const handleGalleryUpload = async (files: FileList) => {
    const uploadPromises = Array.from(files).map(file => {
      return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async () => {
          try {
            const base64 = reader.result as string;
            const result = await uploadImage.mutateAsync({ 
              image: base64,
              folder: 'facilities/gallery'
            });
            resolve(result.url);
          } catch (error) {
            reject(error);
          }
        };
        reader.onerror = reject;
      });
    });
    
    try {
      const urls = await Promise.all(uploadPromises);
      updateField('gallery', [...facilityData.gallery, ...urls]);
      toast.success(`تم رفع ${urls.length} صورة بنجاح`);
    } catch (error) {
      toast.error("فشل في رفع بعض الصور");
    }
  };
  
  // حذف صورة من المعرض
  const removeGalleryImage = (index: number) => {
    const newGallery = facilityData.gallery.filter((_, i) => i !== index);
    updateField('gallery', newGallery);
  };
  
  // اختيار موقع من الخريطة
  const handleMapClick = (lat: number, lng: number) => {
    updateField('latitude', lat.toString());
    updateField('longitude', lng.toString());
    toast.success("تم تحديد الموقع");
  };
  
  // إرسال البيانات
  const handleSubmit = async () => {
    if (!validateStep(5)) return;
    
    setIsSubmitting(true);
    try {
      await createFacility.mutateAsync({
        ...facilityData,
        categoryId: facilityData.categoryId ?? undefined,
        gallery: JSON.stringify(facilityData.gallery),
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // عناوين الخطوات
  const stepTitles = {
    1: "معلومات أساسية",
    2: "الموقع والعنوان",
    3: "الصور والمعرض",
    4: "التواصل والمرافق",
    5: "إعدادات إضافية",
  };
  
  // أيقونات الخطوات
  const stepIcons = {
    1: Building2,
    2: MapPin,
    3: ImageIcon,
    4: Settings,
    5: DollarSign,
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">إنشاء منشأة جديدة</h1>
          <p className="text-gray-600">أكمل الخطوات التالية لإضافة منشأة جديدة للنظام</p>
        </div>
        
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {([1, 2, 3, 4, 5] as Step[]).map((step) => {
              const Icon = stepIcons[step];
              const isActive = step === currentStep;
              const isCompleted = step < currentStep;
              
              return (
                <div key={step} className="flex items-center flex-1">
                  <div className="flex flex-col items-center flex-1">
                    <div className={`
                      w-12 h-12 rounded-full flex items-center justify-center transition-all
                      ${isActive ? 'bg-[#8B1538] text-white scale-110 shadow-lg' : ''}
                      ${isCompleted ? 'bg-green-500 text-white' : ''}
                      ${!isActive && !isCompleted ? 'bg-gray-200 text-gray-400' : ''}
                    `}>
                      {isCompleted ? <Check className="w-6 h-6" /> : <Icon className="w-6 h-6" />}
                    </div>
                    <span className={`
                      text-xs mt-2 text-center
                      ${isActive ? 'text-[#8B1538] font-bold' : ''}
                      ${isCompleted ? 'text-green-600' : ''}
                      ${!isActive && !isCompleted ? 'text-gray-400' : ''}
                    `}>
                      {stepTitles[step]}
                    </span>
                  </div>
                  {step < 5 && (
                    <div className={`
                      h-1 flex-1 mx-2 transition-all
                      ${step < currentStep ? 'bg-green-500' : 'bg-gray-200'}
                    `} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
        
        {/* Content Card */}
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {React.createElement(stepIcons[currentStep], { className: "w-6 h-6 text-[#8B1538]" })}
              {stepTitles[currentStep]}
            </CardTitle>
            <CardDescription>
              الخطوة {currentStep} من 5
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Step 1: Basic Info */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">اسم المنشأة (بالعربية) *</Label>
                  <Input
                    id="name"
                    value={facilityData.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    placeholder="مثال: قاعة الفخامة للمناسبات"
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="nameEn">اسم المنشأة (بالإنجليزية)</Label>
                  <Input
                    id="nameEn"
                    value={facilityData.nameEn}
                    onChange={(e) => updateField('nameEn', e.target.value)}
                    placeholder="Example: Luxury Events Hall"
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="categoryId">التصنيف *</Label>
                  <Select
                    value={facilityData.categoryId?.toString() || ""}
                    onValueChange={(value) => updateField('categoryId', parseInt(value))}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="اختر تصنيف المنشأة" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((cat: any) => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>
                          {cat.nameAr}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="shortDescription">وصف مختصر</Label>
                  <Input
                    id="shortDescription"
                    value={facilityData.shortDescription}
                    onChange={(e) => updateField('shortDescription', e.target.value)}
                    placeholder="وصف قصير يظهر في البطاقة (300 حرف)"
                    maxLength={300}
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="description">الوصف الكامل *</Label>
                  <Textarea
                    id="description"
                    value={facilityData.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="اكتب وصفاً تفصيلياً عن المنشأة، المرافق، الخدمات المتوفرة..."
                    rows={6}
                    className="mt-1"
                  />
                </div>
              </div>
            )}
            
            {/* Step 2: Location */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">المدينة *</Label>
                    <Input
                      id="city"
                      value={facilityData.city}
                      onChange={(e) => updateField('city', e.target.value)}
                      placeholder="مثال: الرياض"
                      className="mt-1"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="region">المنطقة</Label>
                    <Input
                      id="region"
                      value={facilityData.region}
                      onChange={(e) => updateField('region', e.target.value)}
                      placeholder="مثال: حي النرجس"
                      className="mt-1"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="address">العنوان الكامل *</Label>
                  <Textarea
                    id="address"
                    value={facilityData.address}
                    onChange={(e) => updateField('address', e.target.value)}
                    placeholder="اكتب العنوان الكامل للمنشأة"
                    rows={3}
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label>تحديد الموقع على الخريطة *</Label>
                  <div className="mt-2 h-96 rounded-lg overflow-hidden border">
                    <MapView
                      onMapReady={(map) => {
                        // تعيين موقع افتراضي (الرياض)
                        const defaultCenter = { lat: 24.7136, lng: 46.6753 };
                        map.setCenter(defaultCenter);
                        map.setZoom(12);
                        
                        // إضافة marker عند النقر
                        let marker: any | null = null;
                        
                        map.addListener('click', (e: google.maps.MapMouseEvent) => {
                          if (e.latLng) {
                            const lat = e.latLng.lat();
                            const lng = e.latLng.lng();
                            
                            // حذف marker القديم
                            if (marker) marker.setMap(null);
                            
                            // إضافة marker جديد
                            marker = new (window as any).google.maps.Marker({
                              position: { lat, lng },
                              map: map,
                              title: "موقع المنشأة",
                            });
                            
                            handleMapClick(lat, lng);
                          }
                        });
                        
                        // إذا كان هناك موقع محفوظ، عرضه
                        if (facilityData.latitude && facilityData.longitude) {
                          const savedPos = {
                            lat: parseFloat(facilityData.latitude),
                            lng: parseFloat(facilityData.longitude),
                          };
                          marker = new (window as any).google.maps.Marker({
                            position: savedPos,
                            map: map,
                            title: "موقع المنشأة",
                          });
                          map.setCenter(savedPos);
                        }
                      }}
                    />
                  </div>
                  {facilityData.latitude && facilityData.longitude && (
                    <p className="text-sm text-green-600 mt-2">
                      ✓ تم تحديد الموقع: {parseFloat(facilityData.latitude).toFixed(6)}, {parseFloat(facilityData.longitude).toFixed(6)}
                    </p>
                  )}
                </div>
              </div>
            )}
            
            {/* Step 3: Images */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div>
                  <Label>شعار المنشأة (Logo) *</Label>
                  <div className="mt-2">
                    {facilityData.logo ? (
                      <div className="relative inline-block">
                        <img 
                          src={facilityData.logo} 
                          alt="Logo" 
                          className="w-32 h-32 object-cover rounded-lg border"
                        />
                        <button
                          onClick={() => updateField('logo', '')}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                        <Upload className="w-8 h-8 text-gray-400 mb-2" />
                        <span className="text-sm text-gray-500">اضغط لرفع الشعار</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleImageUpload(file, 'logo');
                          }}
                        />
                      </label>
                    )}
                  </div>
                </div>
                
                <div>
                  <Label>صورة الغلاف (Cover Image) *</Label>
                  <div className="mt-2">
                    {facilityData.coverImage ? (
                      <div className="relative inline-block w-full">
                        <img 
                          src={facilityData.coverImage} 
                          alt="Cover" 
                          className="w-full h-48 object-cover rounded-lg border"
                        />
                        <button
                          onClick={() => updateField('coverImage', '')}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                        <Upload className="w-8 h-8 text-gray-400 mb-2" />
                        <span className="text-sm text-gray-500">اضغط لرفع صورة الغلاف</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleImageUpload(file, 'coverImage');
                          }}
                        />
                      </label>
                    )}
                  </div>
                </div>
                
                <div>
                  <Label>معرض الصور (Gallery)</Label>
                  <p className="text-sm text-gray-500 mb-2">يمكنك رفع عدة صور في نفس الوقت</p>
                  
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 mb-4">
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <span className="text-sm text-gray-500">اضغط لرفع صور المعرض</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        const files = e.target.files;
                        if (files && files.length > 0) handleGalleryUpload(files);
                      }}
                    />
                  </label>
                  
                  {facilityData.gallery.length > 0 && (
                    <div className="grid grid-cols-3 gap-4">
                      {facilityData.gallery.map((url, index) => (
                        <div key={index} className="relative">
                          <img 
                            src={url} 
                            alt={`Gallery ${index + 1}`} 
                            className="w-full h-32 object-cover rounded-lg border"
                          />
                          <button
                            onClick={() => removeGalleryImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Step 4: Contact & Facilities */}
            {currentStep === 4 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">رقم الهاتف *</Label>
                    <Input
                      id="phone"
                      value={facilityData.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="05xxxxxxxx"
                      className="mt-1"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="whatsapp">رقم الواتساب</Label>
                    <Input
                      id="whatsapp"
                      value={facilityData.whatsapp}
                      onChange={(e) => updateField('whatsapp', e.target.value)}
                      placeholder="05xxxxxxxx"
                      className="mt-1"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="email">البريد الإلكتروني</Label>
                  <Input
                    id="email"
                    type="email"
                    value={facilityData.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="info@facility.com"
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="website">الموقع الإلكتروني</Label>
                  <Input
                    id="website"
                    value={facilityData.website}
                    onChange={(e) => updateField('website', e.target.value)}
                    placeholder="https://facility.com"
                    className="mt-1"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="instagram">حساب انستغرام</Label>
                    <Input
                      id="instagram"
                      value={facilityData.instagram}
                      onChange={(e) => updateField('instagram', e.target.value)}
                      placeholder="@facility"
                      className="mt-1"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="twitter">حساب تويتر</Label>
                    <Input
                      id="twitter"
                      value={facilityData.twitter}
                      onChange={(e) => updateField('twitter', e.target.value)}
                      placeholder="@facility"
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
            )}
            
            {/* Step 5: Additional Settings */}
            {currentStep === 5 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="commercialRegister">السجل التجاري</Label>
                    <Input
                      id="commercialRegister"
                      value={facilityData.commercialRegister}
                      onChange={(e) => updateField('commercialRegister', e.target.value)}
                      placeholder="1234567890"
                      className="mt-1"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="taxNumber">الرقم الضريبي</Label>
                    <Input
                      id="taxNumber"
                      value={facilityData.taxNumber}
                      onChange={(e) => updateField('taxNumber', e.target.value)}
                      placeholder="300000000000003"
                      className="mt-1"
                    />
                  </div>
                </div>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">ملخص المنشأة</h4>
                  <div className="space-y-1 text-sm text-blue-800">
                    <p><strong>الاسم:</strong> {facilityData.name || "غير محدد"}</p>
                    <p><strong>المدينة:</strong> {facilityData.city || "غير محدد"}</p>
                    <p><strong>الهاتف:</strong> {facilityData.phone || "غير محدد"}</p>
                    <p><strong>الصور:</strong> {facilityData.gallery.length + 2} صورة</p>
                  </div>
                </div>
              </div>
            )}
            
            {/* Navigation Buttons */}
            <div className="flex items-center justify-between pt-6 border-t">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1 || isSubmitting}
              >
                <ArrowRight className="w-4 h-4 ml-2" />
                السابق
              </Button>
              
              {currentStep < 5 ? (
                <Button onClick={nextStep} className="bg-[#8B1538] hover:bg-[#6B1028]">
                  التالي
                  <ArrowLeft className="w-4 h-4 mr-2" />
                </Button>
              ) : (
                <Button 
                  onClick={handleSubmit} 
                  disabled={isSubmitting}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                      جاري الإنشاء...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 ml-2" />
                      إنشاء المنشأة
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
