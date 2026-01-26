import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { 
  ArrowRight, Heart, Users, Building2, Landmark, 
  GraduationCap, Tent, Flag, Moon, Trophy, Gift,
  Sparkles, Search, ChevronDown, ChevronLeft,
  Star, Clock, DollarSign, Palette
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

// أيقونات الفئات
const categoryIcons: Record<string, any> = {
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
    <div className="min-h-screen bg-gradient-to-b from-[#FDF8F3] to-white" dir="rtl">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="container">
          <div className="flex items-center justify-between h-14">
            <Link href="/plan">
              <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors">
                <ArrowRight className="w-4 h-4" />
                رجوع
              </button>
            </Link>
            <div className="text-center">
              <span className="text-sm font-bold text-[#8B1538]">القوالب الجاهزة</span>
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
            className="pr-10 py-6 rounded-xl border-2 border-gray-100 focus:border-[#8B1538]/30 bg-white"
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
                  className="text-xs text-[#8B1538]"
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
                  <button className="mt-3 text-[#8B1538] text-sm underline">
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
                <Star className="w-5 h-5 text-amber-500" />
                الأكثر استخداماً
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {popularTemplates.slice(0, 6).map((template) => (
                  <button
                    key={template.id}
                    onClick={() => handleSelectTemplate(template)}
                    className="group relative flex flex-col items-center gap-3 p-5 rounded-2xl bg-white border-2 border-gray-100 hover:border-[#8B1538]/30 hover:shadow-xl transition-all"
                  >
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${template.color} flex items-center justify-center shadow-lg`}>
                      <Sparkles className="w-7 h-7 text-white" />
                    </div>
                    <span className="text-sm font-bold text-gray-800 group-hover:text-[#8B1538] transition-colors">
                      {template.name}
                    </span>
                    <span className="text-xs text-gray-400">
                      {template.tasks.length} مهمة
                    </span>
                  </button>
                ))}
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
                  const CategoryIcon = categoryIcons[category.icon] || Sparkles;
                  const isExpanded = expandedCategory === category.id;
                  
                  return (
                    <div key={category.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                      <button
                        onClick={() => setExpandedCategory(isExpanded ? null : category.id)}
                        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${category.color} flex items-center justify-center`}>
                            <CategoryIcon className="w-5 h-5 text-white" />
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
            <div className="mt-8 p-4 rounded-xl bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-gray-700">لم تجد ما تبحث عنه؟</p>
                  <p className="text-xs text-gray-500">صمم مناسبتك بنفسك من الصفر</p>
                </div>
                <Link href="/plan/custom">
                  <button className="px-4 py-2 rounded-lg bg-purple-500 text-white text-sm font-medium hover:bg-purple-600 transition-colors">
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
  if (compact) {
    return (
      <button
        onClick={() => onSelect(template)}
        className="w-full flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-[#8B1538]/10 transition-colors text-right"
      >
        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${template.color} flex items-center justify-center flex-shrink-0`}>
          <Sparkles className="w-5 h-5 text-white" />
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
      className="w-full p-4 rounded-xl bg-white border-2 border-gray-100 hover:border-[#8B1538]/30 hover:shadow-lg transition-all text-right"
    >
      <div className="flex items-start gap-3">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${template.color} flex items-center justify-center flex-shrink-0`}>
          <Sparkles className="w-6 h-6 text-white" />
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
        <ChevronLeft className="w-5 h-5 text-[#8B1538]" />
      </div>
    </button>
  );
}
