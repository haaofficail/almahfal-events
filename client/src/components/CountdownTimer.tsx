import { useEffect, useState } from "react";

export interface CountdownTimerProps {
  targetDate: Date;
  size?: "sm" | "md" | "lg";
  showLabels?: boolean;
  onExpire?: () => void;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
}

function calculateTimeRemaining(targetDate: Date): TimeRemaining {
  const now = new Date().getTime();
  const target = new Date(targetDate).getTime();
  const total = target - now;

  if (total <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
  }

  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  const hours = Math.floor((total % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((total % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((total % (1000 * 60)) / 1000);

  return { days, hours, minutes, seconds, total };
}

export function CountdownTimer({
  targetDate,
  size = "md",
  showLabels = true,
  onExpire
}: CountdownTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining>(
    calculateTimeRemaining(targetDate)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = calculateTimeRemaining(targetDate);
      setTimeRemaining(remaining);

      if (remaining.total <= 0 && onExpire) {
        onExpire();
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate, onExpire]);

  // تحديد الحجم
  const sizeClasses = {
    sm: {
      container: "gap-2",
      circle: "w-12 h-12 text-sm",
      number: "text-lg",
      label: "text-[10px]"
    },
    md: {
      container: "gap-3",
      circle: "w-16 h-16 text-base",
      number: "text-2xl",
      label: "text-xs"
    },
    lg: {
      container: "gap-4",
      circle: "w-20 h-20 text-lg",
      number: "text-3xl",
      label: "text-sm"
    }
  };

  const classes = sizeClasses[size];

  // تحديد اللون حسب الوقت المتبقي (عنابي فقط)
  const getColorClass = () => {
    const daysLeft = timeRemaining.days;
    if (daysLeft > 30) return "from-[var(--mahfal-primary)] to-[var(--mahfal-primary-light)]";
    if (daysLeft > 7) return "from-[var(--mahfal-primary-light)] to-[var(--mahfal-primary)]";
    if (daysLeft > 0) return "from-[var(--mahfal-primary)] to-red-600";
    return "from-gray-500 to-gray-600";
  };

  const colorClass = getColorClass();

  if (timeRemaining.total <= 0) {
    return (
      <div className="text-center">
        <div className={`inline-flex items-center justify-center ${classes.circle} rounded-full bg-gradient-to-br from-gray-500 to-gray-600 text-white font-bold shadow-lg`}>
          <span className={classes.number}>🎉</span>
        </div>
        {showLabels && (
          <p className="mt-2 text-sm text-gray-400">انتهى الوقت</p>
        )}
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center ${classes.container}`}>
      {/* الأيام */}
      <div className="flex flex-col items-center">
        <div className={`relative ${classes.circle} rounded-full bg-gradient-to-br ${colorClass} flex items-center justify-center text-white font-bold shadow-lg ring-2 ring-white/20 backdrop-blur-sm`}>
          <span className={classes.number}>{timeRemaining.days}</span>
        </div>
        {showLabels && (
          <span className={`mt-1 ${classes.label} text-gray-400 font-medium`}>
            {timeRemaining.days === 1 ? "يوم" : "أيام"}
          </span>
        )}
      </div>

      {/* الساعات */}
      <div className="flex flex-col items-center">
        <div className={`relative ${classes.circle} rounded-full bg-gradient-to-br ${colorClass} flex items-center justify-center text-white font-bold shadow-lg ring-2 ring-white/20 backdrop-blur-sm`}>
          <span className={classes.number}>{timeRemaining.hours}</span>
        </div>
        {showLabels && (
          <span className={`mt-1 ${classes.label} text-gray-400 font-medium`}>
            {timeRemaining.hours === 1 ? "ساعة" : "ساعات"}
          </span>
        )}
      </div>

      {/* الدقائق */}
      <div className="flex flex-col items-center">
        <div className={`relative ${classes.circle} rounded-full bg-gradient-to-br ${colorClass} flex items-center justify-center text-white font-bold shadow-lg ring-2 ring-white/20 backdrop-blur-sm`}>
          <span className={classes.number}>{timeRemaining.minutes}</span>
        </div>
        {showLabels && (
          <span className={`mt-1 ${classes.label} text-gray-400 font-medium`}>
            {timeRemaining.minutes === 1 ? "دقيقة" : "دقائق"}
          </span>
        )}
      </div>

      {/* الثواني */}
      <div className="flex flex-col items-center">
        <div className={`relative ${classes.circle} rounded-full bg-gradient-to-br ${colorClass} flex items-center justify-center text-white font-bold shadow-lg ring-2 ring-white/20 backdrop-blur-sm animate-pulse`}>
          <span className={classes.number}>{timeRemaining.seconds}</span>
        </div>
        {showLabels && (
          <span className={`mt-1 ${classes.label} text-gray-400 font-medium`}>
            {timeRemaining.seconds === 1 ? "ثانية" : "ثواني"}
          </span>
        )}
      </div>
    </div>
  );
}

export default CountdownTimer;
