import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { 
  Home, Users, Plus, Calendar, MoreHorizontal, 
  ArrowLeft, Percent, Tag, Clock, Trash2, Edit2,
  Loader2, AlertCircle, CheckCircle, XCircle, Eye,
  Gift, TrendingUp, Timer, Package, BadgeCheck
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
import { formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";

// مكون التنقل السفلي
// مكون شارة الحالة
function StatusBadge({ status }: { status: string }) {
  const statusConfig: Record<string, { label: string; className: string; icon: any }> = {
    pending: { 
      label: "قيد المراجعة", 
      className: "bg-amber-100 text-amber-700 border-amber-200",
      icon: Clock
    },
    approved: { 
      label: "موافق عليه", 
      className: "bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)] border-[var(--nasaq-primary)]",
      icon: CheckCircle
    },
    rejected: { 
      label: "مرفوض", 
      className: "bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)] border-[var(--nasaq-primary)]",
      icon: XCircle
    },
  };
  
  const config = statusConfig[status] || statusConfig.pending;
  const Icon = config.icon;
  
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${config.className}`}>
      <Icon className="w-3.5 h-3.5" />
      {config.label}
    </span>
  );
}

// مكون بطاقة العرض المحسنة
function OfferCard({ offer, onDelete, onEdit }: { 
  offer: any; 
  onDelete: () => void;
  onEdit: () => void;
}) {
  const validUntil = new Date(offer.validUntil);
  const isExpired = validUntil < new Date();
  const daysLeft = Math.ceil((validUntil.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const isExpiringSoon = daysLeft <= 3 && daysLeft > 0;
  
  return (
    <div className="nasaq-bg-surface rounded-2xl shadow-sm overflow-hidden border nasaq-border-subtle">
      {/* صورة العرض */}
      <div className="h-32 bg-gradient-to-br from-[var(--nasaq-primary)]/10 to-[var(--nasaq-primary)]/5 relative overflow-hidden">
        {offer.imageUrl ? (
          <img src={offer.imageUrl} alt={offer.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Gift className="w-12 h-12 text-[var(--nasaq-primary)]/30" />
          </div>
        )}
        
        {/* شارة الخصم */}
        {offer.discountPercent && (
          <div className="absolute top-3 right-3 bg-[var(--nasaq-primary)] text-white px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1">
            <Percent className="w-3.5 h-3.5" />
            {toArabicNumber(offer.discountPercent)}%
          </div>
        )}
        
        {/* حالة الموافقة */}
        <div className="absolute top-3 left-3">
          <StatusBadge status={offer.status || 'pending'} />
        </div>
      </div>
      
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h4 className="font-bold nasaq-text-primary mb-1">{offer.title}</h4>
            <p className="text-sm nasaq-text-sec line-clamp-1">{offer.description || 'بدون وصف'}</p>
          </div>
          
        </div>
        
        {/* الأسعار */}
        <div className="flex items-center gap-3 mb-3">
          <span className="text-xl font-bold text-[var(--nasaq-primary)]">
            {toArabicNumber(parseFloat(offer.discountedPrice || 0))} ر.س
          </span>
          {offer.originalPrice && (
            <span className="text-sm nasaq-text-muted line-through">
              {toArabicNumber(parseFloat(offer.originalPrice))} ر.س
            </span>
          )}
        </div>
        
        {/* إحصائيات */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="nasaq-bg-page rounded-lg p-2 text-center">
            <Eye className="w-4 h-4 nasaq-text-muted mx-auto mb-1" />
            <span className="text-xs nasaq-text-sec">المشاهدات</span>
            <p className="font-bold nasaq-text-primary text-sm">
              {toArabicNumber(offer.viewCount || 0)}
            </p>
          </div>
          <div className="nasaq-bg-page rounded-lg p-2 text-center">
            <Package className="w-4 h-4 nasaq-text-muted mx-auto mb-1" />
            <span className="text-xs nasaq-text-sec">الاستخدام</span>
            <p className="font-bold nasaq-text-primary text-sm">
              {toArabicNumber(offer.currentRedemptions || 0)} / {offer.maxRedemptions ? toArabicNumber(offer.maxRedemptions) : '∞'}
            </p>
          </div>
          <div className="nasaq-bg-page rounded-lg p-2 text-center">
            <Timer className="w-4 h-4 nasaq-text-muted mx-auto mb-1" />
            <span className="text-xs nasaq-text-sec">{isExpired ? 'انتهى' : 'متبقي'}</span>
            <p className={`font-bold text-sm ${
              isExpired ? 'text-[var(--nasaq-primary)]' : isExpiringSoon ? 'text-amber-600' : 'nasaq-text-primary'
            }`}>
              {isExpired ? 'منتهي' : `${toArabicNumber(daysLeft)} يوم`}
            </p>
          </div>
        </div>
        
        {/* رسالة الرفض */}
        {offer.status === 'rejected' && offer.rejectionReason && (
          <div className="bg-[var(--nasaq-primary)] border border-[var(--nasaq-primary)] rounded-lg p-3 mb-3">
            <p className="text-xs text-[var(--nasaq-primary)] font-medium mb-1">سبب الرفض:</p>
            <p className="text-sm text-[var(--nasaq-primary)]">{offer.rejectionReason}</p>
          </div>
        )}
        
        {/* الأزرار */}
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

// مكون الإحصائيات
function StatsCards({ stats }: { stats: any }) {
  return (
    <div className="grid grid-cols-4 gap-2 mb-6">
      <div className="nasaq-bg-surface rounded-xl p-3 text-center shadow-sm">
        <div className="w-8 h-8 rounded-full bg-[var(--nasaq-primary)] flex items-center justify-center mx-auto mb-2">
          <Package className="w-4 h-4 text-[color:var(--nasaq-primary)]" />
        </div>
        <p className="text-lg font-bold nasaq-text-primary">{toArabicNumber(stats?.total || 0)}</p>
        <span className="text-xs nasaq-text-sec">الكل</span>
      </div>
      <div className="nasaq-bg-surface rounded-xl p-3 text-center shadow-sm">
        <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-2">
          <Clock className="w-4 h-4 text-amber-600" />
        </div>
        <p className="text-lg font-bold text-amber-600">{toArabicNumber(stats?.pending || 0)}</p>
        <span className="text-xs nasaq-text-sec">معلقة</span>
      </div>
      <div className="nasaq-bg-surface rounded-xl p-3 text-center shadow-sm">
        <div className="w-8 h-8 rounded-full bg-[var(--nasaq-primary)] flex items-center justify-center mx-auto mb-2">
          <CheckCircle className="w-4 h-4 text-[var(--nasaq-primary)]" />
        </div>
        <p className="text-lg font-bold text-[var(--nasaq-primary)]">{toArabicNumber(stats?.approved || 0)}</p>
        <span className="text-xs nasaq-text-sec">موافق</span>
      </div>
      <div className="nasaq-bg-surface rounded-xl p-3 text-center shadow-sm">
        <div className="w-8 h-8 rounded-full bg-[var(--nasaq-primary)] flex items-center justify-center mx-auto mb-2">
          <XCircle className="w-4 h-4 text-[var(--nasaq-primary)]" />
        </div>
        <p className="text-lg font-bold text-[var(--nasaq-primary)]">{toArabicNumber(stats?.rejected || 0)}</p>
        <span className="text-xs nasaq-text-sec">مرفوض</span>
      </div>
    </div>
  );
}

export default function VendorOffersNew() {
  const [showAddOffer, setShowAddOffer] = useState(false);
  const [editingOffer, setEditingOffer] = useState<any>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  
  // جلب العروض من الـ API الجديد
  const { data: offersData, isLoading, refetch } = trpc.offers.getMyOffers.useQuery();
  
  // Mutations
  const createOffer = trpc.offers.create.useMutation({
    onSuccess: () => {
      toast.success('تم إنشاء العرض بنجاح وهو قيد المراجعة');
      setShowAddOffer(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء إنشاء العرض');
    }
  });
  
  const updateOffer = trpc.offers.update.useMutation({
    onSuccess: () => {
      toast.success('تم تحديث العرض بنجاح');
      setEditingOffer(null);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء تحديث العرض');
    }
  });
  
  const deleteOffer = trpc.offers.delete.useMutation({
    onSuccess: () => {
      toast.success('تم حذف العرض بنجاح');
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || 'حدث خطأ أثناء حذف العرض');
    }
  });
  
  // Toggle offer functionality removed - not implemented in API
  
  // بيانات العرض الجديد
  const [newOffer, setNewOffer] = useState({
    title: '',
    description: '',
    originalPrice: '',
    discountedPrice: '',
    terms: '',
    validDays: '30',
  });
  
  const handleCreateOffer = () => {
    if (!newOffer.title || !newOffer.discountedPrice) {
      toast.error('يرجى ملء الحقول المطلوبة');
      return;
    }
    
    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + parseInt(newOffer.validDays));
    
    createOffer.mutate({
      title: newOffer.title,
      description: newOffer.description,
      originalPrice: newOffer.originalPrice ? parseFloat(newOffer.originalPrice) : undefined,
      discountedPrice: parseFloat(newOffer.discountedPrice),
      terms: newOffer.terms,
      validUntil,
    });
  };
  
  // فلترة العروض
  const filteredOffers = offersData?.offers?.filter((offer: any) => {
    if (filter === 'all') return true;
    return offer.status === filter;
  }) || [];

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
            <div>
              <h1 className="text-xl font-bold nasaq-text-primary">إدارة العروض</h1>
              <p className="text-xs nasaq-text-sec">أنشئ عروضاً مميزة لجذب العملاء</p>
            </div>
          </div>
          
          {/* فلاتر الحالة */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {[
              { key: 'all', label: 'الكل' },
              { key: 'pending', label: 'قيد المراجعة' },
              { key: 'approved', label: 'موافق عليها' },
              { key: 'rejected', label: 'مرفوضة' },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => setFilter(item.key as any)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  filter === item.key 
                    ? 'bg-[var(--nasaq-primary)] text-white' 
                    : 'nasaq-bg-light nasaq-text-sec hover:nasaq-nasaq-bg-light'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="px-5 py-4">
        {/* إحصائيات */}
        <StatsCards stats={offersData?.stats} />
        
        {/* زر إضافة عرض */}
        <Button 
          onClick={() => setShowAddOffer(true)}
          className="w-full bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)] rounded-xl py-4 mb-6"
        >
          <Plus className="w-5 h-5 ml-2" />
          إنشاء عرض جديد
        </Button>
        
        {/* قائمة العروض */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[var(--nasaq-primary)]" />
          </div>
        ) : filteredOffers.length > 0 ? (
          <div className="space-y-4">
            {filteredOffers.map((offer: any) => (
              <OfferCard 
                key={offer.id} 
                offer={offer}
                
                onDelete={() => {
                  if (confirm('هل أنت متأكد من حذف هذا العرض؟')) {
                    deleteOffer.mutate({ id: offer.id });
                  }
                }}
                onEdit={() => setEditingOffer(offer)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 nasaq-bg-surface rounded-2xl">
            <Gift className="w-16 h-14 nasaq-text-muted mx-auto mb-4" />
            <p className="nasaq-text-sec font-medium">لا توجد عروض {filter !== 'all' ? 'في هذه الفئة' : ''}</p>
            <p className="text-sm nasaq-text-muted mt-1">أنشئ عرضاً جديداً لجذب المزيد من العملاء</p>
          </div>
        )}
      </main>

      {/* نافذة إضافة عرض */}
      <Dialog open={showAddOffer} onOpenChange={setShowAddOffer}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-[var(--nasaq-primary)]" />
              إنشاء عرض جديد
            </DialogTitle>
            <DialogDescription>
              سيتم مراجعة العرض من قبل الإدارة قبل نشره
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
                <Label>السعر الأصلي</Label>
                <Input
                  type="number"
                  placeholder="1000"
                  value={newOffer.originalPrice}
                  onChange={(e) => setNewOffer({...newOffer, originalPrice: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>السعر بعد الخصم *</Label>
                <Input
                  type="number"
                  placeholder="800"
                  value={newOffer.discountedPrice}
                  onChange={(e) => setNewOffer({...newOffer, discountedPrice: e.target.value})}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>مدة العرض</Label>
              <select
                className="w-full border rounded-lg p-2"
                value={newOffer.validDays}
                onChange={(e) => setNewOffer({...newOffer, validDays: e.target.value})}
              >
                <option value="7">أسبوع</option>
                <option value="14">أسبوعين</option>
                <option value="30">شهر</option>
                <option value="60">شهرين</option>
                <option value="90">3 أشهر</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <Label>الشروط والأحكام</Label>
              <Textarea
                placeholder="شروط العرض..."
                value={newOffer.terms}
                onChange={(e) => setNewOffer({...newOffer, terms: e.target.value})}
                rows={2}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddOffer(false)}>
              إلغاء
            </Button>
            <Button 
              onClick={handleCreateOffer}
              disabled={createOffer.isPending}
              className="bg-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary-dark)]"
            >
              {createOffer.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin ml-2" />
              ) : null}
              إنشاء العرض
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
</div>
  );
}
