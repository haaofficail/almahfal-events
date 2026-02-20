/**
 * AdminCard - Modern Card Component for Admin Portal
 * 
 * Features:
 * - Glassmorphism effect
 * - Multi-layer shadows
 * - Gradient borders
 * - Smooth animations
 * - Hover effects
 * 
 * Usage:
 * <AdminCard>Content</AdminCard>
 * <AdminCard variant="glass">Content</AdminCard>
 * <AdminCard variant="gradient">Content</AdminCard>
 */

import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface AdminCardProps {
  children: ReactNode;
  className?: string;
  variant?: "default" | "glass" | "gradient";
  hover?: boolean;
  onClick?: () => void;
}

export function AdminCard({
  children,
  className,
  variant = "default",
  hover = true,
  onClick,
}: AdminCardProps) {
  const baseStyles = "rounded-xl transition-all duration-300 ease-out";
  
  const variantStyles = {
    default: "admin-card bg-white",
    glass: "admin-card-glass",
    gradient: "bg-white border border-transparent relative overflow-hidden",
  };

  const hoverStyles = hover
    ? "cursor-pointer hover:scale-[1.02]"
    : "";

  return (
    <div
      className={cn(
        baseStyles,
        variantStyles[variant],
        hoverStyles,
        className
      )}
      onClick={onClick}
      style={{
        animation: "admin-fade-in 0.4s ease-out",
      }}
    >
      {variant === "gradient" && (
        <div
          className="absolute inset-0 rounded-xl opacity-0 hover:opacity-100 transition-opacity duration-300"
          style={{
            background: "linear-gradient(135deg, var(--admin-primary-light) 0%, var(--admin-primary) 100%)",
            zIndex: -1,
            padding: "1px",
            mask: "linear-gradient(var(--admin-bg) 0 0) content-box, linear-gradient(var(--admin-bg) 0 0)",
            maskComposite: "exclude",
          }}
        />
      )}
      {children}
    </div>
  );
}

interface AdminCardHeaderProps {
  children: ReactNode;
  className?: string;
}

export function AdminCardHeader({ children, className }: AdminCardHeaderProps) {
  return (
    <div className={cn("px-6 py-4 border-b border-border/50", className)}>
      {children}
    </div>
  );
}

interface AdminCardTitleProps {
  children: ReactNode;
  className?: string;
}

export function AdminCardTitle({ children, className }: AdminCardTitleProps) {
  return (
    <h3
      className={cn("text-lg font-semibold tracking-tight", className)}
      style={{ color: "var(--admin-primary-dark)" }}
    >
      {children}
    </h3>
  );
}

interface AdminCardDescriptionProps {
  children: ReactNode;
  className?: string;
}

export function AdminCardDescription({
  children,
  className,
}: AdminCardDescriptionProps) {
  return (
    <p className={cn("text-sm text-muted-foreground mt-1", className)}>
      {children}
    </p>
  );
}

interface AdminCardContentProps {
  children: ReactNode;
  className?: string;
}

export function AdminCardContent({ children, className }: AdminCardContentProps) {
  return <div className={cn("px-6 py-4", className)}>{children}</div>;
}

interface AdminCardFooterProps {
  children: ReactNode;
  className?: string;
}

export function AdminCardFooter({ children, className }: AdminCardFooterProps) {
  return (
    <div className={cn("px-6 py-4 border-t border-border/50 bg-muted/30", className)}>
      {children}
    </div>
  );
}
