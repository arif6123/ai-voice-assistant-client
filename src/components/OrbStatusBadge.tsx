'use client';

import { memo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { EASE_LUXURY } from '@/lib/motion';
import type { OrbState } from '@/types/receptionist';

interface OrbStatusBadgeProps {
  state: OrbState;
  isMuted: boolean;
}

function getOrbStatusLabel(state: OrbState, isMuted: boolean): string {
  if (state === 'listening' && isMuted) return 'Muted';
  switch (state) {
    case 'idle':
      return 'Ready';
    case 'connecting':
      return 'Connecting…';
    case 'listening':
      return 'Listening…';
    case 'speaking':
      return 'Speaking…';
    case 'thinking':
      return 'Thinking…';
  }
}

function OrbStatusBadgeComponent({ state, isMuted }: OrbStatusBadgeProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div className="h-7 flex items-center justify-center" aria-live="polite">
      <AnimatePresence mode="wait">
        <motion.div
          key={`${state}-${isMuted}`}
          initial={{ opacity: 0, y: prefersReduced ? 0 : 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: prefersReduced ? 0 : -4 }}
          transition={{ duration: 0.28, ease: EASE_LUXURY }}
          className="inline-flex items-center gap-2 text-[14px] font-medium tracking-[0.08em] uppercase text-[var(--text-secondary)]"
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full transition-colors duration-300 ${
              state === 'speaking'
                ? 'bg-brand-speaking shadow-[0_0_8px_var(--brand-speaking)]'
                : state === 'listening' && !isMuted
                  ? 'bg-brand shadow-[0_0_8px_var(--brand)]'
                  : state === 'connecting' || state === 'thinking'
                    ? 'bg-brand animate-pulse'
                    : 'bg-[var(--text-muted)]'
            }`}
          />
          <span>{getOrbStatusLabel(state, isMuted)}</span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

const OrbStatusBadge = memo(OrbStatusBadgeComponent);
export default OrbStatusBadge;
