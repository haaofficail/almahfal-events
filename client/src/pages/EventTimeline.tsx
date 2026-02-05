import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function EventTimeline() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-pink-50 p-8">
      <div className="max-w-5xl mx-auto">
        <Button variant="ghost" onClick={() => setLocation("/my-events")} className="mb-4">
          <ArrowLeft className="w-4 h-4 ml-2" />
          العودة للمناسبات
        </Button>
        <h1 className="text-3xl font-bold mb-6">الجدول الزمني</h1>
        <Card className="p-6">
          <p className="text-gray-600">صفحة الجدول الزمني قيد التطوير...</p>
        </Card>
      </div>
    </div>
  );
}
