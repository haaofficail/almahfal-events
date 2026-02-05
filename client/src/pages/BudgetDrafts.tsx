/**
 * صفحة مسودات الميزانية - Budget Drafts Page
 */

import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { 
  FileText, Calendar, Users, DollarSign, Trash2, 
  Edit, Eye, Archive, Plus, ArrowRight, Clock,
  CheckCircle, AlertCircle, Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

export default function BudgetDrafts() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [archiveId, setArchiveId] = useState<number | null>(null);

  // جلب المسودات
  const { data: drafts, isLoading, refetch } = trpc.budgetDrafts.getMyDrafts.useQuery({
    status: "draft",
    limit: 50,
  });

  // حذف مسودة
  const deleteMutation = trpc.budgetDrafts.delete.useMutation({
    onSuccess: () => {
      toast({ title: "تم حذف المسودة بنجاح" });
      refetch();
      setDeleteId(null);
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    },
  });

  // أرشفة مسودة
  const archiveMutation = trpc.budgetDrafts.archive.useMutation({
    onSuccess: () => {
      toast({ title: "تم أرشفة المسودة بنجاح" });
      refetch();
      setArchiveId(null);
    },
    onError: (error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    },
  });

  const formatDate = (date: Date | string | null) => {
    if (!date) return "غير محدد";
    return new Date(date).toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatCurrency = (amount: number | null) => {
    if (!amount) return "0";
    return amount.toLocaleString("ar-SA");
  };

  const getBudgetLevelLabel = (level: string | null) => {
    switch (level) {
      case "economic": return "اقتصادية";
      case "balanced": return "متوازنة";
      case "premium": return "مميزة";
      default: return "غير محدد";
    }
  };

  const getBudgetLevelColor = (level: string | null) => {
    switch (level) {
      case "economic": return "bg-green-100 text-green-700";
      case "balanced": return "bg-blue-100 text-blue-700";
      case "premium": return "bg-amber-100 text-amber-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center" dir="rtl">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">يرجى تسجيل الدخول</h2>
            <p className="text-gray-500 mb-4">لعرض مسودات الميزانية الخاصة بك</p>
            <Link href="/login">
              <Button className="bg-[var(--mahfal-primary)] hover:bg-[#6d102c]">
                تسجيل الدخول
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA]" dir="rtl">
      {/* Header */}
      <header className="bg-white sticky top-0 z-50 shadow-sm">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between">
            <Link href="/mahfal/plan">
              <Button variant="ghost" size="icon">
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-lg font-bold text-[#1A1A1A]">مسودات الميزانية</h1>
            <div className="w-10" />
          </div>
        </div>
      </header>

      <main className="px-5 py-6 max-w-4xl mx-auto">
        {/* إحصائيات سريعة */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <FileText className="w-6 h-6 text-[var(--mahfal-primary)] mx-auto mb-2" />
              <p className="text-2xl font-bold">{drafts?.length || 0}</p>
              <p className="text-xs text-gray-500">مسودة محفوظة</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <DollarSign className="w-6 h-6 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold">
                {drafts?.reduce((sum, d) => sum + (d.estimatedTotal || 0), 0).toLocaleString("ar-SA") || 0}
              </p>
              <p className="text-xs text-gray-500">إجمالي التكاليف</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Users className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <p className="text-2xl font-bold">
                {drafts?.reduce((sum, d) => sum + (d.guestCount || 0), 0) || 0}
              </p>
              <p className="text-xs text-gray-500">إجمالي الضيوف</p>
            </CardContent>
          </Card>
        </div>

        {/* زر إنشاء مسودة جديدة */}
        <Link href="/mahfal/plan">
          <Button className="w-full mb-6 bg-[var(--mahfal-primary)] hover:bg-[#6d102c] py-6">
            <Plus className="w-5 h-5 ml-2" />
            إنشاء مسودة جديدة
          </Button>
        </Link>

        {/* قائمة المسودات */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="h-6 w-1/3 mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-4" />
                  <div className="flex gap-2">
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-8 w-20" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : drafts && drafts.length > 0 ? (
          <div className="space-y-4">
            {drafts.map((draft) => (
              <Card key={draft.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-lg text-[#1A1A1A]">
                        {draft.eventName || draft.templateName || "مسودة بدون اسم"}
                      </h3>
                      <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                        {draft.eventDate && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {formatDate(draft.eventDate)}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {draft.guestCount} ضيف
                        </span>
                      </div>
                    </div>
                    <Badge className={getBudgetLevelColor(draft.budgetLevel)}>
                      {getBudgetLevelLabel(draft.budgetLevel)}
                    </Badge>
                  </div>

                  {/* معلومات الميزانية */}
                  <div className="bg-gray-50 rounded-lg p-3 mb-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500">الميزانية المحددة</p>
                        <p className="font-bold text-[var(--mahfal-primary)]">
                          {draft.totalBudget ? `${formatCurrency(draft.totalBudget)} ر.س` : "غير محددة"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">التكلفة التقديرية</p>
                        <p className="font-bold text-green-600">
                          {formatCurrency(draft.estimatedTotal)} ر.س
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* المهام المختارة */}
                  {draft.selectedTasks && draft.selectedTasks.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs text-gray-500 mb-2">المهام المختارة ({draft.selectedTasks.length})</p>
                      <div className="flex flex-wrap gap-1">
                        {draft.selectedTasks.slice(0, 5).map((task: any, index: number) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {task.name}
                          </Badge>
                        ))}
                        {draft.selectedTasks.length > 5 && (
                          <Badge variant="outline" className="text-xs">
                            +{draft.selectedTasks.length - 5} أخرى
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}

                  {/* تاريخ التحديث */}
                  <div className="flex items-center gap-1 text-xs text-gray-400 mb-3">
                    <Clock className="w-3 h-3" />
                    آخر تحديث: {formatDate(draft.updatedAt)}
                  </div>

                  {/* أزرار الإجراءات */}
                  <div className="flex gap-2">
                    <Button
                      variant="default"
                      size="sm"
                      className="flex-1 bg-[var(--mahfal-primary)] hover:bg-[#6d102c]"
                      onClick={() => navigate(`/plan/details?draftId=${draft.id}`)}
                    >
                      <Edit className="w-4 h-4 ml-1" />
                      متابعة التخطيط
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setArchiveId(draft.id)}
                    >
                      <Archive className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => setDeleteId(draft.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <Sparkles className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-[#1A1A1A] mb-2">
                لا توجد مسودات محفوظة
              </h3>
              <p className="text-gray-500 mb-4">
                ابدأ بتخطيط مناسبتك واحفظها كمسودة للرجوع إليها لاحقاً
              </p>
              <Link href="/mahfal/plan">
                <Button className="bg-[var(--mahfal-primary)] hover:bg-[#6d102c]">
                  <Plus className="w-4 h-4 ml-2" />
                  ابدأ التخطيط
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </main>

      {/* نافذة تأكيد الحذف */}
      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>حذف المسودة</AlertDialogTitle>
            <AlertDialogDescription>
              هل أنت متأكد من حذف هذه المسودة؟ لا يمكن التراجع عن هذا الإجراء.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row-reverse gap-2">
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => deleteId && deleteMutation.mutate({ id: deleteId })}
            >
              حذف
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* نافذة تأكيد الأرشفة */}
      <AlertDialog open={archiveId !== null} onOpenChange={() => setArchiveId(null)}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>أرشفة المسودة</AlertDialogTitle>
            <AlertDialogDescription>
              هل تريد أرشفة هذه المسودة؟ يمكنك استعادتها لاحقاً من الأرشيف.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row-reverse gap-2">
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
            <AlertDialogAction
              className="bg-[var(--mahfal-primary)] hover:bg-[#6d102c]"
              onClick={() => archiveId && archiveMutation.mutate({ id: archiveId })}
            >
              أرشفة
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
