
import { useState, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { useNasaqTheme } from "@/hooks/useNasaqTheme";

// Define the structure for a single day's working hours
interface DayWorkingHours {
  day: string;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

// Define the days of the week in Arabic
const daysOfWeek = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

// Helper to create a default structure for working hours
const getDefaultWorkingHours = (): DayWorkingHours[] =>
  daysOfWeek.map(day => ({
    day,
    isOpen: true,
    openTime: '09:00',
    closeTime: '17:00',
  }));

const WorkingHoursSettings = () => {
  const { toast } = useToast();
  const [workingHours, setWorkingHours] = useState<DayWorkingHours[]>(getDefaultWorkingHours());

  // Fetch vendor profile data
  const { data: profile, isLoading: isLoadingProfile, isError } = trpc.vendor.getProfile.useQuery(undefined, {
    staleTime: Infinity, // We don't need to refetch this often
  });

  // Update vendor profile mutation
  const { mutate: updateProfile, isPending: isUpdating } = trpc.vendor.updateProfile.useMutation({
    onSuccess: () => {
      toast({
        title: 'تم بنجاح',
        description: 'تم تحديث ساعات العمل بنجاح.',
      });
    },
    onError: (error) => {
      toast({
        title: 'خطأ',
        description: error.message || 'فشل تحديث ساعات العمل. يرجى المحاولة مرة أخرى.',
        variant: 'destructive',
      });
    },
  });

  // Effect to parse and set working hours once profile data is loaded
  useEffect(() => {
    if (profile?.workingHours) {
      try {
        const parsedHours = JSON.parse(profile.workingHours);
        // Basic validation to ensure it's an array
        if (Array.isArray(parsedHours) && parsedHours.length === 7) {
          setWorkingHours(parsedHours);
        } else {
            // If data is invalid, initialize with default
            setWorkingHours(getDefaultWorkingHours());
        }
      } catch (error) {
        console.error('Failed to parse working hours JSON:', error);
        // Initialize with default if parsing fails
        setWorkingHours(getDefaultWorkingHours());
      }
    }
  }, [profile]);

  // Handler for changing any value for a specific day
  const handleDayChange = (dayIndex: number, field: keyof DayWorkingHours, value: string | boolean) => {
    const updatedHours = [...workingHours];
    (updatedHours[dayIndex] as any)[field] = value;
    setWorkingHours(updatedHours);
  };

  // Handler for the save button click
  const handleSave = () => {
    const workingHoursString = JSON.stringify(workingHours);
    updateProfile({ workingHours: workingHoursString });
  };

  if (isLoadingProfile) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mr-4 text-lg">جاري تحميل ساعات العمل...</p>
      </div>
    );
  }

  if (isError) {
    return (
        <div className="flex flex-col items-center justify-center h-64 bg-[var(--nasaq-primary)]/50 border border-[var(--nasaq-primary)] rounded-lg p-4">
            <p className="text-[var(--nasaq-primary)] font-semibold">حدث خطأ</p>
            <p className="nasaq-text-sec mt-2">لم نتمكن من تحميل بيانات ساعات العمل. يرجى تحديث الصفحة والمحاولة مرة أخرى.</p>
        </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>إعدادات ساعات العمل</CardTitle>
        <CardDescription>
          حدد الأيام والأوقات التي تكون فيها متاحًا لاستقبال الحجوزات. سيتم إخفاء الأيام المغلقة من صفحة الحجز الخاصة بك.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {workingHours.map((dayInfo, index) => (
          <div key={dayInfo.day} className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex items-center space-x-4 space-x-reverse">
                <Switch
                    id={`switch-${dayInfo.day}`}
                    checked={dayInfo.isOpen}
                    onCheckedChange={(checked) => handleDayChange(index, 'isOpen', checked)}
                    dir="rtl"
                />
                <label htmlFor={`switch-${dayInfo.day}`} className="font-medium text-lg w-24">{dayInfo.day}</label>
            </div>
            
            <div className="flex items-center gap-4">
                <div className='relative'>
                    <Input
                        type="time"
                        value={dayInfo.openTime}
                        onChange={(e) => handleDayChange(index, 'openTime', e.target.value)}
                        disabled={!dayInfo.isOpen}
                        className="w-32 text-right"
                        dir="ltr"
                    />
                </div>
                <span className="nasaq-text-sec">-</span>
                <div className='relative'>
                    <Input
                        type="time"
                        value={dayInfo.closeTime}
                        onChange={(e) => handleDayChange(index, 'closeTime', e.target.value)}
                        disabled={!dayInfo.isOpen}
                        className="w-32 text-right"
                        dir="ltr"
                    />
                </div>
            </div>
          </div>
        ))}
      </CardContent>
      <CardFooter className="flex justify-end">
        <Button onClick={handleSave} disabled={isUpdating}>
          {isUpdating && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
          حفظ التغييرات
        </Button>
      </CardFooter>
    </Card>
  );
};

export default WorkingHoursSettings;
