import { ReactNode } from 'react';
import { SouqHeader } from './SouqHeader';
import { SouqFooter } from './SouqFooter';

interface SouqAppShellProps {
  children: ReactNode;
}

export default function SouqAppShell({ children }: SouqAppShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-purple-50 via-white to-violet-50">
      <SouqHeader />
      <main className="flex-1">
        {children}
      </main>
      <SouqFooter />
    </div>
  );
}
