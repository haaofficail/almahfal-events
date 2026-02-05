import { Calendar, DollarSign, Users, ShoppingBag, Trash2, Edit, CheckCircle2, AlertCircle, TrendingUp, TrendingDown } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import type { TaskPriceAnalysis } from "../lib/smartAdvisor";

export interface Task {
  id: string;
  name: string;
  category: string;
  baseCost: number;
  costPerGuest?: number;
  isRequired: boolean;
  isCustom?: boolean;
  customCost?: number;
  linkedOfferId?: string;
  linkedOfferName?: string;
  linkedOfferCost?: number;
  assignedUsers?: { id: string; name: string; role: string }[];
  dueDate?: Date;
  status?: "pending" | "in_progress" | "completed";
}

export interface TaskCardProps {
  task: Task;
  guestCount: number;
  priceAnalysis?: TaskPriceAnalysis;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
  onLinkOffer?: (taskId: string) => void;
  onInviteUser?: (taskId: string) => void;
  onToggleStatus?: (taskId: string) => void;
  compact?: boolean;
}

export function TaskCard({
  task,
  guestCount,
  priceAnalysis,
  onEdit,
  onDelete,
  onLinkOffer,
  onInviteUser,
  onToggleStatus,
  compact = false
}: TaskCardProps) {
  // حساب التكلفة النهائية
  const finalCost = task.linkedOfferCost 
    ? task.linkedOfferCost
    : task.customCost 
    ? task.customCost
    : task.baseCost + (task.costPerGuest || 0) * guestCount;

  // تحديد مصدر التكلفة
  const getCostSource = () => {
    if (task.linkedOfferId) return { label: "محجوز", color: "bg-green-500/10 text-green-500 border-green-500/20" };
    if (task.customCost) return { label: "مخصص", color: "bg-blue-500/10 text-blue-500 border-blue-500/20" };
    if (task.baseCost > 0) return { label: "مقترح", color: "bg-amber-500/10 text-amber-500 border-amber-500/20" };
    return { label: "افتراضي", color: "bg-gray-500/10 text-gray-500 border-gray-500/20" };
  };

  const costSource = getCostSource();

  // أيقونة الحالة
  const getStatusIcon = () => {
    switch (task.status) {
      case "completed":
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case "in_progress":
        return <AlertCircle className="w-4 h-4 text-amber-500 animate-pulse" />;
      default:
        return null;
    }
  };

  // أيقونة مقارنة السعر
  const getPriceComparisonIcon = () => {
    if (!priceAnalysis) return null;
    
    switch (priceAnalysis.comparison) {
      case "realistic":
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case "below_market":
        return <TrendingDown className="w-4 h-4 text-amber-500" />;
      case "above_market":
        return <TrendingUp className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <div className={`group relative rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-sm transition-all duration-300 hover:border-teal-500/50 hover:shadow-lg hover:shadow-teal-500/10 ${compact ? "p-3" : "p-4"}`}>
      {/* شارة المهمة الأساسية */}
      {task.isRequired && (
        <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg ring-2 ring-slate-900">
          <span className="text-white text-xs font-bold">⭐</span>
        </div>
      )}

      {/* شارة المهمة المخصصة */}
      {task.isCustom && (
        <div className="absolute -top-2 -left-2 w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg ring-2 ring-slate-900">
          <span className="text-white text-xs font-bold">✨</span>
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        {/* المحتوى الرئيسي */}
        <div className="flex-1 min-w-0">
          {/* العنوان والحالة */}
          <div className="flex items-center gap-2 mb-2">
            {getStatusIcon()}
            <h3 className={`font-semibold text-white truncate ${compact ? "text-sm" : "text-base"}`}>
              {task.name}
            </h3>
          </div>

          {/* الفئة */}
          <p className={`text-gray-400 mb-3 ${compact ? "text-xs" : "text-sm"}`}>
            {task.category}
          </p>

          {/* التكلفة ومصدرها */}
          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-1.5 text-teal-400">
              <DollarSign className={compact ? "w-3.5 h-3.5" : "w-4 h-4"} />
              <span className={`font-bold ${compact ? "text-base" : "text-lg"}`}>
                {finalCost.toLocaleString()}
              </span>
              <span className={compact ? "text-xs" : "text-sm"}>ريال</span>
            </div>
            <Badge variant="outline" className={`${costSource.color} border ${compact ? "text-[10px] px-1.5 py-0.5" : "text-xs"}`}>
              {costSource.label}
            </Badge>
            {getPriceComparisonIcon()}
          </div>

          {/* تحليل السعر */}
          {priceAnalysis && priceAnalysis.comparison !== "no_data" && (
            <div className={`mb-3 p-2 rounded-lg ${
              priceAnalysis.comparison === "realistic" 
                ? "bg-green-500/10 border border-green-500/20" 
                : priceAnalysis.comparison === "below_market"
                ? "bg-amber-500/10 border border-amber-500/20"
                : "bg-red-500/10 border border-red-500/20"
            }`}>
              <p className={`${compact ? "text-[10px]" : "text-xs"} text-gray-300`}>
                {priceAnalysis.advice}
              </p>
              {priceAnalysis.suggestion && (
                <p className={`${compact ? "text-[10px]" : "text-xs"} text-gray-400 mt-1`}>
                  💡 {priceAnalysis.suggestion}
                </p>
              )}
              {priceAnalysis.marketData && (
                <p className={`${compact ? "text-[10px]" : "text-xs"} text-gray-500 mt-1`}>
                  متوسط السوق: {priceAnalysis.marketData.minPrice.toLocaleString()} - {priceAnalysis.marketData.maxPrice.toLocaleString()} ريال
                </p>
              )}
            </div>
          )}

          {/* العرض المربوط */}
          {task.linkedOfferId && task.linkedOfferName && (
            <div className="flex items-center gap-2 mb-3 p-2 rounded-lg bg-green-500/10 border border-green-500/20">
              <ShoppingBag className={`${compact ? "w-3.5 h-3.5" : "w-4 h-4"} text-green-500`} />
              <span className={`${compact ? "text-xs" : "text-sm"} text-green-400 truncate`}>
                {task.linkedOfferName}
              </span>
            </div>
          )}

          {/* الأعضاء المدعوين */}
          {task.assignedUsers && task.assignedUsers.length > 0 && (
            <div className="flex items-center gap-2 mb-3">
              <Users className={`${compact ? "w-3.5 h-3.5" : "w-4 h-4"} text-gray-400`} />
              <div className="flex -space-x-2">
                {task.assignedUsers.slice(0, 3).map((user, index) => (
                  <div
                    key={user.id}
                    className={`${compact ? "w-6 h-6 text-[10px]" : "w-7 h-7 text-xs"} rounded-full bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center text-white font-bold ring-2 ring-slate-900`}
                    title={`${user.name} (${user.role})`}
                  >
                    {user.name.charAt(0)}
                  </div>
                ))}
                {task.assignedUsers.length > 3 && (
                  <div className={`${compact ? "w-6 h-6 text-[10px]" : "w-7 h-7 text-xs"} rounded-full bg-slate-700 flex items-center justify-center text-gray-300 font-bold ring-2 ring-slate-900`}>
                    +{task.assignedUsers.length - 3}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* تاريخ الاستحقاق */}
          {task.dueDate && (
            <div className="flex items-center gap-2 text-gray-400">
              <Calendar className={compact ? "w-3.5 h-3.5" : "w-4 h-4"} />
              <span className={compact ? "text-xs" : "text-sm"}>
                {new Date(task.dueDate).toLocaleDateString("ar-SA")}
              </span>
            </div>
          )}
        </div>

        {/* الأزرار */}
        <div className="flex flex-col gap-2">
          {onToggleStatus && (
            <Button
              size={compact ? "sm" : "default"}
              variant="ghost"
              onClick={() => onToggleStatus(task.id)}
              className="text-gray-400 hover:text-white hover:bg-slate-700/50"
            >
              <CheckCircle2 className={compact ? "w-3.5 h-3.5" : "w-4 h-4"} />
            </Button>
          )}
          
          {onEdit && (
            <Button
              size={compact ? "sm" : "default"}
              variant="ghost"
              onClick={() => onEdit(task)}
              className="text-gray-400 hover:text-white hover:bg-slate-700/50"
            >
              <Edit className={compact ? "w-3.5 h-3.5" : "w-4 h-4"} />
            </Button>
          )}
          
          {onLinkOffer && (
            <Button
              size={compact ? "sm" : "default"}
              variant="ghost"
              onClick={() => onLinkOffer(task.id)}
              className="text-gray-400 hover:text-teal-400 hover:bg-teal-500/10"
            >
              <ShoppingBag className={compact ? "w-3.5 h-3.5" : "w-4 h-4"} />
            </Button>
          )}
          
          {onInviteUser && (
            <Button
              size={compact ? "sm" : "default"}
              variant="ghost"
              onClick={() => onInviteUser(task.id)}
              className="text-gray-400 hover:text-blue-400 hover:bg-blue-500/10"
            >
              <Users className={compact ? "w-3.5 h-3.5" : "w-4 h-4"} />
            </Button>
          )}
          
          {onDelete && !task.isRequired && (
            <Button
              size={compact ? "sm" : "default"}
              variant="ghost"
              onClick={() => onDelete(task.id)}
              className="text-gray-400 hover:text-red-400 hover:bg-red-500/10"
            >
              <Trash2 className={compact ? "w-3.5 h-3.5" : "w-4 h-4"} />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default TaskCard;
