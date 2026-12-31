'use client';

import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Loader2, MessageCircle, X } from 'lucide-react';
import { cn } from '@/lib/cn';

const DynamicWidgetApp = dynamic(() => import('@/components/saas/WidgetApp'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-[#111827] text-[#9CA3AF]">
      <div className="flex items-center gap-2 text-[13px]">
        <Loader2 className="h-4 w-4 animate-spin text-[#F97316]" aria-hidden="true" />
        <span>Loading live demo…</span>
      </div>
    </div>
  ),
});

export default function FloatingDemoWidget() {
  const [open, setOpen] = useState(false);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);

  const handleClose = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label="Live AI receptionist demo"
          className="fixed bottom-[88px] right-5 w-[370px] h-[min(580px,calc(100dvh-110px))] rounded-[20px] border border-[#27272A] shadow-[0_24px_60px_rgba(0,0,0,0.55)] overflow-hidden z-50 bg-[#111827] max-[500px]:inset-0 max-[500px]:w-screen max-[500px]:h-dvh max-[500px]:rounded-none max-[500px]:border-0"
        >
          <DynamicWidgetApp
            assistantKey="velotexa"
            brandName="Velotexa"
            showCloseButton
            onClose={handleClose}
            className="h-full"
          />
        </div>
      )}

      <div
        className={cn(
          'fixed bottom-5 right-5 z-50 flex items-center gap-2.5',
          open && 'max-[500px]:hidden',
        )}
      >
        {!open && !nudgeDismissed && (
          <div className="hidden sm:flex items-center gap-2 rounded-xl border border-[#27272A] bg-[#18181B] px-3 py-2 text-[12.5px] font-medium text-[#F4F4F5] shadow-[0_10px_28px_rgba(0,0,0,0.35)]">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="whitespace-nowrap hover:text-white transition-colors cursor-pointer"
            >
              Try live demo · Chat or Call
            </button>
            <button
              type="button"
              onClick={() => setNudgeDismissed(true)}
              aria-label="Dismiss demo prompt"
              className="text-[#A1A1AA] hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={open ? 'Close live demo widget' : 'Open live demo widget'}
          aria-expanded={open}
          className="h-[56px] w-[56px] rounded-full bg-[#F97316] hover:bg-[#EA580C] text-white flex items-center justify-center shadow-[0_12px_30px_rgba(0,0,0,0.35)] transition-transform active:scale-95 cursor-pointer shrink-0"
        >
          {open ? (
            <X className="w-[22px] h-[22px]" aria-hidden="true" />
          ) : (
            <MessageCircle className="w-6 h-6" aria-hidden="true" />
          )}
        </button>
      </div>
    </>
  );
}
