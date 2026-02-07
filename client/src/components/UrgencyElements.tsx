/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * عناصر الإلحاح والثقة - Urgency & Trust Elements
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * مكونات لزيادة الثقة والتحفيز على الحجز:
 * - شارة موثق
 * - عداد المشاهدين
 * - إشعار الحجوزات الأخيرة
 * - شارة الأكثر حجزاً
 * - عداد الندرة
 * - مؤقت العروض
 * - رسالة التوفير
 * - ضمان محفل
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState, useEffect } from "react";
import { 
  Users, Clock, TrendingUp, Shield, Award, 
  Flame, Eye, CheckCircle, Star, Zap
} from "lucide-react";

// تحويل الأرقام للعربية
function toArabicNumber(num: number): string {
  const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num.toString().split('').map(digit => {
    const n = parseInt(digit);
    return isNaN(n) ? digit : arabicNumerals[n];
  }).join('');
}

/**
 * عداد الندرة - "باقي X مقاعد فقط"
 */
export function ScarcityCounter({ 
  available, 
  total,
  showWhenBelow = 10 
}: { 
  available: number; 
  total: number;
  showWhenBelow?: number;
}) {
  if (available > showWhenBelow) return null;
  
  const isUrgent = available <= 3;
  
  return (
    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
      isUrgent 
        ? 'bg-red-100 text-red-700 animate-pulse' 
        : 'bg-amber-100 text-amber-700'
    }`}>
      <Flame className="w-3.5 h-3.5" />
      <span>باقي {toArabicNumber(available)} فقط!</span>
    </div>
  );
}

/**
 * عداد المشاهدين - "Y شخص يشاهد الآن"
 */
export function ViewersCounter({ 
  facilityId,
  baseCount = 3,
  maxVariation = 5
}: { 
  facilityId: number;
  baseCount?: number;
  maxVariation?: number;
}) {
  const [viewers, setViewers] = useState(baseCount);
  
  useEffect(() => {
    // محاكاة تغير عدد المشاهدين (في الإنتاج يكون من WebSocket)
    const interval = setInterval(() => {
      const variation = Math.floor(Math.random() * maxVariation) - 2;
      setViewers(prev => Math.max(1, prev + variation));
    }, 8000);
    
    return () => clearInterval(interval);
  }, [maxVariation]);
  
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium">
      <Eye className="w-3.5 h-3.5" />
      <span>{toArabicNumber(viewers)} يشاهدون الآن</span>
    </div>
  );
}

/**
 * مؤقت العروض - عد تنازلي
 */
export function OfferCountdown({ 
  endTime,
  label = "ينتهي العرض خلال"
}: { 
  endTime: number; // timestamp
  label?: string;
}) {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft(endTime));
  
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(endTime));
    }, 1000);
    
    return () => clearInterval(timer);
  }, [endTime]);
  
  if (timeLeft.total <= 0) return null;
  
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs font-medium">
      <Clock className="w-3.5 h-3.5" />
      <span>{label}</span>
      <div className="flex gap-1 font-mono">
        {timeLeft.days > 0 && (
          <span>{toArabicNumber(timeLeft.days)}ي</span>
        )}
        <span>{toArabicNumber(timeLeft.hours)}:</span>
        <span>{toArabicNumber(timeLeft.minutes)}:</span>
        <span>{toArabicNumber(timeLeft.seconds)}</span>
      </div>
    </div>
  );
}

function calculateTimeLeft(endTime: number) {
  const total = endTime - Date.now();
  const seconds = Math.floor((total / 1000) % 60);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  
  return { total, days, hours, minutes, seconds };
}

/**
 * شارة الأكثر حجزاً
 */
export function MostBookedBadge({ 
  period = "هذا الشهر"
}: { 
  period?: string;
}) {
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-white text-xs font-bold shadow-sm">
      <TrendingUp className="w-3.5 h-3.5" />
      <span>الأكثر حجزاً {period}</span>
    </div>
  );
}

/**
 * شارة موثق من محفل
 */
export function VerifiedBadge({ 
  type = "verified",
  size = "sm"
}: { 
  type?: "verified" | "premium" | "elite";
  size?: "sm" | "md" | "lg";
}) {
  const configs = {
    verified: {
      icon: Shield,
      text: "موثق",
      colors: "bg-emerald-100 text-emerald-700 border-emerald-200",
    },
    premium: {
      icon: Award,
      text: "مميز",
      colors: "bg-[var(--nasaq-bg-light)] text-purple-700 border-purple-200",
    },
    elite: {
      icon: Star,
      text: "نخبة",
      colors: "bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-700 border-amber-200",
    },
  };
  
  const sizes = {
    sm: "px-2 py-0.5 text-xs gap-1",
    md: "px-2.5 py-1 text-sm gap-1.5",
    lg: "px-3 py-1.5 text-base gap-2",
  };
  
  const config = configs[type];
  const Icon = config.icon;
  
  return (
    <div className={`inline-flex items-center rounded-full border font-medium ${config.colors} ${sizes[size]}`}>
      <Icon className={size === "sm" ? "w-3 h-3" : size === "md" ? "w-4 h-4" : "w-5 h-5"} />
      <span>{config.text}</span>
    </div>
  );
}

/**
 * رسالة التوفير - "وفّرت X ريال"
 */
export function SavingsBadge({ 
  originalPrice, 
  currentPrice,
  showPercentage = true
}: { 
  originalPrice: number; 
  currentPrice: number;
  showPercentage?: boolean;
}) {
  const savings = originalPrice - currentPrice;
  const percentage = Math.round((savings / originalPrice) * 100);
  
  if (savings <= 0) return null;
  
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium">
      <Zap className="w-3.5 h-3.5" />
      <span>وفّر {toArabicNumber(savings)} ر.س</span>
      {showPercentage && (
        <span className="text-green-600">({toArabicNumber(percentage)}%)</span>
      )}
    </div>
  );
}

/**
 * إشعار الحجوزات - "X شخص حجزوا اليوم"
 */
export function RecentBookingsNotification({ 
  count,
  period = "اليوم"
}: { 
  count: number;
  period?: string;
}) {
  if (count <= 0) return null;
  
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium">
      <Users className="w-3.5 h-3.5" />
      <span>{toArabicNumber(count)} حجزوا {period}</span>
    </div>
  );
}

/**
 * ضمان محفل
 */
export function MahfalGuarantee({ 
  compact = false 
}: { 
  compact?: boolean;
}) {
  if (compact) {
    return (
      <div className="flex items-center gap-1 text-[10px] text-green-600">
        <Shield className="w-3 h-3" />
        <span>ضمان محفل</span>
      </div>
    );
  }
  
  return (
    <div className="bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-xl p-3">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center">
          <Shield className="w-4 h-4 text-white" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-emerald-800">ضمان محفل</h4>
          <p className="text-[10px] text-emerald-600">حماية كاملة لحجزك</p>
        </div>
      </div>
      <ul className="space-y-1 text-[10px] text-emerald-700">
        <li className="flex items-center gap-1">
          <CheckCircle className="w-3 h-3" />
          استرداد 100% خلال 24 ساعة
        </li>
        <li className="flex items-center gap-1">
          <CheckCircle className="w-3 h-3" />
          حماية من الإلغاء غير المبرر
        </li>
        <li className="flex items-center gap-1">
          <CheckCircle className="w-3 h-3" />
          دعم فني على مدار الساعة
        </li>
      </ul>
    </div>
  );
}

/**
 * شريط الثقة الشامل - يجمع عدة عناصر
 */
export function TrustBar({ 
  facility,
  service,
  showAll = false
}: { 
  facility?: {
    id: number;
    isVerified?: boolean;
    isMostBooked?: boolean;
    todayBookings?: number;
  };
  service?: {
    availableSlots?: number;
    totalSlots?: number;
    originalPrice?: number;
    currentPrice?: number;
    offerEndTime?: number;
  };
  showAll?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* شارة موثق */}
      {facility?.isVerified && (
        <VerifiedBadge type="verified" size="sm" />
      )}
      
      {/* شارة الأكثر حجزاً */}
      {facility?.isMostBooked && (
        <MostBookedBadge />
      )}
      
      {/* عداد الندرة */}
      {service?.availableSlots !== undefined && service?.totalSlots && (
        <ScarcityCounter 
          available={service.availableSlots} 
          total={service.totalSlots} 
        />
      )}
      
      {/* مؤقت العرض */}
      {service?.offerEndTime && service.offerEndTime > Date.now() && (
        <OfferCountdown endTime={service.offerEndTime} />
      )}
      
      {/* رسالة التوفير */}
      {service?.originalPrice && service?.currentPrice && (
        <SavingsBadge 
          originalPrice={service.originalPrice} 
          currentPrice={service.currentPrice} 
        />
      )}
      
      {/* إشعار الحجوزات */}
      {facility?.todayBookings && facility.todayBookings > 0 && (
        <RecentBookingsNotification count={facility.todayBookings} />
      )}
      
      {/* عداد المشاهدين */}
      {showAll && facility?.id && (
        <ViewersCounter facilityId={facility.id} />
      )}
    </div>
  );
}

export default {
  ScarcityCounter,
  ViewersCounter,
  OfferCountdown,
  MostBookedBadge,
  VerifiedBadge,
  SavingsBadge,
  RecentBookingsNotification,
  MahfalGuarantee,
  TrustBar,
};
