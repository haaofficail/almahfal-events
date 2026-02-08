/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * مكون الدردشة المباشرة
 * Live Chat Component
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState, useRef, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, X, Send, Minimize2, Maximize2,
  Phone, Video, MoreVertical, Paperclip, Image as ImageIcon,
  Smile, Check, CheckCheck, Clock, AlertCircle
} from "lucide-react";

// ألوان محفل (عنابي فقط)
const MAHFAL_COLORS = {
  maroon: "var(--mahfal-primary)",
  maroonLight: "var(--mahfal-primary-light)",
  accent: "var(--mahfal-primary)",
};

interface Message {
  id: string;
  content: string;
  senderId: number;
  senderName: string;
  senderAvatar?: string;
  timestamp: Date;
  status: 'sending' | 'sent' | 'delivered' | 'read';
  type: 'text' | 'image' | 'file';
  fileUrl?: string;
}

interface ChatProps {
  conversationId: number;
  recipientId: number;
  recipientName: string;
  recipientAvatar?: string;
  recipientRole?: string;
  onClose?: () => void;
  isMinimized?: boolean;
  onMinimize?: () => void;
}

export function LiveChat({
  conversationId,
  recipientId,
  recipientName,
  recipientAvatar,
  recipientRole,
  onClose,
  isMinimized = false,
  onMinimize,
}: ChatProps) {
  const { user } = useAuth();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // جلب الرسائل - سيتم تفعيله عند إنشاء الـ router
  const chatMessages: any[] = [];
  const isLoading = false;

  // إرسال رسالة - placeholder
  const sendMessageMutation = {
    mutate: (data: { recipientId: number; content: string; conversationId: number }) => {
      // سيتم تفعيله عند إنشاء الـ router
      const tempMessage: Message = {
        id: `temp-${Date.now()}`,
        content: data.content,
        senderId: user?.id || 0,
        senderName: user?.name || '',
        senderAvatar: user?.avatar || undefined,
        timestamp: new Date(),
        status: 'sent',
        type: 'text',
      };
      setMessages(prev => [...prev, tempMessage]);
      setMessage("");
    },
    isPending: false,
  };

  useEffect(() => {
    if (chatMessages) {
      setMessages(chatMessages.map((m: any) => ({
        id: m.id.toString(),
        content: m.content,
        senderId: m.senderId,
        senderName: m.senderName,
        senderAvatar: m.senderAvatar,
        timestamp: new Date(m.createdAt),
        status: m.isRead ? 'read' : 'delivered',
        type: 'text',
      })));
    }
  }, [chatMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!message.trim() || !user) return;
    
    // إضافة رسالة مؤقتة
    const tempMessage: Message = {
      id: `temp-${Date.now()}`,
      content: message,
      senderId: user.id,
      senderName: user.name || '',
      senderAvatar: user.avatar || undefined,
      timestamp: new Date(),
      status: 'sending',
      type: 'text',
    };
    setMessages(prev => [...prev, tempMessage]);
    
    sendMessageMutation.mutate({
      recipientId,
      content: message,
      conversationId,
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
  };

  const getStatusIcon = (status: Message['status']) => {
    switch (status) {
      case 'sending':
        return <Clock className="w-3 h-3 text-gray-400" />;
      case 'sent':
        return <Check className="w-3 h-3 text-gray-400" />;
      case 'delivered':
        return <CheckCheck className="w-3 h-3 text-gray-400" />;
      case 'read':
        return <CheckCheck className="w-3 h-3 text-blue-500" />;
      default:
        return null;
    }
  };

  if (isMinimized) {
    return (
      <div 
        className="fixed bottom-4 left-4 z-50 cursor-pointer"
        onClick={onMinimize}
      >
        <div 
          className="w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-white relative"
          style={{ backgroundColor: MAHFAL_COLORS.maroon }}
        >
          <MessageCircle className="w-6 h-6" />
          {messages.filter(m => m.senderId !== user?.id && m.status !== 'read').length > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
              {messages.filter(m => m.senderId !== user?.id && m.status !== 'read').length}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <Card className="fixed bottom-4 left-4 w-80 md:w-96 shadow-2xl z-50 overflow-hidden" dir="rtl">
      {/* Header */}
      <CardHeader 
        className="p-3 text-white"
        style={{ backgroundColor: MAHFAL_COLORS.maroon }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 border-2 border-white/30">
              <AvatarImage src={recipientAvatar} />
              <AvatarFallback className="bg-white/20 text-white">
                {recipientName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-sm font-bold text-white">{recipientName}</CardTitle>
              {recipientRole && (
                <p className="text-xs text-white/70">{recipientRole}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 text-white hover:bg-white/20"
              onClick={onMinimize}
            >
              <Minimize2 className="w-4 h-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 text-white hover:bg-white/20"
              onClick={onClose}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      {/* Messages */}
      <CardContent className="p-0">
        <div className="h-80 overflow-y-auto p-4 space-y-3 bg-gray-50">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin w-6 h-6 border-2 border-gray-300 border-t-maroon rounded-full" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <MessageCircle className="w-12 h-12 mb-2" />
              <p className="text-sm">ابدأ المحادثة الآن</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isOwn = msg.senderId === user?.id;
              return (
                <div
                  key={msg.id}
                  className={`flex ${isOwn ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                      isOwn
                        ? 'bg-white border border-gray-200 rounded-br-none'
                        : 'text-white rounded-bl-none'
                    }`}
                    style={!isOwn ? { backgroundColor: MAHFAL_COLORS.maroon } : {}}
                  >
                    <p className="text-sm">{msg.content}</p>
                    <div className={`flex items-center gap-1 mt-1 ${isOwn ? 'justify-start' : 'justify-end'}`}>
                      <span className={`text-xs ${isOwn ? 'text-gray-400' : 'text-white/70'}`}>
                        {formatTime(msg.timestamp)}
                      </span>
                      {isOwn && getStatusIcon(msg.status)}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 border-t bg-white">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-9 w-9 text-gray-400">
              <Paperclip className="w-5 h-5" />
            </Button>
            <Input
              ref={inputRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="اكتب رسالتك..."
              className="flex-1 border-0 bg-gray-100 focus-visible:ring-0"
            />
            <Button 
              size="icon" 
              className="h-9 w-9 text-white"
              style={{ backgroundColor: MAHFAL_COLORS.maroon }}
              onClick={handleSend}
              disabled={!message.trim() || sendMessageMutation.isPending}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// مكون زر الدردشة العائم
export function ChatButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 left-6 z-50 w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-white hover:scale-110 transition-transform"
      style={{ backgroundColor: MAHFAL_COLORS.maroon }}
    >
      <MessageCircle className="w-6 h-6" />
    </button>
  );
}

// Hook لإدارة حالة الدردشة
export function useLiveChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeConversation, setActiveConversation] = useState<{
    conversationId: number;
    recipientId: number;
    recipientName: string;
    recipientAvatar?: string;
    recipientRole?: string;
  } | null>(null);

  const openChat = (conversation: typeof activeConversation) => {
    setActiveConversation(conversation);
    setIsOpen(true);
    setIsMinimized(false);
  };

  const closeChat = () => {
    setIsOpen(false);
    setActiveConversation(null);
  };

  const toggleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  return {
    isOpen,
    isMinimized,
    activeConversation,
    openChat,
    closeChat,
    toggleMinimize,
  };
}
