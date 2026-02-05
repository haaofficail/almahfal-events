import { ReactNode } from 'react';
import { useLocation } from 'wouter';
import MahfalAppShell from './MahfalAppShell';
import SouqAppShell from './SouqAppShell';
import NasaqAppShell from './NasaqAppShell';

interface AutoAppShellProps {
  children: ReactNode;
}

/**
 * Smart component that automatically applies the correct AppShell
 * based on the current route path
 */
export default function AutoAppShell({ children }: AutoAppShellProps) {
  const [location] = useLocation();

  // Detect which system based on path
  if (location.startsWith('/mahfal') || location.startsWith('/events')) {
    return <MahfalAppShell>{children}</MahfalAppShell>;
  }

  if (location.startsWith('/souq') || location.startsWith('/marketplace')) {
    return <SouqAppShell>{children}</SouqAppShell>;
  }

  if (location.startsWith('/nasaq') || location.startsWith('/facility')) {
    return <NasaqAppShell>{children}</NasaqAppShell>;
  }

  // Default: no shell (for home, auth, etc.)
  return <>{children}</>;
}
