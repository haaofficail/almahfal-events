import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { 
  HelpCircle, Search, Book, MessageSquare, Video, FileText,
  ChevronRight, ChevronDown, ExternalLink, Mail, Phone,
  Clock, CheckCircle, AlertCircle, Send, Star
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toArabicNumber } from "@/lib/arabicNumbers";
import { toast } from "sonner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const HELP_CATEGORIES = [
  { 
    id: "getting_started", 
    title: "البدء", 
    icon: CheckCircle,
    color: "text-[var(--nasaq-primary)]",
    description: "كيفية البدء في استخدام المنصة"
  },
  { 
    id: "services", 
    title: "إدارة الخدمات", 
    icon: FileText,
    color: "text-[var(--nasaq-primary)]",
    description: "إضافة وإدارة خدماتك"
  },
  { 
    id: "bookings", 
    title: "الحجوزات", 
    icon: Clock,
    color: "text-[var(--nasaq-primary)]",
    description: "إدارة الحجوزات والتقويم"
  },
  { 
    id: "payments", 
    title: "المدفوعات", 
    icon: Star,
    color: "text-[var(--nasaq-primary)]",
    description: "المحفظة والسحوبات"
  },
  { 
    id: "account", 
    title: "الحساب", 
    icon: AlertCircle,
    color: "text-[var(--nasaq-primary)]",
    description: "إعدادات الحساب والأمان"
  },
];

const FAQ_DATA = [
  {
    category: "getting_started",
    question: "كيف أبدأ في استخدام منصة نسق؟",
    answer: "بعد التسجيل، قم بإكمال ملفك الشخصي، ثم أضف خدمتك الأولى من قسم 'الخدمات'. تأكد من إضافة صور واضحة ووصف مفصل لجذب العملاء."
  },
  {
    category: "getting_started",
    question: "ما هي المتطلبات للانضمام كمورد؟",
    answer: "تحتاج إلى رقم هاتف سعودي، سجل تجاري أو ترخيص، وحساب بنكي سعودي لاستلام المدفوعات."
  },
  {
    category: "services",
    question: "كيف أضيف خدمة جديدة؟",
    answer: "اذهب إلى 'الخدمات' ← 'إضافة خدمة'، املأ التفاصيل المطلوبة (العنوان، الوصف، السعر، الموقع)، أضف صور عالية الجودة، ثم احفظ."
  },
  {
    category: "services",
    question: "كم عدد الخدمات التي يمكنني إضافتها؟",
    answer: "يعتمد على باقتك الحالية. الباقة المجانية تسمح بـ 5 خدمات، الباقة الأساسية 20 خدمة، والباقة المتقدمة غير محدودة."
  },
  {
    category: "bookings",
    question: "كيف أدير الحجوزات الواردة؟",
    answer: "ستصلك إشعارات فورية عند كل حجز جديد. يمكنك قبول أو رفض الحجز من قسم 'الحجوزات'. تأكد من الرد خلال 24 ساعة للحفاظ على تقييمك."
  },
  {
    category: "bookings",
    question: "ماذا أفعل إذا احتجت إلغاء حجز؟",
    answer: "يمكنك إلغاء الحجز من تفاصيل الحجز، لكن سيؤثر ذلك على تقييمك. تواصل مع العميل أولاً لمحاولة إيجاد حل بديل."
  },
  {
    category: "payments",
    question: "متى أستلم أموالي؟",
    answer: "يتم تحويل المبلغ إلى محفظتك بعد إتمام الخدمة بـ 48 ساعة. يمكنك طلب سحب من المحفظة في أي وقت، والتحويل يستغرق 1-3 أيام عمل."
  },
  {
    category: "payments",
    question: "ما هي عمولة المنصة؟",
    answer: "عمولة المنصة 10% من قيمة كل حجز. هذه العمولة تشمل الدعم الفني، التسويق، ومعالجة المدفوعات."
  },
  {
    category: "account",
    question: "كيف أغير رقم هاتفي؟",
    answer: "اذهب إلى 'الإعدادات' ← 'الملف الشخصي'، أدخل الرقم الجديد، وسنرسل لك رمز تحقق."
  },
  {
    category: "account",
    question: "كيف أحمي حسابي؟",
    answer: "استخدم كلمة مرور قوية، فعّل المصادقة الثنائية، ولا تشارك بيانات دخولك مع أحد."
  },
];

