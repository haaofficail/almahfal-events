
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Building, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

const StatCard = ({ title, value, icon: Icon, isLoading }: { title: string; value: string | number; icon: any; isLoading: boolean }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      {isLoading ? (
        <div className="h-8 w-1/2 animate-pulse rounded-md bg-gray-200"></div>
      ) : (
        <div className="text-2xl font-bold">{value}</div>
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
    <div className="container mx-auto p-4">
      <h1 className="mb-4 text-2xl font-bold">إحصائيات النظام</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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
