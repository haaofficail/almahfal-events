import { Link } from "wouter";
import { Search, Star, Sparkles, Award, MapPin, ArrowLeft, Store, Package, TrendingUp, Heart, Building2, Camera, Utensils, Flower2, Palette, Music, Car, Gift, Cake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";

// أيقونات الفئات
const categoryIconMap: Record<string, any> = {
  "قاعات": Building2,
  "تصوير": Camera,
  "ضيافة": Utensils,
  "ديكور": Palette,
  "موسيقى": Music,
  "نقل": Car,
  "هدايا": Gift,
  "كيك": Cake,
  "زهور": Flower2,
};

export default function MarketplaceHome() {
  const { data: categories } = trpc.categories.getAll.useQuery();
  const { data: featuredFacilities } = trpc.facilities.getFeatured.useQuery({ limit: 6 });

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-violet-50" dir="rtl">
      {/* Hero Section فاخر بنفسجي */}
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-violet-600 to-purple-700 text-white py-24">
        {/* خلفية متحركة */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-pink-300 rounded-full mix-blend-overlay filter blur-3xl animate-pulse delay-1000"></div>
        </div>

        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm">
              <Sparkles className="w-4 h-4" />
              <span>كل ما تحتاجه لحفلاتك ومناسباتك</span>
            </div>
            
            {/* العنوان الرئيسي */}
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

            {/* البحث الذكي */}
            <div className="max-w-2xl mx-auto">
              <div className="flex flex-col sm:flex-row gap-3 p-2 bg-white rounded-2xl shadow-2xl">
                <div className="flex-1 relative">
                  <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="ابحث عن متاجر، خدمات، أو منتجات..."
                    className="pr-12 h-12 border-0 text-gray-900 placeholder:text-gray-400 focus-visible:ring-0"
                  />
                </div>
                <Link href="/marketplace/services">
                  <Button 
                    size="lg"
                    className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white shadow-lg px-8"
                  >
                    <span>بحث</span>
                    <ArrowLeft className="w-5 h-5 mr-2" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* إحصائيات سريعة */}
            <div className="grid grid-cols-3 gap-6 max-w-2xl mx-auto pt-8">
              <div className="text-center">
                <div className="text-3xl font-bold">{featuredFacilities?.length || 0}+</div>
                <div className="text-sm text-purple-100">متجر مميز</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">{categories?.length || 0}+</div>
                <div className="text-sm text-purple-100">فئة</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">10K+</div>
                <div className="text-sm text-purple-100">عميل سعيد</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section - فاخر */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-violet-600 bg-clip-text text-transparent mb-4">
              تصفح حسب الفئة
            </h2>
            <p className="text-xl text-gray-600">اختر الفئة المناسبة لمناسبتك</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {categories?.map((category: any) => {
              const IconComponent = categoryIconMap[category.nameAr] || Store;
              return (
                <Link key={category.id} href={`/marketplace/services?category=${category.id}`}>
                  <div className="group bg-white border-2 border-purple-100 rounded-2xl p-8 hover:border-purple-500 hover:shadow-2xl transition-all cursor-pointer">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-600 to-violet-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 text-center mb-2 group-hover:text-purple-600 transition-colors">
                      {category.nameAr}
                    </h3>
                    <p className="text-sm text-gray-500 text-center">{category.count || 0} خدمة</p>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="text-center mt-10">
            <Link href="/marketplace/services">
              <Button 
                size="lg"
                variant="outline"
                className="border-purple-200 text-purple-600 hover:bg-purple-50 hover:border-purple-500"
              >
                عرض الكل
                <ArrowLeft className="w-5 h-5 mr-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Services - بطاقات فاخرة */}
      <section className="py-16 bg-gradient-to-br from-purple-50 via-white to-violet-50">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-violet-600 bg-clip-text text-transparent mb-2">
                الخدمات المميزة
              </h2>
              <p className="text-xl text-gray-600">أفضل مقدمي الخدمات المعتمدين</p>
            </div>
            <Link href="/marketplace/services">
              <Button 
                size="lg"
                className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white shadow-lg"
              >
                عرض الكل
                <ArrowLeft className="w-5 h-5 mr-2" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredFacilities?.map((facility: any) => (
              <Link key={facility.id} href={`/facility/${facility.id}`}>
                <div className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all border-2 hover:border-purple-500 cursor-pointer">
                  {/* الصورة */}
                  <div className="relative h-64 overflow-hidden bg-gradient-to-br from-purple-100 to-violet-100">
                    {facility.images?.[0] ? (
                      <img
                        src={facility.images[0]}
                        alt={facility.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Store className="w-16 h-16 text-purple-300" />
                      </div>
                    )}
                    
                    {/* شارة ذهبية للمميزين */}
                    <Badge className="absolute top-4 right-4 bg-gradient-to-r from-yellow-400 to-yellow-600 text-white px-4 py-2 text-sm shadow-lg">
                      <Award className="w-4 h-4 ml-1" />
                      مميز
                    </Badge>
                  </div>

                  {/* المحتوى */}
                  <div className="p-6 space-y-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-purple-600 transition-colors mb-2">
                        {facility.name}
                      </h3>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {facility.description || "خدمات احترافية لجميع أنواع المناسبات"}
                      </p>
                    </div>

                    {/* التقييم والموقع */}
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-bold text-gray-900">{facility.rating || "5.0"}</span>
                        <span className="text-gray-500">({facility.reviewCount || "0"})</span>
                      </div>
                      
                      {facility.city && (
                        <div className="flex items-center gap-1 text-gray-600">
                          <MapPin className="w-4 h-4" />
                          <span>{facility.city}</span>
                        </div>
                      )}
                    </div>

                    {/* زر الإجراء */}
                    <Button 
                      className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white shadow-lg"
                    >
                      <span>عرض التفاصيل</span>
                      <ArrowLeft className="w-4 h-4 mr-2" />
                    </Button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-purple-600 to-violet-600 text-white">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold mb-6">هل أنت مقدم خدمة؟</h2>
          <p className="text-xl mb-8 text-purple-100 max-w-2xl mx-auto">
            انضم إلى منصتنا واعرض خدماتك لآلاف العملاء المحتملين
          </p>
          <Link href="/vendors-info">
            <Button 
              size="lg"
              className="bg-white text-purple-600 hover:bg-gray-100 shadow-2xl px-8 py-6 text-lg"
            >
              <span>سجل كمقدم خدمة</span>
              <ArrowLeft className="w-5 h-5 mr-2" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
