import { useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Building, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import SystemHealthWidget from "@/components/institutional/SystemHealthWidget";

const StatCard = ({ title, value, icon: Icon, isLoading }: { title: string; value: string | number; icon: any; isLoading: boolean }) => (
  <Card style={{ 
    borderColor: 'var(--nasaq-border)',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
  }}>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium" style={{ color: 'var(--nasaq-text-secondary)' }}>
        {title}
      </CardTitle>
      <Icon className="h-4 w-4" style={{ color: 'var(--nasaq-text-secondary)' }} />
    </CardHeader>
    <CardContent>
      {isLoading ? (
        <div className="h-8 w-1/2 animate-pulse rounded-md" style={{ backgroundColor: 'var(--nasaq-surface)' }}></div>
      ) : (
        <div className="text-2xl font-bold" style={{ color: 'var(--nasaq-primary)' }}>{value}</div>
      )}
    </CardContent>
  </Card>
);

export default function SystemStats() {
  const { toast } = useToast();

  const { data: usersData, isLoading: usersLoading, error: usersError } = trpc.admin.listUsers.useQuery({ page: 1, limit: 1 });
  const { data: vendorsData, isLoading: vendorsLoading, error: vendorsError } = trpc.adminVendors.list.useQuery({ page: 1, limit: 1 });
  const { data: plansData, isLoading: plansLoading, error: plansError } = trpc.adminSubscriptions.listPlans.useQuery({});

  useEffect(() => {
    if (usersError || vendorsError || plansError) {
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء جلب الإحصائيات.",
        variant: "destructive",
      });
    }
  }, [usersError, vendorsError, plansError, toast]);

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold" style={{ color: 'var(--nasaq-primary)' }}>
          إحصائيات النظام
        </h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--nasaq-text-secondary)' }}>
          نظرة عامة على إحصائيات المنصة
        </p>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* System Health Widget */}
        <SystemHealthWidget />
        <StatCard
          title="عدد المستخدمين"
          value={usersData?.pagination?.total ?? 0}
          icon={Users}
          isLoading={usersLoading}
        />
        <StatCard
          title="عدد الموردين"
          value={vendorsData?.pagination?.total ?? 0}
          icon={Building}
          isLoading={vendorsLoading}
        />
        <StatCard
          title="عدد الخطط"
          value={plansData?.length ?? 0}
          icon={Package}
          isLoading={plansLoading}
        />
      </div>
    </div>
  );
}
