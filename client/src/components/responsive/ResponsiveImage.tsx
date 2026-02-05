import { ImgHTMLAttributes } from "react";

interface ResponsiveImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'className'> {
  /**
   * نسبة العرض إلى الارتفاع
   * @default "auto"
   */
  aspect?: "square" | "video" | "portrait" | "auto";
  /**
   * طريقة ملء الصورة
   * @default "cover"
   */
  fit?: "cover" | "contain";
  /**
   * CSS classes إضافية
   */
  className?: string;
}

/**
 * مكون صورة responsive يمنع التشويه ويتكيف مع الشاشات
 * 
 * @example
 * ```tsx
 * <ResponsiveImage 
 *   src="/image.jpg" 
 *   alt="وصف الصورة"
 *   aspect="square"
 *   fit="cover"
 * />
 * ```
 */
export function ResponsiveImage({
  aspect = "auto",
  fit = "cover",
  className = "",
  ...props
}: ResponsiveImageProps) {
  const aspectClasses = {
    square: "aspect-square",
    video: "aspect-video",
    portrait: "aspect-[3/4]",
    auto: ""
  };

  const fitClasses = {
    cover: "object-cover",
    contain: "object-contain"
  };

  return (
    <img
      {...props}
      className={`
        w-full h-auto
        ${aspectClasses[aspect]}
        ${fitClasses[fit]}
        ${className}
      `}
    />
  );
}

/**
 * صورة مربعة (1:1)
 */
export function SquareImage({ className, ...props }: Omit<ResponsiveImageProps, 'aspect'>) {
  return <ResponsiveImage aspect="square" className={className} {...props} />;
}

/**
 * صورة بنسبة الفيديو (16:9)
 */
export function VideoImage({ className, ...props }: Omit<ResponsiveImageProps, 'aspect'>) {
  return <ResponsiveImage aspect="video" className={className} {...props} />;
}

/**
 * صورة عمودية (3:4)
 */
export function PortraitImage({ className, ...props }: Omit<ResponsiveImageProps, 'aspect'>) {
  return <ResponsiveImage aspect="portrait" className={className} {...props} />;
}
