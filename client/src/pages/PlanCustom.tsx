import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  ArrowRight, Plus, Trash2, Check, Sparkles,
  Calendar, Users, DollarSign, ListTodo, ChevronDown, ChevronUp
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/contexts/ToastContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

// فئات المهام المقترحة
const taskCategories = [
  { id: "venue", name: "المكان والقاعة", tasks: ["حجز القاعة", "تجهيز الديكور", "الإضاءة", "الصوتيات"] },
  { id: "catering", name: "الضيافة والطعام", tasks: ["بوفيه الطعام", "المشروبات", "الحلويات", "القهوة والشاي"] },
  { id: "media", name: "التصوير والإعلام", tasks: ["مصور فوتوغرافي", "مصور فيديو", "تغطية إعلامية"] },
  { id: "entertainment", name: "الترفيه", tasks: ["فرقة موسيقية", "منسق حفلات", "ألعاب وأنشطة"] },
  { id: "logistics", name: "اللوجستيات", tasks: ["النقل والمواصلات", "مواقف السيارات", "الأمن والسلامة"] },
  { id: "other", name: "أخرى", tasks: ["دعوات", "هدايا", "زهور وتنسيقات"] },
];

interface CustomTask {
  id: number;
  name: string;
  category: string;
  estimatedCost: number;
}

