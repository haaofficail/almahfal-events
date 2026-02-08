/**
 * زر التواصل مع المنشأة
 * يظهر في صفحة المنشأة للعميل
 */

import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { MessageSquare, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ContactVendorButtonProps {
  vendorId: number;
  vendorName: string;
  serviceId?: number;
  serviceName?: string;
  className?: string;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
}

export function ContactVendorButton({
  vendorId,
  vendorName,
  serviceId,
  serviceName,
  className,
  variant = "default",
  size = "default",
}: ContactVendorButtonProps) {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState(serviceName ? `استفسار عن: ${serviceName}` : "");
  const [message, setMessage] = useState("");

  const getOrCreateConversation = trpc.messages.getOrCreateConversation.useMutation({
    onSuccess: (conversation) => {
      setOpen(false);
      navigate(`/messages?conversation=${conversation.id}`);
    },
    onError: (error) => {
      toast({
        title: "خطأ",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const sendMessage = trpc.messages.sendMessage.useMutation({
    onSuccess: () => {
      toast({
        title: "تم الإرسال",
        description: "تم إرسال رسالتك بنجاح",
      });
    },
  });

  const handleStartConversation = async () => {
    if (!user) {
      toast({
        title: "يرجى تسجيل الدخول",
        description: "يجب تسجيل الدخول للتواصل مع المنشأة",
        variant: "destructive",
      });
      navigate("/souq/auth/login");
      return;
    }

    try {
      const conversation = await getOrCreateConversation.mutateAsync({
        vendorId,
        serviceId,
        subject: subject || `محادثة مع ${vendorName}`,
      });

      // إرسال الرسالة الأولى إذا كانت موجودة
      if (message.trim()) {
        await sendMessage.mutateAsync({
          conversationId: conversation.id,
          content: message.trim(),
          messageType: "text",
        });
      }

      navigate(`/messages?conversation=${conversation.id}`);
    } catch (error) {
      // الخطأ يتم معالجته في onError
    }
  };

  const handleQuickContact = () => {
    if (!user) {
      toast({
        title: "يرجى تسجيل الدخول",
        description: "يجب تسجيل الدخول للتواصل مع المنشأة",
        variant: "destructive",
      });
      navigate("/souq/auth/login");
      return;
    }

    getOrCreateConversation.mutate({
      vendorId,
      serviceId,
      subject: serviceName ? `استفسار عن: ${serviceName}` : `محادثة مع ${vendorName}`,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant={variant}
          size={size}
          className={className}
          onClick={(e) => {
            if (!user) {
              e.preventDefault();
              handleQuickContact();
            }
          }}
        >
          <MessageSquare className="w-4 h-4 ml-2" />
          راسلنا
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]" dir="rtl">
        <DialogHeader>
          <DialogTitle>التواصل مع {vendorName}</DialogTitle>
          <DialogDescription>
            أرسل رسالتك وسيتم الرد عليك في أقرب وقت
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="subject">الموضوع</Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="موضوع الرسالة"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="message">الرسالة</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="اكتب رسالتك هنا..."
              rows={4}
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleStartConversation}
            disabled={getOrCreateConversation.isPending || sendMessage.isPending}
            className="flex-1 bg-[var(--mahfal-primary)] hover:bg-[var(--mahfal-primary-hover)]"
          >
            {(getOrCreateConversation.isPending || sendMessage.isPending) ? (
              <Loader2 className="w-4 h-4 animate-spin ml-2" />
            ) : (
              <MessageSquare className="w-4 h-4 ml-2" />
            )}
            إرسال
          </Button>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
          >
            إلغاء
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/**
 * زر المراسلة السريعة (بدون نافذة)
 */
export function QuickContactButton({
  vendorId,
  vendorName,
  serviceId,
  className,
}: Omit<ContactVendorButtonProps, "variant" | "size">) {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();

  const getOrCreateConversation = trpc.messages.getOrCreateConversation.useMutation({
    onSuccess: (conversation) => {
      navigate(`/messages?conversation=${conversation.id}`);
    },
    onError: (error) => {
      toast({
        title: "خطأ",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleClick = () => {
    if (!user) {
      toast({
        title: "يرجى تسجيل الدخول",
        description: "يجب تسجيل الدخول للتواصل مع المنشأة",
        variant: "destructive",
      });
      navigate("/souq/auth/login");
      return;
    }

    getOrCreateConversation.mutate({
      vendorId,
      serviceId,
      subject: `محادثة مع ${vendorName}`,
    });
  };

  return (
    <Button
      onClick={handleClick}
      disabled={getOrCreateConversation.isPending}
      className={className}
      variant="outline"
    >
      {getOrCreateConversation.isPending ? (
        <Loader2 className="w-4 h-4 animate-spin ml-2" />
      ) : (
        <MessageSquare className="w-4 h-4 ml-2" />
      )}
      راسلنا
    </Button>
  );
}
