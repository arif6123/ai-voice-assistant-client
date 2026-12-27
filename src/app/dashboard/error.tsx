'use client';

import { AlertCircle, RotateCcw } from 'lucide-react';
import '@/app/dashboard.css';
import Button from '@/components/ui/Button';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="vx-dash min-h-dvh flex items-center justify-center p-6 bg-[var(--surface-bg)]">
      <div className="max-w-md w-full rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-elevated)] shadow-[var(--dash-card-shadow)] p-6 text-center space-y-4">
        <div className="mx-auto h-11 w-11 rounded-xl bg-red-500/10 flex items-center justify-center text-red-600 dark:text-red-400">
          <AlertCircle className="h-5 w-5" />
        </div>
        <div className="space-y-1">
          <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
            Unable to load dashboard
          </h2>
          <p className="text-[13px] text-[var(--text-secondary)]">
            {error.message || 'An unexpected error occurred.'}
          </p>
        </div>
        <Button variant="primary" size="md" className="rounded-lg" onClick={reset}>
          <RotateCcw className="h-4 w-4" />
          <span>Try Again</span>
        </Button>
      </div>
    </div>
  );
}
