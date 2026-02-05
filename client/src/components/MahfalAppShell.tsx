import { ReactNode } from 'react';
import { MahfalHeader } from './MahfalHeader';
import { MahfalFooter } from './MahfalFooter';

interface MahfalAppShellProps {
  children: ReactNode;
}

export default function MahfalAppShell({ children }: MahfalAppShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-rose-50 via-white to-amber-50">
      <MahfalHeader />
      <main className="flex-1">
        {children}
      </main>
      <MahfalFooter />
    </div>
  );
}
