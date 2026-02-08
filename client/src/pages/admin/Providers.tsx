import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Building2, Search, UserCheck } from "lucide-react";

export default function Providers() {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--nasaq-primary)' }}>
            إدارة مقدمي الخدمات
          </h1>
          <p className="text-muted-foreground mt-2">
            إدارة ومتابعة مقدمي الخدمات المسجلين في النظام
          </p>
        </div>
        
        <Button variant="outline">
          <UserCheck className="ml-2 h-4 w-4" />
          تصدير القائمة
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            قائمة مقدمي الخدمات
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="البحث عن مقدم خدمة..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
          </div>

          <div className="text-center py-12 text-muted-foreground">
            <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>لا يوجد مقدمو خدمات مسجلون حالياً</p>
            <p className="text-sm mt-2">ستظهر القائمة هنا عند التسجيل</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
