import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  Filter, 
  Star, 
  MapPin, 
  Clock, 
  Tag, 
  Percent,
  ArrowLeft,
  Heart,
  Share2,
  Phone,
  MessageCircle,
  Calendar,
  Sparkles,
  Crown,
  AlertCircle,
  Store,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

// أنواع الفئات
const categories = [
  { id: "all", name: "الكل", icon: Store },
  { id: "venues", name: "القاعات", icon: Store },
  { id: "catering", name: "الضيافة", icon: Store },
  { id: "photography", name: "التصوير", icon: Store },
  { id: "decoration", name: "الديكور", icon: Store },
  { id: "entertainment", name: "الترفيه", icon: Store },
  { id: "flowers", name: "الزهور", icon: Store },
];

export default function OffersMarketplace() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState<"newest" | "discount" | "price_low" | "price_high" | "rating">("newest");
  const [selectedOffer, setSelectedOffer] = useState<any>(null);
  const [showOfferDialog, setShowOfferDialog] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  
  // Queries
  const { data: offers, isLoading } = trpc.marketplace.getOffers.useQuery({
    category: selectedCategory === "all" ? undefined : selectedCategory,
    search: searchQuery || undefined,
    sortBy,
    page: currentPage,
    limit: 12,
  });
  
  const { data: featuredOffers } = trpc.marketplace.getFeaturedOffers.useQuery();
  
  // Filter offers
  const filteredOffers = offers?.items || [];
  const totalPages = offers?.totalPages || 1;
  
  const handleViewOffer = (offer: any) => {
    setSelectedOffer(offer);
    setShowOfferDialog(true);
  };
  
  const handleContactProvider = (offer: any) => {
    if (!user) {
      toast.error("يرجى تسجيل الدخول للتواصل مع مقدم الخدمة");
      setLocation("/auth/login");
      return;
    }
    // فتح صفحة المنشأة للتواصل
    if (offer.facilityId) {
      setLocation(`/facility/${offer.facilityId}`);
      toast.success("جاري الانتقال لصفحة مقدم الخدمة");
    } else {
      toast.info("يمكنك التواصل عبر الواتساب أو الهاتف الموجود في صفحة العرض");
    }
  };
  
  const calculateDiscount = (originalPrice: number, discountedPrice: number) => {
    return Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);
  };

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-l from-[#7c1d47] to-[#9c2d5a] text-white">
        <div className="container max-w-6xl mx-auto px-4 py-8">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">سوق العروض</h1>
              <p className="text-white/80 mt-1">اكتشف أفضل العروض من مقدمي الخدمات المميزين</p>
            </div>
          </div>
          
          {/* Search Bar */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="ابحث عن عروض..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10 bg-white text-gray-900"
              />
            </div>
            <Select value={sortBy} onValueChange={(value) => setSortBy(value as "newest" | "discount" | "price_low" | "price_high" | "rating")}>
              <SelectTrigger className="w-full md:w-48 bg-white text-gray-900">
                <SelectValue placeholder="ترتيب حسب" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">الأحدث</SelectItem>
                <SelectItem value="discount">أعلى خصم</SelectItem>
                <SelectItem value="price_low">السعر: من الأقل</SelectItem>
                <SelectItem value="price_high">السعر: من الأعلى</SelectItem>
                <SelectItem value="rating">التقييم</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
      
      {/* Categories */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="flex gap-2 py-4 overflow-x-auto scrollbar-hide">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
                className={selectedCategory === category.id ? "bg-[#7c1d47] hover:bg-[#5c1535]" : ""}
              >
                {category.name}
              </Button>
            ))}
          </div>
        </div>
      </div>
      
      <div className="container max-w-6xl mx-auto px-4 py-8">
        {/* Featured Offers */}
        {featuredOffers && featuredOffers.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <Crown className="w-6 h-6 text-[#7c1d47]" />
              <h2 className="text-xl font-bold">عروض مميزة</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredOffers.slice(0, 3).map((offer: any) => (
                <Card key={offer.id} className="overflow-hidden border-[#7c1d47]/30 border-2 relative">
                  <div className="absolute top-3 right-3 z-10">
                    <Badge className="bg-[#7c1d47]">
                      <Sparkles className="w-3 h-3 ml-1" />
                      مميز
                    </Badge>
                  </div>
                  {offer.imageUrl && (
                    <div className="h-48 bg-gray-100">
                      <img 
                        src={offer.imageUrl} 
                        alt={offer.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <CardContent className="p-4">
                    <h3 className="font-bold text-lg mb-2 line-clamp-1">{offer.title}</h3>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">{offer.description}</p>
                    <div className="flex items-center justify-between">
                      <div>
                        {offer.discountedPrice && (
                          <>
                            <span className="text-gray-400 line-through text-sm">{offer.originalPrice} ر.س</span>
                            <span className="text-[#7c1d47] font-bold text-lg mr-2">{offer.discountedPrice} ر.س</span>
                          </>
                        )}
                        {!offer.discountedPrice && (
                          <span className="text-[#7c1d47] font-bold text-lg">{offer.originalPrice} ر.س</span>
                        )}
                      </div>
                      {offer.discountedPrice && (
                        <Badge variant="secondary" className="bg-green-100 text-green-700">
                          -{calculateDiscount(offer.originalPrice, offer.discountedPrice)}%
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                  <CardFooter className="p-4 pt-0">
                    <Button 
                      className="w-full bg-[#7c1d47] hover:bg-[#5c1535]"
                      onClick={() => handleViewOffer(offer)}
                    >
                      عرض التفاصيل
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        )}
        
        {/* All Offers */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">جميع العروض</h2>
            <span className="text-gray-500 text-sm">
              {offers?.total || 0} عرض متاح
            </span>
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <div className="h-40 bg-gray-200" />
                  <CardContent className="p-4">
                    <div className="h-4 bg-gray-200 rounded mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-2/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredOffers.length === 0 ? (
            <Card className="p-12 text-center">
              <AlertCircle className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">لا توجد عروض</h3>
              <p className="text-gray-500">جرب تغيير معايير البحث أو الفئة</p>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredOffers.map((offer: any) => (
                  <Card key={offer.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    {offer.imageUrl && (
                      <div className="h-40 bg-gray-100 relative">
                        <img 
                          src={offer.imageUrl} 
                          alt={offer.title}
                          className="w-full h-full object-cover"
                        />
                        {offer.discountedPrice && (
                          <div className="absolute top-2 left-2">
                            <Badge className="bg-red-500">
                              <Percent className="w-3 h-3 ml-1" />
                              {calculateDiscount(offer.originalPrice, offer.discountedPrice)}%
                            </Badge>
                          </div>
                        )}
                      </div>
                    )}
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-xs">
                          {offer.category || "عام"}
                        </Badge>
                        {offer.validUntil && (
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            حتى {new Date(offer.validUntil).toLocaleDateString("ar-SA")}
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold mb-1 line-clamp-1">{offer.title}</h3>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{offer.description}</p>
                      
                      {/* Provider Info */}
                      {offer.facility && (
                        <div className="flex items-center gap-2 mb-3 text-sm text-gray-500">
                          <Store className="w-4 h-4" />
                          <span>{offer.facility.name}</span>
                          {offer.facility.rating && (
                            <div className="flex items-center gap-1 mr-auto">
                              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                              <span>{offer.facility.rating}</span>
                            </div>
                          )}
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <div>
                          {offer.discountedPrice ? (
                            <>
                              <span className="text-gray-400 line-through text-sm">{offer.originalPrice}</span>
                              <span className="text-[#7c1d47] font-bold mr-1">{offer.discountedPrice} ر.س</span>
                            </>
                          ) : (
                            <span className="text-[#7c1d47] font-bold">{offer.originalPrice} ر.س</span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="p-4 pt-0 flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="flex-1"
                        onClick={() => handleViewOffer(offer)}
                      >
                        التفاصيل
                      </Button>
                      <Button 
                        size="sm"
                        className="flex-1 bg-[#7c1d47] hover:bg-[#5c1535]"
                        onClick={() => handleContactProvider(offer)}
                      >
                        <Phone className="w-4 h-4 ml-1" />
                        تواصل
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                  <span className="text-sm text-gray-600">
                    صفحة {currentPage} من {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
        
        {/* CTA for Providers */}
        {user?.role !== "provider" && (
          <Card className="mt-12 bg-gradient-to-l from-[#7c1d47] to-[#9c2d5a] text-white">
            <CardContent className="p-8 text-center">
              <Crown className="w-12 h-12 mx-auto mb-4" />
              <h3 className="text-2xl font-bold mb-2">هل أنت مقدم خدمة؟</h3>
              <p className="text-white/80 mb-6 max-w-md mx-auto">
                انضم لسوق العروض واعرض خدماتك لآلاف العملاء المحتملين
              </p>
              <Button 
                variant="secondary" 
                size="lg"
                onClick={() => setLocation("/auth/register")}
              >
                سجل كمقدم خدمة
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
      
      {/* Offer Details Dialog */}
      <Dialog open={showOfferDialog} onOpenChange={setShowOfferDialog}>
        <DialogContent className="max-w-2xl">
          {selectedOffer && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl">{selectedOffer.title}</DialogTitle>
                <DialogDescription>
                  {selectedOffer.facility?.name && (
                    <span className="flex items-center gap-2 mt-2">
                      <Store className="w-4 h-4" />
                      {selectedOffer.facility.name}
                    </span>
                  )}
                </DialogDescription>
              </DialogHeader>
              
              {selectedOffer.imageUrl && (
                <div className="h-64 bg-gray-100 rounded-lg overflow-hidden">
                  <img 
                    src={selectedOffer.imageUrl} 
                    alt={selectedOffer.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              
              <div className="space-y-4">
                <p className="text-gray-600">{selectedOffer.description}</p>
                
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <span className="text-gray-500 text-sm">السعر</span>
                    <div className="flex items-center gap-2">
                      {selectedOffer.discountedPrice ? (
                        <>
                          <span className="text-gray-400 line-through">{selectedOffer.originalPrice} ر.س</span>
                          <span className="text-[#7c1d47] font-bold text-2xl">{selectedOffer.discountedPrice} ر.س</span>
                        </>
                      ) : (
                        <span className="text-[#7c1d47] font-bold text-2xl">{selectedOffer.originalPrice} ر.س</span>
                      )}
                    </div>
                  </div>
                  {selectedOffer.discountedPrice && (
                    <Badge className="bg-green-500 text-lg px-3 py-1">
                      وفر {calculateDiscount(selectedOffer.originalPrice, selectedOffer.discountedPrice)}%
                    </Badge>
                  )}
                </div>
                
                {selectedOffer.validUntil && (
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Calendar className="w-4 h-4" />
                    <span>العرض ساري حتى: {new Date(selectedOffer.validUntil).toLocaleDateString("ar-SA")}</span>
                  </div>
                )}
                
                {selectedOffer.terms && (
                  <div className="p-4 bg-yellow-50 rounded-lg">
                    <h4 className="font-semibold mb-2">الشروط والأحكام</h4>
                    <p className="text-sm text-gray-600">{selectedOffer.terms}</p>
                  </div>
                )}
              </div>
              
              <DialogFooter className="flex gap-2">
                <Button variant="outline" onClick={() => setShowOfferDialog(false)}>
                  إغلاق
                </Button>
                <Button 
                  className="bg-[#7c1d47] hover:bg-[#5c1535]"
                  onClick={() => handleContactProvider(selectedOffer)}
                >
                  <Phone className="w-4 h-4 ml-2" />
                  تواصل مع مقدم الخدمة
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
