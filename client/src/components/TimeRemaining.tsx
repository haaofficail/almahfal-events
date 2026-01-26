import { useEffect, useState } from "react";
import { Clock, AlertTriangle, CheckCircle, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

interface TimeRemainingProps {
  dueDate: Date | string | null | undefined;
  completedAt?: Date | string | null;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
  className?: string;
}

interface TimeInfo {
  text: string;
  status: "overdue" | "today" | "soon" | "normal" | "completed";
  days: number;
  hours: number;
}

function calculateTimeRemaining(dueDate: Date | string | null | undefined, completedAt?: Date | string | null): TimeInfo {
  // إذا كانت المهمة مكتملة
  if (completedAt) {
    return {
      text: "مكتملة",
      status: "completed",
      days: 0,
      hours: 0,
    };
  }

  // إذا لم يكن هناك تاريخ استحقاق
  if (!dueDate) {
    return {
      text: "بدون موعد",
      status: "normal",
      days: 0,
      hours: 0,
    };
  }

  const now = new Date();
  const due = new Date(dueDate);
  const diffMs = due.getTime() - now.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

  // متأخر
  if (diffMs < 0) {
    const overdueDays = Math.abs(diffDays);
    const overdueHours = Math.abs(diffHours);
    
    if (overdueDays > 0) {
      return {
        text: `متأخر ${overdueDays} يوم`,
        status: "overdue",
        days: overdueDays,
        hours: overdueHours,
      };
    } else if (overdueHours > 0) {
      return {
        text: `متأخر ${overdueHours} ساعة`,
        status: "overdue",
        days: 0,
        hours: overdueHours,
      };
    } else {
      return {
        text: "متأخر",
        status: "overdue",
        days: 0,
        hours: 0,
      };
    }
  }

  // اليوم
  if (diffDays === 0) {
    if (diffHours > 0) {
      return {
        text: `باقي ${diffHours} ساعة`,
        status: "today",
        days: 0,
        hours: diffHours,
      };
    } else if (diffMinutes > 0) {
      return {
        text: `باقي ${diffMinutes} دقيقة`,
        status: "today",
        days: 0,
        hours: 0,
      };
    } else {
      return {
        text: "الآن!",
        status: "today",
        days: 0,
        hours: 0,
      };
    }
  }

  // قريب (أقل من 3 أيام)
  if (diffDays <= 3) {
    if (diffDays === 1) {
      return {
        text: "غداً",
        status: "soon",
        days: 1,
        hours: diffHours,
      };
    }
    return {
      text: `باقي ${diffDays} أيام`,
      status: "soon",
      days: diffDays,
      hours: diffHours,
    };
  }

  // عادي (أكثر من 3 أيام)
  if (diffDays <= 7) {
    return {
      text: `باقي ${diffDays} أيام`,
      status: "normal",
      days: diffDays,
      hours: diffHours,
    };
  }

  // أسابيع
  const weeks = Math.floor(diffDays / 7);
  if (weeks < 4) {
    return {
      text: weeks === 1 ? "باقي أسبوع" : `باقي ${weeks} أسابيع`,
      status: "normal",
      days: diffDays,
      hours: diffHours,
    };
  }

  // أشهر
  const months = Math.floor(diffDays / 30);
  return {
    text: months === 1 ? "باقي شهر" : `باقي ${months} أشهر`,
    status: "normal",
    days: diffDays,
    hours: diffHours,
  };
}

export function TimeRemaining({ 
  dueDate, 
  completedAt,
  size = "md", 
  showIcon = true,
  className 
}: TimeRemainingProps) {
  const [timeInfo, setTimeInfo] = useState<TimeInfo>(() => 
    calculateTimeRemaining(dueDate, completedAt)
  );

  useEffect(() => {
    // تحديث العداد كل دقيقة
    const interval = setInterval(() => {
      setTimeInfo(calculateTimeRemaining(dueDate, completedAt));
    }, 60000);

    // تحديث فوري عند تغيير التاريخ
    setTimeInfo(calculateTimeRemaining(dueDate, completedAt));

    return () => clearInterval(interval);
  }, [dueDate, completedAt]);

  const sizeClasses = {
    sm: "text-xs px-2 py-0.5 gap-1",
    md: "text-sm px-3 py-1 gap-1.5",
    lg: "text-base px-4 py-2 gap-2",
  };

  const iconSizes = {
    sm: 12,
    md: 14,
    lg: 18,
  };

  const statusStyles = {
    overdue: "bg-red-100 text-red-700 border-red-200",
    today: "bg-amber-100 text-amber-700 border-amber-200",
    soon: "bg-orange-100 text-orange-700 border-orange-200",
    normal: "bg-slate-100 text-slate-600 border-slate-200",
    completed: "bg-green-100 text-green-700 border-green-200",
  };

  const StatusIcon = {
    overdue: AlertTriangle,
    today: Clock,
    soon: Clock,
    normal: Calendar,
    completed: CheckCircle,
  }[timeInfo.status];

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border font-medium",
        sizeClasses[size],
        statusStyles[timeInfo.status],
        className
      )}
    >
      {showIcon && <StatusIcon size={iconSizes[size]} />}
      <span>{timeInfo.text}</span>
    </div>
  );
}

