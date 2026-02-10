/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * ServiceTypeSelector - مكون اختيار نوع الخدمة
 * ═══════════════════════════════════════════════════════════════════════════════
 */
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Check } from "lucide-react";

interface ServiceTypeSelectorProps {
  selectedTypeId: number | null;
  onSelect: (typeId: number, typeName: string, dynamicFields: any) => void;
}

export function ServiceTypeSelector({ selectedTypeId, onSelect }: ServiceTypeSelectorProps) {
  const { data: types, isLoading } = trpc.serviceTypes.getActive.useQuery();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
        ))}
      </div>
    );
  }

  if (!types || types.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        لا توجد أنواع خدمات متاحة
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {types.map((type: any) => {
        const isSelected = selectedTypeId === type.id;
        return (
          <Card
            key={type.id}
            onClick={() => onSelect(type.id, type.name, type.dynamicFields)}
            className={`
              relative cursor-pointer transition-all duration-200
              hover:shadow-lg hover:-translate-y-1
              ${isSelected 
                ? 'ring-2 ring-[var(--nasaq-primary)] bg-[var(--nasaq-primary)]/5' 
                : 'hover:ring-1 hover:ring-[var(--nasaq-primary)]/30'
              }
            `}
          >
            <div className="p-6">
              {/* أيقونة النوع */}
              <div className={`
                text-4xl mb-3 transition-transform duration-200
                ${isSelected ? 'scale-110' : ''}
              `}>
                {type.icon || '📦'}
              </div>
              
              {/* اسم النوع */}
              <h3 className="font-semibold text-lg mb-1">{type.name}</h3>
              
              {/* الوصف */}
              {type.description && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {type.description}
                </p>
              )}

              {/* علامة الاختيار */}
              {isSelected && (
                <div className="absolute top-3 left-3 w-6 h-6 bg-[var(--nasaq-primary)] rounded-full flex items-center justify-center">
                  <Check className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
