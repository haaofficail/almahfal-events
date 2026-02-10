import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  ArrowLeft, Percent, Tag, Clock, Trash2, Edit2,
  Copy, Loader2, AlertCircle
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// مكون التنقل السفلي
// مكون بطاقة العرض
function OfferCard({ offer, onToggle, onDelete, onEdit }: { 
  offer: any; 
  onToggle: () => void; 
  onDelete: () => void;
  onEdit: () => void;
}) {
  const validUntil = new Date(offer.validUntil);
  const isExpired = validUntil < new Date();
  const daysLeft = Math.ceil((validUntil.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  
  return (
    <div className="nasaq-bg-surface rounded-xl shadow-sm overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl ${offer.isActive && !isExpired ? 'bg-[var(--nasaq-primary)]' : 'nasaq-bg-light'} flex items-center justify-center`}>
              <Percent className={`w-6 h-6 ${offer.isActive && !isExpired ? 'text-[var(--nasaq-primary)]' : 'nasaq-text-muted'}`} />
            </div>
            <div>
              <h4 className="font-bold nasaq-text-primary">{offer.title}</h4>
              <p className="text-sm nasaq-text-sec line-clamp-1">{offer.description || 'بدون وصف'}</p>
            </div>
          </div>
          <Switch 
            checked={offer.isActive} 
            onCheckedChange={onToggle}
            disabled={isExpired}
          />
        </div>
        
        <div className="grid grid-cols-3 gap-3 mb-3">
          <div className="nasaq-bg-page rounded-lg p-2 text-center">
            <span className="text-xs nasaq-text-sec">نسبة الخصم</span>
            <p className="font-bold text-[var(--nasaq-primary)]">
              {offer.discountPercent ? `${toArabicNumber(offer.discountPercent)}٪` : '-'}
            </p>
          </div>
          <div className="nasaq-bg-page rounded-lg p-2 text-center">
            <span className="text-xs nasaq-text-sec">الاستخدام</span>
            <p className="font-bold nasaq-text-primary">
              {toArabicNumber(offer.currentRedemptions || 0)} / {offer.maxRedemptions ? toArabicNumber(offer.maxRedemptions) : '∞'}
            </p>
          </div>
          <div className="nasaq-bg-page rounded-lg p-2 text-center">
            <span className="text-xs nasaq-text-sec">{isExpired ? 'انتهى' : 'متبقي'}</span>
            <p className={`font-bold ${isExpired ? 'text-[var(--nasaq-primary)]' : 'nasaq-text-primary'}`}>
              {isExpired ? 'منتهي' : `${toArabicNumber(daysLeft)} يوم`}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="flex-1 rounded-lg" onClick={onEdit}>
            <Edit2 className="w-4 h-4 ml-1" />
            تعديل
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onDelete} 
            className="text-[var(--nasaq-primary)] border-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] rounded-lg"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// مكون بطاقة الكوبون
function CouponCard({ coupon, onCopy, onToggle, onDelete }: { 
  coupon: any; 
  onCopy: () => void;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const validUntil = new Date(coupon.validUntil);
  const isExpired = validUntil < new Date();
  
  return (
    <div className="nasaq-bg-surface rounded-xl shadow-sm overflow-hidden">
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl ${coupon.isActive && !isExpired ? 'bg-[var(--nasaq-bg-light)]' : 'nasaq-bg-light'} flex items-center justify-center`}>
              <Tag className={`w-6 h-6 ${coupon.isActive && !isExpired ? 'text-[var(--nasaq-primary)]' : 'nasaq-text-muted'}`} />
            </div>
            <div>
              <h4 className="font-bold nasaq-text-primary">{coupon.description || 'كوبون خصم'}</h4>
              <div className="flex items-center gap-2">
                <code className="nasaq-bg-light px-2 py-0.5 rounded text-sm font-mono">{coupon.code}</code>
                <button onClick={onCopy} className="text-[var(--nasaq-primary)]">
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              coupon.isActive && !isExpired ? 'bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]' : 'nasaq-bg-light nasaq-text-sec'
            }`}>
              {isExpired ? 'منتهي' : coupon.isActive ? 'نشط' : 'غير نشط'}
            </span>
            <Switch 
              checked={coupon.isActive} 
              onCheckedChange={onToggle}
              disabled={isExpired}
            />
          </div>
        </div>
        
        <div className="grid grid-cols-3 gap-3">
          <div className="nasaq-bg-page rounded-lg p-2 text-center">
            <span className="text-xs nasaq-text-sec">الخصم</span>
            <p className="font-bold text-[var(--nasaq-primary)]">
              {coupon.discountType === 'percentage' 
                ? `${toArabicNumber(Number(coupon.discountValue))}٪` 
                : `${toArabicNumber(Number(coupon.discountValue))} ر.س`}
            </p>
          </div>
          <div className="nasaq-bg-page rounded-lg p-2 text-center">
            <span className="text-xs nasaq-text-sec">الاستخدام</span>
            <p className="font-bold nasaq-text-primary">
              {toArabicNumber(coupon.usageCount)} / {coupon.usageLimit ? toArabicNumber(coupon.usageLimit) : '∞'}
            </p>
          </div>
          <div className="nasaq-bg-page rounded-lg p-2 text-center">
            <span className="text-xs nasaq-text-sec">الصلاحية</span>
            <p className="font-bold nasaq-text-primary text-xs">
              {new Date(coupon.validUntil).toLocaleDateString('ar-SA')}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 mt-3">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onDelete} 
            className="text-[var(--nasaq-primary)] border-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)] rounded-lg w-full"
          >
            <Trash2 className="w-4 h-4 ml-1" />
            حذف
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function VendorOffers() {
  const [activeTab, setActiveTab] = useState<'offers' | 'coupons'>('offers');
  const [showAddOffer, setShowAddOffer] = useState(false);
  const [showAddCoupon, setShowAddCoupon] = useState(false);
  
  // جلب العروض
  const { data: offers, isLoading: offersLoading, refetch: refetchOffers } = trpc.marketplace.getMyOffers.useQuery();
  
  // جلب حالة الاشتراك في سوق العروض
  const { data: subscription } = trpc.marketplace.checkMarketplaceSubscription.useQuery();
  
  // Mutations للعروض
  const createOffer = trpc.marketplace.createOffer.useMutation({
    onSuccess: () => {
      toast.success('تم إنشاء العرض بنجاح');
      setShowAddOffer(false);
      refetchOffers();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء إنشاء العرض');
    }
  });
  
  const toggleOffer = trpc.marketplace.toggleOffer.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      refetchOffers();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ');
    }
  });
  
  const deleteOffer = trpc.marketplace.deleteOffer.useMutation({
    onSuccess: () => {
      toast.success('تم حذف العرض بنجاح');
      refetchOffers();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء حذف العرض');
    }
  });
  
  const [editingOffer, setEditingOffer] = useState<any>(null);
  const updateOffer = trpc.marketplace.updateOffer.useMutation({
    onSuccess: () => {
      toast.success('تم تحديث العرض بنجاح');
      setEditingOffer(null);
      refetchOffers();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء تحديث العرض');
    }
  });
  
  // بيانات العرض الجديد
  const [newOffer, setNewOffer] = useState({
    title: '',
    description: '',
    originalPrice: '',
    discountedPrice: '',
    terms: '',
    validDays: '30',
  });
  
  // بيانات الكوبون الجديد
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    description: '',
    discountType: 'percentage' as 'percentage' | 'fixed',
    discountValue: '',
    usageLimit: '',
    validDays: '30',
  });

  const copyCoupon = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success('تم نسخ الكوبون');
  };

  const handleCreateOffer = () => {
    if (!newOffer.title || !newOffer.originalPrice || !newOffer.discountedPrice) {
      toast.error('يرجى ملء جميع الحقول المطلوبة');
      return;
    }
    
    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + parseInt(newOffer.validDays));
    
    createOffer.mutate({
      title: newOffer.title,
      description: newOffer.description,
      originalPrice: parseFloat(newOffer.originalPrice),
      discountedPrice: parseFloat(newOffer.discountedPrice),
      terms: newOffer.terms,
      validUntil,
    });
  };

  return (
    <div className="min-h-screen bg-background pb-24" dir="rtl">
      {/* Header */}
      <header className="nasaq-bg-surface sticky top-0 z-40 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/vendor/more">
              <div className="w-10 h-10 rounded-full nasaq-bg-light flex items-center justify-center">
                <ArrowLeft className="w-5 h-5 nasaq-text-sec rotate-180" />
              </div>
            </Link>
            <h1 className="text-xl font-bold nasaq-text-primary">العروض والخصومات</h1>
          </div>
          
          {/* التبويبات */}
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('offers')}
              className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                activeTab === 'offers' 
                  ? 'bg-[var(--nasaq-primary)] text-white' 
                  : 'nasaq-bg-light nasaq-text-sec'
              }`}
            >
              العروض الموسمية
            </button>
            <button
              onClick={() => setActiveTab('coupons')}
              className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                activeTab === 'coupons' 
                  ? 'bg-[var(--nasaq-primary)] text-white' 
                  : 'nasaq-bg-light nasaq-text-sec'
              }`}
            >
              كوبونات الخصم
            </button>
          </div>
        </div>
      </header>

      <main className="px-5 py-4">
        {activeTab === 'offers' ? (
          <div className="space-y-4">
            {/* تنبيه الاشتراك */}
            {!subscription?.hasSubscription && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-amber-800 font-medium">اشترك في سوق العروض</p>
                  <p className="text-xs text-amber-700 mt-1">
                    للوصول إلى المزيد من العملاء وعرض خدماتك في سوق العروض، يرجى الاشتراك أولاً.
                  </p>
                  <Link href="/vendor/marketplace-subscription">
                    <Button size="sm" className="mt-2 bg-amber-600 hover:bg-amber-700">
                      اشترك الآن
                    </Button>
                  </Link>
                </div>
              </div>
            )}
            
            {/* زر إضافة عرض */}
            <Button 
              onClick={() => {
                if (!subscription?.hasSubscription) {
                  toast.error('يجب الاشتراك في سوق العروض أولاً');
                  return;
                }
                setShowAddOffer(true);
              }}
              className="w-full bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)] rounded-xl py-4"
              disabled={!subscription?.hasSubscription}
            >
              <Plus className="w-5 h-5 ml-2" />
              إنشاء عرض جديد
            </Button>
            
            {/* قائمة العروض */}
            {offersLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[var(--nasaq-primary)]" />
              </div>
            ) : offers && offers.length > 0 ? (
              offers.map((offer) => (
                <OfferCard 
                  key={offer.id} 
                  offer={offer}
                  onToggle={() => toggleOffer.mutate({ offerId: offer.id })}
                  onDelete={() => {
                    if (confirm('هل أنت متأكد من حذف هذا العرض؟')) {
                      deleteOffer.mutate({ offerId: offer.id });
                    }
                  }}
                  onEdit={() => setEditingOffer(offer)}
                />
              ))
            ) : (
              <div className="text-center py-12">
                <Percent className="w-16 h-14 nasaq-text-muted mx-auto mb-4" />
                <p className="nasaq-text-sec">لا توجد عروض حالياً</p>
                <p className="text-sm nasaq-text-muted mt-1">أنشئ عرضاً جديداً لجذب المزيد من العملاء</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* زر إضافة كوبون */}
            <Button 
              onClick={() => setShowAddCoupon(true)}
              className="w-full bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)] rounded-xl py-4"
            >
              <Plus className="w-5 h-5 ml-2" />
              إنشاء كوبون جديد
            </Button>
            
            {/* رسالة توضيحية */}
            <div className="bg-[var(--nasaq-primary)] border border-[var(--nasaq-primary)] rounded-xl p-4">
              <p className="text-sm text-[var(--nasaq-primary)]">
                <strong>ملاحظة:</strong> إدارة الكوبونات متاحة حالياً من لوحة تحكم المدير فقط. 
                تواصل مع الإدارة لإنشاء كوبونات خصم لمنشأتك.
              </p>
            </div>
            
            {/* قائمة الكوبونات - فارغة حالياً */}
            <div className="text-center py-12">
              <Tag className="w-16 h-14 nasaq-text-muted mx-auto mb-4" />
              <p className="nasaq-text-sec">لا توجد كوبونات حالياً</p>
              <p className="text-sm nasaq-text-muted mt-1">تواصل مع الإدارة لإنشاء كوبونات خصم</p>
            </div>
          </div>
        )}
      </main>

      {/* نافذة إضافة عرض */}
      <Dialog open={showAddOffer} onOpenChange={setShowAddOffer}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>إنشاء عرض جديد</DialogTitle>
            <DialogDescription>
              أضف عرضاً جديداً لجذب المزيد من العملاء
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>عنوان العرض *</Label>
              <Input
                placeholder="مثال: خصم 20% على جميع الخدمات"
                value={newOffer.title}
                onChange={(e) => setNewOffer({...newOffer, title: e.target.value})}
              />
            </div>
            
            <div className="space-y-2">
              <Label>وصف العرض</Label>
              <Textarea
                placeholder="وصف تفصيلي للعرض..."
                value={newOffer.description}
                onChange={(e) => setNewOffer({...newOffer, description: e.target.value})}
                rows={3}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>السعر الأصلي *</Label>
                <Input
                  type="number"
                  placeholder="1000"
                  value={newOffer.originalPrice}
                  onChange={(e) => setNewOffer({...newOffer, originalPrice: e.target.value})}
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label>السعر بعد الخصم *</Label>
                <Input
                  type="number"
                  placeholder="800"
                  value={newOffer.discountedPrice}
                  onChange={(e) => setNewOffer({...newOffer, discountedPrice: e.target.value})}
                  dir="ltr"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>مدة صلاحية العرض</Label>
              <Select 
                value={newOffer.validDays} 
                onValueChange={(value) => setNewOffer({...newOffer, validDays: value})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">أسبوع واحد</SelectItem>
                  <SelectItem value="14">أسبوعين</SelectItem>
                  <SelectItem value="30">شهر واحد</SelectItem>
                  <SelectItem value="60">شهرين</SelectItem>
                  <SelectItem value="90">ثلاثة أشهر</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>الشروط والأحكام</Label>
              <Textarea
                placeholder="شروط استخدام العرض..."
                value={newOffer.terms}
                onChange={(e) => setNewOffer({...newOffer, terms: e.target.value})}
                rows={2}
              />
            </div>
          </div>
          
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowAddOffer(false)}>
              إلغاء
            </Button>
            <Button 
              onClick={handleCreateOffer}
              disabled={createOffer.isPending}
              className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]"
            >
              {createOffer.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                'إنشاء العرض'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* نافذة تعديل العرض */}
      <Dialog open={!!editingOffer} onOpenChange={(open) => !open && setEditingOffer(null)}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>تعديل العرض</DialogTitle>
            <DialogDescription>
              قم بتعديل بيانات العرض
            </DialogDescription>
          </DialogHeader>
          
          {editingOffer && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>عنوان العرض *</Label>
                <Input
                  placeholder="مثال: خصم 20% على جميع الخدمات"
                  value={editingOffer.title}
                  onChange={(e) => setEditingOffer({...editingOffer, title: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <Label>وصف العرض</Label>
                <Textarea
                  placeholder="وصف مختصر للعرض..."
                  value={editingOffer.description || ''}
                  onChange={(e) => setEditingOffer({...editingOffer, description: e.target.value})}
                  rows={2}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>السعر الأصلي *</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={editingOffer.originalPrice}
                    onChange={(e) => setEditingOffer({...editingOffer, originalPrice: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>السعر بعد الخصم *</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={editingOffer.discountedPrice}
                    onChange={(e) => setEditingOffer({...editingOffer, discountedPrice: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>الشروط والأحكام</Label>
                <Textarea
                  placeholder="شروط استخدام العرض..."
                  value={editingOffer.terms || ''}
                  onChange={(e) => setEditingOffer({...editingOffer, terms: e.target.value})}
                  rows={2}
                />
              </div>
            </div>
          )}
          
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setEditingOffer(null)}>
              إلغاء
            </Button>
            <Button 
              onClick={() => {
                if (editingOffer) {
                  updateOffer.mutate({
                    offerId: editingOffer.id,
                    title: editingOffer.title,
                    description: editingOffer.description,
                    originalPrice: parseFloat(editingOffer.originalPrice),
                    discountedPrice: parseFloat(editingOffer.discountedPrice),
                    terms: editingOffer.terms,
                  });
                }
              }}
              disabled={updateOffer.isPending}
              className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]"
            >
              {updateOffer.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                'حفظ التعديلات'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* نافذة إضافة كوبون */}
      <Dialog open={showAddCoupon} onOpenChange={setShowAddCoupon}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>إنشاء كوبون جديد</DialogTitle>
            <DialogDescription>
              هذه الميزة متاحة من لوحة تحكم المدير فقط
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-5 text-center">
            <Tag className="w-16 h-14 nasaq-text-muted mx-auto mb-4" />
            <p className="nasaq-text-sec">
              لإنشاء كوبونات خصم، يرجى التواصل مع إدارة المنصة
            </p>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddCoupon(false)} className="w-full">
              إغلاق
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
</div>
  );
}
