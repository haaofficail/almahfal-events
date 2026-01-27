import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowLeft, Camera, Star, MapPin } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Skeleton } from "@/components/ui/skeleton";

// صور افتراضية للمعرض
const galleryImages = [
  { 
    title: "حفل زفاف فاخر", 
    category: "حفلات زفاف", 
    image: "https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=400&fit=crop" 
  },
  { 
    title: "مؤتمر أعمال", 
    category: "مؤتمرات", 
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&h=400&fit=crop" 
  },
  { 
    title: "حفل تخرج", 
    category: "حفلات تخرج", 
    image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=600&h=400&fit=crop" 
  },
  { 
    title: "عيد ميلاد", 
    category: "أعياد ميلاد", 
    image: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&h=400&fit=crop" 
  },
  { 
    title: "حفل افتتاح", 
    category: "افتتاحات", 
    image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=400&fit=crop" 
  },
  { 
    title: "مناسبة خاصة", 
    category: "مناسبات خاصة", 
    image: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&h=400&fit=crop" 
  },
  { 
    title: "حفل استقبال", 
    category: "استقبالات", 
    image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=600&h=400&fit=crop" 
  },
  { 
    title: "عشاء رسمي", 
    category: "عشاء رسمي", 
    image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&h=400&fit=crop" 
  },
  { 
    title: "حفل خطوبة", 
    category: "خطوبة", 
    image: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=600&h=400&fit=crop" 
  },
];

export default function Gallery() {
  const { data: facilities, isLoading } = trpc.facilities.getFeatured.useQuery();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground py-6">
        <div className="container">
          <div className="flex items-center justify-between">
            <Link href="/">
              <img 
                src="/mahfal-logo-white.png" 
                alt="محفل®" 
                className="h-10 w-auto cursor-pointer"
              />
            </Link>
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-white hover:text-accent">
                <ArrowLeft className="w-4 h-4 ml-2" />
                العودة للرئيسية
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container text-center">
          <h1 className="text-5xl md:text-6xl font-black mb-6">
            معرض الأعمال
          </h1>
          <p className="text-xl text-primary-foreground/80 max-w-3xl mx-auto leading-relaxed">
            نماذج من تجاربنا الاستثنائية ومناسباتنا الفاخرة
          </p>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-24">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {galleryImages.map((item, index) => (
              <div 
                key={index}
                className="group relative aspect-[4/3] bg-muted rounded-lg overflow-hidden cursor-pointer shadow-md hover:shadow-xl transition-all"
              >
                <img 
                  src={item.image} 
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                    <p className="text-sm text-white/80 mb-1">{item.category}</p>
                    <h3 className="text-lg font-bold">{item.title}</h3>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Featured Facilities */}
          {facilities && facilities.length > 0 && (
            <div className="mt-16">
              <h2 className="text-3xl font-bold text-center mb-10">مقدمو الخدمات المميزون</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {facilities.slice(0, 4).map((facility: any) => (
                  <Link key={facility.id} href={`/facility/${facility.id}`}>
                    <div className="bg-card rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                      <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Camera className="w-8 h-8 text-primary" />
                      </div>
                      <h3 className="font-bold text-center mb-1">{facility.name}</h3>
                      <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="w-3 h-3" />
                        <span>{facility.city}</span>
                      </div>
                      {facility.rating && (
                        <div className="flex items-center justify-center gap-1 mt-2">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span className="text-sm font-medium">{facility.rating}</span>
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-muted/30">
        <div className="container text-center">
          <h2 className="text-4xl font-bold mb-6">
            اجعل مناسبتكم القادمة استثنائية
          </h2>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            تواصلوا معنا اليوم وابدأوا التخطيط
          </p>
          <Link href="/marketplace">
            <Button size="lg" className="font-medium px-10">
              تصفح الخدمات
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-8">
        <div className="container text-center">
          <p className="text-background/50 text-sm">
            © 2026 محفل®. جميع الحقوق محفوظة
          </p>
        </div>
      </footer>
    </div>
  );
}
