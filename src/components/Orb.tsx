'use client';

import { memo } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { EASE_LUXURY } from '@/lib/motion';
import OrbRings from '@/components/orb/OrbRings';
import OrbWaveform from '@/components/orb/OrbWaveform';
import type { OrbState } from '@/types/receptionist';

export interface OrbProps {
  state: OrbState;
  /** Zero-rerender MotionValue [0..1] for live microphone volume during 'listening' */
  volumeMotionValue?: MotionValue<number>;
  /** Optional size preset: 'default' for full-screen hosted page, 'compact' for floating widget */
  size?: 'default' | 'compact';
  /** Optional click handler (e.g., tap orb to start or toggle mute) */
  onClick?: () => void;
}

function OrbComponent({
  state,
  volumeMotionValue,
  size = 'default',
  onClick,
}: OrbProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const fallbackVolume = useMotionValue(0);
  const activeVolume = volumeMotionValue ?? fallbackVolume;

  const smoothVolume = useSpring(activeVolume, {
    stiffness: 180,
    damping: 24,
    mass: 0.4,
  });

  const listeningOrbScale = useTransform(smoothVolume, [0, 1], [1, 1.14]);
  const listeningHaloScale = useTransform(smoothVolume, [0, 1], [1, 1.24]);
  const listeningCoreScale = useTransform(smoothVolume, [0, 1], [0.95, 1.25]);

  const isSpeaking = state === 'speaking';
  const isListening = state === 'listening';
  const isConnecting = state === 'connecting';
  const isThinking = state === 'thinking';
  const isIdle = state === 'idle';

  return (
    <div
      className={
        size === 'compact'
          ? 'relative flex items-center justify-center select-none w-[156px] h-[156px]'
          : 'relative flex items-center justify-center select-none w-[220px] h-[220px] sm:w-[300px] sm:h-[300px]'
      }
      role="img"
      aria-label={`AI Receptionist orb — ${state}`}
    >
      {/* 1. Blurred Outer Halo */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-10 rounded-full blur-3xl"
        style={
          isListening && !prefersReduced
            ? { scale: listeningHaloScale }
            : undefined
        }
        animate={{
          opacity: isSpeaking
            ? 0.48
            : isThinking
              ? 0.38
              : isConnecting
                ? 0.34
                : isListening
                  ? 0.42
                  : 0.28,
          scale: isSpeaking ? 1.08 : isListening ? undefined : 1,
          background: isSpeaking
            ? 'radial-gradient(circle, rgba(251,191,36,0.45) 0%, rgba(249,115,22,0.22) 52%, transparent 72%)'
            : 'radial-gradient(circle, rgba(249,115,22,0.44) 0%, rgba(251,146,60,0.20) 52%, transparent 72%)',
        }}
        transition={{ duration: 0.45, ease: EASE_LUXURY }}
      />

      {/* 2. State Rings (Connecting Pulse, Listening Ripples, Thinking Arc) */}
      <OrbRings state={state} prefersReduced={prefersReduced} />

      {/* 3. Core Layered Sphere / Fluid Waveform Container */}
      <motion.button
        type="button"
        onClick={onClick}
        aria-label={isIdle ? 'Start voice conversation' : `Orb status: ${state}`}
        className="relative h-full w-full rounded-full overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--surface-bg)] cursor-pointer"
        style={{
          scale: isListening && !prefersReduced ? listeningOrbScale : undefined,
          boxShadow: isSpeaking
            ? '0 0 60px rgba(251, 191, 36, 0.36), inset 0 0 42px rgba(251, 191, 36, 0.32)'
            : '0 0 56px rgba(249, 115, 22, 0.34), inset 0 0 42px rgba(255, 255, 255, 0.16)',
        }}
        animate={
          isIdle && !prefersReduced
            ? { scale: [1, 1.04, 1] }
            : isListening && !prefersReduced
              ? undefined
              : isSpeaking
                ? { scale: 0.98 }
                : { scale: 1 }
        }
        transition={
          isIdle && !prefersReduced
            ? { duration: 6, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.35, ease: EASE_LUXURY }
        }
        whileTap={prefersReduced ? undefined : { scale: 0.97 }}
      >
        {/* Base theme-aware sphere */}
        <div
          className="absolute inset-0 rounded-full transition-colors duration-500"
          style={{
            background: isSpeaking
              ? 'var(--orb-base-speaking)'
              : 'var(--orb-base-default)',
          }}
        />

        {/* Rotating plasma gradient */}
        <motion.div
          aria-hidden="true"
          className={`absolute -inset-6 rounded-full blur-xl ${
            prefersReduced ? '' : 'animate-orb-rotate'
          }`}
          animate={{ opacity: isSpeaking ? 0.5 : 0.82 }}
          transition={{ duration: 0.4, ease: EASE_LUXURY }}
          style={{
            background: isSpeaking
              ? 'conic-gradient(from 0deg, rgba(251,191,36,0.85), rgba(249,115,22,0.38), rgba(251,191,36,0.12), rgba(251,146,60,0.75))'
              : 'conic-gradient(from 0deg, rgba(249,115,22,0.9), rgba(251,146,60,0.72), rgba(249,115,22,0.18), rgba(234,88,12,0.85))',
          }}
        />

        {/* Inner floating luminous core */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-[14%] rounded-full blur-2xl"
          style={
            isListening && !prefersReduced
              ? { scale: listeningCoreScale }
              : undefined
          }
          animate={{
            scale: isSpeaking ? 1.08 : isListening ? undefined : 1,
            opacity: isSpeaking ? 0.65 : isListening ? 0.65 : 0.5,
          }}
          transition={{ duration: 0.3, ease: EASE_LUXURY }}
        >
          <div
            className="h-full w-full rounded-full"
            style={{
              background: isSpeaking
                ? 'radial-gradient(circle, rgba(251,191,36,0.85) 0%, rgba(249,115,22,0.22) 65%, transparent 100%)'
                : 'radial-gradient(circle, rgba(249,115,22,0.82) 0%, rgba(251,146,60,0.38) 65%, transparent 100%)',
            }}
          />
        </motion.div>

        {/* Thinking shimmer sweep */}
        <AnimatePresence>
          {isThinking && !prefersReduced && (
            <motion.div
              key="shimmer"
              aria-hidden="true"
              className="absolute inset-0 rounded-full"
              initial={{ opacity: 0 }}
              animate={{
                opacity: [0.15, 0.55, 0.15],
                x: ['-45%', '45%', '-45%'],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                background:
                  'linear-gradient(110deg, transparent 25%, rgba(255,255,255,0.28) 50%, transparent 75%)',
              }}
            />
          )}
        </AnimatePresence>

        {/* AI Speaking Fluid Waveform */}
        <OrbWaveform visible={isSpeaking} prefersReduced={prefersReduced} />

        {/* Specular glass reflection & rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            border: '1px solid var(--orb-rim)',
            background:
              'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.06) 28%, transparent 55%)',
          }}
        />
      </motion.button>
    </div>
  );
}

const Orb = memo(OrbComponent);
export default Orb;
