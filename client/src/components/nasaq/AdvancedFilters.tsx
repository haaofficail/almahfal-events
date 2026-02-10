import { useState } from "react";
import { Calendar as CalendarIcon, Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface FilterValue {
  dateFrom?: string;
  dateTo?: string;
  status?: string;
  category?: string;
  search?: string;
}

interface AdvancedFiltersProps {
  onFilterChange: (filters: FilterValue) => void;
  statusOptions?: { value: string; label: string }[];
  categoryOptions?: { value: string; label: string }[];
  showDateFilter?: boolean;
  showStatusFilter?: boolean;
  showCategoryFilter?: boolean;
}

export default function AdvancedFilters({
  onFilterChange,
  statusOptions = [],
  categoryOptions = [],
  showDateFilter = true,
  showStatusFilter = true,
  showCategoryFilter = true,
}: AdvancedFiltersProps) {
  const [filters, setFilters] = useState<FilterValue>({});
  const [isOpen, setIsOpen] = useState(false);

  const handleFilterChange = (key: keyof FilterValue, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleClearFilters = () => {
    setFilters({});
    onFilterChange({});
  };

  const activeFiltersCount = Object.values(filters).filter(Boolean).length;

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="relative">
          <Filter className="w-4 h-4 ml-2" />
          تصفية
          {activeFiltersCount > 0 && (
            <span className="absolute -top-1 -left-1 w-5 h-5 bg-[var(--nasaq-primary)] text-white text-xs rounded-full flex items-center justify-center">
              {activeFiltersCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="font-semibold nasaq-text-primary">تصفية متقدمة</h3>
            {activeFiltersCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearFilters}
                className="text-xs text-red-600 hover:text-red-700"
              >
                <X className="w-3 h-3 ml-1" />
                مسح الكل
              </Button>
            )}
          </div>

          {/* Date Range Filter */}
          {showDateFilter && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">التاريخ</Label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Input
                    type="date"
                    value={filters.dateFrom || ""}
                    onChange={(e) => handleFilterChange("dateFrom", e.target.value)}
                    className="text-sm"
                    placeholder="من"
                  />
                </div>
                <div>
                  <Input
                    type="date"
                    value={filters.dateTo || ""}
                    onChange={(e) => handleFilterChange("dateTo", e.target.value)}
                    className="text-sm"
                    placeholder="إلى"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Status Filter */}
          {showStatusFilter && statusOptions.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">الحالة</Label>
              <Select
                value={filters.status || ""}
                onValueChange={(value) => handleFilterChange("status", value)}
              >
                <SelectTrigger className="text-sm">
                  <SelectValue placeholder="اختر الحالة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">الكل</SelectItem>
                  {statusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Category Filter */}
          {showCategoryFilter && categoryOptions.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">الفئة</Label>
              <Select
                value={filters.category || ""}
                onValueChange={(value) => handleFilterChange("category", value)}
              >
                <SelectTrigger className="text-sm">
                  <SelectValue placeholder="اختر الفئة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">الكل</SelectItem>
                  {categoryOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Apply Button */}
          <Button
            className="w-full"
            size="sm"
            onClick={() => setIsOpen(false)}
          >
            تطبيق الفلاتر
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
