import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Construction } from "lucide-react";

export default function AdminNotifications() {
  return (
    <div className="container mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">إدارة الإشعارات</CardTitle>
          <CardDescription>إرسال وإدارة الإشعارات للمستخدمين ومقدمي الخدمات</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Construction className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">قيد التطوير</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              هذه الصفحة قيد التطوير حالياً. سيتم إضافة ميزات إدارة الإشعارات قريباً.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
