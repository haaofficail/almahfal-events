import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Star, MapPin, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { Link } from "wouter";

interface TaskSuggestionsProps {
  taskCategory: string;
  city?: string;
  onSelect?: (serviceId: number) => void;
}

export default function TaskSuggestions({ taskCategory, city, onSelect }: TaskSuggestionsProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const { data: suggestions, isLoading } = trpc.suggestions.getSuggestionsByTaskCategory.useQuery(
    { taskCategory, city, limit: 5 },
    { enabled: isExpanded }
  );

  if (!taskCategory) return null;

  return (
    <div className="mt-3 border-t border-border/20 pt-3">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors w-full"
      >
        <span>اقتراحات موردين</span>
        {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>

      {isExpanded && (
        <div className="mt-3 space-y-2">
          {isLoading ? (
            <div className="text-xs text-muted-foreground">جاري البحث...</div>
          ) : suggestions && suggestions.length > 0 ? (
            suggestions.map((service) => (
              <div
                key={service.id}
                className="p-2 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                onClick={() => onSelect?.(service.id)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium truncate">{service.title}</h4>
                    <p className="text-xs text-muted-foreground truncate">{service.supplierName}</p>
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium">{Number(service.pricePerDay).toLocaleString()} ر.س</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      <span>{Number(service.rating).toFixed(1)}</span>
                    </div>
                  </div>
                </div>
                {service.city && (
                  <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                    <MapPin className="w-3 h-3" />
                    <span>{service.city}</span>
                  </div>
                )}
                <Link href={`/service/${service.id}`}>
                  <a className="flex items-center gap-1 mt-2 text-xs text-primary hover:underline">
                    <span>عرض التفاصيل</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </Link>
              </div>
            ))
          ) : (
            <div className="text-xs text-muted-foreground">لا توجد اقتراحات متاحة</div>
          )}
          
          {suggestions && suggestions.length > 0 && (
            <Link href={`/directory?category=${encodeURIComponent(taskCategory)}${city ? `&city=${encodeURIComponent(city)}` : ''}`}>
              <a className="block text-center text-xs text-primary hover:underline mt-2">
                عرض المزيد من الموردين
              </a>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
