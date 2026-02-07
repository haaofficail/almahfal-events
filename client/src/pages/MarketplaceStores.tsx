import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  MapPin,
  Star,
  CheckCircle2,
  Sparkles,
  Store,
  Filter,
  Navigation,
  AlertCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function MarketplaceStores() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [city, setCity] = useState<string | undefined>();
  const [minRating, setMinRating] = useState<number | undefined>();
  const [isVerified, setIsVerified] = useState<boolean | undefined>();
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [sortByDistance, setSortByDistance] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  const { data: facilities, isLoading } = trpc.marketplaceFacilities.list.useQuery({
    search: search || undefined,
    categoryId,
    city,
    minRating,
    isVerified,
    userLatitude: userLocation?.latitude,
    userLongitude: userLocation?.longitude,
    sortByDistance,
    limit: 12,
    offset: 0,
  });

  // طلب موقع المستخدم
  const requestLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "غير مدعوم",
        description: "متصفحك لا يدعم تحديد الموقع",
        variant: "destructive",
      });
      return;
    }

    setIsLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setSortByDistance(true);
        setIsLoadingLocation(false);
        toast({
          title: "تم تحديد موقعك",
          description: "جاري الآن عرض المنشآت الأقرب إليك",
        });
      },
      (error) => {
        setIsLoadingLocation(false);
        toast({
          title: "فشل تحديد الموقع",
          description: "الرجاء السماح بالوصول إلى موقعك",
          variant: "destructive",
        });
      }
    );
  };

  const { data: categories } = trpc.categories.getAll.useQuery();

  // Type guard for categories
  const categoriesList = categories || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[var(--souq-primary)] to-[var(--souq-primary-dark)] text-white py-16">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Store className="w-12 h-12" />
              <h1 className="text-4xl md:text-5xl font-bold">
                تصفح المنشآت
              </h1>
            </div>
            <p className="text-xl text-purple-50">
              اكتشف أفضل مقدمي الخدمات في منطقتك
            </p>
          </div>
        </div>
      </div>

      <div className="container py-8">
        {/* Filters */}
        <Card className="p-6 mb-8 shadow-lg border-border">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-[var(--souq-primary)]" />
            <h2 className="text-lg font-semibold">البحث والتصفية</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="ابحث عن منشأة..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pr-10"
              />
            </div>

            {/* Category */}
            <Select
              value={categoryId?.toString()}
              onValueChange={(value) =>
                setCategoryId(value === "all" ? undefined : Number(value))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="جميع الفئات" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الفئات</SelectItem>
                {categoriesList.map((cat: any) => (
                  <SelectItem key={cat.id} value={cat.id.toString()}>
                    {cat.nameAr || cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Rating */}
            <Select
              value={minRating?.toString()}
              onValueChange={(value) =>
                setMinRating(value === "all" ? undefined : Number(value))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="التقييم" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع التقييمات</SelectItem>
                <SelectItem value="4">4+ نجوم</SelectItem>
                <SelectItem value="4.5">4.5+ نجوم</SelectItem>
                <SelectItem value="5">5 نجوم</SelectItem>
              </SelectContent>
            </Select>

            {/* Verified */}
            <Select
              value={isVerified === undefined ? "all" : isVerified.toString()}
              onValueChange={(value) =>
                setIsVerified(value === "all" ? undefined : value === "true")
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="true">موثقة فقط</SelectItem>
                <SelectItem value="false">غير موثقة</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2 mt-4 flex-wrap">
            <Button
              variant={sortByDistance ? "default" : "outline"}
              size="sm"
              onClick={requestLocation}
              disabled={isLoadingLocation}
              className={sortByDistance ? "bg-[var(--souq-primary)] hover:bg-[var(--souq-primary-dark)]" : ""}
            >
              <Navigation className="w-4 h-4 ml-2" />
              {isLoadingLocation ? "جاري التحديد..." : sortByDistance ? "مرتب حسب المسافة" : "الأقرب فالأقرب"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch("");
                setCategoryId(undefined);
                setCity(undefined);
                setMinRating(undefined);
                setIsVerified(undefined);
                setUserLocation(null);
                setSortByDistance(false);
              }}
            >
              إعادة تعيين
            </Button>
          </div>
        </Card>

        {/* Results */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="p-6 animate-pulse">
                <div className="aspect-video bg-gray-200 rounded-lg mb-4" />
                <div className="h-6 bg-gray-200 rounded mb-2" />
                <div className="h-4 bg-gray-200 rounded w-2/3" />
              </Card>
            ))}
          </div>
        ) : facilities && facilities.length > 0 ? (
          <>
            <div className="mb-6">
              <p className="text-muted-foreground">
                عرض <span className="font-semibold text-[var(--souq-primary)]">{facilities.length}</span> منشأة
                {sortByDistance && userLocation && (
                  <span className="mr-2 text-[var(--souq-primary)]">• مرتبة حسب المسافة</span>
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {facilities.map((facility) => (
                <Link key={facility.id} href={`/souq/store/${facility.id}`}>
                  <Card className="group hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer border-border hover:border-[var(--souq-primary)]/40">
                    {/* Cover Image */}
                    <div className="relative aspect-video overflow-hidden bg-muted">
                      {facility.coverImage ? (
                        <img
                          src={facility.coverImage}
                          alt={facility.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Store className="w-16 h-16 text-muted-foreground/30" />
                        </div>
                      )}

                      {/* Badges */}
                      <div className="absolute top-3 right-3 flex flex-col gap-2">
                        {facility.isFeatured && (
                          <Badge className="bg-amber-500 text-white shadow-lg">
                            <Sparkles className="w-3 h-3 ml-1" />
                            مميزة
                          </Badge>
                        )}
                        {facility.isVerified && (
                          <Badge className="bg-[var(--souq-primary)] text-white shadow-lg">
                            <CheckCircle2 className="w-3 h-3 ml-1" />
                            موثقة
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      {/* Logo & Name */}
                      <div className="flex items-start gap-3 mb-3">
                        {facility.logo && (
                          <img
                            src={facility.logo}
                            alt={facility.name}
                            className="w-12 h-12 rounded-lg object-cover border-2 border-border"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-lg text-foreground group-hover:text-[var(--souq-primary)] transition-colors truncate">
                            {facility.name}
                          </h3>
                          {facility.categoryName && (
                            <p className="text-sm text-muted-foreground">{facility.categoryName}</p>
                          )}
                        </div>
                      </div>

                      {/* Description */}
                      {facility.shortDescription && (
                        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                          {facility.shortDescription}
                        </p>
                      )}

                      {/* Location */}
                      <div className="space-y-2 mb-3">
                        {(facility.city || facility.region) && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="w-4 h-4 text-[var(--souq-primary)]" />
                            <span>
                              {facility.city}
                              {facility.region && `, ${facility.region}`}
                            </span>
                          </div>
                        )}
                        
                        {/* عرض المسافة */}
                        {userLocation && (facility as any).distance !== undefined && (
                          <div className="flex items-center gap-2">
                            <Badge 
                              variant={(facility as any).distance > 50 ? "destructive" : "secondary"}
                              className="text-xs"
                            >
                              {(facility as any).distance < 1 
                                ? `${Math.round((facility as any).distance * 1000)} م`
                                : `${(facility as any).distance.toFixed(1)} كم`
                              }
                            </Badge>
                            {(facility as any).distance > 50 && (
                              <div className="flex items-center gap-1 text-xs text-orange-600">
                                <AlertCircle className="w-3 h-3" />
                                <span>بعيد</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Rating & Bookings */}
                      <div className="flex items-center justify-between pt-3 border-t border-border">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                          <span className="font-semibold text-foreground">
                            {facility.rating || "0.00"}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            ({facility.totalReviews || 0})
                          </span>
                        </div>

                        <div className="text-sm text-muted-foreground">
                          {facility.totalBookings || 0} حجز
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <Card className="p-12 text-center">
            <Store className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              لا توجد منشآت
            </h3>
            <p className="text-muted-foreground">
              جرب تغيير معايير البحث
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
