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
    <div
      className="px-6 lg:px-8 py-3"
      style={{
        background: 'var(--nasaq-surface)',
        borderBottom: '1px solid var(--nasaq-border-light)',
      }}
    >
      <div className="flex items-center justify-between gap-4">
        {/* Search */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--nasaq-muted-text)' }} />
            <Input
              type="search"
              placeholder={searchPlaceholder}
              className="pr-10 h-9 rounded-lg text-[13px]"
              style={{
                background: 'var(--nasaq-bg)',
                border: '1px solid var(--nasaq-border)',
                color: 'var(--nasaq-text)',
              }}
              onChange={(e) => onSearch?.(e.target.value)}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {filterButton || (
            <Button
              variant="outline"
              size="sm"
              className="rounded-lg text-[13px] nasaq-button"
              style={{
                border: '1px solid var(--nasaq-border)',
                color: 'var(--nasaq-text-secondary)',
              }}
            >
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
