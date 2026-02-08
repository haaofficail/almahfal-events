/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * مكون الفلترة المتقدمة للسوق
 * Advanced Marketplace Filters Component
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { 
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger 
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  SlidersHorizontal, X, Star, MapPin, Calendar,
  Users, DollarSign, Filter, RotateCcw
} from "lucide-react";

// ألوان محفل (عنابي فقط)
const MAHFAL_COLORS = {
  maroon: "var(--mahfal-primary)",
  maroonLight: "var(--mahfal-primary-light)",
  accent: "var(--mahfal-primary)", /* عنابي بدلاً من الذهبي */
};

export interface FilterState {
  priceRange: [number, number];
  rating: number;
  cities: string[];
  categories: string[];
  capacityRange: [number, number];
  features: string[];
  sortBy: 'price_asc' | 'price_desc' | 'rating' | 'newest' | 'popular';
  availability: 'all' | 'available' | 'soon';
}

interface AdvancedFiltersProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  availableCities: string[];
  availableCategories: string[];
  availableFeatures: string[];
  maxPrice: number;
  maxCapacity: number;
}

const defaultFilters: FilterState = {
  priceRange: [0, 100000],
  rating: 0,
  cities: [],
  categories: [],
  capacityRange: [0, 1000],
  features: [],
  sortBy: 'popular',
  availability: 'all',
};

