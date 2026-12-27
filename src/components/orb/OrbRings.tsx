'use client';

import { memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE_LUXURY } from '@/lib/motion';
import type { OrbState } from '@/types/receptionist';

interface OrbRingsProps {
  state: OrbState;
  prefersReduced: boolean;
}

const RIPPLE_DELAYS = [0, 0.75, 1.5] as const;

function OrbRingsComponent({ state, prefersReduced }: OrbRingsProps) {
  const isConnecting = state === 'connecting';
  const isListening = state === 'listening';
  const isThinking = state === 'thinking';

  return (
    <>
      {/* Connecting Pulsing Ring */}
      <AnimatePresence>
        {isConnecting && (
          <motion.div
            key="connecting-ring"
            aria-hidden="true"
            className="pointer-events-none absolute inset-[-10px] rounded-full border border-brand/50"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={
              prefersReduced
                ? { opacity: 0.55, scale: 1 }
                : { opacity: [0.65, 0.12, 0.65], scale: [0.97, 1.1, 0.97] }
            }
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{
              duration: 1.8,
              repeat: prefersReduced ? 0 : Infinity,
              ease: EASE_LUXURY,
            }}
          />
        )}
      </AnimatePresence>

      {/* Listening Expanding Ripple Rings */}
      <AnimatePresence>
        {isListening &&
          !prefersReduced &&
          RIPPLE_DELAYS.map((delay) => (
            <motion.div
              key={`ripple-${delay}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border border-brand/35"
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: [1, 1.38], opacity: [0.5, 0] }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 2.25,
                delay,
                repeat: Infinity,
                ease: EASE_LUXURY,
              }}
            />
          ))}
      </AnimatePresence>

      {/* Thinking Rotating Arc */}
      <AnimatePresence>
        {isThinking && (
          <motion.svg
            key="thinking-arc"
            aria-hidden="true"
            viewBox="0 0 320 320"
            className={`pointer-events-none absolute -inset-4 h-[calc(100%+32px)] w-[calc(100%+32px)] ${
              prefersReduced ? '' : 'animate-orb-rotate-fast'
            }`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE_LUXURY }}
          >
            <defs>
              <linearGradient
                id="thinkingArcGrad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="var(--brand-speaking)" stopOpacity="0.95" />
                <stop offset="55%" stopColor="var(--brand)" stopOpacity="0.55" />
                <stop offset="100%" stopColor="var(--brand)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <circle
              cx="160"
              cy="160"
              r="152"
              fill="none"
              stroke="url(#thinkingArcGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="240 720"
            />
          </motion.svg>
        )}
      </AnimatePresence>
    </>
  );
}

const OrbRings = memo(OrbRingsComponent);
export default OrbRings;