export default function PlanCustom() {
  const [, navigate] = useLocation();
  const { showToast } = useToast();
  const { user } = useAuth();
  
  // حالة النموذج
  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [guestCount, setGuestCount] = useState<number>(50);
  const [tasks, setTasks] = useState<CustomTask[]>([]);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(["venue"]));
  
  // إضافة مهمة جديدة
  const [newTaskName, setNewTaskName] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState("other");
  const [newTaskCost, setNewTaskCost] = useState<number>(0);

  // حساب التكلفة الإجمالية
  const totalCost = tasks.reduce((sum, t) => sum + t.estimatedCost, 0);

  // إضافة مهمة من القائمة المقترحة
  const handleAddSuggestedTask = (taskName: string, categoryId: string) => {
    const exists = tasks.some(t => t.name === taskName);
    if (exists) {
      showToast({ type: "info", title: "موجودة", message: "هذه المهمة مضافة بالفعل" });
      return;
    }
    const newTask: CustomTask = {
      id: Date.now(),
      name: taskName,
      category: categoryId,
      estimatedCost: 0,
    };
    setTasks([...tasks, newTask]);
    showToast({ type: "success", title: "تمت الإضافة", message: `تمت إضافة "${taskName}"` });
  };

  // إضافة مهمة مخصصة
  const handleAddCustomTask = () => {
    if (!newTaskName.trim()) {
      showToast({ type: "error", title: "خطأ", message: "يرجى إدخال اسم المهمة" });
      return;
    }
    const newTask: CustomTask = {
      id: Date.now(),
      name: newTaskName,
      category: newTaskCategory,
      estimatedCost: newTaskCost,
    };
    setTasks([...tasks, newTask]);
    setNewTaskName("");
    setNewTaskCost(0);
    showToast({ type: "success", title: "تمت الإضافة", message: "تمت إضافة المهمة" });
  };

  // حذف مهمة
  const handleDeleteTask = (taskId: number) => {
    setTasks(tasks.filter(t => t.id !== taskId));
  };

  // تحديث تكلفة مهمة
  const handleUpdateTaskCost = (taskId: number, cost: number) => {
    setTasks(tasks.map(t => t.id === taskId ? { ...t, estimatedCost: cost } : t));
  };

  // تبديل توسيع الفئة
  const toggleCategory = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };

  const handleCreateEvent = async () => {
    if (!user) {
      showToast({ type: "error", title: "خطأ", message: "يرجى تسجيل الدخول أولاً" });
      return;
    }
    if (!eventName.trim()) {
      showToast({ type: "error", title: "خطأ", message: "يرجى إدخال اسم المناسبة" });
      return;
    }
    if (tasks.length === 0) {
      showToast({ type: "error", title: "خطأ", message: "يرجى إضافة مهمة واحدة على الأقل" });
      return;
    }

    // حفظ بيانات المناسبة في localStorage والانتقال لصفحة التفاصيل
    localStorage.setItem("customEventData", JSON.stringify({
      name: eventName,
      eventDate,
      guestCount,
      budget: totalCost,
      tasks: tasks.map(t => ({
        name: t.name,
        category: t.category,
        estimatedCost: t.estimatedCost,
      })),
    }));
    
    showToast({ type: "success", title: "تم الحفظ", message: "تم حفظ بيانات المناسبة" });
    navigate("/plan/details");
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
            <span className="text-sm font-bold text-[#8B1538]">تصميم مخصص</span>
            <div className="w-16" />
          </div>
        </div>
      </header>

      <div className="container pt-20 pb-32 px-5">
        {/* العنوان */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 mx-auto mb-3 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg">
            <Sparkles className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">صمم مناسبتك</h1>
          <p className="text-sm text-gray-500 mt-1">أنشئ خطة مخصصة من الصفر</p>
        </div>

        {/* معلومات المناسبة الأساسية */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm mb-6">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#8B1538]" />
            معلومات المناسبة
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-600 mb-1 block">اسم المناسبة *</label>
              <Input
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                placeholder="مثال: حفل تكريم الموظفين"
                className="rounded-xl"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">التاريخ</label>
                <Input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="rounded-xl"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">عدد الضيوف</label>
                <Input
                  type="number"
                  value={guestCount}
                  onChange={(e) => setGuestCount(parseInt(e.target.value) || 0)}
                  className="rounded-xl"
                  min={1}
                />
              </div>
            </div>
          </div>
        </div>

        {/* المهام المقترحة */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm mb-6">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <ListTodo className="w-5 h-5 text-[#8B1538]" />
            اختر المهام المطلوبة
          </h2>
          
          <div className="space-y-3">
            {taskCategories.map((category) => {
              const isExpanded = expandedCategories.has(category.id);
              const categoryTasks = tasks.filter(t => t.category === category.id);
              
              return (
                <div key={category.id} className="border border-gray-100 rounded-xl overflow-hidden">
                  <button
                    onClick={() => toggleCategory(category.id)}
                    className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-700">{category.name}</span>
                      {categoryTasks.length > 0 && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-[#8B1538] text-white">
                          {categoryTasks.length}
                        </span>
                      )}
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                  
                  {isExpanded && (
                    <div className="p-3 space-y-2">
                      {/* المهام المقترحة */}
                      <div className="flex flex-wrap gap-2">
                        {category.tasks.map((taskName) => {
                          const isAdded = tasks.some(t => t.name === taskName);
                          return (
                            <button
                              key={taskName}
                              onClick={() => handleAddSuggestedTask(taskName, category.id)}
                              disabled={isAdded}
                              className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                                isAdded
                                  ? "bg-green-100 text-green-700 cursor-default"
                                  : "bg-gray-100 text-gray-600 hover:bg-[#8B1538]/10 hover:text-[#8B1538]"
                              }`}
                            >
                              {isAdded ? <Check className="w-3 h-3 inline ml-1" /> : <Plus className="w-3 h-3 inline ml-1" />}
                              {taskName}
                            </button>
                          );
                        })}
                      </div>
                      
                      {/* المهام المضافة مع التكلفة */}
                      {categoryTasks.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-100 space-y-2">
                          {categoryTasks.map((task) => (
                            <div key={task.id} className="flex items-center gap-3 p-2 rounded-lg bg-green-50">
                              <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                              <span className="flex-1 text-sm text-gray-700">{task.name}</span>
                              <Input
                                type="number"
                                value={task.estimatedCost || ""}
                                onChange={(e) => handleUpdateTaskCost(task.id, parseInt(e.target.value) || 0)}
                                placeholder="التكلفة"
                                className="w-24 h-8 text-sm rounded-lg"
                              />
                              <span className="text-xs text-gray-400">ر.س</span>
                              <button
                                onClick={() => handleDeleteTask(task.id)}
                                className="p-1 text-red-400 hover:text-red-600 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* إضافة مهمة مخصصة */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm mb-6">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-[#8B1538]" />
            إضافة مهمة مخصصة
          </h2>
          
          <div className="space-y-3">
            <Input
              value={newTaskName}
              onChange={(e) => setNewTaskName(e.target.value)}
              placeholder="اسم المهمة"
              className="rounded-xl"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={newTaskCategory}
                onChange={(e) => setNewTaskCategory(e.target.value)}
                className="px-3 py-2 rounded-xl border border-gray-200 text-sm"
              >
                {taskCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
              <Input
                type="number"
                value={newTaskCost || ""}
                onChange={(e) => setNewTaskCost(parseInt(e.target.value) || 0)}
                placeholder="التكلفة (ر.س)"
                className="rounded-xl"
              />
            </div>
            <Button
              onClick={handleAddCustomTask}
              variant="outline"
              className="w-full rounded-xl"
            >
              <Plus className="w-4 h-4 ml-2" />
              إضافة المهمة
            </Button>
          </div>
        </div>
      </div>

      {/* الشريط السفلي */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4 shadow-lg">
        <div className="container">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-gray-500">التكلفة التقديرية</p>
              <p className="text-xl font-bold text-[#8B1538]">{totalCost.toLocaleString('ar-SA')} ر.س</p>
            </div>
            <div className="text-left">
              <p className="text-xs text-gray-500">المهام المضافة</p>
              <p className="text-lg font-bold text-gray-900">{tasks.length} مهمة</p>
            </div>
          </div>
          <Button
            onClick={handleCreateEvent}
            disabled={!eventName || tasks.length === 0}
            className="w-full h-12 rounded-xl bg-gradient-to-r from-[#8B1538] to-[#6B102B] hover:from-[#7A1230] hover:to-[#5A0E25] text-white font-bold"
          >
            متابعة التخطيط
          </Button>
        </div>
      </div>
    </div>
  );
}
