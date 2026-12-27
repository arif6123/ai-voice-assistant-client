'use client';

import { useEffect, type ReactNode } from 'react';
import '@/app/landing/landing.css';
import BrandHeader from '@/components/saas/BrandHeader';
import HeroBeams from '@/components/saas/landing/HeroBeams';
import { syncPublicDocumentTheme } from '@/hooks/useDashboardTheme';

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
  useEffect(() => {
    syncPublicDocumentTheme();
  }, []);

  return (
    <div className="hm-landing hm-auth-page min-h-dvh flex flex-col">
      <BrandHeader activePath={activePath} />

      <main className="hm-auth__main">
        <HeroBeams />

        <div className="hm-auth__card">
          <div className="text-center space-y-1.5">
            <h1 className="hm-auth__title">{title}</h1>
            {subtitle && <p className="hm-auth__subtitle">{subtitle}</p>}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
