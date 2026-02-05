import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { 
  ArrowRight, Check, Calendar, 
  Clock, DollarSign, Users, Sparkles,
  Plus, AlertCircle, CheckCircle2, Trash2,
  Wallet, Target, TrendingUp, TrendingDown,
  Lightbulb, ChevronDown, ChevronUp, PieChart,
  Zap, Calculator, Settings2
} from "lucide-react";
import TaskListUnified, { UnifiedTask, getCategoryConfig } from "@/components/TaskListUnified";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { EventTemplate, TemplateTask } from "../../../shared/template-types";
import TaskOffersSheet from "@/components/TaskOffersSheet";

// تنسيق الأرقام
const formatNumber = (num: number) => {
  return Math.round(num).toLocaleString("ar-SA");
};

// تحويل الأرقام العربية للإنجليزية
const convertArabicToEnglishNumbers = (str: string): string => {
  const arabicNumbers = '٠١٢٣٤٥٦٧٨٩';
  const englishNumbers = '0123456789';
  let result = str;
  for (let i = 0; i < arabicNumbers.length; i++) {
    result = result.replace(new RegExp(arabicNumbers[i], 'g'), englishNumbers[i]);
  }
  return result;
};

// معالجة إدخال الأرقام (تقبل عربي وإنجليزي)
const parseNumberInput = (value: string): number => {
  const converted = convertArabicToEnglishNumbers(value);
  const cleaned = converted.replace(/[^0-9.]/g, '');
  return parseFloat(cleaned) || 0;
};

// ألوان الفئات للرسم البياني
const categoryColors: Record<string, string> = {
  venue: "var(--mahfal-primary)",
  catering: "#D4A574",
  food: "#D4A574",
  drinks: "#8B7355",
  decor: "#C9A86C",
  flowers: "#E8B4B8",
  photography: "#6B8E9F",
  documentation: "#6B8E9F",
  entertainment: "#9B7EBD",
  technical: "#5C6BC0",
  transport: "#607D8B",
  attire: "#AB47BC",
  gifts: "#FF7043",
  admin: "#78909C",
  coordination: "#78909C",
  other: "#9E9E9E",
};

