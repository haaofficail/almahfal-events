/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * مكون الدليل التفاعلي (Onboarding)
 * Interactive Onboarding Component
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { 
  X, ChevronLeft, ChevronRight, Check,
  Calendar, ShoppingBag, Bell, Star, Wallet, Settings
} from "lucide-react";

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}

interface OnboardingProps {
  variant: 'mahfal' | 'nasaq';
  onComplete: () => void;
  storageKey?: string;
}

// خطوات محفل (العملاء)
const mahfalSteps: OnboardingStep[] = [
  {
    id: 'welcome',
    title: 'مرحباً بك في محفل',
    description: 'منصتك الشاملة لتنظيم المناسبات والحفلات. دعنا نأخذك في جولة سريعة.',
    icon: <Star className="w-8 h-8" />,
    color: "var(--mahfal-primary)",
  },
  {
    id: 'marketplace',
    title: 'تصفح السوق',
    description: 'اكتشف أفضل مقدمي الخدمات من قاعات وتصوير وضيافة وغيرها.',
    icon: <ShoppingBag className="w-8 h-8" />,
    color: "var(--mahfal-primary-light)",
  },
  {
    id: 'booking',
    title: 'احجز بسهولة',
    description: 'اختر الخدمة المناسبة واحجز موعدك بخطوات بسيطة.',
    icon: <Calendar className="w-8 h-8" />,
    color: "var(--green-500)",
  },
  {
    id: 'notifications',
    title: 'تنبيهات فورية',
    description: 'احصل على إشعارات بحالة حجوزاتك وعروض حصرية.',
    icon: <Bell className="w-8 h-8" />,
    color: 'var(--mahfal-primary)',
  },
];

// خطوات نسق (الموردين)
const nasaqSteps: OnboardingStep[] = [
  {
    id: 'welcome',
    title: 'مرحباً بك في نسق',
    description: 'نظامك المتكامل لإدارة أعمالك. دعنا نأخذك في جولة سريعة.',
    icon: <Star className="w-8 h-8" />,
    color: "var(--souq-primary-light)",
  },
  {
    id: 'bookings',
    title: 'إدارة الحجوزات',
    description: 'استقبل وأدر حجوزاتك بكفاءة مع منع التضارب التلقائي.',
    icon: <Calendar className="w-8 h-8" />,
    color: 'var(--mahfal-primary)',
  },
  {
    id: 'wallet',
    title: 'المحفظة المالية',
    description: 'تتبع إيراداتك ومصروفاتك واسحب أرباحك بسهولة.',
    icon: <Wallet className="w-8 h-8" />,
    color: "var(--green-500)",
  },
  {
    id: 'settings',
    title: 'خصص نظامك',
    description: 'اضبط إعداداتك وأضف خدماتك وحدد أسعارك.',
    icon: <Settings className="w-8 h-8" />,
    color: "var(--yellow-500)",
  },
];

export default function Onboarding({ variant, onComplete, storageKey }: OnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  
  const steps = variant === 'nasaq' ? nasaqSteps : mahfalSteps;
  const primaryColor = variant === 'nasaq' ? "var(--souq-primary-light)" : "var(--mahfal-primary)";
  const gradient = variant === 'nasaq' 
    ? 'linear-gradient(to left, var(--nasaq-primary), var(--nasaq-primary-hover))'
    : 'linear-gradient(135deg, var(--mahfal-primary) 0%, var(--mahfal-gradient-end) 100%)';

  useEffect(() => {
    // التحقق من localStorage إذا كان المستخدم قد أكمل الدليل
    if (storageKey) {
      const completed = localStorage.getItem(storageKey);
      if (completed === 'true') {
        setIsVisible(false);
      }
    }
  }, [storageKey]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    if (storageKey) {
      localStorage.setItem(storageKey, 'true');
    }
    setIsVisible(false);
    onComplete();
  };

  const handleSkip = () => {
    handleComplete();
  };

  if (!isVisible) return null;

  const step = steps[currentStep];

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}
      dir="rtl"
    >
      <div 
        className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl"
        style={{ boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}
      >
        {/* Header */}
        <div 
          className="relative h-48 flex items-center justify-center"
          style={{ background: gradient }}
        >
          <button
            onClick={handleSkip}
            className="absolute top-4 left-4 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          
          <div 
            className="w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center text-white"
            style={{ boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)' }}
          >
            {step.icon}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 text-center">
          <h2 className="text-xl font-bold text-foreground mb-2">
            {step.title}
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            {step.description}
          </p>
        </div>

        {/* Progress Dots */}
        <div className="flex justify-center gap-2 pb-4">
          {steps.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentStep(index)}
              className="w-2 h-2 rounded-full transition-all"
              style={{
                backgroundColor: index === currentStep ? primaryColor : "var(--border)",
                width: index === currentStep ? '24px' : '8px',
              }}
            />
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between p-4 border-t border-border">
          <Button
            variant="ghost"
            onClick={handlePrev}
            disabled={currentStep === 0}
            className="text-muted-foreground"
          >
            <ChevronRight className="w-4 h-4 ml-1" />
            السابق
          </Button>

          <Button
            onClick={handleNext}
            className="text-white px-6"
            style={{ background: gradient }}
          >
            {currentStep === steps.length - 1 ? (
              <>
                <Check className="w-4 h-4 ml-1" />
                ابدأ الآن
              </>
            ) : (
              <>
                التالي
                <ChevronLeft className="w-4 h-4 mr-1" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

// Hook للتحقق من حالة الـ Onboarding
export function useOnboarding(key: string) {
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    const completed = localStorage.getItem(key);
    if (completed !== 'true') {
      setShowOnboarding(true);
    }
  }, [key]);

  const completeOnboarding = () => {
    localStorage.setItem(key, 'true');
    setShowOnboarding(false);
  };

  const resetOnboarding = () => {
    localStorage.removeItem(key);
    setShowOnboarding(true);
  };

  return { showOnboarding, completeOnboarding, resetOnboarding };
}
