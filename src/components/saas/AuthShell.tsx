import type { ReactNode } from 'react';
import AmbientBackdrop from '@/components/AmbientBackdrop';
import BrandHeader from '@/components/saas/BrandHeader';
import { Card } from '@/components/ui/Card';

export interface AuthShellProps {
  activePath: '/login' | '/register';
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export default function AuthShell({
  activePath,
  title,
  subtitle,
  children,
}: AuthShellProps) {
  return (
    <div className="relative min-h-dvh bg-[var(--surface-bg)] text-[var(--text-primary)] flex flex-col">
      <AmbientBackdrop />
      <BrandHeader activePath={activePath} />

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-12">
        <Card
          rounded="3xl"
          padding="none"
          className="w-full max-w-md p-7 sm:p-8 space-y-6"
        >
          <div className="text-center space-y-1.5">
            <h1 className="text-[26px] font-semibold tracking-tight">{title}</h1>
            {subtitle && (
              <p className="text-[14px] text-[var(--text-secondary)]">
                {subtitle}
              </p>
            )}
          </div>
          {children}
        </Card>
      </main>
    </div>
  );
}
