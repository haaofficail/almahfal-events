import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, Users, Shield, Package, Calendar, FileText, MessageSquare, Settings, Plus, ArrowLeft } from "lucide-react";

export default function FacilityDashboard() {
  const { user } = useAuth();
  
  // Get user's facilities
  const { data: myFacilities, isLoading } = trpc.facilities.getMyFacilities.useQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--nasaq-primary)]"></div>
      </div>
    );
  }

  const facilities = myFacilities ? [...myFacilities.owned, ...myFacilities.employed] : [];

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-gradient-to-r from-[var(--nasaq-primary)] to-[#5B21B6] text-white py-4">
        <div className="container">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold">لوحة تحكم المنشأة</h1>
                <p className="text-white/80">مرحباً، {user?.name}</p>
              </div>
            </div>
            <Link href="/souq/facilities/new">
              <Button className="bg-white text-[var(--nasaq-primary)] hover:bg-white/90">
                <Plus className="h-4 w-4 ml-2" />
                إضافة منشأة جديدة
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container py-5">
        {facilities.length === 0 ? (
          /* No Facilities State */
          <Card className="text-center py-12">
            <CardContent>
              <Building2 className="h-12 w-16 mx-auto text-gray-400 mb-4" />
              <h2 className="text-xl font-semibold mb-2">لا توجد منشآت</h2>
              <p className="text-gray-600 mb-6">ابدأ بإضافة منشأتك الأولى لإدارة خدماتك وحجوزاتك</p>
              <Link href="/souq/facilities/new">
                <Button className="bg-[var(--nasaq-primary)] hover:bg-[#5B21B6]">
                  <Plus className="h-4 w-4 ml-2" />
                  إضافة منشأة جديدة
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          /* Facilities List */
          <div className="space-y-8">
            {facilities.map((facility: any) => (
              <Card key={facility.id} className="overflow-hidden">
                <CardHeader className="bg-gradient-to-l from-[var(--nasaq-primary)] to-[#5B21B6] text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">{facility.name}</CardTitle>
                      <CardDescription className="text-white/80">
                        {facility.type === 'venue' && 'قاعة/مكان'}
                        {facility.type === 'service' && 'خدمات'}
                        {facility.type === 'catering' && 'ضيافة'}
                        {facility.type === 'photography' && 'تصوير'}
                        {facility.type === 'decoration' && 'ديكور'}
                        {facility.type === 'other' && 'أخرى'}
                      </CardDescription>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-sm ${
                      facility.status === 'active' ? 'bg-green-500' : 
                      facility.status === 'pending' ? 'bg-yellow-500' : 'bg-gray-500'
                    }`}>
                      {facility.status === 'active' && 'نشط'}
                      {facility.status === 'pending' && 'قيد المراجعة'}
                      {facility.status === 'suspended' && 'موقوف'}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  {/* Quick Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-blue-50 rounded-lg p-4 text-center">
                      <div className="text-xl font-bold text-blue-600">0</div>
                      <div className="text-sm text-gray-600">الموظفين</div>
                    </div>
                    <div className="bg-green-50 rounded-lg p-4 text-center">
                      <div className="text-xl font-bold text-green-600">0</div>
                      <div className="text-sm text-gray-600">الخدمات</div>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4 text-center">
                      <div className="text-xl font-bold text-blue-600">0</div>
                      <div className="text-sm text-gray-600">الحجوزات</div>
                    </div>
                    <div className="bg-amber-50 rounded-lg p-4 text-center">
                      <div className="text-xl font-bold text-amber-600">0</div>
                      <div className="text-sm text-gray-600">الفواتير</div>
                    </div>
                  </div>

                  {/* Management Links */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <Link href={`/facility/${facility.id}/employees`}>
                      <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
                        <Users className="h-6 w-6 text-[var(--nasaq-primary)]" />
                        <span>الموظفين</span>
                      </Button>
                    </Link>
                    <Link href={`/facility/${facility.id}/roles`}>
                      <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
                        <Shield className="h-6 w-6 text-[var(--nasaq-primary)]" />
                        <span>الأدوار</span>
                      </Button>
                    </Link>
                    <Link href={`/facility/${facility.id}/services`}>
                      <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
                        <Package className="h-6 w-6 text-[var(--nasaq-primary)]" />
                        <span>الخدمات</span>
                      </Button>
                    </Link>
                    <Link href={`/facility/${facility.id}/availability`}>
                      <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
                        <Calendar className="h-6 w-6 text-[var(--nasaq-primary)]" />
                        <span>التوفر</span>
                      </Button>
                    </Link>
                    <Link href={`/facility/${facility.id}/bookings`}>
                      <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
                        <FileText className="h-6 w-6 text-[var(--nasaq-primary)]" />
                        <span>الحجوزات</span>
                      </Button>
                    </Link>
                    <Link href={`/facility/${facility.id}/invoices`}>
                      <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
                        <FileText className="h-6 w-6 text-[var(--nasaq-primary)]" />
                        <span>الفواتير</span>
                      </Button>
                    </Link>
                    <Link href={`/facility/${facility.id}/messages`}>
                      <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
                        <MessageSquare className="h-6 w-6 text-[var(--nasaq-primary)]" />
                        <span>الرسائل</span>
                      </Button>
                    </Link>
                    <Link href={`/facility/${facility.id}/settings`}>
                      <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
                        <Settings className="h-6 w-6 text-[var(--nasaq-primary)]" />
                        <span>الإعدادات</span>
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