export default function PlanTemplateDetails() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const getLoginUrl = () => `/api/oauth/login?redirect=${encodeURIComponent("/plan/details")}`;

  // القالب المختار
  const [template, setTemplate] = useState<EventTemplate | null>(null);
  
  // نوع التخطيط: بميزانية مسبقة أو بدون أو ذكي
  const [planningMode, setPlanningMode] = useState<"with-budget" | "without-budget" | "smart-budget" | null>(null);
  
  // مرحلة الميزانية الذكية
  const [smartBudgetStep, setSmartBudgetStep] = useState<"input" | "services" | "suggestions" | "customize">("input");
  const [smartBudgetAmount, setSmartBudgetAmount] = useState(0);
  const [suggestedDistribution, setSuggestedDistribution] = useState<Record<string, number>>({});
  const [selectedServices, setSelectedServices] = useState<Set<string>>(new Set());
  const [isPeakSeason, setIsPeakSeason] = useState(false);

  // قائمة الخدمات الافتراضية مع أسعار السوق
  const defaultServices = [
    { id: 'venue', name: 'قاعة / مكان الحفل', icon: '🏛️', minPrice: 15000, maxPrice: 35000, perGuest: false, essential: true, description: 'قاعة فندقية أو صالة أفراح' },
    { id: 'catering', name: 'ضيافة وطعام', icon: '🍽️', minPrice: 150, maxPrice: 350, perGuest: true, essential: true, description: 'بوفيه أو عشاء مع المشروبات' },
    { id: 'photography', name: 'تصوير فوتوغرافي', icon: '📸', minPrice: 3000, maxPrice: 10000, perGuest: false, essential: true, description: 'مصور محترف + ألبوم' },
    { id: 'videography', name: 'تصوير فيديو', icon: '🎬', minPrice: 5000, maxPrice: 18000, perGuest: false, essential: false, description: 'تصوير سينمائي + مونتاج' },
    { id: 'decor', name: 'ديكور وتجهيزات', icon: '✨', minPrice: 5000, maxPrice: 25000, perGuest: false, essential: true, description: 'كوشة، إضاءة، طاولات' },
    { id: 'flowers', name: 'زهور وتنسيقات', icon: '💐', minPrice: 2000, maxPrice: 10000, perGuest: false, essential: false, description: 'بوكيهات وتنسيقات زهور' },
    { id: 'entertainment', name: 'ترفيه وموسيقى', icon: '🎵', minPrice: 3000, maxPrice: 15000, perGuest: false, essential: false, description: 'فرقة، DJ، أو عازف' },
    { id: 'attire_bride', name: 'فستان العروس', icon: '👰', minPrice: 5000, maxPrice: 30000, perGuest: false, essential: true, description: 'فستان + إكسسوارات' },
    { id: 'attire_groom', name: 'بدلة العريس', icon: '🤵', minPrice: 2000, maxPrice: 8000, perGuest: false, essential: true, description: 'بدلة + إكسسوارات' },
    { id: 'makeup', name: 'مكياج وتسريحة', icon: '💄', minPrice: 1500, maxPrice: 5000, perGuest: false, essential: true, description: 'مكياج + تسريحة للعروس' },
    { id: 'transport', name: 'نقل ومواصلات', icon: '🚗', minPrice: 1000, maxPrice: 5000, perGuest: false, essential: false, description: 'سيارة العروسين + نقل الضيوف' },
    { id: 'invitations', name: 'دعوات وبطاقات', icon: '💌', minPrice: 500, maxPrice: 3000, perGuest: false, essential: false, description: 'تصميم وطباعة الدعوات' },
    { id: 'cake', name: 'كيكة الزفاف', icon: '🎂', minPrice: 1000, maxPrice: 5000, perGuest: false, essential: false, description: 'كيكة مخصصة متعددة الطبقات' },
    { id: 'gifts', name: 'هدايا وتوزيعات', icon: '🎁', minPrice: 1000, maxPrice: 5000, perGuest: false, essential: false, description: 'توزيعات للضيوف' },
    { id: 'coordinator', name: 'منسق حفلات', icon: '📋', minPrice: 2000, maxPrice: 8000, perGuest: false, essential: false, description: 'تنسيق وإدارة يوم الحفل' },
  ];

  // حساب سعر الخدمة مع مراعاة الذروة وعدد الضيوف
  const getServicePrice = (service: typeof defaultServices[0], type: 'min' | 'max' | 'avg') => {
    let price = type === 'min' ? service.minPrice : type === 'max' ? service.maxPrice : (service.minPrice + service.maxPrice) / 2;
    
    // إذا كان السعر للضيف الواحد
    if (service.perGuest) {
      price = price * guestCount;
    }
    
    // زيادة 25% في موسم الذروة
    if (isPeakSeason) {
      price = price * 1.25;
    }
    
    return Math.round(price);
  };

  // خوارزمية النصائح الذكية المتغيرة
  const generateSmartTips = () => {
    const tips: { type: 'saving' | 'upgrade' | 'info' | 'warning'; text: string; action?: () => void; savings?: number }[] = [];
    
    // حساب التكلفة الحالية
    const currentCost = defaultServices
      .filter(s => selectedServices.has(s.id))
      .reduce((sum, s) => sum + getServicePrice(s, 'avg'), 0);
    
    const budgetDiff = smartBudgetAmount - currentCost;
    const isOverBudget = budgetDiff < 0;
    
    // اقتراحات التوفير إذا تجاوز الميزانية
    if (isOverBudget) {
      // ترتيب الخدمات غير الأساسية حسب السعر (الأغلى أولاً)
      const nonEssentialSelected = defaultServices
        .filter(s => selectedServices.has(s.id) && !s.essential)
        .map(s => ({ ...s, avgPrice: getServicePrice(s, 'avg') }))
        .sort((a, b) => b.avgPrice - a.avgPrice);
      
      let remainingToSave = Math.abs(budgetDiff);
      
      for (const service of nonEssentialSelected) {
        if (remainingToSave <= 0) break;
        
        const savingAmount = service.avgPrice;
        const wouldReachBudget = savingAmount >= remainingToSave;
        
        tips.push({
          type: 'saving',
          text: wouldReachBudget 
            ? `لو ألغيت ${service.name} توفر ${formatNumber(savingAmount)} ر.س وتوصل لميزانيتك ✓`
            : `لو ألغيت ${service.name} توفر ${formatNumber(savingAmount)} ر.س`,
          savings: savingAmount,
          action: () => {
            setSelectedServices(prev => {
              const newSet = new Set(prev);
              newSet.delete(service.id);
              return newSet;
            });
          }
        });
        
        remainingToSave -= savingAmount;
      }
      
      // نصيحة تقليل الضيوف إذا كانت الضيافة مختارة
      if (selectedServices.has('catering') && guestCount > 30) {
        const cateringService = defaultServices.find(s => s.id === 'catering')!;
        const savingPerGuest = (cateringService.minPrice + cateringService.maxPrice) / 2 * (isPeakSeason ? 1.25 : 1);
        const guestsToReduce = Math.min(20, Math.ceil(Math.abs(budgetDiff) / savingPerGuest));
        const potentialSaving = Math.round(guestsToReduce * savingPerGuest);
        
        if (potentialSaving > 0) {
          tips.push({
            type: 'saving',
            text: `لو قللت ${guestsToReduce} ضيف توفر ~${formatNumber(potentialSaving)} ر.س`,
            savings: potentialSaving,
            action: () => setGuestCount(Math.max(10, guestCount - guestsToReduce))
          });
        }
      }
      
      // نصيحة إلغاء موسم الذروة
      if (isPeakSeason) {
        const savingFromPeak = Math.round(currentCost * 0.2); // 20% توفير
        tips.push({
          type: 'saving',
          text: `لو غيرت موعد الحفل لغير موسم الذروة توفر ~${formatNumber(savingFromPeak)} ر.س`,
          savings: savingFromPeak,
          action: () => setIsPeakSeason(false)
        });
      }
    }
    
    // اقتراحات الترقية إذا في ميزانية متبقية
    if (!isOverBudget && budgetDiff > 1000) {
      const unselectedServices = defaultServices
        .filter(s => !selectedServices.has(s.id))
        .map(s => ({ ...s, avgPrice: getServicePrice(s, 'avg') }))
        .filter(s => s.avgPrice <= budgetDiff)
        .sort((a, b) => a.avgPrice - b.avgPrice);
      
      for (const service of unselectedServices.slice(0, 3)) {
        tips.push({
          type: 'upgrade',
          text: `لو زدت ${formatNumber(service.avgPrice)} ر.س تقدر تضيف ${service.name} ${service.icon}`,
          action: () => {
            setSelectedServices(prev => {
              const newSet = new Set(prev);
              newSet.add(service.id);
              return newSet;
            });
          }
        });
      }
    }
    
    // نصائح معلوماتية
    if (currentCost > 0) {
      const costPerGuest = Math.round(currentCost / guestCount);
      const avgCostPerGuest = isPeakSeason ? 375 : 300; // متوسط السوق
      
      if (costPerGuest > avgCostPerGuest * 1.5) {
        tips.push({
          type: 'info',
          text: `التكلفة للضيف (${formatNumber(costPerGuest)} ر.س) أعلى من متوسط السوق (${formatNumber(avgCostPerGuest)} ر.س)`
        });
      } else if (costPerGuest < avgCostPerGuest * 0.7) {
        tips.push({
          type: 'info',
          text: `ميزانيتك اقتصادية جداً! التكلفة للضيف ${formatNumber(costPerGuest)} ر.س`
        });
      }
    }
    
    // تحذير إذا لم يختر خدمات أساسية
    const missingEssentials = defaultServices.filter(s => s.essential && !selectedServices.has(s.id));
    if (missingEssentials.length > 0 && selectedServices.size > 0) {
      tips.push({
        type: 'warning',
        text: `لم تختر: ${missingEssentials.map(s => s.name).join('، ')}`
      });
    }
    
    return tips;
  };
  
  // بيانات المناسبة
  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [guestCount, setGuestCount] = useState(50);
  const [budget, setBudget] = useState(0);
  
  // المهام المختارة
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  
  // حالة تعديل المهام
  const [customTaskCosts, setCustomTaskCosts] = useState<Record<string, number>>({});
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  
  // المهام المحذوفة (أرشيف)
  const [archivedTasks, setArchivedTasks] = useState<Set<string>>(new Set());
  
  // المهام المخصصة الجديدة
  const [customTasks, setCustomTasks] = useState<TemplateTask[]>([]);
  
  // نافذة إضافة مهمة جديدة
  const [showAddTaskDialog, setShowAddTaskDialog] = useState(false);
  const [newTaskName, setNewTaskName] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState("other");
  const [newTaskCost, setNewTaskCost] = useState(0);
  const [newTaskNotes, setNewTaskNotes] = useState("");
  
  // نافذة تعديل مهمة
  const [showEditTaskDialog, setShowEditTaskDialog] = useState(false);
  const [editingTask, setEditingTask] = useState<TemplateTask | null>(null);
  const [editTaskName, setEditTaskName] = useState("");
  const [editTaskCost, setEditTaskCost] = useState(0);
  const [editTaskNotes, setEditTaskNotes] = useState("");
  
  // عرض تفاصيل الميزانية
  const [showBudgetDetails, setShowBudgetDetails] = useState(false);
  
  // نافذة العروض
  const [showOffersSheet, setShowOffersSheet] = useState(false);
  const [selectedTaskForOffer, setSelectedTaskForOffer] = useState<TemplateTask | null>(null);
  const [taskOffers, setTaskOffers] = useState<Record<string, { offerId: number; offerTitle: string; offerPrice: number }>>({});
  
  // أنيميشن الأرقام
  const [animatedCost, setAnimatedCost] = useState(0);
  
  // mutation لإنشاء المناسبة
  const createEventMutation = trpc.tasks.createEvent.useMutation({
    onSuccess: (data) => {
      localStorage.removeItem("selectedTemplate");
      localStorage.setItem("pendingEventTasks", JSON.stringify({
        eventId: data.id,
        selectedTasks: Array.from(selectedTasks),
        archivedTasks: Array.from(archivedTasks),
        customCosts: customTaskCosts,
      }));
      navigate(`/events/${data.id}`);
    },
    onError: (error) => {
      console.error("Error creating event:", error);
      setIsSaving(false);
    },
  });

  // استرجاع القالب من localStorage
  useEffect(() => {
    const savedTemplate = localStorage.getItem("selectedTemplate");
    if (savedTemplate) {
      try {
        const parsed = JSON.parse(savedTemplate);
        setTemplate(parsed);
        setEventName(parsed.name);
        setBudget(0);
        const allTasks = new Set<string>(
          parsed.tasks.map((t: TemplateTask) => t.id)
        );
        setSelectedTasks(allTasks);
        setCustomTaskCosts({});
      } catch (e) {
        console.error("Error parsing template:", e);
        navigate("/plan/templates");
      }
    } else {
      navigate("/plan/templates");
    }
  }, []);

  // أسماء الفئات بالعربي
  const categoryNames: Record<string, string> = {
    venue: "المكان والقاعة",
    decor: "الديكور والتجهيزات",
    flowers: "الزهور والتنسيقات",
    technical: "الصوت والإضاءة",
    catering: "الضيافة والطعام",
    photography: "التصوير والتوثيق",
    videography: "تصوير الفيديو",
    entertainment: "الترفيه والموسيقى",
    attire: "الملابس والمظهر",
    attire_bride: "فستان العروس",
    attire_groom: "بدلة العريس",
    makeup: "المكياج والتسريحة",
    transport: "النقل والمواصلات",
    invitations: "الدعوات والبطاقات",
    cake: "كيكة الزفاف",
    honeymoon: "شهر العسل",
    gifts: "الهدايا والتذكارات",
    admin: "الإدارة والتنظيم",
    other: "أخرى",
    food: "الطعام والضيافة",
    equipment: "المعدات والأدوات",
    safety: "السلامة والأمان",
    activities: "الأنشطة والفعاليات",
    communication: "التواصل والدعوات",
    logistics: "اللوجستيات",
    media: "الإعلام والتغطية",
    protocol: "البروتوكول والتشريفات",
    bride: "العروس",
    groom: "العريس",
    coordination: "التنسيق والإدارة",
    health: "الصحة والسلامة",
    registration: "التسجيل والاستقبال",
    content: "المحتوى والبرنامج",
    speakers: "المتحدثون",
    marketing: "التسويق والإعلان",
    followup: "المتابعة",
    ceremony: "الحفل والمراسم",
    spiritual: "الجانب الروحي",
    charity: "العمل الخيري",
    volunteers: "المتطوعون",
    sports: "الرياضة",
    prizes: "الجوائز",
    participants: "المشاركون",
    camping: "التخييم",
    cooking: "الطبخ",
    games: "الألعاب",
    baby: "المولود",
    family: "العائلة",
    religious: "الجانب الديني",
    graduation: "التخرج",
    academic: "الجانب الأكاديمي",
    celebration: "الاحتفال",
    memories: "الذكريات",
    drinks: "المشروبات",
    program: "البرنامج",
    setup: "التجهيز",
    cleaning: "التنظيف",
    documentation: "التوثيق",
    seating: "الجلوس",
    parking: "المواقف",
    security: "الأمن",
    medical: "الطبي",
    vip: "كبار الشخصيات",
    reception: "الاستقبال",
    permits: "التصاريح",
    supplies: "المستلزمات",
    budget: "الميزانية",
    contracts: "العقود",
    insurance: "التأمين",
    weather: "الطقس",
    backup: "الخطة البديلة",
    personal: "الشخصي",
    social: "الاجتماعي",
    corporate: "الشركات",
    planning: "التخطيط",
    outdoor: "الأنشطة الخارجية",
    national: "الوطني",
  };

  // الفئات التي تتأثر بعدد الضيوف
  const guestDependentCategories = ['catering', 'food', 'drinks', 'desserts', 'الضيافة', 'الضيافة والطعام', 'الطعام', 'المشروبات'];
  
  // حساب التكلفة المعدلة بناءً على عدد الضيوف
  const getAdjustedCost = (task: TemplateTask): number => {
    if (customTaskCosts[task.id] !== undefined) {
      return customTaskCosts[task.id];
    }
    
    const baseCost = task.estimatedCost?.min || 0;
    const baseGuests = template?.estimatedGuests?.min || 50;
    
    if (guestDependentCategories.includes(task.category.toLowerCase())) {
      const costPerGuest = baseCost / baseGuests;
      return Math.round(costPerGuest * guestCount);
    }
    
    return baseCost;
  };

  // حساب التكلفة الإجمالية
  const totalCost = useMemo(() => {
    if (!template) return 0;
    const allTasks = [...template.tasks, ...customTasks];
    return allTasks
      .filter(t => selectedTasks.has(t.id) && !archivedTasks.has(t.id))
      .reduce((sum, t) => sum + getAdjustedCost(t), 0);
  }, [template, selectedTasks, customTaskCosts, guestCount, customTasks, archivedTasks]);

  // أنيميشن للتكلفة
  useEffect(() => {
    const duration = 400;
    const steps = 15;
    const stepDuration = duration / steps;
    const diff = totalCost - animatedCost;
    const step = diff / steps;
    
    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      if (currentStep >= steps) {
        setAnimatedCost(totalCost);
        clearInterval(interval);
      } else {
        setAnimatedCost(prev => prev + step);
      }
    }, stepDuration);

    return () => clearInterval(interval);
  }, [totalCost]);

  // حساب التكاليف حسب الفئة
  const categoryCosts = useMemo(() => {
    if (!template) return [];
    const allTasks = [...template.tasks, ...customTasks];
    const costs: Record<string, { cost: number; count: number }> = {};
    
    allTasks
      .filter(t => selectedTasks.has(t.id) && !archivedTasks.has(t.id))
      .forEach(task => {
        const category = task.category || "other";
        if (!costs[category]) {
          costs[category] = { cost: 0, count: 0 };
        }
        costs[category].cost += getAdjustedCost(task);
        costs[category].count++;
      });
    
    return Object.entries(costs)
      .map(([category, data]) => ({
        category,
        categoryName: categoryNames[category] || category,
        cost: data.cost,
        taskCount: data.count,
      }))
      .sort((a, b) => b.cost - a.cost);
  }, [template, selectedTasks, customTaskCosts, guestCount, customTasks, archivedTasks]);

  // حالة الميزانية
  const budgetStatus = useMemo(() => {
    if (budget === 0 || planningMode === "without-budget") {
      return { status: "none" as const, percentage: 0, remaining: 0 };
    }
    
    const percentage = (totalCost / budget) * 100;
    const remaining = budget - totalCost;
    
    if (percentage <= 70) {
      return { status: "excellent" as const, percentage, remaining };
    } else if (percentage <= 90) {
      return { status: "good" as const, percentage, remaining };
    } else if (percentage <= 100) {
      return { status: "warning" as const, percentage, remaining };
    } else {
      return { status: "exceeded" as const, percentage, remaining };
    }
  }, [budget, totalCost, planningMode]);

  // التوصيات الذكية المتغيرة
  const smartRecommendations = useMemo(() => {
    if (!template) return [];
    
    const recommendations: { 
      type: "save" | "warning" | "tip" | "upgrade"; 
      text: string;
      action?: () => void;
      priority: number;
    }[] = [];
    
    const allTasks = [...template.tasks, ...customTasks];
    const selectedTasksList = allTasks.filter(t => selectedTasks.has(t.id) && !archivedTasks.has(t.id));
    const unselectedTasks = allTasks.filter(t => !selectedTasks.has(t.id) && !archivedTasks.has(t.id));
    
    // 1. تحذير تجاوز الميزانية (أعلى أولوية)
    if (budgetStatus.status === "exceeded") {
      const overAmount = Math.abs(budgetStatus.remaining);
      recommendations.push({
        type: "warning",
        text: `تجاوزت الميزانية بـ ${formatNumber(overAmount)} ر.س`,
        priority: 1
      });
      
      // اقتراحات التوفير - المهام الأغلى أولاً
      const sortedByPrice = [...selectedTasksList]
        .map(t => ({ task: t, cost: getAdjustedCost(t) }))
        .sort((a, b) => b.cost - a.cost);
      
      let remainingToSave = overAmount;
      for (const item of sortedByPrice.slice(0, 3)) {
        if (remainingToSave <= 0) break;
        const wouldReachBudget = item.cost >= remainingToSave;
        recommendations.push({
          type: "save",
          text: wouldReachBudget 
            ? `لو ألغيت "${item.task.name}" توفر ${formatNumber(item.cost)} ر.س وتوصل لميزانيتك ✓`
            : `لو ألغيت "${item.task.name}" توفر ${formatNumber(item.cost)} ر.س`,
          action: () => toggleTask(item.task.id),
          priority: 2
        });
        remainingToSave -= item.cost;
      }
    }
    
    // 2. اقتراحات الترقية إذا في ميزانية متبقية
    if (budgetStatus.remaining > 1000 && budgetStatus.status !== "exceeded") {
      const affordableTasks = unselectedTasks
        .map(t => ({ task: t, cost: getAdjustedCost(t) }))
        .filter(item => item.cost > 0 && item.cost <= budgetStatus.remaining)
        .sort((a, b) => a.cost - b.cost);
      
      for (const item of affordableTasks.slice(0, 2)) {
        recommendations.push({
          type: "upgrade",
          text: `لو زدت ${formatNumber(item.cost)} ر.س تقدر تضيف "${item.task.name}"`,
          action: () => toggleTask(item.task.id),
          priority: 4
        });
      }
    }
    
    // 3. نصيحة الفئة المستهلكة
    if (categoryCosts.length > 0) {
      const topCategory = categoryCosts[0];
      if (topCategory && totalCost > 0 && topCategory.cost > totalCost * 0.4) {
        recommendations.push({
          type: "tip",
          text: `فئة "${topCategory.categoryName}" تستهلك ${Math.round((topCategory.cost / totalCost) * 100)}% من التكلفة`,
          priority: 5
        });
      }
    }
    
    // 4. نصيحة التكلفة للضيف
    if (guestCount > 0 && totalCost > 0) {
      const costPerGuest = totalCost / guestCount;
      if (costPerGuest > 500) {
        recommendations.push({
          type: "tip",
          text: `التكلفة للضيف ${formatNumber(Math.round(costPerGuest))} ر.س (المتوسط 200-400 ر.س)`,
          priority: 6
        });
      } else if (costPerGuest < 150 && totalCost > 0) {
        recommendations.push({
          type: "tip",
          text: `ميزانية اقتصادية! التكلفة للضيف ${formatNumber(Math.round(costPerGuest))} ر.س فقط`,
          priority: 6
        });
      }
    }
    
    // 5. نصيحة الميزانية المتبقية الكبيرة
    if (budgetStatus.status === "excellent" && budgetStatus.remaining > 10000) {
      recommendations.push({
        type: "tip",
        text: `لديك ${formatNumber(budgetStatus.remaining)} ر.س متبقية - يمكنك إضافة لمسات إضافية!`,
        priority: 7
      });
    }
    
    // 6. نصيحة تقليل الضيوف إذا تجاوز الميزانية
    if (budgetStatus.status === "exceeded" && guestCount > 30) {
      const cateringTasks = selectedTasksList.filter(t => 
        guestDependentCategories.includes(t.category.toLowerCase())
      );
      if (cateringTasks.length > 0) {
        const totalCateringCost = cateringTasks.reduce((sum, t) => sum + getAdjustedCost(t), 0);
        const costPerGuest = totalCateringCost / guestCount;
        const guestsToReduce = Math.min(20, Math.ceil(Math.abs(budgetStatus.remaining) / costPerGuest));
        const potentialSaving = Math.round(guestsToReduce * costPerGuest);
        
        if (potentialSaving > 0 && guestsToReduce > 0) {
          recommendations.push({
            type: "save",
            text: `لو قللت ${guestsToReduce} ضيف توفر ~${formatNumber(potentialSaving)} ر.س`,
            action: () => setGuestCount(Math.max(10, guestCount - guestsToReduce)),
            priority: 3
          });
        }
      }
    }
    
    // ترتيب حسب الأولوية وإرجاع أهم 5 نصائح
    return recommendations
      .sort((a, b) => a.priority - b.priority)
      .slice(0, 5);
  }, [template, customTasks, selectedTasks, archivedTasks, categoryCosts, totalCost, budget, guestCount, budgetStatus]);

  // تبديل اختيار مهمة
  const toggleTask = (taskId: string) => {
    setSelectedTasks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(taskId)) {
        newSet.delete(taskId);
      } else {
        newSet.add(taskId);
      }
      return newSet;
    });
  };

  // حفظ المشروع
  const [isSaving, setIsSaving] = useState(false);

  const handleCreateProject = () => {
    if (!user) {
      setShowLoginPrompt(true);
      return;
    }
    if (!template) return;

    setIsSaving(true);

    const allTasks = [...template.tasks, ...customTasks];
    const tasksToCreate = allTasks
      .filter(task => selectedTasks.has(task.id) && !archivedTasks.has(task.id))
      .map(task => ({
        id: task.id,
        name: task.name,
        category: task.category,
        daysBeforeEvent: task.daysBeforeEvent,
        estimatedCost: getAdjustedCost(task),
        notes: task.notes,
      }));

    createEventMutation.mutate({
      name: eventName,
      description: template.description,
      eventDate: eventDate || undefined,
      budget: planningMode === "with-budget" ? budget : totalCost,
      selectedTasks: tasksToCreate,
    });
  };
  
  // حذف مهمة (أرشفة)
  const handleArchiveTask = (taskId: string) => {
    setArchivedTasks(prev => new Set(Array.from(prev).concat(taskId)));
    setSelectedTasks(prev => {
      const newSet = new Set(prev);
      newSet.delete(taskId);
      return newSet;
    });
  };
  
  // استعادة مهمة من الأرشيف
  const handleRestoreTask = (taskId: string) => {
    setArchivedTasks(prev => {
      const newSet = new Set(prev);
      newSet.delete(taskId);
      return newSet;
    });
    setSelectedTasks(prev => new Set(Array.from(prev).concat(taskId)));
  };
  
  // إضافة مهمة مخصصة جديدة
  const handleAddCustomTask = () => {
    if (!newTaskName.trim()) return;
    
    const newTask: TemplateTask = {
      id: `custom-${Date.now()}`,
      name: newTaskName.trim(),
      category: newTaskCategory,
      priority: 2,
      daysBeforeEvent: 7,
      estimatedCost: { min: newTaskCost, max: newTaskCost },
      notes: newTaskNotes.trim() || undefined,
    };
    
    setCustomTasks(prev => [...prev, newTask]);
    setSelectedTasks(prev => new Set(Array.from(prev).concat(newTask.id)));
    setCustomTaskCosts(prev => ({ ...prev, [newTask.id]: newTaskCost }));
    
    setNewTaskName("");
    setNewTaskCategory("other");
    setNewTaskCost(0);
    setNewTaskNotes("");
    setShowAddTaskDialog(false);
  };
  
  // فتح نافذة تعديل مهمة
  const handleOpenEditTask = (task: TemplateTask) => {
    setEditingTask(task);
    setEditTaskName(task.name);
    setEditTaskCost(customTaskCosts[task.id] ?? getAdjustedCost(task));
    setEditTaskNotes(task.notes || "");
    setShowEditTaskDialog(true);
  };
  
  // حفظ تعديلات المهمة
  const handleSaveEditTask = () => {
    if (!editingTask) return;
    
    setCustomTaskCosts(prev => ({ ...prev, [editingTask.id]: editTaskCost }));
    
    if (editingTask.id.startsWith('custom-')) {
      setCustomTasks(prev => prev.map(t => 
        t.id === editingTask.id 
          ? { ...t, name: editTaskName, notes: editTaskNotes || undefined, estimatedCost: { min: editTaskCost, max: editTaskCost } }
          : t
      ));
    }
    
    setShowEditTaskDialog(false);
    setEditingTask(null);
  };



  // ألوان حالة الميزانية
  const statusColors = {
    none: { bg: "bg-gray-100", text: "text-gray-600", bar: "bg-gray-300", border: "border-gray-200" },
    excellent: { bg: "bg-green-50", text: "text-green-700", bar: "bg-green-500", border: "border-green-200" },
    good: { bg: "bg-blue-50", text: "text-blue-700", bar: "bg-blue-500", border: "border-blue-200" },
    warning: { bg: "bg-amber-50", text: "text-amber-700", bar: "bg-amber-500", border: "border-amber-200" },
    exceeded: { bg: "bg-red-50", text: "text-red-700", bar: "bg-red-500", border: "border-red-200" },
  };

  const colors = statusColors[budgetStatus.status];

  if (!template) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-[var(--mahfal-primary)] border-t-transparent rounded-full" />
      </div>
    );
  }

  // شاشة اختيار نوع التخطيط
  if (planningMode === null) {
    return (
      <div className="min-h-screen bg-[#FAFAFA]" dir="rtl">
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-sm border-b border-gray-100">
          <div className="container">
            <div className="flex items-center justify-between h-14">
              <Link href="/plan/templates">
                <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors">
                  <ArrowRight className="w-4 h-4" />
                  رجوع
                </button>
              </Link>
              <div className="text-center">
                <span className="text-sm font-bold text-[var(--mahfal-primary)]">{template.name}</span>
              </div>
              <div className="w-16" />
            </div>
          </div>
        </header>

        <div className="container pt-24 px-5 pb-10">
          {/* معلومات القالب */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[var(--mahfal-primary)] to-[#6B1028] flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">{template.name}</h1>
                <p className="text-sm text-gray-500 mb-3">{template.description}</p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)]">
                    <Clock className="w-3 h-3 ml-1" />
                    {template.tasks.length} مهمة
                  </Badge>
                  <Badge variant="secondary" className="bg-green-100 text-green-700">
                    <DollarSign className="w-3 h-3 ml-1" />
                    {formatNumber(template.estimatedBudget.min)} - {formatNumber(template.estimatedBudget.max)} ر.س
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          {/* اختيار نوع التخطيط */}
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2 text-center">كيف تريد التخطيط؟</h2>
            <p className="text-sm text-gray-500 text-center mb-6">اختر الطريقة المناسبة لك</p>
          </div>

          <div className="grid gap-4">
            {/* التخطيط بميزانية مسبقة */}
            <button
              onClick={() => setPlanningMode("with-budget")}
              className="bg-white rounded-2xl p-6 shadow-sm border-2 border-gray-100 hover:border-[var(--mahfal-primary)] transition-all text-right group"
            >
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-[var(--mahfal-primary)]/10 flex items-center justify-center group-hover:bg-[var(--mahfal-primary)] transition-colors">
                  <Target className="w-7 h-7 text-[var(--mahfal-primary)] group-hover:text-white transition-colors" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">لدي ميزانية محددة</h3>
                  <p className="text-sm text-gray-500 mb-3">
                    حدد ميزانيتك أولاً، ثم اختر المهام مع مراقبة الاستهلاك والتوصيات الذكية
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">
                      <CheckCircle2 className="w-3 h-3 ml-1" />
                      تتبع الميزانية
                    </Badge>
                    <Badge variant="secondary" className="bg-amber-100 text-amber-700 text-xs">
                      <Lightbulb className="w-3 h-3 ml-1" />
                      توصيات ذكية
                    </Badge>
                    <Badge variant="secondary" className="bg-red-100 text-red-700 text-xs">
                      <AlertCircle className="w-3 h-3 ml-1" />
                      تنبيهات التجاوز
                    </Badge>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-[var(--mahfal-primary)] rotate-180 transition-colors" />
              </div>
            </button>

            {/* التخطيط بدون ميزانية */}
            <button
              onClick={() => setPlanningMode("without-budget")}
              className="bg-white rounded-2xl p-6 shadow-sm border-2 border-gray-100 hover:border-[var(--mahfal-primary)] transition-all text-right group"
            >
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-[var(--mahfal-primary)]/10 flex items-center justify-center group-hover:bg-[var(--mahfal-primary)] transition-colors">
                  <Calculator className="w-7 h-7 text-[var(--mahfal-primary)] group-hover:text-white transition-colors" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">أريد معرفة التكلفة أولاً</h3>
                  <p className="text-sm text-gray-500 mb-3">
                    اختر المهام التي تريدها وسنحسب لك التكلفة الإجمالية تلقائياً
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-700 text-xs">
                      <Calculator className="w-3 h-3 ml-1" />
                      حساب تلقائي
                    </Badge>
                    <Badge variant="secondary" className="bg-purple-100 text-purple-700 text-xs">
                      <Settings2 className="w-3 h-3 ml-1" />
                      مرونة كاملة
                    </Badge>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-[var(--mahfal-primary)] rotate-180 transition-colors" />
              </div>
            </button>

            {/* أحط ميزانيتي - النظام يقترح */}
            <button
              onClick={() => setPlanningMode("smart-budget")}
              className="bg-gradient-to-br from-[var(--mahfal-primary)] to-[#6B1028] rounded-2xl p-6 shadow-lg border-2 border-[var(--mahfal-primary)] transition-all text-right group relative overflow-hidden"
            >
              <div className="absolute top-2 left-2">
                <Badge className="bg-amber-400 text-amber-900 text-[10px] font-bold border-0">
                  <Sparkles className="w-3 h-3 ml-1" />
                  جديد
                </Badge>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center">
                  <Sparkles className="w-7 h-7 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-white mb-1">أحط ميزانيتي</h3>
                  <p className="text-sm text-white/80 mb-3">
                    أدخل ميزانيتك وسنقترح لك أفضل توزيع والمهام المناسبة تلقائياً
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary" className="bg-white/20 text-white text-xs border-0">
                      <Sparkles className="w-3 h-3 ml-1" />
                      توزيع ذكي
                    </Badge>
                    <Badge variant="secondary" className="bg-white/20 text-white text-xs border-0">
                      <Target className="w-3 h-3 ml-1" />
                      اقتراحات مخصصة
                    </Badge>
                    <Badge variant="secondary" className="bg-white/20 text-white text-xs border-0">
                      <TrendingUp className="w-3 h-3 ml-1" />
                      تحسين التكلفة
                    </Badge>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-white/50 rotate-180" />
              </div>
            </button>
          </div>

          {/* معلومات إضافية */}
          <div className="mt-8 p-4 rounded-xl bg-[var(--mahfal-primary)]/5 border border-[var(--mahfal-primary)]/10">
            <div className="flex items-start gap-3">
              <Zap className="w-5 h-5 text-[var(--mahfal-primary)] flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-[var(--mahfal-primary)] mb-1">نصيحة ذكية</p>
                <p className="text-xs text-gray-600">
                  إذا كنت غير متأكد من الميزانية، ابدأ بدون تحديدها. يمكنك دائماً تعديل اختياراتك لاحقاً.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // خوارزمية توزيع الميزانية الذكية
  const calculateSmartDistribution = (totalBudget: number) => {
    // نسب التوزيع المثالية حسب نوع المناسبة
    const distributionRatios: Record<string, number> = {
      'venue': 0.20,      // المكان والقاعة 20%
      'catering': 0.25,   // الضيافة والطعام 25%
      'decor': 0.10,      // الديكور 10%
      'photography': 0.12, // التصوير 12%
      'entertainment': 0.08, // الترفيه 8%
      'flowers': 0.05,    // الزهور 5%
      'attire': 0.10,     // الملابس 10%
      'transport': 0.05,  // النقل 5%
      'other': 0.05,      // أخرى 5%
    };

    const distribution: Record<string, number> = {};
    Object.entries(distributionRatios).forEach(([category, ratio]) => {
      distribution[category] = Math.round(totalBudget * ratio);
    });

    return distribution;
  };

  // اختيار المهام المناسبة للميزانية
  const selectTasksForBudget = (distribution: Record<string, number>) => {
    if (!template) return;
    
    const newSelectedTasks = new Set<string>();
    const newCustomCosts: Record<string, number> = {};
    
    // تجميع المهام حسب الفئة
    const tasksByCategory: Record<string, TemplateTask[]> = {};
    template.tasks.forEach(task => {
      const cat = task.category.toLowerCase();
      if (!tasksByCategory[cat]) tasksByCategory[cat] = [];
      tasksByCategory[cat].push(task);
    });

    // لكل فئة، اختر المهام الأساسية ضمن الميزانية
    Object.entries(distribution).forEach(([category, categoryBudget]) => {
      const tasks = tasksByCategory[category] || [];
      let remainingBudget = categoryBudget;
      
      // رتب المهام حسب الأولوية (الأهم أولاً)
      const sortedTasks = [...tasks].sort((a, b) => (a.priority || 3) - (b.priority || 3));
      
      sortedTasks.forEach(task => {
        const taskCost = task.estimatedCost?.min || 0;
        if (taskCost <= remainingBudget && task.priority && task.priority <= 2) {
          newSelectedTasks.add(task.id);
          newCustomCosts[task.id] = taskCost;
          remainingBudget -= taskCost;
        }
      });
    });

    setSelectedTasks(newSelectedTasks);
    setCustomTaskCosts(newCustomCosts);
  };

  // تطبيق الميزانية الذكية
  const applySmartBudget = () => {
    const distribution = calculateSmartDistribution(smartBudgetAmount);
    setSuggestedDistribution(distribution);
    selectTasksForBudget(distribution);
    setBudget(smartBudgetAmount);
    setSmartBudgetStep("suggestions");
  };

  // شاشة الميزانية الذكية
  if (planningMode === "smart-budget" && smartBudgetStep === "input") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[var(--mahfal-primary)] to-[#6B1028]" dir="rtl">
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-50">
          <div className="container">
            <div className="flex items-center justify-between h-14">
              <button 
                onClick={() => setPlanningMode(null)}
                className="flex items-center gap-2 text-sm text-white/70 hover:text-white transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
                رجوع
              </button>
              <div className="w-16" />
            </div>
          </div>
        </header>

        <div className="container pt-24 px-5 pb-10">
          {/* العنوان */}
          <div className="text-center mb-10">
            <div className="w-20 h-20 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">أحط ميزانيتك</h1>
            <p className="text-white/70 text-sm">وخلنا نقترح لك أفضل توزيع والمهام المناسبة</p>
          </div>

          {/* إدخال الميزانية */}
          <div className="bg-white rounded-3xl p-6 shadow-2xl mb-6">
            <label className="text-sm font-medium text-gray-700 mb-3 block">كم ميزانيتك للمناسبة؟</label>
            <div className="relative mb-4">
              <Input
                type="text"
                inputMode="numeric"
                value={smartBudgetAmount || ""}
                onChange={(e) => setSmartBudgetAmount(parseNumberInput(e.target.value))}
                className="rounded-xl text-2xl font-bold text-center h-16 pr-4 pl-16"
                placeholder="0"
              />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-gray-400">ر.س</span>
            </div>

            {/* اقتراحات سريعة ذكية حسب نوع المناسبة */}
            {template && (() => {
              const min = template.estimatedBudget.min;
              const max = template.estimatedBudget.max;
              const mid = Math.round((min + max) / 2);
              const budgetSuggestions = [
                { amount: min, label: 'بسيط', color: 'text-green-600' },
                { amount: mid, label: 'متوسط', color: 'text-blue-600' },
                { amount: max, label: 'فاخر', color: 'text-purple-600' },
              ];
              return (
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {budgetSuggestions.map((suggestion) => (
                    <button
                      key={suggestion.amount}
                      onClick={() => setSmartBudgetAmount(suggestion.amount)}
                      className={`p-3 rounded-xl border-2 transition-all text-center ${
                        smartBudgetAmount === suggestion.amount ? "border-[var(--mahfal-primary)] bg-[var(--mahfal-primary)]/5" : "border-gray-200"
                      }`}
                    >
                      <span className="text-sm font-bold text-gray-700">{formatNumber(suggestion.amount)}</span>
                      <span className="text-xs text-gray-500 block">ر.س</span>
                      <span className={`text-xs ${suggestion.color} block mt-1`}>{suggestion.label}</span>
                    </button>
                  ))}
                </div>
              );
            })()}
            
            {/* رسالة ذكية توضح مستوى الميزانية */}
            {template && smartBudgetAmount > 0 && (() => {
              const min = template.estimatedBudget.min;
              const max = template.estimatedBudget.max;
              const mid = (min + max) / 2;
              let level = '';
              let levelColor = '';
              let message = '';
              
              if (smartBudgetAmount < min * 0.7) {
                level = 'محدودة جداً';
                levelColor = 'text-red-600 bg-red-50';
                message = `ميزانيتك أقل من المتوسط لهذا النوع من المناسبات. الحد الأدنى المقترح: ${formatNumber(min)} ر.س`;
              } else if (smartBudgetAmount < min) {
                level = 'اقتصادية';
                levelColor = 'text-orange-600 bg-orange-50';
                message = 'ميزانية مقبولة مع بعض التنازلات. سنقترح لك الأساسيات فقط.';
              } else if (smartBudgetAmount <= mid) {
                level = 'متوازنة';
                levelColor = 'text-green-600 bg-green-50';
                message = 'ميزانية جيدة تغطي معظم الاحتياجات الأساسية والإضافية.';
              } else if (smartBudgetAmount <= max) {
                level = 'مميزة';
                levelColor = 'text-blue-600 bg-blue-50';
                message = 'ميزانية ممتازة تسمح بإضافة لمسات فاخرة ومميزة.';
              } else {
                level = 'فاخرة جداً';
                levelColor = 'text-purple-600 bg-purple-50';
                message = 'ميزانية استثنائية! يمكنك الحصول على أفضل الخدمات والتجارب.';
              }
              
              return (
                <div className={`p-3 rounded-xl mb-4 ${levelColor}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="w-4 h-4" />
                    <span className="font-bold text-sm">مستوى الميزانية: {level}</span>
                  </div>
                  <p className="text-xs opacity-80">{message}</p>
                </div>
              );
            })()}

            {/* عدد الضيوف */}
            <div className="mb-4">
              <label className="text-sm text-gray-600 mb-2 flex items-center gap-1">
                <Users className="w-4 h-4" />
                عدد الضيوف المتوقع
              </label>
              <Input
                type="text"
                inputMode="numeric"
                value={guestCount}
                onChange={(e) => setGuestCount(parseNumberInput(e.target.value))}
                className="text-center text-lg font-bold h-12 bg-white/50"
              />
            </div>

            {/* زر المتابعة */}
            <Button
              onClick={() => {
                // تهيئة الخدمات الأساسية كمختارة افتراضياً
                const essentialServices = new Set(defaultServices.filter(s => s.essential).map(s => s.id));
                setSelectedServices(essentialServices);
                setSmartBudgetStep("services");
              }}
              disabled={smartBudgetAmount < 10000}
              className="w-full h-14 rounded-xl bg-[var(--mahfal-primary)] hover:bg-[#6B1028] text-white text-lg font-bold"
            >
              <ArrowRight className="w-5 h-5 ml-2 rotate-180" />
              التالي: اختر الخدمات
            </Button>
          </div>

          {/* معلومات */}
          <div className="bg-white/10 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <Lightbulb className="w-5 h-5 text-amber-300 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-white/90 mb-1">كيف يعمل التوزيع الذكي؟</p>
                <p className="text-xs text-white/60">
                  نحلل ميزانيتك ونوزعها على الفئات المختلفة بناءً على أفضل الممارسات، ثم نختار لك المهام الأساسية التي تناسب هذه الميزانية.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // شاشة اختيار الخدمات
  if (planningMode === "smart-budget" && smartBudgetStep === "services") {
    // حساب التكلفة التقديرية للخدمات المختارة
    const selectedServicesCost = defaultServices
      .filter(s => selectedServices.has(s.id))
      .reduce((sum, s) => sum + getServicePrice(s, 'avg'), 0);
    
    const budgetDiff = smartBudgetAmount - selectedServicesCost;
    const isOverBudget = budgetDiff < 0;

    return (
      <div className="min-h-screen bg-[#FAFAFA]" dir="rtl">
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-sm border-b border-gray-100">
          <div className="container">
            <div className="flex items-center justify-between h-14">
              <button 
                onClick={() => setSmartBudgetStep("input")}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
                رجوع
              </button>
              <div className="text-center">
                <span className="text-sm font-bold text-[var(--mahfal-primary)]">اختر الخدمات</span>
              </div>
              <div className="w-16" />
            </div>
          </div>
        </header>

        <div className="container pt-20 px-5 pb-40">
          {/* ملخص الميزانية */}
          <div className="bg-gradient-to-br from-[var(--mahfal-primary)] to-[#6B1028] rounded-2xl p-5 text-white mb-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm">ميزانيتك</p>
                <p className="text-2xl font-bold">{formatNumber(smartBudgetAmount)} <span className="text-sm">ر.س</span></p>
              </div>
              <div className="text-left">
                <p className="text-white/70 text-sm">التكلفة التقديرية</p>
                <p className={`text-2xl font-bold ${isOverBudget ? 'text-red-300' : 'text-green-300'}`}>
                  {formatNumber(selectedServicesCost)} <span className="text-sm">ر.س</span>
                </p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-white/20 flex items-center justify-between text-sm">
              <span className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                {guestCount} ضيف
              </span>
              <span className={isOverBudget ? 'text-red-300' : 'text-green-300'}>
                {isOverBudget ? 'تجاوزت الميزانية بـ ' : 'متبقي '}
                {formatNumber(Math.abs(budgetDiff))} ر.س
              </span>
            </div>
          </div>

          {/* تنبيه موسم الذروة */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-5 h-5 text-amber-600" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-bold text-amber-800">هل مناسبتك في موسم الذروة؟</p>
                  <button
                    onClick={() => setIsPeakSeason(!isPeakSeason)}
                    className={`w-12 h-6 rounded-full transition-colors ${isPeakSeason ? 'bg-amber-500' : 'bg-gray-300'}`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${isPeakSeason ? 'translate-x-1' : 'translate-x-6'}`} />
                  </button>
                </div>
                <p className="text-xs text-amber-700">
                  موسم الأعراس (رجب - ذو الحجة) الأسعار أعلى بنسبة 25%
                </p>
              </div>
            </div>
          </div>

          {/* النصائح الذكية المتغيرة */}
          {(() => {
            const tips = generateSmartTips();
            if (tips.length === 0) return null;
            
            return (
              <div className="mb-4 space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb className="w-4 h-4 text-[var(--mahfal-primary)]" />
                  <span className="text-sm font-bold text-gray-900">نصائح ذكية</span>
                </div>
                {tips.slice(0, 4).map((tip, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-xl border-2 transition-all ${
                      tip.type === 'saving' 
                        ? 'bg-green-50 border-green-200' 
                        : tip.type === 'upgrade'
                        ? 'bg-blue-50 border-blue-200'
                        : tip.type === 'warning'
                        ? 'bg-red-50 border-red-200'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 flex-1">
                        {tip.type === 'saving' && <TrendingDown className="w-4 h-4 text-green-600 flex-shrink-0" />}
                        {tip.type === 'upgrade' && <TrendingUp className="w-4 h-4 text-blue-600 flex-shrink-0" />}
                        {tip.type === 'warning' && <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />}
                        {tip.type === 'info' && <Lightbulb className="w-4 h-4 text-gray-600 flex-shrink-0" />}
                        <span className={`text-sm ${
                          tip.type === 'saving' ? 'text-green-800' 
                          : tip.type === 'upgrade' ? 'text-blue-800'
                          : tip.type === 'warning' ? 'text-red-800'
                          : 'text-gray-800'
                        }`}>
                          {tip.text}
                        </span>
                      </div>
                      {tip.action && (
                        <button
                          onClick={tip.action}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors flex-shrink-0 ${
                            tip.type === 'saving' 
                              ? 'bg-green-600 hover:bg-green-700 text-white' 
                              : 'bg-blue-600 hover:bg-blue-700 text-white'
                          }`}
                        >
                          {tip.type === 'saving' ? 'تطبيق' : 'إضافة'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {tips.length > 4 && (
                  <p className="text-xs text-gray-500 text-center">و{tips.length - 4} نصائح أخرى...</p>
                )}
              </div>
            );
          })()}

          {/* عنوان القائمة */}
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-gray-900">اختر الخدمات اللي تحتاجها</h3>
            <span className="text-sm text-gray-500">{selectedServices.size} مختارة</span>
          </div>

          {/* قائمة الخدمات */}
          <div className="space-y-2">
            {defaultServices.map(service => {
              const isSelected = selectedServices.has(service.id);
              const minPrice = getServicePrice(service, 'min');
              const maxPrice = getServicePrice(service, 'max');
              
              return (
                <button
                  key={service.id}
                  onClick={() => {
                    setSelectedServices(prev => {
                      const newSet = new Set(prev);
                      if (newSet.has(service.id)) {
                        newSet.delete(service.id);
                      } else {
                        newSet.add(service.id);
                      }
                      return newSet;
                    });
                  }}
                  className={`w-full p-4 rounded-xl border-2 transition-all text-right ${
                    isSelected 
                      ? 'border-[var(--mahfal-primary)] bg-[var(--mahfal-primary)]/5' 
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Checkbox */}
                    <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 ${
                      isSelected ? 'bg-[var(--mahfal-primary)] border-[var(--mahfal-primary)]' : 'border-gray-300'
                    }`}>
                      {isSelected && <Check className="w-4 h-4 text-white" />}
                    </div>
                    
                    {/* Icon */}
                    <span className="text-2xl">{service.icon}</span>
                    
                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900">{service.name}</span>
                        {service.essential && (
                          <span className="text-[10px] bg-[var(--mahfal-primary)]/10 text-[var(--mahfal-primary)] px-2 py-0.5 rounded-full">أساسي</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">{service.description}</p>
                    </div>
                    
                    {/* Price */}
                    <div className="text-left">
                      <p className="text-sm font-bold text-gray-900">
                        {formatNumber(minPrice)} - {formatNumber(maxPrice)}
                      </p>
                      <p className="text-[10px] text-gray-500">
                        {service.perGuest ? `ر.س (لـ ${guestCount} ضيف)` : 'ر.س'}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
          <div className="container">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm text-gray-500">التكلفة التقديرية</p>
                <p className={`text-xl font-bold ${isOverBudget ? 'text-red-600' : 'text-gray-900'}`}>
                  {formatNumber(selectedServicesCost)} ر.س
                </p>
              </div>
              <div className="text-left">
                <p className="text-sm text-gray-500">{isOverBudget ? 'تجاوز' : 'متبقي'}</p>
                <p className={`text-xl font-bold ${isOverBudget ? 'text-red-600' : 'text-green-600'}`}>
                  {formatNumber(Math.abs(budgetDiff))} ر.س
                </p>
              </div>
            </div>
            <Button
              onClick={() => {
                // توزيع الميزانية على الخدمات المختارة فقط
                const distribution: Record<string, number> = {};
                const selectedServicesList = defaultServices.filter(s => selectedServices.has(s.id));
                const totalAvg = selectedServicesList.reduce((sum, s) => sum + getServicePrice(s, 'avg'), 0);
                
                selectedServicesList.forEach(service => {
                  const serviceAvg = getServicePrice(service, 'avg');
                  const ratio = serviceAvg / totalAvg;
                  distribution[service.id] = Math.round(smartBudgetAmount * ratio);
                });
                
                setSuggestedDistribution(distribution);
                selectTasksForBudget(distribution);
                setBudget(smartBudgetAmount);
                setSmartBudgetStep("suggestions");
              }}
              disabled={selectedServices.size === 0}
              className="w-full h-12 rounded-xl bg-[var(--mahfal-primary)] hover:bg-[#6B1028] text-white font-bold"
            >
              <Sparkles className="w-5 h-5 ml-2" />
              اعرض التوزيع المقترح ({selectedServices.size} خدمة)
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // شاشة عرض الاقتراحات
  if (planningMode === "smart-budget" && smartBudgetStep === "suggestions") {
    const distributionItems = Object.entries(suggestedDistribution).map(([category, amount]) => ({
      category,
      categoryName: categoryNames[category] || category,
      amount,
      percentage: Math.round((amount / smartBudgetAmount) * 100),
      color: categoryColors[category] || "#9E9E9E",
    })).sort((a, b) => b.amount - a.amount);

    return (
      <div className="min-h-screen bg-[#FAFAFA]" dir="rtl">
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-sm border-b border-gray-100">
          <div className="container">
            <div className="flex items-center justify-between h-14">
              <button 
                onClick={() => setSmartBudgetStep("input")}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
                رجوع
              </button>
              <div className="text-center">
                <span className="text-sm font-bold text-[var(--mahfal-primary)]">التوزيع المقترح</span>
              </div>
              <div className="w-16" />
            </div>
          </div>
        </header>

        <div className="container pt-20 px-5 pb-32">
          {/* ملخص الميزانية */}
          <div className="bg-gradient-to-br from-[var(--mahfal-primary)] to-[#6B1028] rounded-2xl p-5 text-white mb-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-white/70 text-sm">ميزانيتك</p>
                <p className="text-3xl font-bold">{formatNumber(smartBudgetAmount)} <span className="text-lg">ر.س</span></p>
              </div>
              <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center">
                <Wallet className="w-7 h-7" />
              </div>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                <span>{guestCount} ضيف</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-white/70">التكلفة/ضيف:</span>
                <span className="font-bold">{formatNumber(Math.round(smartBudgetAmount / guestCount))} ر.س</span>
              </div>
            </div>
          </div>

          {/* التوزيع المقترح */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <PieChart className="w-5 h-5 text-[var(--mahfal-primary)]" />
              <h3 className="font-bold text-gray-900">التوزيع المقترح لميزانيتك</h3>
            </div>
            
            {/* شريط التوزيع */}
            <div className="h-4 rounded-full overflow-hidden flex mb-4">
              {distributionItems.map((item, index) => (
                <div
                  key={item.category}
                  className="h-full transition-all"
                  style={{ 
                    width: `${item.percentage}%`, 
                    backgroundColor: item.color,
                    marginLeft: index > 0 ? '2px' : '0'
                  }}
                />
              ))}
            </div>

            {/* تفاصيل التوزيع */}
            <div className="space-y-3">
              {distributionItems.map(item => (
                <div key={item.category} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-gray-700">{item.categoryName}</span>
                    <span className="text-xs text-gray-400">({item.percentage}%)</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900">{formatNumber(item.amount)} ر.س</span>
                </div>
              ))}
            </div>
          </div>

          {/* المهام المختارة */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <h3 className="font-bold text-gray-900">المهام المقترحة</h3>
              </div>
              <Badge className="bg-green-100 text-green-700 border-0">
                {selectedTasks.size} مهمة
              </Badge>
            </div>
            <p className="text-sm text-gray-500 mb-4">
              اخترنا لك المهام الأساسية التي تناسب ميزانيتك. يمكنك تعديلها في الخطوة التالية.
            </p>
            <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--mahfal-primary)]/5">
              <span className="text-sm text-gray-700">التكلفة التقديرية</span>
              <span className="text-lg font-bold text-[var(--mahfal-primary)]">{formatNumber(totalCost)} ر.س</span>
            </div>
          </div>

          {/* أزرار التحكم */}
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4">
            <div className="container flex gap-3">
              <Button
                variant="outline"
                onClick={() => setSmartBudgetStep("input")}
                className="flex-1 h-12 rounded-xl"
              >
                تعديل الميزانية
              </Button>
              <Button
                onClick={() => {
                  setSmartBudgetStep("customize");
                  setPlanningMode("with-budget");
                }}
                className="flex-[2] h-12 rounded-xl bg-[var(--mahfal-primary)] hover:bg-[#6B1028]"
              >
                <Check className="w-5 h-5 ml-2" />
                موافق، ابدأ التخصيص
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] pb-40" dir="rtl">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-sm border-b border-gray-100">
        <div className="container">
          <div className="flex items-center justify-between h-14">
            <button 
              onClick={() => setPlanningMode(null)}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
              رجوع
            </button>
            <div className="text-center">
              <span className="text-sm font-bold text-[var(--mahfal-primary)]">{template.name}</span>
              <span className="text-xs text-gray-400 block">{template.tasks.length} مهمة</span>
            </div>
            <div className="w-16" />
          </div>
        </div>
      </header>

      <div className="container pt-20 px-5">
        {/* بيانات المناسبة */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">بيانات المناسبة</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-600 mb-1 block">اسم المناسبة</label>
              <Input
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                placeholder="مثال: حفل زفاف أحمد ونورة"
                className="rounded-xl"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">تاريخ المناسبة</label>
                <Input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="rounded-xl"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 flex items-center gap-1">
                  عدد الضيوف
                  <span className="text-xs text-[var(--mahfal-primary)]">(يؤثر على التكلفة)</span>
                </label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={guestCount}
                  onChange={(e) => setGuestCount(parseNumberInput(e.target.value))}
                  className="w-24 text-center"
                />
              </div>
            </div>
          </div>
        </div>

        {/* قسم الميزانية - يظهر فقط في وضع الميزانية المسبقة */}
        {planningMode === "with-budget" && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-6 overflow-hidden">
            {/* عنوان القسم */}
            <div className="p-4 border-b border-gray-100 bg-gradient-to-l from-[var(--mahfal-primary)]/5 to-transparent">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-[var(--mahfal-primary)] flex items-center justify-center">
                    <Wallet className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">لوحة الميزانية الذكية</h3>
                    <p className="text-xs text-gray-500">تحليل وتوصيات فورية</p>
                  </div>
                </div>
                {budget > 0 && (
                  <Badge 
                    variant="secondary" 
                    className={`${colors.bg} ${colors.text} border-0`}
                  >
                    {budgetStatus.status === "excellent" && "ممتاز"}
                    {budgetStatus.status === "good" && "جيد"}
                    {budgetStatus.status === "warning" && "تحذير"}
                    {budgetStatus.status === "exceeded" && "تجاوز"}
                  </Badge>
                )}
              </div>
            </div>

            <div className="p-4">
              {/* اختيار الميزانية */}
              <div className="mb-4">
                <label className="text-sm font-medium text-gray-700 mb-2 block">حدد ميزانيتك</label>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => setBudget(template.estimatedBudget.min)}
                    className={`p-3 rounded-xl border-2 transition-all text-center ${
                      budget === template.estimatedBudget.min
                        ? "border-[var(--mahfal-primary)] bg-[var(--mahfal-primary)]/5"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <span className="text-lg mb-1 block">💰</span>
                    <span className="text-xs font-medium text-gray-700 block">اقتصادية</span>
                    <span className="text-xs text-gray-500 block">{formatNumber(template.estimatedBudget.min)} ر.س</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBudget(Math.round((template.estimatedBudget.min + template.estimatedBudget.max) / 2))}
                    className={`p-3 rounded-xl border-2 transition-all text-center ${
                      budget === Math.round((template.estimatedBudget.min + template.estimatedBudget.max) / 2)
                        ? "border-[var(--mahfal-primary)] bg-[var(--mahfal-primary)]/5"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <span className="text-lg mb-1 block">⚖️</span>
                    <span className="text-xs font-medium text-gray-700 block">متوازنة</span>
                    <span className="text-xs text-gray-500 block">{formatNumber(Math.round((template.estimatedBudget.min + template.estimatedBudget.max) / 2))} ر.س</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBudget(template.estimatedBudget.max)}
                    className={`p-3 rounded-xl border-2 transition-all text-center ${
                      budget === template.estimatedBudget.max
                        ? "border-[var(--mahfal-primary)] bg-[var(--mahfal-primary)]/5"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <span className="text-lg mb-1 block">✨</span>
                    <span className="text-xs font-medium text-gray-700 block">مميزة</span>
                    <span className="text-xs text-gray-500 block">{formatNumber(template.estimatedBudget.max)} ر.س</span>
                  </button>
                </div>

                {/* إدخال مخصص */}
                <div className="relative">
                  <Input
                    type="text"
                    inputMode="numeric"
                    value={budget || ""}
                    onChange={(e) => setBudget(parseNumberInput(e.target.value))}
                    className="rounded-xl pl-16"
                    placeholder="أو أدخل ميزانية مخصصة"
                  />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">ر.س</span>
                </div>
              </div>

              {/* الأرقام الرئيسية */}
              {budget > 0 && (
                <>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="text-center p-3 rounded-xl bg-gray-50">
                      <span className="text-xs text-gray-500 block mb-1">التكلفة</span>
                      <span className="text-lg font-bold text-[var(--mahfal-primary)] block transition-all duration-300">
                        {formatNumber(animatedCost)}
                      </span>
                      <span className="text-xs text-gray-400">ر.س</span>
                    </div>
                    
                    <div className="text-center p-3 rounded-xl bg-gray-50">
                      <span className="text-xs text-gray-500 block mb-1">الميزانية</span>
                      <span className="text-lg font-bold text-gray-900 block">
                        {formatNumber(budget)}
                      </span>
                      <span className="text-xs text-gray-400">ر.س</span>
                    </div>
                    
                    <div className={`text-center p-3 rounded-xl ${colors.bg}`}>
                      <span className="text-xs text-gray-500 block mb-1">
                        {budgetStatus.remaining >= 0 ? "المتبقي" : "الفرق"}
                      </span>
                      <span className={`text-lg font-bold ${colors.text} block`}>
                        {formatNumber(Math.abs(budgetStatus.remaining))}
                      </span>
                      <span className="text-xs text-gray-400">ر.س</span>
                    </div>
                  </div>

                  {/* شريط التقدم */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-gray-500">نسبة الاستهلاك</span>
                      <span className={`text-xs font-bold ${colors.text}`}>
                        {Math.min(Math.round(budgetStatus.percentage), 150)}%
                      </span>
                    </div>
                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${colors.bar} rounded-full transition-all duration-500 ease-out`}
                        style={{ width: `${Math.min(budgetStatus.percentage, 100)}%` }}
                      />
                    </div>
                    {budgetStatus.percentage > 100 && (
                      <div className="flex items-center gap-1 mt-2 text-red-600">
                        <AlertCircle className="w-3 h-3" />
                        <span className="text-xs">تجاوز بنسبة {Math.round(budgetStatus.percentage - 100)}%</span>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* التكلفة للضيف */}
              {guestCount > 0 && totalCost > 0 && (
                <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--mahfal-primary)]/5 mb-4">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[var(--mahfal-primary)]" />
                    <span className="text-sm text-gray-700">التكلفة للضيف الواحد</span>
                  </div>
                  <span className="text-sm font-bold text-[var(--mahfal-primary)]">
                    {formatNumber(Math.round(totalCost / guestCount))} ر.س
                  </span>
                </div>
              )}

              {/* التوصيات الذكية المتغيرة */}
              {smartRecommendations.length > 0 && (
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-4 h-4 text-[var(--mahfal-primary)]" />
                    <span className="text-sm font-bold text-gray-700">توصيات ذكية</span>
                    <span className="text-xs text-gray-400">(تتغير تلقائياً)</span>
                  </div>
                  {smartRecommendations.map((rec, index) => (
                    <div 
                      key={index}
                      className={`p-3 rounded-xl flex items-center justify-between gap-2 transition-all duration-300 ${
                        rec.type === "warning" ? "bg-red-50 border border-red-100" :
                        rec.type === "save" ? "bg-green-50 border border-green-100" :
                        rec.type === "upgrade" ? "bg-blue-50 border border-blue-100" : 
                        "bg-amber-50 border border-amber-100"
                      }`}
                    >
                      <div className="flex items-start gap-2 flex-1">
                        {rec.type === "warning" ? (
                          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600" />
                        ) : rec.type === "save" ? (
                          <TrendingDown className="w-4 h-4 flex-shrink-0 mt-0.5 text-green-600" />
                        ) : rec.type === "upgrade" ? (
                          <TrendingUp className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-600" />
                        ) : (
                          <Lightbulb className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
                        )}
                        <span className={`text-xs ${
                          rec.type === "warning" ? "text-red-700" :
                          rec.type === "save" ? "text-green-700" :
                          rec.type === "upgrade" ? "text-blue-700" : 
                          "text-amber-700"
                        }`}>
                          {rec.text}
                        </span>
                      </div>
                      {rec.action && (
                        <button
                          onClick={rec.action}
                          className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors flex-shrink-0 ${
                            rec.type === "save" 
                              ? "bg-green-600 text-white hover:bg-green-700" 
                              : rec.type === "upgrade"
                              ? "bg-blue-600 text-white hover:bg-blue-700"
                              : "bg-gray-600 text-white hover:bg-gray-700"
                          }`}
                        >
                          {rec.type === "save" ? "ألغي" : rec.type === "upgrade" ? "أضف" : "تطبيق"}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* زر عرض التفاصيل */}
              <button
                onClick={() => setShowBudgetDetails(!showBudgetDetails)}
                className="w-full flex items-center justify-center gap-2 p-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
              >
                <PieChart className="w-4 h-4" />
                {showBudgetDetails ? "إخفاء التفاصيل" : "عرض توزيع التكاليف"}
                {showBudgetDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {/* تفاصيل التكاليف حسب الفئة */}
              {showBudgetDetails && categoryCosts.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <h4 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                    <PieChart className="w-4 h-4 text-[var(--mahfal-primary)]" />
                    توزيع التكاليف حسب الفئة
                  </h4>
                  
                  {/* الرسم البياني المصغر */}
                  <div className="flex h-4 rounded-full overflow-hidden mb-4">
                    {categoryCosts
                      .filter(c => c.cost > 0)
                      .map((cat) => (
                        <div
                          key={cat.category}
                          className="h-full transition-all duration-500"
                          style={{
                            width: `${(cat.cost / totalCost) * 100}%`,
                            backgroundColor: categoryColors[cat.category] || categoryColors.other,
                          }}
                          title={`${cat.categoryName}: ${formatNumber(cat.cost)} ر.س`}
                        />
                      ))}
                  </div>

                  {/* قائمة الفئات */}
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {categoryCosts
                      .filter(c => c.cost > 0)
                      .map((cat) => (
                        <div 
                          key={cat.category}
                          className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50"
                        >
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: categoryColors[cat.category] || categoryColors.other }}
                            />
                            <span className="text-sm text-gray-700">{cat.categoryName}</span>
                            <Badge variant="secondary" className="text-xs">
                              {cat.taskCount} مهمة
                            </Badge>
                          </div>
                          <div className="text-left">
                            <span className="text-sm font-bold text-gray-900">
                              {formatNumber(cat.cost)} ر.س
                            </span>
                            <span className="text-xs text-gray-400 block">
                              {Math.round((cat.cost / totalCost) * 100)}%
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ملخص التكلفة - يظهر في وضع بدون ميزانية */}
        {planningMode === "without-budget" && (
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[var(--mahfal-primary)] flex items-center justify-center">
                <Calculator className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">ملخص التكلفة</h3>
                <p className="text-xs text-gray-500">يتم تحديثها تلقائياً</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center p-4 rounded-xl bg-[var(--mahfal-primary)]/5">
                <span className="text-xs text-gray-500 block mb-1">التكلفة الإجمالية</span>
                <span className="text-2xl font-bold text-[var(--mahfal-primary)] block transition-all duration-300">
                  {formatNumber(animatedCost)}
                </span>
                <span className="text-xs text-gray-400">ر.س</span>
              </div>
              
              {guestCount > 0 && totalCost > 0 && (
                <div className="text-center p-4 rounded-xl bg-gray-50">
                  <span className="text-xs text-gray-500 block mb-1">التكلفة للضيف</span>
                  <span className="text-2xl font-bold text-gray-900 block">
                    {formatNumber(Math.round(totalCost / guestCount))}
                  </span>
                  <span className="text-xs text-gray-400">ر.س</span>
                </div>
              )}
            </div>

            {/* زر عرض التفاصيل */}
            <button
              onClick={() => setShowBudgetDetails(!showBudgetDetails)}
              className="w-full flex items-center justify-center gap-2 p-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
            >
              <PieChart className="w-4 h-4" />
              {showBudgetDetails ? "إخفاء التفاصيل" : "عرض توزيع التكاليف"}
              {showBudgetDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {/* تفاصيل التكاليف */}
            {showBudgetDetails && categoryCosts.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex h-4 rounded-full overflow-hidden mb-4">
                  {categoryCosts
                    .filter(c => c.cost > 0)
                    .map((cat) => (
                      <div
                        key={cat.category}
                        className="h-full transition-all duration-500"
                        style={{
                          width: `${(cat.cost / totalCost) * 100}%`,
                          backgroundColor: categoryColors[cat.category] || categoryColors.other,
                        }}
                      />
                    ))}
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {categoryCosts
                    .filter(c => c.cost > 0)
                    .map((cat) => (
                      <div 
                        key={cat.category}
                        className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50"
                      >
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: categoryColors[cat.category] || categoryColors.other }}
                          />
                          <span className="text-sm text-gray-700">{cat.categoryName}</span>
                        </div>
                        <span className="text-sm font-bold text-gray-900">
                          {formatNumber(cat.cost)} ر.س
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* قائمة المهام */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">قائمة المهام</h2>
            <Badge variant="secondary">
              {selectedTasks.size - archivedTasks.size} / {template.tasks.length + customTasks.length} مختارة
            </Badge>
          </div>

          <TaskListUnified
            tasks={[...template.tasks, ...customTasks]
              .filter(task => !archivedTasks.has(task.id))
              .map(task => {
                const linkedOffer = taskOffers[task.id];
                return {
                  id: task.id,
                  name: linkedOffer ? `${task.name} • ${linkedOffer.offerTitle}` : task.name,
                  category: task.category,
                  estimatedCost: linkedOffer ? linkedOffer.offerPrice : getAdjustedCost(task),
                  notes: task.notes,
                  daysBeforeEvent: task.daysBeforeEvent,
                };
              })}
            mode="select"
            selectedTasks={selectedTasks}
            onToggleTask={(taskId) => toggleTask(String(taskId))}
            onEditTask={(task) => {
              const originalTask = [...template.tasks, ...customTasks].find(t => t.id === task.id);
              if (originalTask) handleOpenEditTask(originalTask);
            }}
            onDeleteTask={(taskId) => handleArchiveTask(String(taskId))}
            onLinkToMarket={(task) => {
              const originalTask = [...template.tasks, ...customTasks].find(t => t.id === task.id);
              if (originalTask) {
                setSelectedTaskForOffer(originalTask);
                setShowOffersSheet(true);
              }
            }}
            showCost={true}
            showActions={true}
          />
          
          {/* زر إضافة مهمة جديدة */}
          <button
            onClick={() => setShowAddTaskDialog(true)}
            className="w-full mt-4 p-3 rounded-xl border-2 border-dashed border-gray-300 text-gray-500 hover:border-[var(--mahfal-primary)] hover:text-[var(--mahfal-primary)] transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            إضافة مهمة جديدة
          </button>
        </div>

        {/* قسم الأرشيف */}
        {archivedTasks.size > 0 && (
          <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-gray-600 flex items-center gap-2">
                <Trash2 className="w-4 h-4" />
                المهام المحذوفة (أرشيف)
              </h3>
              <Badge variant="secondary" className="text-xs">
                {archivedTasks.size} مهمة
              </Badge>
            </div>
            <div className="space-y-2">
              {[...template.tasks, ...customTasks]
                .filter(task => archivedTasks.has(task.id))
                .map(task => (
                  <div
                    key={task.id}
                    className="p-3 rounded-lg bg-white border border-gray-200 flex items-center justify-between"
                  >
                    <div className="flex-1">
                      <span className="text-sm text-gray-500 line-through">{task.name}</span>
                      {task.estimatedCost && (
                        <span className="text-xs text-gray-400 mr-2">
                          ({formatNumber(task.estimatedCost.min)} ر.س)
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => handleRestoreTask(task.id)}
                      className="px-3 py-1.5 text-xs bg-[var(--mahfal-primary)] text-white rounded-lg hover:bg-[#6B1028] transition-colors"
                    >
                      استعادة
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* نصائح القالب */}
        {template.tips && template.tips.length > 0 && (
          <div className="bg-amber-50 rounded-2xl p-5 border border-amber-200 mb-6">
            <h3 className="text-sm font-bold text-amber-800 mb-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              نصائح مهمة
            </h3>
            <ul className="space-y-2">
              {template.tips.map((tip, index) => (
                <li key={index} className="text-sm text-amber-700 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* شريط التكلفة والحفظ */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
        <div className="container p-4">
          {/* معلومات الميزانية */}
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-sm text-gray-500">التكلفة التقريبية</span>
              <p className="text-xl font-bold text-[var(--mahfal-primary)]">{formatNumber(totalCost)} ر.س</p>
            </div>
            {planningMode === "with-budget" && budget > 0 && (
              <div className="text-left">
                <span className="text-sm text-gray-500">
                  {budgetStatus.remaining >= 0 ? "المتبقي" : "التجاوز"}
                </span>
                <p className={`text-lg font-bold ${budgetStatus.remaining >= 0 ? "text-green-600" : "text-red-600"}`}>
                  {budgetStatus.remaining >= 0 ? "" : "+"}{formatNumber(Math.abs(budgetStatus.remaining))} ر.س
                </p>
              </div>
            )}
            {planningMode === "without-budget" && (
              <div className="text-left">
                <span className="text-sm text-gray-500">المهام المختارة</span>
                <p className="text-lg font-bold text-gray-900">{selectedTasks.size - archivedTasks.size} مهمة</p>
              </div>
            )}
          </div>
          
          {/* شريط التقدم للميزانية */}
          {planningMode === "with-budget" && budget > 0 && (
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
              <div 
                className={`h-full ${colors.bar} rounded-full transition-all duration-500`}
                style={{ width: `${Math.min(budgetStatus.percentage, 100)}%` }}
              />
            </div>
          )}
          
          <Button
            onClick={handleCreateProject}
            disabled={isSaving || (selectedTasks.size - archivedTasks.size) === 0}
            className="w-full h-12 bg-[var(--mahfal-primary)] hover:bg-[#6B1028] text-white rounded-xl text-base font-medium"
          >
            {isSaving ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                جاري الحفظ...
              </span>
            ) : (
              "ابدأ التخطيط"
            )}
          </Button>
        </div>
      </div>

      {/* نافذة تسجيل الدخول */}
      <Dialog open={showLoginPrompt} onOpenChange={setShowLoginPrompt}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>تسجيل الدخول مطلوب</DialogTitle>
          </DialogHeader>
          <p className="text-gray-600 text-sm">
            يجب تسجيل الدخول لحفظ خطة مناسبتك ومتابعة التقدم.
          </p>
          <DialogFooter className="flex gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowLoginPrompt(false)}>
              إلغاء
            </Button>
            <a href={getLoginUrl()}>
              <Button className="bg-[var(--mahfal-primary)] hover:bg-[#6B1028]">
                تسجيل الدخول
              </Button>
            </a>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* نافذة إضافة مهمة جديدة */}
      <Dialog open={showAddTaskDialog} onOpenChange={setShowAddTaskDialog}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>إضافة مهمة جديدة</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">اسم المهمة *</label>
              <Input
                value={newTaskName}
                onChange={(e) => setNewTaskName(e.target.value)}
                placeholder="مثال: حجز المصور"
                className="text-right"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">الفئة</label>
              <Select value={newTaskCategory} onValueChange={setNewTaskCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(categoryNames).map(([key, name]) => (
                    <SelectItem key={key} value={key}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">التكلفة التقريبية (ر.س)</label>
              <Input
                type="text"
                inputMode="numeric"
                value={newTaskCost}
                onChange={(e) => setNewTaskCost(parseNumberInput(e.target.value))}
                placeholder="0"
                className="text-right"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">ملاحظات (اختياري)</label>
              <Textarea
                value={newTaskNotes}
                onChange={(e) => setNewTaskNotes(e.target.value)}
                placeholder="أي تفاصيل إضافية..."
                className="text-right"
                rows={2}
              />
            </div>
          </div>
          <DialogFooter className="flex gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowAddTaskDialog(false)}>
              إلغاء
            </Button>
            <Button 
              onClick={handleAddCustomTask}
              disabled={!newTaskName.trim()}
              className="bg-[var(--mahfal-primary)] hover:bg-[#6B1028]"
            >
              إضافة
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* نافذة تعديل مهمة */}
      <Dialog open={showEditTaskDialog} onOpenChange={setShowEditTaskDialog}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>تعديل المهمة</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">اسم المهمة</label>
              <Input
                value={editTaskName}
                onChange={(e) => setEditTaskName(e.target.value)}
                disabled={editingTask ? !editingTask.id.startsWith('custom-') : false}
                className="text-right"
              />
              {editingTask && !editingTask.id.startsWith('custom-') && (
                <p className="text-xs text-gray-400 mt-1">لا يمكن تعديل اسم المهام الأساسية</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">التكلفة (ر.س)</label>
              <Input
                type="text"
                inputMode="numeric"
                value={editTaskCost}
                onChange={(e) => setEditTaskCost(parseNumberInput(e.target.value))}
                className="text-right"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">ملاحظات</label>
              <Textarea
                value={editTaskNotes}
                onChange={(e) => setEditTaskNotes(e.target.value)}
                disabled={editingTask ? !editingTask.id.startsWith('custom-') : false}
                className="text-right"
                rows={2}
              />
            </div>
          </div>
          <DialogFooter className="flex gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowEditTaskDialog(false)}>
              إلغاء
            </Button>
            <Button 
              onClick={handleSaveEditTask}
              className="bg-[var(--mahfal-primary)] hover:bg-[#6B1028]"
            >
              حفظ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* نافذة العروض المناسبة للمهمة */}
      {selectedTaskForOffer && (
        <TaskOffersSheet
          isOpen={showOffersSheet}
          onClose={() => {
            setShowOffersSheet(false);
            setSelectedTaskForOffer(null);
          }}
          taskCategory={selectedTaskForOffer.category}
          taskName={selectedTaskForOffer.name}
          selectedOfferId={taskOffers[selectedTaskForOffer.id]?.offerId || null}
          onSelectOffer={(offer) => {
            if (selectedTaskForOffer) {
              setTaskOffers(prev => ({
                ...prev,
                [selectedTaskForOffer.id]: {
                  offerId: offer.id,
                  offerTitle: offer.facility?.name || offer.title,
                  offerPrice: parseFloat(offer.discountedPrice),
                },
              }));
              setShowOffersSheet(false);
              setSelectedTaskForOffer(null);
            }
          }}
        />
      )}
    </div>
  );
}
