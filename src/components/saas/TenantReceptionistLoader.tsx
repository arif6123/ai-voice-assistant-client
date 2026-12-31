'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AlertCircle, Loader2, PauseCircle } from 'lucide-react';
import WidgetApp from '@/components/saas/WidgetApp';
import { buttonVariants } from '@/components/ui/Button';
import { ApiError, fetchPublicAssistant } from '@/lib/saas-api';
import type { PublicAssistantMeta } from '@/types/saas';

interface TenantReceptionistLoaderProps {
  paramName: 'slug' | 'publicKey';
  mode?: 'hosted' | 'widget';
}

export default function TenantReceptionistLoader({
  paramName,
  mode = 'hosted',
}: TenantReceptionistLoaderProps) {
  const params = useParams<Record<string, string | string[]>>();
  const rawParam = params?.[paramName];
  const identifier = Array.isArray(rawParam) ? rawParam[0] : rawParam;

  const [meta, setMeta] = useState<PublicAssistantMeta | null>(null);
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const [notFoundId, setNotFoundId] = useState<string | null>(null);

  const loading = Boolean(identifier && loadedId !== identifier);
  const notFound = Boolean(identifier && notFoundId === identifier);

  useEffect(() => {
    if (!identifier) return;

    const controller = new AbortController();

    void fetchPublicAssistant(identifier, controller.signal)
      .then((data) => {
        setMeta(data);
        setNotFoundId(null);
        setLoadedId(identifier);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (err instanceof ApiError && err.statusCode === 404) {
          setNotFoundId(identifier);
        } else {
          setMeta(null);
          setNotFoundId(null);
        }
        setLoadedId(identifier);
      });

    return () => controller.abort();
  }, [identifier]);

  if (loading) {
    return (
      <div className={mode === 'widget' ? 'h-dvh overflow-hidden flex items-center justify-center bg-[var(--surface-bg)]' : 'min-h-dvh flex items-center justify-center bg-[var(--surface-bg)]'}>
        <div className="flex items-center gap-2.5 text-[14px] text-[var(--text-secondary)]">
          <Loader2 className="h-4 w-4 animate-spin text-brand" />
          <span>Loading receptionist…</span>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className={mode === 'widget' ? 'h-dvh overflow-hidden flex items-center justify-center p-5 bg-[var(--surface-bg)]' : 'min-h-dvh flex items-center justify-center p-6 bg-[var(--surface-bg)]'}>
        <div className="max-w-md w-full rounded-2xl border border-[var(--glass-border)] p-6 text-center space-y-4">
          <div className="mx-auto h-11 w-11 rounded-xl bg-red-500/10 flex items-center justify-center text-red-600 dark:text-red-400">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h1 className="text-[16px] font-semibold text-[var(--text-primary)]">
              Receptionist not found
            </h1>
            <p className="text-[13px] text-[var(--text-secondary)]">
              This assistant link does not exist or has been removed.
            </p>
          </div>
          <Link
            href="/"
            className={buttonVariants({ variant: 'primary', size: 'md' })}
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (meta && !meta.isActive) {
    return (
      <div className={mode === 'widget' ? 'h-dvh overflow-hidden flex items-center justify-center p-5 bg-[var(--surface-bg)]' : 'min-h-dvh flex items-center justify-center p-6 bg-[var(--surface-bg)]'}>
        <div className="max-w-md w-full rounded-2xl border border-[var(--glass-border)] p-6 text-center space-y-4">
          <div className="mx-auto h-11 w-11 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <PauseCircle className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h1 className="text-[16px] font-semibold text-[var(--text-primary)]">
              {meta.brandName} Receptionist is Paused
            </h1>
            <p className="text-[13px] text-[var(--text-secondary)]">
              This company has temporarily paused its AI receptionist. Please
              check back later.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'widget') {
    return (
      <WidgetApp
        assistantKey={identifier}
        brandName={meta?.brandName}
      />
    );
  }

  return (
    <div className="min-h-dvh w-full bg-[#F9FAFB] sm:bg-[radial-gradient(#D1D5DB_1px,transparent_1px)] sm:[background-size:20px_20px] flex items-center justify-center sm:p-6">
      <div className="w-full h-dvh sm:h-[min(660px,calc(100dvh-48px))] sm:max-w-[410px] sm:rounded-[20px] sm:border sm:border-[#E5E7EB] sm:shadow-[0_20px_50px_rgba(15,23,42,0.10)] overflow-hidden bg-white">
        <WidgetApp
          assistantKey={identifier}
          brandName={meta?.brandName}
          showCloseButton={false}
          className="h-full"
        />
      </div>
    </div>
  );
}