export default function VendorHelpCenter() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [supportDialog, setSupportDialog] = useState(false);
  const [supportForm, setSupportForm] = useState({
    subject: "",
    category: "general",
    priority: "medium",
    message: "",
  });

  // Queries
  const { data: tickets, refetch } = trpc.vendor.getSupportTickets.useQuery();
  const { data: stats } = trpc.vendor.getHelpStats.useQuery();

  // Mutations
  const createTicket = trpc.vendor.createSupportTicket.useMutation({
    onSuccess: () => {
      toast.success("تم إرسال طلب الدعم بنجاح");
      setSupportDialog(false);
      setSupportForm({
        subject: "",
        category: "general",
        priority: "medium",
        message: "",
      });
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "فشل إرسال طلب الدعم");
    },
  });

  // Filter FAQs
  const filteredFAQs = FAQ_DATA.filter((faq) => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || faq.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const handleSubmitTicket = () => {
    if (!supportForm.subject.trim() || !supportForm.message.trim()) {
      toast.error("يرجى إدخال الموضوع والرسالة");
      return;
    }

    // @ts-expect-error auto-fix
    createTicket.mutate(supportForm);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <HelpCircle className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-bold mb-2">مركز المساعدة</h1>
        <p className="nasaq-text-sec">
          كيف يمكننا مساعدتك اليوم؟
        </p>
      </div>

      {/* Search */}
      <div className="max-w-2xl mx-auto">
        <div className="relative">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 nasaq-text-sec" />
          <Input
            placeholder="ابحث عن إجابة..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-12 h-12 text-lg"
          />
        </div>
      </div>

      {/* Quick Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
          <div className="nasaq-bg-surface rounded-lg border p-4 text-center">
            <Book className="w-8 h-8 mx-auto mb-2 text-[var(--nasaq-primary)]" />
            <p className="text-2xl font-bold">{toArabicNumber(stats.articles)}</p>
            <p className="text-sm nasaq-text-sec">مقالة مساعدة</p>
          </div>
          <div className="nasaq-bg-surface rounded-lg border p-4 text-center">
            <Video className="w-8 h-8 mx-auto mb-2 text-[var(--nasaq-primary)]" />
            // @ts-expect-error auto-fix
            <p className="text-2xl font-bold">{toArabicNumber(stats.videos)}</p>
            <p className="text-sm nasaq-text-sec">فيديو تعليمي</p>
          </div>
          <div className="nasaq-bg-surface rounded-lg border p-4 text-center">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 text-[var(--nasaq-primary)]" />
            <p className="text-2xl font-bold">{toArabicNumber(stats.openTickets)}</p>
            <p className="text-sm nasaq-text-sec">طلب دعم مفتوح</p>
          </div>
        </div>
      )}

      {/* Categories */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-xl font-bold mb-4">تصفح حسب الفئة</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {HELP_CATEGORIES.map((category) => {
            const Icon = category.icon;
            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`p-4 rounded-lg border text-right hover:shadow-md transition-all ${
                  selectedCategory === category.id ? 'border-primary bg-primary/5' : 'nasaq-bg-surface'
                }`}
              >
                <Icon className={`w-8 h-8 mb-2 ${category.color}`} />
                <h3 className="font-semibold mb-1">{category.title}</h3>
                <p className="text-sm nasaq-text-sec">{category.description}</p>
              </button>
            );
          })}
        </div>
        {selectedCategory !== "all" && (
          <Button
            variant="ghost"
            onClick={() => setSelectedCategory("all")}
            className="mt-4"
          >
            عرض جميع الفئات
          </Button>
        )}
      </div>

      {/* FAQs */}
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">الأسئلة الشائعة</h2>
          <Badge variant="secondary">
            {toArabicNumber(filteredFAQs.length)} سؤال
          </Badge>
        </div>

        {filteredFAQs.length > 0 ? (
          <Accordion type="single" collapsible className="space-y-2">
            {filteredFAQs.map((faq, index) => (
              <AccordionItem 
                key={index} 
                value={`item-${index}`}
                className="nasaq-bg-surface rounded-lg border px-4"
              >
                <AccordionTrigger className="hover:no-underline">
                  <span className="text-right font-semibold">{faq.question}</span>
                </AccordionTrigger>
                <AccordionContent className="nasaq-text-sec">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <div className="text-center py-12 nasaq-bg-surface rounded-lg border">
            <HelpCircle className="w-16 h-16 mx-auto mb-4 nasaq-text-sec opacity-20" />
            <h3 className="text-lg font-semibold mb-2">لم نجد إجابة</h3>
            <p className="nasaq-text-sec mb-4">
              جرب البحث بكلمات مختلفة أو تواصل مع الدعم
            </p>
            <Button onClick={() => setSupportDialog(true)}>
              <MessageSquare className="w-4 h-4 ml-2" />
              تواصل مع الدعم
            </Button>
          </div>
        )}
      </div>

      {/* Contact Support */}
      <div className="max-w-4xl mx-auto">
        <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg border p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center shrink-0">
              <MessageSquare className="w-6 h-6 text-primary-foreground" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold mb-2">لم تجد ما تبحث عنه؟</h3>
              <p className="nasaq-text-sec mb-4">
                فريق الدعم جاهز لمساعدتك على مدار الساعة
              </p>
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => setSupportDialog(true)}>
                  <Send className="w-4 h-4 ml-2" />
                  إرسال طلب دعم
                </Button>
                <Button variant="outline" asChild>
                  <a href="mailto:support@nasaq.sa">
                    <Mail className="w-4 h-4 ml-2" />
                    support@nasaq.sa
                  </a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="tel:+966920000000" dir="ltr">
                    <Phone className="w-4 h-4 ml-2" />
                    920000000
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Tickets */}
      {tickets && tickets.length > 0 && (
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xl font-bold mb-4">طلبات الدعم الأخيرة</h2>
          <div className="space-y-3">
            {tickets.slice(0, 5).map((ticket) => (
              <div key={ticket.id} className="nasaq-bg-surface rounded-lg border p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">{ticket.subject}</h3>
                      <Badge variant={ticket.status === 'open' ? 'default' : ticket.status === 'resolved' ? 'secondary' : 'outline'}>
                        {ticket.status === 'open' ? 'مفتوح' : ticket.status === 'resolved' ? 'محلول' : 'مغلق'}
                      </Badge>
                    </div>
                    <p className="text-sm nasaq-text-sec">
                      {new Date(ticket.createdAt).toLocaleDateString('ar-SA')}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm">
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Support Dialog */}
      <Dialog open={supportDialog} onOpenChange={setSupportDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>إرسال طلب دعم</DialogTitle>
            <DialogDescription>
              سنرد على طلبك في أقرب وقت ممكن
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="subject">الموضوع *</Label>
              <Input
                id="subject"
                placeholder="اكتب موضوع طلبك"
                value={supportForm.subject}
                onChange={(e) => setSupportForm({ ...supportForm, subject: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">الفئة</Label>
                <Select 
                  value={supportForm.category} 
                  onValueChange={(value) => setSupportForm({ ...supportForm, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">عام</SelectItem>
                    <SelectItem value="technical">تقني</SelectItem>
                    <SelectItem value="billing">فواتير</SelectItem>
                    <SelectItem value="account">حساب</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">الأولوية</Label>
                <Select 
                  value={supportForm.priority} 
                  onValueChange={(value) => setSupportForm({ ...supportForm, priority: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">منخفضة</SelectItem>
                    <SelectItem value="medium">متوسطة</SelectItem>
                    <SelectItem value="high">عالية</SelectItem>
                    <SelectItem value="urgent">عاجلة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">الرسالة *</Label>
              <Textarea
                id="message"
                placeholder="اشرح مشكلتك بالتفصيل..."
                value={supportForm.message}
                onChange={(e) => setSupportForm({ ...supportForm, message: e.target.value })}
                rows={6}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setSupportDialog(false)}>
              إلغاء
            </Button>
            <Button onClick={handleSubmitTicket} disabled={createTicket.isPending}>
              <Send className="w-4 h-4 ml-2" />
              إرسال
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
