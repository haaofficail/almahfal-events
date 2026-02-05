import { Link } from "wouter";
import { Search, Star, TrendingUp, Award, MapPin, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";

export default function MarketplaceHome() {
  const { data: categories } = trpc.categories.getAll.useQuery();
  const { data: featuredFacilities } = trpc.facilities.getFeatured.useQuery({ limit: 6 });

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white" dir="rtl">
      {/* Hero Section - كبير وجذاب */}
      <section className="relative bg-gradient-to-l from-[#8B1538] to-[#6d1029] text-white py-24">
        <div className="absolute inset-0 bg-[url('/pattern.svg')] opacity-10"></div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              اكتشف أفضل مقدمي الخدمات
            </h1>
            <p className="text-xl md:text-2xl mb-10 text-white/90">
              آلاف الخدمات المميزة لجميع مناسباتك في مكان واحد
            </p>
            
            {/* Search Bar كبير */}
            <div className="bg-white rounded-2xl shadow-2xl p-3 flex flex-col md:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
                <Input
                  type="text"
                  placeholder="ابحث عن خدمة، منشأة، أو مقدم خدمة..."
                  className="w-full pr-14 pl-4 py-6 text-lg border-0 focus:ring-0"
                />
              </div>
              <Link href="/marketplace/services">
                <Button className="bg-[#8B1538] hover:bg-[#6d1029] text-white px-8 py-6 text-lg rounded-xl">
                  <Search className="w-5 h-5 ml-2" />
                  ابحث الآن
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section - بطاقات كبيرة */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">تصفح حسب الفئة</h2>
            <p className="text-xl text-gray-600">اختر الفئة المناسبة لمناسبتك</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {categories?.map((category: any) => (
              <Link key={category.id} href={`/marketplace/services?category=${category.id}`}>
                <div className="group bg-white border-2 border-gray-200 rounded-2xl p-8 hover:border-[#8B1538] hover:shadow-xl transition-all cursor-pointer">
                  <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-[#8B1538] to-[#6d1029] rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <span className="text-3xl text-white">{category.icon || "🎯"}</span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 text-center mb-2">{category.nameAr}</h3>
                  <p className="text-sm text-gray-500 text-center">{category.count || 0} خدمة</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Services - بطاقات كبيرة احترافية */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-2">الخدمات المميزة</h2>
              <p className="text-xl text-gray-600">أفضل مقدمي الخدمات المعتمدين</p>
            </div>
            <Link href="/marketplace/services">
              <Button variant="outline" size="lg" className="text-lg">
                عرض الكل
                <ArrowLeft className="w-5 h-5 mr-2" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredFacilities?.map((facility: any) => (
              <Link key={facility.id} href={`/facilities/${facility.id}`}>
                <div className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all">
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={facility.images?.[0] || "/placeholder.png"}
                      alt={facility.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <Badge className="absolute top-4 right-4 bg-amber-500 text-white px-4 py-2 text-sm">
                      <Award className="w-4 h-4 ml-1" />
                      مميز
                    </Badge>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-[#8B1538] transition-colors">
                      {facility.name}
                    </h3>
                    <p className="text-gray-600 mb-4 line-clamp-2">{facility.description}</p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-gray-400" />
                        <span className="text-gray-600">{facility.city}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                        <span className="font-bold text-gray-900">{facility.rating || "5.0"}</span>
                        <span className="text-gray-500">({facility.reviewsCount || 0})</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gradient-to-l from-[#8B1538] to-[#6d1029] text-white">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-5xl font-bold mb-2">500+</div>
              <div className="text-xl text-white/80">مقدم خدمة</div>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold mb-2">10,000+</div>
              <div className="text-xl text-white/80">حجز ناجح</div>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold mb-2">4.9</div>
              <div className="text-xl text-white/80">تقييم العملاء</div>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold mb-2">15+</div>
              <div className="text-xl text-white/80">مدينة</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">هل أنت مقدم خدمة؟</h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            انضم إلى محفل واعرض خدماتك لآلاف العملاء المحتملين
          </p>
          <Link href="/provider/register">
            <Button size="lg" className="bg-[#8B1538] hover:bg-[#6d1029] text-white px-12 py-6 text-xl rounded-xl">
              سجل كمقدم خدمة
              <TrendingUp className="w-6 h-6 mr-3" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
