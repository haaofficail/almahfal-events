/**
 * AdminButton - Modern Button Component for Admin Portal
 * 
 * Features:
 * - Gradient backgrounds
 * - Glow effects on hover
 * - Smooth animations
 * - Multiple variants
 * - Loading states
 * 
 * Usage:
 * <AdminButton>Click me</AdminButton>
 * <AdminButton variant="outline">Cancel</AdminButton>
 * <AdminButton loading>Saving...</AdminButton>
 */

import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";

interface AdminButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: ReactNode;
}

export function AdminButton({
  children,
  className,
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  icon,
  ...props
}: AdminButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-300 ease-out focus:outline-none admin-focus-ring disabled:opacity-50 disabled:cursor-not-allowed";

  const variantStyles = {
    primary: "admin-btn-primary text-white shadow-sm hover:shadow-md",
    secondary:
      "bg-secondary text-secondary-foreground hover:bg-secondary/80 shadow-sm",
    outline:
      "border-2 bg-transparent hover:bg-accent/10 shadow-sm",
    ghost: "hover:bg-accent/10",
  };

  const sizeStyles = {
    sm: "h-8 px-3 text-sm",
    md: "h-10 px-4 text-sm",
    lg: "h-12 px-6 text-base",
  };

  // Dynamic border color for outline variant
  const outlineBorderStyle =
    variant === "outline"
      ? { borderColor: "var(--admin-primary)" }
      : undefined;

  return (
    <button
      className={cn(
        baseStyles,
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      disabled={disabled || loading}
      style={outlineBorderStyle}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : icon ? (
        icon
      ) : null}
      {children}
    </button>
  );
}
