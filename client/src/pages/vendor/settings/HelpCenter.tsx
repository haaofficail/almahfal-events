import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, HelpCircle, MessageCircle, Phone, Mail, FileText, ChevronDown, ChevronUp, Search, ExternalLink, BookOpen, Video, Headphones } from "lucide-react";
import { useNasaqTheme } from "@/hooks/useNasaqTheme";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function HelpCenter() {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const faqs = [
    {
      question: "كيف أضيف خدمة جديدة؟",
      answer: "من لوحة التحكم، اضغط على زر + في الأسفل، ثم اختر 'خدمة جديدة'. قم بتعبئة البيانات المطلوبة مثل الاسم والوصف والسعر والصور، ثم اضغط 'نشر'."
    },
    {
      question: "كيف أدير الحجوزات؟",
      answer: "من قسم 'الحجوزات' يمكنك عرض جميع الحجوزات الواردة. يمكنك قبول أو رفض الحجوزات، وتحديث حالتها، والتواصل مع العملاء مباشرة."
    },
    {
      question: "متى يتم تحويل أرباحي؟",
      answer: "يتم تحويل الأرباح أسبوعياً كل يوم أحد إلى حسابك البنكي المسجل. تأكد من إضافة بياناتك البنكية الصحيحة من إعدادات الحساب البنكي."
    },
    {
      question: "كيف أغير سياسة الإلغاء؟",
      answer: "من إعدادات الحجز، يمكنك تحديد مهلة الإلغاء المجاني ونسبة الخصم عند الإلغاء المتأخر. هذه الإعدادات تنطبق على جميع خدماتك."
    },
    {
      question: "كيف أرفع صور عالية الجودة؟",
      answer: "يُنصح برفع صور بدقة لا تقل عن 1200×800 بكسل وبصيغة JPG أو PNG. الصور الجيدة تزيد من فرص الحجز بنسبة 40%."
    },
    {
      question: "ما هي نسب العمولة؟",
      answer: "تختلف نسب العمولة حسب باقتك. الباقة المجانية 10%، الاحترافية 7%، والمؤسسية 5%. يمكنك مراجعة التفاصيل من صفحة العمولات والرسوم."
    },
    {
      question: "كيف أتواصل مع العملاء؟",
      answer: "من قسم 'المحادثات' يمكنك الرد على استفسارات العملاء مباشرة. ستصلك إشعارات فورية عند وصول رسائل جديدة."
    },
    {
      question: "كيف أحسّن ظهور منشأتي في البحث؟",
      answer: "أكمل جميع بيانات منشأتك، أضف صوراً عالية الجودة، احصل على تقييمات إيجابية، وحافظ على معدل استجابة سريع للحجوزات."
    },
  ];

  const filteredFaqs = faqs.filter(faq => 
    faq.question.includes(searchQuery) || faq.answer.includes(searchQuery)
  );

  const supportChannels = [
    {
      icon: <MessageCircle className="w-6 h-6" />,
      title: "الدردشة المباشرة",
      description: "تحدث مع فريق الدعم مباشرة",
      action: "ابدأ المحادثة",
      color: "bg-[var(--nasaq-bg-light)] text-[var(--nasaq-primary)]",
      available: true,
    },
    {
      icon: <Phone className="w-6 h-6" />,
      title: "الاتصال الهاتفي",
      description: "920000000",
      action: "اتصل الآن",
      color: "bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]",
      available: true,
    },
    {
      icon: <Mail className="w-6 h-6" />,
      title: "البريد الإلكتروني",
      description: "support@nasaq.sa",
      action: "أرسل رسالة",
      color: "bg-[var(--nasaq-primary)] text-[color:var(--nasaq-primary)]",
      available: true,
    },
  ];

  const resources = [
    {
      icon: <BookOpen className="w-5 h-5" />,
      title: "دليل المستخدم",
      description: "دليل شامل لاستخدام المنصة",
      color: "bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]",
    },
    {
      icon: <Video className="w-5 h-5" />,
      title: "فيديوهات تعليمية",
      description: "شروحات مرئية خطوة بخطوة",
      color: "bg-[var(--nasaq-primary)] text-[var(--nasaq-primary)]",
    },
    {
      icon: <FileText className="w-5 h-5" />,
      title: "الشروط والأحكام",
      description: "سياسات الاستخدام والخصوصية",
      color: "bg-gray-100 text-gray-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-slate-50" dir="rtl">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-[var(--nasaq-primary)] sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Link href="/nasaq/dashboard">
              <button className="p-2 hover:bg-[var(--nasaq-primary)] rounded-xl transition-colors">
                <ArrowRight className="w-5 h-5 text-[var(--nasaq-primary)]" />
              </button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900">مركز المساعدة</h1>
              <p className="text-sm text-gray-500">الأسئلة الشائعة والدعم الفني</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-4 space-y-4">
        {/* Search */}
        <Card className="border-[var(--nasaq-primary)] bg-gradient-to-r from-purple-50 to-violet-50">
          <CardContent className="p-5">
            <div className="text-center mb-4">
              <h2 className="text-xl font-bold text-gray-900 mb-2">كيف يمكننا مساعدتك؟</h2>
              <p className="text-gray-600">ابحث في الأسئلة الشائعة أو تواصل مع فريق الدعم</p>
            </div>
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن سؤال..."
                className="pr-12 py-4 text-lg bg-white"
              />
            </div>
          </CardContent>
        </Card>

        {/* Support Channels */}
        <div className="grid md:grid-cols-3 gap-4">
          {supportChannels.map((channel, index) => (
            <Card key={index} className="border-gray-200 hover:border-[var(--nasaq-primary)] transition-colors cursor-pointer">
              <CardContent className="p-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${channel.color}`}>
                  {channel.icon}
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{channel.title}</h3>
                <p className="text-sm text-gray-500 mb-3">{channel.description}</p>
                <Button variant="outline" size="sm" className="w-full">
                  {channel.action}
                  <ExternalLink className="w-4 h-4 mr-2" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* FAQs */}
        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[var(--nasaq-primary)]" />
              الأسئلة الشائعة
            </CardTitle>
            <CardDescription>إجابات على الأسئلة الأكثر شيوعاً</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {filteredFaqs.map((faq, index) => (
              <div 
                key={index}
                className="border border-gray-100 rounded-xl overflow-hidden"
              >
                <button
                  onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                  className="w-full flex items-center justify-between p-4 text-right hover:bg-gray-50 transition-colors"
                >
                  <span className="font-medium text-gray-900">{faq.question}</span>
                  {expandedFaq === index ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </button>
                {expandedFaq === index && (
                  <div className="px-4 pb-4 text-gray-600 text-sm leading-relaxed border-t border-gray-100 pt-3 bg-gray-50">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}

            {filteredFaqs.length === 0 && (
              <div className="text-center py-5 text-gray-500">
                <HelpCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>لم نجد نتائج لبحثك</p>
                <p className="text-sm">جرب كلمات مختلفة أو تواصل مع الدعم</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Resources */}
        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg">موارد إضافية</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              {resources.map((resource, index) => (
                <button
                  key={index}
                  className="flex items-center gap-3 p-4 rounded-xl border border-gray-100 hover:border-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)]/50 transition-colors text-right"
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${resource.color}`}>
                    {resource.icon}
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{resource.title}</h4>
                    <p className="text-xs text-gray-500">{resource.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Contact Support */}
        <Card className="border-[var(--nasaq-primary)] bg-gradient-to-r from-purple-600 to-violet-600 text-white">
          <CardContent className="p-5 text-center">
            <Headphones className="w-12 h-12 mx-auto mb-4 opacity-90" />
            <h3 className="text-xl font-bold mb-2">لم تجد إجابة لسؤالك؟</h3>
            <p className="text-[var(--nasaq-primary)] mb-4">فريق الدعم متاح على مدار الساعة لمساعدتك</p>
            <Button className="bg-white text-[var(--nasaq-primary)] hover:bg-[var(--nasaq-primary)]">
              تواصل مع الدعم
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
