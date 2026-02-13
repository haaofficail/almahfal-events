/**
 * صفحة المحادثات للمورد
 * Vendor Messages Page - نظام نسق
 */

import { useState, useEffect, useRef } from "react";
import { useLocation, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { 
  MessageSquare, Send, ArrowRight, Search, 
  Check, CheckCheck, Image as ImageIcon, Paperclip,
  Phone, Info, Loader2, User, Calendar, FileText
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format, isToday, isYesterday } from "date-fns";
import { ar } from "date-fns/locale";

// ألوان نسق
export default function VendorMessages() {
  const [, navigate] = useLocation();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [selectedConversationId, setSelectedConversationId] = useState<number | null>(null);
  const [messageInput, setMessageInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // جلب المحادثات
  const { data: conversations, isLoading: conversationsLoading, refetch: refetchConversations } = 
    trpc.messages.getVendorConversations.useQuery(undefined, {
      enabled: !!user,
      refetchInterval: 10000,
    });

  // جلب رسائل المحادثة المحددة
  const { data: messages, isLoading: messagesLoading, refetch: refetchMessages } = 
    trpc.messages.getMessages.useQuery(
      { conversationId: selectedConversationId! },
      { 
        enabled: !!selectedConversationId,
        refetchInterval: 3000,
      }
    );

  // جلب معلومات المحادثة
  const { data: conversationInfo } = trpc.messages.getConversationInfo.useQuery(
    { conversationId: selectedConversationId! },
    { enabled: !!selectedConversationId }
  );

  // إرسال رسالة
  const sendMessageMutation = trpc.messages.sendMessage.useMutation({
    onSuccess: () => {
      setMessageInput("");
      refetchMessages();
      refetchConversations();
    },
    onError: (error) => {
      toast({
        title: "خطأ",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // تحديث حالة القراءة
  const markAsReadMutation = trpc.messages.markAsRead.useMutation({
    onSuccess: () => {
      refetchConversations();
    },
  });

  // التمرير لآخر رسالة
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // تحديث حالة القراءة عند فتح محادثة
  useEffect(() => {
    if (selectedConversationId) {
      markAsReadMutation.mutate({ conversationId: selectedConversationId });
    }
  }, [selectedConversationId]);

  // إعادة التوجيه إذا لم يكن مسجل دخول
  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/vendor/login");
    }
  }, [authLoading, user, navigate]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--nasaq-primary)]" />
      </div>
    );
  }

  const formatMessageTime = (date: Date) => {
    const d = new Date(date);
    if (isToday(d)) {
      return format(d, "h:mm a", { locale: ar });
    } else if (isYesterday(d)) {
      return "أمس " + format(d, "h:mm a", { locale: ar });
    }
    return format(d, "d MMM", { locale: ar });
  };

  const filteredConversations = conversations?.filter(conv => 
    conv.customer?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.subject?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedConversationId) return;
    
    sendMessageMutation.mutate({
      conversationId: selectedConversationId,
      content: messageInput.trim(),
      messageType: "text",
    });
  };

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="nasaq-bg-surface border-b nasaq-border-default sticky top-0 z-10">
        <div className="container py-4">
          <div className="flex items-center gap-3">
            <Link href="/nasaq/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold nasaq-text-primary">المحادثات</h1>
              <p className="text-sm nasaq-text-sec">تواصل مع عملائك</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[calc(100vh-140px)]">
          {/* قائمة المحادثات */}
          <Card className="lg:col-span-1 overflow-hidden nasaq-border-default">
            <div className="p-4 border-b nasaq-border-default">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 nasaq-text-muted" />
                <Input
                  placeholder="بحث في المحادثات..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10"
                />
              </div>
            </div>
            
            <div className="overflow-y-auto h-[calc(100%-70px)]">
              {conversationsLoading ? (
                <div className="p-4 space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-3">
                      <Skeleton className="w-12 h-12 rounded-full" />
                      <div className="flex-1">
                        <Skeleton className="h-4 w-32 mb-2" />
                        <Skeleton className="h-3 w-48" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredConversations?.length === 0 ? (
                <div className="p-6 text-center">
                  <MessageSquare className="w-12 h-12 mx-auto nasaq-text-muted mb-3" />
                  <p className="nasaq-text-sec">لا توجد محادثات</p>
                  <p className="text-sm nasaq-text-muted mt-1">
                    ستظهر هنا محادثات العملاء
                  </p>
                </div>
              ) : (
                filteredConversations?.map((conv) => (
                  <div
                    key={conv.id}
                    onClick={() => setSelectedConversationId(conv.id)}
                    className={cn(
                      "p-4 border-b nasaq-border-default cursor-pointer transition-colors hover:bg-[var(--nasaq-primary)]/5",
                      selectedConversationId === conv.id && "bg-[var(--nasaq-primary)]/10 border-r-2 border-r-[var(--nasaq-primary)]"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={conv.customer?.avatar || ""} />
                        <AvatarFallback className="bg-[var(--nasaq-primary)]/10 text-[var(--nasaq-primary)]">
                          {conv.customer?.name?.charAt(0) || "ع"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold nasaq-text-primary truncate">
                            {conv.customer?.name || "عميل"}
                          </h3>
                          <span className="text-xs nasaq-text-muted">
                            {formatMessageTime(new Date(conv.lastMessageAt))}
                          </span>
                        </div>
                        <p className="text-sm nasaq-text-sec truncate">
                          {conv.lastMessage?.content || conv.subject || "محادثة جديدة"}
                        </p>
                      </div>
                      {conv.vendorUnreadCount > 0 && (
                        <Badge className="bg-[var(--nasaq-primary)] text-white min-w-[20px] h-5 flex items-center justify-center">
                          {conv.vendorUnreadCount}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* نافذة المحادثة */}
          <Card className="lg:col-span-2 flex flex-col overflow-hidden nasaq-border-default">
            {selectedConversationId ? (
              <>
                {/* رأس المحادثة */}
                <div className="p-4 border-b nasaq-border-default nasaq-bg-surface flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={conversationInfo?.otherUser?.avatar || ""} />
                      <AvatarFallback className="bg-[var(--nasaq-primary)]/10 text-[var(--nasaq-primary)]">
                        {conversationInfo?.otherUser?.name?.charAt(0) || "ع"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold nasaq-text-primary">
                        {conversationInfo?.otherUser?.name || "عميل"}
                      </h3>
                      {conversationInfo?.otherUser?.phone && (
                        <span className="text-xs nasaq-text-sec">
                          {conversationInfo.otherUser.phone}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon">
                      <User className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Calendar className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <FileText className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* الرسائل */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-background">
                  {messagesLoading ? (
                    <div className="flex justify-center py-5">
                      <Loader2 className="w-6 h-6 animate-spin text-[var(--nasaq-primary)]" />
                    </div>
                  ) : messages?.length === 0 ? (
                    <div className="text-center py-5">
                      <MessageSquare className="w-12 h-12 mx-auto nasaq-text-muted mb-3" />
                      <p className="nasaq-text-sec">ابدأ المحادثة</p>
                    </div>
                  ) : (
                    messages?.map((msg) => {
                      const isMe = msg.senderId === user?.id;
                      return (
                        <div
                          key={msg.id}
                          className={cn(
                            "flex",
                            isMe ? "justify-start" : "justify-end"
                          )}
                        >
                          <div
                            className={cn(
                              "max-w-[70%] rounded-2xl px-4 py-2",
                              isMe
                                ? "bg-gradient-to-l from-[var(--nasaq-primary)] to-[var(--nasaq-primary-dark)] text-white rounded-br-sm"
                                : "nasaq-bg-surface nasaq-text-primary rounded-bl-sm shadow-sm"
                            )}
                          >
                            <p className="text-sm">{msg.content}</p>
                            <div className={cn(
                              "flex items-center gap-1 mt-1",
                              isMe ? "justify-start" : "justify-end"
                            )}>
                              <span className={cn(
                                "text-[10px]",
                                isMe ? "text-white/70" : "nasaq-text-muted"
                              )}>
                                {formatMessageTime(new Date(msg.createdAt))}
                              </span>
                              {isMe && (
                                msg.isRead ? (
                                  <CheckCheck className="w-3 h-3 text-white/70" />
                                ) : (
                                  <Check className="w-3 h-3 text-white/70" />
                                )
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* حقل الإرسال */}
                <div className="p-4 border-t nasaq-border-default nasaq-bg-surface">
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon">
                      <Paperclip className="w-5 h-5 nasaq-text-muted" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <ImageIcon className="w-5 h-5 nasaq-text-muted" />
                    </Button>
                    <Input
                      placeholder="اكتب رسالتك..."
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                      className="flex-1"
                    />
                    <Button 
                      onClick={handleSendMessage}
                      disabled={!messageInput.trim() || sendMessageMutation.isPending}
                      className="bg-gradient-to-l from-[var(--nasaq-primary)] to-[var(--nasaq-primary-dark)] hover:opacity-90"
                    >
                      {sendMessageMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center bg-background">
                <div className="text-center">
                  <MessageSquare className="w-16 h-14 mx-auto nasaq-text-muted mb-4" />
                  <h3 className="text-lg font-semibold nasaq-text-sec mb-2">
                    اختر محادثة
                  </h3>
                  <p className="nasaq-text-muted">
                    اختر محادثة من القائمة للرد على العميل
                  </p>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
