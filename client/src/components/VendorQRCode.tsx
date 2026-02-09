import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Share2, Copy, Check, QrCode } from "lucide-react";
import { toast } from "sonner";

interface VendorQRCodeProps {
  slug: string;
  vendorName: string;
  size?: number;
}

export default function VendorQRCode({ slug, vendorName, size = 200 }: VendorQRCodeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);
  const [qrGenerated, setQrGenerated] = useState(false);

  const bookingUrl = `${window.location.origin}/b/${slug}`;

  useEffect(() => {
    generateQRCode();
  }, [slug, size]);

  const generateQRCode = async () => {
    if (!canvasRef.current) return;

    try {
      // استخدام مكتبة QR Code عبر dynamic import
      const QRCode = await import("qrcode");
      
      await QRCode.toCanvas(canvasRef.current, bookingUrl, {
        width: size,
        margin: 2,
        color: {
          dark: "var(--nasaq-primary-dark)", // amber-800
          light: "var(--white)"
        },
        errorCorrectionLevel: "H"
      });
      
      setQrGenerated(true);
    } catch (error) {
      console.error("Error generating QR code:", error);
      // Fallback: رسم QR code بسيط
      drawFallbackQR();
    }
  };

  const drawFallbackQR = () => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;

    canvasRef.current.width = size;
    canvasRef.current.height = size;

    // رسم خلفية
    ctx.fillStyle = "var(--white)";
    ctx.fillRect(0, 0, size, size);

    // رسم إطار
    ctx.strokeStyle = "var(--nasaq-primary-dark)";
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, size - 20, size - 20);

    // رسم أيقونة QR
    ctx.fillStyle = "var(--nasaq-primary-dark)";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.fillText("QR Code", size / 2, size / 2 - 10);
    ctx.font = "12px Arial";
    ctx.fillText(slug, size / 2, size / 2 + 15);

    setQrGenerated(true);
  };

  const downloadQR = () => {
    if (!canvasRef.current) return;

    const link = document.createElement("a");
    link.download = `${vendorName}-qr-code.png`;
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
    toast.success("تم تحميل QR Code");
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(bookingUrl);
      setCopied(true);
      toast.success("تم نسخ الرابط");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error("فشل نسخ الرابط");
    }
  };

  const shareQR = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `احجز مع ${vendorName}`,
          text: `احجز خدماتك مع ${vendorName} عبر الرابط`,
          url: bookingUrl
        });
      } catch (error) {
        // المستخدم ألغى المشاركة
      }
    } else {
      copyLink();
    }
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="text-center pb-2">
        <CardTitle className="flex items-center justify-center gap-2">
          <QrCode className="h-5 w-5 text-amber-600" />
          رمز QR للحجز
        </CardTitle>
        <CardDescription>
          امسح الرمز للوصول لصفحة الحجز
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        {/* QR Code Canvas */}
        <div className="bg-white p-4 rounded-xl shadow-inner border-2 border-amber-100">
          <canvas 
            ref={canvasRef} 
            width={size} 
            height={size}
            className="rounded-lg"
          />
        </div>

        {/* رابط الحجز */}
        <div className="w-full bg-muted rounded-lg p-3 text-center">
          <p className="text-xs text-muted-foreground mb-1">رابط الحجز</p>
          <p className="text-sm font-mono break-all" dir="ltr">{bookingUrl}</p>
        </div>

        {/* أزرار الإجراءات */}
        <div className="flex gap-2 w-full">
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={copyLink}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 ml-1" />
                تم النسخ
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 ml-1" />
                نسخ الرابط
              </>
            )}
          </Button>
          <Button 
            variant="outline"
            onClick={downloadQR}
          >
            <Download className="h-4 w-4" />
          </Button>
          <Button 
            variant="outline"
            onClick={shareQR}
          >
            <Share2 className="h-4 w-4" />
          </Button>
        </div>

        {/* نصائح */}
        <div className="text-xs text-muted-foreground text-center space-y-1">
          <p>اطبع هذا الرمز وضعه في مكان بارز</p>
          <p>أو شاركه عبر وسائل التواصل الاجتماعي</p>
        </div>
      </CardContent>
    </Card>
  );
}