export function AdvancedFilters({
  filters,
  onFiltersChange,
  availableCities,
  availableCategories,
  availableFeatures,
  maxPrice,
  maxCapacity,
}: AdvancedFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [localFilters, setLocalFilters] = useState<FilterState>(filters);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const activeFiltersCount = [
    filters.priceRange[0] > 0 || filters.priceRange[1] < maxPrice,
    filters.rating > 0,
    filters.cities.length > 0,
    filters.categories.length > 0,
    filters.capacityRange[0] > 0 || filters.capacityRange[1] < maxCapacity,
    filters.features.length > 0,
    filters.availability !== 'all',
  ].filter(Boolean).length;

  const handleApply = () => {
    onFiltersChange(localFilters);
    setIsOpen(false);
  };

  const handleReset = () => {
    const resetFilters = {
      ...defaultFilters,
      priceRange: [0, maxPrice] as [number, number],
      capacityRange: [0, maxCapacity] as [number, number],
    };
    setLocalFilters(resetFilters);
    onFiltersChange(resetFilters);
  };

  const toggleCity = (city: string) => {
    setLocalFilters(prev => ({
      ...prev,
      cities: prev.cities.includes(city)
        ? prev.cities.filter(c => c !== city)
        : [...prev.cities, city]
    }));
  };

  const toggleCategory = (category: string) => {
    setLocalFilters(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category]
    }));
  };

  const toggleFeature = (feature: string) => {
    setLocalFilters(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  return (
    <>
      {/* زر الفلترة */}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button 
            variant="outline" 
            className="gap-2 relative"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>الفلاتر</span>
            {activeFiltersCount > 0 && (
              <Badge 
                className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-white"
                style={{ backgroundColor: MAHFAL_COLORS.maroon }}
              >
                {activeFiltersCount}
              </Badge>
            )}
          </Button>
        </SheetTrigger>

        <SheetContent side="right" className="w-full sm:w-[400px] overflow-y-auto" dir="rtl">
          <SheetHeader>
            <SheetTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Filter className="w-5 h-5" style={{ color: MAHFAL_COLORS.maroon }} />
                الفلاتر المتقدمة
              </span>
              <Button variant="ghost" size="sm" onClick={handleReset} className="text-gray-500">
                <RotateCcw className="w-4 h-4 ml-1" />
                إعادة تعيين
              </Button>
            </SheetTitle>
          </SheetHeader>

          <div className="space-y-6 mt-6">
            {/* نطاق السعر */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2 font-bold">
                <DollarSign className="w-4 h-4" style={{ color: MAHFAL_COLORS.maroon }} />
                نطاق السعر (ر.س)
              </Label>
              <Slider
                value={localFilters.priceRange}
                onValueChange={(value) => setLocalFilters(prev => ({
                  ...prev,
                  priceRange: value as [number, number]
                }))}
                max={maxPrice}
                step={100}
                className="mt-2"
              />
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>{localFilters.priceRange[0].toLocaleString()}</span>
                <span>{localFilters.priceRange[1].toLocaleString()}</span>
              </div>
            </div>

            {/* التقييم */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2 font-bold">
                <Star className="w-4 h-4" style={{ color: MAHFAL_COLORS.accent }} />
                الحد الأدنى للتقييم
              </Label>
              <div className="flex gap-2">
                {[0, 3, 3.5, 4, 4.5].map(rating => (
                  <Button
                    key={rating}
                    variant={localFilters.rating === rating ? "default" : "outline"}
                    size="sm"
                    onClick={() => setLocalFilters(prev => ({ ...prev, rating }))}
                    className={localFilters.rating === rating ? "text-white" : ""}
                    style={localFilters.rating === rating ? { backgroundColor: MAHFAL_COLORS.maroon } : {}}
                  >
                    {rating === 0 ? 'الكل' : (
                      <span className="flex items-center gap-1">
                        {rating}
                        <Star className="w-3 h-3 fill-current" />
                      </span>
                    )}
                  </Button>
                ))}
              </div>
            </div>

            {/* المدن */}
            {availableCities.length > 0 && (
              <div className="space-y-3">
                <Label className="flex items-center gap-2 font-bold">
                  <MapPin className="w-4 h-4" style={{ color: MAHFAL_COLORS.maroon }} />
                  المدينة
                </Label>
                <div className="flex flex-wrap gap-2">
                  {availableCities.map(city => (
                    <Badge
                      key={city}
                      variant={localFilters.cities.includes(city) ? "default" : "outline"}
                      className="cursor-pointer"
                      style={localFilters.cities.includes(city) ? { backgroundColor: MAHFAL_COLORS.maroon } : {}}
                      onClick={() => toggleCity(city)}
                    >
                      {city}
                      {localFilters.cities.includes(city) && (
                        <X className="w-3 h-3 mr-1" />
                      )}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* التصنيفات */}
            {availableCategories.length > 0 && (
              <div className="space-y-3">
                <Label className="flex items-center gap-2 font-bold">
                  <Filter className="w-4 h-4" style={{ color: MAHFAL_COLORS.maroon }} />
                  التصنيف
                </Label>
                <div className="flex flex-wrap gap-2">
                  {availableCategories.map(category => (
                    <Badge
                      key={category}
                      variant={localFilters.categories.includes(category) ? "default" : "outline"}
                      className="cursor-pointer"
                      style={localFilters.categories.includes(category) ? { backgroundColor: MAHFAL_COLORS.maroon } : {}}
                      onClick={() => toggleCategory(category)}
                    >
                      {category}
                      {localFilters.categories.includes(category) && (
                        <X className="w-3 h-3 mr-1" />
                      )}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* السعة */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2 font-bold">
                <Users className="w-4 h-4" style={{ color: MAHFAL_COLORS.maroon }} />
                السعة (عدد الأشخاص)
              </Label>
              <Slider
                value={localFilters.capacityRange}
                onValueChange={(value) => setLocalFilters(prev => ({
                  ...prev,
                  capacityRange: value as [number, number]
                }))}
                max={maxCapacity}
                step={10}
                className="mt-2"
              />
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>{localFilters.capacityRange[0]}</span>
                <span>{localFilters.capacityRange[1]}</span>
              </div>
            </div>

            {/* الميزات */}
            {availableFeatures.length > 0 && (
              <div className="space-y-3">
                <Label className="font-bold">الميزات</Label>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {availableFeatures.map(feature => (
                    <div key={feature} className="flex items-center gap-2">
                      <Checkbox
                        id={feature}
                        checked={localFilters.features.includes(feature)}
                        onCheckedChange={() => toggleFeature(feature)}
                      />
                      <label htmlFor={feature} className="text-sm cursor-pointer">
                        {feature}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* التوفر */}
            <div className="space-y-3">
              <Label className="flex items-center gap-2 font-bold">
                <Calendar className="w-4 h-4" style={{ color: MAHFAL_COLORS.maroon }} />
                التوفر
              </Label>
              <div className="flex gap-2">
                {[
                  { value: 'all', label: 'الكل' },
                  { value: 'available', label: 'متاح الآن' },
                  { value: 'soon', label: 'قريباً' },
                ].map(option => (
                  <Button
                    key={option.value}
                    variant={localFilters.availability === option.value ? "default" : "outline"}
                    size="sm"
                    onClick={() => setLocalFilters(prev => ({ 
                      ...prev, 
                      availability: option.value as FilterState['availability'] 
                    }))}
                    className={localFilters.availability === option.value ? "text-white" : ""}
                    style={localFilters.availability === option.value ? { backgroundColor: MAHFAL_COLORS.maroon } : {}}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* الترتيب */}
            <div className="space-y-3">
              <Label className="font-bold">الترتيب حسب</Label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: 'popular', label: 'الأكثر شعبية' },
                  { value: 'newest', label: 'الأحدث' },
                  { value: 'rating', label: 'الأعلى تقييماً' },
                  { value: 'price_asc', label: 'السعر: الأقل' },
                  { value: 'price_desc', label: 'السعر: الأعلى' },
                ].map(option => (
                  <Button
                    key={option.value}
                    variant={localFilters.sortBy === option.value ? "default" : "outline"}
                    size="sm"
                    onClick={() => setLocalFilters(prev => ({ 
                      ...prev, 
                      sortBy: option.value as FilterState['sortBy'] 
                    }))}
                    className={`text-xs ${localFilters.sortBy === option.value ? "text-white" : ""}`}
                    style={localFilters.sortBy === option.value ? { backgroundColor: MAHFAL_COLORS.maroon } : {}}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* أزرار التطبيق */}
          <div className="sticky bottom-0 bg-white pt-4 pb-6 mt-6 border-t flex gap-3">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => setIsOpen(false)}
            >
              إلغاء
            </Button>
            <Button 
              className="flex-1 text-white"
              style={{ backgroundColor: MAHFAL_COLORS.maroon }}
              onClick={handleApply}
            >
              تطبيق الفلاتر
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* شريط الفلاتر النشطة */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {filters.cities.map(city => (
            <Badge key={city} variant="secondary" className="gap-1">
              {city}
              <X 
                className="w-3 h-3 cursor-pointer" 
                onClick={() => onFiltersChange({
                  ...filters,
                  cities: filters.cities.filter(c => c !== city)
                })}
              />
            </Badge>
          ))}
          {filters.categories.map(cat => (
            <Badge key={cat} variant="secondary" className="gap-1">
              {cat}
              <X 
                className="w-3 h-3 cursor-pointer" 
                onClick={() => onFiltersChange({
                  ...filters,
                  categories: filters.categories.filter(c => c !== cat)
                })}
              />
            </Badge>
          ))}
          {filters.rating > 0 && (
            <Badge variant="secondary" className="gap-1">
              {filters.rating}+ نجوم
              <X 
                className="w-3 h-3 cursor-pointer" 
                onClick={() => onFiltersChange({ ...filters, rating: 0 })}
              />
            </Badge>
          )}
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-red-500 h-6"
            onClick={handleReset}
          >
            مسح الكل
          </Button>
        </div>
      )}
    </>
  );
}
