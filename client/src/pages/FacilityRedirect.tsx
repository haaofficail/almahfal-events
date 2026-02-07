/**
 * مكون توجيه لمسارات facility القديمة
 * يوجه المستخدمين إلى بوابة المورد (نسق)
 */

import { useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { Loader2 } from "lucide-react";

export default function FacilityRedirect() {
  const [, setLocation] = useLocation();
  const params = useParams();

  useEffect(() => {
    // توجيه إلى بوابة المورد
    setLocation("/vendor");
  }, [setLocation]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background" dir="rtl">
      <Loader2 className="h-8 w-8 animate-spin text-[var(--mahfal-primary)] mb-4" />
      <p className="text-gray-600">جاري التوجيه إلى لوحة التحكم...</p>
    </div>
  );
}
