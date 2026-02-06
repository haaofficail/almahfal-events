/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * صفحة السوق الفاخرة - Luxury Marketplace Design
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * تصميم فاخر جداً بالألوان البنفسجية (var(--souq-primary))
 * تجربة مستخدم محفزة ومذهلة
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { 
  Search, MapPin, Star, Building2, CheckCircle, 
  Grid3X3, List, X, Sparkles, Users, Bell,
  Camera, Music, Utensils, Palette, Car, Gift, Cake, Flower2, 
  Home, Store, Calendar, User, Plus, ArrowRight, TrendingUp,
  Award, Heart, ShoppingBag, Package
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// أيقونات الفئات
const categoryIcons: Record<string, any> = {
  "قاعات": Building2,
  "تصوير": Camera,
  "ضيافة": Utensils,
  "ديكور": Palette,
  "موسيقى": Music,
  "نقل": Car,
  "هدايا": Gift,
  "تجميل": Sparkles,
  "كيك": Cake,
  "زهور": Flower2,
};

export default function Marketplace() {
  const [location] = useLocation();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedCity, setSelectedCity] = useState<string>("all");
  const [activeTab, setActiveTab] = useState<"stores" | "services" | "products">("stores");
  const [sortBy, setSortBy] = useState<string>("newest");

  // APIs
  const { data: facilitiesData, isLoading: facilitiesLoading } = trpc.marketplaceFacilities.list.useQuery({});
  const { data: servicesData, isLoading: servicesLoading } = trpc.services.list.useQuery();
  // المنتجات - placeholder حتى يتم إضافة API
  const productsData: any[] = [];
  const productsLoading = false;

  // فلترة البيانات
  // facilitiesData مباشرة هي array من المنشآت
  const filteredFacilities = facilitiesData?.filter((f: any) => {
    const matchesSearch = !searchQuery || f.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || f.categoryName === selectedCategory;
    const matchesCity = selectedCity === "all" || f.city === selectedCity;
    return matchesSearch && matchesCategory && matchesCity;
  }) || [];

  const filteredServices = servicesData?.filter((s: any) => {
    const matchesSearch = !searchQuery || s.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  }) || [];

  const filteredProducts = productsData?.filter((p: any) => {
    const matchesSearch = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  }) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50">
      {/* Header فاخر */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-purple-100 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/">
              <div className="flex items-center gap-3 cursor-pointer group">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-violet-600 flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all">
                  <Store className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-violet-600 bg-clip-text text-transparent">
                    السوق
                  </h1>
                  <p className="text-xs text-gray-500">اكتشف عالم الحفلات المثالية</p>
                </div>
              </div>
            </Link>

            <div className="flex items-center gap-3">
              {user ? (
                <Link href="/client">
                  <Button variant="outline" size="sm" className="gap-2 border-purple-200 hover:bg-purple-50">
                    <User className="w-4 h-4" />
                    <span className="hidden sm:inline">{user.name}</span>
                  </Button>
                </Link>
              ) : (
                <Link href="/client">
                  <Button size="sm" className="gap-2 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white shadow-lg">
                    <span>تسجيل الدخول</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section ساحر */}
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-violet-600 to-purple-700 text-white py-20">
        {/* خلفية متحركة */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-pink-300 rounded-full mix-blend-overlay filter blur-3xl animate-pulse delay-1000"></div>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            {/* العنوان الرئيسي */}
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm">
                <Sparkles className="w-4 h-4" />
                <span>كل ما تحتاجه لحفلاتك ومناسباتك</span>
              </div>
              
              <h1 className="text-4xl md:text-6xl font-bold leading-tight">
                اكتشف عالم الحفلات
                <br />
                <span className="bg-gradient-to-r from-yellow-300 to-pink-300 bg-clip-text text-transparent">
                  المثالية
                </span>
              </h1>
              
              <p className="text-lg md:text-xl text-purple-100 max-w-2xl mx-auto">
                آلاف الموردين والخدمات والمنتجات المميزة في مكان واحد
              </p>
            </div>

            {/* البحث الذكي */}
            <div className="max-w-2xl mx-auto">
              <div className="flex flex-col sm:flex-row gap-3 p-2 bg-white rounded-2xl shadow-2xl">
                <div className="flex-1 relative">
                  <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="ابحث عن متاجر، خدمات، أو منتجات..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pr-12 h-12 border-0 text-gray-900 placeholder:text-gray-400 focus-visible:ring-0"
                  />
                </div>
                <Button 
                  size="lg"
                  className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white shadow-lg px-8"
                >
                  <span>بحث</span>
                  <ArrowRight className="w-5 h-5 mr-2" />
                </Button>
              </div>
            </div>

            {/* الفئات السريعة */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {Object.entries(categoryIcons).slice(0, 6).map(([name, Icon]) => (
                <button
                  key={name}
                  onClick={() => setSelectedCategory(name)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                    selectedCategory === name
                      ? "bg-white text-purple-600 shadow-lg"
                      : "bg-white/20 hover:bg-white/30 text-white"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{name}</span>
                </button>
              ))}
            </div>

            {/* الإحصائيات */}
            <div className="grid grid-cols-3 gap-6 max-w-2xl mx-auto pt-8">
              <div className="text-center">
                <div className="text-3xl font-bold">{facilitiesData?.length || 0}+</div>
                <div className="text-sm text-purple-100">متجر</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">{servicesData?.length || 0}+</div>
                <div className="text-sm text-purple-100">خدمة</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">{productsData?.length || 0}+</div>
                <div className="text-sm text-purple-100">منتج</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* المحتوى الرئيسي */}
      <section className="container mx-auto px-4 py-12">
        {/* التبويبات الذكية */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab("stores")}
                className={`px-6 py-3 rounded-xl font-medium transition-all ${
                  activeTab === "stores"
                    ? "bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-lg"
                    : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Store className="w-5 h-5" />
                  <span>المتاجر</span>
                  <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                    {filteredFacilities.length}
                  </Badge>
                </div>
              </button>
              
              <button
                onClick={() => setActiveTab("services")}
                className={`px-6 py-3 rounded-xl font-medium transition-all ${
                  activeTab === "services"
                    ? "bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-lg"
                    : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  <span>الخدمات</span>
                  <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                    {filteredServices.length}
                  </Badge>
                </div>
              </button>
              
              <button
                onClick={() => setActiveTab("products")}
                className={`px-6 py-3 rounded-xl font-medium transition-all ${
                  activeTab === "products"
                    ? "bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-lg"
                    : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  <span>المنتجات</span>
                  <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                    {filteredProducts.length}
                  </Badge>
                </div>
              </button>
            </div>

            {/* الترتيب */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48 border-gray-200">
                <SelectValue placeholder="ترتيب حسب" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">الأحدث</SelectItem>
                <SelectItem value="rating">الأعلى تقييماً</SelectItem>
                <SelectItem value="popular">الأكثر شعبية</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* الفلاتر */}
          <div className="flex flex-wrap gap-3 mb-6">
            <Select value={selectedCity} onValueChange={setSelectedCity}>
              <SelectTrigger className="w-48 border-gray-200">
                <MapPin className="w-4 h-4 ml-2" />
                <SelectValue placeholder="المدينة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع المدن</SelectItem>
                <SelectItem value="الرياض">الرياض</SelectItem>
                <SelectItem value="جدة">جدة</SelectItem>
                <SelectItem value="الدمام">الدمام</SelectItem>
              </SelectContent>
            </Select>

            {selectedCategory !== "all" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedCategory("all")}
                className="gap-2"
              >
                <X className="w-4 h-4" />
                <span>{selectedCategory}</span>
              </Button>
            )}
          </div>
        </div>

        {/* المحتوى حسب التبويب */}
        <div className="min-h-[400px]">
          {activeTab === "stores" && (
            facilitiesLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} className="overflow-hidden">
                    <Skeleton className="h-48 w-full" />
                    <CardContent className="p-5 space-y-3">
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-4 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredFacilities.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredFacilities.map((facility: any) => (
                  <Link key={facility.id} href={`/marketplace/store/${facility.id}`}>
                    <Card className="group hover:shadow-2xl transition-all duration-300 border-2 hover:border-purple-500 overflow-hidden cursor-pointer h-full">
                      {/* الصورة */}
                      <div className="relative h-48 bg-gradient-to-br from-purple-100 to-violet-100 overflow-hidden">
                        {facility.logo ? (
                          <img
                            src={facility.logo}
                            alt={facility.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Store className="w-16 h-16 text-purple-300" />
                          </div>
                        )}
                        
                        {/* شارة ذهبية للمميزين */}
                        {facility.isVerified && (
                          <div className="absolute top-3 left-3 bg-gradient-to-r from-yellow-400 to-yellow-600 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg">
                            <Award className="w-3 h-3" />
                            <span>مميز</span>
                          </div>
                        )}
                      </div>

                      {/* المحتوى */}
                      <CardContent className="p-5 space-y-3">
                        <div>
                          <h3 className="font-bold text-lg text-gray-900 group-hover:text-purple-600 transition-colors line-clamp-1">
                            {facility.name}
                          </h3>
                          <p className="text-sm text-gray-500 line-clamp-2 mt-1">
                            {facility.description || "متجر متخصص في خدمات الحفلات والمناسبات"}
                          </p>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-1 text-yellow-500">
                            <Star className="w-4 h-4 fill-current" />
                            <span className="font-bold text-gray-900">4.8</span>
                            <span className="text-gray-400">(120)</span>
                          </div>
                          
                          {facility.city && (
                            <div className="flex items-center gap-1 text-gray-500">
                              <MapPin className="w-4 h-4" />
                              <span>{facility.city}</span>
                            </div>
                          )}
                        </div>

                        <Button 
                          className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white shadow-lg group-hover:shadow-xl transition-all"
                        >
                          <span>عرض المتجر</span>
                          <ArrowRight className="w-4 h-4 mr-2 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="w-24 h-24 mx-auto mb-6 bg-purple-100 rounded-full flex items-center justify-center">
                  <Store className="w-12 h-12 text-purple-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد متاجر</h3>
                <p className="text-gray-500">جرب تغيير الفلاتر أو البحث</p>
              </div>
            )
          )}

          {activeTab === "services" && (
            servicesLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-5 space-y-3">
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-1/2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredServices.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredServices.map((service: any) => (
                  <Card key={service.id} className="group hover:shadow-xl transition-all border-2 hover:border-purple-500 cursor-pointer">
                    <CardContent className="p-5 space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-bold text-lg text-gray-900 group-hover:text-purple-600 transition-colors">
                            {service.title}
                          </h3>
                          <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                            {service.description}
                          </p>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-100 to-violet-100 flex items-center justify-center flex-shrink-0">
                          <Sparkles className="w-6 h-6 text-purple-600" />
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                        <div className="text-lg font-bold text-purple-600">
                          {service.basePrice} ر.س
                        </div>
                        <Button size="sm" variant="outline" className="border-purple-200 hover:bg-purple-50 hover:text-purple-600">
                          <span>عرض التفاصيل</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="w-24 h-24 mx-auto mb-6 bg-purple-100 rounded-full flex items-center justify-center">
                  <Sparkles className="w-12 h-12 text-purple-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد خدمات</h3>
                <p className="text-gray-500">جرب تغيير البحث</p>
              </div>
            )
          )}

          {activeTab === "products" && (
            productsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <Card key={i}>
                    <Skeleton className="h-40 w-full" />
                    <CardContent className="p-4 space-y-2">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredProducts.map((product: any) => (
                  <Card key={product.id} className="group hover:shadow-xl transition-all border-2 hover:border-purple-500 cursor-pointer">
                    <div className="relative h-40 bg-gradient-to-br from-purple-50 to-violet-50 overflow-hidden">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-12 h-12 text-purple-300" />
                        </div>
                      )}
                    </div>
                    <CardContent className="p-4 space-y-3">
                      <h3 className="font-bold text-gray-900 group-hover:text-purple-600 transition-colors line-clamp-1">
                        {product.name}
                      </h3>
                      <div className="flex items-center justify-between">
                        <div className="text-lg font-bold text-purple-600">
                          {product.price} ر.س
                        </div>
                        <Button size="sm" variant="ghost" className="hover:bg-purple-50">
                          <ShoppingBag className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="w-24 h-24 mx-auto mb-6 bg-purple-100 rounded-full flex items-center justify-center">
                  <Package className="w-12 h-12 text-purple-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">لا توجد منتجات</h3>
                <p className="text-gray-500">جرب تغيير البحث</p>
              </div>
            )
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-to-br from-purple-900 to-violet-900 text-white py-12 mt-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">السوق</h3>
              <p className="text-purple-200">
                منصة شاملة لجميع احتياجات حفلاتك ومناسباتك
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">روابط سريعة</h4>
              <div className="space-y-2 text-purple-200">
                <Link href="/about" className="block hover:text-white transition-colors">من نحن</Link>
                <Link href="/terms" className="block hover:text-white transition-colors">الشروط والأحكام</Link>
              </div>
            </div>
            <div>
              <h4 className="font-bold mb-4">تواصل معنا</h4>
              <p className="text-purple-200">info@mahfal.com</p>
            </div>
          </div>
          <div className="border-t border-purple-700 mt-8 pt-8 text-center text-purple-200">
            <p>© 2026 السوق. جميع الحقوق محفوظة. مدعوم بنظام نسق</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
