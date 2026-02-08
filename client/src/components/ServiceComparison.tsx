/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * مكون مقارنة الخدمات
 * Service Comparison Component
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  X, Star, MapPin, Check, Minus, Scale,
  ChevronDown, ChevronUp
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

// ألوان محفل (عنابي فقط)
const MAHFAL_COLORS = {
  maroon: "var(--mahfal-primary)",
  maroonLight: "var(--mahfal-primary-light)",
  accent: "var(--mahfal-primary)",
};

interface Service {
  id: number;
  title: string;
  description: string;
  pricePerDay: string;
  city: string;
  rating: string;
  totalReviews: number;
  capacity?: number;
  features?: string[];
  supplierName: string;
  imageUrl?: string;
}

interface ServiceComparisonProps {
  services: Service[];
  onRemove: (id: number) => void;
  onClear: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export function ServiceComparison({ 
  services, 
  onRemove, 
  onClear, 
  isOpen, 
  onClose 
}: ServiceComparisonProps) {
  const [expandedFeatures, setExpandedFeatures] = useState(false);

  if (services.length === 0) return null;

  // جمع كل الميزات الفريدة
  const allFeatures = new Set<string>();
  services.forEach(s => {
    if (s.features) {
      try {
        const features = typeof s.features === 'string' ? JSON.parse(s.features) : s.features;
        if (Array.isArray(features)) {
          features.forEach(f => allFeatures.add(f));
        }
      } catch {
        // تجاهل الأخطاء
      }
    }
  });

  const featuresList = Array.from(allFeatures);

  const hasFeature = (service: Service, feature: string): boolean => {
    if (!service.features) return false;
    try {
      const features = typeof service.features === 'string' 
        ? JSON.parse(service.features) 
        : service.features;
      return Array.isArray(features) && features.includes(feature);
    } catch {
      return false;
    }
  };

  return (
    <>
      {/* زر المقارنة العائم */}
      {!isOpen && services.length > 0 && (
        <div 
          className="fixed bottom-24 left-4 right-4 z-50 md:left-auto md:right-6 md:w-80"
        >
          <Card 
            className="shadow-xl border-0 cursor-pointer hover:shadow-2xl transition-shadow"
            onClick={onClose}
            style={{ borderTop: `4px solid ${MAHFAL_COLORS.maroon}` }}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white"
                    style={{ backgroundColor: MAHFAL_COLORS.maroon }}
                  >
                    <Scale className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground">قارن الخدمات</p>
                    <p className="text-sm text-muted-foreground">{services.length} خدمات مختارة</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClear();
                  }}
                  className="text-red-500 hover:text-red-600"
                >
                  مسح
                </Button>
              </div>
              
              {/* صور مصغرة */}
              <div className="flex gap-2 mt-3">
                {services.slice(0, 4).map(s => (
                  <div 
                    key={s.id} 
                    className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden relative"
                  >
                    {s.imageUrl ? (
                      <img src={s.imageUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                        {s.title.charAt(0)}
                      </div>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemove(s.id);
                      }}
                      className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {services.length > 4 && (
                  <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center text-sm font-bold text-gray-600">
                    +{services.length - 4}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* نافذة المقارنة الكاملة */}
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Scale className="w-5 h-5" style={{ color: MAHFAL_COLORS.maroon }} />
              مقارنة الخدمات ({services.length})
            </DialogTitle>
          </DialogHeader>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="p-3 text-right bg-gray-50 sticky right-0 z-10 min-w-[120px]">
                    المعيار
                  </th>
                  {services.map(s => (
                    <th key={s.id} className="p-3 text-center min-w-[200px]">
                      <div className="relative">
                        <button
                          onClick={() => onRemove(s.id)}
                          className="absolute -top-2 -left-2 w-6 h-6 bg-red-100 text-red-500 rounded-full flex items-center justify-center hover:bg-red-200"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <div className="w-16 h-16 mx-auto rounded-lg bg-gray-100 overflow-hidden mb-2">
                          {s.imageUrl ? (
                            <img src={s.imageUrl} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              {s.title.charAt(0)}
                            </div>
                          )}
                        </div>
                        <p className="font-bold text-sm line-clamp-2">{s.title}</p>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* السعر */}
                <tr className="border-t">
                  <td className="p-3 bg-gray-50 font-medium sticky right-0">السعر / يوم</td>
                  {services.map(s => (
                    <td key={s.id} className="p-3 text-center">
                      <span 
                        className="font-bold text-lg"
                        style={{ color: MAHFAL_COLORS.maroon }}
                      >
                        {Number(s.pricePerDay).toLocaleString()} ر.س
                      </span>
                    </td>
                  ))}
                </tr>

                {/* التقييم */}
                <tr className="border-t">
                  <td className="p-3 bg-gray-50 font-medium sticky right-0">التقييم</td>
                  {services.map(s => (
                    <td key={s.id} className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="font-bold">{s.rating}</span>
                        <span className="text-gray-400 text-sm">({s.totalReviews})</span>
                      </div>
                    </td>
                  ))}
                </tr>

                {/* الموقع */}
                <tr className="border-t">
                  <td className="p-3 bg-gray-50 font-medium sticky right-0">الموقع</td>
                  {services.map(s => (
                    <td key={s.id} className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1 text-gray-600">
                        <MapPin className="w-4 h-4" />
                        {s.city}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* السعة */}
                <tr className="border-t">
                  <td className="p-3 bg-gray-50 font-medium sticky right-0">السعة</td>
                  {services.map(s => (
                    <td key={s.id} className="p-3 text-center">
                      {s.capacity ? `${s.capacity} شخص` : '-'}
                    </td>
                  ))}
                </tr>

                {/* المورد */}
                <tr className="border-t">
                  <td className="p-3 bg-gray-50 font-medium sticky right-0">المورد</td>
                  {services.map(s => (
                    <td key={s.id} className="p-3 text-center text-sm text-gray-600">
                      {s.supplierName}
                    </td>
                  ))}
                </tr>

                {/* الميزات */}
                {featuresList.length > 0 && (
                  <>
                    <tr className="border-t">
                      <td 
                        colSpan={services.length + 1} 
                        className="p-3 bg-gray-100 font-bold cursor-pointer"
                        onClick={() => setExpandedFeatures(!expandedFeatures)}
                      >
                        <div className="flex items-center justify-between">
                          <span>الميزات ({featuresList.length})</span>
                          {expandedFeatures ? (
                            <ChevronUp className="w-5 h-5" />
                          ) : (
                            <ChevronDown className="w-5 h-5" />
                          )}
                        </div>
                      </td>
                    </tr>
                    {expandedFeatures && featuresList.map(feature => (
                      <tr key={feature} className="border-t">
                        <td className="p-3 bg-gray-50 text-sm sticky right-0">{feature}</td>
                        {services.map(s => (
                          <td key={s.id} className="p-3 text-center">
                            {hasFeature(s, feature) ? (
                              <Check className="w-5 h-5 text-green-500 mx-auto" />
                            ) : (
                              <Minus className="w-5 h-5 text-gray-300 mx-auto" />
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex justify-center gap-3 mt-4">
            <Button variant="outline" onClick={onClear}>
              مسح الكل
            </Button>
            <Button 
              className="text-white"
              style={{ backgroundColor: MAHFAL_COLORS.maroon }}
              onClick={onClose}
            >
              إغلاق
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

// Hook لإدارة حالة المقارنة
export function useServiceComparison(maxServices = 4) {
  const [services, setServices] = useState<Service[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const addService = (service: Service) => {
    if (services.length >= maxServices) {
      return false;
    }
    if (services.find(s => s.id === service.id)) {
      return false;
    }
    setServices(prev => [...prev, service]);
    return true;
  };

  const removeService = (id: number) => {
    setServices(prev => prev.filter(s => s.id !== id));
  };

  const clearServices = () => {
    setServices([]);
    setIsOpen(false);
  };

  const isInComparison = (id: number) => {
    return services.some(s => s.id === id);
  };

  return {
    services,
    addService,
    removeService,
    clearServices,
    isInComparison,
    isOpen,
    openComparison: () => setIsOpen(true),
    closeComparison: () => setIsOpen(false),
  };
}
