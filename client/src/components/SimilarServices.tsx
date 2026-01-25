import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Star, MapPin } from "lucide-react";
import { Link } from "wouter";

interface SimilarServicesProps {
  categoryId: number;
  currentServiceId: number;
}

export function SimilarServices({ categoryId, currentServiceId }: SimilarServicesProps) {
  const { data: services, isLoading } = trpc.services.list.useQuery({
    categoryId,
    sortBy: "rating",
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>خدمات مشابهة</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">جاري التحميل...</div>
        </CardContent>
      </Card>
    );
  }

  // Filter out current service and limit to 3
  const similarServices = services
    ?.filter((s: any) => s.id !== currentServiceId)
    .slice(0, 3);

  if (!similarServices || similarServices.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>خدمات مشابهة</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {similarServices.map((service: any) => (
            <Link key={service.id} href={`/service/${service.id}`}>
              <div className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
                <div className="aspect-video bg-muted relative">
                  {service.primaryImage ? (
                    <img
                      src={service.primaryImage}
                      alt={service.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 gradient-primary opacity-30 flex items-center justify-center">
                      <p className="text-sm font-bold text-primary">صورة الخدمة</p>
                    </div>
                  )}
                </div>
                <div className="p-4 space-y-2">
                  <h3 className="font-medium text-sm line-clamp-1">{service.title}</h3>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <MapPin className="w-3 h-3" />
                    <span>{service.city}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3 fill-secondary text-secondary" />
                      <span className="text-xs font-medium">{service.rating}</span>
                      <span className="text-xs text-muted-foreground">
                        ({service.totalReviews})
                      </span>
                    </div>
                    <span className="text-sm font-bold text-primary">
                      {service.pricePerDay} ر.س
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
