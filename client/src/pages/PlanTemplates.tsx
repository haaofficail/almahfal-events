import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { 
  ArrowRight, Heart, Users, Building2, Landmark, 
  GraduationCap, Tent, Flag, Moon, Trophy, Gift,
  Sparkles, Search, ChevronDown, ChevronLeft,
  Star, Clock, DollarSign, Palette, Utensils,
  Baby, Cake, Sun, Briefcase, Presentation,
  BookOpen, PartyPopper, Coffee, Gem, Crown
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  allTemplates,
  popularTemplates,
  templateCategories,
  searchTemplates,
  templateStats,
} from "../../../shared/templates";
import { EventTemplate } from "../../../shared/template-types";

// أيقونات الفئات والقوالب - جميع الأيقونات المستخدمة
const templateIcons: Record<string, any> = {
  // أيقونات الفئات
  Heart: Heart,
  Users: Users,
  Tent: Tent,
  Flag: Flag,
  Moon: Moon,
  Trophy: Trophy,
  HandHeart: Gift,
  Building2: Building2,
  Landmark: Landmark,
  GraduationCap: GraduationCap,
  Palette: Palette,
  // أيقونات القوالب
  Utensils: Utensils,
  Baby: Baby,
  Cake: Cake,
  Sun: Sun,
  Briefcase: Briefcase,
  Presentation: Presentation,
  BookOpen: BookOpen,
  PartyPopper: PartyPopper,
  Coffee: Coffee,
  Gem: Gem,
  Crown: Crown,
  Gift: Gift,
  Sparkles: Sparkles,
  // أيقونات إضافية للقوالب
  Star: Star,
};

// دالة للحصول على أيقونة القالب
const getTemplateIcon = (iconName: string) => {
  return templateIcons[iconName] || Sparkles;
};

// خريطة ألوان Tailwind إلى CSS
const colorMap: Record<string, { from: string; to: string }> = {
  'from-rose-500 to-pink-600': { from: '#f43f5e', to: '#db2777' },
  'from-amber-500 to-orange-500': { from: "var(--yellow-500)", to: '#f97316' },
  'from-orange-500 to-amber-500': { from: '#f97316', to: "var(--yellow-500)" },
  'from-indigo-500 to-purple-600': { from: '#6366f1', to: '#9333ea' },
  'from-sky-600 to-blue-700': { from: '#0284c7', to: '#1d4ed8' },
  'from-blue-600 to-indigo-700': { from: "var(--nasaq-primary-dark)", to: '#4338ca' },
  'from-pink-500 to-rose-600': { from: '#ec4899', to: '#e11d48' },
  'from-blue-500 to-indigo-600': { from: "var(--nasaq-primary)", to: '#4f46e5' },
  'from-amber-500 to-orange-600': { from: "var(--yellow-500)", to: '#ea580c' },
  'from-green-500 to-emerald-600': { from: '#22c55e', to: '#059669' },
  'from-emerald-500 to-teal-600': { from: "var(--green-500)", to: '#0d9488' },
  'from-yellow-500 to-amber-600': { from: "var(--mahfal-accent)", to: '#d97706' },
  'from-purple-500 to-violet-600': { from: '#a855f7', to: "var(--souq-primary)" },
  'from-slate-500 to-gray-600': { from: "var(--gray-500)", to: "var(--gray-600)" },
  'from-cyan-500 to-blue-600': { from: '#06b6d4', to: "var(--nasaq-primary-dark)" },
  'from-indigo-500 to-blue-600': { from: '#6366f1', to: "var(--nasaq-primary-dark)" },
  'from-red-500 to-rose-600': { from: "var(--red-500)", to: '#e11d48' },
  'from-violet-500 to-purple-600': { from: "var(--souq-primary-light)", to: '#9333ea' },
  'from-teal-700 to-cyan-800': { from: '#0f766e', to: '#155e75' },
  'from-red-600 to-rose-700': { from: '#dc2626', to: '#be123c' },
  'from-blue-800 to-indigo-900': { from: "var(--nasaq-primary-dark)", to: '#312e81' },
};

// دالة للحصول على ألوان CSS من ألوان Tailwind
const getGradientStyle = (color: string) => {
  const colors = colorMap[color];
  if (colors) {
    return { background: `linear-gradient(to bottom right, ${colors.from}, ${colors.to})` };
  }
  // لون افتراضي
  return { background: 'linear-gradient(to bottom right, var(--mahfal-primary), #6B0F2B)' };
};

