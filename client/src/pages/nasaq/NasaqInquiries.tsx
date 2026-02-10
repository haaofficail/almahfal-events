import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  MessageSquare, Search, Send, Clock, CheckCircle2, 
  User, Package, Calendar 
} from "lucide-react";
import { toast } from "sonner";

export default function NasaqInquiries() {
  const [status, setStatus] = useState<"all" | "pending" | "answered">("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedInquiry, setSelectedInquiry] = useState<any>(null);
  const [replyMessage, setReplyMessage] = useState("");

  // الحصول على الاستفسارات
  const { data, isLoading, refetch } = trpc.vendor.getInquiries.useQuery({
    status,
    search,
    page,
    limit: 20,
  });

  // الرد على استفسار
  const replyMutation = trpc.vendor.replyToInquiry.useMutation({
    onSuccess: () => {
      toast.success("تم إرسال الرد بنجاح");
      setReplyMessage("");
      setSelectedInquiry(null);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء إرسال الرد");
    },
  });

  // قوالب الردود
  const { data: templates } = trpc.vendor.getInquiryTemplates.useQuery();

  const handleReply = () => {
    if (!selectedInquiry || !replyMessage.trim()) {
      toast.error("يرجى كتابة رد");
      return;
    }

    replyMutation.mutate({
      inquiryId: selectedInquiry.id,
      message: replyMessage,
    });
  };

  const useTemplate = (content: string) => {
    setReplyMessage(content);
  };

  const stats = {
    total: data?.total || 0,
    pending: data?.inquiries.filter(i => i.status === "pending").length || 0,
    answered: data?.inquiries.filter(i => i.status === "answered").length || 0,
  };

  return (
    <div className="p-5 space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold nasaq-text-primary flex items-center gap-3">
          <MessageSquare className="w-8 h-8 text-[color:var(--nasaq-primary)]" />
          إدارة الاستفسارات
        </h1>
        <p className="nasaq-text-sec mt-2">
          الرد على استفسارات العملاء حول خدماتك
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5 bg-gradient-to-br from-[background-color:var(--nasaq-bg-light)] to-[background-color:var(--nasaq-bg-light)] border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[color:var(--nasaq-primary)] font-medium mb-1">إجمالي الاستفسارات</p>
              <p className="text-2xl font-bold text-nasaq-text-primary">{stats.total}</p>
            </div>
            <MessageSquare className="w-12 h-12 text-[color:var(--nasaq-primary)] opacity-50" />
          </div>
        </Card>

        <Card className="p-5 bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-600 font-medium mb-1">بانتظار الرد</p>
              <p className="text-2xl font-bold text-yellow-900">{stats.pending}</p>
            </div>
            <Clock className="w-12 h-12 text-yellow-600 opacity-50" />
          </div>
        </Card>

        <Card className="p-5 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 font-medium mb-1">تم الرد عليها</p>
              <p className="text-2xl font-bold text-green-900">{stats.answered}</p>
            </div>
            <CheckCircle2 className="w-12 h-12 text-green-600 opacity-50" />
          </div>
        </Card>
      </div>

      {/* الفلاتر */}
      <Card className="p-5">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 nasaq-text-muted" />
            <Input
              type="text"
              placeholder="بحث في الاستفسارات..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pr-10"
            />
          </div>

          <div className="flex gap-2">
            <Button
              variant={status === "all" ? "default" : "outline"}
              onClick={() => setStatus("all")}
              className={status === "all" ? "bg-[color:var(--nasaq-primary)]" : ""}
            >
              الكل ({stats.total})
            </Button>
            <Button
              variant={status === "pending" ? "default" : "outline"}
              onClick={() => setStatus("pending")}
              className={status === "pending" ? "bg-yellow-600" : ""}
            >
              معلقة ({stats.pending})
            </Button>
            <Button
              variant={status === "answered" ? "default" : "outline"}
              onClick={() => setStatus("answered")}
              className={status === "answered" ? "bg-green-600" : ""}
            >
              مجابة ({stats.answered})
            </Button>
          </div>
        </div>
      </Card>

      {/* قائمة الاستفسارات */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-16 h-14 border-4 border-[color:var(--nasaq-primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="nasaq-text-sec">جاري التحميل...</p>
          </div>
        </div>
      ) : data?.inquiries.length === 0 ? (
        <Card className="p-12 text-center">
          <MessageSquare className="w-16 h-14 nasaq-text-muted mx-auto mb-4" />
          <h3 className="text-xl font-semibold nasaq-text-sec mb-2">لا توجد استفسارات</h3>
          <p className="nasaq-text-sec">لم يتم استلام أي استفسارات بعد</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {data?.inquiries.map((inquiry) => (
            <Card 
              key={inquiry.id} 
              className={`p-5 hover:shadow-lg transition-shadow cursor-pointer ${
                selectedInquiry?.id === inquiry.id ? "ring-2 ring-[background-color:var(--nasaq-bg-light)]0" : ""
              }`}
              onClick={() => setSelectedInquiry(inquiry)}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[background-color:var(--nasaq-bg-light)] rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-[color:var(--nasaq-primary)]" />
                  </div>
                  <div>
                    <h3 className="font-semibold nasaq-text-primary">{inquiry.customerName}</h3>
                    <p className="text-sm nasaq-text-sec">{inquiry.customerEmail}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  inquiry.status === "pending" 
                    ? "bg-yellow-100 text-yellow-700" 
                    : "bg-green-100 text-green-700"
                }`}>
                  {inquiry.status === "pending" ? "معلق" : "تم الرد"}
                </span>
              </div>

              {/* الخدمة */}
              <div className="flex items-center gap-2 mb-3 text-sm nasaq-text-sec">
                <Package className="w-4 h-4" />
                <span>{inquiry.serviceName}</span>
              </div>

              {/* السؤال */}
              <div className="mb-4">
                <p className="nasaq-text-primary leading-relaxed">{inquiry.question}</p>
              </div>

              {/* التاريخ */}
              <div className="flex items-center gap-2 text-xs nasaq-text-sec">
                <Calendar className="w-4 h-4" />
                <span>{new Date(inquiry.createdAt).toLocaleDateString("ar-SA")}</span>
              </div>

              {/* الردود */}
              {inquiry.replies && inquiry.replies.length > 0 && (
                <div className="mt-4 pt-4 border-t space-y-3">
                  {inquiry.replies.map((reply: any) => (
                    <div 
                      key={reply.id}
                      className={`p-3 rounded-lg ${
                        reply.isVendor 
                          ? "bg-[background-color:var(--nasaq-bg-light)] border border-blue-200" 
                          : "nasaq-bg-page border nasaq-border-default"
                      }`}
                    >
                      <p className="text-sm nasaq-text-primary">{reply.message}</p>
                      <p className="text-xs nasaq-text-sec mt-1">
                        {new Date(reply.createdAt).toLocaleDateString("ar-SA")}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* زر الرد */}
              {inquiry.status === "pending" && (
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedInquiry(inquiry);
                  }}
                  className="w-full mt-4 bg-[color:var(--nasaq-primary)] hover:bg-[color:var(--nasaq-primary-dark)]"
                >
                  <Send className="w-4 h-4 mr-2" />
                  الرد على الاستفسار
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* نافذة الرد */}
      {selectedInquiry && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-5 space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold nasaq-text-primary mb-2">
                    الرد على الاستفسار
                  </h2>
                  <p className="nasaq-text-sec">
                    من: {selectedInquiry.customerName}
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedInquiry(null);
                    setReplyMessage("");
                  }}
                >
                  إغلاق
                </Button>
              </div>

              {/* السؤال */}
              <div className="p-4 nasaq-bg-page rounded-lg border">
                <p className="text-sm nasaq-text-sec mb-2">السؤال:</p>
                <p className="nasaq-text-primary">{selectedInquiry.question}</p>
              </div>

              {/* قوالب الردود */}
              {templates && templates.length > 0 && (
                <div>
                  <p className="text-sm font-semibold nasaq-text-primary mb-2">
                    قوالب جاهزة:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {templates.map((template: any) => (
                      <Button
                        key={template.id}
                        variant="outline"
                        size="sm"
                        onClick={() => useTemplate(template.content)}
                      >
                        {template.title}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* حقل الرد */}
              <div>
                <label className="block text-sm font-semibold nasaq-text-primary mb-2">
                  الرد:
                </label>
                <Textarea
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  placeholder="اكتب ردك هنا..."
                  rows={6}
                  className="resize-none"
                />
              </div>

              {/* زر الإرسال */}
              <div className="flex justify-end gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedInquiry(null);
                    setReplyMessage("");
                  }}
                >
                  إلغاء
                </Button>
                <Button
                  onClick={handleReply}
                  disabled={!replyMessage.trim() || replyMutation.isPending}
                  className="bg-[color:var(--nasaq-primary)] hover:bg-[color:var(--nasaq-primary-dark)]"
                >
                  {replyMutation.isPending ? (
                    <>
                      <Send className="w-4 h-4 mr-2 animate-pulse" />
                      جاري الإرسال...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      إرسال الرد
                    </>
                  )}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
