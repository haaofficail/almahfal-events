/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة المفضلة - الخدمات المحفوظة
 * Favorites Page - Saved Services
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Heart, MapPin, Star, Trash2, ShoppingBag, 
  Loader2, ArrowRight, HeartOff 
} from "lucide-react";
import { useToast } from "@/contexts/ToastContext";

// ألوان محفل
const MAHFAL_COLORS = {
  maroon: "var(--mahfal-primary)",
  maroonLight: "#A91D45",
  gold: "var(--mahfal-gold)",
};

export default function Favorites() {
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const utils = trpc.useUtils();

  const { data: favorites, isLoading } = trpc.favorites.list.useQuery(undefined, {
    enabled: !!user,
  });

  const removeMutation = trpc.favorites.remove.useMutation({
    onSuccess: () => {
      toast.success('تمت الإزالة من المفضلة');
      utils.favorites.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3" style={{ color: MAHFAL_COLORS.maroon }} />
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4" dir="rtl">
        <Card className="max-w-md w-full text-center p-8">
          <Heart className="w-16 h-16 mx-auto mb-4" style={{ color: MAHFAL_COLORS.maroon }} />
          <h2 className="text-xl font-bold text-foreground mb-2">سجل دخولك لعرض المفضلة</h2>
          <p className="text-muted-foreground mb-6">احفظ خدماتك المفضلة للوصول إليها بسهولة</p>
          <Link href="/auth/login">
            <Button 
              className="text-white"
              style={{ backgroundColor: MAHFAL_COLORS.maroon }}
            >
              تسجيل الدخول
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <div 
        className="py-8 px-4"
        style={{
          background: `linear-gradient(135deg, ${MAHFAL_COLORS.maroon} 0%, ${MAHFAL_COLORS.maroonLight} 100%)`
        }}
      >
        <div className="container max-w-4xl">
          <div className="flex items-center gap-3 text-white mb-2">
            <Heart className="w-6 h-6" />
            <h1 className="text-2xl font-bold">المفضلة</h1>
          </div>
          <p className="text-white/80">
            {favorites?.length || 0} خدمة محفوظة
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="container max-w-4xl py-6 px-4">
        {!favorites || favorites.length === 0 ? (
          <Card className="text-center py-16">
            <CardContent>
              <HeartOff className="w-16 h-16 mx-auto mb-4 text-[var(--color-surface)]" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                لا توجد خدمات محفوظة
              </h3>
              <p className="text-muted-foreground mb-6">
                تصفح السوق واضغط على قلب لحفظ الخدمات المفضلة
              </p>
              <Link href="/souq">
                <Button 
                  className="text-white"
                  style={{ backgroundColor: MAHFAL_COLORS.maroon }}
                >
                  <ShoppingBag className="w-4 h-4 ml-2" />
                  تصفح السوق
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {favorites.map((fav) => (
              <Card 
                key={fav.id} 
                className="overflow-hidden hover:shadow-md transition-shadow"
              >
                <CardContent className="p-0">
                  <div className="flex gap-4">
                    {/* Image */}
                    <div className="w-32 h-32 bg-gray-100 flex-shrink-0">
                      {fav.serviceImage ? (
                        <img 
                          src={fav.serviceImage} 
                          alt={fav.serviceName || ''} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ShoppingBag className="w-8 h-8 text-[var(--color-surface)]" />
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 py-3 pl-3">
                      <h3 className="font-semibold text-foreground mb-1 line-clamp-1">
                        {fav.serviceName || 'خدمة'}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                        {fav.serviceDescription || ''}
                      </p>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        {fav.serviceCity && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {fav.serviceCity}
                          </span>
                        )}
                        {fav.servicePrice && (
                          <span className="font-semibold" style={{ color: MAHFAL_COLORS.maroon }}>
                            {Number(fav.servicePrice).toLocaleString()} ر.س
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col justify-between p-3">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:bg-red-50"
                        onClick={() => removeMutation.mutate({ serviceId: fav.serviceId })}
                        disabled={removeMutation.isPending}
                      >
                        {removeMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </Button>
                      
                      <Link href={`/service/${fav.serviceId}`}>
                        <Button
                          variant="ghost"
                          size="icon"
                          style={{ color: MAHFAL_COLORS.maroon }}
                        >
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