// مكون عداد كبير للصفحات
export function TimeRemainingBanner({ 
  dueDate, 
  completedAt,
  eventName,
  className 
}: TimeRemainingProps & { eventName?: string }) {
  const [timeInfo, setTimeInfo] = useState<TimeInfo>(() => 
    calculateTimeRemaining(dueDate, completedAt)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeInfo(calculateTimeRemaining(dueDate, completedAt));
    }, 60000);
    setTimeInfo(calculateTimeRemaining(dueDate, completedAt));
    return () => clearInterval(interval);
  }, [dueDate, completedAt]);

  if (!dueDate && !completedAt) return null;

  const bannerStyles = {
    overdue: "from-red-500 to-red-600",
    today: "from-amber-500 to-amber-600",
    soon: "from-orange-500 to-orange-600",
    normal: "from-slate-500 to-slate-600",
    completed: "from-green-500 to-green-600",
  };

  return (
    <div
      className={cn(
        "bg-gradient-to-r text-white rounded-xl p-4 shadow-lg",
        bannerStyles[timeInfo.status],
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div>
          {eventName && (
            <p className="text-white/80 text-sm mb-1">{eventName}</p>
          )}
          <p className="text-2xl font-bold">{timeInfo.text}</p>
          {dueDate && timeInfo.status !== "completed" && (
            <p className="text-white/70 text-sm mt-1">
              {new Date(dueDate).toLocaleDateString("ar-SA", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          )}
        </div>
        <div className="text-white/30">
          {timeInfo.status === "completed" ? (
            <CheckCircle size={48} />
          ) : timeInfo.status === "overdue" ? (
            <AlertTriangle size={48} />
          ) : (
            <Clock size={48} />
          )}
        </div>
      </div>
    </div>
  );
}

// مكون عداد مصغر للقوائم
export function TimeRemainingCompact({ 
  dueDate, 
  completedAt,
  className 
}: TimeRemainingProps) {
  const [timeInfo, setTimeInfo] = useState<TimeInfo>(() => 
    calculateTimeRemaining(dueDate, completedAt)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeInfo(calculateTimeRemaining(dueDate, completedAt));
    }, 60000);
    setTimeInfo(calculateTimeRemaining(dueDate, completedAt));
    return () => clearInterval(interval);
  }, [dueDate, completedAt]);

  const statusColors = {
    overdue: "text-red-600",
    today: "text-amber-600",
    soon: "text-orange-600",
    normal: "text-slate-500",
    completed: "text-green-600",
  };

  return (
    <span className={cn("text-xs font-medium", statusColors[timeInfo.status], className)}>
      {timeInfo.text}
    </span>
  );
}

export default TimeRemaining;
