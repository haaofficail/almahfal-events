import { ReactNode } from 'react';

interface AutoAppShellProps {
  children: ReactNode;
}

/**
 * Simplified AutoAppShell - returns children directly
 * Portal-specific shells are handled by Layout components
 */
export default function AutoAppShell({ children }: AutoAppShellProps) {
  return <>{children}</>;
}
