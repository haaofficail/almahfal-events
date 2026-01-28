import * as React from "react";
import { Input } from "./input";
import { fromArabicNumber } from "@/lib/arabicNumbers";
import { cn } from "@/lib/utils";

interface ArabicNumberInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value: string | number;
  onChange: (value: string) => void;
  allowDecimals?: boolean;
  maxDecimals?: number;
}

/**
 * مكون إدخال الأرقام يدعم الأرقام العربية والإنجليزية
 * - يقبل الأرقام العربية (٠١٢٣٤٥٦٧٨٩) والإنجليزية (0123456789)
 * - يحول الأرقام العربية تلقائياً للإنجليزية عند الحفظ
 * - يدعم الأرقام العشرية (اختياري)
 */
export function ArabicNumberInput({
  value,
  onChange,
  allowDecimals = false,
  maxDecimals = 2,
  className,
  ...props
}: ArabicNumberInputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let inputValue = e.target.value;
    
    // تحويل الأرقام العربية للإنجليزية
    inputValue = fromArabicNumber(inputValue);
    
    // إزالة أي حروف غير رقمية (ما عدا النقطة للأرقام العشرية)
    if (allowDecimals) {
      // السماح بنقطة واحدة فقط
      const parts = inputValue.split('.');
      if (parts.length > 2) {
        inputValue = parts[0] + '.' + parts.slice(1).join('');
      }
      // تحديد عدد الأرقام بعد الفاصلة
      if (parts.length === 2 && parts[1].length > maxDecimals) {
        inputValue = parts[0] + '.' + parts[1].slice(0, maxDecimals);
      }
      inputValue = inputValue.replace(/[^0-9.]/g, '');
    } else {
      inputValue = inputValue.replace(/[^0-9]/g, '');
    }
    
    onChange(inputValue);
  };

  return (
    <Input
      type="text"
      inputMode="numeric"
      dir="ltr"
      value={value}
      onChange={handleChange}
      className={cn("text-left", className)}
      {...props}
    />
  );
}

/**
 * مكون إدخال رقم الهاتف يدعم الأرقام العربية
 */
export function ArabicPhoneInput({
  value,
  onChange,
  className,
  ...props
}: ArabicNumberInputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let inputValue = e.target.value;
    
    // تحويل الأرقام العربية للإنجليزية
    inputValue = fromArabicNumber(inputValue);
    
    // السماح فقط بالأرقام وعلامة +
    inputValue = inputValue.replace(/[^0-9+]/g, '');
    
    // التأكد من أن + في البداية فقط
    if (inputValue.includes('+') && !inputValue.startsWith('+')) {
      inputValue = inputValue.replace(/\+/g, '');
    }
    
    onChange(inputValue);
  };

  return (
    <Input
      type="tel"
      inputMode="tel"
      dir="ltr"
      value={value}
      onChange={handleChange}
      className={cn("text-left", className)}
      placeholder="05xxxxxxxx"
      {...props}
    />
  );
}

/**
 * مكون إدخال السعر يدعم الأرقام العربية
 */
export function ArabicPriceInput({
  value,
  onChange,
  className,
  ...props
}: Omit<ArabicNumberInputProps, 'allowDecimals' | 'maxDecimals'>) {
  return (
    <div className="relative">
      <ArabicNumberInput
        value={value}
        onChange={onChange}
        allowDecimals={true}
        maxDecimals={2}
        className={cn("pl-12", className)}
        {...props}
      />
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
        ر.س
      </span>
    </div>
  );
}

export default ArabicNumberInput;