export default function PlanTemplates() {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  // نتائج البحث
  const searchResults = useMemo(() => {
    if (!searchQuery) return [];
    return searchTemplates(searchQuery);
  }, [searchQuery]);

  // اختيار قالب
  const handleSelectTemplate = (template: EventTemplate) => {
    localStorage.setItem("selectedTemplate", JSON.stringify(template));
    navigate("/plan/details");
  };

  // تنسيق الميزانية
  const formatBudget = (min: number, max: number) => {
    if (min >= 1000) {
      return `${(min/1000).toFixed(0)}k - ${(max/1000).toFixed(0)}k`;
    }
    return `${min.toLocaleString()} - ${max.toLocaleString()}`;
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]" dir="rtl">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="container">
          <div className="flex items-center justify-between h-14">
            <Link href="/mahfal/plan">
              <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors">
                <ArrowRight className="w-4 h-4" />
                رجوع
              </button>
            </Link>
            <div className="text-center">
              <span className="text-sm font-bold text-[var(--mahfal-primary)]">القوالب الجاهزة</span>
              <span className="text-xs text-gray-400 block">{templateStats.total} قالب</span>
            </div>
            <div className="w-16" />
          </div>
        </div>
      </header>

      <div className="container pt-20 pb-12 px-5">
        {/* البحث */}
        <div className="relative mb-6">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            type="text"
            placeholder="ابحث عن قالب... (زفاف، عزيمة، مؤتمر...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10 py-6 rounded-xl border-2 border-gray-100 focus:border-[var(--mahfal-primary)]/30 bg-white"
          />
        </div>

        {/* نتائج البحث */}
        {searchQuery && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-500">نتائج البحث ({searchResults.length})</p>
              {searchResults.length > 0 && (
                <button 
                  onClick={() => setSearchQuery("")}
                  className="text-xs text-[var(--mahfal-primary)]"
                >
                  مسح البحث
                </button>
              )}
            </div>
            {searchResults.length > 0 ? (
              <div className="space-y-3">
                {searchResults.slice(0, 10).map((template) => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    onSelect={handleSelectTemplate}
                    formatBudget={formatBudget}
                  />
                ))}
                {searchResults.length > 10 && (
                  <p className="text-center text-sm text-gray-400 py-2">
                    و {searchResults.length - 10} قالب آخر...
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <p>لم يتم العثور على نتائج</p>
                <Link href="/plan/custom">
                  <button className="mt-3 text-[var(--mahfal-primary)] text-sm underline">
                    صمم مناسبتك بنفسك
                  </button>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* المحتوى الرئيسي (يظهر عند عدم البحث) */}
        {!searchQuery && (
          <>
            {/* القوالب الشائعة */}
            <div className="mb-8">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Star className="w-5 h-5 text-[var(--mahfal-primary)]" />
                الأكثر استخداماً
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {popularTemplates.slice(0, 6).map((template) => {
                  const PopularIcon = getTemplateIcon(template.icon);
                  return (
                  <button
                    key={template.id}
                    onClick={() => handleSelectTemplate(template)}
                    className="group relative flex flex-col items-center gap-3 p-5 rounded-2xl bg-white border-2 border-gray-100 hover:border-[var(--mahfal-primary)]/30 hover:shadow-xl transition-all"
                  >
                    <div className="w-14 h-14 rounded-xl bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
                      <PopularIcon className="w-7 h-7 text-[var(--mahfal-primary)]" />
                    </div>
                    <span className="text-sm font-bold text-gray-800 group-hover:text-[var(--mahfal-primary)] transition-colors">
                      {template.name}
                    </span>
                    <span className="text-xs text-gray-400">
                      {template.tasks.length} مهمة
                    </span>
                  </button>
                  );
                })}
              </div>
            </div>

            {/* زر عرض جميع التصنيفات */}
            <button
              onClick={() => setShowAllCategories(!showAllCategories)}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-600 font-medium transition-colors mb-6"
            >
              {showAllCategories ? "إخفاء التصنيفات" : `عرض جميع التصنيفات (${templateCategories.length})`}
              <ChevronDown className={`w-5 h-5 transition-transform ${showAllCategories ? "rotate-180" : ""}`} />
            </button>

            {/* جميع التصنيفات */}
            {showAllCategories && (
              <div className="space-y-3">
                {templateCategories.map((category) => {
                  const CategoryIcon = templateIcons[category.icon] || Sparkles;
                  const isExpanded = expandedCategory === category.id;
                  
                  return (
                    <div key={category.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                      <button
                        onClick={() => setExpandedCategory(isExpanded ? null : category.id)}
                        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
                            <CategoryIcon className="w-5 h-5 text-[var(--mahfal-primary)]" />
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-gray-800">{category.name}</span>
                            <span className="text-xs text-gray-400 block">{category.templates.length} قالب</span>
                          </div>
                        </div>
                        <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                      </button>
                      
                      {isExpanded && (
                        <div className="px-4 pb-4 space-y-2">
                          {category.templates.map((template) => (
                            <TemplateCard
                              key={template.id}
                              template={template}
                              onSelect={handleSelectTemplate}
                              formatBudget={formatBudget}
                              compact
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* رابط التصميم المخصص */}
            <div className="mt-8 p-4 rounded-xl bg-[var(--mahfal-primary)]/5 border border-[var(--mahfal-primary)]/20 border-dashed">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[var(--mahfal-primary)]/10 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-[var(--mahfal-primary)]" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-gray-700">لم تجد ما تبحث عنه؟</p>
                  <p className="text-xs text-gray-500">صمم مناسبتك بنفسك من الصفر</p>
                </div>
                <Link href="/plan/custom">
                  <button className="px-4 py-2 rounded-lg bg-[var(--mahfal-primary)] text-white text-sm font-medium hover:bg-[#6B0F2B] transition-colors">
                    تصميم مخصص
                  </button>
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// مكون بطاقة القالب
function TemplateCard({
  template,
  onSelect,
  formatBudget,
  compact = false,
}: {
  template: EventTemplate;
  onSelect: (template: EventTemplate) => void;
  formatBudget: (min: number, max: number) => string;
  compact?: boolean;
}) {
  const TemplateIcon = getTemplateIcon(template.icon);
  
  if (compact) {
    return (
      <button
        onClick={() => onSelect(template)}
        className="w-full flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-[var(--mahfal-primary)]/10 transition-colors text-right"
      >
        <div className="w-10 h-10 rounded-lg bg-[var(--mahfal-primary)]/10 flex items-center justify-center flex-shrink-0">
          <TemplateIcon className="w-5 h-5 text-[var(--mahfal-primary)]" />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-sm font-medium text-gray-700 block truncate">{template.name}</span>
          <span className="text-xs text-gray-400">{template.tasks.length} مهمة</span>
        </div>
        <ChevronLeft className="w-4 h-4 text-gray-400" />
      </button>
    );
  }

  return (
    <button
      onClick={() => onSelect(template)}
      className="w-full p-4 rounded-xl bg-white border-2 border-gray-100 hover:border-[var(--mahfal-primary)]/30 hover:shadow-lg transition-all text-right"
    >
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 rounded-xl bg-[var(--mahfal-primary)]/10 flex items-center justify-center flex-shrink-0">
          <TemplateIcon className="w-6 h-6 text-[var(--mahfal-primary)]" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-800 truncate">{template.name}</h3>
          <p className="text-sm text-gray-500 line-clamp-2 mt-1">
            {template.description}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-3">
        <Badge variant="secondary" className="text-xs bg-gray-100">
          <Clock className="w-3 h-3 ml-1" />
          {template.planningDays} يوم
        </Badge>
        <Badge variant="secondary" className="text-xs bg-gray-100">
          {template.tasks.length} مهمة
        </Badge>
        <Badge variant="secondary" className="text-xs bg-gray-100">
          <Users className="w-3 h-3 ml-1" />
          {template.estimatedGuests.min}-{template.estimatedGuests.max}
        </Badge>
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
        <div className="flex items-center gap-1 text-sm text-gray-500">
          <DollarSign className="w-4 h-4" />
          <span>{formatBudget(template.estimatedBudget.min, template.estimatedBudget.max)} ر.س</span>
        </div>
        <ChevronLeft className="w-5 h-5 text-[var(--mahfal-primary)]" />
      </div>
    </button>
  );
}
