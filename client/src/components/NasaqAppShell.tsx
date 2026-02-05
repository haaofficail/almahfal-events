import { ReactNode } from 'react';
import { NasaqHeader } from './NasaqHeader';
import { NasaqFooter } from './NasaqFooter';

interface NasaqAppShellProps {
  children: ReactNode;
}

export default function NasaqAppShell({ children }: NasaqAppShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <NasaqHeader />
      <main className="flex-1">
        {children}
      </main>
      <NasaqFooter />
    </div>
  );
}
