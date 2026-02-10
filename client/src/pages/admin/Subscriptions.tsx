import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CreditCard, Search, Filter } from "lucide-react";

export default function Subscriptions() {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[var(--admin-primary)]">
            إدارة الاشتراكات
          </h1>
          <p className="text-[var(--admin-text-muted)] mt-2">
            إدارة ومتابعة اشتراكات مقدمي الخدمات
          </p>
        </div>
        
        <Button variant="outline">
          <Filter className="ml-2 h-4 w-4" />
          تصفية حسب الحالة
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            قائمة الاشتراكات
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[var(--admin-text-muted)]" />
              <Input
                placeholder="البحث عن اشتراك..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
          </div>

          <div className="text-center py-12 text-[var(--admin-text-muted)]">
            <CreditCard className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>لا توجد اشتراكات حالياً</p>
            <p className="text-sm mt-2">ستظهر الاشتراكات هنا عند التفعيل</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
