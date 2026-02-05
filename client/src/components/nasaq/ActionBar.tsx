import { ReactNode } from "react";
import { Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface ActionBarProps {
  searchPlaceholder?: string;
  onSearch?: (value: string) => void;
  filterButton?: ReactNode;
  primaryAction?: ReactNode;
}

export function ActionBar({ 
  searchPlaceholder = "بحث...", 
  onSearch,
  filterButton,
  primaryAction 
}: ActionBarProps) {
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-3">
      <div className="flex items-center justify-between gap-4">
        {/* Search */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="search"
              placeholder={searchPlaceholder}
              className="pr-10 h-9"
              onChange={(e) => onSearch?.(e.target.value)}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {filterButton || (
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 ml-2" />
              تصفية
            </Button>
          )}
          {primaryAction}
        </div>
      </div>
    </div>
  );
}
