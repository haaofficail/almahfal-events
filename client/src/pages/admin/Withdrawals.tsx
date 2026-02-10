import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DollarSign, Search, Filter } from "lucide-react";

export default function Withdrawals() {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[var(--admin-primary)]">
            إدارة طلبات السحب
          </h1>
          <p className="text-[var(--admin-text-muted)] mt-2">
            إدارة ومعالجة طلبات سحب الأرباح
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
            <DollarSign className="h-5 w-5" />
            قائمة طلبات السحب
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[var(--admin-text-muted)]" />
              <Input
                placeholder="البحث عن طلب..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
          </div>

          <div className="text-center py-12 text-[var(--admin-text-muted)]">
            <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>لا توجد طلبات سحب حالياً</p>
            <p className="text-sm mt-2">ستظهر الطلبات هنا عند تقديمها</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
